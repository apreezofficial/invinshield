import { randomBytes } from 'node:crypto';

export interface WaitlistEntry {
  id: number;
  email: string;
  role: string;
  referral_code: string;
  referrer_code: string | null;
  risk_score: number;
  created_at: string;
}

const BASE_WAITLIST_OFFSET = 1420;
const BASE_BLOCKED_BOTS = 38924;

class WaitlistStore {
  private entries = new Map<string, WaitlistEntry>();
  private nextId = 1;
  private blockedBots = BASE_BLOCKED_BOTS;

  public add(params: {
    email: string;
    role?: string;
    referrerCode?: string | null;
    riskScore?: number;
  }) {
    const email = params.email.trim().toLowerCase();
    const role = params.role || 'developer';
    const existing = this.entries.get(email);

    if (existing) {
      return {
        status: 'already_registered' as const,
        message: 'You are already on the waitlist!',
        id: existing.id,
        email: existing.email,
        role: existing.role,
        referral_code: existing.referral_code,
        position: BASE_WAITLIST_OFFSET + existing.id,
        total_count: this.getTotalCount(),
      };
    }

    const id = this.nextId++;
    const referralCode = 'INV-' + randomBytes(3).toString('hex').toUpperCase();
    const entry: WaitlistEntry = {
      id,
      email,
      role,
      referral_code: referralCode,
      referrer_code: params.referrerCode ?? null,
      risk_score: params.riskScore ?? 0.01,
      created_at: new Date().toISOString(),
    };
    this.entries.set(email, entry);

    return {
      status: 'success' as const,
      message: 'Successfully joined the InvinShield early access waitlist.',
      id,
      email,
      role,
      referral_code: referralCode,
      position: BASE_WAITLIST_OFFSET + id,
      total_count: this.getTotalCount(),
    };
  }

  public recordBlockedBot() {
    this.blockedBots += 1;
  }

  public getTotalCount(): number {
    return BASE_WAITLIST_OFFSET + this.entries.size;
  }

  public getBlockedBotsCount(): number {
    return this.blockedBots;
  }
}

const globalForStore = globalThis as unknown as { __invinshieldWaitlist?: WaitlistStore };

export const waitlistStore =
  globalForStore.__invinshieldWaitlist ??
  (globalForStore.__invinshieldWaitlist = new WaitlistStore());
