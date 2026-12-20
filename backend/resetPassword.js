// Ishlatish (backend papkasida):
//   node resetPassword.js email@gmail.com 'YangiUzunParol'
// Faqat bitta foydalanuvchining parolini almashtiradi. Boshqa hech narsani o'chirmaydi.

const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config();

const User = require('./models/User');

const run = async () => {
  const [email, newPassword] = process.argv.slice(2);

  if (!email || !newPassword) {
    console.error('Foydalanish: node resetPassword.js <email> "<yangi_parol>"');
    process.exit(1);
  }
  if (newPassword.length < 8) {
    console.error("❌ Parol kamida 8 belgidan iborat bo'lishi kerak.");
    process.exit(1);
  }

  try {
    await mongoose.connect(process.env.MONGODB_URI);

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      console.error(`❌ ${email} emailli foydalanuvchi bazada topilmadi.`);
      process.exit(1);
    }

    user.password = newPassword;
    await user.save();

    console.log(`✅ ${user.email} uchun parol yangilandi.`);
    process.exit(0);
  } catch (err) {
    console.error('Xatolik:', err.message);
    process.exit(1);
  }
};

run();