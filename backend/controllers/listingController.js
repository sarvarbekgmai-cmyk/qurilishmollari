const Listing = require('../models/Listing');
const User = require('../models/User');

// Barcha e'lonlarni olish (qidiruv, filtrlash)
exports.getListings = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 12,
      category,
      dealType,
      condition,
      region,
      city,
      search,
      sort = '-createdAt',
      status = 'active'
    } = req.query;
    
    const query = { status };
    
    if (category && category !== 'barchasi') query.category = category;
    if (dealType && dealType !== 'barchasi') query.dealType = dealType;
    if (condition && condition !== 'barchasi') query.condition = condition;
    if (region && region !== 'barchasi') query.region = { $regex: region, $options: 'i' };
    if (city) query.city = { $regex: city, $options: 'i' };
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    const skip = (parseInt(page) - 1) * parseInt(limit);
    
    const [listings, total] = await Promise.all([
      Listing.find(query)
        .populate('owner', 'name avatar phone region city createdAt')
        .sort(sort)
        .skip(skip)
        .limit(parseInt(limit)),
      Listing.countDocuments(query)
    ]);
    
    res.json({
      success: true,
      listings,
      totalPages: Math.ceil(total / parseInt(limit)),
      currentPage: parseInt(page),
      total
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Bitta e'lonni olish
exports.getListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id)
      .populate('owner', 'name avatar phone region city telegram createdAt listings');
    
    if (!listing) {
      return res.status(404).json({ success: false, message: 'E\'lon topilmadi' });
    }
    
    // Ko'rishlar sonini oshirish
    listing.views += 1;
    await listing.save();
    
    res.json({ success: true, listing });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// E'lon yaratish
exports.createListing = async (req, res) => {
  try {
    const listingData = {
      ...req.body,
      owner: req.user._id
    };
    
    // Narx faqat sotiladi turi uchun
    if (listingData.dealType !== 'sotiladi') {
      listingData.price = 0;
    }
    
    const listing = await Listing.create(listingData);
    
    // Foydalanuvchiga qo'shish
    await User.findByIdAndUpdate(req.user._id, {
      $push: { listings: listing._id }
    });
    
    await listing.populate('owner', 'name avatar phone region city');
    
    res.status(201).json({
      success: true,
      listing,
      message: 'E\'lon muvaffaqiyatli joylashtirildi'
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// E'lonni yangilash
exports.updateListing = async (req, res) => {
  try {
    let listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ success: false, message: 'E\'lon topilmadi' });
    }
    
    // Faqat owner yoki admin o'zgartira oladi
    if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Bu amalni bajarishga ruxsat yo\'q' });
    }
    
    listing = await Listing.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    }).populate('owner', 'name avatar phone');
    
    res.json({ success: true, listing, message: 'E\'lon yangilandi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// E'lonni o'chirish
exports.deleteListing = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    
    if (!listing) {
      return res.status(404).json({ success: false, message: 'E\'lon topilmadi' });
    }
    
    if (listing.owner.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      return res.status(403).json({ success: false, message: 'Bu amalni bajarishga ruxsat yo\'q' });
    }
    
    await Listing.findByIdAndDelete(req.params.id);
    
    // Foydalanuvchi listidan o'chirish
    await User.findByIdAndUpdate(listing.owner, {
      $pull: { listings: listing._id }
    });
    
    res.json({ success: true, message: 'E\'lon o\'chirildi' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Saqlangan e'lonlar
exports.toggleSave = async (req, res) => {
  try {
    const listing = await Listing.findById(req.params.id);
    if (!listing) {
      return res.status(404).json({ success: false, message: 'E\'lon topilmadi' });
    }
    
    const user = await User.findById(req.user._id);
    const isSaved = user.savedListings.includes(req.params.id);
    
    if (isSaved) {
      await User.findByIdAndUpdate(req.user._id, { $pull: { savedListings: req.params.id } });
      await Listing.findByIdAndUpdate(req.params.id, { $pull: { savedBy: req.user._id } });
    } else {
      await User.findByIdAndUpdate(req.user._id, { $push: { savedListings: req.params.id } });
      await Listing.findByIdAndUpdate(req.params.id, { $push: { savedBy: req.user._id } });
    }
    
    res.json({ success: true, saved: !isSaved });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Mening e'lonlarim
exports.getMyListings = async (req, res) => {
  try {
    const { status } = req.query;
    const query = { owner: req.user._id };
    if (status) query.status = status;
    
    const listings = await Listing.find(query).sort('-createdAt');
    res.json({ success: true, listings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Saqlangan e'lonlarim
exports.getSavedListings = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate({
      path: 'savedListings',
      populate: { path: 'owner', select: 'name avatar' }
    });
    
    res.json({ success: true, listings: user.savedListings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

// Statistika uchun
exports.getStats = async (req, res) => {
  try {
    const [total, bepul, sotiladi, ayirboshlash] = await Promise.all([
      Listing.countDocuments({ status: 'active' }),
      Listing.countDocuments({ status: 'active', dealType: 'bepul' }),
      Listing.countDocuments({ status: 'active', dealType: 'sotiladi' }),
      Listing.countDocuments({ status: 'active', dealType: 'ayirboshlash' })
    ]);
    
    res.json({ success: true, stats: { total, bepul, sotiladi, ayirboshlash } });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
