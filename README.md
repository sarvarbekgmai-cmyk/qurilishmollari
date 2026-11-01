# BuildShare - Qurilish Materiallari Almashinuv Platformasi

Ta'mirlashdan ortib qolgan yoki ishlatilgan qurilish materiallari bor insonlar bilan o'sha materiallarga muhtoj bo'lgan insonlarni bir-biri bilan bog'laydigan zamonaviy platforma (BMI ishi uchun maxsus ishlab chiqilgan).

---

## 🌟 Asosiy Imkoniyatlar

1. **Ko'p tilli tizim (i18n):** O'zbek tili (🇺🇿), Rus tili (🇷🇺) va Ingliz tili (🇬🇧).
2. **Kun va Tun (Dark / Light) rejimi:** Foydalanuvchi xohishiga ko'ra avtomatik va qo'lda almashadigan zamonaviy dizayn.
3. **E'lonlar Moduli (CRUD):**
   - E'lon berish, ko'rish, tahrirlash va o'chirish.
   - Narx turlari: **Bepul (Hadya)**, **Sotiladi**, **Ayirboshlash**.
   - Rasmlar yuklash imkoniyati (Cloudinary yoki local).
4. **Qidiruv va Kengaytirilgan Filtrlash:**
   - Kategoriya bo'yicha (sement, kafel, gisht, bo'yoq, yog'och, santexnika va boshqalar).
   - Hududlar (viloyat va tumanlar) bo'yicha.
   - Kelishuv turi (bepul / sotiladi / ayirboshlash) va holati (yangi / yaxshi / ishlatilgan) bo'yicha.
5. **Aloqa va Xabarlar tizimi:**
   - Sotuvchiga telefon orqali to'g'ridan-to'g'ri qo'ng'iroq qilish yoki Telegram orqali yozish.
   - Sayt ichidagi **jonli xabarlar (in-app chat)** moduli.
6. **Foydalanuvchi Profili:**
   - Mening e'lonlarim, Saqlangan e'lonlar (bookmarks), shaxsiy ma'lumotlarni o'zgartirish va parolni yangilash.
7. **Admin Panel:**
   - Umumiy statistika (e'lonlar, foydalanuvchilar, faol/bloklanganlar).
   - E'lonlar moderatsiyasi (yashirish, faollashtirish, o'chirish).
   - Foydalanuvchilarni nazorat qilish va bloklash.

---

## 🚀 O'rnatish va Ishga Tushirish

### 1. Backendni ishga tushirish:
```bash
cd backend
npm install
# Namuna ma'lumotlarni bazaga yuklash (MongoDB ochiq bo'lishi kerak):
node seed.js
# Serverni ishga tushirish:
npm run dev
# yoki
npm start
```
*Backend porti: http://localhost:5000*

### 2. Frontendni ishga tushirish:
```bash
cd frontend
npm install
npm run dev
```
*Frontend porti: http://localhost:3000 (yoki terminalda ko'rsatilgan manzil)*

---

## 🔑 Test hisoblari (Seed ma'lumotlari orqali):

- **Admin hisob:**
  - Email: `admin@buildshare.uz`
  - Parol: `adminpassword123`
- **Foydalanuvchi hisob:**
  - Email: `jahongir@gmail.com`
  - Parol: `password123`
