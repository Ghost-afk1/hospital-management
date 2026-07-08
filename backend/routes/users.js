const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { verifyToken } = require('../middleware/auth');

// Get users by role (with optional search)
router.get('/', verifyToken, async (req, res) => {
  try {
    const { role, search } = req.query;
    
    let query = {};
    if (role) {
      if (role === 'doctor') {
        query.role = 'employee';
        query.designation = 'doctor';
      } else {
        query.role = role;
      }
    }

    if (search) {
      query.name = { $regex: search, $options: 'i' };
    }

    const users = await User.find(query).select('name role designation department email').limit(10);
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
