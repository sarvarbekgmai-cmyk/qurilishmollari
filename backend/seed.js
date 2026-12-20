const mongoose = require('mongoose');
const dotenv = require('dotenv');
const crypto = require('crypto');

dotenv.config();

const User = require('./models/User');
const Listing = require('./models/Listing');

// ---------------------------------------------------------------
// XAVFSIZLIK
// ---------------------------------------------------------------

// 1. Seed production muhitida ishlamasligi kerak (u bazani tozalab yuboradi)
if (process.env.NODE_ENV === 'production') {
  console.error('❌ seed.js production muhitida ishlamaydi.');
  process.exit(1);
}

// 2. Masofaviy bazaga (masalan MongoDB Atlas, ya'ni jonli sayt bazasi) tasodifan ulanib,
//    barcha foydalanuvchi va e'lonlarni o'chirib yubormaslik uchun himoya.
//    Ataylab kerak bo'lsa, .env fayliga ALLOW_REMOTE_SEED=true yozing.
const dbUri = process.env.MONGODB_URI || '';
if (dbUri.startsWith('mongodb+srv://') && process.env.ALLOW_REMOTE_SEED !== 'true') {
  console.error(
    '❌ MONGODB_URI masofaviy bazaga ulanmoqda. Seed bazadagi barcha foydalanuvchi va e\'lonlarni o\'chiradi.\n' +
    '   Ataylab kerak bo\'lsa, backend/.env fayliga ALLOW_REMOTE_SEED=true qo\'shing.'
  );
  process.exit(1);
}

// 3. Parollar koddan emas, .env fayldan olinadi.
//    .env da SEED_ADMIN_PASSWORD, SEED_USER1_PASSWORD, SEED_USER2_PASSWORD, SEED_USER3_PASSWORD
//    bo'sh yoki yo'q bo'lsa, tasodifiy parol yaratiladi.
const makePassword = () => crypto.randomBytes(12).toString('base64url');
const adminPasswordFromEnv = Boolean(process.env.SEED_ADMIN_PASSWORD);
const user1PasswordFromEnv = Boolean(process.env.SEED_USER1_PASSWORD);
const user2PasswordFromEnv = Boolean(process.env.SEED_USER2_PASSWORD);
const user3PasswordFromEnv = Boolean(process.env.SEED_USER3_PASSWORD);
const ADMIN_PASSWORD = process.env.SEED_ADMIN_PASSWORD || makePassword();
const USER1_PASSWORD = process.env.SEED_USER1_PASSWORD || makePassword();
const USER2_PASSWORD = process.env.SEED_USER2_PASSWORD || makePassword();
const USER3_PASSWORD = process.env.SEED_USER3_PASSWORD || makePassword();

// ---------------------------------------------------------------

const seedData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('MongoDB ga ulandi...');

    // Tozalash
    await User.deleteMany();
    await Listing.deleteMany();

    // 1. Asosiy Admin User
    const adminUser = await User.create({
      name: 'Zohidjon (Bosh Admin)',
      email: 'sarvarbekgmai@gmail.com',
      password: ADMIN_PASSWORD,
      phone: '+998505719163',
      role: 'admin',
      region: 'Xorazm',
      city: 'Shovot tumani',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=600&auto=format&fit=crop'
    });

    // 2. Yordamchi foydalanuvchilar (turli viloyatlar bo'yicha)
    const user2 = await User.create({
      name: 'Jasurbek Yoqubov',
      email: 'jasur@gmail.com',
      password: USER1_PASSWORD,
      phone: '+998901112233',
      role: 'user',
      region: 'Toshkent shahar',
      city: 'Chilonzor tumani',
    });

    const user3 = await User.create({
      name: 'Sherzodbek Alimov',
      email: 'sherzod@gmail.com',
      password: USER2_PASSWORD,
      phone: '+998934445566',
      role: 'user',
      region: 'Samarqand',
      city: 'Samarqand shahri',
    });

    const user4 = await User.create({
      name: 'Boburjon Komilov',
      email: 'bobur@gmail.com',
      password: USER3_PASSWORD,
      phone: '+998917778899',
      role: 'user',
      region: 'Farg\'ona',
      city: 'Qo\'qon shahri',
    });

    // 3. 28 xil real va turli toifadagi qurilish materiallari (sifatli HD rasmlar bilan)
    const sampleListings = [
      {
        title: '5 qop sifatli sement (M-500) ortib qolgan',
        description: 'Uyda quyma fundament ishlaridan so\'ng 5 qop sement quruq va nam tegmagan joyda ortib qoldi. Bepul hadya qilaman, kelib olib ketishingiz mumkin.',
        category: 'sement',
        condition: 'yangi',
        dealType: 'bepul',
        price: 0,
        quantity: '5',
        unit: 'qop',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 65,
      },
      {
        title: 'Ispaniya keramik kafeli (Oshxona uchun bezakli)',
        description: 'Oshxona fartugi uchun olingan, 2 quti butun va 1 quti kesilgan bo\'laklari bor. Mozaika yoki kichik xonaga bemalol yetadi.',
        category: 'kafel',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 95000,
        quantity: '3.5',
        unit: 'm²',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 42,
      },
      {
        title: 'Qizil pishgan g\'isht (taxminan 300 dona)',
        description: 'Devor ko\'tarishdan ortib qolgan mustahkam qizil g\'ishtlar. Boshqa qurilish materialiga almashtiraman yoki arzon kelishamiz.',
        category: 'gisht',
        condition: 'yaxshi',
        dealType: 'ayirboshlash',
        exchangeFor: '2 qop rotband shpaklyovka',
        quantity: '300',
        unit: 'dona',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 89,
      },
      {
        title: 'Oq emulsiya bo\'yog\'i (Fasad va ichki devor uchun 15kg)',
        description: 'Zapas uchun olingandi, bankasi ochilmagan germetik holatda. Do\'kondan 30% arzonga beraman.',
        category: 'bo\'yoq',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 120000,
        quantity: '15',
        unit: 'kg',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 51,
      },
      {
        title: 'Gipsokarton listlari (Knauf 9.5mm) va yo\'naltiruvchi profil',
        description: 'Shift osishdan ortib qolgan butun 3 dona list va bir nechta qirqilgan qismlari, shuningdek UD/CD profillar. Bepul beriladi.',
        category: 'gipsokarton',
        condition: 'yaxshi',
        dealType: 'bepul',
        price: 0,
        quantity: '3',
        unit: 'dona',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 110,
      },
      {
        title: 'Yog\'och bruslar (50x100mm) va pol taxtalari',
        description: 'Tom yopishdan ortgan sifatli quruq qarag\'ay bruslari, uzunligi 3 metrdan 8 dona bor.',
        category: 'yog\'och',
        condition: 'yaxshi',
        dealType: 'sotiladi',
        price: 180000,
        quantity: '8',
        unit: 'dona',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1546484396-fb3fc6f95f98?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 74,
      },
      {
        title: 'Akril vanna (170x70) deyarli yangi',
        description: 'Uy dizayni o\'zgargani uchun dush kabinaga almashtirdik. Vanna yangi holatda, oyoqlari va sifoni bilan birga.',
        category: 'santexnika',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 450000,
        quantity: '1',
        unit: 'dona',
        region: 'Toshkent shahar',
        city: 'Chilonzor tumani',
        phone: '+998901112233',
        images: [{ url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop' }],
        owner: user2._id,
        status: 'active',
        views: 135,
      },
      {
        title: 'Eshik MDF (Jigarrang, zamonaviy qulfi bilan)',
        description: 'Xonadon ta\'miridan so\'ng ortgan xona eshigi. Qutisi va petlyalari bor.',
        category: 'eshik',
        condition: 'yaxshi',
        dealType: 'sotiladi',
        price: 250000,
        quantity: '1',
        unit: 'dona',
        region: 'Samarqand',
        city: 'Samarqand shahri',
        phone: '+998934445566',
        images: [{ url: 'https://images.unsplash.com/photo-1534349762230-e0cadf78f5da?q=80&w=800&auto=format&fit=crop' }],
        owner: user3._id,
        status: 'active',
        views: 88,
      },
      {
        title: 'Armatura 12mm qoldiqlari (jami 40 metr)',
        description: 'Kolonna quyishdan qolgan 2 metrlik va 3 metrlik armatura bo\'laklari. Boshqa asbob-uskunaga almashtiraman.',
        category: 'temir',
        condition: 'yaxshi',
        dealType: 'ayirboshlash',
        exchangeFor: 'Bolgarka yoki drel apparati',
        quantity: '40',
        unit: 'metr',
        region: 'Farg\'ona',
        city: 'Qo\'qon shahri',
        phone: '+998917778899',
        images: [{ url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop' }],
        owner: user4._id,
        status: 'active',
        views: 57,
      },
      {
        title: 'Elektr kabellari (Mis sim 3x2.5mm² - 35 metr)',
        description: 'Yashirin montajdan ortgan sifatli GOST talabidagi mis sim. Bepul beraman, muhtoj odam olsin.',
        category: 'elektr',
        condition: 'yangi',
        dealType: 'bepul',
        price: 0,
        quantity: '35',
        unit: 'metr',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 142,
      },
      {
        title: 'Plastik deraza romi (Oq rang, ikki oynali akfa)',
        description: 'O\'lchami 140x120 sm. Balkondan yechib olingan, juda toza va qattiq profilda.',
        category: 'derazalar',
        condition: 'yaxshi',
        dealType: 'sotiladi',
        price: 320000,
        quantity: '1',
        unit: 'dona',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1513694203232-719a280e022f?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 93,
      },
      {
        title: 'Mineral vata (Izolyatsiya) 2 ta butun rulon',
        description: 'Shiftni issiqlik va shovqindan izolyatsiya qilish uchun Ursa brendi vatasi. Ochilmagan paketda.',
        category: 'izolyatsiya',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 150000,
        quantity: '2',
        unit: 'dona',
        region: 'Toshkent shahar',
        city: 'Chilonzor tumani',
        phone: '+998901112233',
        images: [{ url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop' }],
        owner: user2._id,
        status: 'active',
        views: 49,
      },
      {
        title: 'Kafel yopishtirish uchun kley (KNAUF Fliesen 2 qop)',
        description: 'Oshxona tamiridan keyin qolib ketdi. Nam tegmagan, bepul beriladi.',
        category: 'klyey',
        condition: 'yangi',
        dealType: 'bepul',
        price: 0,
        quantity: '2',
        unit: 'qop',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 122,
      },
      {
        title: 'Plintus plastmassa (Kulrang rang, burchaklari bilan)',
        description: 'Pol uchun 10 dona 2.5 metrlik plintuslar va barcha ulovchi fitinglari.',
        category: 'plintus',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 60000,
        quantity: '10',
        unit: 'dona',
        region: 'Samarqand',
        city: 'Samarqand shahri',
        phone: '+998934445566',
        images: [{ url: 'https://images.unsplash.com/photo-1546484396-fb3fc6f95f98?q=80&w=800&auto=format&fit=crop' }],
        owner: user3._id,
        status: 'active',
        views: 31,
      },
      {
        title: 'Asbest shifer (8 to\'lqinli) - 12 dona',
        description: 'Naves qurilishidan ortgan sifatli toza shiferlar. Qolgan narsalarga almashaman.',
        category: 'shifer',
        condition: 'yaxshi',
        dealType: 'ayirboshlash',
        exchangeFor: 'sement yoki bo\'yoq',
        quantity: '12',
        unit: 'dona',
        region: 'Farg\'ona',
        city: 'Qo\'qon shahri',
        phone: '+998917778899',
        images: [{ url: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?q=80&w=800&auto=format&fit=crop' }],
        owner: user4._id,
        status: 'active',
        views: 68,
      },
      {
        title: 'Yuviladigan pol qoplamasi (Laminat 8mm - 6m²)',
        description: 'Yotoqxona montajidan qolgan butun plitkalar, och jigar rang eman fakturasida.',
        category: 'polimer',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 190000,
        quantity: '6',
        unit: 'm²',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1546484396-fb3fc6f95f98?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 83,
      },
      {
        title: 'Qurilish qumi (Yuvilgan daryo qumi 10 qop)',
        description: 'Katta mashinada olib kelingandi, 10 qop ortiqcha bo\'lib qoldi. Bepul olib keting.',
        category: 'qum',
        condition: 'yangi',
        dealType: 'bepul',
        price: 0,
        quantity: '10',
        unit: 'qop',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 97,
      },
      {
        title: 'Alyuminiy zina-stremyanka (3 pog\'onali, mustahkam)',
        description: 'Remont tugadi, ortiqcha joy egallab turgani sababli arzon narxda sotiladi.',
        category: 'alyuminiy',
        condition: 'yaxshi',
        dealType: 'sotiladi',
        price: 130000,
        quantity: '1',
        unit: 'dona',
        region: 'Toshkent shahar',
        city: 'Chilonzor tumani',
        phone: '+998901112233',
        images: [{ url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop' }],
        owner: user2._id,
        status: 'active',
        views: 115,
      },
      {
        title: 'Gips qurilish alebastri (4 qop)',
        description: 'Lepyepka va burchak to\'g\'rilashdan qolgan toza Samarqand gipsi.',
        category: 'gips',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 40000,
        quantity: '4',
        unit: 'qop',
        region: 'Samarqand',
        city: 'Samarqand shahri',
        phone: '+998934445566',
        images: [{ url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop' }],
        owner: user3._id,
        status: 'active',
        views: 44,
      },
      {
        title: 'Santexnika trubalari (Ecoplast 25mm - 20 metr)',
        description: 'Issiq va sovuq suv uchun sifatli plastik quvurlar va ulovchi tirsaklar. Bepul hadya.',
        category: 'santexnika',
        condition: 'yangi',
        dealType: 'bepul',
        price: 0,
        quantity: '20',
        unit: 'metr',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 86,
      },
      {
        title: 'Shag\'al (Mayda fraksiyali 15 qop)',
        description: 'Styajka quyishdan ortib qolgan toza saralangan shag\'al.',
        category: 'shag\'al',
        condition: 'yaxshi',
        dealType: 'sotiladi',
        price: 75000,
        quantity: '15',
        unit: 'qop',
        region: 'Farg\'ona',
        city: 'Qo\'qon shahri',
        phone: '+998917778899',
        images: [{ url: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?q=80&w=800&auto=format&fit=crop' }],
        owner: user4._id,
        status: 'active',
        views: 39,
      },
      {
        title: 'LED panellar (Shift uchun 60x60 - 4 dona)',
        description: 'Ofis yoki do\'kon uchun ajoyib yoritgich, ortiqcha olingani uchun ochilmagan qutida.',
        category: 'elektr',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 160000,
        quantity: '4',
        unit: 'dona',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1558346490-a72e53ae2d4f?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 95,
      },
      {
        title: 'Temir darvoza listi va kvadrat profillar (20x40)',
        description: 'Darvoza tayyorlashdan ortgan metall qismlar, payvandlashga tayyor. Boshqa asbobga almashaman.',
        category: 'temir',
        condition: 'yaxshi',
        dealType: 'ayirboshlash',
        exchangeFor: 'Elektr payvandlash apparati (svarka maskasi)',
        quantity: '1',
        unit: 'dona',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 120,
      },
      {
        title: 'Suyuq oboy (Ipak gips - 5 paket)',
        description: 'Rangli zamonaviy devor qoplamasi. Bepul olib ketishingiz mumkin.',
        category: 'boshqa',
        condition: 'yangi',
        dealType: 'bepul',
        price: 0,
        quantity: '5',
        unit: 'dona',
        region: 'Toshkent shahar',
        city: 'Chilonzor tumani',
        phone: '+998901112233',
        images: [{ url: 'https://images.unsplash.com/photo-1562259949-e8e7689d7828?q=80&w=800&auto=format&fit=crop' }],
        owner: user2._id,
        status: 'active',
        views: 156,
      },
      {
        title: 'Universal silikon germetik (Penoplex 6 dona)',
        description: 'Deraza va vanna chetlarini germetizatsiya qilish uchun shaffof va oq silikonlar.',
        category: 'klyey',
        condition: 'yangi',
        dealType: 'sotiladi',
        price: 90000,
        quantity: '6',
        unit: 'dona',
        region: 'Samarqand',
        city: 'Samarqand shahri',
        phone: '+998934445566',
        images: [{ url: 'https://images.unsplash.com/photo-1589939705384-5185137a7f0f?q=80&w=800&auto=format&fit=crop' }],
        owner: user3._id,
        status: 'active',
        views: 48,
      },
      {
        title: 'Fasad travertin qorishmasi (Katta chelak 25kg)',
        description: 'Tashqi fasadni bezash uchun marmar kukuni qorishmasi. Bepul topshiriladi.',
        category: 'boshqa',
        condition: 'yangi',
        dealType: 'bepul',
        price: 0,
        quantity: '1',
        unit: 'dona',
        region: 'Xorazm',
        city: 'Shovot tumani',
        phone: '+998505719163',
        telegram: 'zohid_warrior',
        images: [{ url: 'https://images.unsplash.com/photo-1590069261209-f8e9b8642343?q=80&w=800&auto=format&fit=crop' }],
        owner: adminUser._id,
        status: 'active',
        views: 104,
      }
    ];

    await Listing.insertMany(sampleListings);
    console.log('✅ Barcha 26 ta elon va yangi admin ma\'lumotlari muvaffaqiyatli saqlandi!');
    console.log(`Admin Email: ${adminUser.email}`);

    // Parol faqat tasodifiy yaratilgan bo'lsa terminalga chiqariladi (bir marta ko'rsatiladi, saqlab qo'ying).
    // .env dan olingan bo'lsa, u allaqachon o'zingizga ma'lum va ekranga chiqarilmaydi.
    if (!adminPasswordFromEnv) {
      console.log(`Admin Parol (tasodifiy, faqat hozir ko'rsatiladi): ${ADMIN_PASSWORD}`);
    }
    if (!user1PasswordFromEnv) {
      console.log(`jasur@gmail.com paroli (tasodifiy, faqat hozir ko'rsatiladi): ${USER1_PASSWORD}`);
    }
    if (!user2PasswordFromEnv) {
      console.log(`sherzod@gmail.com paroli (tasodifiy, faqat hozir ko'rsatiladi): ${USER2_PASSWORD}`);
    }
    if (!user3PasswordFromEnv) {
      console.log(`bobur@gmail.com paroli (tasodifiy, faqat hozir ko'rsatiladi): ${USER3_PASSWORD}`);
    }
    process.exit(0);
  } catch (err) {
    console.error('Xatolik:', err);
    process.exit(1);
  }
};

seedData();