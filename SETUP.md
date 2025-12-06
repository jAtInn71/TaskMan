# TaskMan - Setup Instructions

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ (LTS)
- MongoDB 6+
- npm or yarn
- Git

### Option 1: Local Development (Recommended for Development)

#### 1. Clone and Install

```bash
# Clone the repository
git clone <repository-url>
cd task-man

# Install server dependencies
cd server
npm install
cd ..

# Install client dependencies
cd client
npm install
cd ..
```

#### 2. Configure Environment Variables

**Server Configuration:**

```bash
cd server
cp .env.example .env
```

Edit `server/.env`:
```env
PORT=5000
NODE_ENV=development
MONGO_URI=mongodb://localhost:27017/taskman
JWT_SECRET=your-super-secret-jwt-key-change-in-production-min-32-chars
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:5173
COOKIE_DOMAIN=localhost
MAX_FILE_SIZE=5242880
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf,text/plain,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document
```

**Client Configuration:**

```bash
cd ../client
cp .env.example .env
```

Edit `client/.env`:
```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=http://localhost:5000
```

#### 3. Start MongoDB

```bash
# Using MongoDB service (macOS/Linux)
sudo systemctl start mongod

# Or using MongoDB Compass or Docker
docker run -d -p 27017:27017 --name mongodb mongo:6
```

#### 4. Seed Database (Optional but Recommended)

```bash
cd server
npm run seed
```

This creates demo users:
- **Admin**: admin@taskman.io / Admin123!
- **Manager**: manager@taskman.io / Manager123!
- **Developer**: developer@taskman.io / Developer123!

#### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

#### 6. Access Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **API Health Check**: http://localhost:5000/health

---

### Option 2: Docker Compose (Quick Setup)

#### 1. Start All Services

```bash
# From project root
docker-compose up --build

# Or run in background
docker-compose up -d --build
```

#### 2. Seed Database

```bash
# Execute seed script in server container
docker-compose exec server npm run seed
```

#### 3. Access Application

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000
- **MongoDB**: localhost:27017

#### 4. Stop Services

```bash
docker-compose down

# Remove volumes (clears database)
docker-compose down -v
```

---

## 🧪 Running Tests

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

---

## 📦 Production Build

### Backend

```bash
cd server
npm install --production
npm start
```

### Frontend

```bash
cd client
npm run build

# Preview production build
npm run preview
```

The build output is in `client/dist/` - deploy this to any static hosting service.

---

## 🐳 Docker Production Deployment

### Build Production Images

```bash
# Build server
docker build -t taskman-server:latest ./server

# Build client
docker build -t taskman-client:latest ./client
```

### Run Production Containers

```bash
# Create network
docker network create taskman-network

# Run MongoDB
docker run -d \
  --name taskman-mongo \
  --network taskman-network \
  -v mongo-data:/data/db \
  mongo:6

# Run Server
docker run -d \
  --name taskman-server \
  --network taskman-network \
  -p 5000:5000 \
  -e MONGO_URI=mongodb://taskman-mongo:27017/taskman \
  -e JWT_SECRET=your-production-secret \
  -e CLIENT_URL=https://yourdomain.com \
  -e NODE_ENV=production \
  taskman-server:latest

# Run Client (with Nginx)
docker run -d \
  --name taskman-client \
  -p 80:80 \
  taskman-client:latest
```

---

## 🔧 Troubleshooting

### Port Already in Use

```bash
# Check what's using port 5000
lsof -i :5000  # macOS/Linux
netstat -ano | findstr :5000  # Windows

# Kill the process or change PORT in .env
```

### MongoDB Connection Failed

```bash
# Check if MongoDB is running
mongosh  # Should connect successfully

# Or check Docker container
docker ps | grep mongo
docker logs taskman-mongo
```

### CORS Errors

Ensure `CLIENT_URL` in server `.env` matches your frontend URL exactly.

### WebSocket Connection Failed

- Check `VITE_WS_URL` in client `.env`
- Ensure no firewall blocking WebSocket connections
- Verify server is running and accessible

### File Upload Issues

```bash
# Ensure uploads directory exists and has write permissions
cd server
mkdir -p uploads
chmod 755 uploads
```

---

## 📁 Project Structure

```
task-man/
├── server/                 # Backend (Node.js + Express)
│   ├── src/
│   │   ├── config/        # DB configuration
│   │   ├── controllers/   # Route controllers
│   │   ├── middleware/    # Auth, validation, error handling
│   │   ├── models/        # Mongoose models
│   │   ├── routes/        # API routes
│   │   ├── socket/        # WebSocket handlers
│   │   ├── utils/         # Utility functions
│   │   ├── index.js       # Server entry point
│   │   └── seed.js        # Database seeder
│   ├── tests/             # API tests
│   ├── uploads/           # File uploads
│   ├── .env.example       # Environment template
│   ├── Dockerfile         # Production Docker image
│   └── package.json
│
├── client/                # Frontend (React + Vite)
│   ├── src/
│   │   ├── components/    # Reusable components
│   │   ├── context/       # React context (Auth)
│   │   ├── pages/         # Page components
│   │   ├── services/      # API & Socket services
│   │   ├── tests/         # Component tests
│   │   ├── App.jsx        # Main app component
│   │   └── main.jsx       # Entry point
│   ├── .env.example       # Environment template
│   ├── Dockerfile         # Production Docker image
│   ├── Dockerfile.dev     # Development Docker image
│   ├── nginx.conf         # Nginx config for production
│   └── package.json
│
├── docker-compose.yml     # Docker Compose for full stack
└── README.md              # This file
```

---

## 🚢 Deployment Guides

### Deploy to Heroku

**Backend:**
```bash
cd server
heroku create taskman-api
heroku addons:create mongolab
heroku config:set JWT_SECRET=your-secret
git push heroku main
```

**Frontend:**
```bash
cd client
npm run build
# Deploy dist/ to Netlify, Vercel, or Cloudflare Pages
```

### Deploy to AWS

- **Backend**: Deploy to EC2, Elastic Beanstalk, or ECS
- **Frontend**: Deploy to S3 + CloudFront
- **Database**: Use MongoDB Atlas

### Deploy to DigitalOcean

- **Backend**: Deploy to App Platform or Droplet
- **Frontend**: Deploy to App Platform (static site)
- **Database**: Use MongoDB Atlas or DigitalOcean Managed Database

---

## 🔐 Security Checklist for Production

- [ ] Change `JWT_SECRET` to strong random string
- [ ] Set `NODE_ENV=production`
- [ ] Use HTTPS (SSL/TLS certificates)
- [ ] Configure CORS properly (whitelist specific origins)
- [ ] Enable rate limiting
- [ ] Use environment-specific MongoDB (MongoDB Atlas)
- [ ] Move file uploads to cloud storage (AWS S3, Cloudinary)
- [ ] Set secure cookie flags in production
- [ ] Enable helmet security headers
- [ ] Review and limit file upload sizes
- [ ] Implement proper logging and monitoring
- [ ] Set up database backups
- [ ] Use secrets management (AWS Secrets Manager, HashiCorp Vault)

---

## 📚 API Documentation

See [API.md](./API.md) for detailed API documentation.

Or test endpoints using the Postman collection: [postman_collection.json](./postman_collection.json)

---

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is licensed under the MIT License.

---

## 💬 Support

For issues, questions, or contributions:
- Open a GitHub Issue
- Email: support@taskman.io
- Documentation: https://docs.taskman.io

---

**Happy coding! 🎉**
