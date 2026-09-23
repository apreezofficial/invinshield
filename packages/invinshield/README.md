# invinshield

Zero-friction invisible bot protection for web apps — passive behavioral telemetry on the client, sub-millisecond verification on the server. Zero puzzles, zero checkboxes, zero runtime dependencies.

## Install

```bash
npm install invinshield
```

## Quick Start

### 1. Frontend — React / Next.js (`invinshield/react`)

Drop `<InvinShield />` inside any form. It silently collects cursor curvature entropy, keystroke cadence, dwell time, and hardware signals, and injects a hidden `invinshield_token` input.

```tsx
import { InvinShield } from 'invinshield/react';

export default function CheckoutForm() {
  return (
    <form action="/api/checkout" method="POST">
      <InvinShield siteKey="invin_pk_live_xxxx" />
      <input name="email" type="email" required />
      <button type="submit">Continue</button>
    </form>
  );
}
```

Or use the hook for JSON/fetch submissions:

```tsx
'use client';
import { useInvinShield } from 'invinshield/react';

export function WaitlistButton() {
  const { getToken } = useInvinShield({ siteKey: 'invin_pk_live_xxxx' });

  async function handleSubmit() {
    await fetch('/api/waitlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'you@example.com', invinshield_token: getToken() }),
    });
  }

  return <button onClick={handleSubmit}>Join Waitlist</button>;
}
```

### 2. Frontend — Vanilla JS / Any Framework (`invinshield/client`)

```ts
import { createCollector } from 'invinshield/client';

const shield = createCollector({ siteKey: 'invin_pk_live_xxxx' });

// When submitting a form or API request:
const token = shield.getToken();
```

### 3. Backend — Next.js App Router / Edge / Fetch (`invinshield`)

```ts
import { NextRequest, NextResponse } from 'next/server';
import { verifyRequest } from 'invinshield';

export async function POST(req: NextRequest) {
  const check = await verifyRequest(req);

  if (!check.success) {
    return NextResponse.json(
      { error: 'Automated bot activity detected', score: check.score, flags: check.flags },
      { status: 403 }
    );
  }

  return NextResponse.json({ ok: true, confidence: check.human_confidence });
}
```

### 4. Backend — Express (`invinshield`)

```ts
import express from 'express';
import { expressMiddleware } from 'invinshield';

const app = express();
app.use(express.json());

app.post('/api/signup', expressMiddleware(), (req, res) => {
  res.json({ ok: true, invinshield: req.invinshield });
});
```

### 5. Direct Token Verification & Signed Session Tokens

```ts
import { Shield } from 'invinshield';

Shield.configure({ secretKey: process.env.INVINSHIELD_SECRET_KEY });

const result = Shield.verify(token, { headers: req.headers });
if (result.success) {
  const sessionToken = Shield.issueSessionToken(clientIp, 300);
}
```

## License

MIT
