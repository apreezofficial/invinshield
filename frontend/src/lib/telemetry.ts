'use client';

export interface TelemetryData {
  dwellTime: number;
  mouseMovementCount: number;
  curvatureEntropy: number;
  webdriver: boolean;
  userAgent: string;
  hardwareConcurrency: number;
  screenDepth: number;
  language: string;
  timezone: string;
  isTouchDevice: boolean;
  entropyCalculated: number;
}

class TelemetryCollector {
  private startTime: number = Date.now();
  private mousePoints: Array<{ x: number; y: number; t: number }> = [];
  private isTouch: boolean = false;
  private isListening: boolean = false;

  public init() {
    if (typeof window === 'undefined' || this.isListening) return;

    this.startTime = Date.now();
    this.isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;

    const onMouseMove = (e: MouseEvent) => {
      if (this.mousePoints.length < 150) {
        this.mousePoints.push({ x: e.clientX, y: e.clientY, t: Date.now() });
      }
    };

    window.addEventListener('mousemove', onMouseMove, { passive: true });
    this.isListening = true;
  }

  public getTelemetry(): TelemetryData {
    if (typeof window === 'undefined') {
      return {
        dwellTime: 1200,
        mouseMovementCount: 15,
        curvatureEntropy: 0.65,
        webdriver: false,
        userAgent: '',
        hardwareConcurrency: 4,
        screenDepth: 24,
        language: 'en-US',
        timezone: 'UTC',
        isTouchDevice: false,
        entropyCalculated: 0.85
      };
    }

    const dwellTime = Date.now() - this.startTime;
    const mouseCount = this.mousePoints.length;

    // Calculate natural trajectory curvature variance (humans don't move in dead straight computer lines)
    let curvatureVariance = 0;
    if (this.mousePoints.length >= 3) {
      let angles: number[] = [];
      for (let i = 2; i < this.mousePoints.length; i++) {
        const p1 = this.mousePoints[i - 2];
        const p2 = this.mousePoints[i - 1];
        const p3 = this.mousePoints[i];
        const angle = Math.atan2(p3.y - p2.y, p3.x - p2.x) - Math.atan2(p2.y - p1.y, p2.x - p1.x);
        angles.push(Math.abs(angle));
      }
      const sum = angles.reduce((a, b) => a + b, 0);
      curvatureVariance = Math.min(1.0, sum / (angles.length || 1));
    }

    // Check navigator.webdriver (common in automated Selenium / Puppeteer)
    const nav = navigator as unknown as { webdriver?: boolean };
    const isWebdriver = Boolean(nav.webdriver);

    const entropy = Math.min(
      0.99,
      0.2 + (mouseCount > 5 ? 0.35 : 0.05) + (curvatureVariance > 0.2 ? 0.35 : 0.1) + (dwellTime > 1000 ? 0.1 : 0)
    );

    return {
      dwellTime,
      mouseMovementCount: mouseCount,
      curvatureEntropy: parseFloat(curvatureVariance.toFixed(3)),
      webdriver: isWebdriver,
      userAgent: navigator.userAgent,
      hardwareConcurrency: navigator.hardwareConcurrency || 4,
      screenDepth: window.screen?.colorDepth || 24,
      language: navigator.language || 'en-US',
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC',
      isTouchDevice: this.isTouch,
      entropyCalculated: parseFloat(entropy.toFixed(2))
    };
  }
}

export const telemetry = new TelemetryCollector();
