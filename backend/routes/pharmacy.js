const express = require('express');
const router = express.Router();
const PharmacyItem = require('../models/PharmacyItem');
const PharmacyLog = require('../models/PharmacyLog');
const { verifyToken, checkRole } = require('../middleware/auth');

// Get all inventory
router.get('/items', verifyToken, async (req, res) => {
  try {
    const items = await PharmacyItem.find();
    res.json(items);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Add new item (Pharmacist/Admin)
router.post('/items', verifyToken, checkRole(['pharmacist', 'admin']), async (req, res) => {
  try {
    const newItem = new PharmacyItem(req.body);
    await newItem.save();
    res.status(201).json(newItem);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Dispense or Restock (Updates inventory and creates a log)
router.post('/logs', verifyToken, checkRole(['pharmacist', 'admin']), async (req, res) => {
  try {
    const { itemId, patientId, quantity, action } = req.body;
    
    const item = await PharmacyItem.findById(itemId);
    if (!item) return res.status(404).json({ error: 'Item not found' });

    if (action === 'dispense') {
      if (item.stock < quantity) return res.status(400).json({ error: 'Insufficient stock' });
      item.stock -= quantity;
    } else if (action === 'restock') {
      item.stock += quantity;
    }

    await item.save();

    const newLog = new PharmacyLog({
      itemId,
      userId: req.user._id,
      patientId: patientId || null,
      quantity,
      action
    });
    await newLog.save();

    res.status(201).json({ item, log: newLog });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Get logs (Pharmacist/Admin)
router.get('/logs', verifyToken, checkRole(['pharmacist', 'admin']), async (req, res) => {
  try {
    const logs = await PharmacyLog.find().populate('itemId', 'name').populate('userId', 'name').populate('patientId', 'name').sort({ createdAt: -1 });
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
