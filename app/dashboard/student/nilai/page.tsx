'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Lock, CheckCircle2, ShieldAlert, Loader2, Award, BookOpen, ChevronRight } from 'lucide-react';

interface AcademicScore {
  id: string | number;
  subject_name: string;
  score_value: number;
  is_released: boolean;
  semester_period: string;
}

export default function StudentNilaiPage() {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [scores, setScores] = useState<AcademicScore[]>([]);
  const [isAnyReleased, setIsAnyReleased] = useState<boolean>(false);
  const [mounted, setMounted] = useState(false);

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(angka);
  };

  useEffect(() => {
    setMounted(true);
    
    const data = localStorage.getItem('student');
    const studentData = data ? JSON.parse(data) : null;
    if (studentData) {
      setStudent(studentData);
    }

    async function sinkronisasiTranskripNilai() {
      if (!studentData?.nisn) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        const { data: dbScores } = await supabase
          .from('student_scores')
          .select('*')
          .eq('nisn', studentData.nisn);

        if (dbScores && dbScores.length > 0) {
          setScores(dbScores);
          
          const checkRelease = dbScores.some(
            (row: any) => row.is_released === true || row.status === 'Released'
          );
          setIsAnyReleased(checkRelease);
        }
      } catch (err) {
        console.error('Sistem gagal memproses dokumen transkrip nilai:', err);
      } finally {
        setLoading(false);
      }
    }

    sinkronisasiTranskripNilai();
  }, []);

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="animate-spin text-slate-700" size={24} />
          <p className="text-xs font-normal text-slate-400">Sinkronisasi transkrip nilai akademik...</p>
        </div>
      </div>
    );
  }

  // SCREEN EVALUASI INTERNAL (LOCKED) DENGAN GAYA PREMIUM PASTELL
  if (!isAnyReleased) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 antialiased text-slate-800 select-none">
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 max-w-sm text-center space-y-4 shadow-3xs">
          <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center mx-auto border border-slate-200/50 shadow-3xs">
            <Lock size={18} className="stroke-[2]" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900 m-0">Nilai Akademik Belum Rilis</h2>
            <p className="text-xs text-slate-400 font-normal leading-relaxed m-0 mt-1">
              Rekapitulasi pencapaian kompetensi nilai akumulasi harian dan ujian semester Anda saat ini masih berada dalam tahap evaluasi internal oleh tim pengajar. Data akan dipublikasikan setelah masa pleno selesai.
            </p>
          </div>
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

      {/* HEADER HALAMAN */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-3xs flex flex-col sm:flex-row justify-between sm:items-center gap-4 text-left">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50 shrink-0">
            <Award size={20} className="stroke-[2]" />
          </div>
          <div className="space-y-0.5">
            <h1 className="text-lg font-semibold text-slate-900 m-0">Kartu Hasil Studi Sementara</h1>
            <p className="text-xs text-slate-400 font-normal m-0">Daftar perolehan capaian kompetensi nilai resmi yang telah diverifikasi.</p>
          </div>
        </div>
        <div className="bg-slate-50 text-slate-600 border border-slate-200/60 text-xs font-medium px-3 py-1.5 rounded-lg shadow-3xs self-start sm:self-center">
          NISN: {student?.nisn || '00000000'}
        </div>
      </div>

      {/* DOCK BARIS DATA NILAI RESPONSIF (ANTI PECOTONG DI HP) */}
      <div className="bg-white border border-slate-200/60 rounded-2xl shadow-3xs overflow-hidden flex flex-col text-left">
        
        {/* HEADER GRIDS (HANYA MUNCUL DI LAPTOP / LAYAR LEBAR) */}
        <div className="hidden md:grid grid-cols-12 bg-slate-50/80 border-b border-slate-100 p-4 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
          <div className="col-span-1 text-center">No</div>
          <div className="col-span-5 pl-2">Mata Pelajaran Kurikulum</div>
          <div className="col-span-2 text-center">KKM Induk</div>
          <div className="col-span-2 text-center">Angka Nilai</div>
          <div className="col-span-2 text-center">Kelulusan</div>
        </div>

        {/* ISI LOOPING TRANKSIP NILAI AKADEMIK */}
        <div className="divide-y divide-slate-100">
          {scores.map((row, idx) => {
            const isTuntas = row.score_value >= 75;
            return (
              <div 
                key={row.id || idx} 
                className="p-4 hover:bg-slate-50/40 transition-colors flex flex-col md:grid md:grid-cols-12 gap-3 md:gap-0 items-start md:items-center"
              >
                {/* NOMOR URUT */}
                <div className="hidden md:block col-span-1 text-center font-mono text-[11px] text-slate-300 font-normal">
                  {idx + 1}
                </div>

                {/* IDENTITAS MATA PELAJARAN */}
                <div className="col-span-5 flex items-center gap-2 w-full">
                  <BookOpen size={13} className="text-slate-400 shrink-0 md:hidden" />
                  <div className="space-y-0.5 text-left">
                    <h4 className="font-medium text-slate-800 text-xs tracking-tight m-0">
                      {row.subject_name}
                    </h4>
                    {/* Subdeskripsi kecil khusus di layar HP biar informatif */}
                    <p className="text-[10px] text-slate-400 font-normal md:hidden m-0">
                      KKM Batas Induk: 75
                    </p>
                  </div>
                </div>

                {/* KKM INDUK (LAPTOP ONLY) */}
                <div className="hidden md:block col-span-2 text-center font-mono text-xs text-slate-400 font-normal">
                  75
                </div>

                {/* SKOR ANGKA NILAI */}
                <div className="col-span-2 w-full md:text-center flex justify-between md:justify-center items-center border-t border-slate-50 pt-2.5 md:pt-0 md:border-none">
                  <span className="text-[10px] text-slate-400 font-normal md:hidden">Skor Nilai Diperoleh:</span>
                  <span className="font-mono text-slate-900 font-medium text-xs bg-slate-50 md:bg-transparent px-2 py-0.5 md:p-0 rounded-md border border-slate-200/40 md:border-none shadow-3xs md:shadow-none">
                    {row.score_value}
                  </span>
                </div>

                {/* BADGE STATUS KELULUSAN */}
                <div className="col-span-2 w-full md:text-center flex justify-between md:justify-center items-center">
                  <span className="text-[10px] text-slate-400 font-normal md:hidden">Status Kompetensi:</span>
                  <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium border shadow-3xs transition-all ${
                    isTuntas 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200/40' 
                      : 'bg-rose-50 text-rose-700 border-rose-200/40'
                  }`}>
                    {isTuntas ? 'Tuntas' : 'Remedial'}
                  </span>
                </div>

              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}