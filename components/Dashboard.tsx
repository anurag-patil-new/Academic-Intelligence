
import React, { useMemo } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line, Legend } from 'recharts';
import { Student, SUBJECTS } from '../types';

interface DashboardProps {
  students: Student[];
}

const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981'];

const Dashboard: React.FC<DashboardProps> = ({ students }) => {
  if (students.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-20 bg-white/40 rounded-[3rem] border-2 border-dashed border-slate-200 text-slate-400">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mb-6">
          <svg className="w-10 h-10 opacity-30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5" d="M11 3.055A9.001 9.001 0 1020.945 13H11V3.055z" />
          </svg>
        </div>
        <p className="text-xl font-bold text-slate-600">No Data Detected</p>
        <p className="text-sm max-w-xs text-center mt-2 font-medium">Please populate your student database to visualize class intelligence and performance trends.</p>
      </div>
    );
  }

  const averageScore = students.reduce((acc, s) => acc + s.average, 0) / students.length;
  const passRate = (students.filter(s => s.average >= 40).length / students.length) * 100;
  const topScorer = [...students].sort((a, b) => b.total - a.total)[0];

  const subjectAverages = SUBJECTS.map(sub => ({
    subject: sub.charAt(0).toUpperCase() + sub.slice(1, 3),
    avg: students.reduce((acc, s) => acc + s.marks[sub], 0) / students.length,
    fullSubject: sub.charAt(0).toUpperCase() + sub.slice(1)
  }));

  const gradeDistribution = students.reduce((acc: any, s) => {
    acc[s.grade] = (acc[s.grade] || 0) + 1;
    return acc;
  }, {});

  const pieData = Object.entries(gradeDistribution).map(([name, value]) => ({ name, value: value as number })).sort((a, b) => a.name.localeCompare(b.name));

  // Temporal Trend Logic
  const trendData = useMemo(() => {
    const months = ['Sept', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];
    return months.map(month => {
      const entry: any = { month };
      SUBJECTS.forEach(sub => {
        // Collect scores for this subject in this month across all students
        const scores = students.flatMap(s => s.history || [])
          .filter(h => h.month === month)
          .map(h => h.marks[sub]);
        
        if (scores.length > 0) {
          entry[sub] = scores.reduce((a, b) => a + b, 0) / scores.length;
        } else {
          entry[sub] = 0;
        }
      });
      return entry;
    });
  }, [students]);

  return (
    <div className="space-y-8">
      {/* High-Level Metrics Bento */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="premium-card p-8 rounded-[2.5rem] flex flex-col justify-between overflow-hidden relative group">
          <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-50/50 rounded-full blur-3xl -mr-16 -mt-16 group-hover:scale-150 transition-transform duration-1000"></div>
          <div>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.3em]">Class Average</span>
            <div className="flex items-baseline gap-1 mt-2">
              <h3 className="text-5xl font-black text-slate-900 tracking-tighter">{averageScore.toFixed(1)}</h3>
              <span className="text-xl font-bold text-indigo-400">%</span>
            </div>
          </div>
          <p className="text-[11px] font-semibold text-slate-500 mt-8 border-t border-slate-50 pt-4">Global performance mean for {students.length} dossiers.</p>
        </div>

        <div className="bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden group">
          <div className="absolute bottom-0 right-0 w-48 h-48 bg-indigo-500/10 rounded-full blur-3xl -mr-24 -mb-24 group-hover:bg-indigo-500/20 transition-all duration-700"></div>
          <div>
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-[0.3em]">Success Index</span>
            <div className="flex items-baseline gap-1 mt-2">
              <h3 className="text-5xl font-black text-white tracking-tighter">{passRate.toFixed(0)}</h3>
              <span className="text-xl font-bold text-emerald-400">%</span>
            </div>
          </div>
          <div className="mt-10 h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
             <div className="h-full bg-emerald-400 transition-all duration-1000" style={{ width: `${passRate}%` }}></div>
          </div>
        </div>

        <div className="bg-gradient-to-tr from-indigo-600 to-violet-600 p-8 rounded-[2.5rem] text-white shadow-xl relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-20 group-hover:rotate-12 transition-transform duration-700">
             <svg className="w-20 h-20" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" /></svg>
          </div>
          <div>
            <span className="text-[10px] font-black text-white/50 uppercase tracking-[0.3em]">Top Dossier</span>
            <h3 className="text-xl font-black text-white mt-4 truncate">{topScorer.name.toUpperCase()}</h3>
            <div className="flex items-center gap-3 mt-2">
               <span className="bg-white/20 px-3 py-1 rounded-lg text-[10px] font-bold tracking-widest uppercase">ID: {topScorer.rollNumber}</span>
               <span className="text-white font-black">{topScorer.average.toFixed(1)}%</span>
            </div>
          </div>
          <div className="mt-8 pt-4 border-t border-white/20">
             <p className="text-[10px] font-black text-indigo-100 uppercase tracking-widest">Exceptional Performance</p>
          </div>
        </div>
      </div>

      {/* Visual Intelligence Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 premium-card p-8 rounded-[2.5rem]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className="text-lg font-black text-slate-900 tracking-tight">Temporal Analytics</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Disciplinary Trends Over Time</p>
            </div>
          </div>
          <div className="h-[400px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData} margin={{ top: 10, right: 30, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="4 4" vertical={false} stroke="#f1f5f9" />
                <XAxis 
                  dataKey="month" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 11, fontWeight: 700 }} 
                />
                <YAxis 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#94a3b8', fontSize: 11 }} 
                  domain={[0, 100]} 
                />
                <Tooltip 
                  contentStyle={{ borderRadius: '20px', border: 'none', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.1)', fontWeight: 800, fontSize: '12px' }}
                />
                <Legend 
                  verticalAlign="top" 
                  align="right" 
                  iconType="circle" 
                  wrapperStyle={{ paddingBottom: '20px', fontSize: '10px', fontWeight: 800, textTransform: 'uppercase', letterSpacing: '1px' }}
                />
                <Line type="monotone" dataKey="mathematics" stroke="#6366f1" strokeWidth={4} dot={{ r: 4 }} activeDot={{ r: 8 }} animationDuration={1500} />
                <Line type="monotone" dataKey="science" stroke="#10b981" strokeWidth={4} dot={{ r: 4 }} activeDot={{ r: 8 }} animationDuration={1500} />
                <Line type="monotone" dataKey="english" stroke="#f59e0b" strokeWidth={4} dot={{ r: 4 }} activeDot={{ r: 8 }} animationDuration={1500} />
                <Line type="monotone" dataKey="history" stroke="#ec4899" strokeWidth={4} dot={{ r: 4 }} activeDot={{ r: 8 }} animationDuration={1500} />
                <Line type="monotone" dataKey="art" stroke="#8b5cf6" strokeWidth={4} dot={{ r: 4 }} activeDot={{ r: 8 }} animationDuration={1500} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 premium-card p-8 rounded-[2.5rem]">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h4 className="text-lg font-black text-slate-900 tracking-tight">Grade Spectrum</h4>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mt-1">Class Distribution</p>
            </div>
          </div>
          <div className="h-[400px] flex flex-col items-center justify-center">
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={95}
                  paddingAngle={10}
                  dataKey="value"
                  animationDuration={2000}
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} stroke="none" />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgba(0,0,0,0.1)' }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="grid grid-cols-3 gap-3 w-full mt-8">
               {pieData.map((d, i) => (
                 <div key={i} className="flex flex-col items-center p-3 rounded-2xl bg-slate-50 border border-slate-100">
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">{d.name}</span>
                    <span className="text-sm font-black text-slate-900">{d.value}</span>
                 </div>
               ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
