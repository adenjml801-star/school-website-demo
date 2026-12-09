'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Printer, Users, Calendar, Loader2, UserCheck } from 'lucide-react';

const BULAN_INDONESIA = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

interface StudentItem {
  id: string;
  nisn: string;
  name: string;
  gender: string;
}

export default function AbsenManualSiswaPage() {
  const [loading, setLoading] = useState(false);
  const [selectedClass, setSelectedClass] = useState<'X' | 'XI' | 'XII'>('X');
  const [waliKelasName, setWaliKelasName] = useState<string>('');
  const [students, setStudents] = useState<StudentItem[]>([]);
  
  const [selectedMonth, setSelectedMonth] = useState<string>('Agustus');
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  useEffect(() => {
    loadClassData();
  }, [selectedClass]);

  // Load Siswa & Wali Kelas Otomatis dari Tabel 'teacher'
  const loadClassData = async () => {
    setLoading(true);
    try {
      // 1. Fetch Wali Kelas dari tabel 'teacher'
      const { data: teacherData } = await supabase
        .from('teacher')
        .select('*')
        .or(`wali_kelas.eq.${selectedClass},class.eq.${selectedClass},wali_kelas_for.eq.${selectedClass}`);

      if (teacherData && teacherData.length > 0) {
        const foundWali = teacherData[0].name || teacherData[0].nama || teacherData[0].full_name;
        setWaliKelasName(foundWali || '');
      } else {
        setWaliKelasName('');
      }

      // 2. Fetch Siswa Aktif Berdasarkan Kelas
      const { data: studentData, error: stErr } = await supabase
        .from('student')
        .select('*')
        .eq('class', selectedClass)
        .neq('class', 'ALUMNI')
        .order('name', { ascending: true });

      if (stErr) throw stErr;

      if (studentData) {
        const formatted: StudentItem[] = studentData.map((s: any) => ({
          id: s.id,
          nisn: s.nisn || s.nis || '-',
          name: s.name || s.full_name || s.nama || 'Siswa',
          gender: s.gender || s.jenis_kelamin || 'L',
        }));
        setStudents(formatted);
      } else {
        setStudents([]);
      }
    } catch (err: any) {
      console.error('Error fetching data:', err.message || err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans antialiased text-slate-800 text-left select-none">
      <div className="max-w-7xl mx-auto space-y-6">

        {/* TOOLBAR KONTROL (HANYA TAMPIL DI LAYAR) */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
          <div>
            <h1 className="text-base font-bold text-slate-900 m-0 flex items-center gap-2">
              <Users className="text-blue-600 w-5 h-5" /> Cetak Absen Manual Siswa
            </h1>
            <p className="text-xs text-slate-400 m-0 mt-0.5">
              Format lembar presensi fisik tanpa kop surat bergambar.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* KELAS */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 px-3 h-9 rounded-xl text-xs font-semibold">
              <Users size={14} className="text-slate-400" />
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value as any)}
                className="bg-transparent text-slate-900 outline-none cursor-pointer font-bold"
              >
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>
            </div>

            {/* OVERRIDE WALI KELAS (DITARIK OTOMATIS) */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 px-3 h-9 rounded-xl text-xs">
              <UserCheck size={14} className="text-slate-400" />
              <input
                type="text"
                placeholder="Wali Kelas Auto..."
                value={waliKelasName}
                onChange={(e) => setWaliKelasName(e.target.value)}
                className="bg-transparent text-slate-900 outline-none w-44 font-medium"
              />
            </div>

            {/* BULAN & TAHUN */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 px-3 h-9 rounded-xl text-xs font-semibold">
              <Calendar size={14} className="text-slate-400" />
              <select
                value={selectedMonth}
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-slate-900 outline-none cursor-pointer font-bold"
              >
                {BULAN_INDONESIA.map((m) => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select
                value={selectedYear}
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="bg-transparent text-slate-900 outline-none cursor-pointer font-bold"
              >
                <option value={2026}>2026</option>
                <option value={2027}>2027</option>
              </select>
            </div>

            <button
              onClick={() => window.print()}
              className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer border-none shadow-xs transition-colors shrink-0"
            >
              <Printer size={14} /> Cetak Presensi (A4)
            </button>
          </div>
        </div>

        {/* AREA CETAK (PERSIS DENGAN DESAIN SAMPLE) */}
        <div id="print-area" className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs print:border-none print:shadow-none print:p-0">
          
          {/* HEADER FORMULIR TANPA KOP GAMBAR */}
          <div className="flex justify-between items-start mb-2">
            <div>
              <h4 className="text-[11px] font-bold uppercase tracking-wide text-slate-800 m-0">
                YAYASAN PENDIDIKAN ISLAM DARUSALAM
              </h4>
              <h1 className="text-base font-bold uppercase text-slate-900 m-0 leading-tight">
                LEMBAR PRESENSI KEHADIRAN SISWA SMA Cendekia Nusantara(MANUAL)
              </h1>
              <p className="text-[9.5px] italic text-slate-600 m-0">
                Dokumen Administrasi Kelas & Rekapitulasi Kehadiran Harian Murid &mdash; Semester Ganjil/Genap T.A. 2026/2027
              </p>
            </div>
            <div className="text-right">
              <span className="inline-block text-[9.5px] font-mono border border-slate-900 px-2 py-0.5 rounded font-bold">
                FORM: TU-ABS-2026
              </span>
            </div>
          </div>

          {/* BAR METADATA 3 KOLOM */}
          <div className="grid grid-cols-3 text-[10px] py-1.5 mb-2 border-y border-slate-900 leading-normal">
            <div>
              <p className="m-0">Rombongan Belajar : <strong>Kelas {selectedClass}</strong></p>
              <p className="m-0">Jumlah Murid : <strong>{students.length} Peserta Didik</strong></p>
            </div>
            <div>
              <p className="m-0">Bulan / Periode : <strong>{selectedMonth} {selectedYear}</strong></p>
              <p className="m-0">Wali Kelas : <strong>{waliKelasName.trim() || '...........................................'}</strong></p>
            </div>
            <div className="text-right">
              <p className="m-0">Sekretaris Kelas : <strong>...........................................</strong></p>
              <p className="m-0">Tanggal Cetak : <strong>16 {selectedMonth} {selectedYear}</strong></p>
            </div>
          </div>

          {/* TABEL PRESENSI 31 HARI */}
          {loading ? (
            <div className="p-12 text-center text-xs text-slate-400 flex items-center justify-center gap-2">
              <Loader2 className="animate-spin" size={16} /> Memuat data siswa...
            </div>
          ) : students.length === 0 ? (
            <div className="p-12 text-center text-xs text-slate-400 italic">
              Tidak ada data siswa terdaftar untuk Kelas {selectedClass}.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[8.5px] border-collapse border border-slate-900 text-slate-900 font-sans">
                <thead>
                  <tr className="bg-slate-100 text-center font-bold border-b border-slate-900">
                    <th className="border border-slate-900 p-1 w-6" rowSpan={2}>NO</th>
                    <th className="border border-slate-900 p-1 w-20" rowSpan={2}>NISN</th>
                    <th className="border border-slate-900 p-1 text-left pl-2 min-w-[160px]" rowSpan={2}>NAMA LENGKAP SISWA</th>
                    <th className="border border-slate-900 p-0.5" colSpan={31}>1 &hellip; 31</th>
                    <th className="border border-slate-900 p-0.5 w-4 bg-slate-50" rowSpan={2}>H</th>
                    <th className="border border-slate-900 p-0.5 w-4 bg-slate-50" rowSpan={2}>S</th>
                    <th className="border border-slate-900 p-0.5 w-4 bg-slate-50" rowSpan={2}>I</th>
                    <th className="border border-slate-900 p-0.5 w-4 bg-slate-50" rowSpan={2}>A</th>
                  </tr>
                  <tr className="bg-slate-50 text-center font-bold">
                    {Array.from({ length: 31 }).map((_, i) => (
                      <th key={i} className="border border-slate-900 p-0.5 w-3.5 font-mono text-[7.5px]">{i + 1}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {students.map((st, idx) => (
                    <tr key={st.id} className="border-b border-slate-900 text-center">
                      <td className="border border-slate-900 p-0.5 font-bold">{idx + 1}</td>
                      <td className="border border-slate-900 p-0.5 font-mono text-[8px]">{st.nisn}</td>
                      <td className="border border-slate-900 p-0.5 text-left pl-2 font-semibold uppercase truncate max-w-[170px]">
                        {st.name}
                      </td>
                      
                      {/* KOLOM TANGGAL 1-31 KOSONG */}
                      {Array.from({ length: 31 }).map((_, i) => (
                        <td key={i} className="border border-slate-900 p-0.5"></td>
                      ))}

                      {/* KOLOM REKAP H, S, I, A */}
                      <td className="border border-slate-900 p-0.5"></td>
                      <td className="border border-slate-900 p-0.5"></td>
                      <td className="border border-slate-900 p-0.5"></td>
                      <td className="border border-slate-900 p-0.5"></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* FOOTER TANDA TANGAN */}
          <div className="flex justify-between items-end text-[9px] pt-4 mt-2">
            <div className="text-center space-y-9">
              <p className="m-0 font-bold">Sekretaris Kelas / Staf TU,</p>
              <p className="m-0 font-bold underline uppercase">( ........................................... )</p>
            </div>
            <div className="text-center">
              <p className="m-0 font-bold">Keterangan Presensi:</p>
              <p className="m-0 text-slate-700 font-mono">H = Hadir &bull; S = Sakit &bull; I = Izin &bull; A = Alpa</p>
            </div>
            <div className="text-center space-y-9">
              <div>
                <p className="m-0">Bogor, ......... {selectedMonth} {selectedYear}</p>
                <p className="m-0 font-bold">Wali Kelas {selectedClass},</p>
              </div>
              <p className="m-0 font-bold underline uppercase">
                ( {waliKelasName.trim() || '...........................................'} )
              </p>
            </div>
          </div>

        </div>

      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-area, #print-area * {
            visibility: visible !important;
          }
          #print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            color: black !important;
          }
          @page {
            size: A4 landscape;
            margin: 6mm 8mm;
          }
        }
      `}</style>
    </div>
  );
}