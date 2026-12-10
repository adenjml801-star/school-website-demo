'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { 
  User, ClipboardCheck, BookOpen, Bell, ShieldCheck, 
  GraduationCap, Loader2, Download, ShieldAlert, 
  FileText, Lock, Image as ImageIcon, ArrowRight, AlertCircle, Wallet
} from 'lucide-react';

export default function StudentDashboardPage() {
  const [student, setStudent] = useState<any>(null);
  const [attendanceStatus, setAttendanceStatus] = useState<string>('Belum Presensi');
  const [loadingAttendance, setLoadingAttendance] = useState<boolean>(true);
  const [hasUnpaidBalance, setHasUnpaidBalance] = useState<boolean>(false);
  const [latestAnnouncement, setLatestAnnouncement] = useState<any>(null);

  const daftarBulan = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'];

  const dapatkanTahunAjaranAktif = () => {
    const sekarang = new Date();
    const tahunSekarang = sekarang.getFullYear();
    const bulanSekarang = sekarang.getMonth(); // FIX: Sudah bersih dari typo
    return bulanSekarang >= 6 ? tahunSekarang : tahunSekarang - 1;
  };

  const dapatkanGrupKelas = (namaKelas: string): 'X' | 'XI' | 'XII' => {
    if (!namaKelas) return 'X';
    const upper = namaKelas.toUpperCase();
    if (upper.includes('XII')) return 'XII';
    if (upper.includes('XI')) return 'XI';
    return 'X';
  };

  const dapatkanLevelKelas = (kls: string) => {
    if (!kls) return 1;
    const upper = kls.toUpperCase();
    if (upper.includes('XII')) return 3;
    if (upper.includes('XI')) return 2;
    return 1;
  };

  const fetchLatestAnnouncement = async () => {
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .or('target.eq.all,target.eq.student')
        .order('date', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (data && !error) {
        setLatestAnnouncement(data);
      }
    } catch (err) {
      console.error('Gagal memuat pengumuman cloud:', err);
    }
  };

  const refreshStudentSession = async (studentId: string) => {
    const { data } = await supabase
      .from('student')
      .select('*')
      .eq('id', studentId)
      .single();
    
    if (data) {
      setStudent(data);
      localStorage.setItem('student', JSON.stringify(data));
        window.dispatchEvent(new Event('student-profile-updated'));
      if (data.class !== 'ALUMNI') {
        checkPaymentStatus(data.id, data.class, data.is_beasiswa);
      }
    }
  };

  useEffect(() => {
    const storedStudent = localStorage.getItem('student');
    if (storedStudent) {
      const studentData = JSON.parse(storedStudent);
      setStudent(studentData);
      refreshStudentSession(studentData.id);
      fetchLatestAnnouncement();
      
      if (studentData.class !== 'ALUMNI') {
        checkTodayAttendance(studentData.id);
        checkPaymentStatus(studentData.id, studentData.class, studentData.is_beasiswa);
      } else {
        setLoadingAttendance(false);
      }
    } else {
      setLoadingAttendance(false);
    }
  }, []);

  const checkTodayAttendance = async (studentId: string) => {
    try {
      const today = new Date().toLocaleDateString('en-CA'); 
      const { data } = await supabase
        .from('student_attendance')
        .select('*')
        .eq('student_id', studentId)
        .eq('date', today)
        .maybeSingle();

      if (data) setAttendanceStatus('Sudah Presensi');
      else setAttendanceStatus('Belum Presensi');
    } catch (err) {
      setAttendanceStatus('Belum Presensi');
    } finally {
      setLoadingAttendance(false);
    }
  };

  const checkPaymentStatus = async (studentId: string, currentClass: string, isBeasiswa: boolean) => {
    if (isBeasiswa) {
      setHasUnpaidBalance(false);
      return;
    }
    try {
      const { data: sppData } = await supabase.from('spp_payments').select('*').eq('student_id', studentId);
      
      const tahunAjaranAktif = dapatkanTahunAjaranAktif();
      const grupKelas = dapatkanGrupKelas(currentClass);
      let baseTahunX = tahunAjaranAktif;
      if (grupKelas === 'XI') baseTahunX = tahunAjaranAktif - 1;   
      if (grupKelas === 'XII') baseTahunX = tahunAjaranAktif - 2;  

      let sppUnpaidCount = 0;
      const levelSiswaAktif = dapatkanLevelKelas(currentClass);

      const hitungTunggakanMasa = (label: string, baseYear: number) => {
        daftarBulan.forEach((bulan, idx) => {
          const tahunTagihan = idx < 6 ? baseYear : baseYear + 1;
          const match = sppData?.find(p => p.bulan === bulan && Number(p.tahun) === tahunTagihan);
          const status = match ? match.status : 'belum_bayar';
          if (status === 'belum_bayar' && dapatkanLevelKelas(label) <= levelSiswaAktif) {
            sppUnpaidCount++;
          }
        });
      };

      hitungTunggakanMasa('Kelas X', baseTahunX);
      hitungTunggakanMasa('Kelas XI', baseTahunX + 1);
      hitungTunggakanMasa('Kelas XII', baseTahunX + 2);

      const { data: publishedExams } = await supabase.from('master_exams').select('*').eq('is_published', true);
      let examUnpaidCount = 0;
      if (publishedExams && publishedExams.length > 0) {
        const { data: studentPayments } = await supabase.from('exam_payments').select('*').eq('student_id', studentId);
        publishedExams.forEach((exam: any) => {
          const paymentRecord = studentPayments?.find((p: any) => p.exam_id === exam.id);
          const status = paymentRecord ? paymentRecord.status : 'belum_bayar';
          if (status === 'belum_bayar') {
            examUnpaidCount++;
          }
        });
      }

      setHasUnpaidBalance(sppUnpaidCount > 0 || examUnpaidCount > 0);
    } catch (err) {
      console.error('Gagal memproses data verifikasi tagihan:', err);
    }
  };

  if (!student) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/60">
        <Loader2 className="w-6 h-6 text-slate-700 animate-spin" />
      </div>
    );
  }

  const studentName = student?.name || 'Siswa SMA Cendekia Nusantara';
  const studentNisn = student?.nisn || '-';
  const studentClass = student?.class || '-';
  const isAlumni = studentClass === 'ALUMNI';
  const studentAngkatan = student?.angkatan || '2026/2027';
  const isIjazahUnlocked = student?.is_ijazah_unlocked === true;
  const isProfileIncomplete = !student?.email || !student?.phone;

  return (
    <div className="space-y-4 antialiased select-none text-slate-800 font-normal">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />
      
      <div className="space-y-3 w-full font-normal">
        {isProfileIncomplete && (
          <div className="bg-amber-50/70 border border-amber-200/60 p-4 rounded-2xl text-slate-700 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs text-left animate-in fade-in duration-200 font-normal">
            <div className="flex items-start gap-3 font-normal">
              <AlertCircle size={16} className="shrink-0 text-amber-500 mt-0.5" />
              <div className="space-y-0.5 font-normal">
                <p className="font-normal text-amber-900 m-0">Kelengkapan Kontak Akun Pelajar</p>
                <p className="leading-relaxed text-slate-500 font-normal m-0">
                  Akun Anda terdeteksi belum melengkapi alamat Gmail aktif atau nomor WhatsApp terverifikasi.
                </p>
              </div>
            </div>
            <Link href="/dashboard/student/profil" className="inline-flex items-center justify-center gap-1.5 h-8 bg-amber-600 hover:bg-amber-700 text-white font-normal text-[11px] px-3.5 rounded-lg shrink-0 shadow-3xs transition-colors border-none text-decoration-none">
              <span>Lengkapi Sekarang</span> <ArrowRight size={11} />
            </Link>
          </div>
        )}

        {!isAlumni && hasUnpaidBalance && (
          <div className="bg-rose-50/70 border border-rose-200/50 p-4 rounded-2xl text-slate-700 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-3xs text-left animate-in fade-in duration-200 font-normal">
            <div className="flex items-start gap-3 font-normal">
              <Wallet size={16} className="shrink-0 text-rose-500 mt-0.5" />
              <div className="space-y-0.5 font-normal">
                <p className="font-normal text-rose-900 m-0">Penangguhan Administrasi Keuangan</p>
                <p className="leading-relaxed text-slate-500 font-normal m-0">
                  Sistem mendeteksi adanya tagihan bulanan SPP or iuran ujian yang belum diselesaikan.
                </p>
              </div>
            </div>
            <Link href="/dashboard/student/pembayaran" className="inline-flex items-center justify-center gap-1.5 h-8 bg-rose-600 hover:bg-rose-700 text-white font-normal text-[11px] px-3.5 rounded-lg shrink-0 shadow-3xs transition-colors border-none text-decoration-none">
              <span>Selesaikan Iuran</span> <ArrowRight size={11} />
            </Link>
          </div>
        )}
      </div>

      {/* BANNER WELCOME */}
      <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 md:p-8 text-white shadow-3xs relative overflow-hidden border border-white/5 text-left mt-2 font-normal">
        <div className="absolute inset-0 opacity-[0.02] pointer-events-none bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
        <div className="absolute right-0 bottom-0 opacity-5 translate-x-10 translate-y-10 pointer-events-none text-indigo-400"><GraduationCap size={220} /></div>
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:items-start gap-5 font-normal">
          <Link href="/dashboard/student/profil" title="Klik untuk ganti pasfoto siswa" className="w-20 h-24 rounded-xl overflow-hidden border-2 border-indigo-400/40 bg-slate-800 shrink-0 shadow-lg flex items-center justify-center group relative">
            {(student?.photo_url || student?.foto_url) ? (
              <img
                src={student.photo_url || student.foto_url}
                alt={studentName}
                className="w-full h-full object-cover object-top group-hover:scale-105 transition-transform"
              />
            ) : (
              <User size={32} className="text-indigo-300" />
            )}
          </Link>
          <div className="space-y-2 text-center sm:text-left font-normal">
          <span className="bg-white/10 backdrop-blur-md text-indigo-200 border border-white/10 px-3 py-1 rounded-full text-[10px] font-normal tracking-wide">
            {isAlumni ? 'Portal Resmi Ikatan Alumni' : 'Portal Akademik Utama'}
          </span>
          <h1 className="text-xl md:text-2xl tracking-tight leading-tight m-0 pt-1 font-normal">
            {isAlumni ? (
              <>Selamat Datang Alumni, <span className="text-emerald-400 font-normal">{studentName}</span>!</>
            ) : (
              <>Selamat Datang Kembali, <span className="text-indigo-300 font-normal">{studentName}</span>!</>
            )}
          </h1>
          <p className="text-xs text-slate-300 max-w-xl font-normal leading-relaxed m-0">
            {isAlumni 
              ? 'Terima kasih telah menyelesaikan masa studi kehormatan Anda di SMA Cendekia Nusantara.'
              : 'Tetap konsisten belajar untuk meraih masa depan terbaik. Silakan periksa rekam kehadiran harian melalui panel kontrol.'}
          </p>
          </div>
        </div>
      </div>

      {/* AREA UTAMA */}
      {isAlumni ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-left font-normal">
          <div className="md:col-span-2 bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-4 font-normal">
            <h3 className="text-xs text-slate-400 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 m-0 font-normal">
              <FileText size={14} className="text-slate-500" /> Lembar Verifikasi Kelulusan & Pasfoto
            </h3>
            <div className="flex flex-col sm:flex-row gap-5 bg-slate-50/60 p-4 rounded-xl border border-slate-200/40 font-normal">
              <div className="w-20 h-28 bg-white border border-slate-200 rounded-lg flex items-center justify-center overflow-hidden shadow-3xs shrink-0 mx-auto sm:mx-0 font-normal">
                {student?.foto_ijazah_url ? (
                  <img src={student.foto_ijazah_url} alt="Pasfoto Alumni" className="w-full h-full object-cover" />
                ) : (
                  <div className="text-center text-slate-300 p-2 font-normal">
                    <ImageIcon size={16} className="mx-auto mb-1 text-slate-300" />
                    <p className="text-[9px] font-normal m-0">Belum Ada berkas</p>
                  </div>
                )}
              </div>
              <div className="space-y-2 flex-1 text-center sm:text-left flex flex-col justify-between font-normal">
                <div className="font-normal">
                  <h4 className="text-xs text-slate-800 m-0 font-normal">{studentName}</h4>
                  <p className="text-[11px] font-mono text-slate-400 m-0 mt-0.5">NISN Induk: {studentNisn}</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left font-normal">
            <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs flex items-center gap-3.5 font-normal">
              <div className="w-9 h-9 bg-slate-50 text-slate-700 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/40"><User size={15} /></div>
              <div className="min-w-0 space-y-0.5 font-normal">
                <p className="text-[10px] text-slate-400 font-normal uppercase tracking-wide m-0">Nomor Induk Nasional</p>
                <p className="font-mono text-xs font-normal text-slate-900 truncate m-0">NISN: {studentNisn}</p>
              </div>
            </div>
            
            <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs flex items-center gap-3.5 font-normal">
              <div className="w-9 h-9 bg-slate-50 text-slate-700 rounded-lg flex items-center justify-center shrink-0 border border-slate-200/40"><ShieldCheck size={15} /></div>
              <div className="min-w-0 space-y-0.5 font-normal">
                <p className="text-[10px] text-slate-400 font-normal uppercase tracking-wide m-0">Rombongan Belajar</p>
                <p className="text-xs font-normal text-slate-900 m-0">Tingkat Kelas {studentClass}</p>
              </div>
            </div>

            <div className="bg-white border border-slate-200/60 p-4 rounded-xl shadow-3xs flex items-center gap-3.5 font-normal">
              <div className={`w-9 h-9 rounded-lg flex items-center justify-center shrink-0 border ${loadingAttendance ? 'bg-slate-50 border-slate-200/40' : attendanceStatus === 'Sudah Presensi' ? 'bg-emerald-50 text-emerald-600 border-emerald-200/40' : 'bg-amber-50 text-amber-500 border-amber-200/40'}`}>
                <ClipboardCheck size={15} />
              </div>
              <div className="min-w-0 space-y-0.5 font-normal">
                <p className="text-[10px] text-slate-400 font-normal uppercase tracking-wide m-0">Kehadiran Hari Ini</p>
                {loadingAttendance ? (
                  <div className="flex items-center gap-1"><Loader2 size={11} className="animate-spin text-slate-400" /><span className="text-[11px] text-slate-400 font-normal">Sinkronisasi...</span></div>
                ) : (
                  <p className={`text-xs font-normal m-0 ${attendanceStatus === 'Sudah Presensi' ? 'text-emerald-600' : 'text-amber-500'}`}>{attendanceStatus}</p>
                )}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left font-normal">
            {/* CONTAINER 1: PENGUMUMAN LIVE */}
            <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-3.5 font-normal">
              <h3 className="text-xs text-slate-400 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 m-0 font-normal">
                <Bell size={13} className="text-slate-500" /> Informasi & Pengumuman Resmi
              </h3>
              
              {latestAnnouncement ? (
                <div className="bg-slate-50/50 border border-slate-200/40 p-4 rounded-xl space-y-1.5 animate-in fade-in duration-150 font-normal">
                  <div className="flex items-center justify-between font-normal">
                    <span className="text-[9px] font-normal text-indigo-700 bg-indigo-50 border border-indigo-200/40 px-2 py-0.5 rounded uppercase">
                      {latestAnnouncement.target === 'all' ? 'Umum' : 'Siswa'}
                    </span>
                    <span className="text-[9px] text-slate-400 font-mono">
                      📅 {latestAnnouncement.date}
                    </span>
                  </div>
                  <h4 className="font-normal text-xs text-slate-900 m-0 pt-0.5 uppercase tracking-tight">{latestAnnouncement.title}</h4>
                  <p className="text-[11px] text-slate-500 leading-relaxed font-normal whitespace-pre-wrap text-justify m-0">{latestAnnouncement.content}</p>
                </div>
              ) : (
                <div className="text-center py-12 text-slate-400 text-xs italic font-normal bg-slate-50/40 border border-dashed border-slate-200 rounded-xl">
                  Belum ada informasi atau maklumat resmi terbaru dari pihak sekolah.
                </div>
              )}
            </div>

            {/* CONTAINER 2: AGENDA TUGAS */}
            <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-3.5 font-normal">
              <h3 className="text-xs text-slate-400 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 m-0 font-normal">
                <BookOpen size={13} className="text-slate-500" /> Agenda Tugas & Ujian Pekan Ini
              </h3>
              <div className="text-center py-12 text-slate-400 text-xs italic font-normal bg-slate-50/40 border border-dashed border-slate-200 rounded-xl">
                Tidak ada agenda penugasan mandiri atau ujian pekan ini.
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}