
import React, { useMemo } from 'react';
import { db } from '../lib/mockDb';
import KPI from '../components/KPI';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { format, subDays } from 'date-fns';
import CopilotChat from '../components/CopilotChat';

const Dashboard: React.FC = () => {
  const sessions = db.sessions;
  const insights = db.insights;

  const stats = useMemo(() => {
    if (sessions.length === 0) return null;
    const total = sessions.length;
    const converted = sessions.filter(s => s.outcome === 'converted').length;
    const abandoned = sessions.filter(s => s.outcome === 'abandoned').length;
    const failed = sessions.filter(s => s.outcome === 'payment_failed').length;
    const prepaid = sessions.filter(s => s.prepaid).length;
    const totalValue = sessions.reduce((acc, s) => acc + s.orderValue, 0);

    return {
      starts: total,
      cr: ((converted / total) * 100).toFixed(1),
      ar: ((abandoned / total) * 100).toFixed(1),
      pfr: (failed / (failed + converted || 1) * 100).toFixed(1),
      prepaidShare: ((prepaid / total) * 100).toFixed(1),
      aov: Math.round(totalValue / (converted || 1)),
      latency: 420,
      rto: 4.2
    };
  }, [sessions]);

  const trendData = useMemo(() => {
    const last14Days = Array.from({ length: 14 }).map((_, i) => {
      const date = subDays(new Date(), i);
      const daySessions = sessions.filter(s => format(s.startedAt, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd'));
      const total = daySessions.length;
      const converted = daySessions.filter(s => s.outcome === 'converted').length;
      const abandoned = daySessions.filter(s => s.outcome === 'abandoned').length;
      const failed = daySessions.filter(s => s.outcome === 'payment_failed').length;
      
      return {
        date: format(date, 'MMM dd'),
        cr: total ? Number(((converted / total) * 100).toFixed(1)) : 0,
        ar: total ? Number(((abandoned / total) * 100).toFixed(1)) : 0,
        pfr: (failed + converted) ? Number(((failed / (failed + converted)) * 100).toFixed(1)) : 0,
      };
    }).reverse();
    return last14Days;
  }, [sessions]);

  if (!stats) {
    return (
      <div className="flex flex-col items-center justify-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
        <svg className="w-16 h-16 text-slate-300 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
        </svg>
        <h2 className="text-xl font-semibold text-slate-700">No Data Detected</h2>
        <p className="text-slate-500 mt-2 text-center max-w-sm">Use the "Seed Demo Data" button in the top right to populate your dashboard with realistic checkout analytics.</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Checkout Performance</h1>
          <p className="text-slate-500">Real-time health of your checkout funnel across all platforms.</p>
        </div>
        <div className="bg-white border border-slate-200 px-4 py-2 rounded-lg flex items-center space-x-2 text-sm font-medium text-slate-600 shadow-sm">
          <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
          <span>Live Tracking</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 xl:grid-cols-8 gap-4">
        <KPI label="Checkout Starts" value={stats.starts} change={2.4} />
        <KPI label="Conversion %" value={stats.cr} suffix="%" change={-1.2} />
        <KPI label="Abandonment %" value={stats.ar} suffix="%" change={3.1} />
        <KPI label="Pay Failure %" value={stats.pfr} suffix="%" change={0.8} />
        <KPI label="Prepaid Share" value={stats.prepaidShare} suffix="%" change={5.2} />
        <KPI label="AOV" value={stats.aov} prefix="₹" change={-0.5} />
        <KPI label="Avg Latency" value={stats.latency} suffix="ms" change={12.5} />
        <KPI label="RTO Risk %" value={stats.rto} suffix="%" change={-2.1} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black mb-8 text-slate-900 tracking-tight">Conversion & Abandonment Trend</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={trendData}>
                <defs>
                  <linearGradient id="colorCR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4f46e5" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#4f46e5" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorAR" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.1}/>
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <Tooltip 
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                />
                <Area type="monotone" dataKey="cr" name="Conversion Rate" stroke="#4f46e5" fillOpacity={1} fill="url(#colorCR)" strokeWidth={4} />
                <Area type="monotone" dataKey="ar" name="Abandonment Rate" stroke="#f43f5e" fillOpacity={1} fill="url(#colorAR)" strokeWidth={4} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-sm">
          <h3 className="text-lg font-black mb-8 text-slate-900 tracking-tight">Payment Failure Analysis</h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={trendData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="date" axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <YAxis axisLine={false} tickLine={false} tick={{fill: '#94a3b8', fontSize: 10, fontWeight: 'bold'}} />
                <Tooltip 
                  cursor={{fill: '#f8fafc'}}
                  contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                />
                <Bar dataKey="pfr" name="Payment Failure Rate" fill="#6366f1" radius={[6, 6, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 pb-12">
        <div className="xl:col-span-2 bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="px-8 py-5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="font-black text-slate-900 uppercase tracking-widest text-xs">Top Detected Anomalies</h3>
            <span className="text-[10px] text-indigo-600 font-black uppercase tracking-wider bg-indigo-50 px-2 py-1 rounded-lg">Real-time RCA</span>
          </div>
          <div className="divide-y divide-slate-100">
            {insights.slice(0, 4).map(insight => (
              <div key={insight.id} className="p-8 flex items-start space-x-6 hover:bg-slate-50 transition-colors">
                <div className="p-3 rounded-xl bg-red-50 text-red-600 flex-shrink-0 border border-red-100 shadow-sm">
                  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                </div>
                <div className="flex-grow">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-black text-slate-900 tracking-tight">{insight.title}</h4>
                    <span className="text-sm font-black text-red-600">-{insight.impactScore.toFixed(2)}% Loss</span>
                  </div>
                  <p className="text-slate-500 text-sm leading-relaxed font-medium">{insight.evidence[0]}</p>
                  <div className="mt-4 flex items-center space-x-3">
                    <span className="text-[10px] bg-slate-100 text-slate-600 px-2.5 py-1 rounded-lg font-black uppercase tracking-widest">{insight.segmentName}</span>
                    <span className="text-[10px] bg-indigo-50 text-indigo-600 px-2.5 py-1 rounded-lg font-black uppercase tracking-widest border border-indigo-100">Auto-Detected</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-1">
          <CopilotChat />
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
