import { NextResponse } from 'next/server';
import { waitlistStore } from '@/lib/waitlistStore';

export const dynamic = 'force-dynamic';

export async function GET() {
  return NextResponse.json({
    total_waitlist: waitlistStore.getTotalCount(),
    blocked_bots_today: waitlistStore.getBlockedBotsCount(),
    avg_human_friction_ms: 0,
  });
}
