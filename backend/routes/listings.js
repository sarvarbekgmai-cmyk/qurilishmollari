const express = require('express');
const router = express.Router();
const {
  getListings, getListing, createListing, updateListing,
  deleteListing, toggleSave, getMyListings, getSavedListings, getStats
} = require('../controllers/listingController');
const { protect, optionalAuth } = require('../middleware/auth');

router.get('/stats', getStats);
router.get('/', optionalAuth, getListings);
router.get('/my', protect, getMyListings);
router.get('/saved', protect, getSavedListings);
router.get('/:id', optionalAuth, getListing);
router.post('/', protect, createListing);
router.put('/:id', protect, updateListing);
router.delete('/:id', protect, deleteListing);
router.post('/:id/save', protect, toggleSave);

module.exports = router;
