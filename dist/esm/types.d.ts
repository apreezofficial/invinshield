export interface TelemetryData {
    dwellTime: number;
    mouseMovementCount: number;
    curvatureEntropy: number;
    keystrokeCount?: number;
    keystrokeVariance?: number;
    scrollCount?: number;
    webdriver: boolean;
    userAgent: string;
    hardwareConcurrency: number;
    screenDepth: number;
    language: string;
    timezone: string;
    isTouchDevice: boolean;
    entropyCalculated: number;
    honeypot?: string;
    siteKey?: string;
    issuedAt?: number;
}
export interface TokenEnvelope {
    v: 1;
    siteKey?: string;
    iat: number;
    payload: Partial<TelemetryData>;
}
export interface ShieldConfig {
    secretKey?: string;
    /** Risk score threshold above which a request is treated as a bot (default: 0.5). */
    threshold?: number;
    /** Maximum age in ms for a client-generated token before flagging stale (default: 5 minutes). */
    maxTokenAgeMs?: number;
}
export interface VerifyOptions {
    /** HTTP request headers (Record, Headers, or Node IncomingHttpHeaders). */
    headers?: Record<string, string | string[] | undefined> | Headers;
    /** Override User-Agent directly. */
    userAgent?: string;
    /** Override risk threshold for this check (default: 0.5). */
    threshold?: number;
    /** Override max token age in ms (default: 5 minutes). */
    maxTokenAgeMs?: number;
}
export interface VerifyResult {
    success: boolean;
    is_human: boolean;
    score: number;
    risk_score: number;
    human_confidence: string;
    flags: string[];
    latency_ms: number;
    execution_time_ms: number;
    timestamp: number;
    verified_at: string;
}
export interface SessionTokenPayload {
    iat: number;
    exp: number;
    ip_hash: string;
    nonce: string;
}
