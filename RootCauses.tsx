
import React, { useMemo, useState } from 'react';
import { db } from '../lib/mockDb';
import { Link } from 'react-router-dom';
import { Insight } from '../types';
import { format } from 'date-fns';

const RootCauses: React.FC = () => {
  const [sort, setSort] = useState('impact');

  const insights = useMemo(() => {
    let list = [...db.insights];
    if (sort === 'impact') {
      list.sort((a, b) => b.impactScore - a.impactScore);
    } else {
      list.sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
    }
    return list;
  }, [sort, db.insights.length]);

  const stats = useMemo(() => {
    const totalImpact = insights.reduce((acc, i) => acc + i.impactScore, 0);
    return {
      sessions: db.sessions.length.toLocaleString(),
      segments: (db.sessions.length > 0 ? 45 : 0),
      anomalies: insights.length,
      recovery: (totalImpact * 1.2).toFixed(1) + '%'
    };
  }, [insights, db.sessions.length]);

  const exportExperiment = (insight: Insight) => {
    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(insight.experimentPlan, null, 2));
    const downloadAnchorNode = document.createElement('a');
    downloadAnchorNode.setAttribute("href", dataStr);
    downloadAnchorNode.setAttribute("download", `experiment_${insight.id}.json`);
    document.body.appendChild(downloadAnchorNode);
    downloadAnchorNode.click();
    downloadAnchorNode.remove();
  };

  return (
    <div className="space-y-10 animate-in slide-in-from-bottom-4 duration-500 pb-20">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-black text-slate-900 tracking-tight">Root Cause Insights</h1>
          <p className="text-slate-500 mt-1 font-medium">Algorithmic identification of friction points in your checkout flow.</p>
        </div>
        <div className="flex items-center bg-white border border-slate-200 p-1 rounded-xl shadow-sm">
          <select 
            className="bg-transparent px-4 py-2 text-sm font-bold text-slate-600 focus:outline-none appearance-none cursor-pointer pr-10 relative"
            style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' fill=\'none\' viewBox=\'0 0 24 24\' stroke=\'%2364748b\'%3E%3Cpath stroke-linecap=\'round\' stroke-linejoin=\'round\' stroke-width=\'2\' d=\'M19 9l-7 7-7-7\' /%3E%3C/svg%3E")', backgroundRepeat: 'no-repeat', backgroundPosition: 'right 12px center', backgroundSize: '16px' }}
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="impact">Sort by Impact</option>
            <option value="newest">Sort by Newest</option>
          </select>
        </div>
      </div>

      {/* Summary Dummy Tiles */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Sessions Analyzed', value: stats.sessions, icon: '📊', color: 'indigo' },
          { label: 'Segments Scanned', value: stats.segments, icon: '🔍', color: 'blue' },
          { label: 'Anomalies Found', value: stats.anomalies, icon: '🚨', color: 'red' },
          { label: 'Predicted Recovery', value: stats.recovery, icon: '📈', color: 'green' },
        ].map((tile, i) => (
          <div key={i} className="bg-white border border-slate-100 p-5 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
            <div className="flex items-center space-x-3 mb-2">
              <span className="text-lg">{tile.icon}</span>
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">{tile.label}</p>
            </div>
            <p className={`text-2xl font-black text-slate-900`}>{tile.value}</p>
          </div>
        ))}
      </div>

      {insights.length === 0 ? (
        <div className="text-center py-24 bg-white rounded-3xl border-2 border-dashed border-slate-200">
          <div className="bg-slate-50 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <p className="text-slate-500 font-medium">No insights computed yet.</p>
          <p className="text-slate-400 text-sm mt-1">Seed demo data to let the detective find some issues.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-8">
          {insights.map(insight => (
            <div key={insight.id} className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all group border-l-[6px] border-l-red-500">
              <div className="p-8 md:p-10">
                <div className="flex flex-col md:flex-row justify-between gap-10">
                  <div className="flex-grow space-y-6">
                    <div className="flex items-center space-x-4">
                      <span className="bg-red-50 text-red-600 text-[10px] font-black px-3 py-1.5 rounded-lg tracking-widest uppercase border border-red-100">Anomaly Detected</span>
                      <span className="text-slate-400 text-xs font-bold">{format(insight.createdAt, 'MMM dd, yyyy')}</span>
                    </div>
                    
                    <h2 className="text-3xl font-black text-slate-900 group-hover:text-indigo-600 transition-colors leading-tight">
                      {insight.title}
                    </h2>
                    
                    <div className="space-y-4">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Core Evidence</p>
                      <ul className="space-y-3">
                        {insight.evidence.map((point, idx) => (
                          <li key={idx} className="flex items-start text-slate-600">
                            <div className="w-1.5 h-1.5 rounded-full bg-indigo-500 mt-2 mr-4 flex-shrink-0"></div>
                            <span className="text-sm font-medium leading-relaxed">{point}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 flex flex-wrap gap-3">
                      {insight.recommendedFixes.map((fix, idx) => (
                        <div key={idx} className="bg-emerald-50 text-emerald-700 border border-emerald-100 px-4 py-2 rounded-xl text-xs font-bold flex items-center shadow-sm">
                          <svg className="w-4 h-4 mr-2.5 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          {fix}
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col justify-between items-end md:w-72 border-t md:border-t-0 md:border-l border-slate-100 pt-8 md:pt-0 md:pl-10">
                    <div className="text-right">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Site Impact</p>
                      <p className="text-5xl font-black text-red-600 tracking-tighter">-{insight.impactScore.toFixed(2)}%</p>
                      <p className="text-[10px] text-slate-400 font-black uppercase mt-1">Conversion Loss</p>
                    </div>

                    <div className="flex flex-col gap-3 w-full mt-10">
                      <Link 
                        to={`/root-causes/${insight.id}`}
                        className="w-full bg-[#0f172a] text-white text-sm font-black py-4 px-6 rounded-2xl text-center hover:bg-slate-800 transition-all shadow-lg shadow-slate-200 active:scale-[0.98]"
                      >
                        Drill Down
                      </Link>
                      <button 
                        onClick={() => exportExperiment(insight)}
                        className="w-full bg-white text-slate-700 border border-slate-200 text-sm font-black py-4 px-6 rounded-2xl text-center hover:bg-slate-50 transition-all flex items-center justify-center shadow-sm active:scale-[0.98]"
                      >
                        <svg className="w-4 h-4 mr-2.5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                        </svg>
                        Get Plan
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default RootCauses;
