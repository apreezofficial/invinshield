'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Copy, Check, Share2, Sparkles, Shield, AlertCircle, Terminal } from 'lucide-react';
import { telemetry } from '@/lib/telemetry';

export default function HolographicWaitlistCard() {
  const [email, setEmail] = useState('');
  const [role, setRole] = useState('developer');
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [waitlistData, setWaitlistData] = useState<{
    position: number;
    referral_code: string;
    total_count: number;
  } | null>(null);

  const roles = [
    { id: 'developer', label: 'Backend / Fullstack Dev' },
    { id: 'founder', label: 'Founder / CEO' },
    { id: 'ecommerce', label: 'E-Commerce Store' },
    { id: 'security', label: 'Security & DevOps' },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const clientTelemetry = telemetry.getTelemetry();

      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          role,
          telemetry: clientTelemetry,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to reserve spot.');
      }

      setWaitlistData({
        position: data.position || 1421,
        referral_code: data.referral_code || 'INV-EARLY',
        total_count: data.total_count || 1421,
      });
      setSubmitted(true);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('Something went wrong. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const copyReferral = () => {
    if (!waitlistData?.referral_code) return;
    const shareUrl = `${window.location.origin}/waitlist?ref=${waitlistData.referral_code}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTwitter = () => {
    if (!waitlistData) return;
    const text = `Just secured Founding Member Pass #${waitlistData.position} for @InvinShield 🛡️⚡\n\nThe invisible zero-challenge bot blocker that kills conversion-destroying CAPTCHAs.\n\nClaim your spot:`;
    const shareUrl = `${window.location.origin}/waitlist?ref=${waitlistData.referral_code}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  return (
    <div id="waitlist-section" className="w-full max-w-xl mx-auto my-16 scroll-mt-24 px-4 sm:px-0">
      {!submitted ? (
        /* Linear-Style Waitlist Form */
        <div className="relative group">
          {/* Subtle outer glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-purple-500/20 rounded-3xl blur-xl opacity-75 group-hover:opacity-100 transition duration-500"></div>

          <div className="relative rounded-3xl glass-card p-6 sm:p-10 border border-white/10 shadow-2xl">
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono mb-4">
                <Sparkles className="w-3.5 h-3.5" /> Founding Access • v1.0 Private Beta
              </div>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                Reserve Your Access Key
              </h3>
              <p className="mt-2 text-slate-400 text-sm">
                Get early drop-in SDK access for PHP & Next.js. 0ms friction. Zero puzzle drops.
              </p>
            </div>

            {error && (
              <div className="mb-6 p-3.5 rounded-xl bg-red-950/60 border border-red-500/30 flex items-center gap-3 text-red-300 text-xs">
                <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                <span>{error}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              {/* Role Selector Pills */}
              <div>
                <label className="block text-xs font-mono uppercase text-slate-400 mb-2">
                  Select your role:
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {roles.map((r) => (
                    <button
                      type="button"
                      key={r.id}
                      onClick={() => setRole(r.id)}
                      className={`px-3 py-2 rounded-xl text-xs font-medium border text-left transition-all ${
                        role === r.id
                          ? 'bg-emerald-500/15 border-emerald-500/50 text-emerald-300 shadow-sm'
                          : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:border-slate-700 hover:text-slate-200'
                      }`}
                    >
                      {r.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Single-Line Email + Submit Button */}
              <div>
                <label htmlFor="email" className="block text-xs font-mono uppercase text-slate-400 mb-2">
                  Your work or personal email:
                </label>
                <div className="relative flex flex-col sm:flex-row items-center gap-2">
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@company.com"
                    required
                    className="w-full px-4 py-3.5 rounded-xl bg-slate-950/90 border border-white/10 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white placeholder-slate-500 text-sm outline-none transition-all"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full sm:w-auto shrink-0 flex items-center justify-center gap-2 py-3.5 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-bold text-xs uppercase tracking-wider shadow-lg shadow-emerald-500/25 active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
                  >
                    {loading ? (
                      <span>Verifying...</span>
                    ) : (
                      <>
                        <span>Get Pass</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 text-[11px] text-slate-500 font-mono">
                <span className="flex items-center gap-1.5">
                  <Shield className="w-3.5 h-3.5 text-emerald-400" />
                  Invisible Passive Protection
                </span>
                <span>Dispatched to ProForms VIP</span>
              </div>
            </form>
          </div>
        </div>
      ) : (
        /* Futuristic Cybernetic Holographic Pass */
        <div className="relative animate-fadeIn">
          {/* Hologram card outer glow */}
          <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/40 via-cyan-500/40 to-purple-500/40 rounded-3xl blur-2xl opacity-90"></div>

          <div className="relative rounded-3xl p-6 sm:p-8 bg-[#070d18] border border-emerald-500/40 shadow-2xl overflow-hidden hologram-shimmer">
            {/* Holographic Watermark Shield */}
            <div className="absolute -right-8 -bottom-8 w-44 h-44 text-emerald-500/10 pointer-events-none">
              <Shield className="w-full h-full" />
            </div>

            {/* Pass Header */}
            <div className="flex items-center justify-between pb-4 border-b border-white/10">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400">
                  <Shield className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-mono font-bold text-white block tracking-wider uppercase">InvinShield Pass</span>
                  <span className="text-[10px] text-emerald-400 font-mono">FOUNDING MEMBER • VIP ACCESS</span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-mono text-xs font-bold">
                VERIFIED
              </span>
            </div>

            {/* Pass Body */}
            <div className="my-6 space-y-4">
              <div className="flex justify-between items-baseline">
                <div>
                  <span className="text-[10px] uppercase font-mono text-slate-400 block">Queue Spot</span>
                  <span className="text-3xl sm:text-4xl font-black font-mono text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300">
                    #{waitlistData?.position}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block">Role Registered</span>
                  <span className="text-xs font-mono font-semibold text-slate-200 uppercase">
                    {role}
                  </span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-950/70 border border-white/10 flex items-center justify-between text-xs font-mono">
                <span className="text-slate-400">Personal Referral Code:</span>
                <span className="text-emerald-400 font-bold">{waitlistData?.referral_code}</span>
              </div>
            </div>

            {/* Pass Actions */}
            <div className="space-y-2.5 pt-2 border-t border-white/10">
              <div className="flex gap-2">
                <button
                  onClick={copyReferral}
                  className="flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-slate-900/90 hover:bg-slate-800 border border-slate-700 text-white text-xs font-semibold font-mono transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Link Copied!' : 'Copy Invite Link'}</span>
                </button>

                <button
                  onClick={shareToTwitter}
                  className="flex items-center justify-center gap-2 py-2.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-400 hover:to-blue-400 text-slate-950 text-xs font-bold transition-all cursor-pointer shadow-md"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on X (+5 Rank Jump)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
