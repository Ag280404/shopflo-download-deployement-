
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Dashboard from './pages/Dashboard';
import RootCauses from './pages/RootCauses';
import RootCauseDetail from './pages/RootCauseDetail';
import Segments from './pages/Segments';
import Sessions from './pages/Sessions';
import Header from './components/Header';
import { seedDemoData } from './services/seedService';
import { recomputeInsights } from './services/insightEngine';
import { db } from './lib/mockDb';

const App: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    const init = async () => {
      // Auto-seed a small amount if empty to show functionality immediately
      if (db.sessions.length === 0) {
        setLoading(true);
        await seedDemoData(100); // 100 is enough to trigger sensitive RCA
        await recomputeInsights();
        setLoading(false);
      }
      setInitialized(true);
    };
    init();
  }, []);

  const handleSeed = async () => {
    setLoading(true);
    await seedDemoData(2000); // Standard full demo size
    await recomputeInsights();
    setLoading(false);
    window.location.reload();
  };

  if (!initialized) return null;

  return (
    <Router>
      <div className="min-h-screen flex flex-col">
        <Header onSeed={handleSeed} isSeedLoading={loading} />
        <main className="flex-grow container mx-auto px-4 py-8">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/root-causes" element={<RootCauses />} />
            <Route path="/root-causes/:id" element={<RootCauseDetail />} />
            <Route path="/segments" element={<Segments />} />
            <Route path="/sessions" element={<Sessions />} />
          </Routes>
        </main>
        <footer className="bg-white border-t py-6 text-center text-slate-500 text-sm">
          Drop-off Detective &copy; 2024. All rights reserved. Built with Gemini AI.
        </footer>
      </div>
    </Router>
  );
};

export default App;
