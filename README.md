# InvinShield

**InvinShield** is an invisible, zero-friction bot blocker for forms and web apps — designed to replace annoying, conversion-killing puzzle CAPTCHAs (Cloudflare Turnstile, reCAPTCHA, hCaptcha).

- **0ms Friction for Humans**: No fire hydrants, crosswalks, audio tests, or checkboxes.
- **Zero Runtime Dependencies**: Works in React, Next.js (App Router & Server Actions), Express, Remix, SvelteKit, and plain HTML forms.
- **Built-in Passive Telemetry + Invisible Honeypot**: Scores cursor curvature entropy, keystroke cadence, dwell time, headless/webdriver signatures, and honeypot traps in `< 1ms`.

---

## Install

Install directly from GitHub with npm, pnpm, yarn, or bun:

```bash
npm install github:apreezofficial/invinshield
```

### Generate Keys (Optional)

```bash
npx invinshield keygen
```

Outputs a fresh `INVINSHIELD_SITE_KEY` (`invin_pk_live_...`) and `INVINSHIELD_SECRET_KEY` (`invin_sk_live_...`). You can also generate keys in code via `generateKeyPair()`.

---

## Usage

### 1. React / Next.js Forms (`invinshield/react`)

Drop `<InvinShield />` inside any `<form>`. It silently tracks passive telemetry, injects a hidden `invinshield_token` input + invisible honeypot, and automatically refreshes the token right when the form submits.

```tsx
import { InvinShield } from 'invinshield/react';

export default function ContactForm() {
  return (
    <form action="/api/contact" method="POST">
      <InvinShield siteKey="invin_pk_live_xxxx" />

      <input name="email" type="email" required />
      <textarea name="message" required />
      <button type="submit">Send Message</button>
    </form>
  );
}
```

Or use `<InvinShieldForm />` for an all-in-one protected form with a fresh token passed to your handler:

```tsx
import { InvinShieldForm } from 'invinshield/react';

export default function SignupForm() {
  return (
    <InvinShieldForm
      onProtectedSubmit={async (e, { token }) => {
        e.preventDefault();
        const formData = new FormData(e.currentTarget);
        await fetch('/api/signup', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: formData.get('email'),
            invinshield_token: token,
          }),
        });
      }}
    >
      <input name="email" type="email" required />
      <button type="submit">Join</button>
    </InvinShieldForm>
  );
}
```

Or use the hook for custom fetch calls:

```tsx
'use client';
import { useInvinShield } from 'invinshield/react';

export function SubmitButton() {
  const { getHeaders } = useInvinShield();

  async function onClick() {
    await fetch('/api/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', ...getHeaders() },
      body: JSON.stringify({ email: 'you@example.com' }),
    });
  }

  return <button onClick={onClick}>Submit</button>;
}
```

---

### 2. Next.js Server Actions (`verifyFormData`)

```ts
'use server';
import { verifyFormData } from 'invinshield';

export async function submitContact(formData: FormData) {
  const check = verifyFormData(formData);

  if (!check.success) {
    return { error: 'Bot activity detected', score: check.score, flags: check.flags };
  }

  const email = formData.get('email');
  // Process verified human submission...
  return { ok: true, confidence: check.human_confidence };
}
```

---

### 3. Next.js App Router / Edge / Fetch API (`verifyRequest`)

Works automatically with JSON bodies, `application/x-www-form-urlencoded` HTML forms, `multipart/form-data`, and `x-invinshield-token` headers:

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

---

### 4. Plain HTML / Vanilla JS Forms (`invinshield/client`)

```html
<form id="contact-form" action="/api/contact" method="POST" data-invinshield>
  <input name="email" type="email" required />
  <button type="submit">Send</button>
</form>
```

```ts
import { protectForms, attachToForm, fetchProtected } from 'invinshield/client';

// Protect every <form data-invinshield> on the page:
protectForms();

// Or attach to a specific form:
const cleanup = attachToForm('#contact-form', { siteKey: 'invin_pk_live_xxxx' });

// Or send a protected fetch() request:
await fetchProtected('/api/submit', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'you@example.com' }),
});
```

---

### 5. Express Middleware (`expressMiddleware`)

```ts
import express from 'express';
import { expressMiddleware } from 'invinshield';

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.post('/api/contact', expressMiddleware(), (req, res) => {
  res.json({ ok: true, invinshield: req.invinshield });
});
```

---

### 6. PHP / Laravel (`composer.json`)

Install via Composer using this GitHub repository:

```json
{
  "repositories": [
    { "type": "vcs", "url": "https://github.com/apreezofficial/invinshield" }
  ],
  "require": {
    "apreezofficial/invinshield": "dev-main"
  }
}
```

Verify any HTML form submission (works directly with tokens generated by `<InvinShield />` or `attachToForm()`):

```php
<?php
use InvinShield\Shield;

$result = Shield::verifyPost($_POST);

if (!$result['success']) {
    http_response_code(403);
    echo json_encode(['error' => 'Bot activity detected', 'flags' => $result['flags']]);
    exit;
}

// Verified human with 0ms friction
```

---

### 7. Direct Verification & HMAC Session Tokens

```ts
import { Shield } from 'invinshield';

Shield.configure({ secretKey: process.env.INVINSHIELD_SECRET_KEY });

const result = Shield.verify(token, { headers: req.headers });
if (result.success) {
  const sessionToken = Shield.issueSessionToken(clientIp, 300);
  const sessionCheck = Shield.verifySessionToken(sessionToken, clientIp);
}
```

---

## Local Development

```bash
npm install
npm test      # Build SDK to dist/ and run unit tests
npm run dev   # Run the demo Next.js app on http://localhost:3000
```

## License

MIT
