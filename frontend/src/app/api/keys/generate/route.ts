import { NextRequest, NextResponse } from 'next/server';
import { generateKeyPair } from 'invinshield';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const mode = body?.mode === 'test' ? 'test' : 'live';
    const keys = generateKeyPair(mode);
    return NextResponse.json(keys);
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Failed to generate keys';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
