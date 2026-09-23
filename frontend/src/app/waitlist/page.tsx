'use client';

import React from 'react';
import { Shield, Sparkles, ArrowRight, CheckCircle2, Zap, Code2, Lock, Terminal } from 'lucide-react';
import LiveProtectionPill from '@/components/LiveProtectionPill';
import ProblemComparison from '@/components/ProblemComparison';
import InteractiveBotSim from '@/components/InteractiveBotSim';
import WaitlistForm from '@/components/WaitlistForm';

export default function WaitlistPage() {
  const scrollToForm = () => {
    const el = document.getElementById('waitlist-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="relative overflow-hidden">
      {/* Background glow flares */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-emerald-500/10 via-cyan-500/5 to-transparent blur-3xl pointer-events-none -z-10"></div>

      {/* Hero Section */}
      <section className="pt-12 sm:pt-20 pb-12 sm:pb-16 text-center px-4 sm:px-6 max-w-5xl mx-auto">
        {/* Eyebrow badge */}
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-mono mb-6 shadow-sm">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
          <span>InvinShield Early Access • Zero Challenge Architecture</span>
        </div>

        {/* Hero Title */}
        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-black text-white tracking-tight leading-[1.08]">
          Kill the CAPTCHA. <br />
          <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">
            Keep the Humans.
          </span>
        </h1>

        {/* Hero Subtitle */}
        <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
          The invisible bot blocker that eliminates physical challenges entirely. 
          No traffic lights, no puzzles, no 14% checkout drop-offs.
        </p>

        {/* Interactive Live Protection Pill - Doing Cool */}
        <LiveProtectionPill />

        {/* Hero CTA buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
          <button
            onClick={scrollToForm}
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-8 py-4 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-bold text-sm tracking-wide shadow-xl shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
          >
            <span>Get Early Access</span>
            <ArrowRight className="w-4 h-4" />
          </button>

          <a
            href="#problem-breakdown"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-4 rounded-xl bg-slate-900/80 hover:bg-slate-800 border border-slate-700 text-slate-200 font-semibold text-sm transition-all"
          >
            <span>Why CAPTCHAs Are Dead</span>
          </a>
        </div>

        {/* Stat metrics counter strip */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-3xl font-extrabold font-mono text-emerald-400">0 ms</div>
            <div className="text-xs text-slate-400 mt-1">Human Friction Time</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold font-mono text-white">0</div>
            <div className="text-xs text-slate-400 mt-1">Puzzles or Fire Hydrants</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold font-mono text-cyan-400">+14.8%</div>
            <div className="text-xs text-slate-400 mt-1">Checkout Conversions Saved</div>
          </div>
          <div>
            <div className="text-3xl font-extrabold font-mono text-purple-400">&lt; 2 ms</div>
            <div className="text-xs text-slate-400 mt-1">PHP Core Engine Latency</div>
          </div>
        </div>
      </section>

      {/* Problem Comparison Section */}
      <div id="problem-breakdown">
        <ProblemComparison />
      </div>

      {/* Interactive Bot vs Human Simulator Sandbox ("Doing Cool") */}
      <InteractiveBotSim />

      {/* Developer Experience Code Preview: "Simple asf" */}
      <section className="py-16 sm:py-20 border-t border-slate-800/60">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center max-w-xl mx-auto mb-10">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-purple-500/10 border border-purple-500/20 text-purple-400 text-xs font-mono uppercase tracking-wider mb-3">
              <Code2 className="w-3.5 h-3.5" /> Simple ASF Integration
            </div>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
              One Line on Frontend. One Call in PHP.
            </h2>
            <p className="mt-2 text-slate-400 text-sm">
              Replace messy widget configurations with seamless passive protection in under 2 minutes.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Frontend code */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-xl">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-slate-800 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-2">
                  <Terminal className="w-3.5 h-3.5 text-cyan-400" />
                  Frontend (Next.js / React / HTML)
                </span>
                <span className="text-[10px] text-emerald-400">Zero Widget DOM</span>
              </div>
              <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
{`// 1. Install & import InvinShield client
import { InvinShield } from '@invinshield/react';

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

            {/* Backend PHP code */}
            <div className="rounded-2xl bg-slate-950 border border-slate-800 overflow-hidden shadow-xl">
              <div className="flex items-center justify-between px-4 py-3 bg-slate-900/80 border-b border-slate-800 text-xs font-mono text-slate-400">
                <span className="flex items-center gap-2">
                  <Zap className="w-3.5 h-3.5 text-purple-400" />
                  Backend Core (PHP)
                </span>
                <span className="text-[10px] text-purple-400">Sub-2ms check</span>
              </div>
              <pre className="p-4 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
{`<?php
use InvinShield\\Shield;

// 2. Verify token in your PHP backend
$result = Shield::verify($_POST['invinshield_token']);

if ($result['success']) {
    // Legitimate human customer (0ms wasted)
    processOrder();
} else {
    // Automated bot blocked silently!
    http_response_code(403);
    echo json_encode(['error' => 'Bot activity rejected']);
}`}
              </pre>
            </div>
          </div>
        </div>
      </section>

      {/* Waitlist Form Section */}
      <WaitlistForm />
    </div>
  );
}
