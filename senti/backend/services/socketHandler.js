const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Message = require('../models/Message');
const Incident = require('../models/Incident');

const connectedUsers = new Map();

const setupSocket = (io) => {
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth?.token;
      if (token) {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        socket.user = await User.findById(decoded.id).select('-password');
      }
      next();
    } catch {
      next();
    }
  });

  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    socket.on('join_venue', (venueId) => {
      socket.join(`venue_${venueId}`);
      if (socket.user) {
        connectedUsers.set(socket.id, { user: socket.user, venueId });
        io.to(`venue_${venueId}`).emit('user_joined', {
          userId: socket.user._id,
          name: socket.user.name,
          role: socket.user.role,
        });
      }
    });

    socket.on('join_incident', (incidentId) => {
      socket.join(`incident_${incidentId}`);
    });

    socket.on('join_responders', () => {
      socket.join('responders');
    });

    socket.on('send_message', async (data) => {
      try {
        const msg = await Message.create({
          incidentId: data.incidentId,
          venueId: data.venueId,
          senderId: socket.user?._id || data.senderId,
          senderName: socket.user?.name || data.senderName || 'Anonymous',
          senderRole: socket.user?.role || data.senderRole,
          type: data.type || 'text',
          content: data.content,
          channel: data.channel || 'command',
          isEmergency: data.isEmergency || false,
        });
        const target = data.incidentId ? `incident_${data.incidentId}` : `venue_${data.venueId}`;
        io.to(target).emit('new_message', msg);
      } catch (err) {
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    socket.on('sos_trigger', async (data) => {
      console.log(`🚨 SOS triggered by ${data.userId} at venue ${data.venueId}`);
      io.to(`venue_${data.venueId}`).emit('sos_alert', {
        ...data,
        timestamp: new Date(),
        type: 'sos',
      });
      io.to('command').emit('sos_alert', { ...data, timestamp: new Date() });
    });

    socket.on('location_update', (data) => {
      if (socket.user) {
        const userData = connectedUsers.get(socket.id);
        if (userData?.venueId) {
          socket.to(`venue_${userData.venueId}`).emit('responder_location', {
            userId: socket.user._id,
            role: socket.user.role,
            location: data.location,
            timestamp: new Date(),
          });
        }
      }
    });

    socket.on('incident_status_update', async ({ incidentId, status, actorName }) => {
      try {
        await Incident.findByIdAndUpdate(incidentId, { status });
        io.emit('incident_updated', { incidentId, status, updatedBy: actorName, timestamp: new Date() });
      } catch (err) {
        socket.emit('error', { message: 'Status update failed' });
      }
    });

    socket.on('sensor_reading', (data) => {
      if (data.status === 'critical' || data.status === 'warning') {
        io.to(`venue_${data.venueId}`).emit('sensor_alert', data);
      }
    });

    socket.on('disconnect', () => {
      const userData = connectedUsers.get(socket.id);
      if (userData?.venueId) {
        io.to(`venue_${userData.venueId}`).emit('user_left', {
          userId: userData.user?._id,
        });
      }
      connectedUsers.delete(socket.id);
      console.log(`🔌 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

module.exports = setupSocket;
