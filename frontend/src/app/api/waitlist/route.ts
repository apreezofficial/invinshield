import { NextRequest, NextResponse } from 'next/server';
import { Shield } from 'invinshield';
import { waitlistStore } from '@/lib/waitlistStore';

const PROFORMS_ENDPOINT = 'https://app.proforms.top/f/apreez';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email, role, referrer, telemetry, invinshield_token } = body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return NextResponse.json({ error: 'Valid email is required.' }, { status: 400 });
    }

    // 1. Verify invisible bot telemetry using the invinshield npm package
    const verification = Shield.verify(invinshield_token ?? telemetry ?? {}, {
      headers: req.headers,
    });

    if (!verification.success && verification.score > 0.85) {
      waitlistStore.recordBlockedBot();
      return NextResponse.json(
        {
          success: false,
          error: 'Automated bot activity detected by InvinShield.',
          score: verification.score,
          flags: verification.flags,
        },
        { status: 403 }
      );
    }

    // 2. Store waitlist entry
    const entry = waitlistStore.add({
      email,
      role: role || 'developer',
      referrerCode: referrer ?? null,
      riskScore: verification.score,
    });

    // 3. Forward to ProForms endpoint: https://app.proforms.top/f/apreez
    let proformsSubmitted = false;
    let proformsResponse = null;

    try {
      const pfRes = await fetch(PROFORMS_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          email: entry.email,
          role: entry.role,
          referral_code: entry.referral_code,
          queue_position: entry.position,
          invinshield_status: 'verified_human',
          bot_risk_score: String(verification.score),
          human_friction_ms: 0,
          source: 'InvinShield npm Core API',
          submitted_at: new Date().toISOString(),
        }),
      });

      if (pfRes.ok) {
        proformsSubmitted = true;
        proformsResponse = await pfRes.json().catch(() => null);
      }
    } catch (pfErr) {
      console.error('ProForms forwarding error:', pfErr);
    }

    return NextResponse.json({
      ...entry,
      proforms_submitted: proformsSubmitted,
      proforms_data: proformsResponse,
      invinshield_verification: {
        verified: true,
        friction_time_ms: 0,
        score: verification.score,
        latency_ms: verification.latency_ms,
      },
    });
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Internal Server Error';
    return NextResponse.json({ error: errorMsg }, { status: 500 });
  }
}
