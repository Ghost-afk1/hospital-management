const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['patient', 'employee', 'admin'],
    required: true,
  },
  designation: {
    type: String,
    enum: ['doctor', 'nurse', 'pharmacist', 'receptionist'],
    required: function() {
      return this.role === 'employee';
    }
  },
  name: {
    type: String,
    required: true,
  },
  department: {
    type: String
  }
}, { timestamps: true });

module.exports = mongoose.model('User', userSchema);
