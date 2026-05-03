import React, { useState } from 'react';
import Swal from 'sweetalert2';

function DesignerApp() {
  const [exam, setExam] = useState({ title: '', questions: [] });
  const [saved, setSaved] = useState(false);

  const addQuestion = () => {
    setExam({ 
      ...exam, 
      questions: [...exam.questions, { text: '', options: ['', '', '', ''], correct: 0 }] 
    });
  };

  const updateQuestion = (idx, field, value) => {
    const updated = [...exam.questions];
    if (field === 'text') {
      updated[idx].text = value;
    } else if (field === 'correct') {
      updated[idx].correct = value;
    } else if (field.startsWith('option_')) {
      const optIdx = parseInt(field.split('_')[1]);
      updated[idx].options[optIdx] = value;
    }
    setExam({ ...exam, questions: updated });
  };

  const removeQuestion = (idx) => {
    setExam({ ...exam, questions: exam.questions.filter((_, i) => i !== idx) });
  };

  const handleSave = async () => {
    if (!exam.title.trim()) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'يرجى إدخال عنوان الاختبار', confirmButtonColor: '#667eea' });
      return;
    }
    if (exam.questions.length === 0) {
      Swal.fire({ icon: 'warning', title: 'تنبيه', text: 'يرجى إضافة سؤال واحد على الأقل', confirmButtonColor: '#667eea' });
      return;
    }
    
    try {
      const response = await fetch('http://localhost:5000/api/exams', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(exam),
      });
      
      if (response.ok) {
        const result = await response.json();
        Swal.fire({ icon: 'success', title: 'جاري الحفظ', text: 'تم حفظ الاختبار بنجاح', confirmButtonColor: '#48bb78' });
        setTimeout(() => setSaved(false), 2000);
        // Reset form
        setExam({ title: '', questions: [] });
      } else {
        const error = await response.json();
        Swal.fire({ icon: 'error', title: 'خطأ', text: 'خطأ في حفظ الاختبار: ' + error.error, confirmButtonColor: '#f56565' });
      }
    } catch (error) {
      console.error('Error saving exam:', error);
      Swal.fire({ icon: 'error', title: 'خطأ', text: 'خطأ في الاتصال بالخادم', confirmButtonColor: '#f56565' });
    }
  };

  const styles = {
    container: { 
      dir: 'rtl', 
      maxWidth: '900px', 
      margin: '0 auto', 
      fontFamily: 'Arial, sans-serif', 
      padding: 'max(15px, 2vw)', 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      minHeight: '100vh'
    },
    header: { 
      background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
      color: 'white', 
      padding: 'max(20px, 3vw)', 
      borderRadius: '15px', 
      marginBottom: '25px', 
      textAlign: 'center',
      boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)'
    },
    input: { 
      width: '100%', 
      padding: 'clamp(10px, 2vw, 12px)', 
      marginBottom: '15px', 
      borderRadius: '10px', 
      border: '2px solid #e2e8f0', 
      fontSize: 'clamp(0.9rem, 1.5vw, 1rem)', 
      boxSizing: 'border-box',
      transition: 'border-color 0.3s'
    },
    titleInput: { fontSize: 'clamp(1.1rem, 2.5vw, 1.5rem)', fontWeight: 'bold', marginBottom: '20px' },
    qCard: { 
      backgroundColor: '#fff', 
      border: '2px solid #e2e8f0', 
      padding: 'max(15px, 2vw)', 
      borderRadius: '12px', 
      marginBottom: '15px', 
      boxShadow: '0 10px 30px rgba(0,0,0,0.08)',
      animation: 'slideUp 0.4s ease-out'
    },
    qHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '15px', flexWrap: 'wrap', gap: '10px' },
    btn: { border: 'none', padding: 'clamp(10px, 1.5vw, 12px) clamp(15px, 2vw, 24px)', borderRadius: '10px', cursor: 'pointer', fontSize: 'clamp(0.9rem, 1.5vw, 1rem)', fontWeight: 'bold', transition: 'all 0.3s' },
    btnPrimary: { backgroundColor: '#667eea', color: 'white', width: '100%' },
    btnSuccess: { backgroundColor: '#48bb78', color: 'white', width: '100%', marginBottom: '10px' },
    btnDanger: { backgroundColor: '#f56565', color: 'white', padding: '8px 16px', fontSize: '0.9rem' },
    optionGrid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '10px', marginTop: '10px' },
    option: { padding: '10px', borderRadius: '8px', border: '2px solid #e2e8f0', boxSizing: 'border-box' },
    correctSelect: { width: '100%', padding: '10px', marginTop: '10px', borderRadius: '8px', border: '2px solid #e2e8f0' },
    successMessage: { backgroundColor: '#dcfce7', color: '#16a34a', padding: '12px', borderRadius: '8px', marginBottom: '15px', textAlign: 'center', fontWeight: 'bold' }
  };

  // Add global styles
  if (!document.querySelector('style[data-designer-styles]')) {
    const style = document.createElement('style');
    style.setAttribute('data-designer-styles', 'true');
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
      <div style={styles.header}>
        <h1 style={{ margin: 0, fontSize: 'clamp(1.5rem, 4vw, 2.2rem)' }}>📝 مصمم الاختبارات الإلكترونية</h1>
        <p style={{ margin: '30px 0 0 0', fontSize: 'clamp(0.85rem, 2vw, 1rem)', opacity: 0.95 }}>أنشئ اختبارات تفاعلية بسهولة</p>
      </div>

      {saved && <div style={styles.successMessage}>✓ تم حفظ الاختبار بنجاح!</div>}

      <div style={{ backgroundColor: 'white', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
        <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '8px', color: '#2d3748' }}>:عنوان الاختبار</label>
        <input 
          style={{direction: 'rtl', ...styles.input, ...styles.titleInput }} 
          placeholder="مثال: اختبار العلوم الشهري - الفصل الأول" 
          value={exam.title}
          onChange={e => setExam({ ...exam, title: e.target.value })}
        />
      </div>

      {exam.questions.length === 0 ? (
        <div style={{ backgroundColor: 'white', padding: '30px', borderRadius: '8px', textAlign: 'center', marginBottom: '20px' }}>
          <p style={{ color: '#718096', fontSize: '1.1rem' }}>لم تضف أي أسئلة حتى الآن</p>
          <p style={{ color: '#a0aec0' }}>اضغط على "إضافة سؤال" لبدء الإنشاء</p>
        </div>
      ) : (
        exam.questions.map((q, i) => (
          <div key={i} style={styles.qCard}>
            <div style={styles.qHeader}>
              <span style={{ fontWeight: 'bold', color: '#2d3748', fontSize: '1.1rem' }}>سؤال {i + 1}</span>
              <button style={{ ...styles.btn, ...styles.btnDanger }} onClick={() => removeQuestion(i)}>حذف</button>
            </div>
            
            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#4a5568' }}>نص السؤال:</label>
            <input 
              style={styles.input}
              placeholder="أدخل نص السؤال..." 
              value={q.text}
              onChange={e => updateQuestion(i, 'text', e.target.value)}
            />

            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '10px', color: '#4a5568' }}>الخيارات:</label>
            <div style={styles.optionGrid}>
              {q.options.map((opt, optIdx) => (
                <div key={optIdx}>
                  <input 
                    style={{ ...styles.option, width: '100%' }}
                    placeholder={`الخيار ${['أ', 'ب', 'ج', 'د'][optIdx]}`}
                    value={opt}
                    onChange={e => updateQuestion(i, `option_${optIdx}`, e.target.value)}
                  />
                </div>
              ))}
            </div>

            <label style={{ display: 'block', fontWeight: 'bold', marginBottom: '5px', color: '#4a5568', marginTop: '10px' }}>الإجابة الصحيحة:</label>
            <select 
              style={styles.correctSelect}
              value={q.correct}
              onChange={e => updateQuestion(i, 'correct', parseInt(e.target.value))}
            >
              {['أ', 'ب', 'ج', 'د'].map((label, idx) => (
                <option key={idx} value={idx}>{label}</option>
              ))}
            </select>
          </div>
        ))
      )}

      <button style={{ ...styles.btn, ...styles.btnPrimary, marginBottom: '10px' }} onClick={addQuestion}>
        + إضافة سؤال جديد
      </button>
      <button style={{ ...styles.btn, ...styles.btnSuccess }} onClick={handleSave}>
        � إرسال الاختبار للنظام
      </button>
    </div>
  );
}
export default DesignerApp;