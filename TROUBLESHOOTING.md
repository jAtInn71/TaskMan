# Troubleshooting Guide

## Issue: White Screen / Project Not Opening

### Problem 1: Projects page shows white screen after reload
**Cause:** Authentication state lost or not loading properly

**Solution:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Check for errors
4. Clear browser cache and cookies
5. Logout and login again

### Problem 2: Project card doesn't open when clicked
**Cause:** 403 Forbidden - User not a member of the project

**Solution:**
1. Reseed the database to reset all data:
   ```powershell
   cd D:\task-man\server
   npm run seed
   ```

2. Clear browser localStorage:
   ```javascript
   // In browser console (F12)
   localStorage.clear()
   ```

3. Logout and login again with:
   - Email: `admin@taskman.io`
   - Password: `Admin123!`

### Problem 3: Board shows "Failed to load"
**Cause:** Backend not running or network error

**Solution:**
1. Check if backend is running:
   ```powershell
   curl http://localhost:5000/health
   ```

2. If not running, start it:
   ```powershell
   cd D:\task-man\server
   npm run dev
   ```

3. Check browser console for specific errors

### Problem 4: Can't create new project
**Cause:** User role is 'developer' (only managers/admins can create projects)

**Solution:**
1. Login with manager or admin account:
   - Manager: `manager@taskman.io` / `Manager123!`
   - Admin: `admin@taskman.io` / `Admin123!`

2. Or change your user role in database (advanced)

---

## Quick Reset (Start Fresh)

If nothing works, do a complete reset:

```powershell
# Terminal 1 - Reset Database
cd D:\task-man\server
npm run seed

# Terminal 2 - Clear Frontend
cd D:\task-man\client
# Open browser DevTools (F12) > Console
# Run: localStorage.clear()
# Then refresh page
```

---

## Debugging Steps

1. **Check Backend is Running**
   ```powershell
   curl http://localhost:5000/health
   ```
   Should return: `{"success":true,"message":"Server is running"}`

2. **Check Frontend is Running**
   Open http://localhost:5173 or http://localhost:5174

3. **Check Browser Console (F12)**
   Look for red errors in Console tab

4. **Check Network Tab (F12)**
   - Click Network tab
   - Click on a project
   - Look for failed requests (red)
   - Check the status code (should be 200, not 403 or 500)

5. **Check Server Terminal**
   Look for any error messages in the terminal where `npm run dev` is running

---

## Common Error Messages

### "Route not found - /"
✅ **This is normal!** The backend API doesn't have a homepage. Use the frontend at http://localhost:5173

### "Failed to load projects"
❌ Backend not running or not accessible
- Start backend: `cd server && npm run dev`

### "Access denied" or 403 errors
❌ User not a member of the project
- Reseed database: `cd server && npm run seed`
- Login with correct user

### White screen with no errors
❌ Frontend build issue
- Check if `client/.env` exists
- Restart frontend: Stop and run `npm run dev` again

---

## Still Having Issues?

1. Stop both servers (Ctrl+C)
2. Run complete setup:
   ```powershell
   # Terminal 1 - Server
   cd D:\task-man\server
   npm run seed
   npm run dev

   # Terminal 2 - Client  
   cd D:\task-man\client
   npm run dev
   ```

3. Open browser in incognito mode
4. Go to http://localhost:5173
5. Login with `admin@taskman.io` / `Admin123!`
