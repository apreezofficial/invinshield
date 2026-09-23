'use client';

import React, { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Activity, Cpu, Zap, RotateCcw } from 'lucide-react';

interface Point {
  x: number;
  y: number;
  alpha: number;
  time: number;
}

export default function CursorTelemetryCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const pointsRef = useRef<Point[]>([]);
  const [stats, setStats] = useState({
    entropy: 99.4,
    pointsCount: 0,
    curvature: 0.78,
    isBot: false,
    label: 'Verified Human Biometrics'
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;

    const resize = () => {
      if (!canvas || !containerRef.current) return;
      canvas.width = containerRef.current.clientWidth;
      canvas.height = 280;
    };
    resize();
    window.addEventListener('resize', resize);

    // Animation render loop
    const render = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Draw subtle grid lines
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.03)';
      ctx.lineWidth = 1;
      const step = 24;
      for (let x = 0; x < canvas.width; x += step) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, canvas.height);
        ctx.stroke();
      }
      for (let y = 0; y < canvas.height; y += step) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(canvas.width, y);
        ctx.stroke();
      }

      // Draw neon trajectory trail
      const points = pointsRef.current;
      if (points.length > 1) {
        for (let i = 1; i < points.length; i++) {
          const p1 = points[i - 1];
          const p2 = points[i];

          ctx.beginPath();
          ctx.moveTo(p1.x, p1.y);
          ctx.lineTo(p2.x, p2.y);

          // Neon cyan/emerald glowing line
          ctx.strokeStyle = `rgba(16, 185, 129, ${p2.alpha * 0.9})`;
          ctx.shadowColor = '#10b981';
          ctx.shadowBlur = 12;
          ctx.lineWidth = 2.5;
          ctx.lineCap = 'round';
          ctx.stroke();

          // Inner white neon core
          ctx.strokeStyle = `rgba(255, 255, 255, ${p2.alpha * 0.7})`;
          ctx.shadowBlur = 0;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      }

      // Fade points smoothly
      for (let i = 0; i < points.length; i++) {
        points[i].alpha *= 0.96;
      }
      pointsRef.current = points.filter((p) => p.alpha > 0.02);

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      window.removeEventListener('resize', resize);
      cancelAnimationFrame(animId);
    };
  }, []);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    pointsRef.current.push({
      x,
      y,
      alpha: 1.0,
      time: Date.now()
    });

    const count = pointsRef.current.length;
    // Calculate curvature
    let curve = 0.72;
    if (count > 3) {
      const p1 = pointsRef.current[count - 3];
      const p2 = pointsRef.current[count - 2];
      const p3 = pointsRef.current[count - 1];
      const a = Math.abs(Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p2.y - p1.y, p2.x - p1.x));
      curve = Math.min(0.99, 0.4 + a * 0.5);
    }

    setStats({
      entropy: Math.min(99.9, Math.round((curve * 40 + 59.9) * 10) / 10),
      pointsCount: count,
      curvature: parseFloat(curve.toFixed(2)),
      isBot: false,
      label: 'Verified Human Biometrics'
    });
  };

  const simulateBotMove = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    pointsRef.current = [];
    const startX = 40;
    const startY = 140;
    const endX = canvas.width - 40;
    const endY = 140;

    // Draw perfectly linear robot line with 0 curvature
    for (let i = 0; i <= 30; i++) {
      const t = i / 30;
      pointsRef.current.push({
        x: startX + (endX - startX) * t,
        y: startY + (endY - startY) * t,
        alpha: 1.0,
        time: Date.now() + i * 2
      });
    }

    setStats({
      entropy: 4.2,
      pointsCount: 30,
      curvature: 0.01,
      isBot: true,
      label: 'Bot Detected: Zero-Curvature Linear Automation'
    });
  };

  return (
    <div
      ref={containerRef}
      onMouseMove={handleMouseMove}
      className="relative rounded-2xl glass-card overflow-hidden my-8 cursor-crosshair border border-white/10 group"
    >
      {/* Background canvas */}
      <canvas ref={canvasRef} className="block w-full h-[260px] sm:h-[280px]" />

      {/* Cybernetic HUD overlay */}
      <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3 pointer-events-none">
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-slate-950/80 border border-white/10 text-xs font-mono backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${stats.isBot ? 'bg-red-400' : 'bg-emerald-400'}`}></span>
              <span className={`relative inline-flex rounded-full h-2 w-2 ${stats.isBot ? 'bg-red-500' : 'bg-emerald-500'}`}></span>
            </span>
            <span className="text-white font-semibold">PASSIVE BIOMETRIC RADAR</span>
          </div>

          <span className={`text-[11px] font-mono px-2.5 py-0.5 rounded-full border ${
            stats.isBot
              ? 'bg-red-500/10 text-red-400 border-red-500/30'
              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
          }`}>
            {stats.isBot ? 'AUTOMATION FLAGGED' : '0ms FRICTION PASS'}
          </span>
        </div>

        <div className="pointer-events-auto flex items-center gap-2">
          <button
            onClick={simulateBotMove}
            type="button"
            className="px-2.5 py-1 text-[11px] font-mono font-medium rounded-lg bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-slate-300 transition-all flex items-center gap-1.5"
          >
            <Cpu className="w-3 h-3 text-cyan-400" />
            <span>Simulate Bot Line</span>
          </button>
        </div>
      </div>

      {/* HUD Telemetry Readout Bottom Bar */}
      <div className="absolute bottom-4 left-4 right-4 grid grid-cols-2 sm:grid-cols-4 gap-2.5 pointer-events-none">
        <div className="px-3 py-2 rounded-xl bg-slate-950/85 border border-white/10 backdrop-blur-md">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">Trajectory Entropy</span>
          <span className={`text-sm font-bold font-mono ${stats.isBot ? 'text-red-400' : 'text-emerald-400'}`}>
            {stats.entropy}%
          </span>
        </div>

        <div className="px-3 py-2 rounded-xl bg-slate-950/85 border border-white/10 backdrop-blur-md">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">Curve Jitter</span>
          <span className="text-sm font-bold font-mono text-white">
            {stats.curvature} rad
          </span>
        </div>

        <div className="px-3 py-2 rounded-xl bg-slate-950/85 border border-white/10 backdrop-blur-md">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">User Interruption</span>
          <span className="text-sm font-bold font-mono text-cyan-400">
            0 clicks / 0ms
          </span>
        </div>

        <div className="px-3 py-2 rounded-xl bg-slate-950/85 border border-white/10 backdrop-blur-md">
          <span className="text-[10px] uppercase font-mono text-slate-400 block">Engine Latency</span>
          <span className="text-sm font-bold font-mono text-purple-400">
            ~1.1 ms (PHP Core)
          </span>
        </div>
      </div>

      {/* Prompt hint */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-40 group-hover:opacity-15 transition-opacity">
        <span className="text-xs font-mono text-slate-400 tracking-wider">
          MOVE CURSOR ACROSS THIS HUD TO GENERATE BIOMETRIC ENTROPY
        </span>
      </div>
    </div>
  );
}
