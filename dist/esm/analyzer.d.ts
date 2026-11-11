import type { TelemetryData, VerifyOptions, VerifyResult } from './types.js';
/**
 * Analyze passive client telemetry collected by InvinShield and return a sub-millisecond risk assessment.
 */
export declare function analyzeTelemetry(payload: Partial<TelemetryData>, options?: VerifyOptions & {
    tokenIssuedAt?: number;
}): VerifyResult;
