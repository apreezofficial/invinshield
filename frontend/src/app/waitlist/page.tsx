'use client';

import React from 'react';
import { Shield, Sparkles, ArrowRight, CheckCircle2, Zap, Code2, Lock, Terminal, Cpu, ChevronRight } from 'lucide-react';
import CursorTelemetryCanvas from '@/components/CursorTelemetryCanvas';
import CaptchaDuel from '@/components/CaptchaDuel';
import LiveThreatConsole from '@/components/LiveThreatConsole';
import HolographicWaitlistCard from '@/components/HolographicWaitlistCard';

export default function WaitlistPage() {
  const scrollToForm = () => {
    const el = document.getElementById('waitlist-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative overflow-hidden cyber-grid min-h-screen">
      {/* Top ambient spotlight glow */}
      <div className="spotlight-top"></div>

      {/* Hero Section */}
      <section className="relative z-10 pt-16 sm:pt-24 pb-16 px-4 sm:px-6 max-w-5xl mx-auto text-center">
        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full laser-pill text-emerald-400 text-xs font-mono mb-8 backdrop-blur-md">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          <span>Zero-Challenge Architecture • npm i github:apreezofficial/invinshield</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-7xl lg:text-8xl font-black text-white tracking-tighter leading-[1.04]">
          Stop punishing <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
            real humans.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
          The invisible bot blocker that eliminates physical challenges entirely. 
          0 clicks. 0 puzzles. 0ms friction. Silently intercepts AI scrapers and botnets.
        </p>

        {/* Interactive Biometric Cursor Canvas (Doing Cool) */}
        <div className="max-w-4xl mx-auto">
          <CursorTelemetryCanvas />
        </div>

        {/* Hero CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <button
            onClick={scrollToForm}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-2xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-2xl shadow-emerald-500/25 active:scale-95 transition-all cursor-pointer"
          >
            <span>Get Founding VIP Pass</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="#captcha-duel"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 rounded-2xl bg-slate-900/80 hover:bg-slate-800 border border-white/10 text-slate-300 font-semibold text-xs uppercase tracking-wider transition-all"
          >
            <span>Try The Captcha Duel</span>
            <ChevronRight className="w-4 h-4" />
          </a>
        </div>

        {/* Key Metrics Counter Strip */}
        <div className="mt-16 pt-8 border-t border-white/[0.06] grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-emerald-400">0 ms</div>
            <div className="text-xs text-slate-400 mt-1 font-mono uppercase">User Friction</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-white">0</div>
            <div className="text-xs text-slate-400 mt-1 font-mono uppercase">Crosswalk Puzzles</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-cyan-400">+14.8%</div>
            <div className="text-xs text-slate-400 mt-1 font-mono uppercase">Checkout Recovery</div>
          </div>
          <div>
            <div className="text-3xl sm:text-4xl font-black font-mono text-purple-400">&lt; 1 ms</div>
            <div className="text-xs text-slate-400 mt-1 font-mono uppercase">Core Engine Latency</div>
          </div>
        </div>
      </section>

      {/* Interactive Captcha Duel: Legacy Nightmare vs InvinShield Ghost Pass */}
      <div id="captcha-duel">
        <CaptchaDuel />
      </div>

      {/* Real-time Threat Traffic Stream Console */}
      <LiveThreatConsole />

      {/* Developer Experience: Simple ASF */}
      <section className="py-20 border-t border-white/[0.06] relative">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-12">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono uppercase tracking-wider mb-3">
              <Code2 className="w-3.5 h-3.5" /> Simple ASF Integration
            </div>
            <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
              One Line on Frontend. One Call on Your Server.
            </h2>
            <p className="mt-2 text-slate-400 text-sm">
              Zero dependencies. Install via <code className="text-emerald-400">npm install github:apreezofficial/invinshield</code> and drop into any HTML, React, Next.js, or Express form.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Frontend */}
            <div className="rounded-3xl glass-card border border-white/10 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/80 border-b border-white/10 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Frontend (Next.js / React)
                </span>
                <span className="text-[10px] text-emerald-400">Zero Challenge DOM</span>
              </div>
              <pre className="p-5 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
{`import { InvinShield } from 'invinshield/react';

export default function CheckoutForm() {
  return (
    <form onSubmit={handleOrder}>
      {/* 100% Invisible passive telemetry */}
      <InvinShield siteKey="invin_pk_live_xxxx" />

      <input name="email" type="email" />
      <button type="submit">Place Order (0ms friction)</button>
    </form>
  );
}`}
              </pre>
            </div>

            {/* Backend Node / Next.js */}
            <div className="rounded-3xl glass-card border border-white/10 overflow-hidden shadow-2xl">
              <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/80 border-b border-white/10 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-purple-400" />
                  Backend (Next.js / Node / Express)
                </span>
                <span className="text-[10px] text-purple-400">&lt; 1ms check</span>
              </div>
              <pre className="p-5 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
{`import { verifyRequest } from 'invinshield';

export async function POST(req: Request) {
  // Verify invisible token in < 1ms
  const result = await verifyRequest(req);

  if (result.success) {
    // Verified legitimate customer (0ms wasted)
    return processOrder();
  }

  // Automated bot intercepted silently!
  return Response.json(
    { error: 'Bot activity rejected' },
    { status: 403 }
  );
}`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Holographic VIP Waitlist Pass Section */}
      <HolographicWaitlistCard />
    </div>
  );
}
