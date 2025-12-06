# Quick Start: Creating Your First Real User

## 🚀 Easiest Way: Use the Management Menu

Open PowerShell in this folder and run:

```powershell
.\manage-users.ps1
```

This gives you a menu to:
- Create users with any role
- List all users
- Change user roles
- Delete users
- Quick create admin users

## 📝 Other Methods

### Create a User (Interactive)
```powershell
node create-user.js
```

### Create a User (One Command)
```powershell
node quick-create-user.js "Your Name" your.email@example.com password123 admin
```

### List All Users
```powershell
node list-users.js
```

### Change a User's Role
```powershell
node change-role.js user@example.com manager
```

### Delete a User
```powershell
node delete-user.js user@example.com
```

## 🌐 Create Users via Web Interface

1. Make sure the server is running: `npm run dev`
2. Make sure the client is running (in ../client folder): `npm run dev`
3. Open http://localhost:5173
4. Click "Sign up here" on the login page
5. Fill in your details and register
6. **Note:** Web registration creates developers by default
7. To make someone an admin, use the scripts above or the Admin Dashboard

## 👤 Your First Admin User

To create your first admin user, run:

```powershell
node quick-create-user.js "Admin User" admin@mycompany.com MySecurePass123 admin
```

Then login at http://localhost:5173 with:
- Email: admin@mycompany.com
- Password: MySecurePass123

## 📊 User Roles

- **Developer**: Can view and work on assigned tasks
- **Manager**: Can create projects, manage team members, assign tasks
- **Admin**: Full access including Admin Dashboard, analytics, user management

## 🔐 Security Tips

- Use strong passwords (12+ characters recommended)
- Only give admin role to trusted users
- Each user needs a unique email address
- Passwords are hashed automatically in the database

## 🆘 Need Help?

See the full guide: `../USER_MANAGEMENT.md`
