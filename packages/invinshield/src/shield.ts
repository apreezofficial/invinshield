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
    options: VerifyOptions = {}
  ): VerifyResult {
    let payload: Partial<TelemetryData> = {};
    let tokenIssuedAt: number | undefined;

    if (typeof tokenOrPayload === 'string') {
      const decoded = decodeToken(tokenOrPayload);
      if (decoded) {
        payload = decoded.payload;
        tokenIssuedAt = decoded.iat;
      } else {
        // Unparseable token string: treat as suspicious empty payload
        payload = {};
      }
    } else if (tokenOrPayload && typeof tokenOrPayload === 'object') {
      payload = tokenOrPayload;
    }

    return analyzeTelemetry(payload, {
      ...options,
      threshold: options.threshold ?? this.threshold,
      maxTokenAgeMs: options.maxTokenAgeMs ?? this.maxTokenAgeMs,
      tokenIssuedAt,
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
    options?: VerifyOptions
  ) => defaultShield.verify(tokenOrPayload, options),
  issueSessionToken: (clientIp: string, ttlSeconds?: number) =>
    defaultShield.issueSessionToken(clientIp, ttlSeconds),
  verifySessionToken: (token: string, clientIp?: string) =>
    defaultShield.verifySessionToken(token, clientIp),
};

export function createShield(config: ShieldConfig = {}): ShieldInstance {
  return new ShieldInstance(config);
}

/**
 * Verify a standard Fetch API Request (works in Next.js App Router, Remix, SvelteKit, Cloudflare Workers, etc.).
 * Looks for `invinshield_token` or `telemetry` in JSON/FormData body or `x-invinshield-token` header.
 */
export async function verifyRequest(
  request: Request,
  options: VerifyOptions & { shield?: ShieldInstance } = {}
): Promise<VerifyResult> {
  const instance = options.shield ?? defaultShield;
  const headerToken = request.headers.get('x-invinshield-token');

  if (headerToken) {
    return instance.verify(headerToken, {
      ...options,
      headers: request.headers,
    });
  }

  let tokenOrPayload: string | Partial<TelemetryData> | undefined;
  const contentType = request.headers.get('content-type') || '';

  try {
    const cloned = request.clone();
    if (contentType.includes('application/json')) {
      const body = (await cloned.json()) as Record<string, unknown>;
      tokenOrPayload = (body.invinshield_token ?? body.telemetry ?? body) as
        | string
        | Partial<TelemetryData>;
    } else if (
      contentType.includes('application/x-www-form-urlencoded') ||
      contentType.includes('multipart/form-data')
    ) {
      const form = await cloned.formData();
      const field = form.get('invinshield_token');
      if (typeof field === 'string') {
        tokenOrPayload = field;
      }
    }
  } catch {
    // Fall through with empty payload
  }

  return instance.verify(tokenOrPayload, {
    ...options,
    headers: request.headers,
  });
}

/**
 * Drop-in Express / Connect middleware to protect any route.
 */
export function expressMiddleware(
  options: VerifyOptions & {
    shield?: ShieldInstance;
    fieldName?: string;
    headerName?: string;
    onBlock?: (req: unknown, res: { status: (code: number) => { json: (body: unknown) => void } }, result: VerifyResult) => void;
  } = {}
) {
  const instance = options.shield ?? defaultShield;
  const fieldName = options.fieldName ?? 'invinshield_token';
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

    const result = instance.verify(tokenOrPayload, {
      ...options,
      headers: req.headers,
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
