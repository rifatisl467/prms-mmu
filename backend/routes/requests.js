const express = require('express');
const router = express.Router();
const { protect, adminOnly } = require('../middleware/auth');
const { submitRequest, getPendingRequests, approveRequest, rejectRequest } = require('../controllers/requestsController');

// public — student submits a room request (no login needed)
router.post('/', submitRequest);

// admin — view pending requests for their society
router.get('/admin/pending', protect, adminOnly, getPendingRequests);

// admin — approve a request
router.put('/admin/approve/:id', protect, adminOnly, approveRequest);

// admin — reject a request
router.put('/admin/reject/:id', protect, adminOnly, rejectRequest);

module.exports = router;