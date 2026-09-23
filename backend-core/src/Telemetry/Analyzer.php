<?php

namespace InvinShield\Telemetry;

class Analyzer
{
    /**
     * Analyze telemetry payload collected invisibly by InvinShield frontend.
     * Returns an array with [is_human (bool), risk_score (float 0.0 - 1.0), flags (array), execution_time_ms (float)].
     */
    public static function analyze(array $payload, array $serverData = []): array
    {
        $start = microtime(true);
        $risk = 0.0;
        $flags = [];

        // 1. Check for automated webdriver flag
        if (!empty($payload['webdriver'])) {
            $risk += 0.85;
            $flags[] = 'AUTOMATED_WEBDRIVER_DETECTED';
        }

        // 2. Check for Headless Chrome / Puppeteer anomalies
        $userAgent = $serverData['HTTP_USER_AGENT'] ?? ($payload['userAgent'] ?? '');
        if (preg_match('/HeadlessChrome|PhantomJS|Selenium|Puppeteer/i', $userAgent)) {
            $risk += 0.90;
            $flags[] = 'HEADLESS_SIGNATURE';
        }

        // 3. Interaction timing analysis
        $pageDwellTime = (float)($payload['dwellTime'] ?? 0); // ms spent on page before submit
        if ($pageDwellTime > 0 && $pageDwellTime < 400) {
            // Superhuman submission speed (< 400ms)
            $risk += 0.65;
            $flags[] = 'SUPERHUMAN_SUBMISSION_SPEED';
        } elseif ($pageDwellTime >= 800) {
            $risk -= 0.10;
        }

        // 4. Mouse Entropy & Trajectory curvature
        $mouseEventsCount = (int)($payload['mouseMovementCount'] ?? 0);
        $mouseCurvatureScore = (float)($payload['curvatureEntropy'] ?? 0.0);

        if ($mouseEventsCount === 0 && ($payload['isTouchDevice'] ?? false) === false) {
            // Desktop device with zero mouse moves before submit
            $risk += 0.40;
            $flags[] = 'ZERO_MOUSE_ENTROPY';
        } elseif ($mouseCurvatureScore > 0.4) {
            // Natural human micro-tremors and non-linear curve
            $risk -= 0.25;
            $flags[] = 'ORGANIC_CURVE_CONFIRMED';
        }

        // 5. Hardware Fingerprint Consistency
        $hardwareConcurrency = (int)($payload['hardwareConcurrency'] ?? 0);
        $screenDepth = (int)($payload['screenDepth'] ?? 24);
        if ($hardwareConcurrency === 0 || $screenDepth === 0) {
            $risk += 0.35;
            $flags[] = 'INCONSISTENT_HARDWARE_SPECS';
        }

        // 6. Language & Timezone sanity
        if (empty($payload['language']) || empty($payload['timezone'])) {
            $risk += 0.20;
            $flags[] = 'MISSING_LOCALE_TRAITS';
        }

        // Normalize risk score between 0.00 and 1.00
        $risk = max(0.01, min(0.99, $risk));
        $risk = round($risk, 3);
        $isHuman = $risk < 0.50;

        $executionMs = round((microtime(true) - $start) * 1000, 2);

        return [
            'is_human' => $isHuman,
            'risk_score' => $risk,
            'human_confidence' => round((1 - $risk) * 100, 1) . '%',
            'flags' => $flags,
            'execution_time_ms' => $executionMs,
            'verified_at' => gmdate('Y-m-d\TH:i:s\Z')
        ];
    }
}
