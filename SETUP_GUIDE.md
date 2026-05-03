# 🎓 NetSupport School - Classroom Management System

## Project Overview

A **real-time, interactive classroom management system** built with Node.js, Express, Socket.IO, React, and Vite. This system allows teachers to manage student devices, send exams, and track results in real-time.

### Key Features

- ✅ **Real-time Student Management** - Automatically detect when students join/leave
- ✅ **Device Locking/Unlocking** - Teachers can lock all or selected student devices
- ✅ **Exam Distribution** - Create and send exams to multiple students simultaneously
- ✅ **Live Result Tracking** - Instant feedback when students submit answers
- ✅ **Multilingual Support** - Arabic and English interface
- ✅ **Responsive Design** - Works on desktop and tablets

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                   Backend Server (Node.js)                  │
│            Express + Socket.IO @ localhost:5000            │
└─────────────┬───────────────┬──────────────┬───────────────┘
              │               │              │
              ↓               ↓              ↓
        ┌─────────────┐ ┌──────────┐ ┌──────────────┐
        │ Student App │ │ Tutor    │ │ Designer App │
        │ :5173       │ │ :5174    │ │ :5175        │
        │ (Vite)      │ │ (Vite)   │ │ (Vite)       │
        └─────────────┘ └──────────┘ └──────────────┘
```

## 📋 Prerequisites

- **Node.js** v16+ (Download from https://nodejs.org)
- **npm** (comes with Node.js)
- A modern browser (Chrome, Firefox, Edge)

## 🚀 Quick Start

### 1. Install Server Dependencies

```bash
cd server
npm install
cd ..
```

### 2. Install Frontend Dependencies

```bash
cd student && npm install && cd ..
cd tutor && npm install && cd ..
cd designer && npm install && cd ..
```

### 3. Start the Backend Server

```bash
cd server
npm start
```

You should see: `🚀 NetSupport Brain running on port 5000`

### 4. Start Frontend Applications (in separate terminals)

#### Student App:
```bash
cd student
npm run dev
```
Runs on: `http://localhost:5173`

#### Tutor App:
```bash
cd tutor
npm run dev
```
Runs on: `http://localhost:5174`

#### Designer App (Optional):
```bash
cd designer
npm run dev
```
Runs on: `http://localhost:5175`

## 📖 How to Use

### For Students:
1. Open http://localhost:5173 in a browser
2. Enter your full name and click "دخول النظام"
3. You'll be added to the tutor's list automatically
4. Wait for the teacher to send an exam
5. Answer questions when the exam appears
6. Submit your answers

### For Teachers/Tutors:
1. Open http://localhost:5174 in a browser
2. Students will automatically appear in the "الطلاب المتصلون" list
3. **Lock/Unlock Devices:**
   - Select students using checkboxes
   - Click "قفل الأجهزة 🔒" to lock (students see lock screen)
   - Click "إلغاء القفل 🔓" to unlock
4. **Send Exams:**
   - Click "إنشاء اختبار ✏️"
   - Enter exam title and questions
   - Select students
   - Click "إرسال الاختبار"
5. **View Results:**
   - Results appear in real-time in the "تقارير الاختبارات" panel

### For Content Designers:
1. Open http://localhost:5175 in a browser
2. Enter exam title
3. Click "+ إضافة سؤال جديد" to add questions
4. For each question:
   - Enter the question text
   - Add 4 answer options
   - Select the correct answer
5. Click "💾 حفظ الاختبار" to download as JSON
6. Share the exam JSON file with tutors

## 🔧 File Structure

```
NetSupport_School_Project/
├── server/                          # Node.js Backend
│   ├── index.js                    # Main server file
│   ├── package.json
│   └── node_modules/
│
├── student/                        # Student React App
│   ├── src/
│   │   ├── App.jsx                # Student interface
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
│
├── tutor/                          # Teacher React App
│   ├── src/
│   │   ├── App.jsx                # Teacher control panel
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
│
├── designer/                       # Exam Designer React App
│   ├── src/
│   │   ├── App.jsx                # Exam creator
│   │   ├── main.jsx
│   │   └── index.css
│   ├── vite.config.js
│   └── package.json
│
└── README.md                       # This file
```

## 🔌 Real-Time Communication

The system uses **Socket.IO** for real-time bidirectional communication:

### Socket Events

**From Student → Server:**
- `student_login` - Student joins the system
- `submit_exam` - Student submits exam answers

**From Tutor → Server:**
- `lock_command` - Lock/unlock student devices
- `start_exam` - Send exam to students

**From Server → Clients:**
- `update_student_list` - Updated list of connected students
- `set_lock` - Lock/unlock command for students
- `launch_exam` - Exam data to take
- `new_result_tutor` - Student exam result

## 🐛 Troubleshooting

### Students can't connect?
- Make sure server is running on port 5000
- Check that there are no firewall blocks
- Try http://localhost:5173 in student app URL

### Exams not receiving?
- Verify students are selected in tutor app
- Check browser console for errors (F12)
- Ensure server Socket.IO events are firing

### Port already in use?
Server (5000): `lsof -i :5000` then `kill -9 <PID>`
Apps (5173+): Vite will auto-increment ports

## 📝 Development Notes

### Modifying the Server
Edit `server/index.js` and restart the server.

### Changing Styles
All styling is inline (CSS-in-JS). Modify the `styles` object in each React component.

### Adding Features
1. Modify Socket.IO events in `server/index.js`
2. Update event listeners in React apps
3. Test with multiple browser tabs

## 🎨 Customization

### Change Server Port
In `server/index.js`, change:
```javascript
const PORT = 5000; // Change this
```

### Change Frontend Ports
In `student/vite.config.js`:
```javascript
export default {
  server: { port: 5173 } // Change this
}
```

### Styling
Each component uses inline styles. Common colors:
- Primary Blue: `#3182ce`
- Success Green: `#38a169`
- Danger Red: `#e53e3e`
- Dark: `#1a365d`
- Light Gray: `#f0f2f5`

## 📦 Dependencies

### Server
- express: Web framework
- socket.io: Real-time communication
- cors: Cross-origin requests

### Frontend
- react: UI library
- socket.io-client: WebSocket client
- vite: Build tool

## 🔐 Security Notes

- ⚠️ Currently allows all origins (CORS: "*")
- ⚠️ No authentication/authorization
- ⚠️ Use only in trusted networks

**For production:**
1. Implement user authentication
2. Restrict CORS to specific domains
3. Add database for persistence
4. Use HTTPS/WSS

## 📞 Support

For issues or questions:
1. Check browser console (F12)
2. Check terminal for server errors
3. Verify all services are running
4. Restart the server

## ✨ Future Enhancements

- [ ] User authentication system
- [ ] Database integration (MongoDB/PostgreSQL)
- [ ] Persistent data storage
- [ ] Advanced analytics
- [ ] Mobile app versions
- [ ] File uploads for exams
- [ ] Exam scheduling
- [ ] Student performance analytics

---

**Last Updated:** May 3, 2026
**Version:** 1.0.0
