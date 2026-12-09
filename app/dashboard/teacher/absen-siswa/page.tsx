'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  ClipboardList, CheckCircle2, Loader2, Calendar, Users, ShieldAlert 
} from 'lucide-react';

interface StudentRecord {
  id: string | number;
  name: string;
  nisn: string;
  status: 'Hadir' | 'Izin' | 'Sakit' | 'Alpa';
}

export default function TeacherStudentAttendance() {
  const [teacher, setTeacher] = useState<any>(null);
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [students, setStudents] = useState<StudentRecord[]>([]);
  
  const [isScheduled, setIsScheduled] = useState<boolean>(true);
  const [loadingSchedule, setLoadingSchedule] = useState<boolean>(false);
  const [loadingStudents, setLoadingStudents] = useState<boolean>(false);
  const [submitLoading, setSubmitLoading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });

  const classesList = ['X', 'XI', 'XII'];
  const daysIndo = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];

  useEffect(() => {
    const today = new Date();
    const localDate = today.toLocaleDateString('en-CA');
    setSelectedDate(localDate);

    const storedTeacher = localStorage.getItem('teacher');
    if (storedTeacher) {
      setTeacher(JSON.parse(storedTeacher));
    }
  }, []);

  // 🔄 VERIFIKASI UTAMA: Mengunci Otoritas Absen Berdasarkan UUID teacher_id Resmi
  const verifyTeacherSchedule = async (className: string, dateString: string) => {
    if (!teacher?.id || !className || !dateString) return;
    setLoadingSchedule(true);
    setIsScheduled(true);
    setStatusMessage({ text: '', isError: false });

    try {
      const targetDate = new Date(dateString);
      const daysMapDb = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
      const todayDbName = daysMapDb[targetDate.getDay()];
      const dayNameIndo = daysIndo[targetDate.getDay()];

      // Mengubah filter query agar langsung mencocokkan teacher_id secara presisi di database
      const { data, error } = await supabase
        .from('teacher_schedules')
        .select('id')
        .eq('teacher_id', teacher.id)
        .eq('day', todayDbName)
        .eq('class_target', className);

      if (error) throw error;

      // Jika data hasil query kosong, berarti guru tersebut tidak ada jadwal mengajar
      const hasSchedule = data && data.length > 0;

      if (!hasSchedule) {
        setIsScheduled(false);
        setStudents([]);
        setStatusMessage({ 
          text: `Akses ditolak: Anda tidak memiliki otoritas jadwal mengajar di Kelas ${className} pada hari ${dayNameIndo}.`, 
          isError: true 
        });
      } else {
        setIsScheduled(true);
        fetchStudentsAndAttendance(className, dateString);
      }
    } catch (err: any) {
      setStatusMessage({ text: `Gagal verifikasi otoritas mengajar: ${err.message}`, isError: true });
    } finally {
      setLoadingSchedule(false);
    }
  };

  const fetchStudentsAndAttendance = async (className: string, dateString: string) => {
    setLoadingStudents(true);
    try {
      const { data: studentData, error: studentError } = await supabase
        .from('student')
        .select('*')
        .eq('class', className)
        .neq('class', 'ALUMNI')
        .order('name', { ascending: true });

      if (studentError) throw studentError;

      const { data: attendanceData, error: attendanceError } = await supabase
        .from('student_attendance')
        .select('*')
        .eq('date', dateString);

      if (attendanceError) throw attendanceError;

      const mappedStudents = (studentData || []).map((siswa: any) => {
        const savedRecord = (attendanceData || []).find((a: any) => a.student_id === siswa.id);
        return {
          id: siswa.id,
          name: siswa.name,
          nisn: siswa.nisn,
          status: (savedRecord?.status || 'Hadir') as 'Hadir' | 'Izin' | 'Sakit' | 'Alpa'
        };
      });

      setStudents(mappedStudents);
    } catch (err: any) {
      setStatusMessage({ text: `Gagal sinkronisasi data siswa: ${err.message}`, isError: true });
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    if (selectedClass && selectedDate && teacher) {
      verifyTeacherSchedule(selectedClass, selectedDate);
    }
  }, [selectedClass, selectedDate, teacher]);

  const handleStatusChange = (index: number, newStatus: 'Hadir' | 'Izin' | 'Sakit' | 'Alpa') => {
    const updated = [...students];
    updated[index].status = newStatus;
    setStudents(updated);
  };

  const handleSaveAttendance = async () => {
    if (students.length === 0 || !isScheduled) return;
    setSubmitLoading(true);
    setStatusMessage({ text: '', isError: false });

    try {
      const promises = students.map((siswa: Record<string, any>) => {
        return supabase.from('student_attendance').upsert(
          {
            student_id: siswa.id,
            date: selectedDate,
            status: siswa.status,
            marked_by: teacher?.name || 'Guru Pengajar'
          },
          { onConflict: 'student_id,date' }
        );
      });

      await Promise.all(promises);
      setStatusMessage({ text: `Jurnal E-Absensi Kelas ${selectedClass} tanggal ${selectedDate} berhasil diarsipkan ke server pusat.`, isError: false });
    } catch (err: any) {
      setStatusMessage({ text: `Gagal mengunci jurnal absensi: ${err.message}`, isError: true });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased select-none text-slate-800 font-normal text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-4xl mx-auto space-y-5">
        
        {/* HEADER MODUL */}
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 font-normal">
            <ClipboardList className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Jurnal Kehadiran Kelas Mandiri
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Pencatatan data kehadiran murid berkala yang tersinkronisasi langsung dengan pangkalan data administrasi sekolah.
          </p>
        </div>

        {/* CONTROLLER SELECTOR TAMPILAN */}
        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col sm:flex-row gap-4 items-center text-left font-normal">
          <div className="w-full sm:flex-1 font-normal">
            <label className="text-[11px] text-slate-400 block mb-1.5 flex items-center gap-1 font-normal">
              Pilih Rombongan Belajar
            </label>
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full h-10 bg-slate-50/50 border border-slate-200 text-slate-800 font-normal rounded-xl px-3 text-xs cursor-pointer focus:outline-none focus:border-slate-950 transition-colors"
            >
              <option value="">-- Silakan Pilih Tingkat Kelas --</option>
              {classesList.map(c => <option key={c} value={c}>Tingkat Kelas {c}</option>)}
            </select>
          </div>

          <div className="w-full sm:w-64 font-normal">
            <label className="text-[11px] text-slate-400 block mb-1.5 flex items-center gap-1 font-normal">
              Tanggal Pelaksanaan KBM
            </label>
            <input 
              type="date" 
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full h-10 bg-slate-50/50 border border-slate-200 rounded-xl px-3 text-xs font-normal text-slate-800 focus:outline-none focus:border-slate-950 font-mono cursor-pointer"
            />
          </div>
        </div>

        {/* NOTIFIKASI BANNER STATUS */}
        {statusMessage.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border text-left animate-in fade-in duration-150 ${
            statusMessage.isError ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
          }`}>
            {statusMessage.isError ? <ShieldAlert size={15} className="shrink-0 mt-0.5" /> : <CheckCircle2 size={15} className="shrink-0 mt-0.5" />}
            <span className="leading-relaxed">{statusMessage.text}</span>
          </div>
        )}

        {/* AREA LEMBAR PENGISIAN UTAMA */}
        {!selectedClass ? (
          <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl text-slate-400 text-xs italic font-normal shadow-3xs">
            Silakan tentukan parameter rombongan belajar di atas untuk membuka lembar absensi.
          </div>
        ) : loadingSchedule || loadingStudents ? (
          <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs font-normal text-slate-400 m-0 uppercase tracking-wide">Memverifikasi otentikasi jadwal mengajar aktif...</p>
          </div>
        ) : !isScheduled ? (
          <div className="bg-rose-50 border border-rose-100/60 rounded-2xl p-6 text-center space-y-2 max-w-md mx-auto font-normal animate-in fade-in">
            <ShieldAlert size={32} className="text-rose-500 mx-auto stroke-[1.5]" />
            <h4 className="text-sm text-rose-900 m-0 font-normal uppercase tracking-wide">Akses Pengisian Terkunci</h4>
            <p className="text-xs text-rose-700/90 font-normal leading-relaxed m-0">
              Sistem tidak mendeteksi adanya alokasi mengajar Anda di kelas ini untuk hari yang dipilih. Pastikan Anda berada pada jadwal tatap muka akademik yang tepat.
            </p>
          </div>
        ) : students.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl text-slate-400 text-xs font-normal shadow-3xs">
            Tidak ditemukan database siswa aktif pada tingkatan kelas ini.
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs p-5 space-y-4 animate-in fade-in duration-200 font-normal">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-3 text-left font-normal">
              <h3 className="text-xs text-slate-500 uppercase tracking-wide m-0 font-normal">
                Lembar Kelas {selectedClass} <span className="text-slate-300 font-normal pl-1">({students.length} Siswa terdaftar)</span>
              </h3>
              <button
                type="button"
                onClick={handleSaveAttendance}
                disabled={submitLoading}
                className="w-full sm:w-auto px-4 h-9 bg-slate-950 hover:bg-slate-800 text-white rounded-lg text-xs font-normal flex items-center justify-center gap-1.5 cursor-pointer border-none transition-colors shadow-3xs uppercase"
              >
                {submitLoading ? <Loader2 size={13} className="animate-spin" /> : <CheckCircle2 size={13} />}
                <span>Kunci & Simpan Absensi</span>
              </button>
            </div>

            <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto pr-1 font-normal">
              {students.map((siswa, idx) => {
                const displayIndex = String(idx + 1).padStart(2, '0');
                return (
                  <div key={siswa.id} className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left hover:bg-slate-50/40 px-2 rounded-xl transition-colors font-normal">
                    <div className="flex items-center gap-3 font-normal">
                      <span className="font-mono text-xs text-slate-300 font-normal">{displayIndex}</span>
                      <div className="space-y-0.5 font-normal">
                        <p className="text-slate-800 text-xs m-0 font-normal uppercase">{siswa.name}</p>
                        <p className="font-mono text-[10px] text-slate-400 m-0 font-normal">NISN: {siswa.nisn}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 self-start sm:self-center font-normal">
                      {(['Hadir', 'Izin', 'Sakit', 'Alpa'] as const).map((statusOption) => {
                        const isSelected = siswa.status === statusOption;
                        const colors = {
                          Hadir: isSelected ? 'bg-emerald-50 text-emerald-700 border-emerald-300/60 shadow-3xs' : 'bg-slate-50/50 text-slate-400 hover:bg-slate-50 border-slate-200/60',
                          Izin: isSelected ? 'bg-blue-50 text-blue-700 border-blue-300/60 shadow-3xs' : 'bg-slate-50/50 text-slate-400 hover:bg-slate-50 border-slate-200/60',
                          Sakit: isSelected ? 'bg-amber-50 text-amber-700 border-amber-300/60 shadow-3xs' : 'bg-slate-50/50 text-slate-400 hover:bg-slate-50 border-slate-200/60',
                          Alpa: isSelected ? 'bg-rose-50 text-rose-700 border-rose-300/60 shadow-3xs' : 'bg-slate-50/50 text-slate-400 hover:bg-slate-50 border-slate-200/60',
                        };

                        return (
                          <button
                            key={statusOption}
                            type="button"
                            onClick={() => handleStatusChange(idx, statusOption)}
                            className={`px-3 h-7 rounded-md text-[10px] border transition-all cursor-pointer font-normal ${colors[statusOption]}`}
                          >
                            {statusOption}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>

          </div>
        )}

      </div>
    </div>
  );
}