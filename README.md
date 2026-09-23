# InvinShield 🛡️

**InvinShield** is an invisible, zero-friction bot blocker designed to replace annoying, conversion-killing puzzle CAPTCHAs (like Cloudflare Turnstile, Google reCAPTCHA v2/v3, and hCaptcha).

- **0ms Friction for Humans**: No fire hydrants, crosswalks, audio tests, or puzzle checkboxes.
- **Installable npm SDK (`invinshield`)**: Drop-in React component (`invinshield/react`), vanilla client collector (`invinshield/client`), and sub-millisecond Node/Next.js/Express verifier (`invinshield`).
- **Next.js Client Experience**: Modern App Router frontend with real-time interactive telemetry simulations and live `/api/verify` endpoints.

---

## Architecture

```
invinshield/
├── package.json                    # Root npm workspaces
├── packages/
│   └── invinshield/                # Publishable npm package (`npm install invinshield`)
│       ├── src/
│       │   ├── index.ts            # Server API: Shield, verifyRequest, expressMiddleware
│       │   ├── client.ts           # Browser passive telemetry collector & token encoder
│       │   ├── react.tsx           # <InvinShield /> component & useInvinShield() hook
│       │   ├── analyzer.ts         # Sub-millisecond behavioral risk scoring engine
│       │   ├── shield.ts           # Verification + HMAC-SHA256 session tokens
│       │   └── token.ts            # Base64url token encoding/decoding
│       └── tests/                  # Node built-in test suite
└── frontend/                       # Next.js 14 App Router + API routes powered by `invinshield`
    └── src/app/api/
        ├── health/route.ts         # GET  /api/health
        ├── verify/route.ts         # POST /api/verify
        └── waitlist/
            ├── route.ts            # POST /api/waitlist
            └── stats/route.ts      # GET  /api/waitlist/stats
```

---

## Quick Start

```bash
npm install
npm test        # Build & test the invinshield npm package
npm run dev     # Run Next.js app + API on http://localhost:3000
```

## Publish the npm Package

```bash
npm login
npm run publish:pkg
```

Once published, anyone can install it into their own project:

```bash
npm install invinshield
```
