
import React, { useState, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Radar as RadarComponent } from 'recharts';
import { Student, SUBJECTS, LearningStyle, StructuredStudyPlan } from '../types';
import { generateStudyPlan } from '../services/gemini';

interface StudentDetailModalProps {
  student: Student;
  onClose: () => void;
}

const StudentDetailModal: React.FC<StudentDetailModalProps> = ({ student, onClose }) => {
  const [studyPlan, setStudyPlan] = useState<StructuredStudyPlan | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [studyHours, setStudyHours] = useState(12);
  const [intensity, setIntensity] = useState<'steady' | 'balanced' | 'sprint'>('balanced');
  const [learningStyle, setLearningStyle] = useState<LearningStyle>('Visual');
  const [genStep, setGenStep] = useState<string>('');
  
  // Reminder State
  const [activeReminders, setActiveReminders] = useState<Set<string>>(new Set());
  const [notifPermission, setNotifPermission] = useState<NotificationPermission>('default');
  const [reminderTime, setReminderTime] = useState<string>('09:00');
  const [showReminderSettings, setShowReminderSettings] = useState(false);

  useEffect(() => {
    if ("Notification" in window) {
      setNotifPermission(Notification.permission);
    }
  }, []);

  const radarData = SUBJECTS.map(sub => ({
    subject: sub.charAt(0).toUpperCase() + sub.slice(1, 4),
    score: student.marks[sub],
    fullMark: 100
  }));

  const weakestSubject = Object.entries(student.marks).reduce((prev, curr) => curr[1] < prev[1] ? curr : prev)[0];

  const handleGeneratePlan = async () => {
    setIsGenerating(true);
    setGenStep('Analyzing cognitive gaps...');
    
    setTimeout(() => setGenStep('Mapping recovery objectives...'), 1500);
    setTimeout(() => setGenStep('Structuring tactical schedule...'), 3000);

    const planJson = await generateStudyPlan(student, studyHours, intensity, learningStyle);
    
    if (planJson) {
      try {
        const parsed = JSON.parse(planJson);
        setStudyPlan(parsed);
      } catch (e) {
        console.error("JSON Parse Error", e);
      }
    }
    
    setIsGenerating(false);
    setGenStep('');
  };

  const requestPermission = async () => {
    if (!("Notification" in window)) return;
    const permission = await Notification.requestPermission();
    setNotifPermission(permission);
    if (permission === 'granted') {
      new Notification("EduMark Pro", { 
        body: "Smart Study Reminders are now active.",
        icon: "https://api.dicebear.com/7.x/avataaars/svg?seed=EduMark"
      });
    }
  };

  const toggleReminder = (day: string) => {
    const newReminders = new Set(activeReminders);
    if (newReminders.has(day)) {
      newReminders.delete(day);
    } else {
      newReminders.add(day);
      if (notifPermission === 'granted') {
        const topics = studyPlan?.dailySchedule.find(s => s.day === day)?.topics.join(', ');
        new Notification(`Session Scheduled: ${day}`, {
          body: `Focus: ${topics}. Session starts at ${reminderTime}.`,
        });
      }
    }
    setActiveReminders(newReminders);
  };

  const getSubjectStatus = (score: number) => {
    if (score >= 90) return { label: 'Expert', color: 'text-emerald-500', bg: 'bg-emerald-500' };
    if (score >= 75) return { label: 'Proficient', color: 'text-indigo-500', bg: 'bg-indigo-500' };
    if (score >= 50) return { label: 'Developing', color: 'text-amber-500', bg: 'bg-amber-500' };
    return { label: 'Critical', color: 'text-rose-500', bg: 'bg-rose-500' };
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/80 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white rounded-[3.5rem] shadow-[0_0_100px_rgba(0,0,0,0.2)] w-full max-w-6xl max-h-[95vh] overflow-hidden flex flex-col animate-in zoom-in-95 duration-300 border border-white/20">
        
        {/* Header Section */}
        <div className="p-10 border-b border-slate-100 flex justify-between items-start bg-slate-50/50">
          <div className="flex items-center gap-8">
            <div className="w-20 h-20 rounded-[2rem] bg-indigo-600 flex items-center justify-center text-white text-3xl font-black shadow-2xl shadow-indigo-200 border-4 border-white">
              {student.name.split(' ').map(n => n[0]).join('')}
            </div>
            <div>
              <div className="flex items-center gap-4 mb-2">
                 <h2 className="text-4xl font-black text-slate-900 tracking-tighter">{student.name}</h2>
                 <span className={`px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest border-2 ${student.average >= 70 ? 'bg-emerald-50 text-emerald-600 border-emerald-100' : 'bg-rose-50 text-rose-600 border-rose-100'}`}>
                    {student.performanceTag}
                 </span>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">ID: {student.rollNumber}</span>
                <span className="w-1 h-1 bg-slate-300 rounded-full"></span>
                <span className="text-indigo-500 font-black uppercase tracking-widest text-[10px]">Batch {student.academicYear}</span>
              </div>
            </div>
          </div>
          <button onClick={onClose} className="p-4 bg-white hover:bg-rose-50 rounded-2xl transition-all text-slate-300 hover:text-rose-500 shadow-sm border border-slate-100">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto p-10 custom-scrollbar bg-white">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16">
            
            {/* Sidebar Analytics (4 cols) */}
            <div className="lg:col-span-4 space-y-12">
              <section className="bg-slate-50 rounded-[3rem] p-8 border border-slate-100">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em] mb-8 text-center">Skill Mapping</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                      <PolarGrid stroke="#e2e8f0" />
                      <PolarAngleAxis dataKey="subject" tick={{ fill: '#94a3b8', fontSize: 10, fontWeight: 800 }} />
                      <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
                      <RadarComponent
                        name={student.name}
                        dataKey="score"
                        stroke="#6366f1"
                        fill="#6366f1"
                        fillOpacity={0.3}
                        animationDuration={1500}
                      />
                    </RadarChart>
                  </ResponsiveContainer>
                </div>
              </section>

              <section>
                <div className="flex items-center justify-between mb-8 px-2">
                   <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em]">Proficiency Index</h3>
                   <span className="text-[9px] font-bold text-slate-300">Detailed Metrics</span>
                </div>
                <div className="space-y-5">
                  {SUBJECTS.map(sub => {
                    const status = getSubjectStatus(student.marks[sub]);
                    const isWeakest = weakestSubject === sub;
                    
                    return (
                      <div 
                        key={sub} 
                        className={`p-6 rounded-[2.25rem] border-2 transition-all relative overflow-hidden group ${isWeakest ? 'bg-rose-50 border-rose-200 shadow-xl shadow-rose-100 ring-4 ring-rose-500/5' : 'bg-white border-slate-50 hover:border-slate-100'}`}
                      >
                        {isWeakest && (
                          <div className="absolute top-0 right-0 px-4 py-1.5 bg-rose-500 text-white text-[8px] font-black uppercase tracking-widest rounded-bl-[1rem] shadow-lg animate-pulse">
                            Critical Focus
                          </div>
                        )}
                        
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex flex-col">
                            <span className="text-sm font-black text-slate-900 capitalize tracking-tight">{sub}</span>
                            <span className={`text-[9px] font-black uppercase tracking-widest mt-1 ${status.color}`}>
                              {status.label}
                            </span>
                          </div>
                          <div className="text-right">
                             <span className={`text-xl font-black ${isWeakest ? 'text-rose-600' : 'text-slate-900'}`}>{student.marks[sub]}%</span>
                          </div>
                        </div>

                        <div className="relative h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full transition-all duration-1000 ${isWeakest ? 'bg-rose-500' : status.bg} group-hover:saturate-150`}
                            style={{ width: `${student.marks[sub]}%` }}
                          >
                            <div className="absolute inset-0 bg-white/20 animate-ai-glow"></div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            </div>

            {/* AI Study Architect Main (8 cols) */}
            <div className="lg:col-span-8 space-y-10">
              <div className="bg-slate-900 rounded-[3.5rem] p-12 text-white shadow-2xl relative overflow-hidden flex flex-col min-h-[600px] border border-white/5">
                <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-indigo-500/10 rounded-full blur-[120px] -mr-64 -mt-64"></div>
                <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/5 rounded-full blur-[100px] -ml-48 -mb-48"></div>
                
                <div className="relative z-10 flex-1 flex flex-col">
                  <header className="flex items-center justify-between mb-12">
                    <div className="flex items-center gap-5">
                      <div className="w-14 h-14 bg-gradient-to-tr from-indigo-500 to-indigo-600 rounded-2xl flex items-center justify-center text-white shadow-xl shadow-indigo-500/20">
                        <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M13 10V3L4 14h7v7l9-11h-7z" /></svg>
                      </div>
                      <div>
                        <h3 className="text-2xl font-black tracking-tighter">StudyPath AI</h3>
                        <p className="text-[10px] font-black text-indigo-400 uppercase tracking-[0.3em] mt-1.5">Learning Experience Architect</p>
                      </div>
                    </div>
                    {studyPlan && (
                      <div className="flex items-center gap-3">
                         <button 
                           onClick={() => setShowReminderSettings(!showReminderSettings)}
                           className={`p-2.5 rounded-xl transition-all border ${showReminderSettings ? 'bg-indigo-600 border-indigo-500 text-white' : 'bg-white/5 border-white/10 text-slate-400 hover:text-white'}`}
                         >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                         </button>
                         <button 
                           onClick={() => setStudyPlan(null)}
                           className="px-6 py-2.5 bg-white/5 hover:bg-white/10 border border-white/10 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                         >
                           Adjust Model
                         </button>
                      </div>
                    )}
                  </header>

                  {!studyPlan ? (
                    <div className="space-y-12 flex-1 flex flex-col justify-center">
                      <div className="max-w-xl">
                        <p className="text-2xl font-medium text-slate-300 leading-tight">
                          Generating recovery roadmap for <span className="text-white font-black">{student.name}</span> targeting <span className="text-rose-400 font-black">{weakestSubject.toUpperCase()}</span>.
                        </p>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
                        <div className="space-y-6">
                          <div className="flex justify-between items-center px-1">
                            <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Available Capacity</label>
                            <span className="text-2xl font-black text-indigo-400">{studyHours}H<span className="text-[10px] ml-1 opacity-50">/WK</span></span>
                          </div>
                          <input 
                            type="range" min="5" max="40" step="1"
                            value={studyHours} 
                            onChange={(e) => setStudyHours(parseInt(e.target.value))}
                            className="w-full h-2 bg-white/10 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                          />
                        </div>

                        <div className="space-y-4">
                           <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Cognitive Style</label>
                           <div className="grid grid-cols-2 gap-2">
                              {(['Visual', 'Auditory', 'Kinesthetic', 'Read/Write'] as LearningStyle[]).map(style => (
                                <button
                                  key={style}
                                  onClick={() => setLearningStyle(style)}
                                  className={`py-2 px-3 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${learningStyle === style ? 'bg-indigo-600 border-indigo-600 text-white shadow-lg' : 'bg-white/5 border-white/10 text-slate-500 hover:text-white'}`}
                                >
                                  {style}
                                </button>
                              ))}
                           </div>
                        </div>

                        <div className="md:col-span-2 space-y-4">
                          <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest px-1">Study Intensity Preference</label>
                          <div className="flex gap-3">
                            {(['steady', 'balanced', 'sprint'] as const).map(mode => (
                              <button
                                key={mode}
                                onClick={() => setIntensity(mode)}
                                className={`flex-1 py-3.5 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all border-2 ${intensity === mode ? 'bg-white text-slate-900 border-white' : 'bg-white/5 border-white/10 text-slate-500'}`}
                              >
                                {mode}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>

                      <button 
                        onClick={handleGeneratePlan}
                        disabled={isGenerating}
                        className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:bg-slate-800 text-white py-6 rounded-[2rem] text-[11px] font-black uppercase tracking-[0.3em] flex items-center justify-center gap-4 transition-all active:scale-[0.98] shadow-2xl shadow-indigo-500/20"
                      >
                        {isGenerating ? (
                          <>
                            <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                            {genStep.toUpperCase()}
                          </>
                        ) : (
                          <>Synthesize Roadmap <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="3" d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg></>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="flex-1 flex flex-col space-y-10 animate-in fade-in slide-in-from-bottom-5 duration-700">
                      
                      {/* Reminder Settings Overlays */}
                      {showReminderSettings && (
                        <div className="bg-white/5 border border-white/10 rounded-[2.5rem] p-8 space-y-8 animate-in zoom-in-95 duration-300">
                           <div className="flex items-center justify-between">
                              <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest">Notification Configuration</h4>
                              <button onClick={() => setShowReminderSettings(false)} className="text-slate-500 hover:text-white">
                                 <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M6 18L18 6M6 6l12 12" /></svg>
                              </button>
                           </div>
                           
                           <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                              <div className="space-y-4">
                                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Global Session Time</label>
                                 <div className="relative">
                                    <input 
                                      type="time" 
                                      value={reminderTime}
                                      onChange={(e) => setReminderTime(e.target.value)}
                                      className="w-full bg-slate-800 border-none rounded-2xl px-6 py-4 text-xl font-black text-white focus:ring-4 focus:ring-indigo-500/20 transition-all"
                                    />
                                 </div>
                                 <p className="text-[9px] font-bold text-slate-500 leading-relaxed italic">Synchronized across all enabled reminders for this roadmap.</p>
                              </div>

                              <div className="space-y-4">
                                 <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest">System Permission</label>
                                 <div className={`p-4 rounded-2xl border flex items-center justify-between ${notifPermission === 'granted' ? 'bg-emerald-500/10 border-emerald-500/20' : 'bg-rose-500/10 border-rose-500/20'}`}>
                                    <div className="flex items-center gap-3">
                                       <div className={`w-2 h-2 rounded-full ${notifPermission === 'granted' ? 'bg-emerald-500 shadow-[0_0_10px_#10b981]' : 'bg-rose-500 animate-pulse'}`}></div>
                                       <span className="text-[10px] font-black uppercase tracking-widest">{notifPermission === 'granted' ? 'Active' : 'Blocked/Denied'}</span>
                                    </div>
                                    {notifPermission !== 'granted' && (
                                      <button onClick={requestPermission} className="text-[9px] font-black text-white bg-rose-600 px-3 py-1.5 rounded-lg uppercase tracking-widest hover:bg-rose-500 transition-colors">Grant</button>
                                    )}
                                 </div>
                              </div>
                           </div>
                        </div>
                      )}

                      {!showReminderSettings && (
                        <div className="bg-white/5 p-8 rounded-[2.5rem] border border-white/10">
                           <h4 className="text-[10px] font-black text-indigo-400 uppercase tracking-widest mb-4">Strategic Assessment</h4>
                           <p className="text-lg font-medium text-slate-300 leading-relaxed italic">"{studyPlan.weaknessAnalysis}"</p>
                        </div>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                         <div className="space-y-6">
                            <div className="flex items-center justify-between px-1">
                               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Weekly Mission Control</h4>
                               <div className="flex items-center gap-2">
                                  <span className="text-[8px] font-bold text-indigo-400/50 uppercase tracking-widest">Push Alerts @ {reminderTime}</span>
                               </div>
                            </div>
                            <div className="space-y-3">
                               {studyPlan.dailySchedule.map((item, i) => (
                                 <div key={i} className="group flex items-center gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 hover:border-white/10 transition-all">
                                    <div className="w-10 h-10 rounded-xl bg-slate-800 flex items-center justify-center text-[10px] font-black text-indigo-400">
                                       {item.day.slice(0, 3)}
                                    </div>
                                    <div className="flex-1">
                                       <p className="text-[10px] font-black text-white uppercase tracking-tighter">{item.topics.join(' + ')}</p>
                                       <p className="text-[9px] font-bold text-slate-500 mt-1">{item.duration}h Focused Session</p>
                                    </div>
                                    <button 
                                      onClick={() => toggleReminder(item.day)}
                                      className={`p-2.5 rounded-xl transition-all ${activeReminders.has(item.day) ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30' : 'bg-white/5 text-slate-500 hover:text-indigo-400 hover:bg-white/10'}`}
                                      disabled={notifPermission !== 'granted' && !activeReminders.has(item.day)}
                                      title={notifPermission !== 'granted' ? "Enable notifications in settings first" : "Toggle Reminder"}
                                    >
                                       <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M12 22a2 2 0 0 0 2-2H10a2 2 0 0 0 2 2zm6-6V10c0-3.07-1.63-5.64-4.5-6.32V3c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 4.36 6 6.92 6 10v6l-2 2v1h16v-1l-2-2z" /></svg>
                                    </button>
                                 </div>
                               ))}
                            </div>
                         </div>

                         <div className="space-y-10">
                            <div className="space-y-4">
                               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Active Recall Modules</h4>
                               <div className="grid grid-cols-1 gap-3">
                                  {studyPlan.activeRecallTechniques.map((tech, i) => (
                                    <div key={i} className="px-4 py-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 text-[10px] font-bold text-indigo-200 uppercase tracking-tighter leading-tight">
                                       • {tech}
                                    </div>
                                  ))}
                               </div>
                            </div>

                            <div className="space-y-4">
                               <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest">Target Milestones</h4>
                               <div className="space-y-3">
                                  {studyPlan.monthlyMilestones.map((m, i) => (
                                    <div key={i} className="flex items-center gap-3">
                                       <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                       <span className="text-[10px] font-black text-slate-300 uppercase tracking-tight">{m}</span>
                                    </div>
                                  ))}
                               </div>
                            </div>
                         </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        </div>

        <div className="p-10 bg-slate-50 border-t border-slate-100 flex justify-end gap-4">
          <button 
             onClick={onClose}
             className="px-14 py-5 bg-slate-900 text-white rounded-[1.5rem] text-[11px] font-black uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl active:scale-95"
          >
            Acknowledge Roadmap
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentDetailModal;
