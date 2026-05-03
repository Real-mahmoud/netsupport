
# 🎓 NetSupport School - Classroom Management System v2.0

**Advanced real-time classroom management system with database integration, exam scheduling, live tracking, and comprehensive reporting.**

## ⚡ Quick Start (30 seconds)

### Windows:
```bash
START_PROJECT.bat
```

### macOS/Linux:
```bash
chmod +x START_PROJECT.sh
./START_PROJECT.sh
```

Then open:
- 👨‍🏫 Teacher: http://localhost:5174
- 👨‍🎓 Student: http://localhost:5173

## 🌟 What's New in v2.0

✅ **MongoDB Database** - Persistent storage for all data  
✅ **Test Sessions** - Schedule exams with specific timing  
✅ **Live Tracking** - Real-time student progress monitoring  
✅ **Exam Control** - Start/stop tests, manage timing  
✅ **Report Generation** - Print reports with student names, scores, statistics  
✅ **Auto-Start Service** - Install as Windows/Linux/macOS service  
✅ **Enhanced UI** - Tabbed interface, countdown timers, progress bars  

## 📊 System Components

| Component | Port | Technology | Purpose |
|-----------|------|-----------|---------|
| 🚀 Server | 5000 | Node.js + Express | Backend & Socket.IO hub |
| 👨‍🎓 Student | 5173 | React + Vite | Student exam interface |
| 👨‍🏫 Tutor | 5174 | React + Vite | Teacher dashboard |
| 📝 Designer | 5175 | React + Vite | Exam creation tool |
| 💾 Database | - | MongoDB | Data persistence |

## 🎯 Key Features

### For Teachers:
- ✓ Auto-detect connected students
- ✓ Lock/unlock student devices
- ✓ Create and schedule exams
- ✓ Start/stop tests with timing control
- ✓ Live student progress tracking
- ✓ Generate and print reports
- ✓ View detailed statistics
- ✓ Real-time result notifications

### For Students:
- ✓ Navigate questions with prev/next
- ✓ View countdown timer
- ✓ See progress percentage
- ✓ Lock screen overlay when disabled
- ✓ Submit answers anytime
- ✓ View submission confirmation

### For Designers:
- ✓ Create exams with MCQ questions
- ✓ Set correct answers
- ✓ Assign points per question
- ✓ Export/import exams as JSON

## 📋 Technology Stack

- **Backend:** Node.js 18+, Express, Socket.IO
- **Database:** MongoDB (optional, includes offline mode)
- **Frontend:** React 19, Vite, Socket.IO Client
- **Language:** Arabic (RTL support) + English
- **Communication:** WebSockets (real-time bidirectional)

## 🚀 Installation

### 1. Install Dependencies
```bash
cd server && npm install && cd ..
cd student && npm install && cd ..
cd tutor && npm install && cd ..
cd designer && npm install && cd ..
```

### 2. Setup Database (Optional)
- **Local:** Install MongoDB and run `mongod`
- **Cloud:** Update `.env` with MongoDB Atlas URI
- **Offline:** Leave unconfigured (data in memory only)

### 3. Start Services
```bash
# Terminal 1 - Server
cd server && npm start

# Terminal 2 - Student
cd student && npm run dev

# Terminal 3 - Tutor
cd tutor && npm run dev

# Terminal 4 - Designer (optional)
cd designer && npm run dev
```

## 📖 Documentation

- **[FEATURES_v2.md](FEATURES_v2.md)** - Complete feature list and API reference
- **[SETUP_GUIDE.md](SETUP_GUIDE.md)** - Detailed installation guide
- **[CONFIG_REFERENCE.md](CONFIG_REFERENCE.md)** - Configuration options
- **[TROUBLESHOOTING.md](TROUBLESHOOTING.md)** - Common issues and fixes
- **[quick-start.md](quick-start.md)** - Quick reference guide

## 🎮 Testing Workflow

1. **Open 3 browser tabs:**
   - Tab 1: http://localhost:5174 (Teacher)
   - Tab 2: http://localhost:5173 (Student 1)
   - Tab 3: http://localhost:5173 (Student 2 in incognito)

2. **In Student tabs:**
   - Enter student names and click "دخول النظام"

3. **In Teacher tab:**
   - Select students using checkboxes
   - Create exam with questions
   - Click "بدء الاختبار" (Start Test)

4. **Students receive exam:**
   - Answer questions with countdown timer
   - Submit when done

5. **Teacher sees results:**
   - Real-time scores appear
   - Print report with statistics

## 💾 Database (MongoDB)

### Local Setup:
```bash
# Windows
mongod

# Mac
brew services start mongodb-community

# Linux
sudo systemctl start mongod
```

### Cloud Setup (MongoDB Atlas):
1. Create account: https://www.mongodb.com/cloud/atlas
2. Update `.env`:
```env
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/netsupport-school
```

### Offline Mode:
Leave MongoDB unconfigured. System runs with data in memory (lost on restart).

## 🔐 Service Installation (Auto-Start)

### Windows (Admin Required):
```bash
cd server
install-service.bat
```

### Linux/macOS (Root Required):
```bash
cd server
chmod +x install-service.sh
sudo ./install-service.sh
```

## 📊 API Endpoints

```
GET  /api/health              - Server status
GET  /api/exams               - List all exams
POST /api/exams               - Create exam
GET  /api/results             - Get all results
GET  /api/reports/:testId     - Get test report
GET  /api/test-sessions       - Get test sessions
```

**Example Health Check:**
```bash
curl http://localhost:5000/api/health
```

## 🎨 Customization

### Change Colors:
Edit styles in component files. Common colors:
- Primary: `#3182ce` (blue)
- Success: `#38a169` (green)
- Danger: `#e53e3e` (red)
- Dark: `#1a365d` (navy)

### Change Ports:
Update `vite.config.js` in each app folder or `server/index.js`

### Add Custom Features:
1. Modify Socket.IO events in `server/index.js`
2. Update listeners in React components
3. Extend MongoDB schemas in `server/models/`

## 🆘 Quick Troubleshooting

| Problem | Solution |
|---------|----------|
| Students don't appear | Click "دخول النظام" in student app |
| MongoDB connection error | Make sure MongoDB is running or switch to offline mode |
| Port already in use | Kill process: `lsof -i :5000` or use different port |
| No database? | System works offline - data stored in memory |
| Timer not counting | Refresh browser (F5) |

## 📊 File Structure

```
NetSupport_School_Project/
├── server/                    # Backend (Node.js)
│   ├── index.js              # Main server
│   ├── config/               # Configuration
│   ├── models/               # MongoDB schemas
│   ├── .env                  # Environment variables
│   └── package.json
├── student/                  # Student app (React)
├── tutor/                    # Teacher app (React)
├── designer/                 # Designer app (React)
├── FEATURES_v2.md           # Complete features
├── SETUP_GUIDE.md           # Installation guide
├── CONFIG_REFERENCE.md      # Configuration
├── TROUBLESHOOTING.md       # Debugging
├── START_PROJECT.bat        # Windows launcher
├── START_PROJECT.sh         # Unix launcher
└── README.md                # This file
```

## 🔐 Security Notes

⚠️ **Current Setup:**
- Open CORS (`*`) - works for local development
- No authentication - use in trusted networks only

**For Production:**
1. Implement user authentication
2. Restrict CORS to specific domains
3. Use HTTPS/WSS encryption
4. Add rate limiting
5. Regular database backups

## 📞 Support

**Check System Status:**
```
http://localhost:5000/api/health
```

**View Logs:**
- Server: Terminal output
- Browser: F12 → Console tab
- Database: MongoDB logs

**Common Issues:**
See [TROUBLESHOOTING.md](TROUBLESHOOTING.md)

## 📝 Version History

- **v2.0.0** (May 2026) - Database, scheduling, auto-start
- **v1.0.0** (Initial) - Basic locking, exams, results

## 📜 License

ISC

---

**Made with ❤️ for classroom management**  
**For detailed information, see [FEATURES_v2.md](FEATURES_v2.md)**
