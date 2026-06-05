// sockets/chatSocket.js
// Handles all real-time Socket.IO events for the chat feature

const Message = require('../models/Message');

module.exports = (io) => {
  // Track online users: { socketId: { userId, username, room } }
  const onlineUsers = {};

  io.on('connection', (socket) => {
    console.log(`🔌 New connection: ${socket.id}`);

    // ── Event: User joins a discussion chat room ──────────────────────────────
    socket.on('join_room', async ({ room, userId, username }) => {
      socket.join(room); // Add socket to the room
      onlineUsers[socket.id] = { userId, username, room };

      console.log(`👤 ${username} joined room: ${room}`);

      // Load last 50 messages from DB and send to the joining user only
      try {
        const messages = await Message.find({ room })
          .populate('sender', 'username')
          .sort({ createdAt: 1 })
          .limit(50);

        socket.emit('message_history', messages); // Only send to this socket
      } catch (err) {
        console.error('Error loading message history:', err);
      }

      // Notify everyone in the room about new user
      const roomUsers = Object.values(onlineUsers).filter((u) => u.room === room);
      io.to(room).emit('room_users', roomUsers);

      // Broadcast join announcement
      socket.to(room).emit('user_joined', { username, message: `${username} joined the chat` });
    });

    // ── Event: User sends a message ───────────────────────────────────────────
    socket.on('send_message', async ({ room, text, userId, username }) => {
      try {
        // Save message to MongoDB
        const message = await Message.create({
          text,
          sender: userId,
          room,
        });

        // Build the response object
        const messageData = {
          _id: message._id,
          text: message.text,
          room: message.room,
          createdAt: message.createdAt,
          sender: { _id: userId, username },
        };

        // Broadcast to everyone in the room (including sender)
        io.to(room).emit('receive_message', messageData);
      } catch (err) {
        console.error('Error saving message:', err);
        socket.emit('error', { message: 'Failed to send message' });
      }
    });

    // ── Event: Typing indicator ───────────────────────────────────────────────
    socket.on('typing', ({ room, username }) => {
      // Broadcast to everyone in room EXCEPT the sender
      socket.to(room).emit('user_typing', { username });
    });

    socket.on('stop_typing', ({ room }) => {
      socket.to(room).emit('user_stop_typing');
    });

    // ── Event: User disconnects ───────────────────────────────────────────────
    socket.on('disconnect', () => {
      const user = onlineUsers[socket.id];
      if (user) {
        console.log(`👋 ${user.username} disconnected`);
        socket.to(user.room).emit('user_left', { username: user.username });
        delete onlineUsers[socket.id];

        // Update room user list
        const roomUsers = Object.values(onlineUsers).filter((u) => u.room === user.room);
        io.to(user.room).emit('room_users', roomUsers);
      }
    });
  });
};
