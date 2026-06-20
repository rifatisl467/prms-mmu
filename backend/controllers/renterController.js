const jwt = require('jsonwebtoken');
const Renter = require('../models/renter');

// Register a new renter
const registerRenter = async (req, res) => {
  try {
    const { full_name, renter_id, password } = req.body;

    // Validate renter ID format
    const renterIdFormat = /^R-\d{4}$/;
    if (!renterIdFormat.test(renter_id)) {
      return res.status(400).json({ message: 'Renter ID must be in format R-0001, R-0002, etc.' });
    }

    // Is this renter ID already used?
    const existing = await Renter.findOne({ renter_id });
    if (existing) {
      return res.status(400).json({ message: 'This renter ID is already registered' });
    }

    // Save the new renter to the database
    await Renter.create({ full_name, renter_id, password });

    res.status(201).json({ message: 'Renter registered successfully' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Renter login
const loginRenter = async (req, res) => {
  try {
    const { renter_id, password } = req.body;

    const renter = await Renter.findOne({ renter_id });
    if (!renter) {
      return res.status(400).json({ message: 'Renter not found' });
    }

    if (renter.password !== password) {
      return res.status(400).json({ message: 'Invalid password' });
    }

    const token = jwt.sign(
      { id: renter._id, role: 'renter' },
      process.env.JWT_SECRET,
      { expiresIn: '15d' }
    );

    res.json({ token, role: 'renter' });

  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

module.exports = { registerRenter, loginRenter };