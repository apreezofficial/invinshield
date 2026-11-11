import { createHmac, createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { analyzeTelemetry } from './analyzer.js';
import { decodeToken } from './token.js';
import type {
  SessionTokenPayload,
  ShieldConfig,
  TelemetryData,
  VerifyOptions,
  VerifyResult,
} from './types.js';

const DEFAULT_SECRET = 'invin_sk_dev_change_me_in_production';
export const DEFAULT_TOKEN_FIELD = 'invinshield_token';
export const DEFAULT_HONEYPOT_FIELD = '_invinshield_hp';

export class ShieldInstance {
  private secretKey: string;
  private threshold: number;
  private maxTokenAgeMs: number;

  constructor(config: ShieldConfig = {}) {
    this.secretKey =
      config.secretKey || process.env.INVINSHIELD_SECRET_KEY || DEFAULT_SECRET;
    this.threshold = config.threshold ?? 0.5;
    this.maxTokenAgeMs = config.maxTokenAgeMs ?? 5 * 60 * 1000;
  }

  public configure(config: string | ShieldConfig): void {
    if (typeof config === 'string') {
      this.secretKey = config;
      return;
    }
    if (config.secretKey !== undefined) this.secretKey = config.secretKey;
    if (config.threshold !== undefined) this.threshold = config.threshold;
    if (config.maxTokenAgeMs !== undefined) this.maxTokenAgeMs = config.maxTokenAgeMs;
  }

  /**
   * Verify an InvinShield token (base64url string) or raw telemetry object.
   */
  public verify(
    tokenOrPayload: string | Partial<TelemetryData> | null | undefined,
    options: VerifyOptions & { honeypot?: string } = {}
  ): VerifyResult {
    let payload: Partial<TelemetryData> = {};
    let tokenIssuedAt: number | undefined;

    if (typeof tokenOrPayload === 'string') {
      const decoded = decodeToken(tokenOrPayload);
      if (decoded) {
        payload = { ...decoded.payload };
        tokenIssuedAt = decoded.iat;
      } else {
        payload = {};
      }
    } else if (tokenOrPayload && typeof tokenOrPayload === 'object') {
      payload = { ...tokenOrPayload };
    }

    if (options.honeypot && !payload.honeypot) {
      payload.honeypot = options.honeypot;
    }

    return analyzeTelemetry(payload, {
      ...options,
      threshold: options.threshold ?? this.threshold,
      maxTokenAgeMs: options.maxTokenAgeMs ?? this.maxTokenAgeMs,
      tokenIssuedAt,
    });
  }

  /**
   * Verify a Web FormData object directly (ideal for Next.js Server Actions, Remix, SvelteKit).
   */
  public verifyFormData(
    formData: FormData,
    options: VerifyOptions & {
      fieldName?: string;
      honeypotFieldName?: string;
    } = {}
  ): VerifyResult {
    const fieldName = options.fieldName ?? DEFAULT_TOKEN_FIELD;
    const honeypotFieldName = options.honeypotFieldName ?? DEFAULT_HONEYPOT_FIELD;

    const rawToken = formData.get(fieldName);
    const rawHoneypot = formData.get(honeypotFieldName);

    return this.verify(typeof rawToken === 'string' ? rawToken : undefined, {
      ...options,
      honeypot: typeof rawHoneypot === 'string' ? rawHoneypot : undefined,
    });
  }

  /**
   * Issue an HMAC-SHA256 signed short-lived session token bound to client IP.
   */
  public issueSessionToken(clientIp: string, ttlSeconds = 300): string {
    const now = Math.floor(Date.now() / 1000);
    const data: SessionTokenPayload = {
      iat: now,
      exp: now + ttlSeconds,
      ip_hash: createHash('sha256')
        .update(`${clientIp}:${this.secretKey}`)
        .digest('hex'),
      nonce: randomBytes(8).toString('hex'),
    };
    const encoded = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
    const sig = createHmac('sha256', this.secretKey)
      .update(encoded)
      .digest('base64url');
    return `${encoded}.${sig}`;
  }

  /**
   * Verify an HMAC-SHA256 signed session token issued by issueSessionToken().
   */
  public verifySessionToken(
    token: string,
    clientIp?: string
  ): { valid: boolean; payload?: SessionTokenPayload; reason?: string } {
    if (!token || !token.includes('.')) {
      return { valid: false, reason: 'MALFORMED_SESSION_TOKEN' };
    }
    const [encoded, sig] = token.split('.');
    const expectedSig = createHmac('sha256', this.secretKey)
      .update(encoded)
      .digest('base64url');

    const sigBuf = Buffer.from(sig);
    const expBuf = Buffer.from(expectedSig);
    if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
      return { valid: false, reason: 'INVALID_SIGNATURE' };
    }

    try {
      const payload = JSON.parse(
        Buffer.from(encoded, 'base64url').toString('utf8')
      ) as SessionTokenPayload;
      const now = Math.floor(Date.now() / 1000);
      if (payload.exp < now) {
        return { valid: false, reason: 'EXPIRED_SESSION_TOKEN' };
      }
      if (clientIp) {
        const expectedIpHash = createHash('sha256')
          .update(`${clientIp}:${this.secretKey}`)
          .digest('hex');
        if (payload.ip_hash !== expectedIpHash) {
          return { valid: false, reason: 'IP_MISMATCH' };
        }
      }
      return { valid: true, payload };
    } catch {
      return { valid: false, reason: 'INVALID_PAYLOAD' };
    }
  }
}

const defaultShield = new ShieldInstance();

export const Shield = {
  configure: (config: string | ShieldConfig) => defaultShield.configure(config),
  verify: (
    tokenOrPayload: string | Partial<TelemetryData> | null | undefined,
    options?: VerifyOptions & { honeypot?: string }
  ) => defaultShield.verify(tokenOrPayload, options),
  verifyFormData: (
    formData: FormData,
    options?: VerifyOptions & { fieldName?: string; honeypotFieldName?: string }
  ) => defaultShield.verifyFormData(formData, options),
  issueSessionToken: (clientIp: string, ttlSeconds?: number) =>
    defaultShield.issueSessionToken(clientIp, ttlSeconds),
  verifySessionToken: (token: string, clientIp?: string) =>
    defaultShield.verifySessionToken(token, clientIp),
};

export function createShield(config: ShieldConfig = {}): ShieldInstance {
  return new ShieldInstance(config);
}

export interface KeyPair {
  siteKey: string;
  secretKey: string;
  mode: 'live' | 'test';
  createdAt: string;
}

/**
 * Generate a cryptographically random InvinShield site key & secret key pair.
 */
export function generateKeyPair(mode: 'live' | 'test' = 'live'): KeyPair {
  const prefix = mode === 'test' ? 'test' : 'live';
  return {
    siteKey: `invin_pk_${prefix}_${randomBytes(12).toString('hex')}`,
    secretKey: `invin_sk_${prefix}_${randomBytes(24).toString('hex')}`,
    mode,
    createdAt: new Date().toISOString(),
  };
}

/**
 * Verify a Web FormData object directly (Next.js Server Actions, Remix, SvelteKit, etc.).
 */
export function verifyFormData(
  formData: FormData,
  options: VerifyOptions & {
    shield?: ShieldInstance;
    fieldName?: string;
    honeypotFieldName?: string;
  } = {}
): VerifyResult {
  const instance = options.shield ?? defaultShield;
  return instance.verifyFormData(formData, options);
}

/**
 * Verify a standard Fetch API Request (Next.js App Router, Remix, SvelteKit, Cloudflare Workers, etc.).
 * Supports JSON, URL-encoded forms, multipart FormData, and `x-invinshield-token` headers.
 */
export async function verifyRequest(
  request: Request,
  options: VerifyOptions & {
    shield?: ShieldInstance;
    fieldName?: string;
    honeypotFieldName?: string;
  } = {}
): Promise<VerifyResult> {
  const instance = options.shield ?? defaultShield;
  const fieldName = options.fieldName ?? DEFAULT_TOKEN_FIELD;
  const honeypotFieldName = options.honeypotFieldName ?? DEFAULT_HONEYPOT_FIELD;
  const headerToken = request.headers.get('x-invinshield-token');

  let tokenOrPayload: string | Partial<TelemetryData> | undefined = headerToken ?? undefined;
  let honeypot: string | undefined;
  const contentType = request.headers.get('content-type') || '';

  try {
    const cloned = request.clone();
    if (contentType.includes('application/json')) {
      const body = (await cloned.json()) as Record<string, unknown>;
      if (!tokenOrPayload) {
        tokenOrPayload = (body[fieldName] ?? body.telemetry ?? body) as
          | string
          | Partial<TelemetryData>;
      }
      if (typeof body[honeypotFieldName] === 'string') {
        honeypot = body[honeypotFieldName] as string;
      }
    } else if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const form = await cloned.formData();
      if (!tokenOrPayload) {
        const field = form.get(fieldName);
        if (typeof field === 'string') tokenOrPayload = field;
      }
      const hp = form.get(honeypotFieldName);
      if (typeof hp === 'string') honeypot = hp;
    }
  } catch {
    // Fall through with headerToken or empty payload
  }

  return instance.verify(tokenOrPayload, {
    ...options,
    headers: request.headers,
    honeypot,
  });
}

/**
 * Drop-in Express / Connect middleware to protect JSON and HTML form routes.
 */
export function expressMiddleware(
  options: VerifyOptions & {
    shield?: ShieldInstance;
    fieldName?: string;
    honeypotFieldName?: string;
    headerName?: string;
    onBlock?: (
      req: unknown,
      res: { status: (code: number) => { json: (body: unknown) => void } },
      result: VerifyResult
    ) => void;
  } = {}
) {
  const instance = options.shield ?? defaultShield;
  const fieldName = options.fieldName ?? DEFAULT_TOKEN_FIELD;
  const honeypotFieldName = options.honeypotFieldName ?? DEFAULT_HONEYPOT_FIELD;
  const headerName = (options.headerName ?? 'x-invinshield-token').toLowerCase();

  return (
    req: {
      headers?: Record<string, string | string[] | undefined>;
      body?: Record<string, unknown>;
      invinshield?: VerifyResult;
    },
    res: { status: (code: number) => { json: (body: unknown) => void } },
    next: (err?: unknown) => void
  ) => {
    const headerVal = req.headers?.[headerName];
    const tokenFromHeader = Array.isArray(headerVal) ? headerVal[0] : headerVal;
    const tokenOrPayload = (tokenFromHeader ??
      req.body?.[fieldName] ??
      req.body?.telemetry) as string | Partial<TelemetryData> | undefined;
    const honeypot =
      typeof req.body?.[honeypotFieldName] === 'string'
        ? (req.body[honeypotFieldName] as string)
        : undefined;

    const result = instance.verify(tokenOrPayload, {
      ...options,
      headers: req.headers,
      honeypot,
    });

    req.invinshield = result;

    if (!result.success) {
      if (options.onBlock) {
        options.onBlock(req, res, result);
        return;
      }
      res.status(403).json({
        success: false,
        error: 'Automated bot activity detected by InvinShield.',
        score: result.score,
        flags: result.flags,
      });
      return;
    }

    next();
  };
}
