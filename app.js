const inputArea = document.getElementById('inputArea');
const highlightedOutput = document.getElementById('highlightedOutput');
const inputGutter = document.getElementById('inputGutter');
const outputGutter = document.getElementById('outputGutter');
const errorBackdrop = document.getElementById('errorBackdrop');
const statusBar = document.getElementById('statusBar');
const statusText = document.getElementById('statusText');
const errorActions = document.getElementById('errorActions');
const errorHintBox = document.getElementById('errorHintBox');
const indentSelect = document.getElementById('indentSelect');
const themeSelect = document.getElementById('themeSelect');
const inputMeta = document.getElementById('inputMeta');
const treeContainer = document.getElementById('treeContainer');
const toast = document.getElementById('toast');

const THEMES = ['dark', 'light', 'dracula', 'monokai', 'cyberpunk'];
const savedTheme = localStorage.getItem('json-formatter-theme');
const initialTheme = THEMES.includes(savedTheme) ? savedTheme : 'dark';
document.documentElement.setAttribute('data-theme', initialTheme);
themeSelect.value = initialTheme;

let currentFormattedText = '';
let lastErrorInfo = null;
let isMasked = false;

// Oson Shablonlar To'plami
const TEMPLATES = {
  user: {
    id: 101,
    ism: "Davronbek",
    rol: "Full-Stack Developer",
    faol: true,
    konikmalar: ["JavaScript", "Python", "HTML/CSS", "Linux"],
    ijtimoiy: { github: "github.com/davronbek", telegram: "@davron_dev" }
  },
  api: {
    status: "success",
    code: 200,
    timestamp: "2026-12-09T21:12:00Z",
    data: {
      total: 2,
      items: [
        { id: 1, title: "Birinchi maqola", views: 420 },
        { id: 2, title: "Ikkinchi maqola", views: 890 }
      ]
    }
  },
  telegram: {
    update_id: 84920192,
    message: {
      message_id: 45,
      from: { id: 123456789, is_bot: false, first_name: "Ali", language_code: "uz" },
      chat: { id: 123456789, type: "private" },
      text: "/start"
    }
  },
  shop: {
    mahsulot_id: "PRD-774",
    nomi: "Mexanik Klaviatura RGB",
    narx_uzs: 650000,
    mavjud: true,
    xususiyatlar: { switch: "Red", ulanish: ["USB-C", "Bluetooth"] }
  },
  broken: `{\n  "loyiha": "JSON Validator",\n  "versiya": 3.0,\n  "xato_joy": "Mana shu qatordan keyin vergul qolib ketgan",\n}`
};

function showToast(msg) {
  toast.textContent = msg;
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2200);
}

function renderLineNumbers(text, gutter, errorLine = null, backdrop = null) {
  const lineCount = text.split('\n').length;
  let gutterHTML = '';
  let backdropHTML = '';
  for (let i = 1; i <= lineCount; i++) {
    const isErr = i === errorLine;
    gutterHTML += `<div class="${isErr ? 'error-num' : ''}">${i}</div>`;
    if (backdrop) backdropHTML += `<div class="backdrop-line ${isErr ? 'error-highlight' : ''}"></div>`;
  }
  gutter.innerHTML = gutterHTML;
  if (backdrop) backdrop.innerHTML = backdropHTML;
}

function syncScroll(el, gutter, backdrop = null) {
  gutter.scrollTop = el.scrollTop;
  if (backdrop) backdrop.style.transform = `translateY(-${el.scrollTop}px)`;
}

// Aniq xato joyi (qator, ustun), vizual ko'rsatkich (^) va 1-klik yechim generatori
function analyzeJSONError(rawText, error) {
  const match = error.message.match(/position\s+(\d+)/i);
  let pos = match ? Number(match[1]) : rawText.length;
  const allLines = rawText.split('\n');
  const beforeLines = rawText.slice(0, pos).split('\n');

  const line = beforeLines.length;
  const column = beforeLines[beforeLines.length - 1].length + 1;
  const exactLineText = allLines[line - 1] || '';

  // Ko'rsatkich tayoqchasi (----^) yasash
  const pointerSpaces = ' '.repeat(Math.max(0, column - 1));
  const visualSnippet = `${exactLineText}\n${pointerSpaces}^`;

  const msg = error.message.toLowerCase();
  let reason = `Kutilmagan belgi aniqlandi.`;
  let solution = `Shu qatordagi tirnoqlar ("), vergullar (,) va qavslarni tekshiring.`;
  let fixFn = null;

  if (msg.includes('unexpected token }') || msg.includes('unexpected token ]')) {
    reason = `Yopuvchi qavsdan oldin ortiqcha vergul (,) qolib ketgan.`;
    solution = `Yechim: Yopuvchi '}' yoki ']' belgisidan oldingi oxirgi vergulni o'chiring.`;
    fixFn = (txt) => txt.replace(/,\s*([}\]])/g, '$1');
  } else if (msg.includes("unexpected token '") || msg.includes('expected property name')) {
    reason = `Kalit so'z (key) ikkitalik tirnoq (") ichiga olinmagan yoki bittalik tirnoq (') ishlatilgan.`;
    solution = `Yechim: Barcha kalit so'z va matnlarni ikkitalik qo'shtirnoq ("...") ichiga oling.`;
    fixFn = (txt) => txt.replace(/'([^']*)'/g, '"$1"').replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":');
  } else if (msg.includes('unexpected end of json')) {
    reason = `JSON kodi oxirigacha yopilmagan — '{' yoki '[' qavsi yetishmayapti.`;
    solution = `Yechim: Kod oxiriga yetishmayotgan yopuvchi '}' yoki ']' qavsini qo'shing.`;
    fixFn = (txt) => {
      const openCurly = (txt.match(/{/g) || []).length - (txt.match(/}/g) || []).length;
      const openSquare = (txt.match(/\[/g) || []).length - (txt.match(/\]/g) || []).length;
      return txt + ']'.repeat(Math.max(0, openSquare)) + '}'.repeat(Math.max(0, openCurly));
    };
  } else if (msg.includes('expected \',\' or \'}\'') || msg.includes('expected \',\' or \']\'')) {
    reason = `Ikki element orasida vergul (,) qo'yilmagan.`;
    solution = `Yechim: ${line - 1}-qator oxiriga vergul (,) qo'ying.`;
    fixFn = (txt) => {
      const linesArr = txt.split('\n');
      if (line >= 2) linesArr[line - 2] = linesArr[line - 2].replace(/\s*$/, ',');
      return linesArr.join('\n');
    };
  }

  return { line, column, pos, reason, solution, visualSnippet, fixFn };
}

function syntaxHighlight(jsonStr) {
  const escaped = jsonStr.replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
  return escaped.replace(
    /("(\\u[a-zA-Z0-9]{4}|\\[^u]|[^\\"])*"(\s*:)?|\b(true|false|null)\b|-?\d+(?:\.\d*)?(?:[eE][+\-]?\d+)?)/g,
    (match) => {
      let cls = 'json-number';
      if (/^"/.test(match)) cls = /:$/.test(match) ? 'json-key' : 'json-string';
      else if (/true|false/.test(match)) cls = 'json-boolean';
      else if (/null/.test(match)) cls = 'json-null';
      return `<span class="${cls}">${match}</span>`;
    }
  );
}

function buildTree(data, path = '$') {
  if (data === null) return `<span class="json-null">null</span>`;
  if (typeof data === 'boolean') return `<span class="json-boolean">${data}</span>`;
  if (typeof data === 'number') return `<span class="json-number">${data}</span>`;
  if (typeof data === 'string') return `<span class="json-string">"${data}"</span>`;

  const isArray = Array.isArray(data);
  const keys = Object.keys(data);
  if (keys.length === 0) return isArray ? '[]' : '{}';

  const openB = isArray ? '[' : '{';
  const closeB = isArray ? ']' : '}';

  let html = `<span class="tree-toggle" onclick="toggleNode(this)">▼</span>${openB}`;
  html += `<span class="tree-summary"> ... ${keys.length} ta element ${closeB}</span><div class="tree-children">`;

  keys.forEach((key, index) => {
    const childPath = isArray ? `${path}[${key}]` : `${path}.${key}`;
    const comma = index < keys.length - 1 ? ',' : '';
    const keyLabel = isArray
      ? `<span class="tree-key" onclick="copyPath('${childPath}')" title="Nusxalash: ${childPath}">[${key}]</span>: `
      : `<span class="tree-key" onclick="copyPath('${childPath}')" title="Nusxalash: ${childPath}">"${key}"</span>: `;
    html += `<div class="tree-node">${keyLabel}${buildTree(data[key], childPath)}${comma}</div>`;
  });

  return html + `</div>${closeB}`;
}

window.toggleNode = function (el) {
  const parent = el.parentElement;
  parent.classList.toggle('tree-collapsed');
  el.textContent = parent.classList.contains('tree-collapsed') ? '▶' : '▼';
};

window.copyPath = async function (path) {
  await navigator.clipboard.writeText(path);
  showToast(`JSONPath nusxalandi: ${path}`);
};

function maskSensitiveData(obj) {
  const secretKeys = /pass|token|secret|key|auth|pwd/i;
  if (Array.isArray(obj)) return obj.map(maskSensitiveData);
  if (obj && typeof obj === 'object') {
    const copy = {};
    for (const [k, v] of Object.entries(obj)) {
      copy[k] = secretKeys.test(k) ? '***MASKED***' : maskSensitiveData(v);
    }
    return copy;
  }
  return obj;
}

function processJSON(mode = 'format') {
  const raw = inputArea.value;
  inputMeta.textContent = `${raw.length} belgi | ${raw.split('\n').length} qator`;

  if (!raw.trim()) {
    currentFormattedText = '';
    lastErrorInfo = null;
    highlightedOutput.innerHTML = '';
    treeContainer.innerHTML = '';
    statusBar.className = 'status-bar neutral';
    statusText.textContent = 'JSON kodni kiriting, shablon tanlang yoki .json faylni oynaga tashlang...';
    errorActions.classList.add('hidden');
    errorHintBox.classList.add('hidden');
    renderLineNumbers(raw, inputGutter, null, errorBackdrop);
    renderLineNumbers('', outputGutter);
    return;
  }

  try {
    let parsed = JSON.parse(raw);
    if (isMasked) parsed = maskSensitiveData(parsed);

    const spaces = Number(indentSelect.value);
    currentFormattedText = mode === 'minify' ? JSON.stringify(parsed) : JSON.stringify(parsed, null, spaces);

    highlightedOutput.innerHTML = syntaxHighlight(currentFormattedText);
    treeContainer.innerHTML = `<div class="tree-node tree-root">${buildTree(parsed)}</div>`;

    statusBar.className = 'status-bar success';
    statusText.textContent = '✔ Yaroqli (Valid) JSON! Xatolar topilmadi.';
    errorActions.classList.add('hidden');
    errorHintBox.classList.add('hidden');
    lastErrorInfo = null;

    renderLineNumbers(raw, inputGutter, null, errorBackdrop);
    renderLineNumbers(currentFormattedText, outputGutter);
  } catch (err) {
    currentFormattedText = '';
    highlightedOutput.innerHTML = '';
    treeContainer.innerHTML = '';

    const info = analyzeJSONError(raw, err);
    lastErrorInfo = info;

    statusBar.className = 'status-bar error';
    statusText.textContent = `✖ Xato (${info.line}-qator, ${info.column}-ustun): ${info.reason}`;
    errorActions.classList.remove('hidden');
    errorHintBox.classList.remove('hidden');

    const safeSnippet = info.visualSnippet.replace(/&/g, '&').replace(/</g, '<').replace(/>/g, '>');
    errorHintBox.innerHTML = `<pre class="error-pointer">${safeSnippet}</pre><span class="solution-text">💡 ${info.solution}</span>`;

    renderLineNumbers(raw, inputGutter, info.line, errorBackdrop);
    renderLineNumbers('', outputGutter);
  }
}

// Xatoga sakrash va 1-klik yechim tugmalari
document.getElementById('jumpErrorBtn').addEventListener('click', () => {
  if (!lastErrorInfo) return;
  inputArea.focus();
  inputArea.setSelectionRange(lastErrorInfo.pos, lastErrorInfo.pos);
  inputArea.scrollTop = Math.max(0, (lastErrorInfo.line - 4) * 22);
  syncScroll(inputArea, inputGutter, errorBackdrop);
});

document.getElementById('quickFixBtn').addEventListener('click', () => {
  if (lastErrorInfo && lastErrorInfo.fixFn) {
    inputArea.value = lastErrorInfo.fixFn(inputArea.value);
    processJSON('format');
    showToast('Xato muvaffaqiyatli tuzatildi ✓');
  } else {
    autoFixJSON();
  }
});

function autoFixJSON() {
  let raw = inputArea.value.trim();
  if (!raw) return;
  let fixed = raw
    .replace(/'([^']*)'/g, '"$1"')
    .replace(/([{,]\s*)([a-zA-Z0-9_]+)\s*:/g, '$1"$2":')
    .replace(/,\s*([}\]])/g, '$1');
  inputArea.value = fixed;
  processJSON('format');
  showToast('Auto-Fix qo‘llanildi');
}

// Shablon tanlash
document.getElementById('templateSelect').addEventListener('change', (e) => {
  const key = e.target.value;
  if (!key) return;
  const tpl = TEMPLATES[key];
  inputArea.value = typeof tpl === 'string' ? tpl : JSON.stringify(tpl, null, 2);
  processJSON('format');
  e.target.value = '';
});

// Tokenlarni yashirish (Masker)
document.getElementById('maskBtn').addEventListener('click', (e) => {
  isMasked = !isMasked;
  e.target.style.borderColor = isMasked ? 'var(--warning)' : 'var(--border)';
  processJSON('format');
  showToast(isMasked ? 'Maxfiy qiymatlar yashirildi 🛡️' : 'Asl qiymatlar ko‘rsatildi');
});

// Boshqa hodisalar
inputArea.addEventListener('scroll', () => syncScroll(inputArea, inputGutter, errorBackdrop));
highlightedOutput.addEventListener('scroll', () => syncScroll(highlightedOutput, outputGutter));
inputArea.addEventListener('input', () => processJSON('format'));
indentSelect.addEventListener('change', () => processJSON('format'));

document.getElementById('formatBtn').addEventListener('click', () => processJSON('format'));
document.getElementById('minifyBtn').addEventListener('click', () => processJSON('minify'));
document.getElementById('fixBtn').addEventListener('click', autoFixJSON);
document.getElementById('clearBtn').addEventListener('click', () => { inputArea.value = ''; processJSON('format'); });

document.getElementById('copyBtn').addEventListener('click', async () => {
  if (!currentFormattedText) return;
  await navigator.clipboard.writeText(currentFormattedText);
  showToast('Nusxalandi ✓');
});

document.getElementById('downloadBtn').addEventListener('click', () => {
  if (!currentFormattedText) return;
  const blob = new Blob([currentFormattedText], { type: 'application/json' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'formatted.json';
  a.click();
});

const codeViewBtn = document.getElementById('codeViewBtn');
const treeViewBtn = document.getElementById('treeViewBtn');
codeViewBtn.addEventListener('click', () => {
  codeViewBtn.classList.add('active'); treeViewBtn.classList.remove('active');
  document.getElementById('codeViewWrapper').classList.remove('hidden');
  document.getElementById('treeViewWrapper').classList.add('hidden');
});
treeViewBtn.addEventListener('click', () => {
  treeViewBtn.classList.add('active'); codeViewBtn.classList.remove('active');
  document.getElementById('treeViewWrapper').classList.remove('hidden');
  document.getElementById('codeViewWrapper').classList.add('hidden');
});

document.getElementById('fileInput').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => { inputArea.value = ev.target.result; processJSON('format'); };
  reader.readAsText(file);
});

themeSelect.addEventListener('change', (e) => {
  const theme = e.target.value;
  if (!THEMES.includes(theme)) return;
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('json-formatter-theme', theme);
});