'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  UserPlus, Trash2, Search, Briefcase, Pencil, XCircle,
  Mail, Phone, FileText, User, Loader2, Award, Calendar, GraduationCap,
  UserCheck, UserX, ShieldCheck, Building, HeartHandshake, Wallet,
  ArrowRightLeft, Lock, CreditCard, BookOpen, Plus
} from 'lucide-react';

interface TeacherRecord {
  id: string;
  name: string;
  username: string;
  email: string;
  nomor_telepon?: string;
  pendidikan_terakhir?: string;
  no_ijazah?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  position?: string;
  homeroom_class?: string | null;
  teaching_subjects?: string[] | string | null;
  status?: string;
  resigned_at?: string | null;
  is_login_blocked?: boolean;
  card_status?: string;
  payroll_status?: string;
  replacement_teacher_id?: string | null;
}

const normalizeSubjects = (raw: any): string[] => {
  if (!raw) return [];
  if (Array.isArray(raw)) {
    return raw.map((item) => String(item).trim()).filter(Boolean);
  }
  if (typeof raw === 'string') {
    const trimmed = raw.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((item) => String(item).trim()).filter(Boolean);
      }
    } catch {
      // Bukan JSON string, split pakai koma
    }
    return trimmed
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

export default function StaffTeacherManagement() {
  const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  // Input manual tambah mapel baru
  const [customSubjectInput, setCustomSubjectInput] = useState('');

  // State Modal Resign + Wajib Pilih Pengganti
  const [resignTarget, setResignTarget] = useState<TeacherRecord | null>(null);
  const [replacementTeacherId, setReplacementTeacherId] = useState<string>('');
  const [resignDate, setResignDate] = useState<string>(() => new Date().toISOString().split('T')[0]);
  const [resignSubmitting, setResignSubmitting] = useState<boolean>(false);

  const [formData, setFormData] = useState({
    name: '',
    username: '',
    email: '',
    nomor_telepon: '',
    pendidikan_terakhir: 'S1',
    no_ijazah: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    position: 'Guru Mata Pelajaran',
    homeroom_class: 'Bukan Wali Kelas',
    teaching_subjects: [] as string[],
  });

  // Master Daftar Jabatan Pendidik & Tenaga Kependidikan / Staff SMA Cendekia Nusantara
  const positionsList = [
    'Kepala Sekolah',
    'Bendahara Sekolah',
    'Staf Tata Usaha (TU)',
    'Petugas Kebersihan & Sarpras',
    'Guru Mata Pelajaran',
    'Wakil Kepala Sekolah Bidang Kurikulum',
    'Wakil Kepala Sekolah Bidang Kesiswaan',
    'Wakil Kepala Sekolah Bidang Sarpras',
    'Wakil Kepala Sekolah Bidang Humas',
    'Kepala Laboratorium Komputer',
    'Kepala Perpustakaan Sekolah',
    'Pembina OSIS SMA Cendekia Nusantara'
  ];

  const classesList = ['X', 'XI', 'XII'];

  const defaultSubjectsList = [
    'Sejarah Indonesia',
    'Sejarah Peminatan',
    'Matematika',
    'Bahasa Indonesia',
    'Bahasa Inggris',
    'Pendidikan Pancasila (PKN)',
    'Fisika',
    'Kimia',
    'Biologi',
    'Ekonomi',
    'Sosiologi',
    'Geografi',
    'Informatika',
    'Seni Budaya',
    'PJOK',
    'Pendidikan Agama Islam'
  ];

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await fetch('/api/staff/teachers');
      const json = await res.json();
      if (res.ok && json.teachers) {
        setTeachers(json.teachers);
      } else if (json.error) {
        setMessage({ text: json.error, isError: true });
      }
    } catch (err: any) {
      setMessage({ text: 'Gagal memuat data guru dari server.', isError: true });
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const toggleSubjectSelection = (subjectName: string) => {
    const clean = subjectName.trim();
    if (!clean) return;
    setFormData((prev) => {
      const exists = prev.teaching_subjects.some((s) => s.toLowerCase() === clean.toLowerCase());
      if (exists) {
        return {
          ...prev,
          teaching_subjects: prev.teaching_subjects.filter((s) => s.toLowerCase() !== clean.toLowerCase()),
        };
      }
      return {
        ...prev,
        teaching_subjects: [...prev.teaching_subjects, clean],
      };
    });
  };

  const handleAddCustomSubject = () => {
    const clean = customSubjectInput.trim();
    if (!clean) return;
    setFormData((prev) => {
      const exists = prev.teaching_subjects.some((s) => s.toLowerCase() === clean.toLowerCase());
      if (exists) return prev;
      return {
        ...prev,
        teaching_subjects: [...prev.teaching_subjects, clean],
      };
    });
    setCustomSubjectInput('');
  };

  const handleEditClick = (guru: TeacherRecord) => {
    setIsEditing(true);
    setEditingId(guru.id);
    setCustomSubjectInput('');
    setFormData({
      name: guru.name || '',
      username: guru.username || '',
      email: guru.email || '',
      nomor_telepon: guru.nomor_telepon || '',
      pendidikan_terakhir: guru.pendidikan_terakhir || 'S1',
      no_ijazah: guru.no_ijazah || '',
      tempat_lahir: guru.tempat_lahir || '',
      tanggal_lahir: guru.tanggal_lahir || '',
      position: guru.position || 'Guru Mata Pelajaran',
      homeroom_class: guru.homeroom_class || 'Bukan Wali Kelas',
      teaching_subjects: normalizeSubjects(guru.teaching_subjects),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingId(null);
    setCustomSubjectInput('');
    setFormData({
      name: '',
      username: '',
      email: '',
      nomor_telepon: '',
      pendidikan_terakhir: 'S1',
      no_ijazah: '',
      tempat_lahir: '',
      tanggal_lahir: '',
      position: 'Guru Mata Pelajaran',
      homeroom_class: 'Bukan Wali Kelas',
      teaching_subjects: [],
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMessage({ text: '', isError: false });

    const cleanUsername = formData.username.toLowerCase().replace(/\s+/g, '').trim();
    const dbHomeroom = formData.homeroom_class === 'Bukan Wali Kelas' ? null : formData.homeroom_class;
    const cleanName = formData.name.trim();
    const cleanSubjects = formData.teaching_subjects.map((s) => s.trim()).filter(Boolean);

    try {
      if (isEditing && editingId) {
        const res = await fetch('/api/staff/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'update',
            id: editingId,
            usersPayload: {
              name: cleanName,
              username: cleanUsername,
              email: formData.email.toLowerCase().trim(),
              nomor_telepon: formData.nomor_telepon.trim(),
              pendidikan_terakhir: formData.pendidikan_terakhir,
              no_ijazah: formData.no_ijazah.trim() || null,
              tempat_lahir: formData.tempat_lahir.trim() || null,
              tanggal_lahir: formData.tanggal_lahir || null,
              position: formData.position,
              homeroom_class: dbHomeroom,
              teaching_subjects: cleanSubjects,
            },
            teachersPayload: {
              name: cleanName,
              jabatan: formData.position,
              teaching_subjects: cleanSubjects,
            },
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Gagal memperbarui data guru.');

        setMessage({
          text: `Sukses: Berhasil memperbarui jabatan & mapel ajar ${cleanName} (${cleanSubjects.length > 0 ? cleanSubjects.join(', ') : 'Tanpa Mapel'})!`,
          isError: false,
        });
      } else {
        const res = await fetch('/api/staff/teachers', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            action: 'create',
            usersPayload: {
              name: cleanName,
              username: cleanUsername,
              email: formData.email.toLowerCase().trim(),
              nomor_telepon: formData.nomor_telepon.trim(),
              pendidikan_terakhir: formData.pendidikan_terakhir,
              no_ijazah: formData.no_ijazah.trim() || null,
              tempat_lahir: formData.tempat_lahir.trim() || null,
              tanggal_lahir: formData.tanggal_lahir || null,
              position: formData.position,
              homeroom_class: dbHomeroom,
              teaching_subjects: cleanSubjects,
              role: 'teacher',
              status: 'Aktif',
              is_login_blocked: false,
              card_status: 'active',
              payroll_status: 'active',
              resigned_at: null,
              replacement_teacher_id: null,
            },
            teachersPayload: {
              name: cleanName,
              jabatan: formData.position,
              teaching_subjects: cleanSubjects,
              status: 'Aktif',
              is_login_blocked: false,
              card_status: 'active',
              payroll_status: 'active',
            },
          }),
        });
        const json = await res.json();
        if (!res.ok) throw new Error(json.error || 'Gagal mendaftarkan guru baru.');

        setMessage({
          text: `Sukses: Berhasil mendaftarkan ${cleanName} sebagai ${formData.position}${cleanSubjects.length > 0 ? ` — Mapel: ${cleanSubjects.join(', ')}` : ''}!`,
          isError: false,
        });
      }

      handleCancelEdit();
      fetchTeachers();
    } catch (err: any) {
      setMessage({ text: `Gagal memproses data: ${err.message}`, isError: true });
    } finally {
      setSubmitLoading(false);
    }
  };

  // Helper: Alihkan jadwal mengajar ke guru pengganti
  const reassignTeachingSchedules = async (oldTeacherId: string, newTeacherId: string, effectiveDate: string) => {
    const candidateTables = ['schedules', 'teaching_schedules', 'jadwal_mengajar', 'class_schedules', 'jadwal'];
    let movedCount = 0;

    for (const tableName of candidateTables) {
      const { data, error } = await supabase
        .from(tableName)
        .select('id, teacher_id')
        .eq('teacher_id', oldTeacherId);

      if (!error && data && data.length > 0) {
        const { error: updateErr } = await supabase
          .from(tableName)
          .update({
            teacher_id: newTeacherId,
            previous_teacher_id: oldTeacherId,
            replaced_at: effectiveDate,
          })
          .eq('teacher_id', oldTeacherId);

        if (updateErr) {
          const { error: fallbackErr } = await supabase
            .from(tableName)
            .update({ teacher_id: newTeacherId })
            .eq('teacher_id', oldTeacherId);

          if (fallbackErr) throw fallbackErr;
        }
        movedCount += data.length;
      }
    }

    return movedCount;
  };

  // Helper: Hentikan penggajian aktif pada tabel payroll/gaji bila tersedia
  const stopTeacherPayroll = async (teacherId: string, effectiveDate: string) => {
    const candidatePayrollTables = ['payroll', 'salaries', 'gaji_guru', 'teacher_salaries'];
    for (const tableName of candidatePayrollTables) {
      const { data, error } = await supabase
        .from(tableName)
        .select('id')
        .eq('teacher_id', teacherId);

      if (!error && data && data.length > 0) {
        await supabase
          .from(tableName)
          .update({
            status: 'stopped',
            stopped_at: effectiveDate,
          })
          .eq('teacher_id', teacherId);
      }
    }
  };

  // Klik tombol status: kalau Aktif -> buka modal Resign + pilih pengganti; kalau Resign -> aktifkan kembali
  const handleToggleStatus = async (guru: TeacherRecord) => {
    const isResigned = guru.status === 'Resign';

    if (!isResigned) {
      const activeCandidates = teachers.filter((t) => t.id !== guru.id && t.status !== 'Resign');
      if (activeCandidates.length === 0) {
        return setMessage({
          text: `Gagal memproses resign ${guru.name}: belum ada guru aktif lain yang bisa ditunjuk sebagai pengganti.`,
          isError: true,
        });
      }
      setResignTarget(guru);
      setReplacementTeacherId(activeCandidates[0].id);
      setResignDate(new Date().toISOString().split('T')[0]);
      return;
    }

    if (!confirm(`Aktifkan kembali akun, akses login, kartu guru, dan status gaji ${guru.name}?`)) return;

    try {
      const res = await fetch('/api/staff/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'update',
          id: guru.id,
          usersPayload: {
            status: 'Aktif',
            position: 'Guru Mata Pelajaran',
            is_login_blocked: false,
            card_status: 'active',
            payroll_status: 'active',
            resigned_at: null,
            replacement_teacher_id: null,
          },
          teachersPayload: {
            jabatan: 'Guru Mata Pelajaran',
            status: 'Aktif',
            is_login_blocked: false,
            card_status: 'active',
            payroll_status: 'active',
            resigned_at: null,
            replacement_teacher_id: null,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal mengaktifkan kembali status.');

      setMessage({
        text: `Sukses: Status keaktifan, akses login & kartu ${guru.name} telah diaktifkan kembali!`,
        isError: false,
      });
      fetchTeachers();
    } catch (err: any) {
      setMessage({ text: `Gagal mengaktifkan kembali status: ${err.message}`, isError: true });
    }
  };

  // Eksekusi Resign + Blokir Akun/Kartu/Gaji + Alihkan Jadwal ke Pengganti
  const handleConfirmResign = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!resignTarget) return;
    if (!replacementTeacherId) {
      return alert('Wajib memilih guru pengganti sebelum memproses resign!');
    }
    if (!resignDate) {
      return alert('Tanggal efektif resign wajib diisi!');
    }

    const pengganti = teachers.find((t) => t.id === replacementTeacherId);
    setResignSubmitting(true);
    setMessage({ text: '', isError: false });

    try {
      const res = await fetch('/api/staff/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'resign',
          id: resignTarget.id,
          usersPayload: {
            status: 'Resign',
            position: 'Tidak Menjabat (Resign)',
            homeroom_class: null,
            teaching_subjects: [],
            resigned_at: resignDate,
            is_login_blocked: true,
            card_status: 'blocked',
            payroll_status: 'stopped',
            replacement_teacher_id: replacementTeacherId,
          },
          teachersPayload: {
            jabatan: 'Tidak Menjabat (Resign)',
            teaching_subjects: [],
            status: 'Resign',
            resigned_at: resignDate,
            is_login_blocked: true,
            card_status: 'blocked',
            payroll_status: 'stopped',
            replacement_teacher_id: replacementTeacherId,
          },
          resignInfo: {
            replacementTeacherId,
            effectiveDate: resignDate,
          },
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal memproses resign.');
      const movedSchedules = json.movedCount || 0;

      setMessage({
        text: `Resign ${resignTarget.name} diproses (efektif ${resignDate}). Akun, kartu & gaji diblokir, pengganti: ${pengganti?.name || 'Terpilih'}${movedSchedules > 0 ? `, ${movedSchedules} jadwal dialihkan.` : '.'}`,
        isError: false,
      });

      setResignTarget(null);
      setReplacementTeacherId('');
      fetchTeachers();
    } catch (err: any) {
      setMessage({ text: `Gagal memproses resign: ${err.message}`, isError: true });
    } finally {
      setResignSubmitting(false);
    }
  };

  const handleDeleteTeacher = async (id: string, name: string) => {
    if (!confirm(`Peringatan Keras! Menghapus akun ${name} secara permanen dapat merusak data transkrip & log riwayat gaji. Tetap hapus?`)) return;

    try {
      const res = await fetch('/api/staff/teachers', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'delete', id }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || 'Gagal menghapus data.');

      setMessage({ text: `Data pegawai/guru ${name} berhasil dihapus dari sistem.`, isError: false });
      fetchTeachers();
    } catch (err: any) {
      setMessage({ text: `Gagal menghapus data: ${err.message}`, isError: true });
    }
  };

  const filteredTeachers = teachers.filter((guru) => {
    const mapelList = normalizeSubjects(guru.teaching_subjects);
    const q = searchQuery.toLowerCase();
    return (
      guru.name?.toLowerCase().includes(q) ||
      guru.username?.toLowerCase().includes(q) ||
      guru.position?.toLowerCase().includes(q) ||
      mapelList.some((m) => m.toLowerCase().includes(q))
    );
  });

  const replacementCandidates = resignTarget
    ? teachers.filter((t) => t.id !== resignTarget.id && t.status !== 'Resign')
    : [];

  // Gabungkan mapel default + mapel custom yang sudah dipilih agar chip-nya tetap muncul
  const availableSubjectChips = Array.from(
    new Set([...defaultSubjectsList, ...formData.teaching_subjects])
  );

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal text-left">

      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      {/* MODAL WAJIB PILIH PENGGANTI SAAT RESIGN */}
      {resignTarget && (
        <div className="fixed inset-0 z-50 bg-slate-950/50 backdrop-blur-[1px] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 max-w-md w-full p-5 shadow-xl space-y-4">
            <div className="flex items-start justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="text-sm font-medium text-rose-700 flex items-center gap-1.5 m-0">
                  <ArrowRightLeft className="w-4 h-4" /> Proses Resign & Pengalihan Tugas
                </h3>
                <p className="text-xs text-slate-500 mt-1 m-0">
                  Pegawai/Guru: <span className="text-slate-900 font-medium">{resignTarget.name}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setResignTarget(null)}
                className="text-slate-400 hover:text-slate-700 bg-transparent border-none cursor-pointer p-1"
              >
                <XCircle size={16} />
              </button>
            </div>

            <div className="bg-rose-50/70 border border-rose-100 rounded-xl p-3 text-[11px] text-rose-800 space-y-1">
              <p className="m-0 flex items-center gap-1.5"><Lock size={12} /> Akun login & akses portal otomatis diblokir.</p>
              <p className="m-0 flex items-center gap-1.5"><CreditCard size={12} /> Kartu guru ditandai non-aktif / terblokir.</p>
              <p className="m-0 flex items-center gap-1.5"><Wallet size={12} /> Status gaji aktif dihentikan & jadwal dialihkan ke pengganti.</p>
            </div>

            <form onSubmit={handleConfirmResign} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase block">Guru Pengganti (Wajib)</label>
                <select
                  value={replacementTeacherId}
                  onChange={(e) => setReplacementTeacherId(e.target.value)}
                  className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 outline-none cursor-pointer"
                  required
                >
                  <option value="">-- Pilih Guru Pengganti --</option>
                  {replacementCandidates.map((cand) => (
                    <option key={cand.id} value={cand.id}>
                      {cand.name} ({cand.position || 'Guru Mata Pelajaran'})
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-500 uppercase block">Tanggal Efektif Resign</label>
                <input
                  type="date"
                  value={resignDate}
                  onChange={(e) => setResignDate(e.target.value)}
                  className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 outline-none cursor-pointer"
                  required
                />
              </div>

              <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setResignTarget(null)}
                  className="px-3.5 h-9 rounded-lg border border-slate-200 bg-white text-slate-600 text-xs cursor-pointer hover:bg-slate-50"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={resignSubmitting}
                  className="px-4 h-9 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs cursor-pointer border-none flex items-center gap-1.5 disabled:opacity-50"
                >
                  {resignSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                  <span>Konfirmasi Resign & Alihkan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <div className="max-w-7xl mx-auto space-y-5">

        {/* HEADER */}
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
            <Briefcase className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Kontrol Data Induk SDM & Jabatan Staff / Guru
          </h1>
          <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
            Atur jabatan struktural, penugasan mata pelajaran yang diampu (1–3+ mapel), wali kelas, serta alur resign SMA Cendekia Nusantara.
          </p>
        </div>

        {message.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal text-left border ${
            message.isError ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-blue-50 border-blue-100 text-blue-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">

          {/* PANEL INPUT FORM DUAL FUNGSI */}
          <div className={`lg:col-span-4 p-5 rounded-2xl border bg-white shadow-3xs space-y-4 transition-all ${isEditing ? 'border-amber-300 ring-2 ring-amber-400/5' : 'border-slate-200/60'}`}>
            <h2 className="text-xs text-slate-900 uppercase tracking-wide flex items-center justify-between border-b border-slate-100 pb-2.5 m-0 font-normal">
              <span className="flex items-center gap-1.5 font-normal">
                {isEditing ? <Pencil className="w-3.5 h-3.5 text-amber-500" /> : <UserPlus className="w-3.5 h-3.5 text-slate-400" />}
                {isEditing ? 'Atur Jabatan, Mapel & Berkas' : 'Daftarkan Pegawai / Guru Baru'}
              </span>
              {isEditing && (
                <button type="button" onClick={handleCancelEdit} className="text-rose-600 hover:text-rose-700 text-[10px] uppercase tracking-wide flex items-center gap-0.5 cursor-pointer bg-transparent border-none outline-none font-normal">
                  <XCircle size={12} /> Batal
                </button>
              )}
            </h2>

            <form onSubmit={handleSubmitForm} className="space-y-3.5 font-normal">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Nama Lengkap & Gelar</label>
                <input
                  type="text"
                  placeholder="Contoh: Drs. Luthfi Rahman, M.Pd"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Username Login</label>
                  <input
                    type="text"
                    placeholder="Contoh: luthfipusat"
                    value={formData.username}
                    onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-mono text-slate-800 outline-none font-normal"
                    disabled={isEditing}
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Pendidikan Terakhir</label>
                  <select
                    value={formData.pendidikan_terakhir}
                    onChange={(e) => setFormData({ ...formData, pendidikan_terakhir: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 text-slate-700 rounded-lg px-2 text-xs focus:outline-none outline-none cursor-pointer font-normal"
                  >
                    <option value="SMA/SMK">SMA / SMK / Sederajat</option>
                    <option value="D3">Diploma (D3)</option>
                    <option value="S1">Sarjana (S1)</option>
                    <option value="S2">Magister (S2)</option>
                    <option value="S3">Doktor (S3)</option>
                  </select>
                </div>
              </div>

              {/* DROPDOWN JABATAN STRUKTURAL UTAMA */}
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5 flex items-center gap-1 font-normal">
                  <Briefcase size={12} className="text-slate-300" /> Jabatan Struktural / Posisi Staff
                </label>
                <select
                  value={formData.position}
                  onChange={(e) => setFormData({ ...formData, position: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 text-slate-800 font-medium rounded-lg px-3 text-xs cursor-pointer focus:outline-none outline-none"
                >
                  {positionsList.map((pos) => <option key={pos} value={pos}>{pos}</option>)}
                </select>
              </div>

              {/* PENUGASAN TAMBAHAN: MATA PELAJARAN YANG DIJADWALKAN / DIAMPU (BISA 1 - 3+ MAPEL) */}
              <div className="space-y-2 p-3 rounded-xl bg-slate-50/70 border border-slate-200/70">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] text-slate-600 uppercase flex items-center gap-1 font-medium">
                    <BookOpen size={12} className="text-blue-600" /> Mapel yang Diampu ({formData.teaching_subjects.length})
                  </label>
                  {formData.teaching_subjects.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setFormData((prev) => ({ ...prev, teaching_subjects: [] }))}
                      className="text-[9px] text-rose-600 hover:underline bg-transparent border-none cursor-pointer p-0"
                    >
                      Reset Mapel
                    </button>
                  )}
                </div>

                {/* Input Tambah Mapel Manual */}
                <div className="flex gap-1.5">
                  <input
                    type="text"
                    placeholder="Ketik nama mapel manual..."
                    value={customSubjectInput}
                    onChange={(e) => setCustomSubjectInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddCustomSubject();
                      }
                    }}
                    className="flex-1 h-8 bg-white border border-slate-200 rounded-lg px-2.5 text-[11px] text-slate-800 focus:outline-none focus:border-slate-950"
                  />
                  <button
                    type="button"
                    onClick={handleAddCustomSubject}
                    className="h-8 px-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-[10px] border-none cursor-pointer flex items-center gap-1 shrink-0"
                  >
                    <Plus size={12} /> Tambah
                  </button>
                </div>

                {/* Pilihan Cepat Mapel (Klik untuk pilih / lepas) */}
                <div className="flex flex-wrap gap-1 max-h-28 overflow-y-auto pr-0.5 pt-0.5">
                  {availableSubjectChips.map((subj) => {
                    const selected = formData.teaching_subjects.some(
                      (s) => s.toLowerCase() === subj.toLowerCase()
                    );
                    return (
                      <button
                        key={subj}
                        type="button"
                        onClick={() => toggleSubjectSelection(subj)}
                        className={`px-2 py-1 rounded-md text-[10px] border cursor-pointer transition-colors ${
                          selected
                            ? 'bg-blue-600 text-white border-blue-600'
                            : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                        }`}
                      >
                        {selected ? '✓ ' : '+ '}
                        {subj}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5 flex items-center gap-1 font-normal">
                  <GraduationCap size={12} className="text-slate-300" /> Penugasan Tambahan Wali Kelas
                </label>
                <select
                  value={formData.homeroom_class}
                  onChange={(e) => setFormData({ ...formData, homeroom_class: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 text-slate-700 rounded-lg px-3 text-xs cursor-pointer focus:outline-none outline-none font-normal"
                >
                  <option value="Bukan Wali Kelas">-- Tanpa Tugas Wali Kelas --</option>
                  {classesList.map((cls) => <option key={cls} value={cls}>Wali Kelas Tingkat {cls}</option>)}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Tempat Lahir</label>
                  <input
                    type="text"
                    placeholder="Kota Lahir"
                    value={formData.tempat_lahir}
                    onChange={(e) => setFormData({ ...formData, tempat_lahir: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Tanggal Lahir</label>
                  <input
                    type="date"
                    value={formData.tanggal_lahir}
                    onChange={(e) => setFormData({ ...formData, tanggal_lahir: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none cursor-pointer"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Email Resmi</label>
                <input
                  type="email"
                  placeholder="pegawai@gmail.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Nomor WhatsApp Aktif</label>
                <input
                  type="tel"
                  placeholder="08xxxxxxxxxx"
                  value={formData.nomor_telepon}
                  onChange={(e) => setFormData({ ...formData, nomor_telepon: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none"
                  required
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Nomor SK Pengangkatan / No. Ijazah</label>
                <input
                  type="text"
                  placeholder="Contoh: SK-CENDEKIA/2026/08"
                  value={formData.no_ijazah}
                  onChange={(e) => setFormData({ ...formData, no_ijazah: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full text-white rounded-lg h-9 text-xs uppercase shadow-3xs cursor-pointer disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 border-none bg-slate-950 hover:bg-slate-800 font-normal"
              >
                {submitLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : isEditing ? <Briefcase className="w-3.5 h-3.5" /> : <UserPlus className="w-3.5 h-3.5" />}
                <span>{isEditing ? 'Perbarui Jabatan & Data' : 'Simpan Data SDM'}</span>
              </button>
            </form>
          </div>

          {/* TABEL LIST GURU & STAFF */}
          <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3 text-left">
              <h2 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-1.5 m-0 font-normal">
                <FileText className="w-4 h-4 text-slate-400" /> Daftar Tenaga Pendidik & Staff ({filteredTeachers.length})
              </h2>
              <div className="relative w-full sm:w-64 flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input
                  type="text"
                  placeholder="Cari Nama, Jabatan, Mapel..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8 bg-slate-50/50 border border-slate-200 rounded-lg pl-8 pr-4 py-2 text-xs focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none"
                />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20">
                <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
                <p className="text-xs text-slate-400 font-normal m-0 uppercase tracking-wide">Sinkronisasi Database Pegawai...</p>
              </div>
            ) : filteredTeachers.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs italic font-normal bg-white border border-slate-200/60 rounded-xl shadow-3xs">Belum ada data pegawai/guru terdaftar.</div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200/60 shadow-3xs">
                <table className="w-full text-left border-collapse text-xs font-normal min-w-[850px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200/60 uppercase tracking-wide text-[10px] font-normal">
                      <th className="p-3.5 pl-4 font-normal">Nama / Username</th>
                      <th className="p-3.5 font-normal">Jabatan, Mapel Ajar & Posisi</th>
                      <th className="p-3.5 font-normal text-center">Status</th>
                      <th className="p-3.5 font-normal">Kontak & TTL</th>
                      <th className="p-3.5 font-normal hidden sm:table-cell">Kualifikasi / Ijazah</th>
                      <th className="p-3.5 text-center font-normal pr-4">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
                    {filteredTeachers.map((guru) => {
                      const isResigned = guru.status === 'Resign';
                      const posLower = String(guru.position || '').toLowerCase();
                      const mapelList = normalizeSubjects(guru.teaching_subjects);

                      const isKepsek = posLower.includes('kepala sekolah');
                      const isBendahara = posLower.includes('bendahara');
                      const isTU = posLower.includes('tata usaha') || posLower.includes('tu');
                      const isKebersihan = posLower.includes('kebersihan');

                      return (
                        <tr key={guru.id} className={`transition-colors font-normal ${isResigned ? 'bg-slate-50/60 opacity-60 line-through text-slate-400' : 'hover:bg-slate-50/30'}`}>
                          <td className="p-3.5 pl-4 font-normal space-y-0.5">
                            <p className="text-slate-900 flex items-center gap-1 m-0 font-normal text-xs uppercase">
                              <User className="w-3 h-3 text-slate-300" /> {guru.name}
                            </p>
                            <p className="font-mono text-[10px] text-slate-400 m-0 font-normal">@{guru.username || 'user'}</p>
                          </td>

                          <td className="p-3.5 font-normal space-y-1.5">
                            <div className="flex items-center gap-1.5 font-medium">
                              {isKepsek && <ShieldCheck size={13} className="text-blue-600 shrink-0" />}
                              {isBendahara && <Wallet size={13} className="text-emerald-600 shrink-0" />}
                              {isTU && <Building size={13} className="text-purple-600 shrink-0" />}
                              {isKebersihan && <HeartHandshake size={13} className="text-amber-600 shrink-0" />}
                              {!isKepsek && !isBendahara && !isTU && !isKebersihan && <Briefcase size={12} className="text-slate-400 shrink-0" />}

                              <span className={isKepsek ? 'text-blue-900 font-bold' : isBendahara ? 'text-emerald-900 font-bold' : isTU ? 'text-purple-900 font-bold' : isKebersihan ? 'text-amber-900 font-bold' : 'text-slate-800'}>
                                {guru.position || 'Guru Mata Pelajaran'}
                              </span>
                            </div>

                            {/* DAFTAR MAPEL YANG DIINPUT MANUAL (1 - 3+ MAPEL) */}
                            {!isResigned && mapelList.length > 0 && (
                              <div className="flex flex-wrap items-center gap-1">
                                <span className="inline-flex items-center gap-1 text-[9px] text-slate-400 mr-0.5">
                                  <BookOpen size={10} /> Mapel:
                                </span>
                                {mapelList.map((mapel) => (
                                  <span
                                    key={mapel}
                                    className="text-[9px] bg-blue-50/80 border border-blue-200/60 text-blue-800 px-1.5 py-0.5 rounded"
                                  >
                                    {mapel}
                                  </span>
                                ))}
                              </div>
                            )}

                            {guru.homeroom_class ? (
                              <div className="inline-flex items-center gap-1 text-[9px] bg-slate-50 border border-slate-200/60 text-slate-600 px-2 py-0.5 rounded uppercase tracking-wide font-normal">
                                <GraduationCap size={11} className="text-slate-400" />
                                <span>Wali Kelas {guru.homeroom_class}</span>
                              </div>
                            ) : null}
                          </td>

                          <td className="p-3.5 font-normal">
                            <div className="flex justify-center font-normal">
                              <button
                                type="button"
                                onClick={() => handleToggleStatus(guru)}
                                className="px-2.5 h-6 rounded border border-solid text-[9px] tracking-wide uppercase font-normal flex items-center gap-1 cursor-pointer transition-colors outline-none"
                                style={{
                                  backgroundColor: isResigned ? '#fff5f5' : '#f0fdf4',
                                  borderColor: isResigned ? '#fee2e2' : '#dcfce7',
                                  color: isResigned ? '#b91c1c' : '#166534'
                                }}
                              >
                                {isResigned ? <UserX size={11} /> : <UserCheck size={11} />}
                                <span>{guru.status || 'Aktif'}</span>
                              </button>
                            </div>
                          </td>

                          <td className="p-3.5 font-normal space-y-1 text-left">
                            <p className="text-slate-500 flex items-center gap-1 m-0 font-normal"><Mail className="w-3 h-3 text-slate-300" /> {guru.email}</p>
                            <p className="font-mono text-[11px] text-slate-500 m-0 font-normal"><Phone className="w-3 h-3 text-slate-300 inline mr-1" />{guru.nomor_telepon || '-'}</p>
                            <p className="text-[10px] text-slate-400 flex items-center gap-1 m-0 font-normal"><Calendar className="w-3 h-3 text-slate-300" /> {guru.tempat_lahir || '-'}, {guru.tanggal_lahir || '-'}</p>
                          </td>

                          <td className="p-3.5 hidden sm:table-cell font-normal space-y-0.5 text-left">
                            <p className="flex items-center gap-1 text-slate-800 text-[11px] font-normal m-0">
                              <Award className="w-3.5 h-3.5 text-slate-400" /> Kualifikasi: {guru.pendidikan_terakhir || 'SMA/SMK'}
                            </p>
                            <p className="text-[10px] text-slate-400 font-mono truncate max-w-[140px] font-normal m-0">
                              Ijazah/SK: {guru.no_ijazah || '(Belum Ada)'}
                            </p>
                          </td>

                          <td className="p-3.5 font-normal pr-4">
                            <div className="flex items-center justify-center gap-0.5 font-normal">
                              <button
                                type="button"
                                onClick={() => handleEditClick(guru)}
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded border-none bg-transparent cursor-pointer transition-colors outline-none font-normal"
                                title="Promosikan / Edit Jabatan & Mapel"
                              >
                                <Pencil size={13} className="stroke-[1.5]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteTeacher(guru.id, guru.name)}
                                className="p-1.5 text-rose-600 hover:bg-rose-50 rounded border-none bg-transparent cursor-pointer transition-colors outline-none font-normal"
                                title="Hapus Permanen"
                              >
                                <Trash2 size={13} className="stroke-[1.5]" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}