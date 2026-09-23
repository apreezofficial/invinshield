import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import {
  Shield,
  createShield,
  encodeToken,
  decodeToken,
  verifyRequest,
  expressMiddleware,
} from '../dist/esm/index.js';

const require = createRequire(import.meta.url);

const HUMAN_TELEMETRY = {
  dwellTime: 2400,
  mouseMovementCount: 42,
  curvatureEntropy: 0.68,
  keystrokeCount: 12,
  keystrokeVariance: 44.5,
  webdriver: false,
  userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/126.0.0.0 Safari/537.36',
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

test('verifyRequest works with Fetch Request JSON & header', async () => {
  const token = encodeToken(HUMAN_TELEMETRY);
  const req = new Request('https://example.com/api/submit', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ invinshield_token: token }),
  });

  const res = await verifyRequest(req);
  assert.equal(res.success, true);

  const botReq = new Request('https://example.com/api/submit', {
    method: 'POST',
    headers: {
      'user-agent': 'curl/8.4.0',
      'x-invinshield-token': encodeToken(BOT_TELEMETRY),
    },
  });
  const botRes = await verifyRequest(botReq);
  assert.equal(botRes.success, false);
});

test('expressMiddleware allows humans and rejects bots with 403', () => {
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
    { body: { invinshield_token: encodeToken(BOT_TELEMETRY) }, headers: {} },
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
      assert.fail('next() should not be called for bots');
    }
  );
  assert.equal(statusCode, 403);
  assert.equal(bodyOut?.success, false);
});

test('CommonJS build loads cleanly via require()', () => {
  const cjs = require('../dist/cjs/index.js');
  const res = cjs.Shield.verify(HUMAN_TELEMETRY);
  assert.equal(res.success, true);
});
