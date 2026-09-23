'use client';

import React from 'react';
import { Shield, Lock, Terminal, Cpu } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="border-t border-white/5 bg-[#05080e] py-12 text-slate-400 text-xs">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-center justify-between gap-6">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-400" />
          <span className="font-semibold text-white">InvinShield</span>
          <span className="text-slate-500">• Invisible Bot Blocker</span>
        </div>

        <div className="flex flex-wrap items-center gap-6 text-slate-400">
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Terminal className="w-3.5 h-3.5 text-cyan-400" />
            <span>Next.js Frontend</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Cpu className="w-3.5 h-3.5 text-purple-400" />
            <span>PHP Core Engine</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[11px]">
            <Lock className="w-3.5 h-3.5 text-emerald-400" />
            <span>Zero Tracking Privacy</span>
          </div>
        </div>

        <div className="text-slate-600 font-mono text-[11px]">
          &copy; {new Date().getFullYear()} InvinShield Inc. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
