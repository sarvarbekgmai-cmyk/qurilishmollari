const mongoose = require('mongoose');

const listingSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Sarlavha kiritilishi shart'],
    trim: true,
    minlength: [5, 'Sarlavha kamida 5 ta belgidan iborat bo\'lishi kerak'],
    maxlength: [100, 'Sarlavha 100 ta belgidan oshmasligi kerak']
  },
  description: {
    type: String,
    required: [true, 'Tavsif kiritilishi shart'],
    trim: true,
    maxlength: [2000, 'Tavsif 2000 ta belgidan oshmasligi kerak']
  },
  category: {
    type: String,
    required: [true, 'Kategoriya tanlanishi shart'],
    enum: [
      'gisht', 'kafel', 'sement', 'qum', 'shag\'al', 'gips',
      'bo\'yoq', 'yog\'och', 'temir', 'alyuminiy', 'shifer',
      'eshik', 'derazalar', 'santexnika', 'elektr', 'izolyatsiya',
      'gipsokarton', 'klyey', 'plintus', 'polimer', 'boshqa'
    ]
  },
  condition: {
    type: String,
    required: [true, 'Holati tanlanishi shart'],
    enum: ['yangi', 'yaxshi', 'qoniqarli', 'ishlatilgan']
  },
  dealType: {
    type: String,
    required: [true, 'Kelishuv turi tanlanishi shart'],
    enum: ['bepul', 'sotiladi', 'ayirboshlash']
  },
  price: {
    type: Number,
    default: 0
  },
  exchangeFor: {
    type: String,
    default: '',
    trim: true
  },
  quantity: {
    type: String,
    trim: true,
    default: ''
  },
  unit: {
    type: String,
    enum: ['dona', 'kg', 'litr', 'm²', 'm³', 'metr', 'qop', 'blok', ''],
    default: ''
  },
  images: [{
    url: { type: String },
    publicId: { type: String }
  }],
  region: {
    type: String,
    required: [true, 'Viloyat kiritilishi shart'],
    trim: true
  },
  city: {
    type: String,
    required: [true, 'Shahar/tuman kiritilishi shart'],
    trim: true
  },
  address: {
    type: String,
    trim: true,
    default: ''
  },
  phone: {
    type: String,
    trim: true,
    default: ''
  },
  showPhone: {
    type: Boolean,
    default: true
  },
  telegram: {
    type: String,
    trim: true,
    default: ''
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['active', 'sold', 'hidden', 'rejected'],
    default: 'active'
  },
  isApproved: {
    type: Boolean,
    default: true
  },
  views: {
    type: Number,
    default: 0
  },
  savedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  isFeatured: {
    type: Boolean,
    default: false
  }
}, { timestamps: true });

// Index for search
listingSchema.index({ title: 'text', description: 'text' });
listingSchema.index({ category: 1 });
listingSchema.index({ region: 1, city: 1 });
listingSchema.index({ dealType: 1 });
listingSchema.index({ status: 1 });

module.exports = mongoose.model('Listing', listingSchema);
