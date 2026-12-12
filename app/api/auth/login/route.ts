import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase, signSessionToken } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const { portal, identifier, password } = await req.json();
    if (!portal || !identifier || !password) {
      return NextResponse.json({ error: 'Data login tidak lengkap.' }, { status: 400 });
    }

    const sb = getAdminSupabase();
    const cleanId = String(identifier).trim();
    const cleanPass = String(password);

    if (portal === 'student') {
      const { data: studentData, error } = await sb
        .from('student')
        .select('*')
        .or(`nisn.eq.${cleanId},name.ilike.%${cleanId}%`)
        .limit(1)
        .maybeSingle();

      if (error || !studentData) {
        return NextResponse.json({ error: 'Data siswa tidak ditemukan.' }, { status: 401 });
      }
      if (!studentData.password || studentData.password !== cleanPass) {
        return NextResponse.json({ error: 'NISN/Nama atau kata sandi salah.' }, { status: 401 });
      }

      const token = signSessionToken({
        role: 'student',
        uid: String(studentData.id),
        nisn: String(studentData.nisn || ''),
      });

      const res = NextResponse.json({ user: studentData });
      res.cookies.set('sb_session', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 12 });
      return res;
    }

    const { data: userData, error } = await sb
      .from('users')
      .select('*')
      .or(`username.eq.${cleanId},email.eq.${cleanId}`)
      .limit(1)
      .maybeSingle();

    if (error || !userData) {
      return NextResponse.json({ error: 'Akun tidak ditemukan.' }, { status: 401 });
    }
    if (!userData.password || userData.password !== cleanPass) {
      return NextResponse.json({ error: 'Username/Email atau password salah.' }, { status: 401 });
    }

    const role = String(userData.role || '').toLowerCase();
    const pos = String(userData.position || '').toLowerCase();
    const uname = String(userData.username || '').toLowerCase();
    const isKepsek = pos.includes('kepala sekolah') || uname === 'kepsek';
    if (portal === 'staff' && !['staff', 'principal', 'admin'].includes(role) && !isKepsek) {
      return NextResponse.json({ error: 'Akun ini bukan untuk Portal Staff.' }, { status: 403 });
    }
    if (portal === 'teacher' && role !== 'teacher') {
      return NextResponse.json({ error: 'Akun ini bukan untuk Portal Guru.' }, { status: 403 });
    }

    const sessionRole = (portal === 'staff' && isKepsek) ? 'principal' : role;
    const token = signSessionToken({
      role: sessionRole,
      uid: String(userData.id),
      username: String(userData.username || userData.email || ''),
    });

    const res = NextResponse.json({ user: userData });
    res.cookies.set('sb_session', token, { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 12 });
    return res;
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Kesalahan server saat login.' }, { status: 500 });
  }
}
