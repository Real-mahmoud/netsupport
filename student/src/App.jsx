import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Swal from 'sweetalert2';

const socket = io('http://localhost:5000');

// Add global styles
const globalStyles = `
  @keyframes slideUp {
    from {
      opacity: 0;
      transform: translateY(30px);
    }
    to {
      opacity: 1;
      transform: translateY(0);
    }
  }
  
  * {
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
  }
`;

if (!document.querySelector('style[data-app-styles]')) {
  const style = document.createElement('style');
  style.setAttribute('data-app-styles', 'true');
  style.textContent = globalStyles;
  document.head.appendChild(style);
}

function StudentApp() {
  const [studentId, setStudentId] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [locked, setLocked] = useState(false);
  const [currentExam, setCurrentExam] = useState(null);
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [testId, setTestId] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [hasResumedSession, setHasResumedSession] = useState(false);

  // Login function
  const handleLogin = async () => {
    if (!studentId.trim() || !password.trim()) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'يرجى إدخال رقم الطالب وكلمة المرور', confirmButtonColor: '#667eea' });
      return;
    }

    try {
      const response = await fetch('http://localhost:5000/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ studentId, password })
      });

      const data = await response.json();

      if (data.success) {
        setName(data.student.name);
        setIsLoggedIn(true);
        localStorage.setItem('student_login', JSON.stringify({ studentId, name: data.student.name }));
        socket.emit('student_login', { studentId, name: data.student.name });
        Swal.fire({ icon: 'success', title: 'تم تسجيل الدخول', text: `مرحباً ${data.student.name}`, confirmButtonColor: '#48bb78' });
      } else {
        Swal.fire({ icon: 'error', title: 'خطأ', text: data.error, confirmButtonColor: '#f56565' });
      }
    } catch (error) {
      Swal.fire({ icon: 'error', title: 'خطأ', text: 'خطأ في الاتصال بالخادم', confirmButtonColor: '#f56565' });
    }
  };

  // Logout function
  const handleLogout = () => {
    // Save exam state if currently in exam
    if (currentExam && timeRemaining !== null && startTime && !isNaN(startTime.getTime()) && currentExam.duration) {
      const endTime = new Date(startTime.getTime() + (currentExam.duration * 60000));
      if (!isNaN(endTime.getTime())) {
        localStorage.setItem('exam_state', JSON.stringify({
          exam: currentExam,
          answers,
          testId,
          currentQuestion,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          timeRemaining
        }));
      }
    }
    
    setIsLoggedIn(false);
    setStudentId('');
    setPassword('');
    setName('');
    localStorage.removeItem('student_login');
    socket.emit('student_logout', { name });
    
    Swal.fire({
      icon: 'info',
      title: 'تم تسجيل الخروج',
      text: 'تم تسجيل خروجك بنجاح',
      confirmButtonColor: '#3182ce'
    });
  };

  // Load login and exam state from localStorage on mount
  useEffect(() => {
    const savedLogin = localStorage.getItem('student_login');
    if (savedLogin) {
      try {
        const loginData = JSON.parse(savedLogin);
        setStudentId(loginData.studentId);
        setName(loginData.name);
        setIsLoggedIn(true);
        socket.emit('student_login', { studentId: loginData.studentId, name: loginData.name });
      } catch (err) {
        console.log('Failed to restore login state:', err);
        localStorage.removeItem('student_login');
      }
    }

    const savedExam = localStorage.getItem('exam_state');
    if (savedExam) {
      try {
        const state = JSON.parse(savedExam);
        
        // Validate dates
        const startTimeDate = new Date(state.startTime);
        const endTimeDate = new Date(state.endTime);
        
        if (isNaN(startTimeDate.getTime()) || isNaN(endTimeDate.getTime())) {
          // Invalid dates, clear localStorage
          localStorage.removeItem('exam_state');
          return;
        }
        
        // Check if exam is still valid (not expired)
        const now = new Date().getTime();
        const endTime = endTimeDate.getTime();
        if (now < endTime) {
          // Exam is still valid, restore state
          setCurrentExam(state.exam);
          setAnswers(state.answers || {});
          setTestId(state.testId);
          setCurrentQuestion(state.currentQuestion || 0);
          setStartTime(startTimeDate);
          
          const remainingSeconds = Math.floor((endTime - now) / 1000);
          setTimeRemaining(remainingSeconds);
          setHasResumedSession(true);
        } else {
          // Exam expired, clear it
          localStorage.removeItem('exam_state');
        }
      } catch (err) {
        console.log('Failed to restore exam state:', err);
        localStorage.removeItem('exam_state');
      }
    }
  }, []);

  useEffect(() => {
    socket.on('set_lock', (data) => setLocked(data.lock));
    socket.on('connect', () => {
      console.log("CONNECTED:", socket.id);
    });
    socket.on('launch_exam', (exam) => {
      setCurrentExam(exam.exam);
      setTestId(exam.testId);
      setAnswers({});
      setSubmitted(false);
      setCurrentQuestion(0);
      setStartTime(new Date());
      setHasResumedSession(false);
      
      // Calculate time remaining
      const endTime = new Date(exam.endTime);
      const now = new Date();
      const remaining = Math.max(0, Math.floor((endTime - now) / 1000));
      setTimeRemaining(remaining);
    });
    socket.on('test_ended', (data) => {
      setCurrentExam(null);
      localStorage.removeItem('exam_state');
      Swal.fire({
        icon: 'info',
        title: 'انتهى الاختبار',
        text: data.message,
        confirmButtonColor: '#3182ce'
      });
    });

    return () => socket.off();
  }, []);

  // Countdown timer
  useEffect(() => {
    if (!currentExam || submitted) return;

    // Save exam state to localStorage before each second
    if (timeRemaining !== null && startTime && !isNaN(startTime.getTime()) && currentExam.duration) {
      const endTime = new Date(startTime.getTime() + (currentExam.duration * 60000));
      if (!isNaN(endTime.getTime())) {
        localStorage.setItem('exam_state', JSON.stringify({
          exam: currentExam,
          answers,
          testId,
          currentQuestion,
          startTime: startTime.toISOString(),
          endTime: endTime.toISOString(),
          timeRemaining
        }));
      }
    }

    const timer = setInterval(() => {
      setTimeRemaining(prev => {
        if (prev <= 1 && !submitted) {
          handleSubmitExam();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentExam, submitted, answers, currentQuestion, timeRemaining]);

  // Check for active tests after login
  useEffect(() => {
    if (isLoggedIn) {
      const checkActiveTests = async () => {
        try {
          const response = await fetch('http://localhost:5000/api/test-sessions');
          if (response.ok) {
            const sessions = await response.json();
            const activeSession = sessions.find(s => s.status === 'Active');
            if (activeSession && activeSession.studentIds && activeSession.studentIds.includes(socket.id)) {
              // Student is part of an active test, wait for exam to be launched
              console.log('Student is part of active test, waiting for exam...');
            }
          }
        } catch (error) {
          console.error('Failed to check active tests:', error);
        }
      };
      
      checkActiveTests();
    }
  }, [isLoggedIn, socket.id]);

  const updateProgress = () => {
    if (testId && currentExam) {
      const answered = Object.keys(answers).length;
      socket.emit('update_test_progress', {
        testId,
        currentQuestion,
        answered
      });
    }
  };

  const handleSubmitExam = () => {
    // Validate that all questions are answered
    const totalQuestions = currentExam?.questions?.length || 0;
    const answeredQuestions = Object.keys(answers).length;

    if (answeredQuestions < totalQuestions) {
      Swal.fire({
        icon: 'warning',
        title: 'أسئلة غير مجابة',
        text: `يجب الإجابة على جميع الأسئلة (${answeredQuestions}/${totalQuestions})`,
        confirmButtonColor: '#ed8936'
      });
      return;
    }

    // Confirm submission
    Swal.fire({
      icon: 'question',
      title: 'تأكيد التسليم',
      text: 'هل أنت متأكد من تسليم الإجابات؟',
      showCancelButton: true,
      confirmButtonColor: '#38a169',
      cancelButtonColor: '#e53e3e',
      confirmButtonText: 'نعم، تسليم',
      cancelButtonText: 'إلغاء'
    }).then((result) => {
      if (result.isConfirmed) {
        const timeSpent = startTime ? Math.floor((new Date() - startTime) / 1000) : 0;
        
        socket.emit('submit_exam', {
          studentName: name,
          examTitle: currentExam.title,
          answers,
          testId,
          timeSpent
        });
        
        localStorage.removeItem('exam_state');
        setSubmitted(true);
      }
    });
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const styles = {
    wrapper: { 
      minHeight: '100vh', 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center', 
      backgroundColor: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
      backgroundImage: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      dir: 'rtl', 
      fontFamily: 'Arial, sans-serif',
      padding: '20px'
    },
    loginCard: { 
      backgroundColor: 'white', 
      padding: 'max(30px, 5vw)', 
      borderRadius: '20px', 
      boxShadow: '0 20px 60px rgba(0,0,0,0.2)', 
      textAlign: 'center', 
      width: '100%',
      maxWidth: '400px',
      animation: 'slideUp 0.5s ease-out'
    },
    input: { 
      width: '100%', 
      padding: '14px', 
      margin: '12px 0', 
      borderRadius: '10px', 
      border: '2px solid #e2e8f0', 
      boxSizing: 'border-box',
      fontSize: '1rem',
      transition: 'border-color 0.3s',
      '&:focus': { borderColor: '#667eea' }
    },
    button: { 
      width: '100%', 
      padding: '14px', 
      backgroundColor: '#667eea', 
      color: 'white', 
      border: 'none', 
      borderRadius: '10px', 
      cursor: 'pointer', 
      fontWeight: 'bold', 
      marginTop: '10px',
      fontSize: '1rem',
      transition: 'all 0.3s',
      '&:hover': { transform: 'translateY(-2px)', boxShadow: '0 10px 25px rgba(102, 126, 234, 0.4)' }
    },
    lockScreen: { 
      position: 'fixed', 
      inset: 0, 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white', 
      display: 'flex', 
      flexDirection: 'column', 
      alignItems: 'center', 
      justifyContent: 'center', 
      zIndex: 9999,
      backdropFilter: 'blur(10px)'
    },
    examContainer: { 
      maxWidth: '900px', 
      width: '100%', 
      backgroundColor: 'white', 
      padding: 'max(20px, 3vw)', 
      borderRadius: '20px', 
      boxShadow: '0 20px 60px rgba(0,0,0,0.2)',
      margin: '20px auto'
    },
    examHeader: { 
      display: 'grid',
      gridTemplateColumns: '1fr',
      gap: '15px',
      alignItems: 'center',
      marginBottom: '30px', 
      paddingBottom: '20px', 
      borderBottom: '3px solid #667eea'
    },
    examTitle: { 
      textAlign: 'center', 
      color: '#2d3748', 
      margin: 0, 
      fontSize: 'clamp(1.3rem, 4vw, 1.8rem)',
      fontWeight: 'bold'
    },
    timer: (time) => {
      let color = '#38a169';
      if (time < 300) color = '#ed8936';
      if (time < 60) color = '#e53e3e';
      return { 
        fontSize: 'clamp(1.2rem, 3vw, 1.8rem)', 
        fontWeight: 'bold', 
        color,
        transition: 'color 0.3s'
      };
    },
    progressBar: { 
      width: '100%', 
      height: '10px', 
      backgroundColor: '#e2e8f0', 
      borderRadius: '10px', 
      marginBottom: '25px', 
      overflow: 'hidden',
      boxShadow: 'inset 0 2px 4px rgba(0,0,0,0.1)'
    },
    progress: (percent) => ({ 
      height: '100%', 
      width: `${percent}%`, 
      backgroundColor: '#667eea', 
      transition: 'width 0.3s',
      borderRadius: '10px'
    }),
    question: { 
      marginBottom: '25px', 
      padding: '25px', 
      backgroundColor: '#f8f9ff', 
      borderRadius: '15px', 
      borderRight: '5px solid #667eea',
      boxShadow: '0 4px 12px rgba(0,0,0,0.05)'
    },
    questionText: { 
      fontWeight: 'bold', 
      marginBottom: '18px', 
      color: '#2d3748', 
      fontSize: 'clamp(1rem, 2vw, 1.2rem)',
      lineHeight: '1.6'
    },
    questionNumber: { 
      fontSize: '0.9rem', 
      color: '#a0aec0', 
      marginBottom: '10px',
      fontWeight: '600'
    },
    option: { 
      margin: '12px 0', 
      padding: '16px', 
      cursor: 'pointer', 
      borderRadius: '10px', 
      border: '2px solid #e2e8f0', 
      transition: 'all 0.3s',
      backgroundColor: '#fff',
      '&:hover': { borderColor: '#667eea', backgroundColor: '#f8f9ff' }
    },
    selectedOption: { 
      backgroundColor: '#e0e7ff', 
      borderColor: '#667eea', 
      fontWeight: 'bold',
      boxShadow: '0 4px 12px rgba(102, 126, 234, 0.2)'
    },
    submittedContainer: { 
      maxWidth: '700px', 
      width: '100%', 
      backgroundColor: 'white', 
      padding: 'max(40px, 5vw)', 
      borderRadius: '20px', 
      textAlign: 'center',
      boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
    },
    successBox: { 
      background: 'linear-gradient(135deg, #38a169 0%, #2f855a 100%)',
      color: 'white',
      padding: '30px', 
      borderRadius: '15px', 
      marginBottom: '30px',
      boxShadow: '0 10px 25px rgba(56, 161, 105, 0.3)'
    },
    controls: { 
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
      gap: '12px', 
      marginTop: '25px'
    }
  };

  if (locked) return (
    <div style={styles.lockScreen}>
      <h1 style={{ fontSize: '3rem', margin: 0 }}>🔒</h1>
      <h2 style={{ marginTop: '20px' }}>تم قفل الجهاز</h2>
      <p style={{ color: '#cbd5e0' }}>يرجى الانتباه للشرح في مقدمة الفصل</p>
    </div>
  );

  if (currentExam && !submitted) {
    const progress = ((currentQuestion + 1) / currentExam.questions.length) * 100;
    return (
      <div style={styles.wrapper}>
        <div style={styles.examContainer}>
          <div style={styles.examHeader}>
            <div style={{ flex: 1, textAlign: 'left' }}>
              <div style={{ fontSize: '0.9rem', color: '#718096', marginBottom: '5px' }}>الوقت المتبقي</div>
              <div style={styles.timer(timeRemaining)}>
                {timeRemaining !== null ? formatTime(timeRemaining) : '...:...'}
              </div>
            </div>
            <h2 style={styles.examTitle}>📝 {currentExam.title}</h2>
            <div style={{ flex: 1, textAlign: 'center' }}>
              <div style={{ fontSize: '0.9rem', color: '#718096', marginBottom: '5px' }}>السؤال</div>
              <div style={{ fontSize: '1.5rem', fontWeight: 'bold', color: '#3182ce' }}>
                {currentQuestion + 1}/{currentExam.questions.length}
              </div>
            </div>
          </div>

          <div style={styles.progressBar}>
            <div style={styles.progress(progress)}></div>
          </div>

          {currentExam.questions && currentExam.questions[currentQuestion] && (
            <div style={styles.question}>
              <div style={styles.questionNumber}>سؤال {currentQuestion + 1} من {currentExam.questions.length}</div>
              <p style={styles.questionText}>{currentExam.questions[currentQuestion].text}</p>
              
              {currentExam.questions[currentQuestion].options.map((opt, optIdx) => (
                <div 
                  key={optIdx}
                  style={{
                    ...styles.option,
                    ...(answers[currentQuestion] === optIdx ? styles.selectedOption : {}),
                    hover: { borderColor: '#3182ce', backgroundColor: '#f0f2f5' }
                  }}
                  onClick={() => {
                    setAnswers({ ...answers, [currentQuestion]: optIdx });
                    updateProgress();
                  }}
                >
                  <strong>{['أ', 'ب', 'ج', 'د'][optIdx]}</strong>: {opt}
                </div>
              ))}
            </div>
          )}

          <div style={styles.controls}>
            <button 
              style={{ ...styles.button, flex: 1, backgroundColor: '#a0aec0', opacity: currentQuestion === 0 ? 0.5 : 1 }}
              onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
              disabled={currentQuestion === 0}
            >
              ← السؤال السابق
            </button>
            
            <button 
              style={{ ...styles.button, flex: 1, backgroundColor: '#a0aec0', opacity: currentQuestion === currentExam.questions.length - 1 ? 0.5 : 1 }}
              onClick={() => setCurrentQuestion(Math.min(currentExam.questions.length - 1, currentQuestion + 1))}
              disabled={currentQuestion === currentExam.questions.length - 1}
            >
              السؤال التالي →
            </button>

            <button 
              style={{ ...styles.button, flex: 1, backgroundColor: '#38a169' }}
              onClick={handleSubmitExam}
            >
              ✓ إرسال الإجابات
            </button>
          </div>

          <div style={{ marginTop: '15px', padding: '12px', backgroundColor: '#edf2f7', borderRadius: '6px', textAlign: 'center', fontSize: '0.9rem', color: '#718096' }}>
            تم الإجابة على: {Object.keys(answers).length} / {currentExam.questions.length} سؤال
          </div>
        </div>
      </div>
    );
  }

  if (submitted && currentExam) return (
    <div style={styles.wrapper}>
      <div style={styles.submittedContainer}>
        <div style={styles.successBox}>
          <h2 style={{ margin: 0, fontSize: 'clamp(2rem, 5vw, 3rem)' }}>✅</h2>
          <p style={{ margin: '15px 0 0 0', fontSize: 'clamp(1.2rem, 3vw, 1.5rem)', fontWeight: 'bold' }}>تم تسليم الإجابات بنجاح!</p>
        </div>
        
        <div style={{ backgroundColor: '#f8f9ff', padding: '20px', borderRadius: '15px', marginBottom: '30px', borderLeft: '5px solid #667eea' }}>
          <p><strong>الامتحان:</strong> {currentExam.title}</p>
          <p><strong>الأسئلة المجابة:</strong> {Object.keys(answers).length} من {currentExam.questions.length}</p>
          <p><strong>الوقت المستغرق:</strong> {formatTime(Math.floor((new Date() - startTime) / 1000))}</p>
        </div>

        <p style={{ color: '#718096', marginTop: '20px', fontSize: '1.1rem' }}>شكراً لك على المشاركة في الاختبار</p>
      </div>
    </div>
  );

  return (
    <div style={styles.wrapper}>
      {!isLoggedIn ? (
        <div style={styles.loginCard}>
          <div style={{ marginBottom: '30px' }}>
            <div style={{ fontSize: '3.5rem', marginBottom: '15px' }}>📚</div>
            <h2 style={{ color: '#2d3748', margin: 0, marginBottom: '10px', fontSize: 'clamp(1.5rem, 4vw, 2rem)' }}>نظام الاختبارات الذكي</h2>
            <p style={{ color: '#718096', margin: '8px 0 0 0', fontSize: '0.95rem' }}>تسجيل دخول الطالب</p>
          </div>
          
          <input 
            style={styles.input} 
            placeholder="رقم الطالب (مثال: student1)" 
            value={studentId} 
            onChange={e => setStudentId(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleLogin()}
          />
          <input 
            style={{...styles.input, marginTop: '15px'}} 
            type="password"
            placeholder="كلمة المرور" 
            value={password} 
            onChange={e => setPassword(e.target.value)}
            onKeyPress={e => e.key === 'Enter' && handleLogin()}
          />
          <button 
            style={{...styles.button, background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'}} 
            onClick={handleLogin}
          >
            🔐 دخول النظام
          </button>
          
          <p style={{ marginTop: '20px', fontSize: '0.85rem', color: '#a0aec0' }}>
            النسخة 2.0 - نظام متقدم مع قاعدة بيانات
          </p>
        </div>
      ) : (
        <div style={styles.examContainer}>
          <div style={{ textAlign: 'center', marginBottom: '40px' }}>
            <h1 style={{ color: '#2d3748', marginTop: 0, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)' }}>👋 مرحباً يا {name}</h1>
            <p style={{ color: '#718096', margin: '10px 0 0 0' }}>متصل بنظام الفصل الذكي</p>
            <button 
              style={{...styles.button, background: '#e53e3e', marginTop: '15px', fontSize: '0.9rem', padding: '8px 16px'}} 
              onClick={handleLogout}
            >
              🚪 تسجيل الخروج
            </button>
          </div>

          {hasResumedSession ? (
            <div style={{ 
              padding: '25px', 
              backgroundColor: '#fef3c7', 
              borderRadius: '12px', 
              borderLeft: '5px solid #f59e0b',
              marginBottom: '25px',
              animation: 'slideUp 0.5s ease-out'
            }}>
              <p style={{ margin: '0 0 15px 0', fontWeight: 'bold', color: '#d97706' }}>
                ⚠️ تم استرجاع اختبار سابق!
              </p>
              <p style={{ margin: 0, color: '#92400e', fontSize: '0.95rem' }}>
                تم العثور على اختبار لم تكمله. يمكنك الاستمرار من حيث توقفت.
              </p>
            </div>
          ) : (
            <div style={{ 
              padding: '30px', 
              backgroundColor: '#f0f9ff', 
              borderRadius: '15px', 
              textAlign: 'center',
              borderLeft: '5px solid #0284c7'
            }}>
              <p style={{ margin: 0, fontSize: '1.1rem', fontWeight: 'bold', color: '#2d3748' }}>
                ✓ متصل بنظام الفصل الذكي
              </p>
              <p style={{ margin: '15px 0 0 0', color: '#718096' }}>
                بانتظار تعليمات المعلم أو بدء الاختبار...
              </p>
              <div style={{ marginTop: '20px', padding: '15px', backgroundColor: 'white', borderRadius: '10px', boxShadow: '0 2px 8px rgba(0,0,0,0.05)' }}>
                <p style={{ margin: 0, fontSize: '0.9rem', color: '#0284c7' }}>
                  ستتلقى إشعاراً عندما يبدأ المعلم الاختبار
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default StudentApp;