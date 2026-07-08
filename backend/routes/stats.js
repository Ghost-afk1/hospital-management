const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const Bed = require('../models/Bed');
const Bill = require('../models/Bill');
const PharmacyItem = require('../models/PharmacyItem');
const { verifyToken } = require('../middleware/auth');

router.get('/', verifyToken, async (req, res) => {
  try {
    const today = new Date().toISOString().split('T')[0];

    if (req.user.role === 'admin') {
      const appointmentsToday = await Appointment.countDocuments({ date: today });
      
      const allBeds = await Bed.find();
      const bedsOccupied = allBeds.filter(b => b.status === 'occupied').length;
      const bedsAvailable = allBeds.filter(b => b.status === 'available').length;
      
      const pendingBills = await Bill.countDocuments({ status: 'unpaid' });
      const lowStockItems = await PharmacyItem.countDocuments({ stock: { $lt: 10 } });

      return res.json({
        appointmentsToday,
        bedsOccupied,
        bedsAvailable,
        pendingBills,
        lowStockItems
      });
    } else if (req.user.role === 'employee' && req.user.designation === 'doctor') {
      const appointmentsToday = await Appointment.countDocuments({ doctorId: req.user._id, date: today });
      // Pending records could be approximated by today's appointments
      const pendingRecords = appointmentsToday; 
      
      return res.json({
        appointmentsToday,
        pendingRecords
      });
    } else {
      // Patients or other employees
      const myAppointments = await Appointment.countDocuments({ patientId: req.user._id, date: { $gte: today } });
      const myBills = await Bill.countDocuments({ patientId: req.user._id, status: 'unpaid' });
      return res.json({
        upcomingAppointments: myAppointments,
        pendingBills: myBills
      });
    }
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
