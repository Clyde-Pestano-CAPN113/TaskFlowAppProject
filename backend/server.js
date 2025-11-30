// server.js
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');
const http = require('http');

dotenv.config();
const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/taskflow-mini';

mongoose.connect(MONGODB_URI, { useNewUrlParser: true, useUnifiedTopology: true })
  .then(() => console.log('Connected to MongoDB'))
  .catch((err) => console.error('MongoDB connection error:', err));

// route imports (after mongoose)
const authRoutes = require('./routes/auth');
const projectRoutes = require('./routes/projects');
const taskRoutes = require('./routes/tasks');
const inviteRoutes = require('./routes/invites');

app.use('/api/auth', authRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/invites', inviteRoutes);

app.get('/', (req, res) => res.send({ ok: true, message: 'TaskFlow-mini backend' }));

// serve uploaded files
app.use('/uploads', express.static('uploads'));

// create http server and attach socket.io
const server = http.createServer(app);
const { Server } = require('socket.io');
const io = new Server(server, { cors: { origin: '*' } });

// expose io to routes via app.set
app.set('io', io);

io.on('connection', (socket) => {
  console.log('socket connected', socket.id);
  socket.on('joinProject', (projectId) => {
    socket.join('project_' + projectId);
  });
  socket.on('leaveProject', (projectId) => {
    socket.leave('project_' + projectId);
  });
  socket.on('disconnect', () => {});
});

server.listen(PORT, () => console.log(`Server running on port ${PORT}`));
