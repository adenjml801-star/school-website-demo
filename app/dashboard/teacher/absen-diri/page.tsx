'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Loader2, Clock, CheckCircle2, LogOut, 
  ShieldCheck, Calendar, Send, AlertTriangle, MapPin, Navigation,
  Link2, AlignLeft, Upload
} from 'lucide-react';

// ================= KONFIGURASI RADIUS GEOFENCING SEKOLAH RESMI =================
const SCHOOL_LAT = -6.565640;   
const SCHOOL_LON = 106.711831;  
const MAX_RADIUS_METERS = 100;  // Jangkauan diperlebar ke 100 meter demi kelancaran GPS perangkat

// Fungsi kalkulasi jarak antara dua koordinat bumi (Haversine Formula)
function hitungJarakMeter(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371000; 
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; 
}

export default function TeacherSelfAttendance() {
  const [teacher, setTeacher] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState('');
  const [currentDate, setCurrentDate] = useState('');
  const [submitting, setSubmitting] = useState(false);
  
  const [attendanceMode, setAttendanceMode] = useState<'hadir' | 'berhalangan'>('hadir');
  const [attendanceStatus, setAttendanceStatus] = useState<{in: string | null, out: string | null, dbStatus: string, lat: number | null, lon: number | null}>({ 
    in: null, 
    out: null, 
    dbStatus: 'Hadir',
    lat: null,
    lon: null
  });
  const [todayClasses, setTodayClasses] = useState<any[]>([]);

  const [reason, setReason] = useState('Izin');
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskDeadline, setTaskDeadline] = useState('');
  
  const [taskType, setTaskType] = useState<'instructions' | 'google-form' | 'file'>('instructions');
  const [taskLink, setTaskLink] = useState('');
  const [attachedFileName, setAttachedFileName] = useState('');

  useEffect(() => {
    const timer = setInterval(() => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit', second: '2-digit' }) + ' WIB');
    }, 1000);

    const now = new Date();
    setCurrentDate(now.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    async function initAttendancePage() {
      setLoading(true);
      const savedTeacher = localStorage.getItem('teacher') || localStorage.getItem('user');
      const teacherData = savedTeacher ? JSON.parse(savedTeacher) : null;
      
      if (!teacherData) {
        setLoading(false);
        return;
      }
      setTeacher(teacherData);

      const todayObj = new Date();
      const todayStr = todayObj.toISOString().split('T')[0];
      const daysMapDb = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
      const todayDbName = daysMapDb[todayObj.getDay()];

      const { data: attData, error: attError } = await supabase
        .from('staff_attendance')
        .select('*')
        .eq('teacher_id', teacherData.id)
        .eq('date', todayStr)
        .maybeSingle();

      if (!attError && attData) {
        setAttendanceStatus({
          in: attData.clock_in?.slice(0, 5) || null,
          out: attData.clock_out?.slice(0, 5) || null,
          dbStatus: attData.status || 'Hadir',
          lat: attData.latitude || null,
          lon: attData.longitude || null
        });
        if (attData.status !== 'Hadir' && attData.status !== 'Terlambat') {
          setAttendanceMode('berhalangan');
        }
      }

      const { data: schedData } = await supabase
        .from('teacher_schedules')
        .select('*')
        .eq('teacher_id', teacherData.id)
        .eq('day', todayDbName)
        .order('start_time', { ascending: true });

      if (schedData) {
        setTodayClasses(schedData);
      }

      setLoading(false);
    }
    initAttendancePage();
  }, []);

  const handleClockIn = async () => {
    if (!teacher) return;
    if (!navigator.geolocation) {
      alert("Browser atau perangkat keras Anda tidak mendukung fitur pelacakan GPS.");
      return;
    }

    setSubmitting(true);

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        const lat = position.coords.latitude;
        const lon = position.coords.longitude;

        const jarakSaatIni = hitungJarakMeter(lat, lon, SCHOOL_LAT, SCHOOL_LON);

        if (jarakSaatIni > MAX_RADIUS_METERS) {
          alert(`Absen Ditolak! Posisi Anda terdeteksi sekitar ${Math.round(jarakSaatIni)} meter di luar area batas aman lingkungan sekolah SMA Cendekia Nusantara.`);
          setSubmitting(false);
          return;
        }

        const now = new Date();
        const timeStr = now.toTimeString().split(' ')[0];
        const todayStr = now.toISOString().split('T')[0];

        // ⏱️ VALIDASI INDIKATOR KETERLAMBATAN JAM OPERASIONAL (07:30 WIB)
        const jamSekarang = now.getHours();
        const menitSekarang = now.getMinutes();
        let statusFinal = 'Hadir';

        if (jamSekarang > 7 || (jamSekarang === 7 && menitSekarang > 30)) {
          statusFinal = 'Terlambat';
        }

        const { error } = await supabase
          .from('staff_attendance')
          .insert([{
            teacher_id: teacher.id,
            teacher_name: teacher.name,
            date: todayStr,
            clock_in: timeStr,
            status: statusFinal,
            latitude: lat,
            longitude: lon,
            notes: statusFinal === 'Terlambat' ? 'WEB_HP_MANDIRI_GPS_TERLAMBAT' : 'WEB_HP_MANDIRI_GPS_TEPAT_WAKTU'
          }]);

        if (!error) {
          setAttendanceStatus(prev => ({ 
            ...prev, 
            in: timeStr.slice(0, 5), 
            dbStatus: statusFinal,
            lat: lat,
            lon: lon
          }));
          
          if (statusFinal === 'Terlambat') {
            alert(`Absen berhasil direkam. Status tercatat: TERLAMBAT (Lewat batas jam masuk 07:30 WIB).`);
          } else {
            alert(`Absen masuk berhasil direkam! Posisi Anda tervalidasi berada di dalam lingkungan sekolah.`);
          }
        } else {
          alert("Gagal menyimpan data presensi ke server.");
        }
        setSubmitting(false);
      },
      () => {
        setSubmitting(false);
        alert("Absen ditolak. Anda wajib mengaktifkan GPS dan mengizinkan akses lokasi browser.");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleClockOut = async () => {
    if (!teacher || !attendanceStatus.in) return;
    setSubmitting(true);

    const now = new Date();
    const timeStr = now.toTimeString().split(' ')[0];
    const todayStr = now.toISOString().split('T')[0];

    const { error } = await supabase
      .from('staff_attendance')
      .update({ clock_out: timeStr })
      .eq('teacher_id', teacher.id)
      .eq('date', todayStr);

    if (!error) {
      setAttendanceStatus(prev => ({ ...prev, out: timeStr.slice(0, 5) }));
      alert("Absen keluar sukses. Terima kasih atas dedikasi Anda hari ini.");
    } else {
      alert("Gagal memperbarui data absen keluar.");
    }
    setSubmitting(false);
  };

  const handleEmergencySubmission = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!teacher || !taskTitle || !taskDeadline || !taskDesc) {
      alert("Mohon lengkapi judul, deskripsi instruksi, dan tanggal tenggat tugas.");
      return;
    }

    if (taskType === 'google-form' && !taskLink) {
      alert("Tautan Google Form wajib dilampirkan.");
      return;
    }

    if (taskType === 'file' && !attachedFileName) {
      alert("Silakan pilih dokumen berkas yang akan diunggah.");
      return;
    }

    setSubmitting(true);
    const todayStr = new Date().toISOString().split('T')[0];

    let lampiranInfo = 'Hanya Instruksi Teks';
    if (taskType === 'google-form') lampiranInfo = `Tautan Tautan: ${taskLink}`;
    if (taskType === 'file') lampiranInfo = `Dokumen Terlampir: ${attachedFileName}`;

    const infoCatatanLengkap = `Judul Tugas: ${taskTitle}\nInstruksi: ${taskDesc}\nLampiran: ${lampiranInfo}\nBatas Pengumpulan: ${taskDeadline}`;

    try {
      const { data: existingAtt } = await supabase
        .from('staff_attendance')
        .select('id')
        .eq('teacher_id', teacher.id)
        .eq('date', todayStr)
        .maybeSingle();

      if (existingAtt) {
        await supabase
          .from('staff_attendance')
          .update({ status: reason, notes: infoCatatanLengkap, latitude: null, longitude: null })
          .eq('id', existingAtt.id);
      } else {
        await supabase
          .from('staff_attendance')
          .insert([{
            teacher_id: teacher.id,
            teacher_name: teacher.name,
            date: todayStr,
            status: reason,
            notes: infoCatatanLengkap
          }]);
      }

      if (todayClasses.length > 0) {
        const assignmentPromises = todayClasses.map((slot) => {
          return supabase.from('class_assignments').insert([
            {
              teacher_id: teacher.id,
              class_target: slot.class_target,
              subject_name: slot.subject_name,
              date: todayStr,
              title: taskTitle.trim(),
              description: taskDesc.trim(),
              task_type: taskType,
              task_link: taskType === 'google-form' ? taskLink : null,
              file_name: taskType === 'file' ? attachedFileName : null,
              deadline: taskDeadline,
              created_by: teacher.name
            }
          ]);
        });
        await Promise.all(assignmentPromises);
      }

      setAttendanceStatus(prev => ({ ...prev, dbStatus: reason }));
      const targetClassesText = todayClasses.map(c => c.class_target).join(', ') || 'Rombel Kelas';
      alert(`Modul tugas darurat berhasil disiarkan menuju siswa di: ${targetClassesText}`);
      
      setTaskTitle('');
      setTaskDesc('');
      setTaskDeadline('');
      setTaskLink('');
      setAttachedFileName('');
    } catch (err) {
      console.error(err);
      alert("Terjadi kesalahan sistem saat memproses modul tugas.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return (
    <div className="flex h-[80vh] items-center justify-center bg-slate-50/60 font-normal">
      <Loader2 className="animate-spin text-slate-700" size={24} />
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none text-left font-normal">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-4xl mx-auto space-y-5">

        {/* HEADER DOKUMEN MODEREN */}
        <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-3xs flex items-center justify-between gap-4 text-left font-normal">
          <div className="flex items-center gap-4 font-normal">
            <div className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50 shrink-0 font-normal">
              <ShieldCheck size={20} className="stroke-[1.5]" />
            </div>
            <div className="space-y-0.5 font-normal">
              <h1 className="text-lg text-slate-900 m-0 font-normal">Presensi Kehadiran Staf Pengajar</h1>
              <p className="text-slate-400 text-xs font-normal m-0">Pencatatan jam kerja realtime terproteksi geofencing radius aman.</p>
            </div>
          </div>
        </div>

        {/* NAVIGATOR KONTROL STATUS */}
        {(attendanceStatus.dbStatus === 'Hadir' || attendanceStatus.dbStatus === 'Terlambat') && !attendanceStatus.in && (
          <div className="flex gap-2 bg-white p-1.5 rounded-xl border border-slate-200/60 shadow-3xs w-full sm:w-fit text-left font-normal">
            <button 
              type="button"
              onClick={() => setAttendanceMode('hadir')} 
              className={`flex-1 sm:flex-initial px-4 h-9 rounded-lg text-xs font-normal transition-colors border-none cursor-pointer ${
                attendanceMode === 'hadir' ? 'bg-slate-950 text-white shadow-3xs' : 'text-slate-500 bg-transparent'
              }`}
            >
              Saya Hadir Di Sekolah
            </button>
            <button 
              type="button"
              onClick={() => setAttendanceMode('berhalangan')} 
              className={`flex-1 sm:flex-initial px-4 h-9 rounded-lg text-xs font-normal transition-colors border-none cursor-pointer ${
                attendanceMode === 'berhalangan' ? 'bg-slate-950 text-white shadow-3xs' : 'text-slate-500 bg-transparent'
              }`}
            >
              Saya Berhalangan (Kirim Tugas)
            </button>
          </div>
        )}

        {/* KONDISI A: INTERFACE GEOLOCATION */}
        {attendanceMode === 'hadir' ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left animate-in fade-in duration-200 font-normal">
            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-3xs flex flex-col justify-between items-center min-h-[320px] font-normal">
              <div className="w-full border-b border-slate-100 pb-2.5 mb-4 flex justify-between items-center font-normal">
                <span className="text-[11px] text-slate-400 flex items-center gap-1 font-normal">
                  <MapPin size={12} className="text-slate-400" /> Geolocation GPS Validation
                </span>
                <span className={`w-2 h-2 rounded-full ${attendanceStatus.lat ? 'bg-emerald-500' : 'bg-amber-400 animate-pulse'}`} />
              </div>
              
              <div className="w-full flex-1 rounded-xl bg-slate-950 flex flex-col items-center justify-center p-6 border border-slate-900 text-center relative overflow-hidden font-normal">
                <div className={`p-3.5 rounded-full mb-3 border ${attendanceStatus.lat ? 'bg-emerald-950/60 text-emerald-400 border-emerald-500/20' : 'bg-slate-900/80 text-slate-500 border-slate-800'}`}>
                  <MapPin className={`${submitting ? "animate-bounce text-indigo-400" : "text-current"} stroke-[1.5]`} size={24} />
                </div>
                
                {attendanceStatus.lat && attendanceStatus.lon ? (
                  <div className="space-y-1 animate-in zoom-in-98 duration-150 font-normal">
                    <p className="text-xs text-emerald-400 font-normal">Koordinat GPS Terkunci</p>
                    <p className="text-[11px] font-mono text-slate-400 bg-slate-900 px-3 py-1.5 rounded-lg border border-slate-850 mt-2 leading-relaxed font-normal">
                      Lat: {attendanceStatus.lat.toFixed(6)} <br />
                      Lon: {attendanceStatus.lon.toFixed(6)}
                    </p>
                  </div>
                ) : submitting ? (
                  <div className="space-y-1 font-normal">
                    <Loader2 className="animate-spin text-indigo-400 mx-auto mb-2" size={20} />
                    <p className="text-[11px] font-mono text-indigo-300 font-normal animate-pulse">Menghitung jarak jangkauan radar...</p>
                  </div>
                ) : (
                  <div className="space-y-1 max-w-xs font-normal">
                    <p className="text-xs text-slate-400 font-normal">Radar Radius Aktif</p>
                    <p className="text-[11px] text-slate-500 leading-relaxed font-normal">Sistem memvalidasi posisi dengan koordinat resmi sekolah (Maks {MAX_RADIUS_METERS}m).</p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-3xs flex flex-col justify-between space-y-5 font-normal">
              <div className="text-center py-4 bg-slate-50 border border-slate-200/40 rounded-xl space-y-0.5 font-normal">
                <p className="text-xs text-slate-400 flex items-center justify-center gap-1 font-normal"><Calendar size={12} /> {currentDate}</p>
                <h2 className="text-2xl font-mono text-slate-900 m-0 font-normal">{currentTime || '00:00:00 WIB'}</h2>
                
                {/* DISPLAY KONDISI BADGE STATUS KETENTUAN MASUK */}
                {attendanceStatus.in && (
                  <div className="pt-2">
                    <span className={`px-3 py-0.5 text-[10px] font-medium rounded-md uppercase tracking-wider ${
                      attendanceStatus.dbStatus === 'Terlambat' 
                        ? 'bg-rose-50 text-rose-700 border border-rose-200' 
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}>
                      {attendanceStatus.dbStatus}
                    </span>
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4 font-normal">
                <div className="p-3 bg-slate-50/50 border border-slate-200/40 rounded-xl space-y-0.5 font-normal">
                  <p className="text-[10px] text-slate-400 m-0 font-normal">Jam Masuk</p>
                  <p className="text-xs text-slate-800 font-mono m-0 font-normal">{attendanceStatus.in ? `${attendanceStatus.in} WIB` : 'Belum Rekam'}</p>
                </div>
                <div className="p-3 bg-slate-50/50 border border-slate-200/40 rounded-xl space-y-0.5 font-normal">
                  <p className="text-[10px] text-slate-400 m-0 font-normal">Jam Keluar</p>
                  <p className="text-xs text-slate-800 font-mono m-0 font-normal">{attendanceStatus.out ? `${attendanceStatus.out} WIB` : 'Belum Rekam'}</p>
                </div>
              </div>
              
              <div className="space-y-3 pt-2 font-normal">
                <button 
                  type="button" 
                  onClick={handleClockIn} 
                  disabled={submitting || !!attendanceStatus.in} 
                  className="w-full h-11 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-normal rounded-xl flex items-center justify-center gap-2 border-none transition-colors cursor-pointer uppercase tracking-wide outline-none"
                >
                  {submitting ? <Loader2 size={14} className="animate-spin" /> : <Navigation size={12} className="fill-current stroke-[1.5]" />}
                  <span>{attendanceStatus.in ? 'Data Jam Masuk Terkunci' : 'Kunci GPS & Masuk Kerja'}</span>
                </button>
                <button 
                  type="button" 
                  onClick={handleClockOut} 
                  disabled={submitting || !attendanceStatus.in || !!attendanceStatus.out} 
                  className="w-full h-11 bg-slate-950 hover:bg-slate-800 disabled:bg-slate-100 disabled:text-slate-400 text-white text-xs font-normal rounded-xl flex items-center justify-center gap-2 border-none transition-colors cursor-pointer uppercase tracking-wide outline-none"
                >
                  <LogOut size={13} className="stroke-[1.5]" /> 
                  <span>{attendanceStatus.out ? 'Data Jam Keluar Terkunci' : 'Konfirmasi Absen Keluar'}</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          
          /* KONDISI B: DOCK FORMULIR PENUGASAN DARURAT */
          <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-3xs space-y-5 text-left animate-in slide-in-from-bottom-4 duration-200 font-normal">
            <div className="p-4 bg-rose-50/70 border border-rose-100/60 rounded-xl text-xs text-slate-700 space-y-2 font-normal">
              <div className="flex items-center gap-1.5 text-rose-800 text-xs font-normal uppercase tracking-wide"><AlertTriangle size={14} className="text-rose-500 stroke-[1.5]" /> Deteksi Alokasi Distribusi Rombel Harian</div>
              <p className="m-0 text-slate-500 font-normal">Berdasarkan data kalender kurikulum, hari ini Anda terjadwal aktif pada kelas berikut:</p>
              <div className="flex flex-wrap gap-2 pt-1 font-normal">
                {todayClasses.length === 0 ? (
                  <span className="bg-white text-rose-800 border border-rose-200/50 px-2.5 py-1 rounded-md font-normal text-[11px]">Tidak Ada Jadwal Mengajar Hari Ini</span>
                ) : (
                  todayClasses.map((c, i) => (
                    <span key={i} className="bg-rose-600 text-white px-2.5 py-0.5 rounded-md text-[10px] font-normal uppercase tracking-wide">
                      Kelas {c.class_target} — {c.subject_name}
                    </span>
                  ))
                )}
              </div>
            </div>

            {attendanceStatus.dbStatus !== 'Hadir' && attendanceStatus.dbStatus !== 'Terlambat' ? (
              <div className="p-8 text-center bg-slate-50/80 rounded-xl border border-dashed border-slate-200 space-y-2 font-normal">
                <CheckCircle2 size={32} className="text-rose-600 mx-auto stroke-[1.5]" />
                <p className="text-slate-800 text-sm m-0 font-normal uppercase tracking-wide">Status Berhalangan & Modul Tugas Berhasil Disiarkan</p>
                <p className="text-xs text-slate-400 m-0 max-w-md mx-auto leading-relaxed font-normal">Presensi Anda hari ini tercatat sebagai [{attendanceStatus.dbStatus}] di server TU, dan berkas panduan tugas mandiri telah disinkronisasikan ke akun siswa.</p>
              </div>
            ) : (
              <form onSubmit={handleEmergencySubmission} className="space-y-4 font-normal">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 font-normal">
                  <div className="font-normal">
                    <label className="text-[11px] text-slate-400 block mb-1.5 font-normal">Alasan Ketidakhadiran</label>
                    <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full px-3 h-10 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-normal text-slate-800 outline-none cursor-pointer focus:border-slate-950 transition-colors">
                      <option value="Izin">Izin Keperluan Mendesak</option>
                      <option value="Sakit">Sakit / Perawatan Medis</option>
                      <option value="Dinas Luar">Dinas Luar / Pelatihan Resmi</option>
                    </select>
                  </div>
                  
                  <div className="sm:col-span-2 font-normal">
                    <label className="text-[11px] text-slate-400 block mb-1.5 font-normal">Judul Tugas Darurat Murid</label>
                    <input type="text" required placeholder="Contoh: Tugas Pengganti Bab 4 Struktur Atom" value={taskTitle} onChange={(e) => setTaskTitle(e.target.value)} className="w-full px-3 h-10 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-slate-950 font-normal text-slate-800" />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-4 font-normal">
                  <div className="font-normal">
                    <label className="text-[11px] text-slate-400 block mb-1.5 font-normal">Jenis Berkas Lampiran</label>
                    <select value={taskType} onChange={(e) => setTaskType(e.target.value as any)} className="w-full px-3 h-10 bg-slate-50/50 border border-slate-200 rounded-xl text-xs font-normal text-slate-800 outline-none cursor-pointer focus:border-slate-950 transition-colors">
                      <option value="instructions">Hanya Panduan Teks</option>
                      <option value="google-form">Tautan Google Form / Link Eksternal</option>
                      <option value="file">Unggah Berkas Dokumen (PDF / Word)</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2 flex flex-col justify-end font-normal">
                    {taskType === 'instructions' && (
                      <div className="p-3 bg-slate-50/60 rounded-xl border border-dashed border-slate-200 text-[11px] font-normal text-slate-400 flex items-center gap-2 h-10 animate-in fade-in duration-100">
                        <AlignLeft size={13} className="text-slate-400 stroke-[1.5]" />
                        <span>Siswa akan diarahkan untuk membaca dan mengerjakan tugas merujuk pada instruksi teks di bawah.</span>
                      </div>
                    )}

                    {taskType === 'google-form' && (
                      <div className="relative flex items-center animate-in fade-in slide-in-from-left-1 duration-150 font-normal">
                        <span className="absolute left-3 text-slate-400"><Link2 size={13} className="stroke-[1.5]" /></span>
                        <input type="url" required placeholder="Tempel URL tautan Google Form resmi di sini (https://...)" value={taskLink} onChange={(e) => setTaskLink(e.target.value)} className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-9 pr-3 h-10 text-xs text-slate-800 font-normal focus:outline-none focus:border-slate-950" />
                      </div>
                    )}

                    {taskType === 'file' && (
                      <div className="relative border border-dashed border-slate-200 rounded-xl bg-slate-50/50 flex items-center justify-between px-3 h-10 animate-in fade-in slide-in-from-right-1 duration-150 overflow-hidden font-normal">
                        <div className="flex items-center gap-2 text-xs font-normal text-slate-500 truncate max-w-[70%]">
                          <Upload size={13} className="text-slate-400 shrink-0 stroke-[1.5]" />
                          <span className="truncate">{attachedFileName ? attachedFileName : "Belum ada dokumen materi terpilih"}</span>
                        </div>
                        <label className="bg-slate-950 hover:bg-slate-800 text-white text-[10px] font-normal px-3 h-7 rounded-md flex items-center justify-center cursor-pointer transition-colors shadow-3xs shrink-0 uppercase tracking-wide">
                          Pilih File
                          <input type="file" accept=".doc,.docx,.pdf,.xls,.xlsx" className="hidden" onChange={(e) => setAttachedFileName(e.target.files?.[0]?.name || '')} />
                        </label>
                      </div>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 border-t border-slate-100 pt-4 font-normal">
                  <div className="sm:col-span-2 font-normal">
                    <label className="text-[11px] text-slate-400 block mb-1.5 font-normal">Rincian Instruksi & Langkah Tugas</label>
                    <textarea rows={4} required placeholder="Tulis instruksi pengerjaan lembar kerja siswa secara lengkap, jelas, dan bertahap di sini..." value={taskDesc} onChange={(e) => setTaskDesc(e.target.value)} className="w-full px-3 py-2 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-slate-950 font-normal text-slate-800 leading-relaxed resize-none" />
                  </div>

                  <div className="font-normal">
                    <label className="text-[11px] text-slate-400 block mb-1.5 font-normal">Tenggat Waktu (Deadline)</label>
                    <input type="date" required value={taskDeadline} onChange={(e) => setTaskDeadline(e.target.value)} className="w-full px-3 h-10 bg-slate-50/50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-slate-950 font-normal text-slate-800 cursor-pointer" />
                    <div className="p-3 bg-amber-50/60 text-[10px] text-amber-900 border border-amber-200/40 rounded-xl mt-3 font-normal leading-relaxed">
                      *Tugas otomatis tersiarkan langsung pada timeline dashboard portal siswa masing-masing kelas target.
                    </div>
                  </div>
                </div>

                <div className="flex justify-end pt-4 border-t border-slate-100 font-normal">
                  <button 
                    type="submit" 
                    disabled={submitting || todayClasses.length === 0} 
                    className="w-full sm:w-auto h-10 bg-slate-950 hover:bg-slate-800 text-white text-xs font-normal px-5 rounded-xl flex items-center justify-center gap-2 border-none transition-all shadow-3xs cursor-pointer disabled:opacity-50 uppercase tracking-wide outline-none"
                  >
                    {submitting ? <Loader2 className="animate-spin" size={13} /> : <Send size={12} className="stroke-[1.5]" />}
                    <span>Kunci Kehadiran & Kirim Tugas</span>
                  </button>
                </div>
              </form>
            )}
          </div>
        )}
      </div>
    </div>
  );
}