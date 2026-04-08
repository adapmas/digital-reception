import React, { useState, useEffect } from 'react';
import FullCalendar from '@fullcalendar/react';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import axios from 'axios';

export default function CalendarView() {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    loadEvents();
  }, []);

  const loadEvents = async () => {
    try {
      const res = await axios.get('http://localhost:5000/api/appointments/today');
      setEvents(res.data.map(event => ({
        title: `${event.visitorName} - ${event.title}`,
        start: event.startTime,
        end: event.endTime,
        backgroundColor: '#1976d2'
      })));
    } catch (e) {
      console.log('No appointments yet');
    }
  };

  const addEvent = (arg) => {
    const title = prompt('Event Title:');
    if (title) {
      const visitor = prompt('Visitor:') || 'TBD';
      axios.post('http://localhost:5000/api/appointments', {
        title,
        visitorName: visitor,
        startTime: arg.dateStr + 'T10:00:00',
        endTime: arg.dateStr + 'T11:00:00'
      }).then(loadEvents);
    }
  };

  return (
    <div style={{ padding: 20, background: 'white', borderRadius: 15, margin: 20 }}>
      <h3>📅 Appointments Calendar</h3>
      <FullCalendar
        plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
        initialView="timeGridWeek"
        headerToolbar={{
          left: 'prev,next today',
          center: 'title',
          right: 'timeGridWeek,timeGridDay'
        }}
        events={events}
        dateClick={addEvent}
        height="500"
        slotMinTime="08:00:00"
        slotMaxTime="20:00:00"
      />
    </div>
  );
}