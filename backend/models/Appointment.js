const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema({
  title: String,
  employeeId: { type: String, required: true },
  visitorName: String,
  date: Date,
  startTime: Date,
  endTime: Date,
  room: String,
  status: { type: String, enum: ['scheduled', 'confirmed', 'completed', 'cancelled'], default: 'scheduled' },
  notes: String
});

module.exports = mongoose.model('Appointment', appointmentSchema);