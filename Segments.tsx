
import React, { useMemo, useState } from 'react';
import { db } from '../lib/mockDb';
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip, Legend } from 'recharts';

interface SegmentStat {
  name: string;
  total: number;
  converted: number;
  abandoned: number;
  failed: number;
  cr: string;
  ar: string;
  pfr: string;
}

const Segments: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'device' | 'paymentMethod' | 'userType' | 'city'>('device');
  const [selectedSegment, setSelectedSegment] = useState<SegmentStat | null>(null);
  const sessions = db.sessions;

  const segmentStats = useMemo(() => {
    if (sessions.length === 0) return [];
    
    const groups: Record<string, any> = {};
    sessions.forEach(s => {
      const key = (s as any)[activeTab] || 'unknown';
      if (!groups[key]) groups[key] = { name: key, total: 0, converted: 0, abandoned: 0, failed: 0 };
      groups[key].total++;
      if (s.outcome === 'converted') groups[key].converted++;
      if (s.outcome === 'abandoned') groups[key].abandoned++;
      if (s.outcome === 'payment_failed') groups[key].failed++;
    });

    return Object.values(groups).map(g => ({
      ...g,
      cr: ((g.converted / g.total) * 100).toFixed(1),
      ar: ((g.abandoned / g.total) * 100).toFixed(1),
      pfr: (g.failed / (g.failed + g.converted || 1) * 100).toFixed(1),
    })).sort((a, b) => b.total - a.total);
  }, [sessions, activeTab]);

  const COLORS = ['#6366f1', '#f43f5e', '#10b981', '#f59e0b', '#3b82f6', '#ec4899', '#8b5cf6'];

  return (
    <div className="space-y-8 animate-in fade-in duration-500 relative">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Segment Explorer</h1>
        <p className="text-slate-500">Deep-dive into checkout cohorts to compare performance metrics.</p>
      </div>

      <div className="flex space-x-1 bg-slate-100 p-1.5 rounded-2xl w-fit border border-slate-200">
        {(['device', 'paymentMethod', 'userType', 'city'] as const).map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-6 py-2.5 text-[10px] font-black uppercase tracking-widest rounded-xl transition-all ${
              activeTab === tab ? 'bg-white text-indigo-600 shadow-md border border-slate-200/50' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab.replace('Method', '')}
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead className="bg-slate-50 border-b border-slate-100">
                <tr>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Segment Identity</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Vol</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Conv %</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Aband %</th>
                  <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Fail %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {segmentStats.map((stat, idx) => (
                  <tr 
                    key={stat.name} 
                    onClick={() => setSelectedSegment(stat)}
                    className="hover:bg-slate-50 transition-colors cursor-pointer group"
                  >
                    <td className="px-8 py-5 font-bold text-slate-800 flex items-center">
                       <div className="w-2 h-2 rounded-full mr-4 opacity-40 group-hover:opacity-100 transition-opacity" style={{backgroundColor: COLORS[idx % COLORS.length]}}></div>
                       {stat.name}
                    </td>
                    <td className="px-8 py-5 text-right font-mono text-slate-500 text-xs">{stat.total.toLocaleString()}</td>
                    <td className="px-8 py-5 text-right font-black text-green-600 tracking-tight">{stat.cr}%</td>
                    <td className="px-8 py-5 text-right font-black text-red-600 tracking-tight">{stat.ar}%</td>
                    <td className="px-8 py-5 text-right font-black text-orange-600 tracking-tight">{stat.pfr}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-3xl border border-slate-200 p-8 shadow-sm h-fit sticky top-24">
          <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-8">Cohort Share</h3>
          <div className="h-[320px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentStats}
                  cx="50%"
                  cy="50%"
                  innerRadius={75}
                  outerRadius={110}
                  paddingAngle={8}
                  dataKey="total"
                  stroke="none"
                >
                  {segmentStats.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 25px 50px -12px rgb(0 0 0 / 0.15)', fontSize: '12px', fontWeight: 'bold'}}
                />
                <Legend iconType="circle" wrapperStyle={{paddingTop: '20px'}} />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <p className="text-[10px] text-slate-400 mt-8 text-center font-bold uppercase tracking-widest">Calculated across site total</p>
        </div>
      </div>

      {/* Segment Detail Drawer */}
      {selectedSegment && (
        <>
          <div 
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[60] animate-in fade-in duration-300"
            onClick={() => setSelectedSegment(null)}
          ></div>
          <div className="fixed right-0 top-0 h-full w-full max-w-md bg-white z-[70] shadow-2xl animate-in slide-in-from-right duration-500 p-10 overflow-y-auto">
            <div className="flex justify-between items-center mb-10">
              <span className="text-[10px] font-black text-indigo-600 uppercase tracking-widest px-2 py-1 bg-indigo-50 rounded">Cohort Analysis</span>
              <button 
                onClick={() => setSelectedSegment(null)}
                className="p-2 hover:bg-slate-100 rounded-full transition-colors"
              >
                <svg className="w-6 h-6 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="space-y-10">
              <section>
                <h2 className="text-4xl font-black text-slate-900 mb-2 tracking-tight">{selectedSegment.name}</h2>
                <p className="text-slate-500 font-medium leading-relaxed">Representing {(selectedSegment.total / sessions.length * 100).toFixed(1)}% of total checkout starts.</p>
              </section>

              <div className="grid grid-cols-2 gap-4">
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Conv Rate</p>
                  <p className="text-2xl font-black text-green-600">{selectedSegment.cr}%</p>
                </div>
                <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">Aband Rate</p>
                  <p className="text-2xl font-black text-red-600">{selectedSegment.ar}%</p>
                </div>
              </div>

              <section className="space-y-6">
                <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest border-l-4 border-indigo-600 pl-4">Segment Drivers</h3>
                <div className="space-y-4">
                  {[
                    { label: 'Platform Stability', value: '98.2%', status: 'good' },
                    { label: 'Avg Latency', value: '420ms', status: 'bad' },
                    { label: 'Trust Score', value: '8.4/10', status: 'good' },
                  ].map((item, i) => (
                    <div key={i} className="flex justify-between items-center p-4 bg-white border border-slate-200 rounded-2xl shadow-sm">
                      <span className="text-xs font-bold text-slate-600">{item.label}</span>
                      <div className="flex items-center">
                        <span className={`text-xs font-black mr-2 ${item.status === 'good' ? 'text-green-600' : 'text-red-600'}`}>{item.value}</span>
                        <div className={`w-1.5 h-1.5 rounded-full ${item.status === 'good' ? 'bg-green-500' : 'bg-red-500'}`}></div>
                      </div>
                    </div>
                  ))}
                </div>
              </section>

              <section className="p-8 bg-indigo-600 rounded-3xl text-white relative overflow-hidden">
                <div className="relative z-10">
                  <h4 className="font-bold mb-2">Automated RCA Summary</h4>
                  <p className="text-indigo-100 text-sm leading-relaxed font-medium">The detective identifies high friction for this segment due to unoptimized 3DS redirect cycles and lack of regional payment options.</p>
                  <button className="mt-6 bg-white text-indigo-600 font-black text-xs py-3 px-6 rounded-xl hover:bg-indigo-50 transition-all">
                    Generate Deep RCA
                  </button>
                </div>
                <div className="absolute top-0 right-0 p-4 opacity-10">
                  <svg className="w-24 h-24" fill="currentColor" viewBox="0 0 24 24"><path d="M11 15h2v2h-2zm0-8h2v6h-2zm.99-5C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8z"/></svg>
                </div>
              </section>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default Segments;
