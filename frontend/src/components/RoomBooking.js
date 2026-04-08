import React, { useState, useEffect } from 'react';
import axios from 'axios';

export default function RoomBooking() {
  const [rooms, setRooms] = useState([]);
  const [selectedRoom, setSelectedRoom] = useState('');

  useEffect(() => {
    loadRooms();
  }, []);

  const loadRooms = async () => {
    const res = await axios.get('http://localhost:5000/api/rooms/available');
    setRooms(res.data);
  };

  const bookRoom = async () => {
    try {
      await axios.post('http://localhost:5000/api/rooms/book', { roomId: selectedRoom });
      alert('✅ Room booked!');
      loadRooms();
      setSelectedRoom('');
    } catch (e) {
      alert('❌ Room not available');
    }
  };

  return (
    <div style={{ padding: 20, background: 'white', borderRadius: 15, margin: 20 }}>
      <h3>🏢 Conference Rooms</h3>
      <div style={{ display: 'grid', gap: 10, marginBottom: 20 }}>
        {rooms.map(room => (
          <button
            key={room.id}
            onClick={() => setSelectedRoom(room.id)}
            style={{
              padding: 15,
              background: selectedRoom === room.id ? '#4caf50' : '#e8f5e8',
              color: selectedRoom