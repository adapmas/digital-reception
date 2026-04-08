const express = require('express');
const cors = require('cors');
const app = express();

app.use(cors({ origin: "http://localhost:3000" }));
app.use(express.json());

let employees = [{ employeeId: 'EMP001', isClockedIn: false }];
let visitors = [];
let appointments = [];
let rooms = [
  { id: 'A', name: 'Conference A', available: true },
  { id: 'B', name: 'Conference B', available: true },
  { id: 'C', name: 'Meeting Room', available: true }
];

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
  console.log(`📅 New: ${appointment.title}`);
  res.json(appointment);
});

// 🏢 ROOMS
app.get('/api/rooms/available', (req, res) => {
  res.json(rooms.filter(r => r.available));
});

app.post('/api/rooms/book', (req, res) => {
  const { roomId } = req.body;
  const room = rooms.find(r => r.id === roomId);
  if (room && room.available) {
    room.available = false;
    setTimeout(() => { room.available = true; }, 3600000); // 1hr
    console.log(`🏢 Booked: ${room.name}`);
    res.json({ success: true, room });
  } else {
    res.status(400).json({ error: 'Room unavailable' });
  }
});

// 🧪 TEST
app.get('/api/test', (req, res) => {
  res.json({ 
    message: '✅ Backend Phase 2 Ready!', 
    employees: employees.length, 
    visitors: visitors.length,
    appointments: appointments.length,
    roomsAvailable: rooms.filter(r => r.available).length 
  });
});

const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Backend Phase 2: http://localhost:${PORT}`);
  console.log(`📱 Test: http://localhost:${PORT}/api/test`);
  console.log(`👥 Employees: ${employees.length} | 👤 Visitors: ${visitors.length}`);
});