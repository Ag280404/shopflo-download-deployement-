
import React from 'react';
import { Link, useLocation } from 'react-router-dom';

interface HeaderProps {
  onSeed: () => void;
  isSeedLoading: boolean;
}

const Header: React.FC<HeaderProps> = ({ onSeed, isSeedLoading }) => {
  const location = useLocation();

  const navItems = [
    { name: 'Dashboard', path: '/' },
    { name: 'Root Causes', path: '/root-causes' },
    { name: 'Segments', path: '/segments' },
    { name: 'Sessions', path: '/sessions' },
  ];

  return (
    <header className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-200">
      <div className="container mx-auto px-4 py-3 flex items-center justify-between">
        <Link to="/" className="flex items-center space-x-3 group">
          <div className="flex items-center space-x-2">
            {/* Shopflo-style Icon */}
            <svg width="28" height="28" viewBox="0 0 40 40" fill="none" xmlns="http://www.w3.org/2000/svg" className="transition-transform group-hover:scale-105">
              <rect x="6.51367" y="20.3066" width="18" height="8" rx="4" transform="rotate(-45 6.51367 20.3066)" fill="black"/>
              <rect x="15" y="28.793" width="18" height="8" rx="4" transform="rotate(-45 15 28.793)" fill="black"/>
            </svg>
            {/* Shopflo-style Text Logo */}
            <div className="flex flex-col">
              <span className="text-2xl font-black tracking-tighter text-black leading-none">shopflo</span>
              <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest leading-none mt-1">Detective</span>
            </div>
          </div>
        </Link>

        <nav className="hidden md:flex items-center space-x-1">
          {navItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`px-4 py-2 rounded-full text-sm font-bold transition-colors ${
                location.pathname === item.path
                  ? 'bg-indigo-50 text-indigo-700'
                  : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {item.name}
            </Link>
          ))}
        </nav>

        <div className="flex items-center space-x-3">
          <button
            onClick={onSeed}
            disabled={isSeedLoading}
            className="hidden sm:inline-flex items-center px-4 py-2 border border-slate-300 rounded-lg text-sm font-bold text-slate-700 bg-white hover:bg-slate-50 transition-colors disabled:opacity-50 shadow-sm"
          >
            {isSeedLoading ? (
              <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-slate-500" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              <svg className="mr-2 h-4 w-4 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            )}
            Seed Demo Data
          </button>
          <div className="h-8 w-8 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center shadow-lg">
            <span className="text-[10px] font-black text-white">JD</span>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
