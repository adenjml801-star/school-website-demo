'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { 
  User, CalendarDays, ClipboardList, GraduationCap, 
  Megaphone, ShieldCheck, Clock, BookOpen, Loader2,
  AlertCircle, ArrowRight, Navigation, Calendar, FileSpreadsheet,
  Users, KeyRound, Settings, FileText
} from 'lucide-react';

export default function TeacherDashboardPage() {
  const router = useRouter();
  const [teacher, setTeacher] = useState<any>(null);
  const [mounted, setMounted] = useState(false);
  const [currentDate, setCurrentDate] = useState('');

  useEffect(() => {
    setMounted(true);
    
    // Mengambil data sesi login tenaga pendidik pada penyimpanan lokal
    const data = localStorage.getItem('teacher');
    if (data) {
      const parsed = JSON.parse(data);
      setTeacher(parsed);
      if (parsed?.id) {
        queryUsersApi({ action: 'select', filters: { eq: { id: parsed.id } }, single: true }).then(({ data: live }) => {
          const fresh = Array.isArray(live) ? live[0] : live;
          if (fresh && fresh.id) {
            setTeacher(fresh);
            localStorage.setItem('teacher', JSON.stringify(fresh));
            window.dispatchEvent(new Event('teacher-profile-updated'));
          }
        });
      }
    } else {
      router.push('/portal/teacher');
    }

    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    setCurrentDate(new Date().toLocaleDateString('id-ID', options));
  }, [router]);

  if (!mounted || !teacher) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50/60 antialiased">
        <Loader2 className="w-6 h-6 text-slate-700 animate-spin" />
      </div>
    );
  }

  const teacherName = teacher?.name || 'Guru Pendidik';
  const teacherPosition = teacher?.position || 'Guru Mata Pelajaran';
  const teacherClass = teacher?.homeroom_class ? `Wali Kelas ${teacher.homeroom_class}` : 'Tenaga Pendidik Non-Wali';

  // Validasi otomatis kelengkapan biodata pokok pada sistem informasi
  const isProfileIncomplete = !teacher.email || !teacher.nomor_telepon || !teacher.tempat_lahir || !teacher.tanggal_lahir;

  return (
    <div className="space-y-5 antialiased text-slate-800 select-none text-left">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />
      
      {/* 1. NOTIFIKASI VALIDASI KELENGKAPAN PROFIL */}
      {isProfileIncomplete && (
        <div className="bg-amber-50/70 border border-amber-200/60 p-4 rounded-xl text-slate-700 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs animate-in fade-in duration-200">
          <div className="flex items-start gap-3">
            <AlertCircle size={15} className="shrink-0 text-amber-500 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-medium text-amber-900 m-0">Peringatan Kelengkapan Data Profil Pendidik</p>
              <p className="leading-relaxed text-slate-500 font-normal m-0">
                Akun Anda terdeteksi belum melengkapi data Gmail aktif, nomor WhatsApp, atau Tempat Tanggal Lahir.
              </p>
            </div>
          </div>
          
          <Link
            href="/dashboard/teacher/profil"
            className="inline-flex items-center justify-center gap-1.5 bg-slate-950 hover:bg-slate-800 text-white text-[11px] font-medium px-4 h-8 rounded-lg shrink-0 shadow-3xs transition-colors text-decoration-none"
          >
            <span>Lengkapi Sekarang</span>
            <ArrowRight size={12} />
          </Link>
        </div>
      )}

      {/* 2. HERO BANNER SELAMAT DATANG PREMIUM */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-3xs relative overflow-hidden border border-white/5">
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute right-0 bottom-0 opacity-5 translate-x-6 translate-y-6 pointer-events-none text-indigo-500">
          <GraduationCap size={200} />
        </div>
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-5">
          <Link href="/dashboard/teacher/profil" title="Klik untuk ubah foto profil" className="w-20 h-24 rounded-xl overflow-hidden border-2 border-indigo-400/40 bg-slate-800 shrink-0 shadow-lg flex items-center justify-center group relative">
            {(teacher?.photo_url || teacher?.foto_url || teacher?.avatar_url) ? (
              <img
                src={teacher.photo_url || teacher.foto_url || teacher.avatar_url}
                alt={teacherName}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform"
              />
            ) : (
              <User size={32} className="text-indigo-300" />
            )}
          </Link>
          <div className="space-y-2 max-w-2xl text-center sm:text-left">
          <span className="bg-white/10 backdrop-blur-md text-indigo-200 border border-white/10 px-2.5 py-0.5 rounded text-[9px] font-medium tracking-wide uppercase">
            Sesi Pendidik Aktif
          </span>
          <h1 className="text-xl md:text-2xl font-semibold tracking-tight leading-snug m-0 pt-1">
            Selamat bertugas, <span className="text-indigo-300">{teacherName}</span>.
          </h1>
          <p className="text-xs text-slate-300 font-normal leading-relaxed m-0">
            Selamat datang di panel administrasi digital terpadu. Silakan kelola jadwal mengajar harian, jalankan presensi kelas, serta lakukan pengisian ledger E-Rapor Kurikulum Merdeka secara berkala.
          </p>
          </div>
        </div>
      </div>

      {/* 3. GRID RINGKASAN STATUS OTORITAS RESMI GURU */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs flex items-center gap-4">
          <div className="w-9 h-9 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center shrink-0 border border-slate-200/50">
            <ShieldCheck size={16} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide m-0">Jabatan & Otoritas</p>
            <p className="text-xs font-semibold text-slate-800 m-0 truncate">{teacherPosition}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs flex items-center gap-4">
          <div className="w-9 h-9 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center shrink-0 border border-slate-200/50">
            <GraduationCap size={16} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide m-0">Status Wali Kelas</p>
            <p className="text-xs font-semibold text-slate-800 m-0 truncate">{teacherClass}</p>
          </div>
        </div>

        <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs flex items-center gap-4">
          <div className="w-9 h-9 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center shrink-0 border border-slate-200/50">
            <Clock size={16} />
          </div>
          <div className="min-w-0 space-y-0.5">
            <p className="text-[10px] text-slate-400 font-medium uppercase tracking-wide m-0">Kalender Akademik</p>
            <p className="text-xs font-mono font-medium text-slate-700 m-0 truncate">{currentDate}</p>
          </div>
        </div>
      </div>

      {/* 4. QUICK ACCESS MENU PINTAS LAYANAN PORTAL */}
      <div className="space-y-3">
        <div className="flex items-center gap-2 pl-0.5">
          <span className="text-xs font-semibold text-slate-900 tracking-wider uppercase">Akses Pintas Layanan Portal</span>
          <div className="flex-1 h-[1px] bg-slate-200/60" />
        </div>
        
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          <Link href="/dashboard/teacher/absen-diri" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <Navigation size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Absen Diri</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Presensi GPS Mandiri</p>
            </div>
          </Link>

          <Link href="/dashboard/teacher/absen-siswa" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <ClipboardList size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Absen Siswa</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Jurnal Kelas Harian</p>
            </div>
          </Link>

          <Link href="/dashboard/teacher/jadwal" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <Calendar size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Jadwal Mengajar</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Agenda KBM Mingguan</p>
            </div>
          </Link>

          {/* ✅ MENU BARU: SOAL UJIAN MASUK DISINI */}
          <Link href="/dashboard/teacher/soal-ujian" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <FileText size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Soal Ujian</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Distribusi Lembar Ujian</p>
            </div>
          </Link>

          <Link href="/dashboard/teacher/rapor" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <FileSpreadsheet size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">E-Rapor Merdeka</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Input Capaian Nilai</p>
            </div>
          </Link>

          <Link href="/dashboard/teacher/wali-kelas" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <Users size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Wali Kelas</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Kelengkapan Rapor Binaan</p>
            </div>
          </Link>

          <Link href="/dashboard/teacher/siswa" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <BookOpen size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Direktori Siswa</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Data Induk Murid Aktif</p>
            </div>
          </Link>

          <Link href="/dashboard/teacher/profil" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <User size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Profil Saya</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Biodata Kepegawaian</p>
            </div>
          </Link>

          <Link href="/dashboard/teacher/ganti-password" className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs hover:border-slate-300 transition-all text-decoration-none group space-y-2">
            <div className="w-8 h-8 rounded-lg bg-slate-50 border border-slate-200/50 text-slate-700 flex items-center justify-center group-hover:bg-slate-950 group-hover:text-white transition-colors">
              <KeyRound size={14} />
            </div>
            <div className="space-y-0.5">
              <h4 className="text-xs font-medium text-slate-900 m-0">Keamanan</h4>
              <p className="text-[10px] text-slate-400 font-normal m-0">Perbarui Kata Sandi</p>
            </div>
          </Link>
        </div>
      </div>

      {/* 5. BLOK INFORMASI & AGENDA SEKRETARIAT */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* PANEL PENGUMUMAN INTERNAL */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-4">
          <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2.5 m-0">
            <Megaphone size={13} className="text-slate-500" /> Papan Maklumat Internal Sekolah
          </h3>
          
          <div className="bg-slate-50/60 border border-slate-200/50 p-4 rounded-xl space-y-1.5">
            <div className="flex justify-between items-center w-full">
              <span className="text-[9px] font-medium text-indigo-700 bg-indigo-50 border border-indigo-200/40 px-2 py-0.5 rounded">Kurikulum Merdeka</span>
              <span className="text-[9px] font-mono text-slate-400">Baru</span>
            </div>
            <h4 className="font-medium text-xs text-slate-900 m-0 pt-0.5">Sinkronisasi Capaian Kompetensi Rapor</h4>
            <p className="text-[11px] text-slate-500 leading-relaxed font-normal m-0 text-justify">
              Dihimbau kepada seluruh bapak/ibu guru pengampu bidang studi untuk mengunci komponen nilai formatif sebelum penutupan kalender penilaian oleh admin kurikulum.
            </p>
          </div>
        </div>

        {/* PANEL PANDUAN APLIKASI */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-4">
          <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2.5 m-0">
            <Settings size={13} className="text-slate-500" /> Regulasi Teknis Operasional Portal
          </h3>
          
          <ul className="space-y-3 text-[11px] text-slate-500 font-normal list-none p-0 m-0">
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full mt-1.5 shrink-0" />
              <span className="leading-relaxed"><strong>Sistem Kehadiran:</strong> Pemetaan koordinat absensi mandiri guru wajib mengaktifkan modul GPS pada perangkat masing-masing.</span>
            </li>
            <li className="flex items-start gap-2.5">
              <span className="w-1.5 h-1.5 bg-slate-400 rounded-full mt-1.5 shrink-0" />
              <span className="leading-relaxed"><strong>Validasi Nilai Akhir:</strong> Akumulasi nilai akhir (NA) rapor dihitung secara otomatis menggunakan formula pembobotan resmi SMA Cendekia Nusantara.</span>
            </li>
          </ul>
        </div>
      </div>

    </div>
  );
}