'use client';

import React, { useState } from 'react';
import { XCircle, CheckCircle2, RefreshCw, AlertTriangle, ArrowRight, ShieldCheck, Zap } from 'lucide-react';

export default function CaptchaDuel() {
  // Legacy side state
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [legacyLoading, setLegacyLoading] = useState(false);
  const [legacyError, setLegacyError] = useState(false);
  const [rageScore, setRageScore] = useState(65);

  // InvinShield side state
  const [invinPassed, setInvinPassed] = useState(false);
  const [invinLoading, setInvinLoading] = useState(false);

  const toggleTile = (idx: number) => {
    if (selectedTiles.includes(idx)) {
      setSelectedTiles(selectedTiles.filter((i) => i !== idx));
    } else {
      setSelectedTiles([...selectedTiles, idx]);
    }
  };

  const verifyLegacy = () => {
    setLegacyLoading(true);
    setLegacyError(false);
    setTimeout(() => {
      setLegacyLoading(false);
      setLegacyError(true);
      setRageScore((prev) => Math.min(99, prev + 25));
    }, 1200);
  };

  const verifyInvin = () => {
    setInvinLoading(true);
    setTimeout(() => {
      setInvinLoading(false);
      setInvinPassed(true);
    }, 150);
  };

  return (
    <section className="py-20 relative border-t border-white/[0.06]">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-mono uppercase tracking-wider mb-4">
            Side-by-Side Comparison
          </div>
          <h2 className="text-3xl sm:text-5xl font-extrabold text-white tracking-tight">
            The Rage-Quit <br className="hidden sm:inline" />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 via-amber-300 to-emerald-400">
              vs. The Ghost Pass
            </span>
          </h2>
          <p className="mt-4 text-slate-400 text-base">
            Try both below. See why puzzle challenges murder your conversion rates while InvinShield lets real buyers through instantly.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          {/* LEFT: Legacy CAPTCHA Nightmare */}
          <div className="rounded-3xl p-6 sm:p-8 bg-slate-950/80 border border-red-500/20 relative overflow-hidden flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between pb-5 border-b border-red-500/15 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
                    <XCircle className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white">Legacy Puzzle CAPTCHA</h3>
                    <p className="text-xs text-slate-400">reCAPTCHA v2 / hCaptcha / Image Grids</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/20">
                  14.8% ABANDONMENT
                </span>
              </div>

              {/* Simulated 3x3 Grid */}
              <div className="max-w-xs mx-auto p-4 rounded-2xl bg-slate-900 border border-slate-800 text-center">
                <div className="bg-blue-600 text-white p-2.5 rounded-lg mb-3 text-left">
                  <span className="text-[10px] block opacity-80 uppercase tracking-wider font-mono">Challenge #1 of 3</span>
                  <span className="text-xs font-bold">Select all squares with motorcycles</span>
                  <span className="text-[10px] block opacity-75">Click verify once none are left.</span>
                </div>

                <div className="grid grid-cols-3 gap-1.5 mb-3">
                  {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
                    <button
                      key={i}
                      type="button"
                      onClick={() => toggleTile(i)}
                      className={`h-16 rounded-lg border text-xs font-mono flex items-center justify-center transition-all ${
                        selectedTiles.includes(i)
                          ? 'border-blue-500 bg-blue-500/30 text-white ring-2 ring-blue-500'
                          : 'border-slate-800 bg-slate-950 text-slate-600 hover:border-slate-700'
                      }`}
                    >
                      Tile #{i + 1}
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between pt-2">
                  <button
                    onClick={() => {
                      setSelectedTiles([]);
                      setLegacyError(false);
                    }}
                    type="button"
                    className="text-slate-500 hover:text-slate-300 text-xs flex items-center gap-1 font-mono"
                  >
                    <RefreshCw className="w-3.5 h-3.5" /> Reload
                  </button>

                  <button
                    onClick={verifyLegacy}
                    disabled={legacyLoading}
                    type="button"
                    className="px-4 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs tracking-wider uppercase transition-all"
                  >
                    {legacyLoading ? 'Analyzing...' : 'Verify'}
                  </button>
                </div>

                {legacyError && (
                  <div className="mt-3 p-2 rounded-lg bg-red-950/80 border border-red-500/40 text-[11px] text-red-300 flex items-center gap-1.5 text-left animate-shake">
                    <AlertTriangle className="w-4 h-4 shrink-0 text-red-400" />
                    <span>Please try again: Multiple new squares appeared.</span>
                  </div>
                )}
              </div>
            </div>

            {/* Rage Score Meter */}
            <div className="mt-6 pt-5 border-t border-slate-900">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-400 font-mono">User Rage-Quit Probability:</span>
                <span className="text-red-400 font-mono font-bold">{rageScore}%</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-gradient-to-r from-amber-500 to-red-500 h-full rounded-full transition-all duration-300"
                  style={{ width: `${rageScore}%` }}
                ></div>
              </div>
              <span className="text-[11px] text-red-400/80 font-mono mt-2 block">
                Result: Real human customer frustrated, abandoned cart (-$89.00).
              </span>
            </div>
          </div>

          {/* RIGHT: InvinShield Ghost Pass */}
          <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-b from-[#0a1628] via-[#091120] to-[#050912] border border-emerald-500/30 relative overflow-hidden flex flex-col justify-between shadow-2xl">
            <div className="absolute top-0 right-0 w-72 h-72 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none"></div>

            <div>
              <div className="flex items-center justify-between pb-5 border-b border-emerald-500/15 mb-6">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/40 flex items-center justify-center text-emerald-400 glow-shield">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-bold text-base text-white">InvinShield Invisible Defense</h3>
                    <p className="text-xs text-slate-400">Zero Challenges • Passive Telemetry</p>
                  </div>
                </div>
                <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                  0ms FRICTION
                </span>
              </div>

              {/* Seamless Action Simulator */}
              <div className="max-w-xs mx-auto p-6 rounded-2xl bg-slate-950/80 border border-emerald-500/20 text-center relative">
                <div className="w-12 h-12 rounded-full bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto mb-3">
                  <Zap className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-sm font-bold text-white mb-1">Authentic User Checkout</h4>
                <p className="text-xs text-slate-400 mb-5">
                  Natural cursor trajectory and browser entropy analyzed passively.
                </p>

                <button
                  type="button"
                  onClick={verifyInvin}
                  disabled={invinLoading}
                  className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-bold text-xs tracking-wider uppercase shadow-lg shadow-emerald-500/20 active:scale-95 transition-all cursor-pointer"
                >
                  {invinLoading ? 'Processing...' : invinPassed ? '✓ Order Confirmed (0ms)' : 'Click to Submit Order'}
                </button>

                {invinPassed && (
                  <div className="mt-4 p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-left text-xs font-mono text-emerald-300 animate-fadeIn">
                    <div className="flex items-center gap-1.5 font-bold mb-1">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>200 OK • GHOST PASS VERIFIED</span>
                    </div>
                    <p className="text-[11px] text-slate-400">
                      User interrupted 0 times. 0 puzzles shown. Checkout completed in full.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* InvinShield Guarantee Bar */}
            <div className="mt-6 pt-5 border-t border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-slate-400 font-mono">Conversion Protection:</span>
                <span className="text-emerald-400 font-mono font-bold">100% Unhindered</span>
              </div>
              <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden">
                <div className="bg-emerald-400 h-full rounded-full w-full"></div>
              </div>
              <span className="text-[11px] text-emerald-400/90 font-mono mt-2 block">
                Zero friction penalty. Zero lost sales. Modern AI bots intercepted silently.
              </span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
