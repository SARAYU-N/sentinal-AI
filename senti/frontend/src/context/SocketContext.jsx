import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { io } from 'socket.io-client';
import toast from 'react-hot-toast';
import { useAuth } from './AuthContext';

const SocketContext = createContext(null);
const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

export const SocketProvider = ({ children }) => {
  const { token, user } = useAuth();
  const socketRef = useRef(null);
  const [connected, setConnected] = useState(false);
  const [liveIncidents, setLiveIncidents] = useState([]);
  const [liveAlerts, setLiveAlerts] = useState([]);
  const [liveMessages, setLiveMessages] = useState([]);

  useEffect(() => {
    if (!token || token.startsWith('demo-token')) {
      // In demo mode, simulate live events
      simulateDemoEvents();
      return;
    }

    const socket = io(SOCKET_URL, { auth: { token }, transports: ['websocket', 'polling'] });
    socketRef.current = socket;

    socket.on('connect', () => {
      setConnected(true);
      if (user?.venueId) socket.emit('join_venue', user.venueId);
      if (user?.role === 'responder') socket.emit('join_responders');
    });

    socket.on('disconnect', () => setConnected(false));

    socket.on('new_incident', ({ incident }) => {
      setLiveIncidents(prev => [incident, ...prev.slice(0, 49)]);
      toast.error(`🚨 New incident: ${incident.title}`, { duration: 6000 });
    });

    socket.on('incident_updated', (data) => {
      setLiveIncidents(prev => prev.map(i => i._id === data.incidentId ? { ...i, status: data.status } : i));
    });

    socket.on('new_alert', (alert) => {
      setLiveAlerts(prev => [alert, ...prev.slice(0, 49)]);
      if (alert.type === 'emergency') toast.error(`⚠️ ${alert.title}`, { duration: 8000 });
    });

    socket.on('panic_alert', (data) => {
      toast.error(`🆘 SOS! ${data.user?.name || 'Guest'} triggered panic button`, { duration: 8000 });
    });

    socket.on('new_message', (msg) => {
      setLiveMessages(prev => [...prev.slice(-99), msg]);
    });

    socket.on('sensor_alert', (data) => {
      if (data.status === 'critical') toast.error(`⚡ Sensor alert: ${data.type} critical at ${data.location?.zone}`, { duration: 5000 });
    });

    return () => socket.disconnect();
  }, [token, user]);

  const simulateDemoEvents = () => {
    setConnected(true);
    const interval = setInterval(() => {
      const events = [
        { type: 'sensor', msg: '🌡️ Heat sensor warning — Floor 3 Kitchen' },
        { type: 'motion', msg: '👥 Crowd density rising — Grand Ballroom (720/750)' },
        { type: 'cctv', msg: '📹 CCTV anomaly detected — Lobby entrance' },
      ];
      const evt = events[Math.floor(Math.random() * events.length)];
      // Silently add to live feed — no toast spam in demo
      setLiveMessages(prev => [...prev.slice(-49), {
        _id: Date.now(),
        senderName: 'CrisisGrid AI',
        senderRole: 'system',
        content: evt.msg,
        type: 'system',
        createdAt: new Date(),
      }]);
    }, 8000);
    return () => clearInterval(interval);
  };

  const emit = (event, data) => {
    if (socketRef.current?.connected) socketRef.current.emit(event, data);
  };

  const joinIncident = (incidentId) => {
    if (socketRef.current?.connected) socketRef.current.emit('join_incident', incidentId);
  };

  return (
    <SocketContext.Provider value={{ connected, liveIncidents, liveAlerts, liveMessages, emit, joinIncident, socket: socketRef.current }}>
      {children}
    </SocketContext.Provider>
  );
};

export const useSocket = () => useContext(SocketContext);
