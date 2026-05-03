const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const mongoose = require('mongoose');
require('dotenv').config();

const connectDB = require('./config/database');
const Exam = require('./models/Exam');
const Student = require('./models/Student');
const TestSession = require('./models/TestSession');
const Result = require('./models/Result');

const app = express();
app.use(cors());
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, { 
    cors: { origin: "*" }
});

// Global state
let students = []; 
let activeTests = {}; // testId -> session data
let testSessions = {}; // testId -> session data
let studentAnswers = {}; // socketId -> { testId, answers }

// Connect to MongoDB
let dbConnected = false;

(async () => {
    try {
        dbConnected = await connectDB();
        console.log("📊 DB Status:", dbConnected ? "Connected" : "Offline");
        
        // Load existing data from database
        if (dbConnected) {
            try {
                // Load students from database and normalize status after restart
                const dbStudents = await Student.find();
                students = dbStudents.map(s => ({
                    ...s.toObject(),
                    status: 'Offline'
                }));
                await Student.updateMany(
                    { status: { $in: ['Online', 'Testing'] } },
                    { status: 'Offline' }
                );
                console.log(`📊 Loaded ${students.length} students from database (marked offline)`);
                
                // Create default student accounts if they don't exist
                const defaultStudents = [
                    { studentId: 'student1', password: 'pass1', name: 'أحمد محمد' },
                    { studentId: 'student2', password: 'pass2', name: 'فاطمة علي' },
                    { studentId: 'student3', password: 'pass3', name: 'محمد حسن' },
                    { studentId: 'student4', password: 'pass4', name: 'سارة أحمد' }
                ];
                
                for (const studentData of defaultStudents) {
                    const existing = await Student.findOne({ studentId: studentData.studentId });
                    if (!existing) {
                        await Student.create(studentData);
                        console.log(`👤 Created default student: ${studentData.name} (${studentData.studentId})`);
                    }
                }
                
                // Load active test sessions
                const activeSessions = await TestSession.find({ status: 'Active' });
                activeSessions.forEach(session => {
                    activeTests[session.testId] = session.toObject();
                });
                console.log(`📊 Loaded ${Object.keys(activeTests).length} active test sessions from database`);
                
                // Load all test sessions
                const allSessions = await TestSession.find();
                allSessions.forEach(session => {
                    testSessions[session.testId] = session.toObject();
                });
                console.log(`📊 Loaded ${Object.keys(testSessions).length} total test sessions from database`);
                
            } catch (err) {
                console.log('DB Load (non-critical):', err.message);
            }
        }
    } catch (err) {
        dbConnected = false;
        console.error("DB connection failed:", err);
    }
})();
// ==================== SOCKET.IO EVENTS ====================

io.on('connection', (socket) => {
    socket.onAny((event, data) => {
        console.log("🔥 EVENT RECEIVED:", event, data);
    });
    console.log(`🔗 Client connected: ${socket.id}`);

    // Send current state immediately to new client
    socket.emit('update_student_list', students);
    socket.emit('active_test_sessions', Object.values(activeTests));

    // ===== STUDENT LOGIN =====
    socket.on('student_login', async (data) => {
        try {
            // Check if student already exists (by studentId)
            let existingStudent = students.find(s => s.studentId === data.studentId);
            
            if (existingStudent) {
                // Update existing student's socket ID and status
                existingStudent.socketId = socket.id;
                existingStudent.status = 'Online';
                existingStudent.lastSeen = new Date();
                
                // Update in DB
                if (dbConnected) {
                    try {
                        await Student.updateOne(
                            { studentId: data.studentId },
                            { 
                                socketId: socket.id,
                                status: 'Online',
                                lastSeen: new Date()
                            }
                        );
                    } catch (err) {
                        console.log('DB Update (non-critical):', err.message);
                    }
                }
            } else {
                // Create new student (this shouldn't happen with DB accounts, but just in case)
                const student = {
                    studentId: data.studentId,
                    name: data.name,
                    socketId: socket.id,
                    status: 'Online',
                    locked: false,
                    joinedAt: new Date(),
                    lastSeen: new Date()
                };
                
                students.push(student);
                
                // Save to DB
                if (dbConnected) {
                    try {
                        const savedStudent = await Student.create(student);
                        student._id = savedStudent._id;
                    } catch (err) {
                        console.log('DB Save (non-critical):', err.message);
                    }
                }
            }
            
            // Check if student is part of any active test and send exam if needed
            for (const [testId, testSession] of Object.entries(activeTests)) {
                if (testSession.studentIds && testSession.studentIds.includes(socket.id)) {
                    try {
                        const exam = await Exam.findById(testSession.examId);
                        if (exam) {
                            socket.emit('launch_exam', {
                                exam: exam.toObject(),
                                testId,
                                duration: testSession.duration,
                                startTime: testSession.startTime,
                                endTime: testSession.endTime
                            });
                            
                            // Update student status
                            const student = students.find(s => s.socketId === socket.id);
                            if (student) student.status = 'Testing';
                            
                            console.log(`📤 Resent exam to reconnected student [${data.name}] for test ${testId}`);
                            break; // Only send one exam
                        }
                    } catch (err) {
                        console.log('Error resending exam:', err.message);
                    }
                }
            }
            
            io.emit('update_student_list', students);
            console.log(`✅ Student [${data.name}] logged in`);
        } catch (err) {
            console.error('Login error:', err);
        }
    });

    // ===== LOCK/UNLOCK DEVICES =====
    socket.on('lock_command', ({ targetIds, lock }) => {
        targetIds.forEach(id => {
            const s = students.find(st => st.socketId === id);
            if(s) s.locked = lock;
            io.to(id).emit('set_lock', { lock });
        });
        io.emit('update_student_list', students);
        console.log(`🔒 ${lock ? 'Locked' : 'Unlocked'} ${targetIds.length} student(s)`);
    });

    // ===== TEST SESSION MANAGEMENT =====
    
    // Create and schedule exam
    socket.on('create_test_session', async (data) => {
        try {
            const testId = `TEST_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
            
            // Validate examId - it should be a valid ObjectId
            if (!data.examId || !mongoose.Types.ObjectId.isValid(data.examId)) {
                socket.emit('test_session_created', {
                    success: false,
                    error: 'Invalid exam ID'
                });
                return;
            }
            
            // Verify exam exists
            const exam = await Exam.findById(data.examId);
            if (!exam) {
                socket.emit('test_session_created', {
                    success: false,
                    error: 'Exam not found'
                });
                return;
            }
            
            const testSession = {
                testId,
                examId: data.examId,
                examTitle: exam.title,
                studentIds: data.studentIds,
                scheduledFor: data.scheduledFor || new Date(),
                duration: data.duration || 60,
                status: 'Scheduled',
                createdAt: new Date()
            };
            
            // Save to DB
            if (dbConnected) {
                await TestSession.create(testSession);
            }
            
            testSessions[testId] = testSession;
            
            socket.emit('test_session_created', {
                success: true,
                testId,
                message: `Test session ${testId} created successfully`
            });
            
            console.log(`📝 Test session created: ${testId}`);
        } catch (err) {
            console.error('Test creation error:', err);
            socket.emit('test_session_created', {
                success: false,
                error: err.message
            });
        }
    });

    // Start test
    socket.on('start_test', async (data) => {
        try {
            const { testId } = data;
            const testSession =
  testSessions[testId] ||
  activeTests[testId] ||
  await TestSession.findOne({ testId });
            if (!testSession) {
                socket.emit('test_started', { success: false, error: 'Test session not found' });
                return;
            }
            
            // Fetch exam from database
            const exam = await Exam.findById(testSession.examId);
            if (!exam) {
                socket.emit('test_started', { success: false, error: 'Exam not found in database' });
                return;
            }
            
            testSession.status = 'Active';
            testSession.startTime = new Date();
            
            // Calculate end time
            const endTime = new Date();
            endTime.setMinutes(endTime.getMinutes() + testSession.duration);
            testSession.endTime = endTime;
            
            activeTests[testId] = {
                ...testSession,
                studentProgress: {}
            };
            
            // Update DB
            if (dbConnected) {
                await TestSession.updateOne(
                    { testId },
                    { 
                        status: 'Active',
                        startTime: testSession.startTime,
                        endTime: endTime
                    }
                );
            }
            
            // Send exam to all students in this test
            if (!testSession.studentIds) {
                console.log("❌ Missing students");
                return;
            }
            testSession.studentIds.forEach(socketId => {
                io.to(socketId).emit('launch_exam', {
                    exam: exam.toObject(),
                    testId,
                    duration: testSession.duration,
                    startTime: testSession.startTime,
                    endTime: endTime
                });
                
                // Update student status
                const student = students.find(s => s.socketId === socketId);
                if (student) student.status = 'Testing';
            });
            
            io.emit('test_started', { 
                success: true, 
                testId,
                studentCount: testSession.studentIds.length
            });
            
            io.emit('update_student_list', students);
            console.log(`🚀 Test ${testId} started for ${testSession.studentIds.length} students`);
            
        } catch (err) {
            console.error('Test start error:', err);
            socket.emit('test_started', { success: false, error: err.message });
        }
    });

    // Stop test
    socket.on('stop_test', async (data) => {
        try {
            const { testId } = data;
            const testSession = activeTests[testId] || testSessions[testId];            
            if (!testSession) {
                socket.emit('test_stopped', { success: false, error: 'Test not found' });
                return;
            }
            
            testSession.status = 'Completed';
            
            // Notify all students
            testSession.studentIds.forEach(socketId => {
                io.to(socketId).emit('test_ended', { testId, message: 'Test ended by tutor' });
                const student = students.find(s => s.socketId === socketId);
                if (student) student.status = 'Online';
            });
            
            // Update DB
            if (dbConnected) {
                await TestSession.updateOne(
                    { testId },
                    { 
                        status: 'Completed',
                        endTime: new Date()
                    }
                );
            }
            
            io.emit('update_student_list', students);
            io.emit('test_stopped', { success: true, testId });
            
            console.log(`⛔ Test ${testId} stopped`);
            
        } catch (err) {
            console.error('Test stop error:', err);
            socket.emit('test_stopped', { success: false, error: err.message });
        }
    });

    // ===== EXAM SUBMISSION =====
    socket.on('submit_exam', async (data) => {
        try {
            const {
                studentName,
                examTitle,
                answers,
                testId,
                timeSpent
            } = data;
            
            // Get exam from database using test session
            let exam = null;
            if (testId) {
                const testSession = activeTests[testId] || testSessions[testId] || await TestSession.findOne({ testId });
                if (testSession && testSession.examId) {
                    exam = await Exam.findById(testSession.examId);
                }
            }
            
            // Fallback to client-provided exam data if not found in DB
            if (!exam && data.exam) {
                exam = data.exam;
            }
            
            if (!exam) {
                socket.emit('exam_submitted', { success: false, error: 'Exam data not found' });
                return;
            }
            
            let score = 0;
            let totalPoints = 0;
            let questionsAnswered = 0;
            const details = [];
            
            // Calculate score
            if (exam.questions) {
                exam.questions.forEach((question, idx) => {
                    const points = question.points || 1;
                    totalPoints += points;
                    
                    const studentAnswer = answers[idx];
                    if (studentAnswer !== undefined && studentAnswer !== null && studentAnswer !== '') {
                        questionsAnswered++;
                        
                        if (studentAnswer === question.correct) {
                            score += points;
                        }
                    }
                    
                    details.push({
                        questionIndex: idx,
                        question: question.text,
                        studentAnswer: studentAnswer !== undefined ? exam.questions[idx].options[studentAnswer] : 'لم يتم الإجابة',
                        correctAnswer: exam.questions[idx].options[question.correct],
                        isCorrect: studentAnswer === question.correct,
                        points: studentAnswer === question.correct ? points : 0
                    });
                });
            }
            
            const percentage = totalPoints > 0 ? Math.round((score / totalPoints) * 100) : 0;
            
            const result = {
                testSessionId: testId || 'STANDALONE',
                examId: exam._id || exam.id,
                examTitle: exam.title || examTitle,
                studentName,
                studentSocketId: socket.id,
                answers,
                score,
                totalPoints,
                percentage,
                questionsAnswered,
                totalQuestions: exam.questions ? exam.questions.length : 0,
                submittedAt: new Date(),
                timeSpent: timeSpent || 0,
                details
            };
            
            // Save to DB
            if (dbConnected) {
                try {
                    await Result.create(result);
                } catch (err) {
                    console.log('DB Save Result (non-critical):', err.message);
                }
            }
            
            // Update student status
            const student = students.find(s => s.socketId === socket.id);
            if (student) student.status = 'Online';
            
            io.emit('new_result_tutor', result);
            io.emit('update_student_list', students);
            
            socket.emit('exam_submitted', { 
                success: true, 
                score, 
                percentage,
                totalPoints,
                questionsAnswered
            });
            
            console.log(`✅ Exam submitted by ${studentName}: ${percentage}%`);
            
        } catch (err) {
            console.error('Exam submission error:', err);
            socket.emit('exam_submitted', { success: false, error: err.message });
        }
    });

    // ===== DELETE STUDENT =====
    socket.on('delete_student', async (data) => {
        const { studentId, studentName } = data;
        const index = students.findIndex(s => s.socketId === studentId || s.name === studentName);
        if (index !== -1) {
            const [removed] = students.splice(index, 1);
            if (dbConnected) {
                try {
                    const filter = removed._id ? { _id: removed._id } : { name: removed.name, socketId: removed.socketId };
                    await Student.deleteOne(filter);
                } catch (err) {
                    console.log('DB Delete Student (non-critical):', err.message);
                }
            }
            io.emit('update_student_list', students);
            socket.emit('student_deleted', { success: true, studentId, studentName });
            console.log(`🗑️ Student deleted: ${removed.name}`);
        } else {
            socket.emit('student_deleted', { success: false, error: 'Student not found' });
        }
    });

    // ===== STUDENT PROGRESS TRACKING =====
    socket.on('update_test_progress', (data) => {
        const { testId, currentQuestion, answered } = data;
        
        if (activeTests[testId]) {
            if (!activeTests[testId].studentProgress) {
                activeTests[testId].studentProgress = {};
            }
            activeTests[testId].studentProgress[socket.id] = {
                currentQuestion,
                answered,
                lastUpdate: new Date()
            };
        }
        
        io.emit('test_progress_update', {
            testId,
            studentId: socket.id,
            progress: activeTests[testId]?.studentProgress || {}
        });
    });

    // ===== DISCONNECT =====
    socket.on('disconnect', async () => {
        const student = students.find(s => s.socketId === socket.id);
        
        if (student) {
            student.status = 'Offline';
            student.lastSeen = new Date();
            
            // Update DB
            if (dbConnected) {
                try {
                    await Student.updateOne(
                        { socketId: socket.id },
                        { 
                            status: 'Offline',
                            lastSeen: new Date()
                        }
                    );
                } catch (err) {
                    console.log('DB Update (non-critical):', err.message);
                }
            }
            
            io.emit('update_student_list', students);
            console.log(`❌ Student [${student.name}] disconnected`);
        }
    });
});

// ==================== REST API ENDPOINTS ====================

// Get all exams
app.get('/api/exams', async (req, res) => {
    try {
        if (dbConnected) {
            const exams = await Exam.find();
            res.json(exams);
        } else {
            res.json([]);
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all students
app.get('/api/students', async (req, res) => {
    try {
        if (dbConnected) {
            const studentList = await Student.find().sort({ lastSeen: -1 });
            res.json(studentList);
        } else {
            res.json(students);
        }
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Student login
app.post('/api/login', async (req, res) => {
    try {
        const { studentId, password } = req.body;
        
        if (!dbConnected) {
            return res.status(503).json({ error: 'Database not available' });
        }
        
        const student = await Student.findOne({ studentId, password });
        if (!student) {
            return res.status(401).json({ error: 'Invalid student ID or password' });
        }
        
        res.json({ success: true, student: { id: student._id, studentId: student.studentId, name: student.name } });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Create exam
app.post('/api/exams', async (req, res) => {
    try {
        if (!dbConnected) {
            return res.status(503).json({ error: 'Database not available' });
        }
        
        const examData = req.body;
        const totalPoints = examData.questions.reduce((sum, q) => sum + (q.points || 1), 0);
        
        const exam = await Exam.create({
            ...examData,
            totalPoints
        });
        
        io.emit('exam_created', exam);
        res.json({ success: true, exam });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get test results report
app.get('/api/reports/:testId', async (req, res) => {
    try {
        const { testId } = req.params;
        
        if (!dbConnected) {
            return res.json([]);
        }
        
        const results = await Result.find({ testSessionId: testId });
        
        const report = {
            testId,
            testSession: testSessions[testId] || {},
            totalStudents: results.length,
            results: results.map(r => ({
                studentName: r.studentName,
                score: r.score,
                totalPoints: r.totalPoints,
                percentage: r.percentage,
                questionsAnswered: r.questionsAnswered,
                totalQuestions: r.totalQuestions,
                timeSpent: r.timeSpent,
                submittedAt: r.submittedAt
            })),
            statistics: {
                averageScore: results.length > 0 ? (results.reduce((sum, r) => sum + r.percentage, 0) / results.length).toFixed(2) : 0,
                highestScore: results.length > 0 ? Math.max(...results.map(r => r.percentage)) : 0,
                lowestScore: results.length > 0 ? Math.min(...results.map(r => r.percentage)) : 0,
                passCount: results.filter(r => r.percentage >= 50).length
            }
        };
        
        res.json(report);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all results
app.get('/api/results', async (req, res) => {
    try {
        if (!dbConnected) {
            return res.json([]);
        }
        
        const results = await Result.find().sort({ submittedAt: -1 });
        res.json(results);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get test sessions
app.get('/api/test-sessions', async (req, res) => {
    try {
        if (!dbConnected) {
            return res.json({});
        }
        
        const sessions = await TestSession.find();
        res.json(sessions);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Health check
app.get('/api/health', (req, res) => {
    res.json({
        status: 'running',
        dbConnected,
        students: students.length,
        activeTests: Object.keys(activeTests).length,
        timestamp: new Date()
    });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`\n${'='.repeat(50)}`);
    console.log(`🚀 NetSupport Brain running on port ${PORT}`);
    setTimeout(() => {
        console.log(`📊 Database: ${dbConnected ? '✅ Connected' : '⚠️ Offline Mode'}`);
    }, 1500);
    console.log(`${'='.repeat(50)}\n`);
});
