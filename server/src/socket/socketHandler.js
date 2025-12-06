const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Project = require('../models/Project');

const socketHandler = (io) => {
  // Middleware to authenticate socket connections
  io.use(async (socket, next) => {
    try {
      let token;

      // Try to get token from handshake auth or query
      if (socket.handshake.auth && socket.handshake.auth.token) {
        token = socket.handshake.auth.token;
      } else if (socket.handshake.query && socket.handshake.query.token) {
        token = socket.handshake.query.token;
      } else if (socket.handshake.headers.cookie) {
        // Parse cookie to get token
        const cookies = socket.handshake.headers.cookie.split(';');
        const tokenCookie = cookies.find((c) => c.trim().startsWith('token='));
        if (tokenCookie) {
          token = tokenCookie.split('=')[1];
        }
      }

      if (!token) {
        return next(new Error('Authentication error: No token provided'));
      }

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-passwordHash');

      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }

      socket.user = user;
      next();
    } catch (error) {
      next(new Error('Authentication error: Invalid token'));
    }
  });

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id} (User: ${socket.user.name})`);

    // Join project rooms
    socket.on('join:project', async (projectId) => {
      try {
        // Verify user is a member of the project
        const project = await Project.findById(projectId);
        
        if (!project) {
          socket.emit('error', { message: 'Project not found' });
          return;
        }

        if (!project.isMember(socket.user.id)) {
          socket.emit('error', { message: 'Not a member of this project' });
          return;
        }

        const room = `project:${projectId}`;
        socket.join(room);
        console.log(`User ${socket.user.name} joined room ${room}`);

        socket.emit('joined:project', { projectId });
      } catch (error) {
        console.error('Error joining project:', error);
        socket.emit('error', { message: 'Failed to join project' });
      }
    });

    // Leave project room
    socket.on('leave:project', (projectId) => {
      const room = `project:${projectId}`;
      socket.leave(room);
      console.log(`User ${socket.user.name} left room ${room}`);
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${socket.id} (User: ${socket.user.name})`);
    });

    // Optional: Typing indicators
    socket.on('typing:start', ({ taskId, projectId }) => {
      socket.to(`project:${projectId}`).emit('user:typing', {
        taskId,
        user: {
          id: socket.user.id,
          name: socket.user.name,
        },
      });
    });

    socket.on('typing:stop', ({ taskId, projectId }) => {
      socket.to(`project:${projectId}`).emit('user:stopped:typing', {
        taskId,
        user: {
          id: socket.user.id,
          name: socket.user.name,
        },
      });
    });
  });
};

module.exports = socketHandler;
