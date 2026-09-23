'use client';

import React, { useState, useEffect } from 'react';
import { Terminal, Shield, Play, Pause, AlertOctagon, CheckCircle2, Zap } from 'lucide-react';

interface Packet {
  id: string;
  time: string;
  ip: string;
  client: string;
  verdict: 'BLOCKED' | 'ALLOWED';
  reason: string;
  latency: string;
}

export default function LiveThreatConsole() {
  const [isRunning, setIsRunning] = useState(true);
  const [packets, setPackets] = useState<Packet[]>([
    {
      id: 'pkt-1',
      time: '14:22:01.104',
      ip: '194.26.29.11',
      client: 'HeadlessChrome / Puppeteer',
      verdict: 'BLOCKED',
      reason: 'AUTOMATED_WEBDRIVER_DETECTED',
      latency: '0.8ms'
    },
    {
      id: 'pkt-2',
      time: '14:22:01.320',
      ip: '74.125.136.44',
      client: 'Chrome / macOS (Organic)',
      verdict: 'ALLOWED',
      reason: 'ORGANIC_CURVE_99.4%',
      latency: '1.2ms'
    },
    {
      id: 'pkt-3',
      time: '14:22:01.550',
      ip: '45.142.122.9',
      client: 'Python-requests / ScraperBot',
      verdict: 'BLOCKED',
      reason: 'ZERO_MOUSE_ENTROPY',
      latency: '0.5ms'
    },
    {
      id: 'pkt-4',
      time: '14:22:01.890',
      ip: '98.137.11.14',
      client: 'Safari / iPhone 15 Pro',
      verdict: 'ALLOWED',
      reason: 'BIOMETRIC_TOUCH_CADENCE',
      latency: '1.4ms'
    }
  ]);

  useEffect(() => {
    if (!isRunning) return;

    const interval = setInterval(() => {
      const isBot = Math.random() > 0.45;
      const now = new Date();
      const timeStr = now.toTimeString().split(' ')[0] + '.' + String(now.getMilliseconds()).padStart(3, '0');
      const ip = `${Math.floor(Math.random() * 200 + 20)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 250 + 1)}`;

      const newPacket: Packet = isBot
        ? {
            id: 'pkt-' + Date.now(),
            time: timeStr,
            ip,
            client: Math.random() > 0.5 ? 'HeadlessChrome / Selenium' : 'Go-http-client / 1.1',
            verdict: 'BLOCKED',
            reason: Math.random() > 0.5 ? 'AUTOMATED_WEBDRIVER_FLAG' : 'SUBHUMAN_TIMING_12MS',
            latency: (Math.random() * 0.8 + 0.4).toFixed(1) + 'ms'
          }
        : {
            id: 'pkt-' + Date.now(),
            time: timeStr,
            ip,
            client: 'Chrome / Windows 11 (Real User)',
            verdict: 'ALLOWED',
            reason: 'ORGANIC_CURVATURE_CONFIRMED',
            latency: (Math.random() * 0.9 + 0.9).toFixed(1) + 'ms'
          };

      setPackets((prev) => [newPacket, ...prev.slice(0, 5)]);
    }, 1800);

    return () => clearInterval(interval);
  }, [isRunning]);

  return (
    <section className="py-20 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-3">
            <Terminal className="w-3.5 h-3.5" /> Real-Time Telemetry Monitor
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-white tracking-tight">
            Silent Bot Interception in &lt; 2ms
          </h2>
          <p className="mt-2 text-slate-400 text-sm">
            Watch InvinShield drop automated scripts without generating a single puzzle challenge for real visitors.
          </p>
        </div>

        {/* Cyber Terminal Container */}
        <div className="rounded-3xl glass-card border border-white/10 overflow-hidden shadow-2xl">
          {/* Terminal Window Header */}
          <div className="flex items-center justify-between px-5 py-3.5 bg-slate-950/90 border-b border-white/10 text-xs font-mono">
            <div className="flex items-center gap-2">
              <div className="flex gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-amber-500/80"></span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500/80"></span>
              </div>
              <span className="text-slate-400 ml-2">invinshield-core-daemon // live-traffic.stream</span>
            </div>

            <button
              onClick={() => setIsRunning(!isRunning)}
              className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 transition-colors"
            >
              {isRunning ? <Pause className="w-3 h-3 text-amber-400" /> : <Play className="w-3 h-3 text-emerald-400" />}
              <span>{isRunning ? 'Pause Stream' : 'Resume'}</span>
            </button>
          </div>

          {/* Packet Stream List */}
          <div className="p-4 sm:p-6 space-y-2 font-mono text-xs overflow-x-auto bg-[#040813]">
            {packets.map((pkt) => (
              <div
                key={pkt.id}
                className={`p-3 rounded-xl border flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 transition-all ${
                  pkt.verdict === 'BLOCKED'
                    ? 'bg-red-950/20 border-red-500/25 text-red-300'
                    : 'bg-emerald-950/20 border-emerald-500/25 text-emerald-300'
                }`}
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`px-2 py-0.5 rounded text-[10px] font-bold ${
                      pkt.verdict === 'BLOCKED'
                        ? 'bg-red-500/20 text-red-400 border border-red-500/40'
                        : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                    }`}
                  >
                    {pkt.verdict}
                  </span>
                  <span className="text-slate-400 text-[11px]">{pkt.time}</span>
                  <span className="text-white font-semibold">{pkt.ip}</span>
                  <span className="text-slate-400 hidden md:inline">({pkt.client})</span>
                </div>

                <div className="flex items-center gap-3 text-[11px] self-end sm:self-center">
                  <span className="text-slate-400">{pkt.reason}</span>
                  <span className="px-2 py-0.5 rounded bg-slate-900 border border-white/5 text-slate-300">
                    {pkt.latency}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Terminal Footer Strip */}
          <div className="px-5 py-3 bg-slate-950/80 border-t border-white/10 flex flex-wrap items-center justify-between gap-4 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                PHP Engine Operational
              </span>
              <span>Average Friction: <strong className="text-white">0ms</strong></span>
            </div>
            <span className="text-[11px] text-slate-500">Zero CAPTCHA tokens served to humans</span>
          </div>
        </div>
      </div>
    </section>
  );
}
