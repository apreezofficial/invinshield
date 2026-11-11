import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { execFileSync } from 'node:child_process';
import {
  Shield,
  createShield,
  generateKeyPair,
  encodeToken,
  decodeToken,
  verifyRequest,
  verifyFormData,
  expressMiddleware,
  DEFAULT_TOKEN_FIELD,
  DEFAULT_HONEYPOT_FIELD,
} from '../../../dist/esm/index.js';

const require = createRequire(import.meta.url);

const HUMAN_TELEMETRY = {
  dwellTime: 2400,
  mouseMovementCount: 42,
  curvatureEntropy: 0.68,
  keystrokeCount: 12,
  keystrokeVariance: 44.5,
  webdriver: false,
  userAgent:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
  hardwareConcurrency: 8,
  screenDepth: 24,
  language: 'en-US',
  timezone: 'America/Los_Angeles',
  isTouchDevice: false,
  entropyCalculated: 0.95,
};

const BOT_TELEMETRY = {
  dwellTime: 18,
  mouseMovementCount: 0,
  curvatureEntropy: 0,
  webdriver: true,
  userAgent: 'Mozilla/5.0 HeadlessChrome/126.0.0.0',
  hardwareConcurrency: 0,
  screenDepth: 0,
  language: '',
  timezone: '',
  isTouchDevice: false,
  entropyCalculated: 0.05,
};

test('verifies legitimate human telemetry with low risk score', () => {
  const res = Shield.verify(HUMAN_TELEMETRY);
  assert.equal(res.success, true);
  assert.equal(res.is_human, true);
  assert.ok(res.score < 0.2, `expected score < 0.2, got ${res.score}`);
  assert.ok(res.flags.includes('ORGANIC_CURVE_CONFIRMED'));
  assert.ok(res.flags.includes('NATURAL_TIMING_CADENCE'));
});

test('blocks headless/webdriver bot telemetry', () => {
  const res = Shield.verify(BOT_TELEMETRY);
  assert.equal(res.success, false);
  assert.equal(res.is_human, false);
  assert.ok(res.score >= 0.85, `expected score >= 0.85, got ${res.score}`);
  assert.ok(res.flags.includes('AUTOMATED_WEBDRIVER_DETECTED'));
  assert.ok(res.flags.includes('HEADLESS_SIGNATURE'));
  assert.ok(res.flags.includes('SUPERHUMAN_SUBMISSION_SPEED'));
});

test('triggers immediately on honeypot field', () => {
  const res = Shield.verify({ ...HUMAN_TELEMETRY, honeypot: 'http://spam.example' });
  assert.equal(res.success, false);
  assert.ok(res.flags.includes('HONEYPOT_TRIGGERED'));
});

test('encodes and verifies base64url tokens', () => {
  const token = encodeToken(HUMAN_TELEMETRY, { siteKey: 'invin_pk_test' });
  const decoded = decodeToken(token);
  assert.equal(decoded?.siteKey, 'invin_pk_test');
  const res = Shield.verify(token);
  assert.equal(res.success, true);
});

test('verifyFormData works for Next.js Server Actions / HTML forms & honeypot', () => {
  const fd = new FormData();
  fd.set('email', 'human@example.com');
  fd.set(DEFAULT_TOKEN_FIELD, encodeToken(HUMAN_TELEMETRY));
  fd.set(DEFAULT_HONEYPOT_FIELD, '');

  const ok = verifyFormData(fd);
  assert.equal(ok.success, true);

  const botFd = new FormData();
  botFd.set('email', 'bot@example.com');
  botFd.set(DEFAULT_TOKEN_FIELD, encodeToken(HUMAN_TELEMETRY));
  botFd.set(DEFAULT_HONEYPOT_FIELD, 'filled-by-spam-bot');

  const blocked = verifyFormData(botFd);
  assert.equal(blocked.success, false);
  assert.ok(blocked.flags.includes('HONEYPOT_TRIGGERED'));
});

test('verifyRequest works with URL-encoded HTML forms, JSON, and headers', async () => {
  const token = encodeToken(HUMAN_TELEMETRY);

  // 1. Standard HTML form POST (application/x-www-form-urlencoded)
  const params = new URLSearchParams();
  params.set('email', 'user@example.com');
  params.set(DEFAULT_TOKEN_FIELD, token);
  const formReq = new Request('https://example.com/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const formRes = await verifyRequest(formReq);
  assert.equal(formRes.success, true);

  // 2. HTML form with honeypot filled
  params.set(DEFAULT_HONEYPOT_FIELD, 'bot-value');
  const hpReq = new Request('https://example.com/contact', {
    method: 'POST',
    headers: { 'content-type': 'application/x-www-form-urlencoded' },
    body: params.toString(),
  });
  const hpRes = await verifyRequest(hpReq);
  assert.equal(hpRes.success, false);
  assert.ok(hpRes.flags.includes('HONEYPOT_TRIGGERED'));

  // 3. JSON body
  const jsonReq = new Request('https://example.com/api/submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ invinshield_token: token }),
  });
  assert.equal((await verifyRequest(jsonReq)).success, true);

  // 4. Bot header
  const botReq = new Request('https://example.com/api/submit', {
    method: 'POST',
    headers: {
      'user-agent': 'curl/8.4.0',
      'x-invinshield-token': encodeToken(BOT_TELEMETRY),
    },
  });
  assert.equal((await verifyRequest(botReq)).success, false);
});

test('issues and verifies HMAC-SHA256 session tokens', () => {
  const shield = createShield({ secretKey: 'test_super_secret_key' });
  const token = shield.issueSessionToken('203.0.113.10', 60);

  const ok = shield.verifySessionToken(token, '203.0.113.10');
  assert.equal(ok.valid, true);

  const wrongIp = shield.verifySessionToken(token, '198.51.100.5');
  assert.equal(wrongIp.valid, false);
  assert.equal(wrongIp.reason, 'IP_MISMATCH');

  const tampered = shield.verifySessionToken(token + 'x', '203.0.113.10');
  assert.equal(tampered.valid, false);
  assert.equal(tampered.reason, 'INVALID_SIGNATURE');
});

test('expressMiddleware allows humans and rejects bots or honeypot with 403', () => {
  const mw = expressMiddleware();

  let calledNext = false;
  mw(
    { body: { invinshield_token: encodeToken(HUMAN_TELEMETRY) }, headers: {} },
    { status: () => ({ json: () => {} }) },
    () => {
      calledNext = true;
    }
  );
  assert.equal(calledNext, true);

  let statusCode = 0;
  let bodyOut = null;
  mw(
    {
      body: {
        invinshield_token: encodeToken(HUMAN_TELEMETRY),
        [DEFAULT_HONEYPOT_FIELD]: 'spam',
      },
      headers: {},
    },
    {
      status: (code) => {
        statusCode = code;
        return {
          json: (b) => {
            bodyOut = b;
          },
        };
      },
    },
    () => {
      assert.fail('next() should not be called when honeypot is filled');
    }
  );
  assert.equal(statusCode, 403);
  assert.equal(bodyOut?.success, false);
});

test('CommonJS build loads cleanly via require()', () => {
  const cjs = require('../../../dist/cjs/index.js');
  const res = cjs.Shield.verify(HUMAN_TELEMETRY);
  assert.equal(res.success, true);
});

test('generateKeyPair and CLI keygen produce valid live/test keys', () => {
  const live = generateKeyPair('live');
  assert.ok(live.siteKey.startsWith('invin_pk_live_'));
  assert.ok(live.secretKey.startsWith('invin_sk_live_'));

  const testKeys = generateKeyPair('test');
  assert.ok(testKeys.siteKey.startsWith('invin_pk_test_'));
  assert.ok(testKeys.secretKey.startsWith('invin_sk_test_'));

  const cliPath = new URL('../../../dist/cli.mjs', import.meta.url).pathname;
  const out = execFileSync(process.execPath, [cliPath, 'keygen', '--json'], {
    encoding: 'utf8',
  });
  const parsed = JSON.parse(out);
  assert.ok(parsed.siteKey.startsWith('invin_pk_live_'));
  assert.ok(parsed.secretKey.startsWith('invin_sk_live_'));
});
