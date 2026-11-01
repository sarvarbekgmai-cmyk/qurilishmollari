const express = require('express');
const router = express.Router();
const User = require('../models/User');
const Listing = require('../models/Listing');
const { protect } = require('../middleware/auth');

// Foydalanuvchi profili
router.get('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }
    
    const listings = await Listing.find({ owner: req.params.id, status: 'active' })
      .sort('-createdAt')
      .limit(10);
    
    res.json({ success: true, user, listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// Avatar yuklash
router.put('/avatar', protect, async (req, res) => {
  try {
    const { avatar, avatarPublicId } = req.body;
    const user = await User.findByIdAndUpdate(
      req.user._id,
      { avatar, avatarPublicId },
      { new: true }
    );
    res.json({ success: true, user });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;
