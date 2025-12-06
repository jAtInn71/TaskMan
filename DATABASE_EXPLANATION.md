# TaskMan Database Documentation

## What is a Database?

A **database** is an organized collection of structured data stored electronically in a computer system. Think of it like a digital filing cabinet where information is stored in an organized way so it can be easily accessed, managed, and updated.

### Key Concepts:

**1. Database Management System (DBMS)**
- Software that manages the database (we use MongoDB)
- Handles storage, retrieval, and manipulation of data
- Ensures data integrity, security, and consistency

**2. Collections (Tables)**
- Organized groups of related data
- In MongoDB, called "collections" (similar to tables in SQL databases)
- Example: Users collection stores all user information

**3. Documents (Records)**
- Individual entries in a collection
- In MongoDB, documents are stored in JSON-like format (BSON)
- Example: One user document contains name, email, password, etc.

**4. Fields (Columns)**
- Individual pieces of information in a document
- Example: name, email, role are fields in a User document

**5. Relationships**
- Connections between different collections
- Example: A Task belongs to a Project, A Task is assigned to a User

---

## Why Do We Need a Database?

### Without a Database:
- Data would be lost when the application closes
- No way to store user accounts permanently
- Cannot track projects and tasks over time
- No way to share data between multiple users

### With a Database:
✅ **Persistent Storage** - Data remains even after server restarts
✅ **Multi-user Access** - Multiple users can access the same data simultaneously
✅ **Data Organization** - Information is structured and easy to find
✅ **Data Integrity** - Rules ensure data is valid and consistent
✅ **Security** - Control who can access what data
✅ **Scalability** - Can handle growing amounts of data

---

## TaskMan Database Structure

Our application uses **MongoDB**, a NoSQL database that stores data in flexible, JSON-like documents.

### Collections in TaskMan:

1. **Users** - Stores user accounts and authentication
2. **Projects** - Stores project information
3. **Tasks** - Stores individual tasks
4. **Comments** - Stores comments on tasks
5. **Activities** - Stores activity logs for audit trail

### Database URL:
```
mongodb://localhost:27017/taskman
```

- `localhost:27017` - MongoDB server location (your computer)
- `taskman` - Database name

---

## Real-World Analogy

Think of TaskMan's database like a **physical office filing system**:

```
📁 Filing Cabinet (Database: taskman)
│
├── 📂 Drawer 1: USERS (Collection)
│   ├── 📄 John Doe's file (Document)
│   │   ├── Name: John Doe
│   │   ├── Email: john@example.com
│   │   ├── Role: Manager
│   │   └── Password: [encrypted]
│   │
│   └── 📄 Jane Smith's file (Document)
│       ├── Name: Jane Smith
│       └── ...
│
├── 📂 Drawer 2: PROJECTS (Collection)
│   ├── 📄 Website Redesign (Document)
│   │   ├── Name: Website Redesign
│   │   ├── Key: WEB-001
│   │   ├── Owner: John Doe (reference)
│   │   └── Team Members: [list]
│   │
│   └── 📄 Mobile App (Document)
│
├── 📂 Drawer 3: TASKS (Collection)
│   ├── 📄 Design Homepage (Document)
│   │   ├── Title: Design Homepage
│   │   ├── Project: Website Redesign (reference)
│   │   ├── Assigned To: Jane Smith (reference)
│   │   ├── Status: In Progress
│   │   ├── Due Date: 2025-12-15
│   │   └── Priority: High
│   │
│   └── 📄 Create Login Page (Document)
│
└── 📂 Drawer 4: COMMENTS (Collection)
    └── 📄 Comment on task (Document)
```

---

## How Data Flows in TaskMan

### Example: Creating a Task

1. **User Action**: Manager clicks "Create Task" in the UI
2. **Frontend**: React sends HTTP request to backend API
3. **Backend**: Express server receives request
4. **Validation**: Checks if data is valid
5. **Database**: MongoDB saves the task document
6. **Response**: Database confirms save
7. **Backend**: Sends success response to frontend
8. **Frontend**: Updates UI to show new task

### Example: Viewing Projects

1. **User Action**: User visits Projects page
2. **Frontend**: Requests project list from API
3. **Backend**: Queries MongoDB for user's projects
4. **Database**: Returns matching project documents
5. **Backend**: Sends projects to frontend
6. **Frontend**: Displays projects in the UI

---

## Data Persistence Example

**When Server is OFF:**
- Database files remain on disk
- All users, projects, tasks are safely stored
- No data is lost

**When Server Starts:**
- Connects to MongoDB
- Database is ready to serve data
- All previous data is available immediately

**When User Logs In:**
- Backend queries Users collection
- Finds matching email
- Verifies password
- Returns user data to create session

---

## Security in Database

### Password Storage:
❌ **NEVER** store: `password: "mypassword123"`
✅ **ALWAYS** store: `passwordHash: "$2a$10$encrypted..."`

### Authentication:
- Passwords are hashed (one-way encryption)
- Even if database is stolen, passwords can't be read
- JWT tokens are used for session management

### Access Control:
- Database requires authentication
- Application validates user permissions
- MongoDB access is restricted to server only

---

## Database vs Application Code

### Database (MongoDB):
- **Stores** data permanently
- **Manages** data retrieval and updates
- **Ensures** data consistency
- Located at: `mongodb://localhost:27017/taskman`

### Backend (Node.js/Express):
- **Connects** to database
- **Processes** business logic
- **Validates** data before saving
- **Sends** responses to frontend
- Located at: `http://localhost:5000`

### Frontend (React):
- **Displays** data to users
- **Collects** user input
- **Sends** requests to backend
- **Does NOT** connect to database directly
- Located at: `http://localhost:5173`

---

## Key Takeaways

1. **Database = Permanent Storage**
   - All data persists even when app is closed

2. **Collections = Data Categories**
   - Users, Projects, Tasks, Comments, Activities

3. **Documents = Individual Records**
   - Each user, each project, each task is a document

4. **Relationships = Connections**
   - Tasks belong to Projects
   - Tasks are assigned to Users

5. **MongoDB = NoSQL Database**
   - Flexible JSON-like documents
   - Easy to work with JavaScript
   - Scales well with growing data

6. **Data Flow**
   - User → Frontend → Backend → Database
   - Database → Backend → Frontend → User
