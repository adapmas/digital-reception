const express = require('express');
const Employee = require('../models/Employee');
const router = express.Router();

// Clock In/Out
router.post('/clock', async (req, res) => {
  try {
    const { employeeId } = req.body;
    const employee = await Employee.findOne({ employeeId });
    
    if (!employee) return res.status(404).json({ error: 'Employee not found' });
    
    if (!employee.isClockedIn) {
      // Clock In
      employee.isClockedIn = true;
      employee.currentSession.clockIn = new Date();
    } else {
      // Clock Out
      employee.currentSession.clockOut = new Date();
      employee.currentSession.duration = 
        (employee.currentSession.clockOut - employee.currentSession.clockIn) / (1000 * 60 * 60);
      employee.clockHistory.push(employee.currentSession);
      employee.isClockedIn = false;
      employee.currentSession = {};
    }
    
    await employee.save();
    res.json({ 
      message: employee.isClockedIn ? 'Clocked In' : 'Clocked Out',
      employee: {
        name: employee.name,
        employeeId: employee.employeeId,
        isClockedIn: employee.isClockedIn
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all employees with clock status
router.get('/', async (req, res) => {
  const employees = await Employee.find({}, 'name employeeId department isClockedIn photo');
  res.json(employees);
});

module.exports = router;