<?php

declare(strict_types=1);

namespace InvinShield;

class Analyzer
{
    private const HEADLESS_UA_PATTERN = '/HeadlessChrome|PhantomJS|Selenium|Puppeteer|Playwright|webdriver|python-requests|curl\/|wget\/|scrapy|httpclient/i';

    /**
     * Analyze passive client telemetry collected by InvinShield and return a sub-millisecond risk assessment.
     *
     * @param array<string, mixed> $payload
     * @param array<string, mixed> $options
     * @return array<string, mixed>
     */
    public static function analyze(array $payload, array $options = []): array
    {
        $start = microtime(true);
        $threshold = (float) ($options['threshold'] ?? 0.5);
        $maxTokenAgeMs = (int) ($options['maxTokenAgeMs'] ?? 300000);
        $server = is_array($options['server'] ?? null) ? $options['server'] : $_SERVER;

        $risk = 0.0;
        $flags = [];

        // 0. Honeypot field check
        $honeypot = $options['honeypot'] ?? ($payload['honeypot'] ?? '');
        if (is_string($honeypot) && trim($honeypot) !== '') {
            $risk += 0.95;
            $flags[] = 'HONEYPOT_TRIGGERED';
        }

        // 1. Automated webdriver flag
        if (!empty($payload['webdriver'])) {
            $risk += 0.85;
            $flags[] = 'AUTOMATED_WEBDRIVER_DETECTED';
        }

        // 2. Headless browser / scraper User-Agent anomalies
        $userAgent = (string) ($options['userAgent'] ?? $server['HTTP_USER_AGENT'] ?? $payload['userAgent'] ?? '');
        if ($userAgent !== '' && preg_match(self::HEADLESS_UA_PATTERN, $userAgent) === 1) {
            $risk += 0.90;
            $flags[] = 'HEADLESS_SIGNATURE';
        }

        // 3. Interaction timing analysis
        $dwellTime = (float) ($payload['dwellTime'] ?? 0);
        if ($dwellTime > 0 && $dwellTime < 400) {
            $risk += 0.65;
            $flags[] = 'SUPERHUMAN_SUBMISSION_SPEED';
        } elseif ($dwellTime >= 800) {
            $risk -= 0.10;
        }

        // 4. Mouse entropy & trajectory curvature
        $mouseEventsCount = (int) ($payload['mouseMovementCount'] ?? 0);
        $curvatureEntropy = (float) ($payload['curvatureEntropy'] ?? 0.0);
        $isTouchDevice = (bool) ($payload['isTouchDevice'] ?? false);

        if ($mouseEventsCount === 0 && !$isTouchDevice) {
            $risk += 0.40;
            $flags[] = 'ZERO_MOUSE_ENTROPY';
        } elseif ($curvatureEntropy > 0.4) {
            $risk -= 0.25;
            $flags[] = 'ORGANIC_CURVE_CONFIRMED';
        }

        // 5. Natural keystroke cadence bonus
        $keystrokeCount = (int) ($payload['keystrokeCount'] ?? 0);
        $keystrokeVariance = (float) ($payload['keystrokeVariance'] ?? 0.0);
        if ($keystrokeCount >= 4 && $keystrokeVariance > 10) {
            $risk -= 0.10;
            $flags[] = 'NATURAL_TIMING_CADENCE';
        }

        // 6. Hardware fingerprint consistency
        $hardwareConcurrency = (int) ($payload['hardwareConcurrency'] ?? 0);
        $screenDepth = (int) ($payload['screenDepth'] ?? 24);
        if ($hardwareConcurrency === 0 || $screenDepth === 0) {
            $risk += 0.35;
            $flags[] = 'INCONSISTENT_HARDWARE_SPECS';
        }

        // 7. Language & timezone sanity
        if (empty($payload['language']) || empty($payload['timezone'])) {
            $risk += 0.20;
            $flags[] = 'MISSING_LOCALE_TRAITS';
        }

        // 8. Token staleness / replay window check
        $issuedAt = $options['tokenIssuedAt'] ?? ($payload['issuedAt'] ?? null);
        if (is_numeric($issuedAt) && (float) $issuedAt > 0) {
            $nowMs = (int) round(microtime(true) * 1000);
            $age = $nowMs - (int) $issuedAt;
            if ($age > $maxTokenAgeMs) {
                $risk += 0.45;
                $flags[] = 'STALE_TOKEN_WINDOW';
            } elseif ($age < -60000) {
                $risk += 0.45;
                $flags[] = 'FUTURE_TIMESTAMP_ANOMALY';
            }
        }

        // Normalize risk score between 0.01 and 0.99
        $risk = max(0.01, min(0.99, $risk));
        $risk = round($risk, 3);
        $isHuman = $risk < $threshold;
        $executionMs = round((microtime(true) - $start) * 1000, 2);

        return [
            'success' => $isHuman,
            'is_human' => $isHuman,
            'score' => $risk,
            'risk_score' => $risk,
            'human_confidence' => round((1 - $risk) * 100, 1) . '%',
            'flags' => $flags,
            'latency_ms' => $executionMs,
            'execution_time_ms' => $executionMs,
            'timestamp' => time(),
            'verified_at' => gmdate('Y-m-d\TH:i:s\Z'),
        ];
    }
}
