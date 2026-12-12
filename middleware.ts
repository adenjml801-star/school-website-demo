import { NextRequest, NextResponse } from 'next/server';

function decodePayload(token?: string | null): { role?: string; username?: string; exp?: number } | null {
  if (!token || !token.includes('.')) return null;
  const [body] = token.split('.');
  if (!body) return null;
  try {
    const normalized = body.replace(/-/g, '+').replace(/_/g, '/');
    const parsed = JSON.parse(atob(normalized));
    if (!parsed.exp || Date.now() > parsed.exp) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;

  if (pathname.startsWith('/dashboard/staff')) {
    const session = decodePayload(req.cookies.get('sb_session')?.value);
    const role = String(session?.role || '').toLowerCase();
    const uname = String(session?.username || '').toLowerCase();
    if (!session || (!['staff', 'principal', 'admin'].includes(role) && uname !== 'kepsek')) {
      const url = req.nextUrl.clone();
      url.pathname = '/portal/staff';
      return NextResponse.redirect(url);
    }
  }

  if (pathname.startsWith('/dashboard/teacher')) {
    const session = decodePayload(req.cookies.get('sb_session')?.value);
    const role = String(session?.role || '').toLowerCase();
    if (!session || role !== 'teacher') {
      const url = req.nextUrl.clone();
      url.pathname = '/portal/teacher';
      return NextResponse.redirect(url);
    }
  }

  if (pathname.startsWith('/dashboard/student')) {
    const session = decodePayload(req.cookies.get('sb_session')?.value);
    const role = String(session?.role || '').toLowerCase();
    if (!session || role !== 'student') {
      const url = req.nextUrl.clone();
      url.pathname = '/portal/student';
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/dashboard/:path*'],
};
