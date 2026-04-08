const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const socketIo = require('socket.io');
const http = require('http');

dotenv.config();
const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors({ origin: 'http://localhost:3000', credentials: true }));
app.use(express.json({ limit: '10mb' }));
app.use('/uploads', express.static('uploads'));

// MongoDB
mongoose.connect(process.env.MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

// Socket.io
const io = socketIo(server, {
  cors: { origin: 'http://localhost:3000', methods: ['GET', 'POST'] }
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/employees', require('./routes/employees'));
app.use('/api/visitors', require('./routes/visitors'));
app.use('/api/appointments', require('./routes/appointments'));
app.use('/api/rooms', require('./routes/rooms'));

// Socket events
io.on('connection', (socket) => {
  console.log('Receptionist connected:', socket.id);
  
  socket.on('join-room', (roomId) => socket.join(roomId));
  socket.on('visitor-checkin', (visitorData) => {
    socket.broadcast.emit('new-visitor', visitorData);
  });
});

server.listen(5000, () => console.log('🚀 Server running on port 5000'));