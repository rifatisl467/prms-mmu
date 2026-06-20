const express = require('express');
const router = express.Router();

// import renter and admin controllers
const { registerRenter, loginRenter } = require('../controllers/renterController');
const { loginAdmin } = require('../controllers/adminController');

// renter routes
router.post('/renter/register', registerRenter);
router.post('/renter/login', loginRenter);

// admin routes
router.post('/admin/login', loginAdmin);

module.exports = router;