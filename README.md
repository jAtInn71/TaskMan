# Task Management Application

A production-ready, Jira-like task management web application with real-time collaboration features.

## Features

- 🔐 **Authentication & Authorization**: JWT-based auth with role-based access control (Developer, Manager, Admin)
- 📋 **Project Management**: Create and manage multiple projects with team members
- 🎯 **Task Management**: Create, update, and track tasks with rich details
- 🎨 **Kanban Board**: Drag-and-drop interface with real-time updates
- 💬 **Comments**: Collaborative discussions on tasks
- 📎 **File Attachments**: Upload and download files for tasks
- ⚡ **Real-time Updates**: WebSocket integration for live collaboration
- 🔍 **Search & Filter**: Find tasks by assignee, status, priority, and labels
- 🎭 **Responsive Design**: Works seamlessly on desktop and mobile

## Tech Stack

**Backend:**
- Node.js + Express
- MongoDB + Mongoose
- Socket.IO for WebSockets
- JWT for authentication
- Multer for file uploads
- Jest + Supertest for testing

**Frontend:**
- React 18 + Vite
- Tailwind CSS
- React Router v6
- @hello-pangea/dnd for drag-and-drop
- Axios for API calls
- Socket.IO client

## Prerequisites

- Node.js 18+ (LTS)
- MongoDB 6+
- npm or yarn
- Docker & Docker Compose (optional, for containerized setup)

## Quick Start

### 1. Clone the repository

```bash
git clone <repository-url>
cd task-man
```

### 2. Setup Backend

```bash
cd server
npm install

# Create .env file (see server/.env.example)
cp .env.example .env

# Edit .env with your configuration
# Required: MONGO_URI, JWT_SECRET

# Seed database with demo data
npm run seed

# Start development server
npm run dev
```

Server runs on `http://localhost:5000`

### 3. Setup Frontend

```bash
cd ../client
npm install

# Create .env file (see client/.env.example)
cp .env.example .env

# Start development server
npm run dev
```

Client runs on `http://localhost:5173`

### 4. Using Docker (Alternative)

```bash
# From project root
docker-compose up --build

# Server: http://localhost:5000
# Client: http://localhost:5173
# MongoDB: localhost:27017
```

## Environment Variables

### Server (.env)

```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskman
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
COOKIE_DOMAIN=localhost
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document
```

### Client (.env)

```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=http://localhost:5000
```

## API Documentation

### Authentication

- `POST /api/v1/auth/register` - Register new user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/logout` - Logout user
- `GET /api/v1/auth/me` - Get current user

### Users

- `GET /api/v1/users` - List all users (with search & pagination)
- `GET /api/v1/users/:id` - Get user by ID

### Projects

- `GET /api/v1/projects` - List user's projects
- `POST /api/v1/projects` - Create project (Manager/Admin)
- `GET /api/v1/projects/:id` - Get project details
- `PUT /api/v1/projects/:id` - Update project
- `DELETE /api/v1/projects/:id` - Archive/delete project (Admin)

### Tasks

- `GET /api/v1/projects/:projectId/tasks` - List tasks (with filters)
- `POST /api/v1/projects/:projectId/tasks` - Create task
- `GET /api/v1/tasks/:id` - Get task details
- `PUT /api/v1/tasks/:id` - Update task
- `DELETE /api/v1/tasks/:id` - Delete task

### Comments & Attachments

- `POST /api/v1/tasks/:id/comments` - Add comment
- `POST /api/v1/tasks/:id/attachments` - Upload attachment

## Running Tests

### Backend Tests

```bash
cd server
npm test

# With coverage
npm run test:coverage
```

### Frontend Tests

```bash
cd client
npm test
```

## Project Structure

```
task-man/
├── server/
│   ├── src/
│   │   ├── config/         # Configuration files
│   │   ├── controllers/    # Route controllers
│   │   ├── middleware/     # Custom middleware
│   │   ├── models/         # Mongoose models
│   │   ├── routes/         # API routes
│   │   ├── utils/          # Utility functions
│   │   ├── socket/         # Socket.IO handlers
│   │   ├── seed.js         # Database seeder
│   │   └── index.js        # App entry point
│   ├── tests/              # API tests
│   ├── uploads/            # File uploads (local dev)
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── client/
│   ├── src/
│   │   ├── components/     # React components
│   │   ├── context/        # React context
│   │   ├── hooks/          # Custom hooks
│   │   ├── pages/          # Page components
│   │   ├── services/       # API services
│   │   ├── utils/          # Utility functions
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── public/
│   ├── .env.example
│   ├── Dockerfile
│   └── package.json
├── docker-compose.yml
└── README.md
```

## Demo Credentials

After running `npm run seed`:

**Admin:**
- Email: admin@taskman.io
- Password: Admin123!

**Manager:**
- Email: manager@taskman.io
- Password: Manager123!

**Developer:**
- Email: developer@taskman.io
- Password: Developer123!

## Development Workflow

1. Make changes to code
2. Tests auto-run on save (if using watch mode)
3. Backend auto-restarts via nodemon
4. Frontend hot-reloads via Vite
5. WebSocket updates are instant across clients

## Production Deployment

### Backend

1. Set `NODE_ENV=production`
2. Use strong `JWT_SECRET`
3. Configure MongoDB Atlas or production MongoDB
4. Use environment-specific CORS settings
5. Setup file storage (AWS S3, Google Cloud Storage)
6. Use reverse proxy (Nginx) with SSL
7. Enable rate limiting and security headers

### Frontend

```bash
cd client
npm run build
# Deploy dist/ folder to CDN or static host
```

### Docker Production

Multi-stage builds are included in Dockerfiles. Use:

```bash
docker build -t taskman-server:prod ./server
docker build -t taskman-client:prod ./client
```

## Security Considerations

- **Authentication**: JWT tokens stored in httpOnly cookies (not accessible via JavaScript)
- **Password**: Hashed using bcrypt with salt rounds
- **CORS**: Configured to allow only specified origins
- **Rate Limiting**: Applied to authentication endpoints
- **Input Validation**: All inputs validated using Joi schemas
- **File Upload**: File type and size restrictions enforced
- **SQL Injection**: Prevented by Mongoose ODM
- **XSS**: React escapes output by default

## WebSocket Events

### Emitted by Server

- `task:created` - New task created
- `task:updated` - Task modified
- `task:deleted` - Task removed
- `task:moved` - Task moved to different status

### Client Usage

```javascript
socket.on('task:updated', (task) => {
  // Update local state with new task data
});
```

## Troubleshooting

**CORS errors:**
- Ensure CLIENT_URL in server .env matches your frontend URL
- Check that axios uses `withCredentials: true`

**WebSocket connection failed:**
- Verify VITE_WS_URL matches server URL
- Check firewall/proxy settings

**File upload fails:**
- Check MAX_FILE_SIZE and ALLOWED_FILE_TYPES in .env
- Ensure uploads/ directory exists and is writable

**MongoDB connection error:**
- Verify MONGO_URI is correct
- Ensure MongoDB is running

## Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT License - see LICENSE file for details

## Support

For issues and questions, please open a GitHub issue.
