const mongoose = require('mongoose');

const clockSchema = new mongoose.Schema({
  clockIn: { type: Date, default: Date.now },
  clockOut: Date,
  duration: Number
});

const employeeSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  employeeId: { type: String, required: true, unique: true },
  department: String,
  position: String,
  photo: String,
  clockHistory: [clockSchema],
  isClockedIn: { type: Boolean, default: false },
  currentSession: clockSchema
}, { timestamps: true });

module.exports = mongoose.model('Employee', employeeSchema);