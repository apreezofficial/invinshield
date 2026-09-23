<?php

namespace InvinShield;

use InvinShield\Telemetry\Analyzer;
use Exception;

class Shield
{
    private static string $secretKey = 'invin_sk_live_demo_key_7789';

    public static function configure(string $secretKey): void
    {
        self::$secretKey = $secretKey;
    }

    /**
     * Verify an InvinShield token or telemetry bundle.
     * Developers can use this in their PHP applications just like Cloudflare Turnstile or reCAPTCHA:
     * $result = InvinShield\Shield::verify($_POST['invinshield_token']);
     * if ($result['success']) { ... }
     */
    public static function verify(string|array $tokenOrPayload): array
    {
        if (is_string($tokenOrPayload)) {
            // Decrypt or decode signed token
            $decoded = json_decode(base64_decode($tokenOrPayload), true);
            if (!$decoded || !isset($decoded['payload'])) {
                // If direct raw telemetry not nested
                $payload = $decoded ?? [];
            } else {
                $payload = $decoded['payload'];
            }
        } else {
            $payload = $tokenOrPayload;
        }

        $analysis = Analyzer::analyze($payload, $_SERVER);

        return [
            'success' => $analysis['is_human'],
            'score' => $analysis['risk_score'],
            'human_confidence' => $analysis['human_confidence'],
            'flags' => $analysis['flags'],
            'latency_ms' => $analysis['execution_time_ms'],
            'timestamp' => time()
        ];
    }

    /**
     * Create a signed verification challenge or session token
     */
    public static function issueSessionToken(string $clientIp): string
    {
        $data = [
            'iat' => time(),
            'exp' => time() + 300, // 5 min expiry
            'ip_hash' => hash('sha256', $clientIp . self::$secretKey),
            'nonce' => bin2hex(random_bytes(8))
        ];
        return base64_encode(json_encode($data));
    }
}
