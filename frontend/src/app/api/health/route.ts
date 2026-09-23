import { NextResponse } from 'next/server';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    service: 'InvinShield Core Engine',
    package: 'invinshield@1.0.0',
    status: 'operational',
    engine: `Node.js ${process.version}`,
    features: [
      'zero_challenge_bot_protection',
      'passive_entropy_scoring',
      'headless_detection',
      'hmac_session_tokens',
      'npm_sdk_ready',
    ],
    timestamp: Math.floor(Date.now() / 1000),
  });
}
