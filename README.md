<div align="center">

  <!-- Yuqori Logo / Banner -->
  <h1><code>{ }</code> JSON Formatter & Validator</h1>
  
  <p>
    <strong>Xato yozilgan JSON kodlarni chiroyli tartibga soluvchi, xatolarni aniq qator va ustun bo'yicha topib, o'zbek tilida yechim beruvchi tezkor veb-vosita.</strong>
  </p>

  <!-- Zamonaviy Shields.io Badge'lar -->
  <p>
    <img src="https://img.shields.io/badge/Versiya-v3.0-3b82f6?style=for-the-badge" alt="Version">
    <img src="https://img.shields.io/badge/Maxfiylik-100%25%20Lokal-10b981?style=for-the-badge&logo=shield&logoColor=white" alt="Privacy">
    <img src="https://img.shields.io/badge/Bog'liqlik-Zero%20Dependencies-f59e0b?style=for-the-badge" alt="Zero Dependencies">
    <img src="https://img.shields.io/badge/Litsenziya-MIT-8b5cf6?style=for-the-badge" alt="License">
  </p>

  <!-- Texnologiyalar Badge'lari -->
  <p>
    <img src="https://img.shields.io/badge/HTML5-E34F26?style=flat-square&logo=html5&logoColor=white" alt="HTML5">
    <img src="https://img.shields.io/badge/CSS3-1572B6?style=flat-square&logo=css3&logoColor=white" alt="CSS3">
    <img src="https://img.shields.io/badge/JavaScript-ES6+-F7DF1E?style=flat-square&logo=javascript&logoColor=black" alt="JavaScript">
  </p>

  <p>
    <a href="#-asosiy-imkoniyatlar">Imkoniyatlar</a> •
    <a href="#-dizayn-mavzulari">Mavzular</a> •
    <a href="#-ishga-tushirish">Ishga tushirish</a> •
    <a href="#-loyiha-tuzilmasi">Tuzilma</a>
  </p>

</div>

---

> 🔒 **100% Maxfiylik kafolati:** Barcha tekshiruv va formatlash jarayonlari to'g'ridan-to'g'ri brauzeringiz ichida (Client-Side) bajariladi. Sizning API kalitlaringiz, tokenlaringiz va maxfiy ma'lumotlaringiz hech qachon tashqi serverga yuborilmaydi.

---

## ✨ Asosiy Imkoniyatlar

<table>
  <tr>
    <td width="50%" valign="top">
      <h3>🐞 Aqlli Validator va 1-Klik Yechim</h3>
      <p>Brauzerning tushunarsiz inglizcha xatolari o'rniga <b>o'zbek tilida</b> aniq sabab va yechim chiqaradi. Xato nuqtasini <code>^</code> belgisi bilan ko'rsatadi va <b>"Yechimni qo'llash"</b> tugmasi orqali bir bosishda tuzatadi.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🌳 Daraxt Ko'rinishi & JSONPath</h3>
      <p>Katta hajmdagi JSON ma'lumotlarni yig'ish/ochish (Collapse/Expand) imkoniyati. Istalgan kalit so'z ustiga bosganda uning aniq <b>JSONPath</b> manzilini (<code>$.data.items[0].id</code>) avtomatik nusxalaydi.</p>
    </td>
  </tr>
  <tr>
    <td width="50%" valign="top">
      <h3>🎨 Sintaksis Ranglari & Formatlash</h3>
      <p>Kalitlar, matnlar, raqamlar va mantiqiy qiymatlarni alohida ranglarda ajratadi. <b>2/4 bo'sh joy</b> bilan tartiblash yoki bir qatorga siqish (<b>Minify</b>) rejimlarini qo'llab-quvvatlaydi.</p>
    </td>
    <td width="50%" valign="top">
      <h3>🛡️ Token Masker & Drag-Drop</h3>
      <p>Skrinshot olishdan oldin <code>token</code>, <code>password</code>, <code>secret</code> qiymatlarini bir klikda <code>***MASKED***</code> ga aylantiradi. <code>.json</code> fayllarni oynaga sudrab tashlash va yuklab olish mumkin.</p>
    </td>
  </tr>
</table>

---

## 🎭 Dizayn Mavzulari (Multi-Theme)

Ilova foydalanuvchi didiga mos ravishda **5 xil** maxsus rang palitrasini qo'llab-quvvatlaydi (tanlangan mavzu `localStorage` xotirasida saqlanadi):

| Mavzu nomi | Tavsif | Asosiy ranglar |
| :--- | :--- | :--- |
| 🌑 **Midnight Slate** | Ko'zni charchatmaydigan zamonaviy to'q ko'k-kulrang rejim | `#0F172A` / `#38BDF8` |
| ☀️ **Clean Daylight** | Kunduzgi ishlash uchun yorug' va tiniq minimalist dizayn | `#F1F5F9` / `#0284C7` |
| 🧛 **Dracula Pro** | Dasturchilar sevgan to'q binafsha va neon ranglar uyg'unligi | `#282A36` / `#BD93F9` |
| 🍂 **Monokai Classic** | Klassik kod muharrirlarining iliq va yuqori kontrastli palitrasi | `#272822` / `#A6E22E` |
| 📟 **Matrix / Cyberpunk** | Qora fon va yashil neon aksentli xakerlik uslubi | `#050805` / `#00FF41` |

---

## 🚀 Ishga tushirish

Loyiha **Zero-Dependency** tamoyili asosida yozilgan — hech qanday `npm install` yoki server sozlamalari talab qilinmaydi.

```bash
# 1. Repositoryni klonlash
git clone [https://github.com/USERNAME/json-formatter-validator.git](https://github.com/USERNAME/json-formatter-validator.git)

# 2. Loyiha papkasiga o'tish
cd json-formatter-validator
