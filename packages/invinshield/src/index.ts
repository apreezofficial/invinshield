export { Shield, ShieldInstance, createShield, verifyRequest, expressMiddleware } from './shield.js';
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
