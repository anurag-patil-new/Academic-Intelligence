
import React, { useState, useEffect } from 'react';
import { Student, Marks, SUBJECTS, calculateMetrics } from '../types';

interface StudentFormProps {
  /**
   * Fix: Omit 'history' as it is not managed within the form state and is handled in App.tsx
   */
  onSave: (student: Omit<Student, 'id' | 'total' | 'average' | 'grade' | 'performanceTag' | 'history'>) => void;
  editingStudent?: Student | null;
  onCancel: () => void;
}

const StudentForm: React.FC<StudentFormProps> = ({ onSave, editingStudent, onCancel }) => {
  const [name, setName] = useState('');
  const [rollNumber, setRollNumber] = useState('');
  const [academicYear, setAcademicYear] = useState('2024-25');
  const [marks, setMarks] = useState<Marks>({
    mathematics: 0,
    science: 0,
    english: 0,
    history: 0,
    art: 0,
  });

  const liveMetrics = calculateMetrics(marks);

  useEffect(() => {
    if (editingStudent) {
      setName(editingStudent.name);
      setRollNumber(editingStudent.rollNumber);
      setAcademicYear(editingStudent.academicYear || '2024-25');
      setMarks(editingStudent.marks);
    }
  }, [editingStudent]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !rollNumber) return;
    onSave({ name, rollNumber, academicYear, marks });
    if (!editingStudent) {
      setName('');
      setRollNumber('');
      setMarks({ mathematics: 0, science: 0, english: 0, history: 0, art: 0 });
    }
  };

  const handleMarkChange = (subject: keyof Marks, value: string) => {
    const numValue = Math.min(100, Math.max(0, parseInt(value) || 0));
    setMarks(prev => ({ ...prev, [subject]: numValue }));
  };

  return (
    <div className="premium-card p-10 rounded-[3rem] relative overflow-hidden">
      <div className="flex flex-col lg:flex-row gap-16">
        <div className="flex-1 space-y-10">
          <header className="flex items-center gap-5">
            <div className="w-14 h-14 bg-indigo-50 rounded-[1.25rem] flex items-center justify-center text-indigo-600 border border-indigo-100">
               <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>
            </div>
            <div>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight">{editingStudent ? 'Modify Dossier' : 'New Enrollment'}</h3>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Academic Registry Core</p>
            </div>
          </header>

          <form onSubmit={handleSubmit} className="space-y-10">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              <div className="md:col-span-1 space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Student Identity</label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 outline-none transition-all font-bold text-slate-800"
                  placeholder="Full Name"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Record Serial</label>
                <input
                  type="text"
                  value={rollNumber}
                  onChange={(e) => setRollNumber(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 outline-none transition-all font-bold text-slate-800 uppercase"
                  placeholder="ID Number"
                />
              </div>
              <div className="space-y-3">
                <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Cycle</label>
                <select
                  value={academicYear}
                  onChange={(e) => setAcademicYear(e.target.value)}
                  className="w-full px-6 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 outline-none transition-all font-bold text-slate-800 cursor-pointer"
                >
                  <option value="2023-24">2023-24</option>
                  <option value="2024-25">2024-25</option>
                  <option value="2025-26">2025-26</option>
                </select>
              </div>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between">
                 <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Academic Performance Matrix</h4>
                 <span className="text-[9px] font-bold text-slate-300">0-100 Scale</span>
              </div>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {SUBJECTS.map((subject) => (
                  <div key={subject} className="group">
                    <label className="block text-[9px] font-black text-slate-500 uppercase tracking-tighter capitalize mb-2 ml-1 group-focus-within:text-indigo-600 transition-colors">
                      {subject}
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        min="0"
                        max="100"
                        value={marks[subject]}
                        onChange={(e) => handleMarkChange(subject, e.target.value)}
                        className="w-full pl-6 pr-10 py-4 rounded-2xl bg-slate-50 border border-transparent focus:border-indigo-100 focus:bg-white focus:ring-4 focus:ring-indigo-50 outline-none transition-all font-black text-slate-800 text-lg"
                      />
                      <span className="absolute right-4 top-1/2 -translate-y-1/2 text-[10px] font-black text-slate-300">%</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black py-5 px-8 rounded-[1.5rem] transition-all shadow-xl shadow-indigo-100 active:scale-[0.98] uppercase tracking-[0.2em] text-[11px]"
              >
                {editingStudent ? 'Commit Assessment' : 'Register Student'}
              </button>
              {editingStudent && (
                <button
                  type="button"
                  onClick={onCancel}
                  className="px-10 bg-slate-100 hover:bg-slate-200 text-slate-500 font-black py-5 rounded-[1.5rem] transition-all uppercase tracking-[0.2em] text-[11px]"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Live Predictor Sidepanel */}
        <div className="lg:w-96 flex flex-col justify-center">
          <div className="bg-slate-900 rounded-[3rem] p-10 text-white shadow-2xl shadow-indigo-100/30 relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full -mr-24 -mt-24 blur-3xl group-hover:bg-indigo-500/20 transition-all duration-1000"></div>
            
            <header className="flex items-center gap-3 mb-10 relative z-10">
               <div className="w-8 h-8 rounded-lg bg-indigo-500 flex items-center justify-center text-white">
                  <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
               </div>
               <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Real-Time Forecast</h4>
            </header>

            <div className="space-y-10 relative z-10">
              <div className="flex items-end justify-between">
                <div>
                  <p className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Projected Grade</p>
                  <p className={`text-7xl font-black tracking-tighter mt-1 ${liveMetrics.grade.startsWith('A') ? 'text-emerald-400' : 'text-indigo-400'}`}>
                    {liveMetrics.grade}
                  </p>
                </div>
                <div className="text-right pb-2">
                  <p className="text-[10px] font-black text-slate-500 uppercase">Average</p>
                  <p className="text-2xl font-black text-white">{liveMetrics.average.toFixed(1)}%</p>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-[10px] font-black text-slate-500 uppercase tracking-tighter">
                  <span>Score Accumulation</span>
                  <span className="text-white">{liveMetrics.total} / 500</span>
                </div>
                <div className="h-2 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
                  <div 
                    className="h-full bg-gradient-to-r from-indigo-500 to-indigo-400 transition-all duration-700 ease-out shadow-[0_0_10px_rgba(99,102,241,0.5)]"
                    style={{ width: `${liveMetrics.average}%` }}
                  ></div>
                </div>
              </div>

              <div className="pt-8 border-t border-white/5 flex items-center justify-between">
                <div className="space-y-1">
                   <p className="text-[10px] font-black text-slate-500 uppercase">Status Verdict</p>
                   <span className={`inline-block px-4 py-1.5 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/10 ${liveMetrics.performanceTag === 'Outstanding' ? 'text-emerald-400' : 'text-indigo-400'}`}>
                     {liveMetrics.performanceTag}
                   </span>
                </div>
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
                   <svg className="w-6 h-6 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentForm;
