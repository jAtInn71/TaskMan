# 🚀 TaskMan - Quick Start Guide

Get TaskMan running in **5 minutes**!

## Method 1: Docker Compose (Easiest - Recommended)

```bash
# 1. Navigate to project
cd task-man

# 2. Start everything
docker-compose up -d

# 3. Seed the database
docker-compose exec server npm run seed

# 4. Open your browser
# Frontend: http://localhost:5173
# Backend: http://localhost:5000
```

**Login with:**
- Email: `developer@taskman.io`
- Password: `Developer123!`

---

## Method 2: Local Development

### Prerequisites
- Node.js 18+
- MongoDB running on localhost:27017

```bash
# 1. Install dependencies
cd task-man/server && npm install
cd ../client && npm install

# 2. Setup environment files
cd ../server
cp .env.example .env

cd ../client
cp .env.example .env

# 3. Seed database
cd ../server
npm run seed

# 4. Start server (Terminal 1)
npm run dev

# 5. Start client (Terminal 2)
cd ../client
npm run dev
```

**Access:** http://localhost:5173

---

## 🎯 What You Can Do

### 1. **Login**
Use one of the demo accounts:
- **Admin**: admin@taskman.io / Admin123!
- **Manager**: manager@taskman.io / Manager123!
- **Developer**: developer@taskman.io / Developer123!

### 2. **View Projects**
See the pre-seeded projects: E-Commerce Platform (ECOM) and Mobile App Development (MOBILE)

### 3. **Open Kanban Board**
Click on a project to view its task board with drag-and-drop

### 4. **Create a Task**
Click "+ New Task" and fill in the details

### 5. **Drag Tasks**
Drag tasks between columns: To Do → In Progress → Review → Done

### 6. **Add Comments**
Click on a task, scroll to comments, and add your thoughts

### 7. **Upload Files**
In task modal, click "+ Add" under Attachments to upload files

### 8. **Real-time Sync**
Open the same project in two browser windows and watch updates sync in real-time!

---

## 🧪 Run Tests

```bash
# Backend tests
cd server
npm test

# Frontend tests
cd client
npm test
```

---

## 🛑 Stop Services

### Docker
```bash
docker-compose down
```

### Local
Press `Ctrl+C` in both terminal windows

---

## 📚 Need Help?

- Full documentation: See [SETUP.md](./SETUP.md)
- Features list: See [IMPLEMENTATION_SUMMARY.md](./IMPLEMENTATION_SUMMARY.md)
- Main README: See [README.md](./README.md)

---

## 🐛 Troubleshooting

**MongoDB connection error?**
```bash
# Start MongoDB
sudo systemctl start mongod  # Linux
brew services start mongodb-community  # macOS
# Or use Docker: docker run -d -p 27017:27017 mongo:6
```

**Port 5000 or 5173 already in use?**
```bash
# Change PORT in server/.env
# Or kill the process using the port
```

**CORS errors?**
- Ensure CLIENT_URL in server/.env is http://localhost:5173
- Restart the server after changing .env

---

**Happy task managing! 🎉**
