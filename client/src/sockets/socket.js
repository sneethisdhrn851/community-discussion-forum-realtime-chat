// sockets/socket.js
// Single socket instance — import this wherever you need real-time features

import { io } from 'socket.io-client';

const SOCKET_URL = 'http://localhost:5000';

// Create socket but don't connect yet (connect only when needed)
const socket = io(SOCKET_URL, {
  autoConnect: false,        // Manual control
  transports: ['websocket'], // Use WebSocket, not long-polling
});

export default socket;
