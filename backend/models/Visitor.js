const mongoose = require('mongoose');

const visitorSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: String,
  phone: String,
  company: String,
  hostEmployeeId: { type: String, required: true },
  purpose: String,
  photo: String,
  checkInTime: { type: Date, default: Date.now },
  checkOutTime: Date,
  isCheckedOut: { type: Boolean, default: false }
}, { timestamps: true });

module.exports = mongoose.model('Visitor', visitorSchema);