"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Shield = exports.ShieldInstance = exports.DEFAULT_HONEYPOT_FIELD = exports.DEFAULT_TOKEN_FIELD = void 0;
exports.createShield = createShield;
exports.generateKeyPair = generateKeyPair;
exports.verifyFormData = verifyFormData;
exports.verifyRequest = verifyRequest;
exports.expressMiddleware = expressMiddleware;
const node_crypto_1 = require("node:crypto");
const analyzer_js_1 = require("./analyzer.js");
const token_js_1 = require("./token.js");
const DEFAULT_SECRET = 'invin_sk_dev_change_me_in_production';
exports.DEFAULT_TOKEN_FIELD = 'invinshield_token';
exports.DEFAULT_HONEYPOT_FIELD = '_invinshield_hp';
class ShieldInstance {
    secretKey;
    threshold;
    maxTokenAgeMs;
    constructor(config = {}) {
        this.secretKey =
            config.secretKey || process.env.INVINSHIELD_SECRET_KEY || DEFAULT_SECRET;
        this.threshold = config.threshold ?? 0.5;
        this.maxTokenAgeMs = config.maxTokenAgeMs ?? 5 * 60 * 1000;
    }
    configure(config) {
        if (typeof config === 'string') {
            this.secretKey = config;
            return;
        }
        if (config.secretKey !== undefined)
            this.secretKey = config.secretKey;
        if (config.threshold !== undefined)
            this.threshold = config.threshold;
        if (config.maxTokenAgeMs !== undefined)
            this.maxTokenAgeMs = config.maxTokenAgeMs;
    }
    /**
     * Verify an InvinShield token (base64url string) or raw telemetry object.
     */
    verify(tokenOrPayload, options = {}) {
        let payload = {};
        let tokenIssuedAt;
        if (typeof tokenOrPayload === 'string') {
            const decoded = (0, token_js_1.decodeToken)(tokenOrPayload);
            if (decoded) {
                payload = { ...decoded.payload };
                tokenIssuedAt = decoded.iat;
            }
            else {
                payload = {};
            }
        }
        else if (tokenOrPayload && typeof tokenOrPayload === 'object') {
            payload = { ...tokenOrPayload };
        }
        if (options.honeypot && !payload.honeypot) {
            payload.honeypot = options.honeypot;
        }
        return (0, analyzer_js_1.analyzeTelemetry)(payload, {
            ...options,
            threshold: options.threshold ?? this.threshold,
            maxTokenAgeMs: options.maxTokenAgeMs ?? this.maxTokenAgeMs,
            tokenIssuedAt,
        });
    }
    /**
     * Verify a Web FormData object directly (ideal for Next.js Server Actions, Remix, SvelteKit).
     */
    verifyFormData(formData, options = {}) {
        const fieldName = options.fieldName ?? exports.DEFAULT_TOKEN_FIELD;
        const honeypotFieldName = options.honeypotFieldName ?? exports.DEFAULT_HONEYPOT_FIELD;
        const rawToken = formData.get(fieldName);
        const rawHoneypot = formData.get(honeypotFieldName);
        return this.verify(typeof rawToken === 'string' ? rawToken : undefined, {
            ...options,
            honeypot: typeof rawHoneypot === 'string' ? rawHoneypot : undefined,
        });
    }
    /**
     * Issue an HMAC-SHA256 signed short-lived session token bound to client IP.
     */
    issueSessionToken(clientIp, ttlSeconds = 300) {
        const now = Math.floor(Date.now() / 1000);
        const data = {
            iat: now,
            exp: now + ttlSeconds,
            ip_hash: (0, node_crypto_1.createHash)('sha256')
                .update(`${clientIp}:${this.secretKey}`)
                .digest('hex'),
            nonce: (0, node_crypto_1.randomBytes)(8).toString('hex'),
        };
        const encoded = Buffer.from(JSON.stringify(data), 'utf8').toString('base64url');
        const sig = (0, node_crypto_1.createHmac)('sha256', this.secretKey)
            .update(encoded)
            .digest('base64url');
        return `${encoded}.${sig}`;
    }
    /**
     * Verify an HMAC-SHA256 signed session token issued by issueSessionToken().
     */
    verifySessionToken(token, clientIp) {
        if (!token || !token.includes('.')) {
            return { valid: false, reason: 'MALFORMED_SESSION_TOKEN' };
        }
        const [encoded, sig] = token.split('.');
        const expectedSig = (0, node_crypto_1.createHmac)('sha256', this.secretKey)
            .update(encoded)
            .digest('base64url');
        const sigBuf = Buffer.from(sig);
        const expBuf = Buffer.from(expectedSig);
        if (sigBuf.length !== expBuf.length || !(0, node_crypto_1.timingSafeEqual)(sigBuf, expBuf)) {
            return { valid: false, reason: 'INVALID_SIGNATURE' };
        }
        try {
            const payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
            const now = Math.floor(Date.now() / 1000);
            if (payload.exp < now) {
                return { valid: false, reason: 'EXPIRED_SESSION_TOKEN' };
            }
            if (clientIp) {
                const expectedIpHash = (0, node_crypto_1.createHash)('sha256')
                    .update(`${clientIp}:${this.secretKey}`)
                    .digest('hex');
                if (payload.ip_hash !== expectedIpHash) {
                    return { valid: false, reason: 'IP_MISMATCH' };
                }
            }
            return { valid: true, payload };
        }
        catch {
            return { valid: false, reason: 'INVALID_PAYLOAD' };
        }
    }
}
exports.ShieldInstance = ShieldInstance;
const defaultShield = new ShieldInstance();
exports.Shield = {
    configure: (config) => defaultShield.configure(config),
    verify: (tokenOrPayload, options) => defaultShield.verify(tokenOrPayload, options),
    verifyFormData: (formData, options) => defaultShield.verifyFormData(formData, options),
    issueSessionToken: (clientIp, ttlSeconds) => defaultShield.issueSessionToken(clientIp, ttlSeconds),
    verifySessionToken: (token, clientIp) => defaultShield.verifySessionToken(token, clientIp),
};
function createShield(config = {}) {
    return new ShieldInstance(config);
}
/**
 * Generate a cryptographically random InvinShield site key & secret key pair.
 */
function generateKeyPair(mode = 'live') {
    const prefix = mode === 'test' ? 'test' : 'live';
    return {
        siteKey: `invin_pk_${prefix}_${(0, node_crypto_1.randomBytes)(12).toString('hex')}`,
        secretKey: `invin_sk_${prefix}_${(0, node_crypto_1.randomBytes)(24).toString('hex')}`,
        mode,
        createdAt: new Date().toISOString(),
    };
}
/**
 * Verify a Web FormData object directly (Next.js Server Actions, Remix, SvelteKit, etc.).
 */
function verifyFormData(formData, options = {}) {
    const instance = options.shield ?? defaultShield;
    return instance.verifyFormData(formData, options);
}
/**
 * Verify a standard Fetch API Request (Next.js App Router, Remix, SvelteKit, Cloudflare Workers, etc.).
 * Supports JSON, URL-encoded forms, multipart FormData, and `x-invinshield-token` headers.
 */
async function verifyRequest(request, options = {}) {
    const instance = options.shield ?? defaultShield;
    const fieldName = options.fieldName ?? exports.DEFAULT_TOKEN_FIELD;
    const honeypotFieldName = options.honeypotFieldName ?? exports.DEFAULT_HONEYPOT_FIELD;
    const headerToken = request.headers.get('x-invinshield-token');
    let tokenOrPayload = headerToken ?? undefined;
    let honeypot;
    const contentType = request.headers.get('content-type') || '';
    try {
        const cloned = request.clone();
        if (contentType.includes('application/json')) {
            const body = (await cloned.json());
            if (!tokenOrPayload) {
                tokenOrPayload = (body[fieldName] ?? body.telemetry ?? body);
            }
            if (typeof body[honeypotFieldName] === 'string') {
                honeypot = body[honeypotFieldName];
            }
        }
        else if (contentType.includes('application/x-www-form-urlencoded') ||
            contentType.includes('multipart/form-data')) {
            const form = await cloned.formData();
            if (!tokenOrPayload) {
                const field = form.get(fieldName);
                if (typeof field === 'string')
                    tokenOrPayload = field;
            }
            const hp = form.get(honeypotFieldName);
            if (typeof hp === 'string')
                honeypot = hp;
        }
    }
    catch {
        // Fall through with headerToken or empty payload
    }
    return instance.verify(tokenOrPayload, {
        ...options,
        headers: request.headers,
        honeypot,
    });
}
/**
 * Drop-in Express / Connect middleware to protect JSON and HTML form routes.
 */
function expressMiddleware(options = {}) {
    const instance = options.shield ?? defaultShield;
    const fieldName = options.fieldName ?? exports.DEFAULT_TOKEN_FIELD;
    const honeypotFieldName = options.honeypotFieldName ?? exports.DEFAULT_HONEYPOT_FIELD;
    const headerName = (options.headerName ?? 'x-invinshield-token').toLowerCase();
    return (req, res, next) => {
        const headerVal = req.headers?.[headerName];
        const tokenFromHeader = Array.isArray(headerVal) ? headerVal[0] : headerVal;
        const tokenOrPayload = (tokenFromHeader ??
            req.body?.[fieldName] ??
            req.body?.telemetry);
        const honeypot = typeof req.body?.[honeypotFieldName] === 'string'
            ? req.body[honeypotFieldName]
            : undefined;
        const result = instance.verify(tokenOrPayload, {
            ...options,
            headers: req.headers,
            honeypot,
        });
        req.invinshield = result;
        if (!result.success) {
            if (options.onBlock) {
                options.onBlock(req, res, result);
                return;
            }
            res.status(403).json({
                success: false,
                error: 'Automated bot activity detected by InvinShield.',
                score: result.score,
                flags: result.flags,
            });
            return;
        }
        next();
    };
}
