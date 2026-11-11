"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.analyzeTelemetry = analyzeTelemetry;
const HEADLESS_UA_REGEX = /HeadlessChrome|PhantomJS|Selenium|Puppeteer|Playwright|webdriver|python-requests|curl\/|wget\/|scrapy|httpclient/i;
function extractHeader(headers, name) {
    if (!headers)
        return '';
    if (typeof Headers !== 'undefined' && headers instanceof Headers) {
        return headers.get(name) ?? '';
    }
    const target = name.toLowerCase();
    for (const [k, v] of Object.entries(headers)) {
        if (k.toLowerCase() === target) {
            return Array.isArray(v) ? (v[0] ?? '') : (v ?? '');
        }
    }
    return '';
}
/**
 * Analyze passive client telemetry collected by InvinShield and return a sub-millisecond risk assessment.
 */
function analyzeTelemetry(payload, options = {}) {
    const start = performance.now();
    const threshold = options.threshold ?? 0.5;
    const maxTokenAgeMs = options.maxTokenAgeMs ?? 5 * 60 * 1000;
    let risk = 0.0;
    const flags = [];
    // 0. Honeypot field check (instant bot signal)
    if (typeof payload.honeypot === 'string' && payload.honeypot.trim().length > 0) {
        risk += 0.95;
        flags.push('HONEYPOT_TRIGGERED');
    }
    // 1. Automated webdriver flag
    if (payload.webdriver) {
        risk += 0.85;
        flags.push('AUTOMATED_WEBDRIVER_DETECTED');
    }
    // 2. Headless browser / scraper User-Agent anomalies
    const headerUA = options.userAgent ?? extractHeader(options.headers, 'user-agent');
    const userAgent = headerUA || payload.userAgent || '';
    if (HEADLESS_UA_REGEX.test(userAgent)) {
        risk += 0.9;
        flags.push('HEADLESS_SIGNATURE');
    }
    // 3. Interaction timing analysis
    const dwellTime = Number(payload.dwellTime ?? 0);
    if (dwellTime > 0 && dwellTime < 400) {
        risk += 0.65;
        flags.push('SUPERHUMAN_SUBMISSION_SPEED');
    }
    else if (dwellTime >= 800) {
        risk -= 0.1;
    }
    // 4. Mouse entropy & trajectory curvature
    const mouseEventsCount = Number(payload.mouseMovementCount ?? 0);
    const curvatureEntropy = Number(payload.curvatureEntropy ?? 0);
    const isTouchDevice = Boolean(payload.isTouchDevice);
    if (mouseEventsCount === 0 && !isTouchDevice) {
        risk += 0.4;
        flags.push('ZERO_MOUSE_ENTROPY');
    }
    else if (curvatureEntropy > 0.4) {
        risk -= 0.25;
        flags.push('ORGANIC_CURVE_CONFIRMED');
    }
    // 5. Natural keystroke cadence bonus (if collected)
    const keystrokeCount = Number(payload.keystrokeCount ?? 0);
    const keystrokeVariance = Number(payload.keystrokeVariance ?? 0);
    if (keystrokeCount >= 4 && keystrokeVariance > 10) {
        risk -= 0.1;
        flags.push('NATURAL_TIMING_CADENCE');
    }
    // 6. Hardware fingerprint consistency
    const hardwareConcurrency = Number(payload.hardwareConcurrency ?? 0);
    const screenDepth = Number(payload.screenDepth ?? 24);
    if (hardwareConcurrency === 0 || screenDepth === 0) {
        risk += 0.35;
        flags.push('INCONSISTENT_HARDWARE_SPECS');
    }
    // 7. Language & timezone sanity
    if (!payload.language || !payload.timezone) {
        risk += 0.2;
        flags.push('MISSING_LOCALE_TRAITS');
    }
    // 8. Token staleness / replay window check
    const issuedAt = options.tokenIssuedAt ?? payload.issuedAt;
    if (typeof issuedAt === 'number' && issuedAt > 0) {
        const age = Date.now() - issuedAt;
        if (age > maxTokenAgeMs) {
            risk += 0.45;
            flags.push('STALE_TOKEN_WINDOW');
        }
        else if (age < -60_000) {
            risk += 0.45;
            flags.push('FUTURE_TIMESTAMP_ANOMALY');
        }
    }
    // Normalize risk score between 0.01 and 0.99
    risk = Math.max(0.01, Math.min(0.99, risk));
    risk = Math.round(risk * 1000) / 1000;
    const isHuman = risk < threshold;
    const humanConfidence = `${Math.round((1 - risk) * 1000) / 10}%`;
    const executionMs = Math.round((performance.now() - start) * 100) / 100;
    const nowSec = Math.floor(Date.now() / 1000);
    return {
        success: isHuman,
        is_human: isHuman,
        score: risk,
        risk_score: risk,
        human_confidence: humanConfidence,
        flags,
        latency_ms: executionMs,
        execution_time_ms: executionMs,
        timestamp: nowSec,
        verified_at: new Date().toISOString(),
    };
}
