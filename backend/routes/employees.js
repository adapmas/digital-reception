const express = require('express');
const Employee = require('../models/Employee');
const router = express.Router();

// Get socket from app
router.use((req, res, next) => {
  req.io = req.app.get('io');
  next();
});

// CLOCK IN/OUT
router.post('/clock', async (req, res) => {
  try {
    const { employeeId } = req.body;
    let employee = await Employee.findOne({ employeeId });

    if (!employee) {
      // Create new employee
      employee = new Employee({ name: `Employee ${employeeId}`, employeeId });
    }

    if (!employee.isClockedIn) {
      // Clock IN
      employee.isClockedIn = true;
      employee.clockHistory[employee.clockHistory.length] = { clockIn: new Date() };
    } else {
      // Clock OUT
      const lastSession = employee.clockHistory[employee.clockHistory.length - 1];
      lastSession.clockOut = new Date();
      lastSession.duration = (lastSession.clockOut - lastSession.clockIn) / (1000 * 60 * 60);
      employee.isClockedIn = false;
    }

    await employee.save();
    req.io.emit('employee-status', employee);
    
    res.json({ 
      message: employee.isClockedIn ? 'Clocked In ✅' : 'Clocked Out ✅',
      employee: { employeeId, isClockedIn: employee.isClockedIn }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// GET ALL EMPLOYEES
router.get('/', async (req, res) => {
  const employees = await Employee.find();
  res.json(employees);
});

module.exports = router;