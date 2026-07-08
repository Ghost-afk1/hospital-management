const express = require('express');
const Bed = require('../models/Bed');
const { verifyToken, checkRole } = require('../middleware/auth');

const router = express.Router();

// GET availability is open to all authenticated users
router.get('/', verifyToken, async (req, res) => {
  try {
    const beds = await Bed.find().populate('patientId', 'name');
    res.json(beds);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Assign/discharge restricted to receptionist/nurse/admin - Tier 1 Feature 2
router.post('/', verifyToken, checkRole(['receptionist', 'nurse', 'admin']), async (req, res) => {
  try {
    const { bedNumber, status, patientId } = req.body;
    const newBed = new Bed({ bedNumber, status, patientId });
    await newBed.save();
    
    // Emit to socket room
    const populatedBed = await Bed.findById(newBed._id).populate('patientId', 'name');
    req.io.to('beds').emit('bedUpdate', populatedBed);
    
    res.status(201).json(populatedBed);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

router.patch('/:id', verifyToken, checkRole(['receptionist', 'nurse', 'admin']), async (req, res) => {
  try {
    const { status, patientId } = req.body;
    const bed = await Bed.findById(req.params.id);
    if (!bed) return res.status(404).json({ error: 'Bed not found' });
    
    bed.status = status;
    if (status === 'available') {
      bed.patientId = null;
    } else if (patientId) {
      bed.patientId = patientId;
    }
    
    await bed.save();
    
    const populatedBed = await Bed.findById(bed._id).populate('patientId', 'name');
    req.io.to('beds').emit('bedUpdate', populatedBed);
    
    res.json(populatedBed);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

module.exports = router;
