export {
  Shield,
  ShieldInstance,
  createShield,
  generateKeyPair,
  verifyRequest,
  verifyFormData,
  expressMiddleware,
  DEFAULT_TOKEN_FIELD,
  DEFAULT_HONEYPOT_FIELD,
} from './shield.js';
export type { KeyPair } from './shield.js';
export { analyzeTelemetry } from './analyzer.js';
export { encodeToken, decodeToken } from './token.js';
export type {
  TelemetryData,
  TokenEnvelope,
  ShieldConfig,
  VerifyOptions,
  VerifyResult,
  SessionTokenPayload,
} from './types.js';
