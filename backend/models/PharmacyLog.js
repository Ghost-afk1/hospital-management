const mongoose = require('mongoose');

const pharmacyLogSchema = new mongoose.Schema({
  itemId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'PharmacyItem',
    required: true,
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
  },
  quantity: {
    type: Number,
    required: true,
  },
  action: {
    type: String,
    enum: ['restock', 'dispense'],
    required: true,
  }
}, { timestamps: true });

module.exports = mongoose.model('PharmacyLog', pharmacyLogSchema);
