import { NextRequest, NextResponse } from 'next/server';
import { signSessionToken } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const { pin } = await req.json();
    const expectedPin = process.env.OWNER_MASTER_PIN;

    if (!expectedPin) {
      return NextResponse.json({ error: 'OWNER_MASTER_PIN belum diatur di server.' }, { status: 500 });
    }
    if (!pin || String(pin) !== String(expectedPin)) {
      return NextResponse.json({ error: 'PIN Master Owner salah.' }, { status: 401 });
    }

    const token = signSessionToken({ role: 'owner' });
    const res = NextResponse.json({ ok: true });
    res.cookies.set('sb_owner_session', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 6 });
    return res;
  } catch {
    return NextResponse.json({ error: 'Gagal memverifikasi PIN Owner.' }, { status: 500 });
  }
}
