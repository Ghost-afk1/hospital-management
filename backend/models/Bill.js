const mongoose = require('mongoose');

const billSchema = new mongoose.Schema({
  patientId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  amount: {
    type: Number,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'paid'],
    default: 'pending',
  },
  description: {
    type: String,
  }
}, { timestamps: true });

module.exports = mongoose.model('Bill', billSchema);
