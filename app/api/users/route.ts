import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase, verifySessionToken } from '@/lib/server/auth';

function getSession(req: NextRequest) {
  const token = req.cookies.get('sb_session')?.value;
  return verifySessionToken(token);
}

function sanitizeRow(row: any) {
  if (!row || typeof row !== 'object') return row;
  const { password, ...safe } = row;
  return safe;
}

export async function POST(req: NextRequest) {
  const session = getSession(req);
  if (!session) {
    return NextResponse.json({ error: 'Sesi login berakhir. Silakan login ulang.' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { action, filters = {}, order, limit, single, maybeSingle, payload } = body;
    const sb = getAdminSupabase();

    if (action === 'select') {
      let query: any = sb.from('users').select('*');
      if (filters.eq) {
        for (const [k, v] of Object.entries(filters.eq)) {
          query = query.eq(k, v);
        }
      }
      if (filters.in) {
        for (const [k, v] of Object.entries(filters.in)) {
          query = query.in(k, v as any[]);
        }
      }
      if (order?.column) {
        query = query.order(order.column, { ascending: order.ascending ?? true });
      }
      if (limit) {
        query = query.limit(limit);
      }
      if (single) {
        const { data, error } = await query.single();
        if (error) return NextResponse.json({ data: null, error: error.message }, { status: 400 });
        return NextResponse.json({ data: sanitizeRow(data), error: null });
      }
      if (maybeSingle) {
        const { data, error } = await query.maybeSingle();
        if (error) return NextResponse.json({ data: null, error: error.message }, { status: 400 });
        return NextResponse.json({ data: sanitizeRow(data), error: null });
      }
      const { data, error } = await query;
      if (error) return NextResponse.json({ data: [], error: error.message }, { status: 400 });
      return NextResponse.json({ data: (data || []).map(sanitizeRow), error: null });
    }

    if (action === 'update') {
      // Validasi jika guru/staff mengganti password sendiri lewat currentPassword
      if (body.verifyOldPassword && filters.eq?.id) {
        const { data: current } = await sb.from('users').select('password').eq('id', filters.eq.id).maybeSingle();
        if (!current || current.password !== body.verifyOldPassword) {
          return NextResponse.json({ error: 'Kata sandi lama tidak sesuai.' }, { status: 400 });
        }
      }

      let query: any = sb.from('users').update(payload);
      if (filters.eq) {
        for (const [k, v] of Object.entries(filters.eq)) {
          query = query.eq(k, v);
        }
      }
      const { data, error } = await query.select();
      if (error) return NextResponse.json({ data: null, error: error.message }, { status: 400 });
      return NextResponse.json({ data: (data || []).map(sanitizeRow), error: null });
    }

    if (action === 'insert') {
      const { data, error } = await sb.from('users').insert(payload).select();
      if (error) return NextResponse.json({ data: null, error: error.message }, { status: 400 });
      return NextResponse.json({ data: (data || []).map(sanitizeRow), error: null });
    }

    if (action === 'delete') {
      let query: any = sb.from('users').delete();
      if (filters.eq) {
        for (const [k, v] of Object.entries(filters.eq)) {
          query = query.eq(k, v);
        }
      }
      const { error } = await query;
      if (error) return NextResponse.json({ error: error.message }, { status: 400 });
      return NextResponse.json({ ok: true, error: null });
    }

    return NextResponse.json({ error: 'Action tidak valid' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Server error' }, { status: 500 });
  }
}
