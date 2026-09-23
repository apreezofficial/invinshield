'use client';

import React, { useState } from 'react';
import { ArrowRight, CheckCircle2, Copy, Check, Share2, Sparkles, Shield, AlertCircle } from 'lucide-react';
import { telemetry } from '@/lib/telemetry';

export default function WaitlistForm() {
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
    message: string;
  } | null>(null);

  const roles = [
    { id: 'developer', label: 'Developer / Engineer' },
    { id: 'ecommerce', label: 'E-Commerce / Store Owner' },
    { id: 'security', label: 'Security / DevOps' },
    { id: 'founder', label: 'Founder / Product' },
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
        throw new Error(data.error || 'Failed to join waitlist.');
      }

      setWaitlistData({
        position: data.position || 1421,
        referral_code: data.referral_code || 'INV-EARLY',
        total_count: data.total_count || 1421,
        message: data.message || 'Welcome to InvinShield Early Access!',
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
    const text = `Just secured early access to @InvinShield — the invisible zero-friction bot blocker that replaces awful puzzle CAPTCHAs. 🛡️⚡\n\nClaim your spot:`;
    const shareUrl = `${window.location.origin}/waitlist?ref=${waitlistData.referral_code}`;
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(shareUrl)}`, '_blank');
  };

  return (
    <div id="waitlist-section" className="w-full max-w-xl mx-auto my-12 scroll-mt-24">
      <div className="relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-emerald-500/20 via-cyan-500/20 to-emerald-500/20 rounded-3xl blur-xl opacity-60"></div>

        <div className="relative rounded-3xl bg-[#090f1d] border border-white/10 p-6 sm:p-10 shadow-2xl">
          {!submitted ? (
            <div>
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-mono mb-3">
                  <Sparkles className="w-3.5 h-3.5" /> Early Access v1.0
                </div>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
                  Join the InvinShield Waitlist
                </h3>
                <p className="mt-2 text-slate-400 text-sm">
                  Be first in line to integrate invisible bot protection. Zero puzzles. Zero friction.
                </p>
              </div>

              {error && (
                <div className="mb-6 p-3.5 rounded-xl bg-red-950/40 border border-red-500/30 flex items-center gap-3 text-red-300 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0 text-red-400" />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                {/* Role Selector Chips */}
                <div>
                  <label className="block text-xs font-mono uppercase text-slate-400 mb-2">
                    I am building as a:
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

                {/* Email Input */}
                <div>
                  <label htmlFor="email" className="block text-xs font-mono uppercase text-slate-400 mb-2">
                    Work or personal email:
                  </label>
                  <div className="relative">
                    <input
                      id="email"
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="alex@acme.com"
                      required
                      className="w-full px-4 py-3.5 rounded-xl bg-slate-950/80 border border-slate-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 text-white placeholder-slate-500 text-sm outline-none transition-all"
                    />
                  </div>
                </div>

                {/* Submit Button */}
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full group flex items-center justify-center gap-2 py-4 px-6 rounded-xl bg-gradient-to-r from-emerald-500 to-emerald-400 hover:from-emerald-400 hover:to-emerald-300 text-slate-950 font-bold text-sm tracking-wide shadow-lg shadow-emerald-500/20 active:scale-[0.99] transition-all disabled:opacity-50 cursor-pointer"
                >
                  {loading ? (
                    <span>Verifying telemetry & joining...</span>
                  ) : (
                    <>
                      <span>Claim Early Access</span>
                      <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
                    </>
                  )}
                </button>

                <div className="flex items-center justify-center gap-2 text-[11px] text-slate-500 font-mono pt-1">
                  <Shield className="w-3.5 h-3.5 text-emerald-500/70" />
                  <span>Protected invisibly by InvinShield • 0ms friction</span>
                </div>
              </form>
            </div>
          ) : (
            /* Success confirmation card */
            <div className="text-center py-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto mb-5 shadow-lg shadow-emerald-500/20">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-mono uppercase mb-2">
                Access Reserved
              </span>

              <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
                You’re on the waitlist!
              </h3>
              <p className="mt-2 text-slate-400 text-sm max-w-md mx-auto">
                {waitlistData?.message} We’ll notify you at <span className="text-white font-medium">{email}</span> as developer spots open.
              </p>

              {/* Queue Position Box */}
              <div className="my-6 p-5 rounded-2xl bg-slate-950/80 border border-slate-800 max-w-sm mx-auto">
                <span className="text-xs font-mono uppercase text-slate-400 block mb-1">
                  Your Waitlist Queue Number
                </span>
                <span className="text-4xl font-extrabold font-mono text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400">
                  #{waitlistData?.position}
                </span>
                <span className="text-[11px] text-slate-500 block mt-1">
                  Ahead of {(waitlistData?.total_count ?? 1421) - 1} developers
                </span>
              </div>

              {/* Referral sharing */}
              <div className="space-y-3 max-w-sm mx-auto">
                <div className="flex items-center gap-2">
                  <div className="flex-1 px-3.5 py-2.5 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono text-slate-300 truncate text-left">
                    Code: <span className="text-emerald-400 font-semibold">{waitlistData?.referral_code}</span>
                  </div>

                  <button
                    onClick={copyReferral}
                    className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold transition-colors"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span>{copied ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>

                <button
                  onClick={shareToTwitter}
                  className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-white text-xs font-semibold transition-colors"
                >
                  <Share2 className="w-4 h-4 text-cyan-400" />
                  <span>Share on X / Twitter (+5 spots jump)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
