const express = require('express');
const router = express.Router();
const { uploadImages, deleteImage, uploadMiddleware } = require('../controllers/uploadController');
const { protect } = require('../middleware/auth');

router.post('/images', protect, uploadMiddleware, uploadImages);
router.delete('/image', protect, deleteImage);

module.exports = router;
