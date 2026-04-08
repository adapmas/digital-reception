const express = require('express');
const Visitor = require('../models/Visitor');
const router = express.Router();

router.use((req, res, next) => {
  req.io = req.app.get('io');
  next();
});

// CHECK IN VISITOR
router.post('/checkin', async (req, res) => {
  try {
    const visitor = new Visitor(req.body);
    await visitor.save();
    
    // Notify frontend
    req.io.emit('new-visitor', visitor);
    
    res.json(visitor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// TODAY'S VISITORS
router.get('/today', async (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const visitors = await Visitor.find({
    checkInTime: { $gte: today },
    isCheckedOut: false
  }).sort({ checkInTime: -1 });
  
  res.json(visitors);
});

module.exports = router;