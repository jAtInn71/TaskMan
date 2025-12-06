# User Management Guide

## Creating Users

You have **3 ways** to create users in TaskMan:

### Option 1: Registration Page (Recommended for Regular Users)

1. Open the app in your browser: `http://localhost:5173`
2. Click "Sign up here" on the login page
3. Fill in your details:
   - Full Name
   - Email Address
   - Password (minimum 6 characters)
   - Confirm Password
4. Click "Sign Up"
5. **Note:** New users are created as **developers** by default

### Option 2: Interactive User Creation Script (For All Roles)

Create users with specific roles (developer, manager, or admin):

```powershell
cd D:\task-man\server
node create-user.js
```

Follow the prompts to enter:
- Full name
- Email address
- Password
- Role (1=Developer, 2=Manager, 3=Admin)

### Option 3: Quick Command-Line User Creation

Create users in one command:

```powershell
cd D:\task-man\server
node quick-create-user.js "Your Name" your.email@example.com yourpassword admin
```

**Arguments:**
1. Name (in quotes if it contains spaces)
2. Email address
3. Password (minimum 6 characters)
4. Role: `developer`, `manager`, or `admin` (optional, defaults to developer)

**Examples:**

```powershell
# Create an admin user
node quick-create-user.js "Admin User" admin@mycompany.com SecurePass123 admin

# Create a manager
node quick-create-user.js "Project Manager" manager@mycompany.com MyPass456 manager

# Create a developer (role defaults to developer)
node quick-create-user.js "John Developer" john@mycompany.com DevPass789
```

## User Roles

### Developer
- View assigned tasks
- Update task status
- Add comments and attachments
- View project boards

### Manager
- All developer permissions
- Create new projects
- Assign tasks to team members
- Manage project members
- Set deadlines

### Admin
- All manager permissions
- Access to Admin Dashboard
- View analytics and performance metrics
- Manage all users and their roles
- View and manage all projects
- Update task deadlines across all projects

## Changing User Roles

### Via Admin Dashboard (Web Interface)
1. Login as an admin user
2. Click "Admin" in the navigation bar
3. Go to the "Users" tab
4. Select the new role from the dropdown for any user
5. Changes are saved automatically

### Via Database Script

Create a file `change-role.js` in the server folder:

```javascript
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');

async function changeRole() {
  const [,, email, newRole] = process.argv;
  
  if (!email || !newRole) {
    console.log('Usage: node change-role.js <email> <role>');
    console.log('Roles: developer, manager, admin');
    process.exit(1);
  }
  
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman');
  
  const user = await User.findOneAndUpdate(
    { email: email.toLowerCase() },
    { role: newRole },
    { new: true }
  );
  
  if (user) {
    console.log(`✅ Role updated for ${user.name} (${user.email}) to: ${user.role}`);
  } else {
    console.log('❌ User not found');
  }
  
  await mongoose.connection.close();
  process.exit(0);
}

changeRole();
```

Then run:
```powershell
node change-role.js user@example.com admin
```

## Listing All Users

Create `list-users.js`:

```javascript
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');

async function listUsers() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman');
  
  const users = await User.find().select('-passwordHash').sort({ createdAt: -1 });
  
  console.log('\n=== All Users ===\n');
  users.forEach(user => {
    console.log(`${user.name}`);
    console.log(`  Email: ${user.email}`);
    console.log(`  Role:  ${user.role}`);
    console.log(`  ID:    ${user._id}`);
    console.log('');
  });
  
  await mongoose.connection.close();
  process.exit(0);
}

listUsers();
```

Run: `node list-users.js`

## Removing Demo Users

If you want to remove the demo users created by the seed script:

```javascript
const mongoose = require('mongoose');
require('dotenv').config();
const User = require('./src/models/User');

async function removeDemoUsers() {
  await mongoose.connect(process.env.MONGODB_URI || 'mongodb://localhost:27017/taskman');
  
  const result = await User.deleteMany({
    email: { $in: ['admin@taskman.io', 'manager@taskman.io', 'developer@taskman.io'] }
  });
  
  console.log(`✅ Removed ${result.deletedCount} demo users`);
  
  await mongoose.connection.close();
  process.exit(0);
}

removeDemoUsers();
```

## Security Best Practices

1. **Use strong passwords** - Minimum 6 characters, but aim for 12+ with mixed characters
2. **Unique emails** - Each user must have a unique email address
3. **Role assignment** - Only give admin role to trusted users
4. **Regular review** - Periodically review user access via Admin Dashboard

## Troubleshooting

### "User already exists" error
- The email is already registered
- Try a different email or check existing users

### Can't create admin user
- Use the command-line scripts (`create-user.js` or `quick-create-user.js`)
- The registration page creates developers by default

### Forgot password
- Currently, there's no password reset feature
- Use the database to update the user's password manually
- Or delete the user and recreate it

### MongoDB connection error
- Ensure MongoDB is running: `mongod --version`
- Check `.env` file has correct `MONGODB_URI`
- Default: `mongodb://localhost:27017/taskman`
