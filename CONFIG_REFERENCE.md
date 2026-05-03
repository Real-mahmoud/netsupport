# 🔧 Configuration Reference

## Environment Variables (Optional)

Create a `.env` file in the `server` folder if you want to customize settings:

```env
# Server Configuration
PORT=5000
NODE_ENV=development

# CORS Configuration
CORS_ORIGIN=*
```

## Server Configuration (server/index.js)

To modify server behavior, edit the main server file:

```javascript
// Change port
const PORT = 5000;  // Modify this

// Change CORS origin (for production)
cors: { origin: "*" }  // Restrict to specific domains
```

## Frontend Configuration

### Student App (student/vite.config.js)
- Port: **5173**
- Server URL: **http://localhost:5000**

To change server URL, edit in `student/src/App.jsx`:
```javascript
const socket = io('http://localhost:5000');  // Change this
```

### Tutor App (tutor/vite.config.js)
- Port: **5174**
- Server URL: **http://localhost:5000**

To change server URL, edit in `tutor/src/App.jsx`:
```javascript
const socket = io('http://localhost:5000');  // Change this
```

### Designer App (designer/vite.config.js)
- Port: **5175**
- No server connection needed (standalone)

## Socket.IO Events Reference

### Client → Server

**Student Events:**
```javascript
socket.emit('student_login', { name: 'Student Name' })
socket.emit('submit_exam', { 
  studentName: 'Name',
  examTitle: 'Exam Title',
  answers: { 0: 1, 1: 2 },  // Question index: answer index
  timestamp: '...'
})
```

**Tutor Events:**
```javascript
socket.emit('lock_command', { 
  targetIds: ['socket-id-1', 'socket-id-2'],
  lock: true/false
})

socket.emit('start_exam', {
  targetIds: ['socket-id-1'],
  exam: {
    title: 'Exam Title',
    questions: [...]
  }
})
```

### Server → Client

**To All Clients:**
```javascript
socket.broadcast.emit('update_student_list', students)
```

**To Specific Student:**
```javascript
io.to(socketId).emit('set_lock', { lock: true })
io.to(socketId).emit('launch_exam', examData)
```

## Database Integration (Future)

To add persistent storage, modify `server/index.js`:

```javascript
// Example with MongoDB
const mongoose = require('mongoose');

const studentSchema = new mongoose.Schema({
  name: String,
  socketId: String,
  joinedAt: Date
});

const Student = mongoose.model('Student', studentSchema);
```

## Security Improvements

For production deployment:

1. **Authentication:**
```javascript
const jwt = require('jsonwebtoken');
// Verify tokens in Socket.IO middleware
```

2. **CORS Restriction:**
```javascript
cors: { 
  origin: ['https://yourdomain.com'],
  credentials: true
}
```

3. **Environment Variables:**
```bash
PORT=5000
NODE_ENV=production
SECRET_KEY=your-secret-key
```

## Performance Tuning

### Server Scaling
- Use Redis for session management
- Implement connection pooling
- Add rate limiting

### Frontend Optimization
- Enable Vite production build
- Use code splitting
- Implement lazy loading

## Monitoring & Logging

Add logging to server (server/index.js):

```javascript
const fs = require('fs');

function logEvent(event, data) {
  const timestamp = new Date().toISOString();
  const logMessage = `[${timestamp}] ${event}: ${JSON.stringify(data)}\n`;
  fs.appendFileSync('logs/events.log', logMessage);
}
```

## Deployment

### Heroku
```bash
heroku create your-app-name
git push heroku main
```

### Docker
Create `Dockerfile`:
```dockerfile
FROM node:18
WORKDIR /app
COPY package*.json ./
RUN npm install
COPY . .
EXPOSE 5000
CMD ["npm", "start"]
```

### Environment-Specific URLs

**Development:**
- Server: http://localhost:5000
- Apps: http://localhost:5173-5175

**Staging:**
- Update socket URLs in React apps
- Use staging server domain

**Production:**
- Use HTTPS/WSS
- Update CORS settings
- Set NODE_ENV=production
- Use environment variables
