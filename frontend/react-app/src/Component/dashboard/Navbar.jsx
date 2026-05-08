import React, { useState } from 'react';
import { useAuth }          from '../../Context/AuthContext';

const Navbar = ({ onAddCity }) => {
  const { user, logout }        = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <nav className="navbar">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center gap-2.5">
          <span className="text-2xl">🌤️</span>
          <span className="text-base font-bold text-white tracking-tight">
            Weather<span className="text-sky-glow">Dash</span>
          </span>
        </div>

        {/* Desktop right side */}
        <div className="hidden sm:flex items-center gap-3">
          <button
            onClick={onAddCity}
            className="flex items-center gap-2 px-4 py-2 rounded-xl bg-sky-glow/10 hover:bg-sky-glow/20 border border-sky-glow/20 text-sky-glow text-sm font-medium transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <span className="text-base">+</span> City Add Karein
          </button>

          <div className="flex items-center gap-2 px-3 py-2 rounded-xl bg-white/5 border border-white/8">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-sky-glow to-blue-500 flex items-center justify-center text-xs font-bold text-night-950">
              {user?.name?.[0]?.toUpperCase() || 'U'}
            </div>
            <span className="text-sm text-slate-300 font-medium max-w-[120px] truncate">{user?.name}</span>
          </div>

          <button
            onClick={logout}
            className="px-3 py-2 rounded-xl text-sm text-slate-500 hover:text-red-400 border border-white/8 hover:border-red-500/30 transition-all duration-200"
          >
            Logout
          </button>
        </div>

        {/* Mobile hamburger */}
        <button
          className="sm:hidden p-2 rounded-lg text-slate-400 hover:text-white transition-colors"
          onClick={() => setMenuOpen(m => !m)}
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            {menuOpen
              ? <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              : <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />}
          </svg>
        </button>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="sm:hidden mt-3 pt-3 border-t border-white/8 space-y-2 animate-slide-down">
          <div className="flex items-center gap-2 px-1 py-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-sky-glow to-blue-500 flex items-center justify-center text-sm font-bold text-night-950">
              {user?.name?.[0]?.toUpperCase()}
            </div>
            <div>
              <p className="text-sm font-medium text-white">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.email}</p>
            </div>
          </div>
          <button
            onClick={() => { onAddCity(); setMenuOpen(false); }}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-sky-glow bg-sky-glow/8 hover:bg-sky-glow/15 transition-colors"
          >
            + City Add Karein
          </button>
          <button
            onClick={logout}
            className="w-full text-left px-3 py-2.5 rounded-xl text-sm text-red-400 hover:bg-red-500/8 transition-colors"
          >
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;