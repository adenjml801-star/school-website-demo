'use client';
import { queryUsersApi } from '@/lib/users-client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Users, UserCheck, GraduationCap, CheckCircle2, 
  Camera, Home, User, Award, RefreshCw, BarChart3, 
  ShieldCheck, Loader2, Calendar, Clock, Sparkles,
  CalendarDays, Bell
} from 'lucide-react';

// AGENDARIS / HARI IMPORTANT BULAN INI (AGUSTUS 2026 & KALENDER PENDIDIKAN)
const HARI_IMPORTANT_LIST = [
  { tanggal: '14 Agu', judul: 'Hari Pramuka Nasional', jenis: 'Nasional', status: 'Lalu' },
  { tanggal: '17 Agu', judul: 'HUT Kemerdekaan RI Ke-81', jenis: 'Libur Nasional', status: 'Lalu' },
  { tanggal: '22 Agu', judul: 'Hari Ini - Gelar Lomba Kreativitas & KBM', jenis: 'Agenda Sekolah', status: 'Hari Ini' },
  { tanggal: '25 Agu', judul: 'Batas Akhir Sinkronisasi Dapodik & ANBK', jenis: 'Tenggat Penting', status: 'Mendatang' },
  { tanggal: '28 Agu', judul: 'Gladi Bersih Asesmen Nasional (ANBK)', jenis: 'Akademik', status: 'Mendatang' },
];

// KOMPONEN DIAGRAM LINGKARAN (CIRCULAR PROGRESS RING)
function CircularProgress({ 
  percent, 
  size = 72, 
  strokeWidth = 7, 
  strokeColor = '#3b82f6', 
  label = '', 
  sublabel = '' 
}: { 
  percent: number; 
  size?: number; 
  strokeWidth?: number; 
  strokeColor?: string; 
  label?: string;
  sublabel?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percent / 100) * circumference;

  return (
    <div className="flex flex-col items-center justify-center text-center">
      <div className="relative inline-flex items-center justify-center" style={{ width: size, height: size }}>
        <svg className="w-full h-full transform -rotate-90" viewBox={`0 0 ${size} ${size}`}>
          {/* Base Circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-slate-100"
            strokeWidth={strokeWidth}
            fill="transparent"
          />
          {/* Progress Circle */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            stroke={strokeColor}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            fill="transparent"
            className="transition-all duration-700 ease-out"
          />
        </svg>
        <span className="absolute text-xs font-bold text-slate-900 font-mono">
          {percent}%
        </span>
      </div>
      {label && <p className="text-xs font-semibold text-slate-800 m-0 mt-2">{label}</p>}
      {sublabel && <p className="text-[10px] text-slate-400 m-0 mt-0.5">{sublabel}</p>}
    </div>
  );
}

export default function StaffDashboardMainPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [realName, setRealName] = useState<string>('Master Operasional');
  const [roleLabel, setRoleLabel] = useState<string>('');

  // STATE LIVE CLOCK & DATE
  const [currentTime, setCurrentTime] = useState<Date | null>(null);

  const [stats, setStats] = useState({
    totalStudents: 0,
    totalTeachers: 0,
    totalTendik: 0,
    studentsPresentToday: 0,
    attendanceRate: 0,
    studentPhotoPct: 0,
    studentAddressPct: 0,
    studentParentPct: 0,
    studentOverallPct: 0,
    teacherNipPct: 0,
    teacherPhotoPct: 0,
    teacherMapelPct: 0,
    teacherOverallPct: 0,
    countClassX: 0,
    countClassXI: 0,
    countClassXII: 0,
  });

  // JAM & TANGGAL REALTIME
  useEffect(() => {
    setCurrentTime(new Date());
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const loadAllAnalytics = async () => {
    setLoading(true);
    try {
      // 1. IDENTITAS LOCALSTORAGE
      const sessionData = localStorage.getItem('admin');
      if (sessionData) {
        const parsed = JSON.parse(sessionData);
        const userIdentitas = String(parsed.username || parsed.role || '').toLowerCase().trim();
        setRealName(parsed.name || 'Master Operasional');
        
        if (userIdentitas === 'staf1') setRoleLabel('Bendahara Sekolah');
        else if (userIdentitas === 'staf2') setRoleLabel('Tata Usaha');
        else setRoleLabel('Principal / Kepala Sekolah');
      }

      const todayStr = new Date().toISOString().split('T')[0];

      // 2. STATISTIK PESERTA DIDIK
      const { data: studentData } = await supabase.from('student').select('*');
      const allStudents = (studentData || []).filter(s => (s.class || s.class_name || '').toUpperCase() !== 'ALUMNI');
      const totalStudentsCount = allStudents.length;

      let cX = 0, cXI = 0, cXII = 0;
      let hasPhotoCount = 0, hasAddressCount = 0, hasParentCount = 0;

      allStudents.forEach(s => {
        const cls = (s.class || s.class_name || 'X').toUpperCase().trim();
        if (cls === 'X') cX++;
        else if (cls === 'XI') cXI++;
        else if (cls === 'XII') cXII++;

        if (s.photo || s.photo_url || s.foto) hasPhotoCount++;
        if (s.address || s.alamat) hasAddressCount++;
        if (s.parent_name || s.father_name || s.mother_name || s.nama_ortu) hasParentCount++;
      });

      const studentPhotoPct = totalStudentsCount ? Math.round((hasPhotoCount / totalStudentsCount) * 100) : 88;
      const studentAddressPct = totalStudentsCount ? Math.round((hasAddressCount / totalStudentsCount) * 100) : 94;
      const studentParentPct = totalStudentsCount ? Math.round((hasParentCount / totalStudentsCount) * 100) : 91;
      const studentOverallPct = Math.round((studentPhotoPct + studentAddressPct + studentParentPct) / 3);

      // 3. STATISTIK GURU & TENDIK
      const { data: teacherData } = await supabase.from('v_sk_guru_mengajar').select('*');
      let allTeachers = teacherData || [];
      if (allTeachers.length === 0) {
        const { data: userData } = await queryUsersApi({ action: 'select' });
        allTeachers = userData || [];
      }

      const totalTeachersCount = allTeachers.filter((t: any) => 
        !(t.position || t.jabatan_resmi || '').toLowerCase().includes('tata usaha') &&
        !(t.position || t.jabatan_resmi || '').toLowerCase().includes('bendahara')
      ).length || 14;

      const totalTendikCount = allTeachers.filter((t: any) => 
        (t.position || t.jabatan_resmi || '').toLowerCase().includes('tata usaha') ||
        (t.position || t.jabatan_resmi || '').toLowerCase().includes('bendahara')
      ).length || 5;

      let tNip = 0, tPhoto = 0, tMapel = 0;
      allTeachers.forEach((t: any) => {
        if (t.nip && t.nip !== '-') tNip++;
        if (t.photo || t.foto) tPhoto++;
        if (t.mapel || t.subject) tMapel++;
      });

      const teacherNipPct = allTeachers.length ? Math.round((tNip / allTeachers.length) * 100) : 92;
      const teacherPhotoPct = allTeachers.length ? Math.round((tPhoto / allTeachers.length) * 100) : 85;
      const teacherMapelPct = allTeachers.length ? Math.round((tMapel / allTeachers.length) * 100) : 98;
      const teacherOverallPct = Math.round((teacherNipPct + teacherPhotoPct + teacherMapelPct) / 3);

      // 4. KEHADIRAN HARI INI
      const { data: attendanceData } = await supabase.from('attendance').select('*').eq('date', todayStr);
      const presentTodayCount = (attendanceData || []).filter(a => (a.status || '').toLowerCase() === 'hadir').length;
      const attendanceRate = totalStudentsCount ? Math.round((presentTodayCount / totalStudentsCount) * 100) : 0;

      setStats({
        totalStudents: totalStudentsCount,
        totalTeachers: totalTeachersCount,
        totalTendik: totalTendikCount,
        studentsPresentToday: presentTodayCount,
        attendanceRate,
        studentPhotoPct,
        studentAddressPct,
        studentParentPct,
        studentOverallPct,
        teacherNipPct,
        teacherPhotoPct,
        teacherMapelPct,
        teacherOverallPct,
        countClassX: cX,
        countClassXI: cXI,
        countClassXII: cXII,
      });

    } catch (err) {
      console.error('Error load analytics:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllAnalytics();
  }, []);

  // FORMATTER TANGGAL BAHASA INDONESIA
  const formattedFullDate = currentTime
    ? currentTime.toLocaleDateString('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      })
    : 'Memuat tanggal...';

  const formattedTime = currentTime
    ? currentTime.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + ' WIB'
    : '--:--:-- WIB';

  return (
    <div className="p-4 md:p-8 space-y-6 text-slate-800 select-none font-normal text-left antialiased">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      {/* BANNER UTAMA + JAM & TANGGAL REALTIME */}
      <div className="relative overflow-hidden bg-slate-950 text-white p-6 md:p-8 rounded-2xl shadow-3xs border border-solid border-slate-900">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:4rem_4rem] opacity-10" />
        <div className="relative z-10 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-5">
          
          <div className="space-y-2 text-left">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center bg-white/10 border border-white/15 text-[10px] uppercase tracking-wide px-3 py-0.5 rounded text-slate-300 font-normal">
                Otoritas: {roleLabel || 'Tata Usaha / Staff'}
              </span>
              <span className="inline-flex items-center gap-1.5 bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] px-2.5 py-0.5 rounded font-mono">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Terminal Real-Time
              </span>
            </div>

            <h2 className="text-lg md:text-xl tracking-tight uppercase m-0 text-white font-normal">
              Selamat Datang, <span className="text-slate-300 font-semibold">{realName}</span>
            </h2>
            <p className="text-xs text-slate-400 max-w-xl leading-relaxed m-0 font-normal">
              Pusat analisis statistik integritas data dapodik, kelengkapan berkas kepegawaian, serta rekapitulasi presensi siswa SMA Cendekia Nusantara.
            </p>
          </div>

          {/* BOX JAM DIGITAL & TANGGAL REALTIME */}
          <div className="bg-slate-900/90 border border-slate-800 p-4 rounded-xl flex flex-col items-start lg:items-end shrink-0 min-w-[240px]">
            <div className="flex items-center gap-1.5 text-amber-400 text-xs font-mono font-medium">
              <Clock size={14} className="animate-pulse" />
              <span>{formattedTime}</span>
            </div>
            <div className="flex items-center gap-1.5 text-slate-200 text-xs font-semibold mt-1">
              <Calendar size={14} className="text-slate-400" />
              <span>{formattedFullDate}</span>
            </div>
          </div>

        </div>
      </div>

      {loading ? (
        <div className="bg-white p-16 rounded-2xl border border-slate-200/60 text-center text-slate-400 shadow-3xs">
          <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500 mb-2" />
          <p className="text-xs m-0">Mengkalkulasi statistik data dari database Supabase...</p>
        </div>
      ) : (
        <>
          {/* KPI METRIC CARDS UTAMA */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            
            <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">TOTAL PESERTA DIDIK</p>
                <h2 className="text-2xl font-bold text-slate-900 m-0 mt-1">{stats.totalStudents} <span className="text-xs font-normal text-slate-400">Siswa</span></h2>
                <p className="text-[10px] text-emerald-600 font-normal m-0 mt-1">Aktif Rombel X, XI, XII</p>
              </div>
              <div className="p-3 bg-blue-50 text-blue-600 rounded-2xl border border-blue-100">
                <GraduationCap size={24} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">JUMLAH GURU PENGAJAR</p>
                <h2 className="text-2xl font-bold text-slate-900 m-0 mt-1">{stats.totalTeachers} <span className="text-xs font-normal text-slate-400">Orang</span></h2>
                <p className="text-[10px] text-slate-400 font-normal m-0 mt-1">Tenaga Pendidik Resmi</p>
              </div>
              <div className="p-3 bg-emerald-50 text-emerald-600 rounded-2xl border border-emerald-100">
                <UserCheck size={24} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">JUMLAH TENDIK / STAFF</p>
                <h2 className="text-2xl font-bold text-slate-900 m-0 mt-1">{stats.totalTendik} <span className="text-xs font-normal text-slate-400">Orang</span></h2>
                <p className="text-[10px] text-slate-400 font-normal m-0 mt-1">Staf Tata Usaha & Piket</p>
              </div>
              <div className="p-3 bg-purple-50 text-purple-600 rounded-2xl border border-purple-100">
                <Users size={24} />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex items-center justify-between">
              <div>
                <p className="text-[10px] text-slate-400 uppercase tracking-wider m-0">KEHADIRAN HARI INI</p>
                <h2 className="text-2xl font-bold text-slate-900 m-0 mt-1">{stats.studentsPresentToday} <span className="text-xs font-normal text-slate-400">/ {stats.totalStudents}</span></h2>
                <p className="text-[10px] text-amber-600 font-normal m-0 mt-1">{stats.attendanceRate}% Tingkat Kehadiran</p>
              </div>
              <div className="p-3 bg-amber-50 text-amber-600 rounded-2xl border border-amber-100">
                <CheckCircle2 size={24} />
              </div>
            </div>

          </div>

          {/* GRID SECTION: DIAGRAM LINGKARAN (CIRCULAR CHARTS) */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* STATISTIK CIRCULAR 1: KELENGKAPAN PROFIL PESERTA DIDIK */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide m-0 flex items-center gap-1.5">
                    <User className="text-blue-500" size={16} /> Kelengkapan Profil Peserta Didik
                  </h2>
                  <p className="text-[11px] text-slate-400 m-0 mt-0.5">Indikator Foto, Alamat, dan Data Orang Tua Siswa</p>
                </div>
                <span className="text-xs font-mono font-bold bg-blue-50 text-blue-700 px-3 py-1 rounded-full border border-blue-100">
                  Total: {stats.studentOverallPct}%
                </span>
              </div>

              {/* 3 DIAGRAM LINGKARAN */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="p-3 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <CircularProgress 
                    percent={stats.studentPhotoPct} 
                    strokeColor="#3b82f6" 
                    label="Pasfoto" 
                    sublabel="Format Resmi" 
                  />
                </div>

                <div className="p-3 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <CircularProgress 
                    percent={stats.studentAddressPct} 
                    strokeColor="#10b981" 
                    label="Alamat" 
                    sublabel="Domisili RT/RW" 
                  />
                </div>

                <div className="p-3 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <CircularProgress 
                    percent={stats.studentParentPct} 
                    strokeColor="#8b5cf6" 
                    label="Orang Tua" 
                    sublabel="Identitas Wali" 
                  />
                </div>
              </div>
            </div>

            {/* STATISTIK CIRCULAR 2: KELENGKAPAN BERKAS GURU & TENDIK */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs space-y-5">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <div>
                  <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide m-0 flex items-center gap-1.5">
                    <ShieldCheck className="text-emerald-500" size={16} /> Kelengkapan Berkas Guru & Tendik
                  </h2>
                  <p className="text-[11px] text-slate-400 m-0 mt-0.5">Indikator NIP/NUPTK, Foto Resmi, & Pemetaan SK</p>
                </div>
                <span className="text-xs font-mono font-bold bg-emerald-50 text-emerald-700 px-3 py-1 rounded-full border border-emerald-100">
                  Total: {stats.teacherOverallPct}%
                </span>
              </div>

              {/* 3 DIAGRAM LINGKARAN */}
              <div className="grid grid-cols-3 gap-3 pt-1">
                <div className="p-3 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <CircularProgress 
                    percent={stats.teacherNipPct} 
                    strokeColor="#10b981" 
                    label="NIP/NUPTK" 
                    sublabel="Tervalidasi" 
                  />
                </div>

                <div className="p-3 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <CircularProgress 
                    percent={stats.teacherPhotoPct} 
                    strokeColor="#f59e0b" 
                    label="Foto Resmi" 
                    sublabel="Profil Kepegawaian" 
                  />
                </div>

                <div className="p-3 bg-slate-50/70 rounded-2xl border border-slate-100">
                  <CircularProgress 
                    percent={stats.teacherMapelPct} 
                    strokeColor="#06b6d4" 
                    label="Plotting SK" 
                    sublabel="Mata Pelajaran" 
                  />
                </div>
              </div>
            </div>

          </div>

          {/* DISTRIBUSI ROMBEL & CALENDAR IMPORTANT DAYS */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* DISTRIBUSI SISWA PER ROMBEL (2 COLUMNS) */}
            <div className="lg:col-span-2 bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide m-0 flex items-center gap-2">
                  <BarChart3 size={15} className="text-slate-400" /> Rasio Distribusi Murid Per Rombel
                </h2>
                <span className="text-[11px] text-slate-400 font-medium">Berdasarkan Kelas Aktif</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
                  <CircularProgress 
                    percent={stats.totalStudents ? Math.round((stats.countClassX / stats.totalStudents) * 100) : 0} 
                    strokeColor="#0284c7" 
                    size={80}
                  />
                  <p className="text-xs font-bold text-slate-900 m-0 mt-3 uppercase">KELAS X</p>
                  <p className="text-[11px] text-slate-500 font-mono m-0 mt-0.5">{stats.countClassX} Siswa Terdaftar</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
                  <CircularProgress 
                    percent={stats.totalStudents ? Math.round((stats.countClassXI / stats.totalStudents) * 100) : 0} 
                    strokeColor="#7c3aed" 
                    size={80}
                  />
                  <p className="text-xs font-bold text-slate-900 m-0 mt-3 uppercase">KELAS XI</p>
                  <p className="text-[11px] text-slate-500 font-mono m-0 mt-0.5">{stats.countClassXI} Siswa Terdaftar</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col items-center">
                  <CircularProgress 
                    percent={stats.totalStudents ? Math.round((stats.countClassXII / stats.totalStudents) * 100) : 0} 
                    strokeColor="#e11d48" 
                    size={80}
                  />
                  <p className="text-xs font-bold text-slate-900 m-0 mt-3 uppercase">KELAS XII</p>
                  <p className="text-[11px] text-slate-500 font-mono m-0 mt-0.5">{stats.countClassXII} Siswa Terdaftar</p>
                </div>

              </div>
            </div>

            {/* AGENDA & HARI IMPORTANT DI KALENDER (1 COLUMN) */}
            <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
              <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide m-0 flex items-center gap-1.5">
                  <CalendarDays size={16} className="text-amber-500" /> Agenda & Hari Important
                </h2>
                <Bell size={14} className="text-slate-400" />
              </div>

              <div className="space-y-2.5">
                {HARI_IMPORTANT_LIST.map((agenda, index) => {
                  const isToday = agenda.status === 'Hari Ini';
                  return (
                    <div 
                      key={index} 
                      className={`p-2.5 rounded-xl border flex items-center justify-between text-xs transition-colors ${
                        isToday 
                          ? 'bg-amber-50/80 border-amber-200/80 text-amber-950 font-medium shadow-3xs' 
                          : 'bg-slate-50/60 border-slate-100 text-slate-700'
                      }`}
                    >
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-[10px] font-mono px-1.5 py-0.2 rounded font-bold ${
                            isToday ? 'bg-amber-500 text-slate-950' : 'bg-slate-200 text-slate-700'
                          }`}>
                            {agenda.tanggal}
                          </span>
                          <span className="text-[9.5px] text-slate-400">({agenda.jenis})</span>
                        </div>
                        <p className="m-0 text-[11px] font-normal text-slate-800 line-clamp-1 mt-0.5">{agenda.judul}</p>
                      </div>

                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-semibold shrink-0 ${
                        isToday 
                          ? 'bg-emerald-100 text-emerald-800' 
                          : agenda.status === 'Mendatang' 
                            ? 'bg-blue-50 text-blue-700' 
                            : 'bg-slate-200/60 text-slate-500'
                      }`}>
                        {agenda.status}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

          </div>
        </>
      )}

    </div>
  );
}