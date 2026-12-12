import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase, verifySessionToken } from '@/lib/server/auth';

function requireStaff(req: NextRequest) {
  const token = req.cookies.get('sb_session')?.value;
  const session = verifySessionToken(token);
  const role = String(session?.role || '').toLowerCase();
  if (!session || !['staff', 'principal', 'admin'].includes(role)) {
    return null;
  }
  return session;
}

export async function GET(req: NextRequest) {
  if (!requireStaff(req)) {
    return NextResponse.json({ error: 'Akses ditolak. Silakan login ulang sebagai Staff.' }, { status: 401 });
  }
  try {
    const sb = getAdminSupabase();
    const { data, error } = await sb
      .from('users')
      .select('id, name, username, email, role, nomor_telepon, pendidikan_terakhir, no_ijazah, tempat_lahir, tanggal_lahir, position, homeroom_class, teaching_subjects, status, resigned_at, is_login_blocked, card_status, payroll_status, replacement_teacher_id')
      .eq('role', 'teacher')
      .order('name', { ascending: true });

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }
    return NextResponse.json({ teachers: data || [] });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal memuat data guru.' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  if (!requireStaff(req)) {
    return NextResponse.json({ error: 'Akses ditolak.' }, { status: 401 });
  }
  try {
    const body = await req.json();
    const { action, id, usersPayload, teachersPayload, resignInfo } = body;
    const sb = getAdminSupabase();

    if (action === 'create') {
      const { data: newTeacher, error: usersError } = await sb
        .from('users')
        .insert([{ password: usersPayload.password || 'guru123', ...usersPayload }])
        .select();
      if (usersError) throw usersError;

      if (newTeacher && newTeacher.length > 0 && teachersPayload) {
        const { error: teachersError } = await sb
          .from('teachers')
          .insert([{ id: newTeacher[0].id, ...teachersPayload }]);
        if (teachersError) throw teachersError;
      }
      return NextResponse.json({ ok: true, data: newTeacher?.[0] || null });
    }

    if (action === 'update') {
      const { error: usersError } = await sb.from('users').update(usersPayload).eq('id', id);
      if (usersError) throw usersError;

      if (teachersPayload) {
        const { error: teachersError } = await sb.from('teachers').upsert({ id, ...teachersPayload });
        if (teachersError) throw teachersError;
      }
      return NextResponse.json({ ok: true });
    }

    if (action === 'resign') {
      const { error: usersError } = await sb.from('users').update(usersPayload).eq('id', id);
      if (usersError) throw usersError;

      if (teachersPayload) {
        const { error: teachersError } = await sb.from('teachers').update(teachersPayload).eq('id', id);
        if (teachersError) throw teachersError;
      }

      let movedCount = 0;
      if (resignInfo?.replacementTeacherId && resignInfo?.effectiveDate) {
        const candidateTables = ['schedules', 'teaching_schedules', 'jadwal_mengajar', 'class_schedules', 'jadwal'];
        for (const tableName of candidateTables) {
          const { data, error } = await sb.from(tableName).select('id, teacher_id').eq('teacher_id', id);
          if (!error && data && data.length > 0) {
            const { error: updateErr } = await sb
              .from(tableName)
              .update({
                teacher_id: resignInfo.replacementTeacherId,
                previous_teacher_id: id,
                replaced_at: resignInfo.effectiveDate,
              })
              .eq('teacher_id', id);
            if (updateErr) {
              await sb.from(tableName).update({ teacher_id: resignInfo.replacementTeacherId }).eq('teacher_id', id);
            }
            movedCount += data.length;
          }
        }

        const candidatePayrollTables = ['payroll', 'salaries', 'gaji_guru', 'teacher_salaries'];
        for (const tableName of candidatePayrollTables) {
          const { data, error } = await sb.from(tableName).select('id').eq('teacher_id', id);
          if (!error && data && data.length > 0) {
            await sb.from(tableName).update({ status: 'stopped', stopped_at: resignInfo.effectiveDate }).eq('teacher_id', id);
          }
        }
      }

      return NextResponse.json({ ok: true, movedCount });
    }

    if (action === 'delete') {
      await sb.from('teachers').delete().eq('id', id);
      const { error } = await sb.from('users').delete().eq('id', id);
      if (error) throw error;
      return NextResponse.json({ ok: true });
    }

    return NextResponse.json({ error: 'Aksi tidak dikenal.' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal memproses data guru.' }, { status: 500 });
  }
}
