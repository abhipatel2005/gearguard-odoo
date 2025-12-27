// Socket.IO server setup for real-time Kanban sync
import { Server } from 'socket.io';
import http from 'http';
import app from './server.js';

const server = http.createServer(app);
const PORT = process.env.PORT || 8000;
const io = new Server(server, {
    cors: {
        origin: '*',
        methods: ['GET', 'POST']
    }
});

io.on('connection', (socket) => {
    console.log('A user connected:', socket.id);

    socket.on('kanban-move', (data) => {
        // Broadcast to all other clients
        socket.broadcast.emit('kanban-move', data);
    });

    socket.on('disconnect', () => {
        console.log('User disconnected:', socket.id);
    });
});

server.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:${PORT}`);
    console.log(`📊 API available at http://localhost:${PORT}/api`);
    console.log(`🔌 Socket.IO enabled on http://localhost:${PORT}`);
});
