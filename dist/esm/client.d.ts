import type { TelemetryData } from './types.js';
export type { TelemetryData } from './types.js';
export { encodeToken, decodeToken } from './token.js';
export interface AttachFormOptions {
    siteKey?: string;
    /** Hidden token input name (default: "invinshield_token"). */
    fieldName?: string;
    /** Invisible honeypot input name (default: "_invinshield_hp"). Set false to disable. */
    honeypotFieldName?: string | false;
}
export declare class TelemetryCollector {
    private startTime;
    private mousePoints;
    private keystrokeTimes;
    private scrollCount;
    private isTouch;
    private isListening;
    private siteKey?;
    private boundMouseMove?;
    private boundKeyDown?;
    private boundScroll?;
    constructor(options?: {
        siteKey?: string;
    });
    init(options?: {
        siteKey?: string;
    }): void;
    destroy(): void;
    getTelemetry(): TelemetryData;
    /**
     * Generate a base64url token ready to send in a form field or JSON request.
     */
    getToken(): string;
    /**
     * Convenience headers object for fetch() requests.
     */
    getHeaders(): Record<string, string>;
}
export declare function createCollector(options?: {
    siteKey?: string;
}): TelemetryCollector;
export declare const telemetry: TelemetryCollector;
/**
 * Attach invisible InvinShield protection to any HTML <form> element or CSS selector.
 * Injects the hidden token input + invisible honeypot, and refreshes the token right on submit.
 * Returns a cleanup function.
 */
export declare function attachToForm(formOrSelector: HTMLFormElement | string, options?: AttachFormOptions): () => void;
/**
 * Protect all matching <form> elements on the page (default: `form[data-invinshield]`).
 */
export declare function protectForms(selector?: string, options?: AttachFormOptions): () => void;
/**
 * Drop-in fetch() wrapper that automatically attaches the `x-invinshield-token` header.
 */
export declare function fetchProtected(input: RequestInfo | URL, init?: RequestInit): Promise<Response>;
