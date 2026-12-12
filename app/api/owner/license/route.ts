import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase, verifySessionToken } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const token = req.cookies.get('sb_owner_session')?.value;
    const session = verifySessionToken(token);
    if (!session || session.role !== 'owner') {
      return NextResponse.json({ error: 'Sesi Owner tidak valid atau sudah kedaluwarsa.' }, { status: 401 });
    }

    const body = await req.json();
    const sb = getAdminSupabase();
    const { error } = await sb.from('school_settings').upsert({
      id: 1,
      ...body,
      updated_at: new Date().toISOString(),
    });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal menyimpan lisensi.' }, { status: 500 });
  }
}
