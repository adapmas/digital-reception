import React, { useState, useEffect } from 'react';
import axios from 'axios';
import io from 'socket.io-client';
import CalendarView from './components/CalendarView';
import RoomBooking from './components/RoomBooking';

function App() {
  // States
  const [employeeId, setEmployeeId] = useState('');
  const [message, setMessage] = useState('');
  const [visitorsToday, setVisitorsToday] = useState([]);
  const [time, setTime] = useState(new Date().toLocaleTimeString());
  const [socket, setSocket] = useState(null);
  const [showCalendar, setShowCalendar] = useState(false);
  const [showRooms, setShowRooms] = useState(false);

  // 🕐 LIVE CLOCK
  useEffect(() => {
    const interval = setInterval(() => {
      setTime(new Date().toLocaleTimeString());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // 🔌 SOCKET + DATA
  useEffect(() => {
    const socketIo = io('http://localhost:5000');
    setSocket(socketIo);
    loadVisitors();

    socketIo.on('new-visitor', (visitor) => {
      setVisitorsToday(prev => [visitor, ...prev]);
      setMessage(`🔔 New visitor: ${visitor.name}`);
    });

    return () => socketIo.disconnect();
  }, []);

  const loadVisitors = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/visitors/today');
      setVisitorsToday(res.data);
    } catch (error) {
      console.log('No visitors');
    }
  };

  const clockEmployee = async () => {
    try {
      const res = await axios.post('http://localhost:5000/api/employees/clock', {
        employeeId: employeeId.toUpperCase()
      });
      setMessage(res.data.message);
      setEmployeeId('');
    } catch (error) {
      setMessage(`❌ ${error.response?.data?.error || error.message}`);
    }
  };

  const checkInVisitor = async () => {
    const visitorData = {
      name: 'Test Visitor ' + Date.now(),
      company: 'Test Corp',
      hostEmployeeId: employeeId || 'EMP001',
      purpose: 'Meeting'
    };
    
    try {
      await axios.post('http://localhost:5000/api/visitors/checkin', visitorData);
      setMessage('✅ Visitor checked in!');
      loadVisitors();
    } catch (error) {
      setMessage(`❌ ${error.response?.data?.error || error.message}`);
    }
  };

  return (
    <div style={{ 
      padding: 20, maxWidth: 1400, margin: '0 auto', fontFamily: 'Arial, sans-serif' 
    }}>
      {/* HEADER */}
      <div style={{ textAlign: 'center', marginBottom: 40, background: 'linear-gradient(135deg, #1976d2, #42a5f5)', 
                    color: 'white', padding: '30px', borderRadius: 20 }}>
        <h1 style={{ margin: 0, fontSize: '2.5rem' }}>🎉 ReceptionHub Pro</h1>
        <div style={{ fontSize: '4rem', fontWeight: 'bold', margin: '10px 0' }}>
          {time}
        </div>
        <div style={{ fontSize: '1.2rem', opacity: 0.9 }}>
          👥 {visitorsToday.length} Visitors Today
        </div>
      </div>

      {/* ACTION BUTTONS */}
      <div style={{ display: 'flex', gap: 20, marginBottom: 40, flexWrap: 'wrap' }}>
        <button onClick={() => setShowCalendar(!showCalendar)}
                style={{ padding: '15px 30px', fontSize: '16px', background: showCalendar ? '#666' : '#1976d2',
                         color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>
          📅 {showCalendar ? 'Hide' : 'Show'} Calendar
        </button>
        <button onClick={() => setShowRooms(!showRooms)}
                style={{ padding: '15px 30px', fontSize: '16px', background: showRooms ? '#666' : '#ff9800',
                         color: 'white', border: 'none', borderRadius: '10px', cursor: 'pointer' }}>
          🏢 {showRooms ? 'Hide' : 'Show'} Rooms
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 30, marginBottom: 30 }}>
        
        {/* 👨‍💼 EMPLOYEE CLOCK */}
        <div style={{ 
          background: 'white', padding: 30, borderRadius: 20, boxShadow: '0 15px 35px rgba(0,0,0,0.1)'
        }}>
          <h2 style={{ marginTop: 0, color: '#1976d2' }}>🕐 Employee Clock In/Out</h2>
          <input
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            placeholder="Type EMP001, EMP002..."
            style={{
              width: '100%', padding: '20px', fontSize: '18px', borderRadius: '12px',
              border: '2px solid #e0e0e0', marginBottom: '20px', boxSizing: 'border-box',
              fontFamily: 'monospace'
            }}
          />
          <button
            onClick={clockEmployee}
            disabled={!employeeId}
            style={{
              width: '100%', padding: '20px', fontSize: '18px', background: '#1976d2',
              color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer',
              fontWeight: 'bold', opacity: employeeId ? 1 : 0.6
            }}
          >
            🚀 Clock In/Out Employee
          </button>
        </div>

        {/* 👥 VISITOR QUICK CHECKIN */}
        <div style={{ 
          background: 'white', padding: 30, borderRadius: 20, boxShadow: '0 15px 35px rgba(0,0,0,0.1)' 
        }}>
          <h2 style={{ marginTop: 0, color: '#4caf50' }}>👥 Quick Visitor Check-in</h2>
          <p><strong>Host Employee:</strong> <code>{employeeId || 'EMP001'}</code></p>
          <button
            onClick={checkInVisitor}
            style={{
              width: '100%', padding: '20px', fontSize: '18px', background: '#4caf50',
              color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer',
              fontWeight: 'bold', marginBottom: 15
            }}
          >
            ✅ Check In Test Visitor
          </button>
          <div style={{ fontSize: '14px', color: '#666' }}>
            👈 Use Employee ID above as host
          </div>
        </div>
      </div>

      {/* 📋 VISITORS LIST */}
      <div style={{ 
        background: 'white', padding: 30, borderRadius: 20, boxShadow: '0 15px 35px rgba(0,0,0,0.1)',
        marginBottom: 30 
      }}>
        <h2 style={{ marginTop: 0, color: '#2196f3' }}>📋 Visitors Today ({visitorsToday.length})</h2>
        {visitorsToday.length === 0 ? (
          <div style={{ color: '#999', fontStyle: 'italic', textAlign: 'center', padding: 40 }}>
            No visitors yet... 👆 Check in above!
          </div>
        ) : (
          visitorsToday.map((visitor, i) => (
            <div key={i} style={{
              padding: '20px', margin: '15px 0', background: '#f0f8ff',
              borderRadius: '12px', borderLeft: '5px solid #2196f3',
              boxShadow: '0 5px 15px rgba(0,0,0,0.08)'
            }}>
              <div style={{ fontSize: '18px', fontWeight: 'bold', marginBottom: 5 }}>
                {visitor.name}
              </div>
              <div style={{ color: '#666', marginBottom: 5 }}>
                {visitor.company} • Host: <code>{visitor.hostEmployeeId}</code>
              </div>
              <div style={{ fontSize: '12px', color: '#999' }}>
                {new Date(visitor.checkInTime).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>

      {/* 📅 CALENDAR & 🏢 ROOMS */}
      {showCalendar && (
        <div style={{ marginBottom: 30 }}>
          <CalendarView />
        </div>
      )}
      {showRooms && (
        <div style={{ marginBottom: 30 }}>
          <RoomBooking />
        </div>
      )}

      {/* 🔔 NOTIFICATION */}
      {message && (
        <div style={{
          position: 'fixed', bottom: 30, right: 30, zIndex: 1000,
          padding: '20px 25px', background: message.includes('✅') ? '#d4edda' : '#f8d7da',
          borderRadius: '15px', boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
          borderLeft: `6px solid ${message.includes('✅') ? '#4caf50' : '#f44336'}`,
          maxWidth: 400
        }}>
          <strong>{message}</strong>
          <button onClick={() => setMessage('')} style={{ 
            float: 'right', background: 'none', border: 'none', fontSize: '20px', cursor: 'pointer' 
          }}>
            ×
          </button>
        </div>
      )}
    </div>
  );
}

export default App;