const mongoose = require('mongoose');

const employeeSchema = new mongoose.Schema({
  name: String,
  employeeId: { type: String, unique: true, required: true },
  isClockedIn: { type: Boolean, default: false },
  clockHistory: [{
    clockIn: Date,
    clockOut: Date,
    duration: Number
  }]
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);