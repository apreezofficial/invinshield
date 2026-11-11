'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Shield,
  KeyRound,
  Copy,
  Check,
  RefreshCw,
  Bot,
  Bug,
  Send,
  Activity,
  CheckCircle2,
  ShieldAlert,
  ArrowLeft,
  Terminal,
} from 'lucide-react';
import { InvinShield, useInvinShield } from 'invinshield/react';
import { encodeToken } from 'invinshield/client';
import type { TelemetryData } from 'invinshield/client';

interface GeneratedKeys {
  siteKey: string;
  secretKey: string;
  mode: 'live' | 'test';
  createdAt: string;
}

interface DemoResponse {
  status: number;
  ok: boolean;
  message?: string;
  error?: string;
  verification?: {
    success: boolean;
    score: number;
    human_confidence: string;
    flags: string[];
    latency_ms: number;
    verified_at: string;
  };
}

export default function DemoPage() {
  const { getTelemetry } = useInvinShield();
  const [liveTelemetry, setLiveTelemetry] = useState<TelemetryData | null>(null);

  // Key generator state
  const [keys, setKeys] = useState<GeneratedKeys | null>(null);
  const [generatingKeys, setGeneratingKeys] = useState(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Form state
  const [name, setName] = useState('Ada Lovelace');
  const [email, setEmail] = useState('ada@example.com');
  const [message, setMessage] = useState('Testing InvinShield zero-friction form protection!');
  const [submitting, setSubmitting] = useState(false);
  const [lastResult, setLastResult] = useState<{ label: string; data: DemoResponse } | null>(null);

  // Poll live telemetry every 400ms so user sees real mouse/keystroke entropy updating
  useEffect(() => {
    const tick = () => setLiveTelemetry(getTelemetry());
    tick();
    const id = window.setInterval(tick, 400);
    return () => window.clearInterval(id);
  }, [getTelemetry]);

  // Generate an initial keypair on mount
  useEffect(() => {
    handleGenerateKeys('live');
  }, []);

  async function handleGenerateKeys(mode: 'live' | 'test') {
    setGeneratingKeys(true);
    try {
      const res = await fetch('/api/keys/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode }),
      });
      const data = await res.json();
      setKeys(data);
    } finally {
      setGeneratingKeys(false);
    }
  }

  function copyText(id: string, value: string) {
    navigator.clipboard.writeText(value);
    setCopiedField(id);
    setTimeout(() => setCopiedField(null), 1800);
  }

  // 1. Real human submission using FormData + <InvinShield /> hidden inputs
  async function handleHumanSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const formData = new FormData(e.currentTarget);
      const res = await fetch('/api/demo/contact', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setLastResult({
        label: 'Real Human FormData Submission',
        data: { status: res.status, ...data },
      });
    } finally {
      setSubmitting(false);
    }
  }

  // 2. Simulated Headless Puppeteer Bot attack
  async function handleBotAttack() {
    setSubmitting(true);
    try {
      const botToken = encodeToken({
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
      });

      const formData = new FormData();
      formData.set('name', 'ScraperBot 9000');
      formData.set('email', 'bot@scraper.io');
      formData.set('message', 'Automated spam payload');
      formData.set('invinshield_token', botToken);

      const res = await fetch('/api/demo/contact', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setLastResult({
        label: 'Headless Puppeteer Bot Attack',
        data: { status: res.status, ...data },
      });
    } finally {
      setSubmitting(false);
    }
  }

  // 3. Simulated Honeypot Spam Bot attack
  async function handleHoneypotAttack() {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.set('name', 'Form Filler Bot');
      formData.set('email', 'spam@botnet.xyz');
      formData.set('message', 'Buy cheap links!');
      formData.set('invinshield_token', encodeToken(getTelemetry()));
      formData.set('_invinshield_hp', 'http://auto-filled-by-bot.example');

      const res = await fetch('/api/demo/contact', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      setLastResult({
        label: 'Honeypot Trap Bot Attack',
        data: { status: res.status, ...data },
      });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen cyber-grid py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 text-xs font-mono text-slate-400 hover:text-emerald-400 mb-3 transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
            </Link>
            <h1 className="text-3xl sm:text-4xl font-black text-white tracking-tight flex items-center gap-3">
              <Shield className="w-8 h-8 text-emerald-400" />
              <span>InvinShield Live Playground</span>
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Generate keys, inspect your live passive telemetry, and test real human vs. bot form submissions.
            </p>
          </div>
          <div className="px-3.5 py-2 rounded-xl bg-slate-900/90 border border-white/10 font-mono text-xs text-emerald-400">
            npm i github:apreezofficial/invinshield
          </div>
        </div>

        {/* Section 1: Key Generator */}
        <section className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-cyan-400 mb-1">
                <KeyRound className="w-3.5 h-3.5" /> API Key Generator
              </div>
              <h2 className="text-xl font-bold text-white">Generate Your Site &amp; Secret Keys</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Or generate from your terminal anytime with <code className="text-emerald-400">npx invinshield keygen</code>.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleGenerateKeys('live')}
                disabled={generatingKeys}
                className="flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${generatingKeys ? 'animate-spin' : ''}`} />
                New Live Keys
              </button>
              <button
                onClick={() => handleGenerateKeys('test')}
                disabled={generatingKeys}
                className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-semibold text-xs uppercase tracking-wider border border-white/10 transition-all cursor-pointer"
              >
                Test Keys
              </button>
            </div>
          </div>

          {keys && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                  <span>INVINSHIELD_SITE_KEY (Public • Client)</span>
                  <button
                    onClick={() => copyText('siteKey', keys.siteKey)}
                    className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 cursor-pointer"
                  >
                    {copiedField === 'siteKey' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedField === 'siteKey' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <code className="text-xs font-mono text-emerald-300 break-all">{keys.siteKey}</code>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950/80 border border-white/10">
                <div className="flex items-center justify-between text-[11px] font-mono text-slate-400 mb-1.5">
                  <span>INVINSHIELD_SECRET_KEY (Private • Server)</span>
                  <button
                    onClick={() => copyText('secretKey', keys.secretKey)}
                    className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 cursor-pointer"
                  >
                    {copiedField === 'secretKey' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    {copiedField === 'secretKey' ? 'Copied' : 'Copy'}
                  </button>
                </div>
                <code className="text-xs font-mono text-cyan-300 break-all">{keys.secretKey}</code>
              </div>
            </div>
          )}
        </section>

        {/* Section 2: Interactive Protected Form + Live Results */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Real <InvinShield /> Protected Form */}
          <section className="rounded-3xl glass-card border border-white/10 p-6 sm:p-8 space-y-5">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-mono uppercase text-emerald-400 mb-1">
                <Terminal className="w-3.5 h-3.5" /> Real &lt;InvinShield /&gt; Form
              </div>
              <h2 className="text-xl font-bold text-white">Protected Contact Form</h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Move your mouse, type, and submit. Zero puzzles — verified server-side via <code className="text-emerald-400">verifyFormData()</code>.
              </p>
            </div>

            <form onSubmit={handleHumanSubmit} className="space-y-4">
              {/* Actual InvinShield React component! */}
              <InvinShield siteKey={keys?.siteKey} />

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Name</label>
                <input
                  name="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/90 border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Email</label>
                <input
                  name="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/90 border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-slate-400 mb-1.5">Message</label>
                <textarea
                  name="message"
                  rows={3}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  required
                  className="w-full px-4 py-2.5 rounded-xl bg-slate-950/90 border border-white/10 text-sm text-white focus:outline-none focus:border-emerald-500/60"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all cursor-pointer disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                Submit as Real Human (0ms Friction)
              </button>
            </form>

            {/* Bot Attack Buttons */}
            <div className="pt-4 border-t border-white/10 space-y-2.5">
              <div className="text-[11px] font-mono uppercase text-slate-400">
                Or test bot interception against the same endpoint:
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleBotAttack}
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-300 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  <Bot className="w-4 h-4" />
                  Simulate Puppeteer Bot
                </button>
                <button
                  type="button"
                  onClick={handleHoneypotAttack}
                  disabled={submitting}
                  className="flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/30 text-amber-300 font-semibold text-xs transition-all cursor-pointer disabled:opacity-50"
                >
                  <Bug className="w-4 h-4" />
                  Simulate Honeypot Bot
                </button>
              </div>
            </div>
          </section>

          {/* Right: Live Telemetry + Server Verification Output */}
          <div className="space-y-6">
            {/* Live Telemetry Card */}
            <section className="rounded-3xl glass-card border border-white/10 p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-mono uppercase text-cyan-400">
                  <Activity className="w-4 h-4" /> Live Client Telemetry
                </div>
                <span className="text-[11px] font-mono text-emerald-400 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Collecting
                </span>
              </div>

              {liveTelemetry && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-center">
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5">
                    <div className="text-lg font-black font-mono text-white">
                      {Math.round(liveTelemetry.dwellTime)}ms
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Dwell Time</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5">
                    <div className="text-lg font-black font-mono text-emerald-400">
                      {liveTelemetry.mouseMovementCount}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Mouse Moves</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5">
                    <div className="text-lg font-black font-mono text-cyan-400">
                      {liveTelemetry.curvatureEntropy}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Curvature</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5">
                    <div className="text-lg font-black font-mono text-purple-400">
                      {liveTelemetry.keystrokeCount ?? 0}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Keystrokes</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5">
                    <div className="text-lg font-black font-mono text-white">
                      {Math.round(liveTelemetry.entropyCalculated * 100)}%
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Entropy</div>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-950/80 border border-white/5">
                    <div className="text-lg font-black font-mono text-emerald-400">
                      {liveTelemetry.webdriver ? 'YES' : 'NO'}
                    </div>
                    <div className="text-[10px] font-mono text-slate-400 uppercase">Webdriver</div>
                  </div>
                </div>
              )}
            </section>

            {/* Server Verification Result */}
            <section className="rounded-3xl glass-card border border-white/10 p-6 space-y-4">
              <div className="text-xs font-mono uppercase text-slate-400">
                Server Verification Result (`POST /api/demo/contact`)
              </div>

              {!lastResult ? (
                <div className="p-6 rounded-2xl bg-slate-950/60 border border-dashed border-white/10 text-center text-xs text-slate-400 font-mono">
                  Submit the form or trigger a bot attack on the left to inspect the live server response.
                </div>
              ) : (
                <div className="space-y-3">
                  <div
                    className={`p-4 rounded-2xl border flex items-center justify-between ${
                      lastResult.data.ok
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300'
                        : 'bg-red-500/10 border-red-500/30 text-red-300'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      {lastResult.data.ok ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <ShieldAlert className="w-5 h-5 text-red-400 shrink-0" />
                      )}
                      <div>
                        <div className="font-bold text-sm">{lastResult.label}</div>
                        <div className="text-xs opacity-80">
                          {lastResult.data.ok ? lastResult.data.message : lastResult.data.error}
                        </div>
                      </div>
                    </div>
                    <span className="font-mono text-xs px-2.5 py-1 rounded-lg bg-slate-950/70">
                      HTTP {lastResult.data.status}
                    </span>
                  </div>

                  {lastResult.data.verification && (
                    <div className="p-4 rounded-2xl bg-slate-950/90 border border-white/10 font-mono text-xs text-slate-300 space-y-2">
                      <div className="flex justify-between">
                        <span className="text-slate-500">Risk Score:</span>
                        <span className="font-bold text-white">{lastResult.data.verification.score}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Human Confidence:</span>
                        <span className="font-bold text-emerald-400">
                          {lastResult.data.verification.human_confidence}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-slate-500">Server Latency:</span>
                        <span className="font-bold text-cyan-400">
                          {lastResult.data.verification.latency_ms} ms
                        </span>
                      </div>
                      <div className="pt-2 border-t border-white/10">
                        <div className="text-slate-500 mb-1.5">Flags:</div>
                        <div className="flex flex-wrap gap-1.5">
                          {(lastResult.data.verification.flags.length > 0
                            ? lastResult.data.verification.flags
                            : ['CLEAN_SIGNAL']
                          ).map((flag) => (
                            <span
                              key={flag}
                              className={`px-2 py-0.5 rounded-md text-[10px] ${
                                lastResult.data.ok
                                  ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/20'
                                  : 'bg-red-500/15 text-red-300 border border-red-500/20'
                              }`}
                            >
                              {flag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
