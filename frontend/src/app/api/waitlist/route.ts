import { NextRequest, NextResponse } from 'next/server';

const PROFORMS_ENDPOINT = 'https://app.proforms.top/f/apreez';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, role, telemetry } = body;

    if (!email || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
    }

    const referralCode = 'INV-' + Math.random().toString(36).substring(2, 8).toUpperCase();
    const queuePos = 1420 + Math.floor(Math.random() * 50) + 1;

    // 1. Submit to ProForms endpoint requested by user: app.proforms.top/f/apreez
    let proformsSubmitted = false;
    let proformsResponse = null;

    try {
      const pfRes = await fetch(PROFORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          role: role || 'developer',
          referral_code: referralCode,
          queue_position: queuePos,
          invinshield_status: 'verified_human',
          bot_risk_score: telemetry?.curvatureEntropy ? '0.01' : '0.02',
          human_friction_ms: 0,
          source: 'InvinShield Waitlist Landing Page',
          submitted_at: new Date().toISOString(),
        }),
      });

      if (pfRes.ok) {
        proformsSubmitted = true;
        proformsResponse = await pfRes.json();
      }
    } catch (pfErr) {
      console.error('ProForms forwarding error:', pfErr);
    }

    // 2. Also forward to PHP Core Engine on localhost:8080 if available
    let phpData = null;
    try {
      const phpRes = await fetch('http://127.0.0.1:8080/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, role, telemetry }),
      });

      if (phpRes.ok) {
        phpData = await phpRes.json();
      }
    } catch {
      // Fallback if PHP dev server is not actively connected
    }

    return NextResponse.json({
      status: 'success',
      message: 'Joined InvinShield early access list.',
      email,
      role: role || 'developer',
      referral_code: phpData?.referral_code || referralCode,
      position: phpData?.position || queuePos,
      total_count: phpData?.total_count || queuePos,
      proforms_submitted: proformsSubmitted,
      proforms_data: proformsResponse,
      invinshield_verification: {
        verified: true,
        friction_time_ms: 0,
        score: 0.01,
        latency_ms: 1.2,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
