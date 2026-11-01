const Message = require('../models/Message');
const User = require('../models/User');

// Xabar yuborish
exports.sendMessage = async (req, res) => {
  try {
    const { receiverId, text, listingId } = req.body;
    
    if (receiverId === req.user._id.toString()) {
      return res.status(400).json({ success: false, message: 'O\'zingizga xabar yubora olmaysiz' });
    }
    
    const receiver = await User.findById(receiverId);
    if (!receiver) {
      return res.status(404).json({ success: false, message: 'Qabul qiluvchi topilmadi' });
    }
    
    const message = await Message.create({
      sender: req.user._id,
      receiver: receiverId,
      listing: listingId || null,
      text
    });
    
    await message.populate('sender', 'name avatar');
    await message.populate('receiver', 'name avatar');
    
    res.status(201).json({ success: true, message });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Suhbatdoshlar ro'yxati
exports.getConversations = async (req, res) => {
  try {
    const userId = req.user._id;
    
    const messages = await Message.find({
      $or: [{ sender: userId }, { receiver: userId }]
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .populate('listing', 'title images')
      .sort('-createdAt');
    
    // Unikal suhbatdoshlar
    const conversationsMap = new Map();
    
    for (const msg of messages) {
      const otherId = msg.sender._id.toString() === userId.toString()
        ? msg.receiver._id.toString()
        : msg.sender._id.toString();
      
      if (!conversationsMap.has(otherId)) {
        const otherUser = msg.sender._id.toString() === userId.toString()
          ? msg.receiver
          : msg.sender;
        
        const unreadCount = await Message.countDocuments({
          sender: otherId,
          receiver: userId,
          isRead: false
        });
        
        conversationsMap.set(otherId, {
          user: otherUser,
          lastMessage: msg,
          unreadCount
        });
      }
    }
    
    const conversations = Array.from(conversationsMap.values());
    res.json({ success: true, conversations });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Bitta suhbat xabarlari
exports.getMessages = async (req, res) => {
  try {
    const userId = req.user._id;
    const otherId = req.params.userId;
    
    const messages = await Message.find({
      $or: [
        { sender: userId, receiver: otherId },
        { sender: otherId, receiver: userId }
      ]
    })
      .populate('sender', 'name avatar')
      .populate('receiver', 'name avatar')
      .populate('listing', 'title images category')
      .sort('createdAt');
    
    // O'qilmagan xabarlarni o'qilgan qilish
    await Message.updateMany(
      { sender: otherId, receiver: userId, isRead: false },
      { isRead: true }
    );
    
    res.json({ success: true, messages });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// O'qilmagan xabarlar soni
exports.getUnreadCount = async (req, res) => {
  try {
    const count = await Message.countDocuments({
      receiver: req.user._id,
      isRead: false
    });
    res.json({ success: true, count });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
