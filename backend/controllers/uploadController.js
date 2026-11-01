const fs = require('fs');
const path = require('path');
const multer = require('multer');
const cloudinary = require('../config/cloudinary');
const streamifier = require('streamifier');

// Agar Cloudinary sozlanmagan bo'lsa, lokal `uploads` papkasiga yuklash
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const isCloudinaryConfigured = () => {
  return (
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_CLOUD_NAME !== 'your-cloud-name' &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_KEY !== 'your-api-key'
  );
};

// Disk Storage
const diskStorage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, 'buildshare-' + uniqueSuffix + ext);
  }
});

// Memory Storage for Cloudinary
const memoryStorage = multer.memoryStorage();

const upload = multer({
  storage: isCloudinaryConfigured() ? memoryStorage : diskStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Faqat rasm fayllari yuklanadi'), false);
    }
  }
});

exports.uploadMiddleware = upload.array('images', 5);

// Rasm yuklash kontrolleri
exports.uploadImages = async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, message: 'Rasm tanlanmadi' });
    }

    // 1. Agar Cloudinary API kalitlari bo'lsa:
    if (isCloudinaryConfigured()) {
      const uploadPromises = req.files.map((file) => {
        return new Promise((resolve, reject) => {
          const uploadStream = cloudinary.uploader.upload_stream(
            {
              folder: 'qurilish-materiallari',
              transformation: [{ width: 1000, height: 800, crop: 'limit', quality: 'auto' }]
            },
            (error, result) => {
              if (error) reject(error);
              else resolve({ url: result.secure_url, publicId: result.public_id });
            }
          );
          streamifier.createReadStream(file.buffer).pipe(uploadStream);
        });
      });

      const images = await Promise.all(uploadPromises);
      return res.json({ success: true, images });
    }

    // 2. Agar Cloudinary hali ulanmagan bo'lsa - Lokal serverga xatosiz saqlash:
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const images = req.files.map((file) => ({
      url: `${baseUrl}/uploads/${file.filename}`,
      publicId: file.filename
    }));

    return res.json({ success: true, images });
  } catch (error) {
    console.error('Rasm yuklashda xato:', error);
    res.status(500).json({ success: false, message: error.message || 'Rasm yuklashda xatolik yuz berdi' });
  }
};

// Rasm o'chirish
exports.deleteImage = async (req, res) => {
  try {
    const { publicId } = req.body;
    if (!publicId) {
      return res.status(400).json({ success: false, message: 'publicId ko\'rsatilmadi' });
    }

    if (isCloudinaryConfigured()) {
      await cloudinary.uploader.destroy(publicId);
    } else {
      const filePath = path.join(uploadDir, publicId);
      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath);
      }
    }

    res.json({ success: true, message: 'Rasm o\'chirildi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || 'Xatolik' });
  }
};
