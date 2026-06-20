const jwt = require('jsonwebtoken');
const Admin = require('../models/admin');

// admin login
const loginAdmin = async (req, res) => {
  try {
    // get username and password from login form
    const { username, password } = req.body;

    // find the admin from data
    const admin = await Admin.findOne({ username });
    if (!admin) {
      return res.status(400).json({ message: 'Admin not found' });
    }

    // check pw and pop up wrong pw error
    if (admin.password !== password) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    //  correct and 15 day login validity
    const token = jwt.sign(
      { id: admin._id, role: 'admin', society: admin.society },
      process.env.JWT_SECRET,
      { expiresIn: '15d' }
    );

    res.json({ token, role: 'admin', society: admin.society });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { loginAdmin };