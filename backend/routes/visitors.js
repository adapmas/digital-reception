const express = require('express');
const Visitor = require('../models/Visitor');
const QRCode = require('qrcode');
const router = express.Router();

// Check-in visitor
router.post('/checkin', async (req, res) => {
  try {
    const visitorData = req.body;
    const visitor = new Visitor(visitorData);
    
    // Generate QR Code
    const qrData = `visitor:${visitor._id}`;
    visitor.qrCode = await QRCode.toDataURL(qrData);
    
    await visitor.save();
    
    // Emit socket event
    req.io.emit('new-visitor', visitor);
    
    res.json(visitor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check-out visitor
router.post('/checkout/:id', async (req, res) => {
  const visitor = await Visitor.findByIdAndUpdate(
    req.params.id,
    { checkOutTime: new Date(), isCheckedOut: true },
    { new: true }
  );
  res.json(visitor);
});

// Today's visitors
router.get('/today', async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const tomorrow = new Date(today);
  tomorrow.setDate(tomorrow.getDate() + 1);
  
  const visitors = await Visitor.find({
    checkInTime: { $gte: today, $lt: tomorrow }
  }).sort({ checkInTime: -1 });
  
  res.json(visitors);
});

module.exports = router;