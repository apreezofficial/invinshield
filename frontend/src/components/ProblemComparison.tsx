'use client';

import React from 'react';
import { XCircle, CheckCircle2, Bot, ShieldAlert, Accessibility, TrendingDown, Gauge, Cpu } from 'lucide-react';

export default function ProblemComparison() {
  const problems = [
    {
      icon: TrendingDown,
      title: "14.8% Checkout Abandonment",
      desc: "Users hate solving puzzles. Every 'Click all traffic lights' prompt drives frustration, cart abandonment, and lost revenue.",
      stat: "14.8% drop-off"
    },
    {
      icon: Bot,
      title: "AI Solves Puzzles Faster Than Humans",
      desc: "Multimodal AI models solve visual CAPTCHAs in under 0.8s for $0.001. Puzzles stop real users, not modern bots.",
      stat: "< 1s AI bypass"
    },
    {
      icon: Accessibility,
      title: "Accessibility Catastrophe",
      desc: "Users relying on screen readers or motor assist devices are routinely locked out by visual and audio challenges.",
      stat: "WCAG non-compliant"
    },
    {
      icon: ShieldAlert,
      title: "Third-Party Ad Surveillance",
      desc: "Legacy providers harvest user browsing cookies and behavioral patterns across multiple domains for profiling.",
      stat: "Ad-tech tracking"
    }
  ];

  const solutions = [
    {
      title: "0ms Human Friction (100% Invisible)",
      desc: "No puzzles, no distorted letters, no clicking checkboxes. Legitimate humans browse seamlessly with zero interruptions.",
      badge: "0 clicks"
    },
    {
      title: "Passive Behavioral Entropy",
      desc: "Subtle biological micro-tremors, curve dynamics, and cadence analyzed silently without intercepting user focus.",
      badge: "AI-Resistant"
    },
    {
      title: "Ultra-Fast PHP Core Engine",
      desc: "Sub-2ms cryptographic score calculation that can run inside any PHP or API infrastructure without bloated dependencies.",
      badge: "1.4ms latency"
    },
    {
      title: "Privacy First & Standalone",
      desc: "Zero tracking cookies, zero ad profiling. Your user data stays on your infrastructure or encrypted server.",
      badge: "Zero Tracking"
    }
  ];

  return (
    <section className="py-16 sm:py-24 border-t border-slate-800/60 relative">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono uppercase tracking-wider mb-4">
            The Problem We Are Solving
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Traditional CAPTCHAs are broken. <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-amber-400">
              They punish humans, not bots.
            </span>
          </h2>
          <p className="mt-4 text-slate-400 text-base">
            Modern scrapers and AI agents bypass image challenges effortlessly, while your real paying customers get locked out or rage-quit.
          </p>
        </div>

        {/* 2 Column Comparison Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* Legacy CAPTCHA Card */}
          <div className="rounded-2xl p-6 sm:p-8 bg-slate-950/60 border border-red-500/20 relative overflow-hidden">
            <div className="flex items-center justify-between pb-6 mb-6 border-b border-red-500/10">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center text-red-400">
                  <XCircle className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">Legacy Puzzle & Checkbox Systems</h3>
                  <p className="text-xs text-slate-400">reCAPTCHA v2/v3, hCaptcha, Puzzle grids</p>
                </div>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-red-500/10 text-red-400 border border-red-500/20">
                FAILED
              </span>
            </div>

            <div className="space-y-4">
              {problems.map((prob, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-red-950/20 border border-red-500/10">
                  <prob.icon className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-white">{prob.title}</h4>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-red-500/20 text-red-300">
                        {prob.stat}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{prob.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* InvinShield Solution Card */}
          <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-b from-[#0b1424] to-[#090d16] border border-emerald-500/30 relative overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div className="flex items-center justify-between pb-6 mb-6 border-b border-emerald-500/15">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                  <CheckCircle2 className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-lg text-white">InvinShield Invisible Defense</h3>
                  <p className="text-xs text-slate-400">Next.js Client Telemetry + PHP Core Verification</p>
                </div>
              </div>
              <span className="text-xs font-mono px-2.5 py-1 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                ACTIVE
              </span>
            </div>

            <div className="space-y-4">
              {solutions.map((sol, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 hover:border-emerald-500/40 transition-colors">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="text-sm font-semibold text-white">{sol.title}</h4>
                      <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300">
                        {sol.badge}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1 leading-relaxed">{sol.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
