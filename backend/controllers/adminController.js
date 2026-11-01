const User = require('../models/User');
const Listing = require('../models/Listing');

// Admin: Barcha foydalanuvchilar
exports.getAllUsers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const query = {};
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [users, total] = await Promise.all([
      User.find(query).sort('-createdAt').skip(skip).limit(parseInt(limit)),
      User.countDocuments(query)
    ]);
    
    res.json({ success: true, users, total, totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Barcha e'lonlar
exports.getAllListings = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, search } = req.query;
    const query = {};
    if (status && status !== 'barchasi') query.status = status;
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    const [listings, total] = await Promise.all([
      Listing.find(query)
        .populate('owner', 'name email')
        .sort('-createdAt')
        .skip(skip)
        .limit(parseInt(limit)),
      Listing.countDocuments(query)
    ]);
    
    res.json({ success: true, listings, total, totalPages: Math.ceil(total / parseInt(limit)) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Statistika
exports.getAdminStats = async (req, res) => {
  try {
    const [
      totalUsers, totalListings, activeListings, blockedUsers,
      todayListings, todayUsers
    ] = await Promise.all([
      User.countDocuments(),
      Listing.countDocuments(),
      Listing.countDocuments({ status: 'active' }),
      User.countDocuments({ isBlocked: true }),
      Listing.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } }),
      User.countDocuments({ createdAt: { $gte: new Date(new Date().setHours(0,0,0,0)) } })
    ]);
    
    res.json({
      success: true,
      stats: {
        totalUsers, totalListings, activeListings, blockedUsers,
        todayListings, todayUsers
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Foydalanuvchini bloklash/ochish
exports.toggleBlockUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }
    
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Adminni bloklash mumkin emas' });
    }
    
    user.isBlocked = !user.isBlocked;
    await user.save();
    
    res.json({
      success: true,
      message: user.isBlocked ? 'Foydalanuvchi bloklandi' : 'Foydalanuvchi blokdan chiqarildi',
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Foydalanuvchini o'chirish
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }
    
    if (user.role === 'admin') {
      return res.status(400).json({ success: false, message: 'Adminni o\'chirish mumkin emas' });
    }
    
    // Foydalanuvchi e'lonlarini o'chirish
    await Listing.deleteMany({ owner: user._id });
    await User.findByIdAndDelete(req.params.id);
    
    res.json({ success: true, message: 'Foydalanuvchi va uning e\'lonlari o\'chirildi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: E'lon statusini o'zgartirish
exports.updateListingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const listing = await Listing.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('owner', 'name email');
    
    if (!listing) {
      return res.status(404).json({ success: false, message: 'E\'lon topilmadi' });
    }
    
    res.json({ success: true, listing, message: 'E\'lon statusi yangilandi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: E'lonni o'chirish
exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findByIdAndDelete(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'E\'lon topilmadi' });
    }
    
    await User.findByIdAndUpdate(listing.owner, {
      $pull: { listings: listing._id }
    });
    
    res.json({ success: true, message: 'E\'lon o\'chirildi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Admin: Rolni o'zgartirish
exports.changeUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    const user = await User.findByIdAndUpdate(
      req.params.id,
      { role },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).json({ success: false, message: 'Foydalanuvchi topilmadi' });
    }
    
    res.json({ success: true, user, message: 'Rol yangilandi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
