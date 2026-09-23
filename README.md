# InvinShield 🛡️

**InvinShield** is an invisible, zero-friction bot blocker designed to replace annoying, conversion-killing puzzle CAPTCHAs (like Cloudflare Turnstile, Google reCAPTCHA v2/v3, and hCaptcha).

- **0ms Friction for Humans**: No fire hydrants, crosswalks, audio tests, or puzzle checkboxes.
- **AI-Proof Passive Telemetry**: Analyzes client-side biological micro-tremors, trajectory entropy, and hardware integrity.
- **Ultra-Fast PHP Core Engine**: Sub-2ms cryptographic scoring and validation backend.
- **Next.js Client Experience**: Modern App Router frontend with real-time interactive telemetry simulations.

---

## Architecture

```
invinshield/
├── frontend/                   # Next.js (TypeScript, Tailwind CSS, Lucide icons)
│   ├── src/
│   │   ├── app/
│   │   │   ├── page.tsx        # Main route rendering waitlist
│   │   │   ├── waitlist/       # /waitlist route
│   │   │   └── api/waitlist/   # Next.js API proxy to PHP core
│   │   ├── components/         # LiveProtectionPill, InteractiveBotSim, ProblemComparison, WaitlistForm
│   │   └── lib/telemetry.ts    # Passive entropy & hardware telemetry collector
│
└── backend-core/               # PHP Core Engine & API
    ├── public/
    │   └── index.php           # REST API entry point
    ├── src/
    │   ├── Shield.php          # Core PHP InvinShield class
    │   ├── Telemetry/
    │   │   └── Analyzer.php    # Passive entropy, timing, & headless detection
    │   └── Storage/
    │       └── WaitlistRepo.php# SQLite waitlist persistence
    └── composer.json
```

---

## Quick Start

### 1. Run the PHP Core Backend

```bash
cd backend-core
php -S 127.0.0.1:8080 -t public
```

API will be live on `http://127.0.0.1:8080`
- `GET /` -> Service Health & Engine Info
- `POST /api/verify` -> Telemetry token validation
- `POST /api/waitlist` -> Waitlist registration with bot check

### 2. Run the Next.js Frontend

```bash
cd frontend
npm run dev
```

Visit:
- `http://localhost:3000` (Main route - Waitlist)
- `http://localhost:3000/waitlist`

---

## PHP Integration Example

```php
use InvinShield\Shield;

$result = Shield::verify($_POST['invinshield_token']);

if ($result['success']) {
    // Verified human with 0ms friction
    handleCustomerCheckout();
} else {
    // Automated bot intercepted silently
    http_response_code(403);
    echo json_encode(['error' => 'Bot activity rejected']);
}
```
