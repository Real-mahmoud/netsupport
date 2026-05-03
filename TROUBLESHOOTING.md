# ❌ Troubleshooting Guide

## Common Issues & Solutions

### 1. \"Connection refused\" Error

**Symptom:** `Error: connect ECONNREFUSED 127.0.0.1:5000`

**Solutions:**
- ✓ Ensure server is running: `cd server && npm start`
- ✓ Check server terminal for errors
- ✓ Verify port 5000 is not blocked by firewall
- ✓ Try restarting the server

---

### 2. Port Already in Use

**Symptom:** `Error: listen EADDRINUSE: address already in use :::5000`

**Windows:**
```cmd
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

**macOS/Linux:**
```bash
lsof -i :5000
kill -9 <PID>
```

---

### 3. npm install Fails

**Symptom:** `npm ERR! Could not resolve dependency`

**Solutions:**
- ✓ Delete `node_modules` and `package-lock.json`
- ✓ Run `npm install` again
- ✓ Try `npm cache clean --force`
- ✓ Update Node.js to latest version

---

### 4. Vite Not Starting (5173, 5174, 5175)

**Symptom:** Blank page or \"Application error\"

**Solutions:**
- ✓ Check dependencies: `npm install socket.io-client react react-dom`
- ✓ Clear browser cache (Ctrl+Shift+Delete)
- ✓ Restart dev server (Ctrl+C, then run again)
- ✓ Check browser console for errors (F12)

---

### 5. Students Not Appearing in Tutor Dashboard

**Symptom:** \"Tutor opens but shows 0 students\"

**Causes & Solutions:**
- ✓ Students haven't logged in yet (open student app, enter name)
- ✓ Server not running (start server first)
- ✓ Socket.IO not connecting (check browser console)
- ✓ Browser blocked WebSocket (try different browser)

---

### 6. Lock/Unlock Not Working

**Symptom:** \"Tutor locks students but students don't see lock screen\"

**Solutions:**
- ✓ Students must be selected (check the checkbox)
- ✓ Verify socket.io connection on student app
- ✓ Check if students are online (green badge in tutor)
- ✓ Refresh student browser (F5)

---

### 7. Exam Not Sending to Students

**Symptom:** \"Created exam but students don't receive it\"

**Solutions:**
- ✓ Ensure students are selected with checkboxes
- ✓ Make sure exam has title and questions
- ✓ Check server logs for errors
- ✓ Verify students are actively connected

**Check Terminal:**
```
Student [Ahmed] is now online.  // Should see this
```

---

### 8. CORS Errors

**Symptom:** `Access to XMLHttpRequest blocked by CORS policy`

**Solution:** This should be handled by server. If not:
- ✓ Restart server: `npm start`
- ✓ Clear browser cache
- ✓ Check server is using `cors()` middleware

---

### 9. Blank/White Screen

**Symptom:** App loads but shows nothing

**Solutions:**
- ✓ Open console (F12) and check for JavaScript errors
- ✓ Hard refresh: Ctrl+Shift+R (Windows) or Cmd+Shift+R (Mac)
- ✓ Clear browser cache
- ✓ Try different browser
- ✓ Check if React app compiled successfully

---

### 10. \"Module not found\" Error

**Symptom:** `Cannot find module 'socket.io-client'`

**Solutions:**
```bash
cd student  # or tutor or designer
npm install socket.io-client
npm run dev
```

---

## Debug Mode

### Check Server Logs

Open server terminal and look for messages:
```
🚀 NetSupport Brain running on port 5000
Student [Name] is now online.
```

### Check Browser Console (F12)

Look for any red error messages. Common ones:
- `WebSocket is closed before the connection is established`
- `Cannot read property 'emit'` - Socket not initialized
- `fetch failed` - Server not running

### Enable Verbose Logging

Add to `server/index.js`:
```javascript
io.on('connection', (socket) => {
  console.log('[DEBUG] New connection:', socket.id);
  
  socket.on('student_login', (data) => {
    console.log('[DEBUG] Student login:', data);
  });
});
```

---

## Performance Issues

### Slow Loading

**Causes:**
- Vite dev server building - give it 10 seconds
- Large `node_modules` - consider `npm ci` instead
- Browser cache full - clear cache

**Solutions:**
```bash
npm ci  # Cleaner install
npm run build  # Production build
```

### High CPU Usage

**Causes:**
- Vite hot reload active
- Many browser tabs open
- Server not properly closed

**Solutions:**
- Close unused browser tabs
- Restart server cleanly: Ctrl+C then npm start
- Use production build for testing

---

## Network Issues

### Can't Access from Another Computer

**Problem:** Only localhost works, not by IP

**Solution - Enable Network Access:**

In `student/vite.config.js`:
```javascript
server: {
  host: '0.0.0.0',  // Allow external access
  port: 5173
}
```

Then access via: `http://192.168.x.x:5173`

---

## Browser-Specific Issues

### Chrome/Brave
- Usually works fine
- If issues: try Chrome in incognito mode
- Check `chrome://flags` for experimental features

### Firefox
- Socket.IO works fine
- Clear cache: Preferences → Privacy → Clear Data

### Safari (Mac)
- May have WebSocket issues
- Try: Develop → Disable Local File Restrictions

---

## Windows-Specific Issues

### PowerShell Script Won't Run

Error: `cannot be loaded because running scripts is disabled`

**Solution:**
```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

### Command Not Recognized

Error: `'npm' is not recognized as an internal or external command`

**Solution:**
- Reinstall Node.js
- Restart terminal after installation
- Check: `node --version`

---

## macOS-Specific Issues

### Port Already in Use

**Solution:**
```bash
sudo lsof -i :5000
sudo kill -9 <PID>
```

### npm Permission Denied

**Solution:**
```bash
sudo chown -R $(whoami) /usr/local/lib/node_modules
```

---

## Linux-Specific Issues

### npm Not Found

**Solution:**
```bash
sudo apt-get install nodejs npm
```

### Permissions Error

**Solution:**
```bash
sudo chown -R $USER ~/.npm
```

---

## Still Having Issues?

1. **Check all prerequisites:**
   - Node.js v16+: `node --version`
   - npm v7+: `npm --version`
   - Port 5000 free: `lsof -i :5000`

2. **Review logs:**
   - Server terminal output
   - Browser console (F12)
   - System event log

3. **Try clean restart:**
   ```bash
   # Kill all Node processes
   killall node  # Linux/Mac
   # or
   taskkill /IM node.exe /F  # Windows
   
   # Clean install
   cd server && npm ci && npm start
   ```

4. **Check firewall/antivirus:**
   - Temporarily disable to test
   - Add Node.js to whitelist

---

## Report a Bug

If issue persists:
1. Take screenshot of error
2. Copy full error message
3. Include terminal logs
4. Note: OS, Node version, browsers used
5. Share step-by-step to reproduce
