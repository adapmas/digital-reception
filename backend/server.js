const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

let employees = [{ employeeId: 'EMP001', isClockedIn: false }];
let visitors = [];

// 🕐 CLOCK IN/OUT
app.post('/api/employees/clock', (req, res) => {
  const { employeeId } = req.body;
  const employee = employees.find(e => e.employeeId === employeeId) || 
    { employeeId, isClockedIn: false };
  
  employee.isClockedIn = !employee.isClockedIn;
  employees = employees.filter(e => e.employeeId !== employeeId).concat(employee);
  
  console.log(`👨‍💼 ${employeeId}: ${employee.isClockedIn ? 'IN' : 'OUT'}`);
  
  res.json({ 
    message: employee.isClockedIn ? 'Clocked In ✅' : 'Clocked Out ✅',
    employee 
  });
});

// 👥 VISITOR CHECKIN
app.post('/api/visitors/checkin', (req, res) => {
  const visitor = { 
    _id: Date.now(), 
    ...req.body, 
    checkInTime: new Date().toISOString() 
  };
  visitors.unshift(visitor);
  console.log(`👤 New visitor: ${visitor.name}`);
  res.json(visitor);
});

// 📋 TODAY'S VISITORS
app.get('/api/visitors/today', (req, res) => {
  res.json(visitors.slice(0, 10));
});

// Add after visitor routes
let appointments = [];

// 📅 APPOINTMENTS
app.get('/api/appointments/today', (req, res) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayAppts = appointments.filter(a => new Date(a.startTime) >= today);
  res.json(todayAppts);
});

app.post('/api/appointments', (req, res) => {
  const appointment = { _id: Date.now(), ...req.body };
  appointments.push(appointment);
  console.log(`📅 New appointment: ${appointment.title}`);
  res.json(appointment);
});

// 🧪 TEST
app.get('/api/test', (req, res) => {
  res.json({ message: '✅ Backend Working! (Mock Mode)', employees, visitors });
});

app.listen(5000, () => {
  console.log('🚀 Backend: http://localhost:5000');
  console.log('📱 Test: http://localhost:5000/api/test');
  console.log('👥 Employees:', employees.length, 'Visitors:', visitors.length);
});