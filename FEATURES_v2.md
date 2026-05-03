# 🎓 NetSupport School v2.0 - Complete Documentation

## 🚀 Major Features & Enhancements

### Version 2.0 Includes:

✅ **Database Integration (MongoDB)**
- Persistent data storage for exams, students, test sessions, and results
- Automatic fallback to offline mode if database is unavailable
- Comprehensive result tracking with detailed analytics

✅ **Test Session Management**
- Create test sessions with specific duration
- Schedule exams for future delivery
- Live test start/stop control
- Automatic time management with countdown timer

✅ **Advanced Tutor Dashboard**
- Tabbed interface (Dashboard, Tests, Results, Settings)
- Real-time student status tracking (Online, Testing, Offline)
- Exam scheduling with date/time selection
- Live student progress monitoring
- Device lock/unlock management
- Comprehensive report generation
- Print-ready reports with student names, scores, and statistics

✅ **Enhanced Student Experience**
- Real-time countdown timer during exam
- Question progress tracking
- Navigation between questions
- Live submission status
- Lock screen overlay when device is locked
- Test time remaining display

✅ **Automatic Service Installation**
- Windows: Install as system service with auto-start
- Linux: systemd service integration
- macOS: launchd service integration
- Automatic restart on failure

✅ **Arabic Language Support (RTL)**
- Full Arabic UI across all components
- Right-to-left text layout
- Localized messages and reports

---

## 📋 Complete Feature List

### For Teachers/Tutors:

1. **Student Management**
   - Auto-detect connected students
   - Real-time student list with status badges
   - Select multiple students for testing
   - Select all / deselect all functionality
   - Status indicators: Online, Testing, Offline

2. **Device Control**
   - Lock selected student devices
   - Unlock devices to re-enable access
   - Visual indication of locked devices (🔒)

3. **Test Management**
   - Create test sessions with custom duration
   - Schedule exams for specific date/time
   - Select specific students to take the test
   - Start test with automatic timer
   - Stop test at any time to cancel exam
   - Real-time progress tracking per student

4. **Reporting & Analytics**
   - Live result display as students submit
   - Detailed scoring breakdown:
     - Student name
     - Percentage score
     - Points earned
     - Questions answered
   - Statistics:
     - Average score
     - Highest score
     - Lowest score
     - Pass/Fail count
   - Print reports directly from browser
   - Export report data

5. **Dashboard Tabs**
   - **Dashboard**: Student list, lock/unlock, quick test control
   - **Tests**: Create exams with MCQ questions
   - **Results**: View all results with filtering and export
   - **Settings**: System status and information

### For Students:

1. **Login System**
   - Enter full name
   - Auto-register in teacher's system
   - Session persistence

2. **Exam Taking**
   - Receive exam notifications
   - View exam title and questions
   - Multiple choice selection with visual feedback
   - Question-by-question navigation
   - Progress bar showing completion percentage
   - Real-time countdown timer
   - Answer tracking (shows answered/total questions)

3. **Device Lock Screen**
   - Full-screen lock overlay
   - Device becomes unresponsive
   - Clear message to pay attention
   - Unlocks automatically when teacher allows

4. **Answer Submission**
   - Submit answers at any time
   - Confirmation message on submission
   - Automatic submission on timeout
   - Result summary display

### For Exam Designers:

1. **Exam Creation**
   - Create exam with title
   - Add multiple questions
   - Set correct answer
   - Assign points per question
   - Save exam as JSON file
   - Reusable exam templates

---

## 🔧 Installation & Setup

### Prerequisites
- **Node.js v16+**
- **npm v7+**
- **MongoDB** (optional - for persistent storage)
- **Windows/Mac/Linux**

### Quick Start (All-in-One)

#### Windows:
```bash
START_PROJECT.bat
```

#### Mac/Linux:
```bash
chmod +x START_PROJECT.sh
./START_PROJECT.sh
```

### Manual Setup

**Terminal 1 - Backend Server:**
```bash
cd server
npm install
npm start
```

**Terminal 2 - Student App:**
```bash
cd student
npm install
npm run dev
# Runs on http://localhost:5173
```

**Terminal 3 - Tutor App:**
```bash
cd tutor
npm install
npm run dev
# Runs on http://localhost:5174
```

**Terminal 4 - Designer App (Optional):**
```bash
cd designer
npm install
npm run dev
# Runs on http://localhost:5175
```

---

## 📊 Database Setup

### Option 1: Local MongoDB

**Install MongoDB:**
- Windows: Download from https://www.mongodb.com/try/download/community
- Mac: `brew install mongodb-community`
- Linux: `sudo apt-get install mongodb`

**Start MongoDB:**
```bash
# Windows
mongod

# Mac/Linux
brew services start mongodb-community
# or
sudo systemctl start mongod
```

### Option 2: MongoDB Atlas (Cloud)

1. Create account at https://www.mongodb.com/cloud/atlas
2. Create cluster
3. Get connection string
4. Update `.env` file:

```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/netsupport-school
```

### Option 3: Offline Mode

Leave MongoDB unconfigured. System will run in offline mode with data stored in memory only (data lost on server restart).

---

## 🔌 Socket.IO Events Reference

### Student Events:

```javascript
// Login
socket.emit('student_login', { name: 'Student Name' })

// Submit exam
socket.emit('submit_exam', {
  studentName: 'Name',
  examTitle: 'Exam Title',
  answers: { 0: 1, 1: 2 }, // Q index: answer index
  testId: 'TEST_...',
  exam: { ... },
  timeSpent: 3600 // seconds
})

// Update progress
socket.emit('update_test_progress', {
  testId: 'TEST_...',
  currentQuestion: 5,
  answered: 8
})
```

### Tutor Events:

```javascript
// Create test session
socket.emit('create_test_session', {
  examTitle: 'Math Test',
  studentIds: ['socket-id-1', 'socket-id-2'],
  duration: 60, // minutes
  scheduledFor: new Date()
})

// Start test
socket.emit('start_test', {
  testId: 'TEST_...',
  exam: { ... },
  duration: 60
})

// Stop test
socket.emit('stop_test', { testId: 'TEST_...' })

// Lock/unlock devices
socket.emit('lock_command', {
  targetIds: ['socket-id-1'],
  lock: true
})
```

### Server Events (Listen):

```javascript
// Student list updated
socket.on('update_student_list', (students) => { ... })

// Result received
socket.on('new_result_tutor', (result) => { ... })

// Test started
socket.on('test_started', (data) => { ... })

// Test stopped
socket.on('test_stopped', (data) => { ... })

// Device lock command
socket.on('set_lock', (data) => { ... })

// Exam launched
socket.on('launch_exam', (exam) => { ... })

// Test ended
socket.on('test_ended', (data) => { ... })
```

---

## 🖨️ Report Generation

### Automatic Report Features:

1. **Student-level Report**
   - Student name
   - Score and percentage
   - Questions answered vs total
   - Time spent on test
   - Submission timestamp
   - Answer details (correct/incorrect)

2. **Class-level Report**
   - Total students tested
   - Average score
   - Highest/lowest scores
   - Pass/fail count
   - Performance distribution

3. **Export Options**
   - Print to PDF
   - Print to paper
   - HTML format
   - JSON data export

**To Generate Report:**
1. Open Tutor Dashboard
2. Click "النتائج والتقارير" (Results)
3. Click "🖨️ طباعة التقرير" (Print Report)
4. Use browser print dialog to save as PDF or print

---

## 🔐 Service Installation (Auto-Start)

### Windows (Admin Required)

**Option 1: Using NSSM**
```bash
cd server
install-service.bat
```

**Option 2: Manual Registry**
```registry
Windows Registry > HKLM\Software\Microsoft\Windows\CurrentVersion\Run
Add: NetSupport School = "C:\path\to\server\start-server.bat"
```

### Linux (Root Required)

**Using systemd:**
```bash
cd server
chmod +x install-service.sh
sudo ./install-service.sh
```

**Manage service:**
```bash
sudo systemctl start netsupport-school
sudo systemctl stop netsupport-school
sudo systemctl status netsupport-school
sudo journalctl -u netsupport-school -f  # View logs
```

### macOS (Sudo Required)

**Using launchd:**
```bash
cd server
chmod +x install-service.sh
sudo ./install-service.sh
```

**Manage service:**
```bash
launchctl load ~/Library/LaunchAgents/com.netsupport.school.plist
launchctl unload ~/Library/LaunchAgents/com.netsupport.school.plist
launchctl list | grep netsupport
```

---

## 📈 REST API Endpoints

### Exams
```
GET    /api/exams              - Get all exams
POST   /api/exams              - Create new exam
```

### Results
```
GET    /api/results            - Get all results
GET    /api/reports/:testId    - Get report for specific test
```

### Test Sessions
```
GET    /api/test-sessions      - Get all test sessions
```

### Health
```
GET    /api/health             - Server status and stats
```

---

## 🎨 Customization

### Change Colors

Edit component styles:
```javascript
// In tutor/src/App.jsx (and other files)

// Primary Blue
'#3182ce'

// Success Green
'#38a169'

// Danger Red
'#e53e3e'

// Dark
'#1a365d'

// Light
'#f0f2f5'
```

### Change Server Port

In `server/index.js`:
```javascript
const PORT = process.env.PORT || 5000;  // Change 5000
```

### Add Custom Questions Types

Extend question object in models:
```javascript
// Add new question type
{
  text: 'Question text',
  type: 'mcq',        // or 'essay', 'true/false'
  options: [...],
  correct: 0,
  points: 1
}
```

---

## 🚀 Advanced Configuration

### Environment Variables (.env)

```env
# Server
PORT=5000
NODE_ENV=production

# Database
MONGODB_URI=mongodb://localhost:27017/netsupport-school

# CORS
CORS_ORIGIN=*

# Logging
LOG_LEVEL=info
```

### Performance Tuning

1. **Database Indexing**
```javascript
// Results index by testId
await Result.collection.createIndex({ testSessionId: 1 });
```

2. **Caching**
```javascript
// Cache exam data
const exams = await Exam.find().lean();
```

3. **Socket.IO Optimization**
```javascript
// Use namespaces for scalability
io.of('/student').on('connection', ...)
io.of('/tutor').on('connection', ...)
```

---

## 📊 Architecture Diagram

```
┌─────────────────────────────────┐
│  MongoDB (Persistent Storage)   │
│ - Exams, Students, Results      │
└────────────────┬────────────────┘
                 │
     ┌───────────┴────────────┐
     │                        │
┌────▼─────────────────┐  ┌──▼────────────────┐
│  Express.js Server   │  │   Socket.IO Hub   │
│  - REST APIs         │  │ - Real-time Comm  │
│  - Request handling  │  │ - Event broadcast │
└─────────┬────────────┘  └─────────┬─────────┘
          │                         │
     ┌────┴────────────────────┬────┴──────────────┐
     │                         │                  │
┌────▼──────────┐      ┌──────▼────────┐    ┌────▼──────────┐
│ Student App   │      │  Tutor App    │    │ Designer App  │
│ (React Vite)  │      │ (React Vite)  │    │ (React Vite)  │
│ :5173         │      │ :5174         │    │ :5175         │
└───────────────┘      └───────────────┘    └───────────────┘
```

---

## 🆘 Troubleshooting

| Issue | Solution |
|-------|----------|
| MongoDB connection refused | Ensure MongoDB is running: `mongod` or `brew services start mongodb-community` |
| Port 5000 already in use | Find process: `lsof -i :5000` and kill it |
| Students not appearing | Students must click login button in student app |
| Exam not sending | Select students with checkbox before starting |
| Timer not counting down | Refresh browser or restart student app |
| Results not saved | Check MongoDB connection; system runs offline otherwise |

---

## 📝 Change Log - v2.0

- ✅ Added MongoDB database support
- ✅ Implemented test session management
- ✅ Added exam scheduling with time selection
- ✅ Implemented countdown timer for students
- ✅ Added test stop functionality for tutors
- ✅ Enhanced report generation and printing
- ✅ Added service auto-start installation
- ✅ Improved student progress tracking
- ✅ Added comprehensive analytics
- ✅ Better error handling and offline mode

---

## 📞 Support

For issues or questions:
1. Check browser console (F12) for errors
2. Check server terminal for logs
3. Review this documentation
4. Check connectivity: http://localhost:5000/api/health

**Status Check:**
```
http://localhost:5000/api/health
```

Response example:
```json
{
  "status": "running",
  "dbConnected": true,
  "students": 5,
  "activeTests": 1,
  "timestamp": "2026-05-03T10:30:00Z"
}
```

---

**Version:** 2.0.0  
**Last Updated:** May 3, 2026  
**License:** ISC
