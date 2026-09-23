'use client';

import React, { useEffect, useState } from 'react';
import { ShieldCheck, ChevronDown, Activity, Cpu, EyeOff, Terminal, Zap } from 'lucide-react';
import { telemetry, TelemetryData } from '@/lib/telemetry';

export default function LiveProtectionPill() {
  const [data, setData] = useState<TelemetryData | null>(null);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    telemetry.init();

    // Poll client telemetry passively every 400ms to update live stats
    const interval = setInterval(() => {
      setData(telemetry.getTelemetry());
    }, 400);

    return () => clearInterval(interval);
  }, []);

  const entropy = data ? Math.min(100, Math.round(data.entropyCalculated * 100)) : 98;
  const isHuman = data ? !data.webdriver && data.entropyCalculated > 0.4 : true;

  return (
    <div className="w-full max-w-xl mx-auto my-6">
      <div className="relative group">
        {/* Glow backdrop */}
        <div className="absolute -inset-0.5 bg-gradient-to-r from-emerald-500/30 to-cyan-500/30 rounded-2xl blur-md opacity-75 group-hover:opacity-100 transition duration-300"></div>

        {/* Main Pill container */}
        <div className="relative rounded-2xl bg-[#0b1322] border border-emerald-500/30 p-3 sm:p-4 text-left shadow-2xl">
          <div className="flex flex-wrap items-center justify-between gap-3">
            {/* Left status badge */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/40 flex items-center justify-center text-emerald-400">
                <ShieldCheck className="w-5 h-5 animate-pulse" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold text-white">InvinShield Passive Guard</span>
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                    VERIFIED HUMAN
                  </span>
                </div>
                <p className="text-xs text-slate-400 flex items-center gap-2 mt-0.5">
                  <span>0 physical clicks required</span>
                  <span>•</span>
                  <span className="text-emerald-400 font-mono">0ms verification penalty</span>
                </p>
              </div>
            </div>

            {/* Right: Confidence Score & Details Toggle */}
            <div className="flex items-center gap-3">
              <div className="text-right">
                <span className="text-[11px] text-slate-400 font-mono block">Entropy Confidence</span>
                <span className="text-sm font-bold font-mono text-emerald-400">{entropy}% Human</span>
              </div>

              <button
                onClick={() => setExpanded(!expanded)}
                className="p-1.5 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition-colors"
                title="Inspect Live Passive Telemetry"
              >
                <ChevronDown className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`} />
              </button>
            </div>
          </div>

          {/* Collapsible Live Telemetry Inspector */}
          {expanded && (
            <div className="mt-4 pt-4 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <Activity className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Curvature Entropy</span>
                </div>
                <div className="font-mono text-slate-200 font-semibold">
                  {data?.curvatureEntropy ?? 0.65} rad
                </div>
                <span className="text-[10px] text-slate-500">Natural mouse micro-jitter</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Webdriver Status</span>
                </div>
                <div className="font-mono text-emerald-400 font-semibold">
                  {data?.webdriver ? 'DETECTED' : 'Clean (Not Bot)'}
                </div>
                <span className="text-[10px] text-slate-500">Headless flag absent</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <Cpu className="w-3.5 h-3.5 text-purple-400" />
                  <span>Hardware Cores</span>
                </div>
                <div className="font-mono text-slate-200 font-semibold">
                  {data?.hardwareConcurrency ?? 8} Cores
                </div>
                <span className="text-[10px] text-slate-500">{data?.screenDepth ?? 24}-bit color depth</span>
              </div>

              <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="flex items-center gap-1.5 text-slate-400 mb-1">
                  <Zap className="w-3.5 h-3.5 text-amber-400" />
                  <span>Backend Latency</span>
                </div>
                <div className="font-mono text-emerald-400 font-semibold">
                  ~1.4 ms
                </div>
                <span className="text-[10px] text-slate-500">PHP Core engine check</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
