import type { TelemetryData } from './types.js';
/**
 * Encode client telemetry into a compact base64url InvinShield token.
 */
export declare function encodeToken(payload: Partial<TelemetryData>, options?: {
    siteKey?: string;
}): string;
/**
 * Decode a base64url (or standard base64) InvinShield token back into telemetry payload.
 * Returns null if the token cannot be parsed.
 */
export declare function decodeToken(token: string): {
    payload: Partial<TelemetryData>;
    iat?: number;
    siteKey?: string;
} | null;
