'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Clock, BookOpen, Calendar, Loader2 } from 'lucide-react';

interface ScheduleItem {
  id: string | number;
  day: string;
  subject_name: string;
  start_time: string;
  end_time: string;
  class_target: string;
  teachers?: {
    name: string;
  };
}

export default function StudentJadwalPage() {
  const [schedules, setSchedules] = useState<ScheduleItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [studentClass, setStudentClass] = useState<string>('');
  const [mounted, setMounted] = useState(false);

  // Daftar hari sekolah resmi menggunakan format standar
  const daysList = [
    { id: 'SENIN', label: 'Senin' },
    { id: 'SELASA', label: 'Selasa' },
    { id: 'RABU', label: 'Rabu' },
    { id: 'KAMIS', label: 'Kamis' },
    { id: 'JUMAT', label: 'Jumat' },
    { id: 'SABTU', label: 'Sabtu' }
  ];

  useEffect(() => {
    setMounted(true);
    
    const data = localStorage.getItem('student');
    const studentData = data ? JSON.parse(data) : null;
    if (studentData?.class) {
      setStudentClass(studentData.class);
    }

    async function loadSanitizedSchedules() {
      if (!studentData?.class) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // DISELARASKAN: Menggunakan format sub-query teachers:teacher_id(name) 
        // agar sinkronisasi pemanggilan data guru mengajar 100% aman
        const { data: dbData } = await supabase
          .from('teacher_schedules')
          .select('*, teachers:teacher_id(name)')
          .order('start_time', { ascending: true });

        if (dbData) {
          const filtered = dbData.filter((item: any) => {
            const dbClassClean = item.class_target?.toUpperCase().replace(/[^A-Z0-9]/g, '').trim() || '';
            const localClassClean = studentData.class.toUpperCase().replace(/[^A-Z0-9]/g, '').trim();
            return dbClassClean === localClassClean;
          });
          
          setSchedules(filtered);
        }
      } catch (err) {
        console.error('Gagal memproses susunan kalender akademik:', err);
      } finally {
        setLoading(false);
      }
    }

    loadSanitizedSchedules();
  }, []);

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center bg-transparent text-left font-normal">
        <div className="flex flex-col items-center gap-2 font-normal">
          <Loader2 className="animate-spin text-slate-700" size={24} />
          <p className="text-xs font-normal text-slate-400 uppercase tracking-wide">Menyusun struktur alokasi kelas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 max-w-3xl mx-auto space-y-5 antialiased text-slate-800 select-none text-left font-normal">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM OVERRIDE */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      {/* BANNER HEADER JADWAL */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-3xs flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-left font-normal">
        <div className="flex items-center gap-4 font-normal">
          <div className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50 shrink-0 font-normal">
            <Calendar size={20} className="stroke-[1.5]" />
          </div>
          <div className="space-y-0.5 font-normal">
            <h1 className="text-lg text-slate-900 m-0 font-normal">Jadwal Pelajaran Siswa</h1>
            <p className="text-xs text-slate-400 font-normal m-0">Agenda mata pelajaran resmi yang terdaftar pada sistem akademik.</p>
          </div>
        </div>
        <div className="bg-slate-50 text-slate-600 border border-slate-200/60 text-xs px-3 py-1.5 rounded-lg shadow-3xs self-start sm:self-center font-normal uppercase">
          Kelas {studentClass}
        </div>
      </div>

      {/* VERTICAL STACK MEMANJANG (MOBILE FRIENDLY SCROLL) */}
      <div className="flex flex-col gap-4 w-full text-left font-normal">
        {daysList.map((day) => {
          const daySlots = schedules.filter((item) => {
            const cleanDbDay = item.day?.toUpperCase().replace(/[^A-Z]/g, '').trim() || '';
            return cleanDbDay === day.id;
          });

          return (
            <div key={day.id} className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col overflow-hidden w-full font-normal">
              
              {/* LABEL HARI PREMIUM MINIMALIS */}
              <div className="p-4 bg-slate-50 border-b border-slate-100 flex justify-between items-center font-normal">
                <span className="text-xs text-slate-800 font-normal">Hari {day.label}</span>
                <span className="bg-white border border-slate-200/60 text-slate-400 text-[10px] font-normal px-2.5 py-0.5 rounded-md">
                  {daySlots.length} Mata Pelajaran
                </span>
              </div>
              
              {/* DAFTAR SLOT MATA PELAJARAN */}
              <div className="p-4 space-y-2 bg-white font-normal">
                {daySlots.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-6 text-center font-normal">
                    <p className="text-[11px] text-slate-400 font-normal italic m-0">Kegiatan Mandiri</p>
                    <p className="text-[10px] text-slate-300 font-normal m-0 mt-0.5">Tidak tersedia agenda kelas resmi</p>
                  </div>
                ) : (
                  daySlots.map((slot, index) => (
                    <div key={slot.id || index} className="p-3 bg-slate-50/40 border border-slate-200/40 rounded-xl hover:bg-slate-50 transition-colors flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 font-normal">
                      
                      <div className="space-y-0.5 font-normal">
                        <div className="flex items-center gap-2 font-normal">
                          <BookOpen size={13} className="text-slate-400 shrink-0 stroke-[1.5]" />
                          <h4 className="text-slate-800 text-xs tracking-tight m-0 font-normal uppercase">
                            {slot.subject_name}
                          </h4>
                        </div>
                        <p className="text-[10px] text-slate-400 font-normal pl-5 m-0 uppercase">
                          {slot.teachers?.name || 'Guru Pengampu'}
                        </p>
                      </div>
                      
                      {/* DURASI WAKTU ELEGAN */}
                      <div className="flex items-center gap-1.5 text-[10px] text-slate-500 font-mono bg-white border border-slate-200/60 px-2.5 py-0.5 rounded-md w-fit shadow-3xs self-start sm:self-center font-normal">
                        <Clock size={11} className="text-slate-400 stroke-[1.5]" />
                        <span>
                          {slot.start_time?.slice(0, 5)} - {slot.end_time?.slice(0, 5)} WIB
                        </span>
                      </div>

                    </div>
                  ))
                )}
              </div>

            </div>
          );
        })}
      </div>

    </div>
  );
}