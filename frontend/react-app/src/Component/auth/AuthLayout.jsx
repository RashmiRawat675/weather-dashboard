import React from 'react';

/* Floating weather orbs in background */
const BgOrbs = () => (
  <div className="fixed inset-0 overflow-hidden pointer-events-none" aria-hidden>
    <div className="absolute -top-40 -right-40 w-96 h-96 rounded-full bg-sky-glow/5 blur-3xl animate-pulse-slow" />
    <div className="absolute top-1/2 -left-48 w-80 h-80 rounded-full bg-blue-600/8 blur-3xl animate-pulse-slow delay-300" />
    <div className="absolute -bottom-32 right-1/4 w-72 h-72 rounded-full bg-night-500/15 blur-3xl animate-pulse-slow delay-500" />
    {/* stars */}
    {[...Array(20)].map((_, i) => (
      <div
        key={i}
        className="absolute w-0.5 h-0.5 rounded-full bg-white/30"
        style={{ top: `${Math.random() * 100}%`, left: `${Math.random() * 100}%`, animationDelay: `${Math.random() * 3}s`, animation: `pulse ${2 + Math.random() * 2}s ease-in-out infinite` }}
      />
    ))}
  </div>
);

const AuthLayout = ({ children }) => (
  <div className="min-h-screen flex flex-col items-center justify-center p-4 relative">
    <BgOrbs />

    {/* Logo */}
    <div className="mb-8 text-center animate-fade-up">
      <div className="text-5xl mb-2 animate-float">🌤️</div>
      <h1 className="text-2xl font-bold tracking-tight text-white">
        Weather<span className="text-sky-glow">Dash</span>
      </h1>
      <p className="text-xs text-slate-500 mt-1 tracking-widest uppercase">Your Weather. Your Way.</p>
    </div>

    {/* Card */}
    <div className="w-full max-w-md relative z-10">
      {children}
    </div>

    <p className="mt-8 text-xs text-slate-600 animate-fade-in delay-500">
      © 2024 WeatherDash · Built with MERN Stack
    </p>
  </div>
);

export default AuthLayout;