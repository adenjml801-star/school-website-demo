'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { BookOpen, CheckCircle2, FileText, Loader2, User, AlertCircle } from 'lucide-react';

interface EmergencyTask {
  subject: string;
  teacher: string;
  status: string;
  instructions: string;
}

export default function StudentTugasPage() {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [daftarTugas, setDaftarTugas] = useState<EmergencyTask[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const data = localStorage.getItem('student');
    const studentData = data ? JSON.parse(data) : null;
    if (studentData) {
      setStudent(studentData);
    }

    async function sinkronisasiTugasDarurat() {
      if (!studentData?.class) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        
        const objekTanggal = new Date();
        const tanggalHariIni = objekTanggal.toISOString().split('T')[0];
        
        const daftarHari = ['MINGGU', 'SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];
        const hariIniUrutan = daftarHari[objekTanggal.getDay()];

        // Mengambil data jadwal pelajaran kelas siswa aktif pada hari ini
        const { data: dataJadwal } = await supabase
          .from('teacher_schedules')
          .select('*, teachers(name)')
          .eq('class_target', studentData.class)
          .eq('day', hariIniUrutan);

        // Mengambil log absensi ketidakhadiran guru pada hari ini
        const { data: logAbsenGuru } = await supabase
          .from('staff_attendance')
          .select('*')
          .eq('date', tanggalHariIni);

        if (dataJadwal && logAbsenGuru) {
          const kontainerTugas: EmergencyTask[] = [];

          dataJadwal.forEach((slot: any) => {
            const namaGuruBersih = slot.teachers?.name?.toLowerCase().trim().split(',')[0].trim() || '';

            const cocokAbsen = logAbsenGuru.find((log: any) => {
              const namaLogStaff = log.teacher_name?.toLowerCase().trim() || '';
              return namaLogStaff.includes(namaGuruBersih) && log.status !== 'Hadir';
            });

            if (cocokAbsen) {
              kontainerTugas.push({
                subject: slot.subject_name,
                teacher: slot.teachers?.name || 'Guru Pengajar',
                status: cocokAbsen.status,
                instructions: cocokAbsen.notes || 'Siswa diwajibkan membaca buku paket kurikulum dan merangkum materi bab hari ini.'
              });
            }
          });

          setDaftarTugas(kontainerTugas);
        }
      } catch (err) {
        console.error('Sistem gagal memproses data tugas darurat:', err);
      } finally {
        setLoading(false);
      }
    }

    sinkronisasiTugasDarurat();
  }, []);

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="animate-spin text-slate-700" size={24} />
          <p className="text-xs font-normal text-slate-400">Memeriksa agenda kehadiran guru kelas...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 max-w-3xl mx-auto space-y-5 antialiased text-slate-800 select-none">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />

      {/* HEADER BANNER UTAMA */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-3xs flex items-center gap-4 text-left">
        <div className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50 shrink-0">
          <BookOpen size={20} className="stroke-[2]" />
        </div>
        <div className="space-y-0.5">
          <h1 className="text-lg font-semibold text-slate-900 m-0">Tugas Mandiri Hari Ini</h1>
          <p className="text-xs text-slate-400 font-normal m-0">Instruksi pembelajaran pengganti apabila guru berhalangan hadir.</p>
        </div>
      </div>

      {/* EVALUASI KONDISI LOGIC KELUARAN DATA */}
      {daftarTugas.length === 0 ? (
        <div className="p-6 bg-white rounded-2xl border border-slate-200/60 shadow-3xs text-center max-w-sm mx-auto space-y-4 mt-8">
          <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mx-auto border border-emerald-200/40 shadow-3xs">
            <CheckCircle2 size={18} className="stroke-[2]" />
          </div>
          <div className="space-y-1">
            <h3 className="font-medium text-slate-900 text-sm m-0">Seluruh Guru Hadir</h3>
            <p className="text-xs text-slate-400 font-normal leading-relaxed m-0 mt-1">
              Tidak ada penugasan mandiri darurat untuk hari ini. Silakan mengikuti proses pembelajaran tatap muka di dalam ruang kelas bersama guru yang bersangkutan.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 text-left">
          {daftarTugas.map((tugas, index) => (
            <div 
              key={index} 
              className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-3xs space-y-4 relative overflow-hidden transition-all hover:border-slate-300"
            >
              {/* Garis Aksen Samping Lembut */}
              <div className="absolute left-0 top-0 bottom-0 w-1 bg-slate-950" />
              
              <div className="space-y-2 pl-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium bg-rose-50 text-rose-700 border border-rose-200/40">
                    Guru Berhalangan Hadir
                  </span>
                  <span className="inline-flex px-2 py-0.5 rounded-md text-[10px] font-normal text-slate-400 bg-slate-50 border border-slate-200/50">
                    Keterangan: {tugas.status}
                  </span>
                </div>
                
                <h3 className="font-semibold text-slate-900 text-base tracking-tight m-0 pt-0.5">
                  {tugas.subject}
                </h3>
                
                <div className="flex items-center gap-1.5 text-[11px] text-slate-400 font-normal">
                  <User size={12} className="text-slate-300" />
                  <span>Guru Pengampu: {tugas.teacher}</span>
                </div>
              </div>

              {/* Rincian Kotak Instruksi Tugas Premium */}
              <div className="p-4 bg-slate-50/50 border border-slate-200/40 rounded-xl text-xs font-normal text-slate-600 leading-relaxed space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-medium text-slate-400 uppercase tracking-wide border-b border-slate-200/40 pb-2">
                  <FileText size={12} className="text-slate-400" />
                  <span>Rincian Instruksi Materi Tugas</span>
                </div>
                <p className="whitespace-pre-wrap text-slate-800 font-normal m-0 pt-0.5">
                  {tugas.instructions}
                </p>
              </div>

            </div>
          ))}
        </div>
      )}
    </div>
  );
}