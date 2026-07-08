const express = require('express');
const Record = require('../models/Record');
const AuditLog = require('../models/AuditLog');
const { verifyToken, checkRole } = require('../middleware/auth');
const auditMiddleware = require('../middleware/audit');

const router = express.Router();

// Get audit logs - Admins only
router.get('/audit', verifyToken, checkRole(['admin']), async (req, res) => {
  try {
    const logs = await AuditLog.find().populate('userId', 'name email').sort({ timestamp: -1 }).limit(100);
    res.json(logs);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// All routes below are wrapped with auditMiddleware
router.use(auditMiddleware);

// Get records
router.get('/', verifyToken, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patientId = req.user._id;
    if (req.user.role === 'employee' && req.user.designation === 'doctor') query.doctorId = req.user._id;
    
    const records = await Record.find(query).populate('patientId doctorId', 'name email');
    res.json(records);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get a specific record
router.get('/:id', verifyToken, async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);
    if (!record) return res.status(404).json({ error: 'Not found' });
    
    if (req.user.role === 'patient' && record.patientId.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Forbidden' });
    }
    
    res.json(record);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create record - Doctors/Admins
router.post('/', verifyToken, checkRole(['doctor', 'admin']), async (req, res) => {
  try {
    const { patientId, doctorId, diagnosis, prescription } = req.body;
    const newRecord = new Record({
      patientId,
      doctorId: doctorId || req.user._id,
      diagnosis,
      prescription
    });
    await newRecord.save();
    res.status(201).json(newRecord);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Update record - Doctors/Admins
router.patch('/:id', verifyToken, checkRole(['doctor', 'admin']), async (req, res) => {
  try {
    const record = await Record.findById(req.params.id);
    if (!record) return res.status(404).json({ error: 'Not found' });
    
    // Store before state for audit middleware
    req.auditBeforeState = record.toObject();

    Object.assign(record, req.body);
    await record.save();
    
    res.json(record);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
