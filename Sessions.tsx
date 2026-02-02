
import React, { useState, useMemo } from 'react';
import { db } from '../lib/mockDb';
import { format } from 'date-fns';

const Sessions: React.FC = () => {
  const [selectedSessionId, setSelectedSessionId] = useState<string | null>(null);
  const [page, setPage] = useState(0);
  const pageSize = 50;

  const sessions = db.sessions;
  const paginatedSessions = useMemo(() => {
    return sessions.slice(page * pageSize, (page + 1) * pageSize);
  }, [sessions, page]);

  const selectedSession = sessions.find(s => s.id === selectedSessionId);
  const sessionEvents = db.events.filter(e => e.sessionId === selectedSessionId).sort((a, b) => a.ts.getTime() - b.ts.getTime());

  return (
    <div className="flex h-[calc(100vh-12rem)] gap-8 animate-in fade-in duration-500">
      <div className="flex-1 bg-white rounded-3xl border border-slate-200 overflow-hidden flex flex-col shadow-sm">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <h3 className="font-bold text-slate-800">Recent Sessions</h3>
          <div className="flex items-center space-x-2">
            <button 
              disabled={page === 0}
              onClick={() => setPage(p => p - 1)}
              className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
            </button>
            <span className="text-xs font-bold text-slate-500">Page {page + 1}</span>
            <button 
              disabled={(page + 1) * pageSize >= sessions.length}
              onClick={() => setPage(p => p + 1)}
              className="p-1 rounded hover:bg-slate-100 disabled:opacity-30"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
            </button>
          </div>
        </div>
        <div className="overflow-y-auto flex-grow">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 border-b border-slate-100 sticky top-0">
              <tr>
                <th className="px-6 py-3 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Session ID</th>
                <th className="px-6 py-3 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Started At</th>
                <th className="px-6 py-3 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Device</th>
                <th className="px-6 py-3 font-bold text-slate-400 uppercase tracking-widest text-[10px]">Outcome</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {paginatedSessions.map(s => (
                <tr 
                  key={s.id} 
                  onClick={() => setSelectedSessionId(s.id)}
                  className={`cursor-pointer transition-colors ${selectedSessionId === s.id ? 'bg-indigo-50' : 'hover:bg-slate-50'}`}
                >
                  <td className="px-6 py-4 font-mono text-slate-600">{s.id}</td>
                  <td className="px-6 py-4 text-slate-500">{format(s.startedAt, 'MMM dd, HH:mm:ss')}</td>
                  <td className="px-6 py-4">
                    <span className="px-2 py-1 rounded-md bg-slate-100 text-slate-600 text-[10px] font-bold uppercase">{s.device}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 rounded-md text-[10px] font-bold uppercase ${
                      s.outcome === 'converted' ? 'bg-green-100 text-green-700' : 
                      s.outcome === 'abandoned' ? 'bg-slate-200 text-slate-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {s.outcome.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="w-96 bg-white rounded-3xl border border-slate-200 shadow-sm overflow-y-auto">
        {selectedSession ? (
          <div className="p-8 animate-in slide-in-from-right-4 duration-300">
            <h3 className="font-bold text-slate-900 text-xl mb-6">Session Timeline</h3>
            <div className="space-y-8 relative">
              <div className="absolute left-3 top-2 bottom-2 w-0.5 bg-slate-100"></div>
              {sessionEvents.map((event, idx) => (
                <div key={event.id} className="relative flex items-start space-x-6">
                  <div className={`w-6 h-6 rounded-full flex-shrink-0 z-10 flex items-center justify-center ${
                    event.type === 'conversion' ? 'bg-green-500 shadow-lg shadow-green-100' :
                    event.type === 'failure' ? 'bg-red-500' : 'bg-indigo-600'
                  }`}>
                    <div className="w-2 h-2 rounded-full bg-white"></div>
                  </div>
                  <div>
                    <p className="text-sm font-bold text-slate-800 uppercase tracking-tight">{event.type.replace('_', ' ')}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{format(event.ts, 'HH:mm:ss.SSS')}</p>
                    {event.meta && Object.keys(event.meta).length > 0 && (
                      <div className="mt-2 bg-slate-50 p-2 rounded-lg border border-slate-100">
                         <pre className="text-[10px] text-slate-500 font-mono">{JSON.stringify(event.meta, null, 2)}</pre>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="mt-12 pt-8 border-t border-slate-100">
              <h4 className="font-bold text-slate-900 text-sm mb-4 uppercase tracking-widest">Metadata</h4>
              <div className="grid grid-cols-2 gap-y-4">
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">User Type</p>
                  <p className="text-sm font-medium text-slate-700">{selectedSession.userType}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">City</p>
                  <p className="text-sm font-medium text-slate-700">{selectedSession.city}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Gateway</p>
                  <p className="text-sm font-medium text-slate-700">{selectedSession.gateway || 'N/A'}</p>
                </div>
                <div>
                  <p className="text-[10px] text-slate-400 uppercase">Cart Value</p>
                  <p className="text-sm font-medium text-slate-700">₹{selectedSession.cartValue}</p>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="h-full flex flex-col items-center justify-center p-8 text-center">
            <div className="w-12 h-12 bg-slate-50 rounded-full flex items-center justify-center mb-4">
              <svg className="w-6 h-6 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 15l-2 5L9 9l11 4-5 2zm0 0l5 5M7.188 2.239l.777 2.897M5.136 7.965l-2.898-.777M13.95 4.05l-2.122 2.122m-5.657 5.656l-2.12 2.122" /></svg>
            </div>
            <p className="text-slate-400 text-sm">Select a session from the list to view the detailed event timeline.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sessions;
