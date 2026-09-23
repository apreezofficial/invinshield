import { NextRequest, NextResponse } from 'next/server';
import { Shield } from 'invinshield';
import { waitlistStore } from '@/lib/waitlistStore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const tokenOrPayload = body.invinshield_token ?? body.telemetry ?? body;

    const result = Shield.verify(tokenOrPayload, {
      headers: req.headers,
    });

    if (!result.success) {
      waitlistStore.recordBlockedBot();
    }

    return NextResponse.json(result);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Verification failed';
    return NextResponse.json({ success: false, error: message }, { status: 400 });
  }
}
