const jwt = require('jsonwebtoken');
const User = require('../models/User');

exports.protect = async (req, res, next) => {
  try {
    let token;
    
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    
    if (!token) {
      return res.status(401).json({ 
        success: false, 
        message: 'Tizimga kirish uchun avval ro\'yxatdan o\'ting' 
      });
    }
    
    const secret = process.env.JWT_SECRET || 'qurilish-materiallari-super-secret-key-2024';
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);
    
    if (!user) {
      return res.status(401).json({ 
        success: false, 
        message: 'Foydalanuvchi topilmadi' 
      });
    }
    
    if (user.isBlocked) {
      return res.status(403).json({ 
        success: false, 
        message: 'Sizning hisobingiz bloklangan' 
      });
    }
    
    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ 
      success: false, 
      message: 'Token yaroqsiz yoki muddati tugagan' 
    });
  }
};

exports.admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    return next();
  }
  return res.status(403).json({ 
    success: false, 
    message: 'Bu amalni bajarish uchun admin huquqi kerak' 
  });
};

exports.optionalAuth = async (req, res, next) => {
  try {
    let token;
    if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
      token = req.headers.authorization.split(' ')[1];
    }
    if (token) {
      const secret = process.env.JWT_SECRET || 'qurilish-materiallari-super-secret-key-2024';
    const decoded = jwt.verify(token, secret);
      req.user = await User.findById(decoded.id);
    }
  } catch (error) {
    // Token invalid, continue as guest
  }
  next();
};
