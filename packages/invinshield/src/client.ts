'use client';

import { encodeToken } from './token.js';
import type { TelemetryData } from './types.js';

export type { TelemetryData } from './types.js';
export { encodeToken, decodeToken } from './token.js';

export class TelemetryCollector {
  private startTime: number = Date.now();
  private mousePoints: Array<{ x: number; y: number; t: number }> = [];
  private keystrokeTimes: number[] = [];
  private scrollCount: number = 0;
  private isTouch: boolean = false;
  private isListening: boolean = false;
  private siteKey?: string;

  private boundMouseMove?: (e: MouseEvent) => void;
  private boundKeyDown?: () => void;
  private boundScroll?: () => void;

  constructor(options?: { siteKey?: string }) {
    this.siteKey = options?.siteKey;
  }

  public init(options?: { siteKey?: string }): void {
    if (options?.siteKey) {
      this.siteKey = options.siteKey;
    }
    if (typeof window === 'undefined' || this.isListening) return;

    this.startTime = Date.now();
    this.isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    this.boundMouseMove = (e: MouseEvent) => {
      if (this.mousePoints.length < 150) {
        this.mousePoints.push({ x: e.clientX, y: e.clientY, t: Date.now() });
      }
    };

    this.boundKeyDown = () => {
      if (this.keystrokeTimes.length < 80) {
        this.keystrokeTimes.push(Date.now());
      }
    };

    this.boundScroll = () => {
      this.scrollCount += 1;
    };

    window.addEventListener('mousemove', this.boundMouseMove, { passive: true });
    window.addEventListener('keydown', this.boundKeyDown, { passive: true });
    window.addEventListener('scroll', this.boundScroll, { passive: true });
    this.isListening = true;
  }

  public destroy(): void {
    if (typeof window === 'undefined' || !this.isListening) return;
    if (this.boundMouseMove) window.removeEventListener('mousemove', this.boundMouseMove);
    if (this.boundKeyDown) window.removeEventListener('keydown', this.boundKeyDown);
    if (this.boundScroll) window.removeEventListener('scroll', this.boundScroll);
    this.isListening = false;
  }

  public getTelemetry(): TelemetryData {
    if (typeof window === 'undefined') {
      return {
        dwellTime: 1200,
        mouseMovementCount: 15,
        curvatureEntropy: 0.65,
        keystrokeCount: 0,
        keystrokeVariance: 0,
        scrollCount: 0,
        webdriver: false,
        userAgent: '',
        hardwareConcurrency: 4,
        screenDepth: 24,
        language: 'en-US',
        timezone: 'UTC',
        isTouchDevice: false,
        entropyCalculated: 0.85,
        siteKey: this.siteKey,
        issuedAt: Date.now(),
      };
    }

    const dwellTime = Date.now() - this.startTime;
    const mouseCount = this.mousePoints.length;

    // Natural trajectory curvature variance (humans don't move in dead straight lines)
    let curvatureVariance = 0;
    if (this.mousePoints.length >= 3) {
      let sum = 0;
      let count = 0;
      for (let i = 2; i < this.mousePoints.length; i++) {
        const p1 = this.mousePoints[i - 2];
        const p2 = this.mousePoints[i - 1];
        const p3 = this.mousePoints[i];
        const angle =
          Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p2.y - p1.y, p2.x - p1.x);
        sum += Math.abs(angle);
        count++;
      }
      curvatureVariance = Math.min(1.0, sum / (count || 1));
    }

    // Keystroke inter-key cadence standard deviation
    let keystrokeVariance = 0;
    if (this.keystrokeTimes.length >= 3) {
      const intervals: number[] = [];
      for (let i = 1; i < this.keystrokeTimes.length; i++) {
        intervals.push(this.keystrokeTimes[i] - this.keystrokeTimes[i - 1]);
      }
      const mean = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const variance =
        intervals.reduce((a, b) => a + (b - mean) ** 2, 0) / intervals.length;
      keystrokeVariance = Math.round(Math.sqrt(variance) * 100) / 100;
    }

    const nav = navigator as unknown as { webdriver?: boolean };
    const isWebdriver = Boolean(nav.webdriver);

    const entropy = Math.min(
      0.99,
      0.2 +
        (mouseCount > 5 ? 0.35 : 0.05) +
        (curvatureVariance > 0.2 ? 0.35 : 0.1) +
        (dwellTime > 1000 ? 0.1 : 0)
    );

    return {
      dwellTime,
      mouseMovementCount: mouseCount,
      curvatureEntropy: parseFloat(curvatureVariance.toFixed(3)),
      keystrokeCount: this.keystrokeTimes.length,
      keystrokeVariance,
      scrollCount: this.scrollCount,
      webdriver: isWebdriver,
      userAgent: navigator.userAgent,
      hardwareConcurrency: navigator.hardwareConcurrency || 4,
      screenDepth: window.screen?.colorDepth || 24,
      language: navigator.language || 'en-US',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      isTouchDevice: this.isTouch,
      entropyCalculated: parseFloat(entropy.toFixed(2)),
      siteKey: this.siteKey,
      issuedAt: Date.now(),
    };
  }

  /**
   * Generate a base64url token ready to send in a form field or JSON request.
   */
  public getToken(): string {
    return encodeToken(this.getTelemetry(), { siteKey: this.siteKey });
  }
}

export function createCollector(options?: { siteKey?: string }): TelemetryCollector {
  const collector = new TelemetryCollector(options);
  collector.init(options);
  return collector;
}

export const telemetry = new TelemetryCollector();
