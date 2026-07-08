const express = require('express');
const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Notification = require('../models/Notification');
const { verifyToken, checkRole } = require('../middleware/auth');

const router = express.Router();

// Get all appointments (Admin can see all, doctor sees theirs, patient sees theirs)
router.get('/', verifyToken, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'patient') query.patientId = req.user._id;
    if (req.user.role === 'employee' && req.user.designation === 'doctor') query.doctorId = req.user._id;
    // admin sees all

    const appointments = await Appointment.find(query).populate('patientId doctorId', 'name email');
    res.json(appointments);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get booked slots for a specific doctor and date
router.get('/slots', verifyToken, async (req, res) => {
  try {
    const { doctorId, date } = req.query;
    if (!doctorId || !date) return res.status(400).json({ error: 'Missing parameters' });
    
    const appointments = await Appointment.find({ doctorId, date, status: 'booked' });
    const bookedSlots = appointments.map(a => a.slot);
    res.json(bookedSlots);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Book an appointment - Tier 1 Feature 1
router.post('/', verifyToken, checkRole(['patient', 'receptionist', 'admin']), async (req, res) => {
  const session = await mongoose.startSession();
  session.startTransaction();
  
  try {
    const { doctorId, date, slot } = req.body;
    const patientId = req.user.role === 'patient' ? req.user._id : req.body.patientId;

    const newAppointment = new Appointment({
      patientId,
      doctorId,
      date,
      slot,
      status: 'booked'
    });

    await newAppointment.save({ session });
    await session.commitTransaction();
    session.endSession();
    
    // Create notification for the doctor OUTSIDE the transaction
    // (MongoDB cannot implicitly create a new collection inside a transaction)
    try {
      const notification = new Notification({
        userId: doctorId,
        message: `New appointment booked for ${date} at ${slot}`
      });
      await notification.save();
      req.io.emit(`notification_${doctorId}`, notification);
    } catch (notifErr) {
      console.error('Failed to send notification', notifErr);
    }

    res.status(201).json(newAppointment);
  } catch (err) {
    try {
      await session.abortTransaction();
    } catch (abortErr) {
      // Ignore abort errors
    }
    session.endSession();
    
    // Duplicate key error (11000) or WriteConflict (112) during concurrent transaction
    const isConflict = 
      err.code === 11000 || 
      err.code === 112 || 
      (err.errorResponse && err.errorResponse.code === 11000) ||
      (err.hasErrorLabel && err.hasErrorLabel('TransientTransactionError'));

    if (isConflict) {
      return res.status(409).json({ error: 'This slot was just taken — please choose another' });
    }
    res.status(500).json({ error: err.message });
  }
});

// Update appointment status
router.patch('/:id', verifyToken, checkRole(['doctor', 'receptionist', 'admin', 'patient']), async (req, res) => {
  try {
    const { status } = req.body;
    
    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) return res.status(404).json({ error: 'Appointment not found' });
    
    // Patients can only cancel their own
    if (req.user.role === 'patient') {
      if (appointment.patientId.toString() !== req.user._id.toString() || status !== 'cancelled') {
        return res.status(403).json({ error: 'Forbidden' });
      }
    }

    appointment.status = status;
    await appointment.save();
    
    res.json(appointment);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
