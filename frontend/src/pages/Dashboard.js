import React, { useState, useEffect } from 'react';
import { useAppContext } from '../contexts/AppContext';
import {
  Box, Grid, Card, CardContent, Typography, Chip, Avatar,
  CircularProgress, Alert, Button
} from '@mui/material';
import ClockInCard from '../components/ClockInCard';
import VisitorCard from '../components/VisitorCard';
import AppointmentsToday from '../components/AppointmentsToday';
import LiveClock from '../components/LiveClock';

const Dashboard = () => {
  const { socket, axios } = useAppContext();
  const [stats, setStats] = useState({
    employeesOnline: 0,
    visitorsToday: 0,
    appointmentsToday: 0
  });
  const [recentVisitors, setRecentVisitors] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
    
    socket?.on('new-visitor', (visitor) => {
      setRecentVisitors(prev => [visitor, ...prev.slice(0, 4)]);
      setStats(prev => ({ ...prev, visitorsToday: prev.visitorsToday + 1 }));
    });
  }, [socket]);

  const loadDashboardData = async () => {
    try {
      const [employeesRes, visitorsRes] = await Promise.all([
        axios.get('/api/employees'),
        axios.get('/api/visitors/today')
      ]);
      
      setStats({
        employeesOnline: employeesRes.data.filter(e => e.isClockedIn).length,
        visitorsToday: visitorsRes.data.length,
        appointmentsToday: 5 // Mock
      });
      setRecentVisitors(visitorsRes.data.slice(0, 5));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <CircularProgress sx={{ position: 'absolute', top: '50%', left: '50%' }} />;

  return (
    <Box sx={{ p: 3, maxWidth: 1400, mx: 'auto' }}>
      <Typography variant="h3" sx={{ mb: 4, fontWeight: 700 }}>
        Welcome to ReceptionHub
      </Typography>
      
      {/* Stats Row */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary">Employees Online</Typography>
              <Typography variant="h2" color="primary">{stats.employeesOnline}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary">Visitors Today</Typography>
              <Typography variant="h2" color="success.main">{stats.visitorsToday}</Typography>
            </CardContent>
          </Card>
        </Grid>
        <Grid item xs={12} sm={4}>
          <Card>
            <CardContent>
              <Typography variant="h6" color="text.secondary">Appointments</Typography>
              <Typography variant="h2" color="warning.main">{stats.appointmentsToday}</Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Main Content */}
      <Grid container spacing={3}>
        <Grid item xs={12} md={8}>
          <ClockInCard />
        </Grid>
        <Grid item xs={12} md={4}>
          <VisitorCard />
        </Grid>
      </Grid>

      {/* Recent Visitors */}
      <Card sx={{ mt: 4 }}>
        <CardContent>
          <Typography variant="h6" sx={{ mb: 2 }}>Recent Visitors</Typography>
          <Grid container spacing={2}>
            {recentVisitors.map(visitor => (
              <Grid item xs={12} sm={6} key={visitor._id}>
                <Box sx={{ p: 2, border: '1px solid', borderRadius: 2, borderColor: 'grey.200' }}>
                  <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                    <Avatar src={visitor.photo} sx={{ mr: 2 }}>
                      {visitor.name[0]}
                    </Avatar>
                    <Box>
                      <Typography variant="subtitle1">{visitor.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {visitor.company || 'Walk-in'} • {new Date(visitor.checkInTime).toLocaleTimeString()}
                      </Typography>
                    </Box>
                  </Box>
                  <Chip 
                    label={visitor.hostEmployeeId} 
                    size="small" 
                    variant="outlined"
                    sx={{ fontSize: '0.7rem' }}
                  />
                </Box>
              </Grid>
            ))}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Dashboard;