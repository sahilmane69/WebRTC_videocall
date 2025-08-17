// server.js
const express = require('express');
const http = require('http');
const { Server } = require('socket.io');

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// serve static files from /public
app.use(express.static('public'));

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  // join a room
  socket.on('join', (roomId) => {
    socket.join(roomId);
    const count = io.sockets.adapter.rooms.get(roomId)?.size || 0;
    socket.emit('joined', roomId);
    socket.to(roomId).emit('peer-joined');
    console.log(`${socket.id} joined room ${roomId} (${count} users)`);
  });

  // handle offer
  socket.on('offer', (roomId, sdp) => {
    console.log('Forwarding offer to room:', roomId);
    socket.to(roomId).emit('offer', sdp);
  });

  // handle answer
  socket.on('answer', (roomId, sdp) => {
    console.log('Forwarding answer to room:', roomId);
    socket.to(roomId).emit('answer', sdp);
  });

  // handle ICE candidates
  socket.on('candidate', (roomId, candidate) => {
    console.log('Forwarding ICE candidate to room:', roomId);
    socket.to(roomId).emit('candidate', candidate);
  });

  // user disconnects
  socket.on('disconnecting', () => {
    for (const roomId of socket.rooms) {
      if (roomId !== socket.id) {
        socket.to(roomId).emit('peer-left');
      }
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => console.log(`Server running at http://localhost:${PORT}`));
