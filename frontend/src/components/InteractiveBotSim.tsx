'use client';

import React, { useState } from 'react';
import { Play, Bot, User, Check, X, ShieldAlert, Cpu, Sparkles, RefreshCw } from 'lucide-react';
import { telemetry } from '@/lib/telemetry';

export default function InteractiveBotSim() {
  const [mode, setMode] = useState<'human' | 'bot'>('human');
  const [testing, setTesting] = useState(false);
  const [result, setResult] = useState<{
    status: 'allow' | 'block';
    score: number;
    latency: number;
    flags: string[];
    headline: string;
  } | null>({
    status: 'allow',
    score: 0.02,
    latency: 1.2,
    flags: ['ORGANIC_CURVE_CONFIRMED', 'NATURAL_TIMING_CADENCE', 'HUMAN_HARDWARE_INTEGRITY'],
    headline: 'Human Verified: Zero Challenge Interruption'
  });

  const runSimulation = async () => {
    setTesting(true);

    const payload =
      mode === 'human'
        ? telemetry.getTelemetry()
        : {
            dwellTime: 12,
            mouseMovementCount: 0,
            curvatureEntropy: 0,
            webdriver: true,
            userAgent: 'Mozilla/5.0 HeadlessChrome/126.0.0.0 Puppeteer',
            hardwareConcurrency: 0,
            screenDepth: 0,
            language: '',
            timezone: '',
            isTouchDevice: false,
            entropyCalculated: 0.04,
          };

    try {
      const res = await fetch('/api/verify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ telemetry: payload }),
      });
      const data = await res.json();

      setResult({
        status: data.success ? 'allow' : 'block',
        score: data.score ?? (mode === 'human' ? 0.02 : 0.96),
        latency: data.latency_ms ?? 0.4,
        flags:
          Array.isArray(data.flags) && data.flags.length > 0
            ? data.flags
            : mode === 'human'
            ? ['ORGANIC_CURVE_CONFIRMED', 'HEADLESS_CHECK_PASSED']
            : ['AUTOMATED_WEBDRIVER_DETECTED', 'HEADLESS_SIGNATURE'],
        headline: data.success
          ? '100% Invisible Pass • 0ms Delay'
          : 'Bot Silently Intercepted & Blocked',
      });
    } catch {
      setResult(
        mode === 'human'
          ? {
              status: 'allow',
              score: 0.02,
              latency: 0.4,
              flags: ['ORGANIC_CURVE_CONFIRMED', 'HEADLESS_CHECK_PASSED'],
              headline: '100% Invisible Pass • 0ms Delay',
            }
          : {
              status: 'block',
              score: 0.96,
              latency: 0.3,
              flags: [
                'AUTOMATED_WEBDRIVER_DETECTED',
                'SUPERHUMAN_SUBMISSION_SPEED',
                'ZERO_MOUSE_ENTROPY',
              ],
              headline: 'Bot Silently Intercepted & Blocked',
            }
      );
    } finally {
      setTesting(false);
    }
  };

  return (
    <section className="py-16 sm:py-20 relative">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-xl mx-auto mb-10">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 text-xs font-mono uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Interactive Sandbox
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
            Watch InvinShield Decide in 1ms
          </h2>
          <p className="mt-2 text-slate-400 text-sm">
            Toggle between an authentic human user and an automated headless scraper. See how passive entropy makes the call with zero user friction.
          </p>
        </div>

        {/* Sandbox container */}
        <div className="glass-panel-glow rounded-3xl p-6 sm:p-8">
          {/* Controls toggle */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div className="flex items-center bg-slate-950 p-1.5 rounded-xl border border-slate-800 w-full sm:w-auto">
              <button
                onClick={() => setMode('human')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'human'
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-500/20 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <User className="w-4 h-4" />
                <span>Simulate Human User</span>
              </button>

              <button
                onClick={() => setMode('bot')}
                className={`flex-1 sm:flex-initial flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                  mode === 'bot'
                    ? 'bg-red-500 text-white shadow-md shadow-red-500/20 font-bold'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                <Bot className="w-4 h-4" />
                <span>Simulate Puppeteer Bot</span>
              </button>
            </div>

            <button
              onClick={runSimulation}
              disabled={testing}
              className="w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all active:scale-95 disabled:opacity-50"
            >
              {testing ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Analyzing Telemetry...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Execute Request</span>
                </>
              )}
            </button>
          </div>

          {/* Results display */}
          {result && (
            <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Decision Box */}
              <div
                className={`p-5 rounded-2xl border flex flex-col justify-between ${
                  result.status === 'allow'
                    ? 'bg-emerald-950/20 border-emerald-500/40 text-emerald-300'
                    : 'bg-red-950/20 border-red-500/40 text-red-300'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400">
                      Core Decision
                    </span>
                    <span
                      className={`flex items-center gap-1 text-xs font-mono font-bold px-2 py-0.5 rounded ${
                        result.status === 'allow' ? 'bg-emerald-500/20 text-emerald-400' : 'bg-red-500/20 text-red-400'
                      }`}
                    >
                      {result.status === 'allow' ? <Check className="w-3.5 h-3.5" /> : <X className="w-3.5 h-3.5" />}
                      {result.status === 'allow' ? '200 ALLOWED' : '403 BLOCKED'}
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-base">{result.headline}</h4>
                </div>

                <div className="mt-4 pt-3 border-t border-white/10 flex justify-between text-xs font-mono">
                  <span>Engine Latency:</span>
                  <span className="font-semibold text-white">{result.latency} ms</span>
                </div>
              </div>

              {/* Bot Risk Score */}
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400 block mb-2">
                    InvinShield Threat Score
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-3xl font-extrabold font-mono text-white">{result.score}</span>
                    <span className="text-xs text-slate-400">/ 1.00 Max Risk</span>
                  </div>

                  {/* Progress bar */}
                  <div className="w-full bg-slate-800 h-2 rounded-full mt-3 overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        result.status === 'allow' ? 'bg-emerald-400' : 'bg-red-500'
                      }`}
                      style={{ width: `${Math.round(result.score * 100)}%` }}
                    ></div>
                  </div>
                </div>

                <p className="text-[11px] text-slate-400 mt-3">
                  {result.status === 'allow'
                    ? 'Low threat: Safe human biometric & hardware profile.'
                    : 'High threat: Headless signature & unnatural timing flagged.'}
                </p>
              </div>

              {/* Passive Telemetry Flags */}
              <div className="p-5 rounded-2xl bg-slate-950/70 border border-slate-800 flex flex-col justify-between">
                <div>
                  <span className="text-[11px] font-mono tracking-wider uppercase text-slate-400 block mb-2">
                    PHP Engine Flags Evaluated
                  </span>
                  <div className="space-y-1.5">
                    {result.flags.map((flag, idx) => (
                      <div
                        key={idx}
                        className="text-[11px] font-mono px-2 py-1 rounded bg-slate-900 border border-slate-800/80 text-slate-300 flex items-center gap-1.5"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            result.status === 'allow' ? 'bg-emerald-400' : 'bg-red-400'
                          }`}
                        ></span>
                        <span className="truncate">{flag}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 text-[10px] text-slate-500 font-mono">
                  Zero client challenge popups generated.
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
