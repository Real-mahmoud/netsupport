import React, { useState, useEffect } from 'react';
import io from 'socket.io-client';
import Swal from 'sweetalert2';

const socket = io('http://localhost:5000');

function TutorApp() {
  // State Management
  const [students, setStudents] = useState([]);
  const [selected, setSelected] = useState([]);
  const [results, setResults] = useState([]);
  const [examTitle, setExamTitle] = useState('');
  const [examQuestions, setExamQuestions] = useState([]);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  // Test session state
  const [showTestForm, setShowTestForm] = useState(false);
  const [testDuration, setTestDuration] = useState(60);
  const [testSchedule, setTestSchedule] = useState(new Date().toISOString().slice(0, 16));
  const [activeTest, setActiveTest] = useState(null);
  const [testProgress, setTestProgress] = useState({});
  const [allExams, setAllExams] = useState([]);
  const [selectedExam, setSelectedExam] = useState(null);
  const [serverStatus, setServerStatus] = useState('Unknown');

  useEffect(() => {
    socket.on('update_student_list', (data) => setStudents(data));
    socket.on('new_result_tutor', (res) => setResults(prev => [...prev, res]));
    socket.on('test_session_created', (data) => {
      if (data.success) {
        console.log("TEST CREATED:", data.testId);
        setActiveTest(data.testId);
        Swal.fire({ icon: 'success', title: 'جلسة الاختبار', text: data.message, confirmButtonColor: '#667eea' });
      } else {
        Swal.fire({ icon: 'error', title: 'خطأ', text: data.error, confirmButtonColor: '#e53e3e' });
      }
    });
    socket.on('test_started', (data) => {
      if (data.success) {
        setActiveTest(data.testId);
        Swal.fire({ icon: 'success', title: 'تم البدء', text: `بدء الاختبار لـ ${data.studentCount} طالب`, confirmButtonColor: '#667eea' });
      }
    });
    socket.on('test_stopped', (data) => {
      if (data.success) {
        setActiveTest(null);
        Swal.fire({ icon: 'info', title: 'انتهى الاختبار', text: 'تم إيقاف الاختبار', confirmButtonColor: '#667eea' });
      }
    });
    socket.on('test_progress_update', (data) => {
      setTestProgress(prev => ({
        ...prev,
        [data.testId]: data.progress
      }));
    });
    socket.on('exam_created', (exam) => {
      setAllExams(prev => [...prev, exam]);
    });
    socket.on('student_deleted', (data) => {
      if (!data.success) {
        alert('خطأ في حذف الطالب: ' + data.error);
      }
    });

    return () => socket.off();
  }, []);

  // Load exams from server
  useEffect(() => {
    const fetchExams = async () => {
      try {
        const response = await fetch('http://localhost:5000/api/exams');
        if (response.ok) {
          const exams = await response.json();
          setAllExams(exams);
        }
      } catch (error) {
        console.error('Failed to load exams:', error);
      }
    };
    
    fetchExams();
  }, []);

  // Load results and test sessions from server
  const fetchStudents = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/students');
      if (response.ok) {
        const studentData = await response.json();
        setStudents(studentData);
      }
    } catch (error) {
      console.error('Failed to load students:', error);
    }
  };

  const fetchServerStatus = async () => {
    try {
      const response = await fetch('http://localhost:5000/api/health');
      if (response.ok) {
        const data = await response.json();
        setServerStatus(data.dbConnected ? 'Connected' : 'Disconnected');
      }
    } catch (error) {
      console.error('Failed to load server status:', error);
      setServerStatus('Disconnected');
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        await fetchStudents();

        // Load results
        const resultsResponse = await fetch('http://localhost:5000/api/results');
        if (resultsResponse.ok) {
          const results = await resultsResponse.json();
          setResults(results);
        }
        
        // Load test sessions
        const sessionsResponse = await fetch('http://localhost:5000/api/test-sessions');
        if (sessionsResponse.ok) {
          const sessions = await sessionsResponse.json();
          const activeSession = sessions.find(s => s.status === 'Active');
          if (activeSession) {
            setActiveTest(activeSession.testId);
          }
        }
      } catch (error) {
        console.error('Failed to load data:', error);
      }
    };
    
    fetchData();
    fetchServerStatus();
  }, []);
  useEffect(() => {
    console.log("ACTIVE TEST CHANGED:", activeTest);
  }, [activeTest]);
  const toggleStudent = (socketId) => {
    setSelected(prev => 
      prev.includes(socketId) 
        ? prev.filter(id => id !== socketId)
        : [...prev, socketId]
    );
  };

  const selectAll = () => {
    setSelected(prev => prev.length === students.length ? [] : students.map(s => s.socketId));
  };

  const handleDeleteStudent = (student) => {
    if (!window.confirm(`هل أنت متأكد من حذف الطالب ${student.name}؟`)) return;
    socket.emit('delete_student', { studentId: student.socketId, studentName: student.name });
  };

  const refreshStudentList = async () => {
    await fetchStudents();
    await fetchServerStatus();
  };

  const removeOfflineFromView = () => {
    setStudents(prev => prev.filter(s => s.status !== 'Offline'));
  };

  const createTestSession = () => {
    if (selected.length === 0) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'يرجى تحديد الطلاب أولاً', confirmButtonColor: '#ed8936' });
      return;
    }
    if (!selectedExam) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'يرجى تحديد الاختبار أولاً', confirmButtonColor: '#ed8936' });
      return;
    }

    socket.emit('create_test_session', {
      examId: selectedExam._id,
      studentIds: selected,
      scheduledFor: new Date(testSchedule),
      duration: testDuration
    });
  };

  const startTest = () => {
    if (!activeTest) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'لا يوجد اختبار نشط', confirmButtonColor: '#ed8936' });
      return;
    }

    socket.emit('start_test', {
      testId: activeTest
    });
  };

  const stopTest = () => {
    if (!activeTest) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'لا يوجد اختبار نشط', confirmButtonColor: '#ed8936' });
      return;
    }

    socket.emit('stop_test', { testId: activeTest });
  };

  const generateReport = () => {
    if (results.length === 0) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'لا توجد نتائج متاحة', confirmButtonColor: '#ed8936' });
      return;
    }

    const reportHTML = `
      <html dir="rtl">
      <head>
        <meta charset="UTF-8">
        <title>تقرير النتائج</title>
        <style>
          body { font-family: Arial, sans-serif; margin: 20px; direction: rtl; }
          h1 { text-align: center; color: #333; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th, td { border: 1px solid #ddd; padding: 12px; text-align: right; }
          th { background-color: #3182ce; color: white; }
          tr:nth-child(even) { background-color: #f0f2f5; }
          .summary { background-color: #edf2f7; padding: 15px; margin: 20px 0; border-radius: 8px; }
          .passed { color: #38a169; font-weight: bold; }
          .failed { color: #e53e3e; font-weight: bold; }
        </style>
      </head>
      <body>
        <h1>📊 تقرير نتائج الامتحان</h1>
        <div class="summary">
          <p><strong>عدد الطلاب:</strong> ${results.length}</p>
          <p><strong>المتوسط:</strong> ${(results.reduce((s, r) => s + r.percentage, 0) / results.length).toFixed(2)}%</p>
          <p><strong>الأعلى:</strong> ${Math.max(...results.map(r => r.percentage))}%</p>
          <p><strong>الأدنى:</strong> ${Math.min(...results.map(r => r.percentage))}%</p>
        </div>
        <table>
          <tr>
            <th>اسم الطالب</th>
            <th>النسبة المئوية</th>
            <th>النقاط</th>
            <th>عدد الأسئلة المجابة</th>
            <th>الحالة</th>
          </tr>
          ${results.map((r, i) => `
            <tr>
              <td>${r.studentName}</td>
              <td>${r.percentage}%</td>
              <td>${r.score}/${r.totalPoints}</td>
              <td>${r.questionsAnswered}/${r.totalQuestions}</td>
              <td>${r.percentage >= 50 ? '<span class="passed">✅ نجح</span>' : '<span class="failed">❌ لم ينجح</span>'}</td>
            </tr>
          `).join('')}
        </table>
      </body>
      </html>
    `;

    const blob = new Blob([reportHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const win = window.open(url);
    setTimeout(() => win.print(), 500);
  };

  const styles = {
    container: { 
      dir: 'rtl', 
      fontFamily: 'Arial, sans-serif', 
      padding: 'max(20px, 2vw)', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh'
    },
    header: { 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white', 
      padding: 'max(20px, 3vw)', 
      borderRadius: '15px', 
      marginBottom: '25px',
      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
    },
    tabs: { 
      display: 'flex', 
      gap: '10px', 
      marginBottom: '25px', 
      flexWrap: 'wrap'
    },
    tab: (active) => ({ 
      padding: 'clamp(10px, 2vw, 15px) clamp(15px, 3vw, 25px)', 
      backgroundColor: active ? 'white' : '#e0e7ff', 
      color: active ? '#667eea' : '#4c51bf', 
      border: 'none', 
      borderRadius: '10px', 
      cursor: 'pointer', 
      fontWeight: 'bold',
      transition: 'all 0.3s',
      boxShadow: active ? '0 4px 12px rgba(102, 126, 234, 0.2)' : 'none'
    }),
    card: { 
      backgroundColor: 'white', 
      padding: 'max(20px, 3vw)', 
      borderRadius: '15px', 
      marginBottom: '20px', 
      boxShadow: '0 10px 30px rgba(0,0,0,0.1)',
      animation: 'slideUp 0.5s ease-out'
    },
    grid: { 
      display: 'grid', 
      gridTemplateColumns: 'repeat(auto-fit, minmax(350px, 1fr))', 
      gap: '20px'
    },
    btn: (color) => ({ 
      padding: 'clamp(10px, 2vw, 15px) clamp(15px, 2vw, 25px)', 
      backgroundColor: color, 
      color: 'white', 
      border: 'none', 
      borderRadius: '10px', 
      cursor: 'pointer', 
      fontWeight: 'bold',
      marginRight: '10px',
      transition: 'all 0.3s'
    }),
    input: { 
      width: '100%', 
      padding: 'clamp(10px, 1.5vw, 12px)', 
      marginBottom: '12px', 
      borderRadius: '10px', 
      border: '2px solid #e2e8f0', 
      boxSizing: 'border-box',
      transition: 'border-color 0.3s'
    },
    badge: (status) => {
      const colors = {
        'Online': '#dcfce7',
        'Testing': '#dbeafe',
        'Offline': '#fee2e2'
      };
      return { backgroundColor: colors[status] || '#f3f4f6', padding: '6px 12px', borderRadius: '20px', fontSize: '0.85rem', fontWeight: '600' };
    },
    studentRow: { 
      display: 'flex', 
      alignItems: 'center', 
      padding: 'clamp(10px, 1.5vw, 15px)', 
      borderBottom: '1px solid #e2e8f0'
    }
  };

  // Add global styles
  if (!document.querySelector('style[data-tutor-styles]')) {
    const style = document.createElement('style');
    style.setAttribute('data-tutor-styles', 'true');
    style.textContent = `
      @keyframes slideUp {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
      }
      * { -webkit-font-smoothing: antialiased; -moz-osx-font-smoothing: grayscale; }
    `;
    document.head.appendChild(style);
  }

  return (
    <div style={styles.container}>
      <header style={styles.header}>
        <h1 style={{ margin: 0, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)' }}>🎓 نظام إدارة الفصل الذكي - معلم</h1>
        <p style={{ margin: '30px 0 0 0', fontSize: 'clamp(0.85rem, 2vw, 1rem)', opacity: 0.95 }}>نظام متكامل لإدارة الاختبارات والطلاب</p>
      </header>

      {/* Navigation Tabs */}
      <div style={styles.tabs}>
        <button style={styles.tab(activeTab === 'dashboard')} onClick={() => setActiveTab('dashboard')}>📊 لوحة التحكم</button>
        <button style={styles.tab(activeTab === 'test')} onClick={() => setActiveTab('test')}>📝 إنشاء اختبار</button>
        <button style={styles.tab(activeTab === 'results')} onClick={() => setActiveTab('results')}>📈 النتائج والتقارير</button>
        <button style={styles.tab(activeTab === 'settings')} onClick={() => setActiveTab('settings')}>⚙️ الإعدادات</button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && (
        <div style={styles.grid}>
          {/* Students Panel */}
          <div style={styles.card}>
            <h3 style={{ marginTop: 0, color: '#1a365d' }}>👨‍🎓 الطلاب المتصلون ({students.length})</h3>
            <button style={{ ...styles.btn('#667eea'), width: '100%', marginBottom: '10px' }} onClick={selectAll}>
              {selected.length === students.length && students.length > 0 ? 'إلغاء التحديد' : 'تحديد الكل'}
            </button>
            
            {students.length === 0 ? (
              <p style={{ color: '#a0aec0', textAlign: 'center' }}>لا يوجد طلاب متصلون</p>
            ) : (
              <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                {students.map(s => (
                  <div key={s.socketId || s._id || s.name} style={styles.studentRow}>
                    <input 
                      type="checkbox" 
                      checked={selected.includes(s.socketId)}
                      onChange={() => toggleStudent(s.socketId)}
                      style={{ marginLeft: '15px', cursor: 'pointer' }}
                    />
                    <span style={{ flex: 1, fontWeight: 'bold' }}>{s.name}</span>
                    <span style={styles.badge(s.status)}>
                      {s.status === 'Online' && '✓ متصل'}
                      {s.status === 'Testing' && '📝 اختبار'}
                      {s.status === 'Offline' && '✗ غير متصل'}
                    </span>
                    <button style={{ marginRight: '10px',marginLeft: '10px', ...styles.btn('#f56565'), padding: '6px 12px', fontSize: '0.85rem' }} onClick={() => handleDeleteStudent(s)}>
                      حذف
                    </button>
                    {s.locked && <span style={{ marginRight: '10px', color: '#e53e3e' }}>🔒</span>}
                  </div>
                ))}
              </div>
            )}
            <div style={{ display: 'flex', gap: '10px', marginTop: '15px', paddingTop: '15px', borderTop: '1px solid #edf2f7' }}>
              <button style={{ ...styles.btn('#f56565'), width: '48%' }} onClick={() => {
                if (selected.length > 0) socket.emit('lock_command', { targetIds: selected, lock: true });
              }}>🔒 قفل الأجهزة</button>
              <button style={{ ...styles.btn('#48bb78'), width: '48%' }} onClick={() => {
                if (selected.length > 0) socket.emit('lock_command', { targetIds: selected, lock: false });
              }}>🔓 فتح الأجهزة</button>
            </div>
          </div>

          {/* Test Control Panel */}
          <div style={styles.card}>
            <h3 style={{ marginTop: 0, color: '#1a365d' }}>🚀 لوحة التحكم</h3>
            
            {activeTest ? (
              <div style={{ backgroundColor: '#c6f6d5', padding: '15px', borderRadius: '8px', marginBottom: '15px' }}>
                <p style={{ margin: 0, fontWeight: 'bold', color: '#2f855a' }}>✓ اختبار نشط الآن</p>
                <p style={{ margin: '5px 0 0 0', fontSize: '0.9rem', color: '#2f855a' }}>معرّف الاختبار: {activeTest}</p>
              </div>
            ) : null}

            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>:اختر الاختبار</label>
            <select 
              style={styles.input}
              value={selectedExam?._id || ''}
              onChange={(e) => {
                const exam = allExams.find(ex => ex._id === e.target.value);
                setSelectedExam(exam);
              }}
            >
              <option value="">-- اختر اختبار --</option>
              {allExams.map((exam, i) => (
                <option key={exam._id} value={exam._id}>{exam.title} ({exam.questions?.length} أسئلة)</option>
              ))}
            </select>

            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', marginTop: '10px' }}>:مدة الاختبار (دقيقة)</label>
            <input 
              type="number" 
              style={styles.input}
              value={testDuration}
              onChange={(e) => setTestDuration(parseInt(e.target.value) || 60)}
              min="1"
              max="180"
            />

            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', marginTop: '10px' }}>:وقت الجدولة</label>
            <input 
              type="datetime-local" 
              style={styles.input}
              value={testSchedule}
              onChange={(e) => setTestSchedule(e.target.value)}
            />

            <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
              <button style={{ ...styles.btn('#667eea'), flex: 1 }} onClick={createTestSession}>
                📋 إنشاء جلسة
              </button>
              <button style={{ ...styles.btn('#48bb78'), flex: 1 }}   onClick={() => {
    console.log("START CLICK - activeTest:", activeTest);
    startTest();
  }} disabled={!activeTest && !selectedExam}>
                ▶️ بدء الاختبار
              </button>
              <button style={{ ...styles.btn('#f56565'), flex: 1 }} onClick={stopTest} disabled={!activeTest}>
                ⛔ إيقاف الاختبار
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Test Creation Tab */}
      {activeTab === 'test' && (
        <div style={styles.card}>
          <h2 style={{ marginTop: 0 }}>📝 إنشاء اختبار جديد</h2>
          
          <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px' }}>عنوان الاختبار:</label>
          <input 
            style={styles.input}
            placeholder="مثال: اختبار الرياضيات - الفصل الأول"
            value={examTitle}
            onChange={(e) => setExamTitle(e.target.value)}
          />

          {examQuestions.map((q, idx) => (
            <div key={idx} style={{ backgroundColor: '#f7fafc', padding: '15px', marginBottom: '15px', borderRadius: '8px', borderRight: '3px solid #3182ce' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                <span style={{ fontWeight: 'bold' }}>سؤال {idx + 1}</span>
                <button style={{ ...styles.btn('#f56565'), padding: '5px 10px' }} onClick={() => {
                  setExamQuestions(examQuestions.filter((_, i) => i !== idx));
                }}>حذف</button>
              </div>

              <input 
                style={{ ...styles.input, marginBottom: '10px' }}
                placeholder="نص السؤال"
                value={q.text}
                onChange={(e) => {
                  const updated = [...examQuestions];
                  updated[idx].text = e.target.value;
                  setExamQuestions(updated);
                }}
              />

              {q.options.map((opt, optIdx) => (
                <input 
                  key={optIdx}
                  style={{ ...styles.input, marginBottom: '5px' }}
                  placeholder={`الخيار ${['أ', 'ب', 'ج', 'د'][optIdx]}`}
                  value={opt}
                  onChange={(e) => {
                    const updated = [...examQuestions];
                    updated[idx].options[optIdx] = e.target.value;
                    setExamQuestions(updated);
                  }}
                />
              ))}
            </div>
          ))}

          <button style={{ ...styles.btn('#667eea'), width: '100%', marginBottom: '10px' }} onClick={() => {
            setExamQuestions([...examQuestions, { text: '', options: ['', '', '', ''], correct: 0, points: 1 }]);
          }}>+ إضافة سؤال</button>
        </div>
      )}

      {/* Results Tab */}
      {activeTab === 'results' && (
        <div style={styles.card}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
            <h2 style={{ margin: 0 }}>📊 النتائج والتقارير</h2>
            <button style={styles.btn('#667eea')} onClick={generateReport}>
              🖨️ طباعة التقرير
            </button>
          </div>

          {results.length === 0 ? (
            <p style={{ color: '#a0aec0', textAlign: 'center', padding: '20px' }}>لا توجد نتائج بعد</p>
          ) : (
            <div>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr style={{ backgroundColor: '#1a365d', color: 'white' }}>
                    <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #cbd5e0' }}>اسم الطالب</th>
                    <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #cbd5e0' }}>النسبة %</th>
                    <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #cbd5e0' }}>النقاط</th>
                    <th style={{ padding: '12px', textAlign: 'right', borderBottom: '2px solid #cbd5e0' }}>الأسئلة المجابة</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((r, i) => (
                    <tr key={i} style={{ borderBottom: '1px solid #edf2f7' }}>
                      <td style={{ padding: '12px' }}>{r.studentName}</td>
                      <td style={{ padding: '12px', fontWeight: 'bold', color: r.percentage >= 50 ? '#38a169' : '#e53e3e' }}>
                        {r.percentage}%
                      </td>
                      <td style={{ padding: '12px' }}>{r.score}/{r.totalPoints}</td>
                      <td style={{ padding: '12px' }}>{r.questionsAnswered}/{r.totalQuestions}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {results.length > 0 && (
                <div style={{ backgroundColor: '#edf2f7', padding: '15px', marginTop: '20px', borderRadius: '8px' }}>
                  <h4 style={{ marginTop: 0 }}>📈 الإحصائيات:</h4>
                  <p>المتوسط: {(results.reduce((s, r) => s + r.percentage, 0) / results.length).toFixed(2)}%</p>
                  <p>الأعلى: {Math.max(...results.map(r => r.percentage))}%</p>
                  <p>الأدنى: {Math.min(...results.map(r => r.percentage))}%</p>
                  <p>الناجحون: {results.filter(r => r.percentage >= 50).length} من {results.length}</p>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Settings Tab */}
      {activeTab === 'settings' && (
        <div style={styles.card}>
          <h2 style={{ marginTop: 0 }}>⚙️ الإعدادات</h2>
          <div style={{ backgroundColor: '#f0f2f5', padding: '15px', borderRadius: '8px' }}>
            <p><strong>إصدار النظام:</strong> 2.0 (مع قاعدة البيانات)</p>
            <p><strong>الخادم:</strong> http://localhost:5000</p>
            <p><strong>حالة الاتصال:</strong> {serverStatus === 'Connected' ? 'متصل ✓' : 'غير متصل ✗'}</p>
            <p><strong>الطلاب في النظام:</strong> {students.length}</p>
            <p><strong>النتائج المحفوظة:</strong> {results.length}</p>
            <p><strong>الاختبار النشط:</strong> {activeTest || 'لا يوجد'}</p>
          </div>
          <div style={{ display: 'flex', gap: '10px', marginTop: '15px', flexWrap: 'wrap' }}>
            <button style={{ ...styles.btn('#667eea'), flex: 1, minWidth: '140px' }} onClick={refreshStudentList}>تحديث قائمة الطلاب</button>
            <button style={{ ...styles.btn('#f56565'), flex: 1, minWidth: '140px' }} onClick={removeOfflineFromView}>إخفاء الطلاب غير المتصلين</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default TutorApp;