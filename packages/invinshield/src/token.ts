import type { TelemetryData, TokenEnvelope } from './types.js';

function toBase64Url(str: string): string {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(str, 'utf8')
      .toString('base64')
      .replace(/\+/g, '-')
      .replace(/\//g, '_')
      .replace(/=+$/g, '');
  }
  const bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function fromBase64Url(b64url: string): string {
  const padded = b64url.replace(/-/g, '+').replace(/_/g, '/');
  const padLen = (4 - (padded.length % 4)) % 4;
  const b64 = padded + '='.repeat(padLen);

  if (typeof Buffer !== 'undefined') {
    return Buffer.from(b64, 'base64').toString('utf8');
  }
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return new TextDecoder().decode(bytes);
}

/**
 * Encode client telemetry into a compact base64url InvinShield token.
 */
export function encodeToken(
  payload: Partial<TelemetryData>,
  options?: { siteKey?: string }
): string {
  const envelope: TokenEnvelope = {
    v: 1,
    siteKey: options?.siteKey ?? payload.siteKey,
    iat: Date.now(),
    payload,
  };
  return toBase64Url(JSON.stringify(envelope));
}

/**
 * Decode a base64url (or standard base64) InvinShield token back into telemetry payload.
 * Returns null if the token cannot be parsed.
 */
export function decodeToken(token: string): {
  payload: Partial<TelemetryData>;
  iat?: number;
  siteKey?: string;
} | null {
  if (!token || typeof token !== 'string') return null;
  try {
    const json = fromBase64Url(token.trim());
    const parsed = JSON.parse(json) as Partial<TokenEnvelope> & Partial<TelemetryData>;
    if (!parsed || typeof parsed !== 'object') return null;

    if (parsed.payload && typeof parsed.payload === 'object') {
      return {
        payload: parsed.payload,
        iat: typeof parsed.iat === 'number' ? parsed.iat : parsed.payload.issuedAt,
        siteKey: typeof parsed.siteKey === 'string' ? parsed.siteKey : parsed.payload.siteKey,
      };
    }

    return {
      payload: parsed,
      iat: typeof parsed.issuedAt === 'number' ? parsed.issuedAt : undefined,
      siteKey: typeof parsed.siteKey === 'string' ? parsed.siteKey : undefined,
    };
  } catch {
    return null;
  }
}
