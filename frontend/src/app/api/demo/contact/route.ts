import { NextRequest, NextResponse } from 'next/server';
import { verifyFormData, verifyRequest } from 'invinshield';

export const dynamic = 'force-dynamic';

export async function POST(req: NextRequest) {
  try {
    const contentType = req.headers.get('content-type') || '';

    let name = '';
    let email = '';
    let message = '';
    let verification;

    if (
      contentType.includes('multipart/form-data') ||
      contentType.includes('application/x-www-form-urlencoded')
    ) {
      const formData = await req.formData();
      name = String(formData.get('name') || '');
      email = String(formData.get('email') || '');
      message = String(formData.get('message') || '');
      verification = verifyFormData(formData, { headers: req.headers });
    } else {
      const cloned = req.clone();
      const body = await cloned.json().catch(() => ({}));
      name = String(body.name || '');
      email = String(body.email || '');
      message = String(body.message || '');
      verification = await verifyRequest(req);
    }

    if (!verification.success) {
      return NextResponse.json(
        {
          ok: false,
          error: 'Bot activity intercepted by InvinShield.',
          verification,
        },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      message: 'Verified human submission accepted with 0ms friction!',
      submitted: { name, email, message },
      verification,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Server error';
    return NextResponse.json({ ok: false, error: msg }, { status: 500 });
  }
}
