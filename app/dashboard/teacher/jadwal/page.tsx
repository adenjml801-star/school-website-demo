'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { ArrowLeft, Calendar, Clock, BookOpen, GraduationCap, MapPin, Loader2 } from 'lucide-react';

export default function TeacherSchedulePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState<any[]>([]);
  const [teacherName, setTeacherName] = useState('');

  useEffect(() => {
    async function fetchWeeklySchedule() {
      setLoading(true);
      const savedTeacher = localStorage.getItem('teacher');
      const teacherData = savedTeacher ? JSON.parse(savedTeacher) : null;

      if (!teacherData || (!teacherData.id && !teacherData.name)) {
        router.push('/portal/teacher');
        return;
      }
      
      setTeacherName(teacherData.name || 'Tenaga Pendidik');

      // KUNCI SINKRONISASI: Menarik jadwal berdasarkan UUID teacher_id yang sah
      const { data: scheduleData, error } = await supabase
        .from('teacher_schedules')
        .select('*, teachers:teacher_id(name)')
        .eq('teacher_id', teacherData.id)
        .order('start_time', { ascending: true });

      if (error) {
        console.error('Gagal mengambil jadwal:', error);
        setLoading(false);
        return;
      }

      setSchedules(scheduleData || []);
      setLoading(false);
    }

    fetchWeeklySchedule();
  }, [router]);

  const daysOrder = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-5xl mx-auto space-y-5">
        
        {/* HEADER MODUL */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/60 pb-4 text-left">
          <div className="space-y-0.5">
            <Link 
              href="/dashboard/teacher" 
              className="inline-flex items-center gap-1.5 text-xs font-normal text-slate-400 hover:text-slate-950 transition-colors mb-2 group cursor-pointer text-decoration-none animate-in fade-in"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Kembali ke Dashboard</span>
            </Link>
            <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
              <Calendar className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Agenda Jadwal Mengajar Guru
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
              Menampilkan matriks plot jam tatap muka resmi untuk tenaga pendidik: <span className="text-slate-700 font-normal">{teacherName}</span>
            </p>
          </div>
          
          <div className="bg-white px-3 h-8 rounded-lg border border-slate-200/60 shadow-3xs flex items-center gap-2 self-start sm:self-center font-normal">
            <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-[10px] text-slate-500 tracking-wider uppercase font-normal">Tahun Ajaran Aktif</span>
          </div>
        </div>

        {/* CONTENT DISPLAY MATRIX */}
        {loading ? (
          <div className="text-center py-20 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs font-normal text-slate-400 m-0 uppercase tracking-wide">Sinkronisasi matriks jadwal kurikulum...</p>
          </div>
        ) : schedules.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-12 text-center shadow-3xs space-y-2 animate-in fade-in">
            <BookOpen className="w-10 h-10 text-slate-200 mx-auto stroke-[1.5]" />
            <p className="text-xs text-slate-700 m-0 font-normal">Jadwal Mengajar Belum Terkonfigurasi</p>
            <p className="text-[11px] text-slate-400 m-0 max-w-xs mx-auto leading-normal">
              Nama Anda saat ini belum terdaftar pada master plot tabel pembagian kelas di database administrasi sekolah.
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            {daysOrder.map((day) => {
              const daySchedules = schedules.filter(s => s.day?.toUpperCase().trim() === day);
              if (daySchedules.length === 0) return null;

              return (
                <div key={day} className="space-y-3 text-left animate-in fade-in">
                  
                  {/* LABEL PEMBATAS HARI */}
                  <div className="flex items-center gap-2 pl-0.5 font-normal">
                    <span className="text-xs text-slate-950 tracking-wider uppercase font-normal font-mono">Hari {day.toLowerCase()}</span>
                    <div className="flex-1 h-[1px] bg-slate-200/60" />
                  </div>

                  {/* CARDS DISPLAY MATRIX */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 font-normal">
                    {daySchedules.map((item, idx) => (
                      <div 
                        key={idx} 
                        className="bg-white border border-slate-200/60 rounded-xl p-4 shadow-3xs hover:border-slate-300 transition-all relative overflow-hidden flex flex-col justify-between gap-4 min-h-[110px] font-normal"
                      >
                        <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-950" />
                        
                        <div className="space-y-2 pl-1.5 font-normal">
                          <div className="flex justify-between items-center w-full font-normal">
                            <span className="bg-slate-50 border border-slate-200/60 text-slate-700 text-[10px] px-2 py-0.5 rounded shadow-3xs flex items-center gap-1 font-normal">
                              <GraduationCap size={11} className="text-slate-400 stroke-[1.5]" /> Kelas {item.class_target}
                            </span>
                            <span className="text-[10px] font-mono text-slate-300 font-normal">
                              Sesi #{idx + 1}
                            </span>
                          </div>
                          
                          <h3 className="text-slate-900 text-xs tracking-tight leading-snug m-0 line-clamp-2 font-normal uppercase">
                            {item.subject_name}
                          </h3>
                        </div>

                        <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 pl-1.5 text-[10px] font-normal text-slate-400 font-mono">
                          <div className="flex items-center gap-1.5">
                            <Clock size={12} className="text-slate-300 shrink-0 stroke-[1.5]" />
                            <span>{item.start_time?.slice(0, 5)} - {item.end_time?.slice(0, 5)} WIB</span>
                          </div>
                          <div className="flex items-center gap-1 font-sans text-slate-400 bg-slate-50 px-1.5 py-0.5 rounded border border-slate-200/40 font-normal">
                            <MapPin size={10} className="text-slate-300 stroke-[1.5]" />
                            <span>Ruang Kelas</span>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        )}

      </div>
    </div>
  );
}