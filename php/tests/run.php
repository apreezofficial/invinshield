<?php

declare(strict_types=1);

require_once __DIR__ . '/../src/Analyzer.php';
require_once __DIR__ . '/../src/Shield.php';

use InvinShield\Shield;

function assertTrue(bool $cond, string $msg): void
{
    if (!$cond) {
        fwrite(STDERR, "FAIL: {$msg}\n");
        exit(1);
    }
    echo "PASS: {$msg}\n";
}

$human = [
    'dwellTime' => 2400,
    'mouseMovementCount' => 42,
    'curvatureEntropy' => 0.68,
    'keystrokeCount' => 12,
    'keystrokeVariance' => 44.5,
    'webdriver' => false,
    'userAgent' => 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) Chrome/126.0.0.0',
    'hardwareConcurrency' => 8,
    'screenDepth' => 24,
    'language' => 'en-US',
    'timezone' => 'UTC',
    'isTouchDevice' => false,
];

$bot = [
    'dwellTime' => 12,
    'mouseMovementCount' => 0,
    'curvatureEntropy' => 0,
    'webdriver' => true,
    'userAgent' => 'HeadlessChrome/126.0.0.0',
    'hardwareConcurrency' => 0,
    'screenDepth' => 0,
    'language' => '',
    'timezone' => '',
    'isTouchDevice' => false,
];

// 1. Human telemetry passes
$resHuman = Shield::verify($human);
assertTrue($resHuman['success'] === true && $resHuman['score'] < 0.2, 'verifies human telemetry');

// 2. Bot telemetry blocked
$resBot = Shield::verify($bot);
assertTrue($resBot['success'] === false && in_array('AUTOMATED_WEBDRIVER_DETECTED', $resBot['flags'], true), 'blocks headless bot');

// 3. Base64url JS-format token + verifyPost() + honeypot
$envelope = json_encode(['v' => 1, 'siteKey' => 'invin_pk_live_demo', 'iat' => (int) round(microtime(true) * 1000), 'payload' => $human]);
$b64urlToken = rtrim(strtr(base64_encode((string) $envelope), '+/', '-_'), '=');

$postOk = Shield::verifyPost([
    'invinshield_token' => $b64urlToken,
    '_invinshield_hp' => '',
]);
assertTrue($postOk['success'] === true, 'verifyPost passes valid JS base64url token');

$postHp = Shield::verifyPost([
    'invinshield_token' => $b64urlToken,
    '_invinshield_hp' => 'spam-bot-value',
]);
assertTrue($postHp['success'] === false && in_array('HONEYPOT_TRIGGERED', $postHp['flags'], true), 'verifyPost blocks honeypot');

// 4. Key generation
$keys = Shield::generateKeyPair('live');
assertTrue(str_starts_with($keys['siteKey'], 'invin_pk_live_') && str_starts_with($keys['secretKey'], 'invin_sk_live_'), 'generateKeyPair creates valid keys');

// 5. HMAC-SHA256 session tokens
Shield::configure($keys['secretKey']);
$session = Shield::issueSessionToken('203.0.113.10', 60);
$sessionOk = Shield::verifySessionToken($session, '203.0.113.10');
assertTrue($sessionOk['valid'] === true, 'HMAC session token verifies for matching IP');

$sessionBadIp = Shield::verifySessionToken($session, '198.51.100.5');
assertTrue($sessionBadIp['valid'] === false && $sessionBadIp['reason'] === 'IP_MISMATCH', 'HMAC session token rejects wrong IP');

echo "\nAll 7 PHP tests passed!\n";
