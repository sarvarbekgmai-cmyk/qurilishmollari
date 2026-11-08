const User = require('../models/User');
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'qurilish-materiallari-super-secret-key-2024';

const signToken = (id) => {
  return jwt.sign({ id }, JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '30d'
  });
};

const sendTokenResponse = (user, statusCode, res) => {
  const token = signToken(user._id);
  
  const userResponse = {
    _id: user._id,
    name: user.name,
    email: user.email,
    phone: user.phone,
    avatar: user.avatar,
    region: user.region,
    city: user.city,
    role: user.role,
    language: user.language,
    theme: user.theme,
    createdAt: user.createdAt
  };
  
  res.status(statusCode).json({
    success: true,
    token,
    user: userResponse
  });
};

// Ro'yxatdan o'tish
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone, region, city } = req.body;
    
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'Bu email allaqachon ro\'yxatdan o\'tgan'
      });
    }
    
    const user = await User.create({
      name,
      email,
      password,
      phone: phone || '',
      region: region || '',
      city: city || ''
    });
    
    sendTokenResponse(user, 201, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server xatosi'
    });
  }
};

// Kirish
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;
    
    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Email va parol kiritilishi shart'
      });
    }
    
    const user = await User.findOne({ email }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Email yoki parol noto\'g\'ri'
      });
    }
    
    if (user.isBlocked) {
      return res.status(403).json({
        success: false,
        message: 'Sizning hisobingiz bloklangan'
      });
    }
    
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Email yoki parol noto\'g\'ri'
      });
    }
    
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message || 'Server xatosi'
    });
  }
};

// Joriy foydalanuvchi
exports.getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    res.json({
      success: true,
      user
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Profilni yangilash
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, region, city, language, theme, avatar } = req.body;
    
    const updateFields = { name, phone, region, city, language, theme };
    if (avatar) {
      updateFields.avatar = avatar;
    }
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true, runValidators: true }
    );
    
    res.json({
      success: true,
      user: updatedUser,
      message: 'Profil yangilandi'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Parolni o'zgartirish
exports.changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    
    const user = await User.findById(req.user.id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: 'Joriy parol noto\'g\'ri'
      });
    }
    
    user.password = newPassword;
    await user.save();
    
    sendTokenResponse(user, 200, res);
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
