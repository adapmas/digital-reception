import React, { useState } from 'react';
import { Card, CardContent, Typography, Button, TextField, Box, Avatar } from '@mui/material';
import Clock from 'react-live-clock';

const ClockInCard = () => {
  const [employeeId, setEmployeeId] = useState('');
  const [message, setMessage] = useState('');

  const handleClock = async () => {
    try {
      const res = await fetch('http://localhost:5000/api/employees/clock', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ employeeId })
      });
      
      const data = await res.json();
      setMessage(data.message);
      setEmployeeId('');
    } catch (error) {
      setMessage('Error clocking in/out');
    }
  };

  return (
    <Card sx={{ height: 400 }}>
      <CardContent sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Typography variant="h5" sx={{ mb: 2, textAlign: 'center' }}>
          Employee Clock In/Out
        </Typography>
        
        <Box sx={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Clock 
            format={'HH:mm:ss'} 
            ticking={true} 
            timezone={'America/New_York'}
            style={{ fontSize: '4rem', fontWeight: 'bold', color: '#1976d2' }}
          />
        </Box>
        
        <Box sx={{ mt: 'auto' }}>
          <TextField
            fullWidth
            label="Employee ID"
            value={employeeId}
            onChange={(e) => setEmployeeId(e.target.value)}
            sx={{ mb: 2 }}
          />
          <Button 
            fullWidth 
            variant="contained" 
            size="large"
            onClick={handleClock}
          >
            Clock {employeeId ? 'In/Out' : 'In'}
          </Button>
          {message && (
            <Typography 
              variant="body2" 
              sx={{ mt: 1, textAlign: 'center', fontWeight: 500 }}
            >
              {message}
            </Typography>
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default ClockInCard;