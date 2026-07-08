const express = require('express');
const Bill = require('../models/Bill');
const IdempotencyKey = require('../models/IdempotencyKey');
const { verifyToken, checkRole } = require('../middleware/auth');

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patientId = req.user._id;
    
    const bills = await Bill.find(query).populate('patientId', 'name email');
    res.json(bills);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

router.post('/', verifyToken, checkRole(['receptionist', 'admin']), async (req, res) => {
  try {
    const { patientId, amount, description } = req.body;
    const newBill = new Bill({ patientId, amount, description });
    await newBill.save();
    res.status(201).json(newBill);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Idempotent payment endpoint - Tier 1 Feature 4
router.post('/pay', verifyToken, checkRole(['patient', 'admin']), async (req, res) => {
  try {
    const idempotencyKey = req.headers['idempotency-key'];
    if (!idempotencyKey) {
      return res.status(400).json({ error: 'Idempotency-Key header required' });
    }

    // Check if key exists
    const existingKey = await IdempotencyKey.findOne({ key: idempotencyKey });
    if (existingKey) {
      return res.status(existingKey.statusCode).json(existingKey.responseBody);
    }

    const { billId } = req.body;
    const bill = await Bill.findById(billId);
    
    if (!bill) {
      const response = { error: 'Bill not found' };
      await IdempotencyKey.create({ key: idempotencyKey, statusCode: 404, responseBody: response });
      return res.status(404).json(response);
    }
    
    if (req.user.role === 'patient' && bill.patientId.toString() !== req.user._id.toString()) {
      const response = { error: 'Forbidden' };
      await IdempotencyKey.create({ key: idempotencyKey, statusCode: 403, responseBody: response });
      return res.status(403).json(response);
    }

    if (bill.status === 'paid') {
      const response = { error: 'Bill already paid' };
      await IdempotencyKey.create({ key: idempotencyKey, statusCode: 400, responseBody: response });
      return res.status(400).json(response);
    }

    // Process payment (simulated)
    bill.status = 'paid';
    await bill.save();

    const response = { message: 'Payment successful', bill };
    await IdempotencyKey.create({ key: idempotencyKey, statusCode: 200, responseBody: response });
    
    res.status(200).json(response);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
