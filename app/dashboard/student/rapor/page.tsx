'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Printer, GraduationCap, Lock, Loader2, BookOpen } from 'lucide-react';

interface ScoreRecord {
  id: string | number;
  subject_name: string;
  score_value: number;
  is_released: boolean;
}

export default function StudentRaporPage() {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [scores, setScores] = useState<ScoreRecord[]>([]);
  const [isReleased, setIsReleased] = useState<boolean>(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const data = localStorage.getItem('student');
    const studentData = data ? JSON.parse(data) : null;
    if (studentData) {
      setStudent(studentData);
    }

    async function loadAcademicReportLogs() {
      if (!studentData?.nisn) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);

        // Mengambil data nilai akhir dari database
        const { data: dbData } = await supabase
          .from('student_scores')
          .select('*')
          .eq('nisn', studentData.nisn);

        if (dbData && dbData.length > 0) {
          setScores(dbData);
          
          // Memeriksa status publikasi dokumen oleh wali kelas
          const checkStatus = dbData.some(
            (item: any) => item.is_released === true || item.status === 'Released'
          );
          setIsReleased(checkStatus);
        }
      } catch (err) {
        console.error('Sistem gagal memuat dokumen laporan capaian belajar:', err);
      } finally {
        setLoading(false);
      }
    }

    loadAcademicReportLogs();
  }, []);

  const handlePrintRapor = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center bg-transparent">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="animate-spin text-slate-700" size={24} />
          <p className="text-xs font-normal text-slate-400">Memuat berkas hasil evaluasi belajar...</p>
        </div>
      </div>
    );
  }

  // TAMPILAN LOCK SCREEN PREVENTIF JIKA RAPOR BELUM DIRILIS
  if (!isReleased) {
    return (
      <div className="min-h-[70vh] flex items-center justify-center p-4 antialiased text-slate-800 select-none">
        <div className="bg-white border border-slate-200/60 rounded-2xl p-6 max-w-sm text-center space-y-4 shadow-3xs">
          <div className="w-12 h-12 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center mx-auto border border-slate-200/50 shadow-3xs">
            <Lock size={18} className="stroke-[2]" />
          </div>
          <div className="space-y-1">
            <h2 className="text-sm font-semibold text-slate-900 m-0">Laporan Rapor Terkunci</h2>
            <p className="text-xs text-slate-400 font-normal leading-relaxed m-0 mt-1">
              Dokumen lembar hasil penilaian elektronik akhir semester (E-Rapor) belum diterbitkan oleh Wali Kelas Anda. Silakan akses kembali setelah tanggal pleno resmi diumumkan.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 space-y-5 antialiased text-slate-800 print:bg-white print:p-0 select-none">
      
      {/* ISOLASI DOKUMEN CETAK KERTAS FORMAL */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
        @media print {
          aside, header, nav, button, .no-print-area {
            display: none !important;
            opacity: 0 !important;
            visibility: hidden !important;
          }
          body, html, main {
            background-color: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          .lembar-rapor-induk {
            border: none !important;
            box-shadow: none !important;
            padding: 0 !important;
            margin: 0 !important;
            width: 100% !important;
            max-width: 100% !important;
          }
        }
      `}</style>

      {/* CONTROL TOP BAR ACTION BUTTON */}
      <div className="max-w-4xl mx-auto bg-white border border-slate-200/60 rounded-xl p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 shadow-3xs no-print-area text-left">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-800">
          <GraduationCap size={15} className="text-slate-500 stroke-[2]" /> 
          <span>Lembar Hasil Penilaian Akhir Semester</span>
        </div>
        <button 
          type="button"
          onClick={handlePrintRapor}
          className="w-full sm:w-auto h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white font-medium text-xs rounded-lg flex items-center justify-center gap-2 border-none cursor-pointer shadow-3xs transition-colors"
        >
          <Printer size={13} /> Unduh Dokumen PDF
        </button>
      </div>

      {/* ========================================================================= */}
      {/* KANVAS LEMBAR ARSIP RAPOR (RESPONSIF WEB & PRESERVED FORMAL PRINT)         */}
      {/* ========================================================================= */}
      <div className="lembar-rapor-ind max-w-4xl mx-auto bg-white border border-slate-200/60 rounded-2xl p-6 md:p-12 shadow-3xs space-y-6 print:shadow-none print:border-none print:p-0">
        
        {/* KOP DOKUMEN DINAS PENDIDIKAN TINGGI */}
        <div className="text-center border-b-2 border-slate-900 pb-4 space-y-0.5">
          <h1 className="text-xs font-medium tracking-widest text-slate-500 m-0">YAYASAN PENDIDIKAN CENDEKIA NUSANTARA</h1>
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 m-0">SMA CENDEKIA NUSANTARA</h2>
          <p className="text-[10px] font-normal text-slate-400 m-0">Jl. Raya Komplek Pendidikan No. 45, Kota Bogor • Telepon: (0251) 888-2026</p>
          <p className="text-[9px] font-mono text-slate-400 tracking-wide m-0 pt-0.5">NSS: 301026009876 • NPSN: 20298765 • Terakreditasi A</p>
        </div>

        {/* METADATA INFORMASI PROFIL SISWA */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-600 font-medium text-left">
          <div className="space-y-1">
            <p className="m-0">Nama Peserta Didik : <span className="text-slate-900 font-semibold pl-1">{student?.name}</span></p>
            <p className="m-0">Nomor Induk / NISN : <span className="font-mono text-slate-800 pl-1">{student?.nisn}</span></p>
          </div>
          <div className="space-y-1 sm:text-right">
            <p className="m-0">Rombongan Belajar : <span className="text-slate-900 font-semibold pl-1">Kelas {student?.class}</span></p>
            <p className="m-0">Tahun Pelajaran : <span className="text-slate-800 pl-1 font-mono">2025 / 2026 (Ganjil)</span></p>
          </div>
        </div>

        {/* STRUKTUR GRID DATA CAPAIAN MATAPELAJARAN RESPONSIF */}
        <div className="bg-white border border-slate-200/60 rounded-xl overflow-hidden shadow-3xs flex flex-col text-left">
          
          {/* HEADER KOLOM (OTOMATIS STRIP LAYAR KECIL HP) */}
          <div className="hidden md:grid grid-cols-12 bg-slate-50 border-b border-slate-100 p-3 text-[11px] font-medium text-slate-400 uppercase tracking-wider">
            <div className="col-span-1 text-center">No</div>
            <div className="col-span-5 pl-2">Mata Pelajaran Kurikulum</div>
            <div className="col-span-2 text-center">KKM Acuan</div>
            <div className="col-span-2 text-center">Nilai Akhir</div>
            <div className="col-span-2 text-center">Capaian</div>
          </div>

          {/* DAFTAR BARIS HASIL KOMPETENSI BELAJAR */}
          <div className="divide-y divide-slate-100">
            {scores.map((row, idx) => {
              const isTuntas = row.score_value >= 75;
              return (
                <div 
                  key={row.id || idx} 
                  className="p-3.5 md:p-3 hover:bg-slate-50/30 transition-colors flex flex-col md:grid md:grid-cols-12 gap-2 md:gap-0 items-start md:items-center text-xs text-slate-600"
                >
                  {/* PENOMORAN INDEKS */}
                  <div className="hidden md:block col-span-1 text-center font-mono text-[11px] text-slate-300">
                    {idx + 1}
                  </div>

                  {/* IDENTITAS NAMA MATA PELAJARAN */}
                  <div className="col-span-5 flex items-center gap-2 w-full">
                    <BookOpen size={13} className="text-slate-400 shrink-0 md:hidden" />
                    <div className="space-y-0.5">
                      <h4 className="font-medium text-slate-800 text-xs tracking-tight m-0">
                        {row.subject_name}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-normal md:hidden m-0">
                        Batas KKM Kelulusan: 75
                      </p>
                    </div>
                  </div>

                  {/* KKM INDUK STANDAR (LAPTOP) */}
                  <div className="hidden md:block col-span-2 text-center font-mono text-slate-400">
                    75
                  </div>

                  {/* ANGKA SKOR AKHIR */}
                  <div className="col-span-2 w-full md:text-center flex justify-between md:justify-center items-center border-t border-slate-50 pt-2 md:pt-0 md:border-none">
                    <span className="text-[10px] text-slate-400 font-normal md:hidden">Nilai Akhir:</span>
                    <span className="font-mono text-slate-900 font-medium bg-slate-50 md:bg-transparent px-2 py-0.5 md:p-0 rounded border border-slate-200/40 md:border-none shadow-3xs md:shadow-none">
                      {row.score_value}
                    </span>
                  </div>

                  {/* LABEL KOMPETENSI KELULUSAN */}
                  <div className="col-span-2 w-full md:text-center flex justify-between md:justify-center items-center">
                    <span className="text-[10px] text-slate-400 font-normal md:hidden">Capaian:</span>
                    <span className={`inline-flex px-2 py-0.5 rounded-md text-[10px] font-medium border shadow-3xs transition-all ${
                      isTuntas 
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200/40' 
                        : 'bg-rose-50 text-rose-700 border-rose-200/40'
                    }`}>
                      {isTuntas ? 'Sangat Baik' : 'Remedial'}
                    </span>
                  </div>

                </div>
              );
            })}
          </div>

        </div>

        {/* DOCK LEGALITAS TANDA TANGAN AUTENTIK (ORANG TUA & WALI KELAS) */}
        <div className="grid grid-cols-2 text-center text-xs font-medium text-slate-800 pt-6 gap-6 sm:gap-12">
          <div className="space-y-16 text-left sm:text-center">
            <p className="m-0 leading-relaxed text-slate-500">Mengetahui, <br /><span className="text-slate-800 font-medium">Orang Tua / Wali Murid</span></p>
            <div className="w-full sm:w-44 border-b border-slate-400 mx-0 sm:mx-auto" />
          </div>
          <div className="space-y-16 text-right sm:text-center">
            <p className="m-0 leading-relaxed text-slate-500">Bogor, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })} <br /><span className="text-slate-800 font-medium">Wali Kelas Pembimbing</span></p>
            <div className="w-full sm:w-44 border-b border-slate-400 mx-auto mr-0 sm:mr-auto" />
          </div>
        </div>

      </div>
    </div>
  );
}