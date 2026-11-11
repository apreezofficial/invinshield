import type { SessionTokenPayload, ShieldConfig, TelemetryData, VerifyOptions, VerifyResult } from './types.js';
export declare const DEFAULT_TOKEN_FIELD = "invinshield_token";
export declare const DEFAULT_HONEYPOT_FIELD = "_invinshield_hp";
export declare class ShieldInstance {
    private secretKey;
    private threshold;
    private maxTokenAgeMs;
    constructor(config?: ShieldConfig);
    configure(config: string | ShieldConfig): void;
    /**
     * Verify an InvinShield token (base64url string) or raw telemetry object.
     */
    verify(tokenOrPayload: string | Partial<TelemetryData> | null | undefined, options?: VerifyOptions & {
        honeypot?: string;
    }): VerifyResult;
    /**
     * Verify a Web FormData object directly (ideal for Next.js Server Actions, Remix, SvelteKit).
     */
    verifyFormData(formData: FormData, options?: VerifyOptions & {
        fieldName?: string;
        honeypotFieldName?: string;
    }): VerifyResult;
    /**
     * Issue an HMAC-SHA256 signed short-lived session token bound to client IP.
     */
    issueSessionToken(clientIp: string, ttlSeconds?: number): string;
    /**
     * Verify an HMAC-SHA256 signed session token issued by issueSessionToken().
     */
    verifySessionToken(token: string, clientIp?: string): {
        valid: boolean;
        payload?: SessionTokenPayload;
        reason?: string;
    };
}
export declare const Shield: {
    configure: (config: string | ShieldConfig) => void;
    verify: (tokenOrPayload: string | Partial<TelemetryData> | null | undefined, options?: VerifyOptions & {
        honeypot?: string;
    }) => VerifyResult;
    verifyFormData: (formData: FormData, options?: VerifyOptions & {
        fieldName?: string;
        honeypotFieldName?: string;
    }) => VerifyResult;
    issueSessionToken: (clientIp: string, ttlSeconds?: number) => string;
    verifySessionToken: (token: string, clientIp?: string) => {
        valid: boolean;
        payload?: SessionTokenPayload;
        reason?: string;
    };
};
export declare function createShield(config?: ShieldConfig): ShieldInstance;
export interface KeyPair {
    siteKey: string;
    secretKey: string;
    mode: 'live' | 'test';
    createdAt: string;
}
/**
 * Generate a cryptographically random InvinShield site key & secret key pair.
 */
export declare function generateKeyPair(mode?: 'live' | 'test'): KeyPair;
/**
 * Verify a Web FormData object directly (Next.js Server Actions, Remix, SvelteKit, etc.).
 */
export declare function verifyFormData(formData: FormData, options?: VerifyOptions & {
    shield?: ShieldInstance;
    fieldName?: string;
    honeypotFieldName?: string;
}): VerifyResult;
/**
 * Verify a standard Fetch API Request (Next.js App Router, Remix, SvelteKit, Cloudflare Workers, etc.).
 * Supports JSON, URL-encoded forms, multipart FormData, and `x-invinshield-token` headers.
 */
export declare function verifyRequest(request: Request, options?: VerifyOptions & {
    shield?: ShieldInstance;
    fieldName?: string;
    honeypotFieldName?: string;
}): Promise<VerifyResult>;
/**
 * Drop-in Express / Connect middleware to protect JSON and HTML form routes.
 */
export declare function expressMiddleware(options?: VerifyOptions & {
    shield?: ShieldInstance;
    fieldName?: string;
    honeypotFieldName?: string;
    headerName?: string;
    onBlock?: (req: unknown, res: {
        status: (code: number) => {
            json: (body: unknown) => void;
        };
    }, result: VerifyResult) => void;
}): (req: {
    headers?: Record<string, string | string[] | undefined>;
    body?: Record<string, unknown>;
    invinshield?: VerifyResult;
}, res: {
    status: (code: number) => {
        json: (body: unknown) => void;
    };
}, next: (err?: unknown) => void) => void;
