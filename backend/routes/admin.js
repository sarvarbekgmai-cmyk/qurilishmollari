const express = require('express');
const router = express.Router();
const {
  getAllUsers, getAllListings, getAdminStats,
  toggleBlockUser, deleteUser, updateListingStatus,
  deleteListing, changeUserRole
} = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.use(protect, admin);

router.get('/stats', getAdminStats);
router.get('/users', getAllUsers);
router.get('/listings', getAllListings);
router.put('/users/:id/block', toggleBlockUser);
router.put('/users/:id/role', changeUserRole);
router.delete('/users/:id', deleteUser);
router.put('/listings/:id/status', updateListingStatus);
router.delete('/listings/:id', deleteListing);

module.exports = router;
