# 🚀 Local Setup Guide (Without Docker)

This guide will help you run TaskMan locally on Windows without Docker Desktop.

## Prerequisites

1. **Node.js 18+** - [Download here](https://nodejs.org/)
2. **MongoDB Community Edition** - [Download here](https://www.mongodb.com/try/download/community)
3. **Git** (optional) - [Download here](https://git-scm.com/)

---

## Step 1: Install MongoDB Locally

### Download and Install MongoDB

1. Download MongoDB Community Server: https://www.mongodb.com/try/download/community
2. Choose Windows version and download the MSI installer
3. Run the installer with these settings:
   - Choose "Complete" installation
   - Install MongoDB as a Service (check this option)
   - Install MongoDB Compass (optional but helpful)

### Verify MongoDB is Running

Open PowerShell and run:

```powershell
# Check if MongoDB service is running
Get-Service MongoDB

# If not running, start it
Start-Service MongoDB

# Test connection
mongosh
# Type 'exit' to quit
```

---

## Step 2: Install Node.js

1. Download Node.js LTS from: https://nodejs.org/
2. Run the installer (it includes npm)
3. Verify installation:

```powershell
node --version
npm --version
```

Should show v18+ for Node.js

---

## Step 3: Setup Backend (Server)

### Navigate to Server Directory

```powershell
cd d:\task-man\server
```

### Install Dependencies

```powershell
npm install
```

This will install all required packages:
- express
- mongoose
- socket.io
- bcryptjs
- jsonwebtoken
- joi
- multer
- cors
- helmet
- and more...

### Create Environment File

```powershell
# Copy the example file
copy .env.example .env

# Open in notepad to edit
notepad .env
```

Update the `.env` file with these values:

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

Save and close.

### Seed the Database (Create Demo Data)

```powershell
npm run seed
```

You should see:
```
MongoDB Connected
Users created
Projects created
Tasks created
Comments created

=== Demo Credentials ===
Admin:     admin@taskman.io     / Admin123!
Manager:   manager@taskman.io   / Manager123!
Developer: developer@taskman.io / Developer123!
```

### Start the Backend Server

```powershell
npm run dev
```

You should see:
```
MongoDB Connected: localhost
Server running in development mode on port 5000
```

**Keep this terminal open!** The server is now running.

---

## Step 4: Setup Frontend (Client)

### Open a NEW PowerShell Window

```powershell
cd d:\task-man\client
```

### Install Dependencies

```powershell
npm install
```

This will install:
- react
- react-router-dom
- axios
- socket.io-client
- tailwindcss
- @hello-pangea/dnd
- react-hot-toast
- and more...

### Create Environment File

```powershell
# Copy the example file
copy .env.example .env

# Open in notepad to edit
notepad .env
```

Update the `.env` file:

```env
VITE_API_URL=http://localhost:5000
VITE_WS_URL=http://localhost:5000
```

Save and close.

### Start the Frontend Server

```powershell
npm run dev
```

You should see:
```
VITE v5.x.x  ready in xxx ms

➜  Local:   http://localhost:5173/
➜  Network: use --host to expose
➜  press h + enter to show help
```

**Keep this terminal open too!** The frontend is now running.

---

## Step 5: Access the Application

1. Open your browser (Chrome, Edge, Firefox)
2. Go to: **http://localhost:5173**
3. You should see the TaskMan login page

### Login with Demo Account

Use any of these accounts:

**Developer Account:**
- Email: `developer@taskman.io`
- Password: `Developer123!`

**Manager Account:**
- Email: `manager@taskman.io`
- Password: `Manager123!`

**Admin Account:**
- Email: `admin@taskman.io`
- Password: `Admin123!`

---

## 🎯 What You Should See

1. **Login Page** - Clean interface with TaskMan branding
2. **Projects Page** - List of 2 demo projects (ECOM and MOBILE)
3. **Kanban Board** - Click on a project to see tasks in 4 columns
4. **Drag & Drop** - Drag tasks between columns
5. **Real-time Sync** - Open in 2 browser tabs and watch updates sync!

---

## 🧪 Run Tests (Optional)

### Backend Tests

In the server terminal:

```powershell
cd d:\task-man\server
npm test
```

### Frontend Tests

In the client terminal:

```powershell
cd d:\task-man\client
npm test
```

---

## 🛑 How to Stop

1. In both PowerShell windows, press: **Ctrl + C**
2. Confirm with `Y` if asked
3. To stop MongoDB service:

```powershell
Stop-Service MongoDB
```

---

## 🔄 How to Restart

### Start Backend
```powershell
cd d:\task-man\server
npm run dev
```

### Start Frontend (in new window)
```powershell
cd d:\task-man\client
npm run dev
```

---

## 🐛 Troubleshooting

### Problem: "MongoDB connection failed"

**Solution:**
```powershell
# Check MongoDB service status
Get-Service MongoDB

# If stopped, start it
Start-Service MongoDB

# If MongoDB is not installed as service, run:
mongod --dbpath="C:\data\db"
```

### Problem: "Port 5000 is already in use"

**Solution:**
```powershell
# Find what's using port 5000
netstat -ano | findstr :5000

# Kill the process (replace XXXX with PID from above)
taskkill /PID XXXX /F

# Or change PORT in server/.env to 5001
```

### Problem: "Port 5173 is already in use"

**Solution:**
```powershell
# Kill the process
netstat -ano | findstr :5173
taskkill /PID XXXX /F
```

### Problem: "Module not found"

**Solution:**
```powershell
# Delete node_modules and reinstall
rm -r node_modules
rm package-lock.json
npm install
```

### Problem: "CORS error in browser console"

**Solution:**
- Make sure `CLIENT_URL` in `server/.env` is exactly `http://localhost:5173`
- Restart the backend server after changing .env
- Clear browser cache

### Problem: "WebSocket connection failed"

**Solution:**
- Verify backend is running on http://localhost:5000
- Check `VITE_WS_URL` in `client/.env` is `http://localhost:5000`
- Restart frontend after changing .env

### Problem: "Cannot upload files"

**Solution:**
```powershell
# Create uploads directory if missing
cd d:\task-man\server
mkdir uploads
```

---

## 📁 Folder Structure

```
d:\task-man\
├── server\              # Backend (keep running in Terminal 1)
│   ├── src\
│   ├── uploads\         # Uploaded files stored here
│   ├── .env            # Your environment config
│   └── package.json
│
└── client\              # Frontend (keep running in Terminal 2)
    ├── src\
    ├── .env            # Your environment config
    └── package.json
```

---

## 💡 Development Tips

### View MongoDB Data

Use MongoDB Compass (if installed):
1. Open MongoDB Compass
2. Connect to: `mongodb://localhost:27017`
3. Select database: `taskman`
4. Browse collections: users, projects, tasks, comments

### Check Backend API

Test endpoints directly:
- Health Check: http://localhost:5000/health
- API Base: http://localhost:5000/api/v1

### Hot Reload

Both frontend and backend support hot reload:
- Edit any `.jsx` file → frontend auto-refreshes
- Edit any `.js` file in server → nodemon auto-restarts server

### Reset Database

To start fresh:
```powershell
cd d:\task-man\server
npm run seed
```

This will delete all data and recreate demo accounts.

---

## 🎓 Next Steps

1. ✅ Explore the features
2. ✅ Create your own account (Register page)
3. ✅ Create a new project (if you're Manager/Admin)
4. ✅ Create tasks and drag them around
5. ✅ Add comments and upload files
6. ✅ Open in 2 tabs to see real-time sync

---

## 📞 Need Help?

If you encounter any issues:

1. Check MongoDB is running: `Get-Service MongoDB`
2. Check both terminals for error messages
3. Verify you're in the correct directory
4. Make sure all `npm install` completed successfully
5. Check .env files have correct values

---

**You're all set! Enjoy using TaskMan! 🎉**

Frontend: http://localhost:5173
Backend: http://localhost:5000
