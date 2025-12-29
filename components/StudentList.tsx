
import React, { useState } from 'react';
import { Student, SortField, SortOrder } from '../types';
import { getStudentInsights } from '../services/gemini';
import StudentDetailModal from './StudentDetailModal';

interface StudentListProps {
  students: Student[];
  onDelete: (id: string) => void;
  onEdit: (student: Student) => void;
}

const StudentList: React.FC<StudentListProps> = ({ students, onDelete, onEdit }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [gradeFilter, setGradeFilter] = useState<string[]>([]);
  const [yearFilter, setYearFilter] = useState<string[]>([]);
  const [sortField, setSortField] = useState<SortField>('name');
  const [sortOrder, setSortOrder] = useState<SortOrder>('asc');
  const [loadingInsights, setLoadingInsights] = useState<string | null>(null);
  const [aiInsight, setAiInsight] = useState<{id: string, text: string} | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);

  const toggleFilter = (list: string[], set: React.Dispatch<React.SetStateAction<string[]>>, val: string) => {
    set(prev => prev.includes(val) ? prev.filter(v => v !== val) : [...prev, val]);
  };

  const filteredStudents = students
    .filter(s => {
      const matchSearch = s.name.toLowerCase().includes(searchTerm.toLowerCase()) || s.rollNumber.toLowerCase().includes(searchTerm.toLowerCase());
      const matchGrade = gradeFilter.length === 0 || gradeFilter.includes(s.grade);
      const matchYear = yearFilter.length === 0 || yearFilter.includes(s.academicYear);
      return matchSearch && matchGrade && matchYear;
    })
    .sort((a, b) => {
      let comparison = 0;
      if (sortField === 'average') comparison = a.average - b.average;
      else comparison = a[sortField].localeCompare(b[sortField]);
      return sortOrder === 'asc' ? comparison : -comparison;
    });

  const handleGetInsight = async (e: React.MouseEvent, student: Student) => {
    e.stopPropagation();
    setLoadingInsights(student.id);
    const text = await getStudentInsights(student);
    setAiInsight({ id: student.id, text });
    setLoadingInsights(null);
  };

  const grades = Array.from(new Set(students.map(s => s.grade))).sort();
  const years = Array.from(new Set(students.map(s => s.academicYear))).sort();

  return (
    <div className="space-y-8">
      {selectedStudent && <StudentDetailModal student={selectedStudent} onClose={() => setSelectedStudent(null)} />}
      
      {/* Search & Filter Command Deck */}
      <div className="premium-card p-8 rounded-[3rem] space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="relative flex-1 max-w-xl">
            <input
              type="text"
              placeholder="Query Name or ID..."
              className="pl-14 pr-6 py-4.5 rounded-2xl bg-slate-50 border-none focus:ring-4 focus:ring-indigo-100 outline-none w-full transition-all font-bold text-slate-700"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
            <svg className="w-6 h-6 absolute left-5 top-1/2 -translate-y-1/2 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          
          <div className="flex items-center gap-3">
             <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest mr-2">Sort by</span>
             <select 
               value={sortField} 
               onChange={(e) => setSortField(e.target.value as SortField)}
               className="bg-slate-50 border-none rounded-xl px-4 py-2 text-xs font-bold text-slate-600 focus:ring-2 focus:ring-indigo-100 outline-none cursor-pointer"
             >
                <option value="name">Name</option>
                <option value="average">Performance</option>
                <option value="rollNumber">ID</option>
             </select>
             <button onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')} className="p-2 bg-slate-50 rounded-xl text-slate-400 hover:text-indigo-600 transition-colors">
                <svg className={`w-5 h-5 transition-transform ${sortOrder === 'desc' ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" /></svg>
             </button>
          </div>
        </div>

        <div className="flex flex-wrap gap-x-12 gap-y-6 pt-6 border-t border-slate-50">
          <div className="space-y-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Academic Cycle</p>
            <div className="flex flex-wrap gap-2">
              {years.map(y => (
                <button
                  key={y}
                  onClick={() => toggleFilter(yearFilter, setYearFilter, y)}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all border-2 ${yearFilter.includes(y) ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
                >
                  {y}
                </button>
              ))}
            </div>
          </div>
          <div className="space-y-3">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Grade Threshold</p>
            <div className="flex flex-wrap gap-2">
              {grades.map(g => (
                <button
                  key={g}
                  onClick={() => toggleFilter(gradeFilter, setGradeFilter, g)}
                  className={`px-4 py-1.5 rounded-lg text-[10px] font-black transition-all border-2 ${gradeFilter.includes(g) ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg shadow-indigo-200' : 'bg-white border-slate-100 text-slate-400 hover:border-slate-200'}`}
                >
                  GRADE {g}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Roster Grid */}
      <div className="grid grid-cols-1 gap-4">
        {filteredStudents.map((student, idx) => (
          <div 
            key={student.id}
            onClick={() => setSelectedStudent(student)}
            className="premium-card p-6 rounded-[2.5rem] group cursor-pointer relative overflow-hidden animate-in fade-in slide-in-from-bottom-2 duration-300"
            style={{ animationDelay: `${idx * 50}ms` }}
          >
            <div className="flex flex-col lg:flex-row lg:items-center gap-8 relative z-10">
              {/* Profile Focal Point */}
              <div className="flex items-center gap-5 flex-1">
                <div className="w-16 h-16 rounded-2xl bg-indigo-50 border border-indigo-100 flex items-center justify-center text-xl font-black text-indigo-600 group-hover:bg-indigo-600 group-hover:text-white group-hover:shadow-xl group-hover:shadow-indigo-200 transition-all duration-500">
                  {student.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div>
                  <h3 className="text-xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors tracking-tight">{student.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">ID: {student.rollNumber}</span>
                    <span className="w-1 h-1 bg-slate-200 rounded-full"></span>
                    <span className="text-[10px] font-black text-indigo-500 uppercase tracking-widest italic">{student.academicYear}</span>
                  </div>
                </div>
              </div>

              {/* Performance Metrics Section */}
              <div className="grid grid-cols-3 gap-12 lg:px-12 lg:border-l lg:border-slate-100">
                <div className="text-center lg:text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Mean Score</p>
                  <p className="text-2xl font-black text-slate-900 tracking-tighter">{student.average.toFixed(1)}%</p>
                </div>
                <div className="text-center lg:text-left">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Assessed</p>
                  <p className="text-2xl font-black text-indigo-600 tracking-tighter">{student.grade}</p>
                </div>
                <div className="hidden lg:block">
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">Verdict</p>
                  <span className={`px-4 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border ${student.performanceTag === 'Outstanding' ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : student.performanceTag === 'Good' ? 'bg-indigo-50 text-indigo-600 border-indigo-100' : student.performanceTag === 'Average' ? 'bg-amber-50 text-amber-600 border-amber-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                    {student.performanceTag}
                  </span>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex items-center gap-2 justify-end">
                 <button
                    onClick={(e) => handleGetInsight(e, student)}
                    className={`p-3.5 rounded-2xl transition-all ${loadingInsights === student.id ? 'bg-indigo-600 text-white animate-ai-glow' : 'bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600'}`}
                    disabled={loadingInsights === student.id}
                  >
                    {loadingInsights === student.id ? (
                      <svg className="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                    )}
                 </button>
                 <button
                    onClick={(e) => { e.stopPropagation(); onEdit(student); }}
                    className="p-3.5 bg-slate-50 text-slate-400 hover:bg-indigo-50 hover:text-indigo-600 rounded-2xl transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                 </button>
                 <button
                    onClick={(e) => { e.stopPropagation(); onDelete(student.id); }}
                    className="p-3.5 bg-slate-50 text-slate-400 hover:bg-rose-50 hover:text-rose-600 rounded-2xl transition-all"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                 </button>
              </div>
            </div>

            {aiInsight?.id === student.id && (
              <div onClick={(e) => e.stopPropagation()} className="mt-8 p-8 bg-slate-900 rounded-[2rem] border border-slate-800 animate-in slide-in-from-top-4 duration-500 shadow-2xl relative">
                <div className="absolute top-0 right-0 p-8 opacity-5">
                   <svg className="w-24 h-24 text-white" fill="currentColor" viewBox="0 0 20 20"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                </div>
                <div className="flex items-start gap-5 relative z-10">
                  <div className="w-10 h-10 rounded-xl bg-indigo-500 flex items-center justify-center text-white flex-shrink-0 animate-pulse shadow-lg shadow-indigo-500/30">
                    <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-4">
                      <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.2em]">Psychological Analysis</h4>
                      <button onClick={() => setAiInsight(null)} className="text-slate-600 hover:text-white transition-colors">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>
                    </div>
                    <p className="text-slate-300 leading-relaxed font-medium italic text-sm">"{aiInsight.text}"</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentList;
