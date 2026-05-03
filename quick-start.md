# ⚡ Quick Start Guide

## One-Command Setup (Recommended)

### Windows:
```bash
START_PROJECT.bat
```

### macOS/Linux:
```bash
chmod +x START_PROJECT.sh
./START_PROJECT.sh
```

---

## Manual Setup (If above doesn't work)

### Terminal 1 - Backend Server:
```bash
cd server
npm install
npm start
```

### Terminal 2 - Student App:
```bash
cd student
npm install
npm run dev
```

### Terminal 3 - Tutor App:
```bash
cd tutor
npm install
npm run dev
```

### Terminal 4 - Designer App (Optional):
```bash
cd designer
npm install
npm run dev
```

---

## URLs

| App | URL |
|-----|-----|
| 🚀 Server | http://localhost:5000 |
| 👨‍🎓 Student | http://localhost:5173 |
| 👨‍🏫 Tutor | http://localhost:5174 |
| 📝 Designer | http://localhost:5175 |

---

## Testing Workflow

1. **Open 3 Browser Tabs:**
   - Tab 1: Tutor app (http://localhost:5174)
   - Tab 2: Student app (http://localhost:5173)
   - Tab 3: Student app again (http://localhost:5173) - for another student

2. **In Student tabs:**
   - Enter names and log in
   - You'll see "متصل بنظام الفصل الذكي"

3. **In Tutor tab:**
   - You'll see both students in the list
   - Check boxes to select them

4. **Test Features:**
   - Click "قفل الأجهزة 🔒" - students will see lock screen
   - Click "إلغاء القفل 🔓" - students can interact again
   - Click "إنشاء اختبار ✏️" - create an exam and send it
   - Students will receive the exam and can answer
   - Results show instantly in tutor app

---

## Troubleshooting

| Issue | Solution |
|-------|----------|
| "Connection refused" | Make sure server is running (Terminal 1) |
| "Port already in use" | Close other apps using ports 5000-5175 |
| Blank screen | Wait a few seconds and refresh (F5) |
| No students appear | Students must enter name and click login |
| Exam not sending | Select students with checkbox first |

---

## Stop All Services

- **Windows:** Close all terminal windows
- **macOS/Linux:** Press `Ctrl+C` in the main terminal

---

## Next Steps

- Read [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed information
- Customize styles in React components
- Add your own features in Socket.IO events
