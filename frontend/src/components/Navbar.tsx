'use client';

import React from 'react';
import Link from 'next/link';
import { Shield, Sparkles, FlaskConical } from 'lucide-react';

export default function Navbar() {
  const scrollToWaitlist = () => {
    const el = document.getElementById('waitlist-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <header className="sticky top-4 z-50 w-full px-4 sm:px-6 pointer-events-none">
      <div className="max-w-4xl mx-auto h-14 rounded-2xl glass-card border border-white/10 px-4 sm:px-6 flex items-center justify-between pointer-events-auto shadow-2xl backdrop-blur-xl">
        {/* Logo */}
        <Link href="/" className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500/25 to-cyan-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shadow-sm">
            <Shield className="w-4 h-4" />
          </div>
          <div className="flex items-center gap-2">
            <span className="font-extrabold text-base tracking-tight text-white">InvinShield</span>
            <span className="text-[10px] uppercase font-mono tracking-wider px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hidden sm:inline-block">
              Zero-Challenge
            </span>
          </div>
        </Link>

        {/* Right side */}
        <div className="flex items-center gap-3">
          <Link
            href="/demo"
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-mono text-slate-300 hover:text-emerald-400 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 transition-all"
          >
            <FlaskConical className="w-3.5 h-3.5" />
            <span>Live Demo</span>
          </Link>

          <button
            onClick={scrollToWaitlist}
            className="flex items-center gap-1.5 px-4 py-1.5 text-xs font-bold rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 uppercase tracking-wider transition-all shadow-md shadow-emerald-500/20 active:scale-95 cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Join Waitlist</span>
          </button>
        </div>
      </div>
    </header>
  );
}
