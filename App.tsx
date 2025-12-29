
import React, { useState, useEffect, useCallback } from 'react';
import StudentForm from './components/StudentForm';
import StudentList from './components/StudentList';
import Dashboard from './components/Dashboard';
import { Student, Marks, calculateMetrics, SUBJECTS, AssessmentRecord } from './types';
import { getClassAnalytics, getStudyGroupSuggestions } from './services/gemini';

const App: React.FC = () => {
  const [students, setStudents] = useState<Student[]>([]);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'records'>('dashboard');
  const [classInsight, setClassInsight] = useState<string | null>(null);
  const [isGeneratingClassInsight, setIsGeneratingClassInsight] = useState(false);
  const [toast, setToast] = useState<{message: string, type: 'success' | 'info'} | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem('edu_mark_students_v4');
    if (saved) setStudents(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem('edu_mark_students_v4', JSON.stringify(students));
  }, [students]);

  const showToast = useCallback((message: string, type: 'success' | 'info' = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  }, []);

  const handleGetClassInsights = async () => {
    if (students.length === 0) return;
    setIsGeneratingClassInsight(true);
    try {
      const insight = await getClassAnalytics(students);
      setClassInsight(insight);
      showToast('Strategic brief synthesized');
    } catch (error) {
      console.error(error);
      showToast('Synthesis failed', 'info');
    } finally {
      setIsGeneratingClassInsight(false);
    }
  };

  const handleSaveStudent = (data: Omit<Student, 'id' | 'total' | 'average' | 'grade' | 'performanceTag' | 'history'>) => {
    const meta = calculateMetrics(data.marks);

    if (editingStudent) {
      setStudents(prev => prev.map(s => 
        s.id === editingStudent.id ? { ...data, ...meta, id: s.id, history: s.history || [] } : s
      ));
      setEditingStudent(null);
      showToast('Record Updated');
    } else {
      const newStudent: Student = { ...data, ...meta, id: crypto.randomUUID(), history: [] };
      setStudents(prev => [...prev, newStudent]);
      showToast('Enrollment Complete');
    }
  };

  const generateDemoData = () => {
    const firstNames = ['James', 'Emma', 'Oliver', 'Sophia', 'Liam', 'Mia', 'Noah', 'Ava', 'Lucas', 'Ella', 'Mason', 'Luna'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    const academicYears = ['2023-24', '2024-25', '2025-26'];
    const months = ['Sept', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];

    const demo: Student[] = Array.from({ length: 8 }).map((_, i) => {
      const name = `${firstNames[Math.floor(Math.random()*firstNames.length)]} ${lastNames[Math.floor(Math.random()*lastNames.length)]}`;
      
      const currentMarks: Marks = {
        mathematics: Math.floor(Math.random() * 50) + 50,
        science: Math.floor(Math.random() * 60) + 40,
        english: Math.floor(Math.random() * 40) + 60,
        history: Math.floor(Math.random() * 50) + 50,
        art: Math.floor(Math.random() * 30) + 70,
      };

      const history: AssessmentRecord[] = months.map(month => {
        return {
          month,
          marks: {
            mathematics: Math.min(100, Math.max(0, currentMarks.mathematics + (Math.floor(Math.random() * 20) - 10))),
            science: Math.min(100, Math.max(0, currentMarks.science + (Math.floor(Math.random() * 20) - 10))),
            english: Math.min(100, Math.max(0, currentMarks.english + (Math.floor(Math.random() * 20) - 10))),
            history: Math.min(100, Math.max(0, currentMarks.history + (Math.floor(Math.random() * 20) - 10))),
            art: Math.min(100, Math.max(0, currentMarks.art + (Math.floor(Math.random() * 20) - 10))),
          }
        };
      });

      const meta = calculateMetrics(currentMarks);
      return { 
        id: crypto.randomUUID(), 
        name, 
        rollNumber: `ID-${200 + i}`, 
        academicYear: academicYears[Math.floor(Math.random() * academicYears.length)],
        marks: currentMarks, 
        history,
        ...meta 
      };
    });
    setStudents(prev => [...prev, ...demo]);
    showToast(`Injected ${demo.length} Demo Dossiers`);
  };

  const exportCSV = () => {
    if (students.length === 0) return showToast('Database empty', 'info');
    const headers = ['Name', 'Roll Number', 'Academic Year', 'Avg', 'Grade', 'Math', 'Science', 'English', 'History', 'Art'];
    const rows = students.map(s => [
      s.name, s.rollNumber, s.academicYear, s.average.toFixed(1), s.grade,
      s.marks.mathematics, s.marks.science, s.marks.english, s.marks.history, s.marks.art
    ]);
    const csvContent = "data:text/csv;charset=utf-8," + headers.join(",") + "\n" + rows.map(r => r.join(",")).join("\n");
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EduMark_Database_${new Date().toLocaleDateString()}.csv`);
    document.body.appendChild(link);
    link.click();
    showToast('Manifest Exported');
  };

  return (
    <div className="min-h-screen">
      {toast && (
        <div className="fixed top-8 right-8 z-[100] animate-in slide-in-from-top-10 fade-in duration-500">
          <div className={`px-6 py-4 rounded-2xl shadow-2xl flex items-center gap-3 font-bold border ${toast.type === 'success' ? 'bg-indigo-600 text-white border-indigo-500' : 'bg-slate-900 text-white border-slate-700'}`}>
            <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
              <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M5 13l4 4L19 7" /></svg>
            </div>
            <span className="text-xs uppercase tracking-[0.15em]">{toast.message}</span>
          </div>
        </div>
      )}

      <header className="glass-panel sticky top-0 z-50 h-20 border-b border-white/20">
        <div className="max-w-7xl mx-auto px-6 h-full flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-10 h-10 bg-gradient-to-tr from-indigo-600 to-violet-500 rounded-xl flex items-center justify-center text-white shadow-lg neo-shadow">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div className="hidden sm:block">
              <h1 className="text-lg font-black text-slate-900 tracking-tighter leading-none">EDUMARK <span className="text-indigo-600 italic">PRO</span></h1>
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-[0.3em] mt-1">Academic Engine</p>
            </div>
          </div>
          
          <div className="flex items-center gap-1.5 bg-slate-100/80 p-1 rounded-2xl border border-white/50">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`px-6 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${activeTab === 'dashboard' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              DASHBOARD
            </button>
            <button
              onClick={() => setActiveTab('records')}
              className={`px-6 py-2 rounded-xl text-[10px] font-black tracking-widest transition-all ${activeTab === 'records' ? 'bg-white text-indigo-600 shadow-sm' : 'text-slate-500 hover:text-slate-800'}`}
            >
              ROSTER
            </button>
          </div>

          <div className="flex items-center gap-3">
             <button onClick={exportCSV} className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-500 hover:text-indigo-600 hover:border-indigo-100 transition-all">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
             </button>
             <div className="w-8 h-8 rounded-full bg-slate-200 border border-white overflow-hidden hidden md:block">
                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Admin" alt="User" />
             </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-6 py-10">
        {activeTab === 'dashboard' ? (
          <div className="space-y-10 animate-in fade-in slide-in-from-bottom-5 duration-700">
            <header className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 px-2">
              <div>
                <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Academic Intelligence.</h2>
                <p className="text-slate-500 font-medium mt-1">Aggregated performance analytics and predictive pedagogical insights.</p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={generateDemoData}
                  className="px-6 py-3.5 bg-white border border-slate-200 rounded-2xl text-[10px] font-black tracking-widest text-slate-600 hover:border-indigo-200 hover:text-indigo-600 transition-all uppercase"
                >
                  Inject Demo
                </button>
                <button
                  onClick={handleGetClassInsights}
                  disabled={students.length === 0 || isGeneratingClassInsight}
                  className="px-8 py-3.5 bg-slate-900 text-white rounded-2xl text-[10px] font-black tracking-widest hover:bg-black transition-all shadow-xl neo-shadow uppercase flex items-center gap-2"
                >
                  {isGeneratingClassInsight ? (
                    <svg className="animate-spin h-3 w-3 text-white" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                  ) : (
                    <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  )}
                  Synthesize Strategy
                </button>
              </div>
            </header>

            {classInsight && (
              <div className="bg-indigo-600 p-8 rounded-[2.5rem] shadow-2xl relative overflow-hidden group animate-in zoom-in-95 duration-500">
                <div className="absolute top-0 right-0 p-12 opacity-10 group-hover:rotate-12 transition-transform duration-1000">
                  <svg className="w-32 h-32" fill="currentColor" viewBox="0 0 24 24"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <div className="relative z-10">
                  <div className="flex items-center gap-2 text-indigo-200 text-[10px] font-black tracking-widest uppercase mb-4">
                    <span className="w-2 h-2 rounded-full bg-indigo-300 animate-pulse"></span>
                    AI Generated Strategic Brief
                  </div>
                  <p className="text-white text-lg font-semibold leading-relaxed max-w-4xl whitespace-pre-wrap">{classInsight}</p>
                  <button onClick={() => setClassInsight(null)} className="mt-6 text-indigo-300 hover:text-white text-[10px] font-black tracking-widest uppercase transition-colors">Dismiss Intelligence</button>
                </div>
              </div>
            )}

            <Dashboard students={students} />
          </div>
        ) : (
          <div className="space-y-10 animate-in fade-in slide-in-from-right-5 duration-700">
            <header className="px-2">
              <h2 className="text-4xl font-black text-slate-900 tracking-tighter">Database Management.</h2>
              <p className="text-slate-500 font-medium mt-1">Enroll students and manage academic records across years.</p>
            </header>
            
            <StudentForm 
              onSave={handleSaveStudent} 
              editingStudent={editingStudent} 
              onCancel={() => setEditingStudent(null)}
            />
            <StudentList 
              students={students} 
              onDelete={(id) => {
                setStudents(prev => prev.filter(s => s.id !== id));
                showToast('Record Purged', 'info');
              }} 
              onEdit={setEditingStudent} 
            />
          </div>
        )}
      </main>
      
      <div className="fixed bottom-0 right-0 p-12 opacity-[0.03] pointer-events-none -z-10">
        <svg className="w-96 h-96" fill="currentColor" viewBox="0 0 24 24"><path d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
      </div>
    </div>
  );
};

export default App;
