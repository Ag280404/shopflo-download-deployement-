
import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { db } from '../lib/mockDb';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const RootCauseDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const insight = db.insights.find(i => i.id === id);

  if (!insight) {
    return (
      <div className="text-center py-20 flex flex-col items-center">
        <div className="bg-slate-100 p-4 rounded-full mb-4">
          <svg className="w-12 h-12 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.172 9.172a4 4 0 015.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        </div>
        <p className="text-slate-500 font-medium">Insight not found or was deleted.</p>
        <button onClick={() => navigate('/root-causes')} className="bg-indigo-600 text-white font-bold px-6 py-2 rounded-xl mt-6">Back to List</button>
      </div>
    );
  }

  const chartData = [
    { name: 'Baseline', value: Number(insight.baselineMetric.toFixed(1)) },
    { name: 'Segment', value: Number(insight.segmentMetric.toFixed(1)) },
  ];

  const exportExperiment = () => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(insight.experimentPlan, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `experiment_${insight.id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="max-w-6xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-2 duration-500">
      <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-widest text-slate-400">
        <button onClick={() => navigate('/root-causes')} className="hover:text-indigo-600 transition-colors">Root Causes</button>
        <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
        <span className="text-slate-600 truncate max-w-xs">{insight.title}</span>
      </div>

      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        {/* Header Section */}
        <div className="p-8 border-b border-slate-100 bg-slate-50/50">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
            <div>
              <h1 className="text-3xl font-extrabold text-slate-900 mb-4 tracking-tight">{insight.title}</h1>
              <div className="flex flex-wrap gap-2">
                <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-lg text-xs font-extrabold uppercase tracking-wide border border-indigo-200">Cohort: {insight.segmentName}</span>
                <span className="bg-red-100 text-red-700 px-3 py-1 rounded-lg text-xs font-extrabold uppercase tracking-wide border border-red-200">Lift: +{(insight.segmentMetric - insight.baselineMetric).toFixed(1)}%</span>
              </div>
            </div>
            <div className="flex items-center space-x-4">
               <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impact Score</p>
                  <p className="text-2xl font-black text-slate-900">{insight.impactScore.toFixed(2)}</p>
               </div>
            </div>
          </div>
        </div>

        <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-10">
            {/* Top Drivers / Feature Importance */}
            <section>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6 border-l-4 border-indigo-600 pl-4">Top Friction Drivers</h3>
              <div className="space-y-4">
                {insight.topDrivers.map((driver, idx) => (
                  <div key={idx} className="space-y-1">
                    <div className="flex justify-between text-xs font-bold text-slate-600 mb-1">
                      <span>{driver.feature}</span>
                      <span className="text-indigo-600">{driver.score.toFixed(0)}% correlation</span>
                    </div>
                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                      <div 
                        className="bg-indigo-600 h-full rounded-full transition-all duration-1000 ease-out" 
                        style={{ width: `${driver.score}%` }}
                      ></div>
                    </div>
                  </div>
                ))}
              </div>
              <p className="text-[10px] text-slate-400 mt-4 italic font-medium">Heuristic calculated based on attribute concentration in abandoned sessions vs site baseline.</p>
            </section>

            {/* Evidence & Logic */}
            <section className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Evidence Log</h4>
                <div className="space-y-3">
                  {insight.evidence.map((e, idx) => (
                    <div key={idx} className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-start group hover:bg-white hover:border-indigo-200 transition-all">
                      <span className="bg-slate-200 group-hover:bg-indigo-600 group-hover:text-white text-slate-600 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mr-4 flex-shrink-0 transition-colors">{idx + 1}</span>
                      <p className="text-sm text-slate-700 leading-relaxed font-medium">{e}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Baseline Variance</h4>
                <div className="h-[220px] bg-slate-50/50 rounded-2xl p-4 border border-slate-100">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData} margin={{ top: 20, right: 30, left: 0, bottom: 0 }}>
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 11, fontWeight: 'bold'}} />
                      <YAxis hide />
                      <Tooltip 
                        cursor={{fill: 'transparent'}}
                        contentStyle={{borderRadius: '16px', border: 'none', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)'}}
                      />
                      <Bar dataKey="value" radius={[12, 12, 12, 12]} barSize={48} label={{ position: 'top', fill: '#1e293b', fontSize: 12, fontWeight: 'bold', formatter: (val: any) => `${val}%` }}>
                        {chartData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={index === 0 ? '#94a3b8' : '#f43f5e'} />
                        ))}
                      </Bar>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar - Experiment Plan */}
          <div className="space-y-6">
            <div className="bg-slate-900 rounded-3xl p-8 text-white relative shadow-2xl shadow-indigo-100 overflow-hidden">
              <div className="absolute top-0 right-0 w-32 h-32 bg-indigo-500/10 rounded-full -mr-16 -mt-16 blur-3xl"></div>
              <div className="relative z-10">
                <div className="bg-indigo-500 w-10 h-10 rounded-xl flex items-center justify-center mb-6 shadow-lg shadow-indigo-500/20">
                  <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg>
                </div>
                <h3 className="text-xl font-black mb-3 leading-tight tracking-tight">Experiment Strategy</h3>
                <p className="text-slate-400 text-sm mb-8 leading-relaxed font-medium">Auto-generated technical specification for an A/B test variant to mitigate this drop-off.</p>
                
                <div className="space-y-5 mb-10">
                  <div className="flex justify-between items-center text-[10px] border-b border-white/10 pb-3">
                    <span className="text-slate-500 font-bold uppercase tracking-widest">Primary Metric</span>
                    <span className="font-bold text-indigo-400 uppercase tracking-widest">{insight.experimentPlan.primaryMetric}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] border-b border-white/10 pb-3">
                    <span className="text-slate-500 font-bold uppercase tracking-widest">Runtime</span>
                    <span className="font-bold text-white uppercase tracking-widest">{insight.experimentPlan.runtimeDays} Days</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] border-b border-white/10 pb-3">
                    <span className="text-slate-500 font-bold uppercase tracking-widest">Confidence</span>
                    <span className="font-bold text-green-400 uppercase tracking-widest">High (95%)</span>
                  </div>
                </div>

                <button 
                  onClick={exportExperiment}
                  className="w-full bg-white text-slate-900 font-black py-4 px-4 rounded-2xl transition-all hover:bg-indigo-50 active:scale-[0.97] flex items-center justify-center shadow-lg shadow-white/5"
                >
                  <svg className="w-5 h-5 mr-3 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  Export Experiment JSON
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-3xl p-6">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Implementation Specs</h4>
              <div className="bg-slate-900 rounded-2xl p-4 max-h-[300px] overflow-y-auto scrollbar-hide">
                <pre className="text-[10px] font-mono text-indigo-300 leading-relaxed">
                  {JSON.stringify(insight.experimentPlan, null, 2)}
                </pre>
              </div>
            </div>
          </div>
        </div>
        
        {/* Footer Fixes */}
        <div className="px-8 py-10 border-t border-slate-100 bg-slate-50/30">
           <h3 className="text-sm font-black text-slate-900 uppercase tracking-widest mb-6">Immediate Action Items</h3>
           <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {insight.recommendedFixes.map((fix, idx) => (
                <div key={idx} className="flex items-start p-5 bg-white border border-slate-200 rounded-2xl shadow-sm hover:border-indigo-400 transition-colors group">
                  <div className="bg-green-100 p-2 rounded-lg mr-4 group-hover:bg-green-500 transition-colors">
                    <svg className="w-4 h-4 text-green-600 group-hover:text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                  </div>
                  <p className="text-sm font-bold text-slate-700 leading-tight pt-1">{fix}</p>
                </div>
              ))}
           </div>
        </div>
      </div>
    </div>
  );
};

export default RootCauseDetail;
