const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*", // Allow any origin for easy deployment
    methods: ["GET", "POST"]
  }
});

// Initial in-memory state
let boardState = {
  todo: [
    { id: '1', title: 'Setup Project', description: 'Initialize React and Node' }
  ],
  inProgress: [],
  done: []
};

let activeUsers = {}; // Maps socket.id to user name

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // Send current state to the newly connected client
  socket.emit('init-state', { 
    boardState, 
    activeUsers: Object.values(activeUsers) 
  });

  socket.on('user-join', (name) => {
    activeUsers[socket.id] = name;
    // Broadcast updated user list to all clients
    io.emit('user-list-update', Object.values(activeUsers));
  });

  socket.on('board-update', (newState) => {
    boardState = newState;
    // Broadcast to all OTHER clients
    socket.broadcast.emit('board-update', boardState);
  });

  socket.on('card-dragging', (data) => {
    // data is { cardId, userName } or null
    // Broadcast to all OTHER clients so they see the highlight
    socket.broadcast.emit('card-dragging', data);
  });

  socket.on('disconnect', () => {
    console.log('User disconnected:', socket.id);
    delete activeUsers[socket.id];
    // Broadcast updated user list
    io.emit('user-list-update', Object.values(activeUsers));
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
