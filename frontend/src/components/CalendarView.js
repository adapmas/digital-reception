import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import axios from 'axios';

function CalendarView() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    loadAppointments();
  }, []);

  const loadAppointments = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/appointments/today');
      setEvents(res.data.map(apt => ({
        id: apt._id,
        title: `${apt.visitorName || 'Meeting'} - ${apt.title}`,
        start: apt.startTime,
        end: apt.endTime,
        backgroundColor: '#1976d2',
        borderColor: '#1976d2'
      })));
    } catch (error) {
      console.log('No appointments');
    }
  };

  const handleDateClick = (arg) => {
    const title = prompt('Event title:') || 'Meeting';
    const visitor = prompt('Visitor name:') || 'TBD';
    
    const appointment = {
      title,
      visitorName: visitor,
      employeeId: 'EMP001',
      startTime: arg.dateStr + 'T10:00:00',
      endTime: arg.dateStr + 'T11:00:00',
      room: 'Conference A'
    };
    
    axios.post('http://localhost:5000/api/appointments', appointment)
      .then(() => loadAppointments());
  };

  return (
    <div style={{ background: 'white', padding: 25, borderRadius: 20, boxShadow: '0 15px 35px rgba(0,0,0,0.1)' }}>
      <h2 style={{ marginTop: 0, color: '#ff9800' }}>📅 Appointments Calendar</h2>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="dayGridMonth"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        }}
        events={events}
        dateClick={handleDateClick}
        height={600}
        eventClick={(info) => alert(`Event: ${info.event.title}`)}
        editable={true}
        selectable={true}
        selectMirror={true}
        dayMaxEvents={3}
      />
    </div>
  );
}

export default CalendarView;