import { NextRequest, NextResponse } from 'next/server';
import { getAdminSupabase } from '@/lib/server/auth';

export async function POST(req: NextRequest) {
  try {
    const { scannedCode } = await req.json();
    const cleanCode = String(scannedCode || '').trim();
    if (!cleanCode) {
      return NextResponse.json({ error: 'Kode QR yang dipindai kosong.' }, { status: 400 });
    }

    const sb = getAdminSupabase();
    const now = new Date();
    const todayDate = now.toISOString().split('T')[0];
    const currentTime = now.toTimeString().split(' ')[0];

    // Ekstrak kode bersih
    let extractedCode = cleanCode.replace(/^(SISWA-|STUDENT-|NISN:|ID:|GURU[-:])/i, '').trim();
    let extractedUuid = '';
    if (cleanCode.startsWith('{')) {
      try {
        const parsed = JSON.parse(cleanCode);
        extractedCode = String(parsed.nisn || parsed.nis || parsed.nip || parsed.code || extractedCode).trim();
        if (parsed.id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(String(parsed.id))) {
          extractedUuid = String(parsed.id);
        }
      } catch {}
    }
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(extractedCode)) {
      extractedUuid = extractedCode;
    }

    // 1. Cek di tabel SISWA
    const { data: allStudents } = await sb.from('student').select('*');
    const studentMatch = (allStudents || []).find((s: any) =>
      String(s.nisn || '').trim() === extractedCode ||
      String(s.nis || '').trim() === extractedCode ||
      (extractedUuid && String(s.id) === extractedUuid)
    );

    if (studentMatch) {
      const { data: existingStudentAtt } = await sb
        .from('attendance')
        .select('id')
        .eq('nisn', studentMatch.nisn)
        .eq('date', todayDate)
        .in('peran', ['student', 'siswa'])
        .maybeSingle();

      if (existingStudentAtt) {
        await sb.from('attendance').update({ status: 'Hadir', peran: 'student', notes: 'SCAN_KARTU_PELAJAR_TU' }).eq('id', existingStudentAtt.id);
      } else {
        await sb.from('attendance').insert([{
          student_name: studentMatch.name,
          nisn: studentMatch.nisn,
          user_id: String(studentMatch.id),
          class: studentMatch.class,
          date: todayDate,
          status: 'Hadir',
          peran: 'student',
          notes: 'SCAN_KARTU_PELAJAR_TU',
        }]);
      }

      const { data: existingSa } = await sb
        .from('student_attendance')
        .select('id')
        .eq('student_id', studentMatch.id)
        .eq('date', todayDate)
        .maybeSingle();

      if (existingSa) {
        await sb.from('student_attendance').update({ status: 'Hadir', marked_by: 'SCAN_KARTU_PELAJAR_TU' }).eq('id', existingSa.id);
      } else {
        await sb.from('student_attendance').insert([{
          student_id: studentMatch.id,
          date: todayDate,
          status: 'Hadir',
          qr_payload: cleanCode,
          marked_by: 'SCAN_KARTU_PELAJAR_TU',
        }]);
      }

      return NextResponse.json({
        profile: {
          id: studentMatch.id,
          name: studentMatch.name,
          code: studentMatch.nisn || '-',
          type: 'STUDENT',
          subText: `Kelas ${studentMatch.class || '-'}`,
        },
        message: `Presensi SISWA berhasil dicatat: ${studentMatch.name}`,
      });
    }

    // 2. Cek di tabel USERS (semua role) & TEACHERS (semua kolom)
    const { data: allUsers } = await sb.from('users').select('*');
    const { data: allTeachers } = await sb.from('teachers').select('*');

    const matchRecord = (row: any) => {
      if (!row) return false;
      const cleanRowId = String(row.id || '').replace(/[^a-zA-Z0-9]/g, '').toLowerCase();
      const target = extractedCode.toLowerCase();
      return (
        String(row.id) === extractedCode ||
        String(row.id) === cleanCode ||
        (row.nip && (String(row.nip).trim() === extractedCode || String(row.nip).trim() === cleanCode)) ||
        (row.no_ijazah && String(row.no_ijazah).trim() === extractedCode) ||
        (row.username && String(row.username).trim().toLowerCase() === target) ||
        (target.length >= 6 && cleanRowId.startsWith(target))
      );
    };

    const foundUser = (allUsers || []).find(matchRecord);
    const foundTeacher = (allTeachers || []).find(matchRecord);
    const matched = foundUser || foundTeacher;

    if (matched) {
      const teacherId = matched.id;
      const teacherName = matched.name;
      const teacherPos = matched.position || matched.jabatan || 'Tenaga Pendidik';
      const teacherCode = matched.nip || extractedCode || `ID-${teacherId}`;

      const { data: existingStaffAtt } = await sb
        .from('staff_attendance')
        .select('id, clock_in')
        .or(`teacher_id.eq.${teacherId},teacher_name.ilike.${teacherName}`)
        .eq('date', todayDate)
        .maybeSingle();

      if (existingStaffAtt) {
        await sb
          .from('staff_attendance')
          .update({
            teacher_id: teacherId,
            teacher_name: teacherName,
            status: 'Hadir',
            clock_in: existingStaffAtt.clock_in || currentTime,
            notes: 'SCAN_KARTU_GURU_TU',
          })
          .eq('id', existingStaffAtt.id);
      } else {
        await sb.from('staff_attendance').insert([{
          teacher_id: teacherId,
          teacher_name: teacherName,
          date: todayDate,
          clock_in: currentTime,
          status: 'Hadir',
          notes: 'SCAN_KARTU_GURU_TU',
        }]);
      }

      const { data: existingAttLog } = await sb
        .from('attendance')
        .select('id')
        .eq('student_name', teacherName)
        .eq('date', todayDate)
        .eq('peran', 'teacher')
        .maybeSingle();

      if (!existingAttLog) {
        await sb.from('attendance').insert([{
          student_name: teacherName,
          nisn: String(teacherCode),
          class: teacherPos,
          date: todayDate,
          status: 'Hadir',
          peran: 'teacher',
          notes: 'SCAN_KARTU_GURU_TU',
        }]);
      }

      return NextResponse.json({
        profile: {
          id: teacherId,
          name: teacherName,
          code: String(teacherCode),
          type: 'TEACHER',
          subText: teacherPos,
        },
        message: `Presensi GURU berhasil dicatat: ${teacherName} (${currentTime.slice(0, 5)} WIB)`,
      });
    }

    return NextResponse.json(
      { error: `QR Code "${cleanCode}" tidak terdaftar di sistem sekolah.` },
      { status: 404 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Gagal memproses QR Code.' }, { status: 500 });
  }
}
