const express = require('express');
const router = express.Router();
const { protect, adminOnly, renterOnly } = require('../middleware/auth');
const { getApprovedRooms, getRoomById } = require('../controllers/roomBrowserController');
const { uploadRoom, getMyListings } = require('../controllers/roomRenterController');
const { getPendingRooms, approveRoom, rejectRoom } = require('../controllers/roomAdminController');
const multer = require('multer');
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const cloudinary = require('../config/cloudinary');

// Use Cloudinary storage instead of local disk storage
const storage = new CloudinaryStorage({
  cloudinary: cloudinary,
  params: {
    folder: 'prms_rooms',
    allowed_formats: ['jpg', 'jpeg', 'png', 'webp']
  }
});
const upload = multer({ storage });

// Public
router.get('/', getApprovedRooms);

// Renter — must be before /:id
router.get('/my-listings', protect, renterOnly, getMyListings);
router.post('/upload', protect, renterOnly, upload.single('photo'), uploadRoom);

// Admin
router.get('/admin/pending', protect, adminOnly, getPendingRooms);
router.put('/admin/approve/:id', protect, adminOnly, approveRoom);
router.put('/admin/reject/:id', protect, adminOnly, rejectRoom);

// Public — must be last
router.get('/:id', getRoomById);

module.exports = router;