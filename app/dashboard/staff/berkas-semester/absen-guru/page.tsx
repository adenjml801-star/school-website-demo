'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Printer, UserCheck, Calendar, Loader2, ArrowLeft } from 'lucide-react';
import Link from 'next/link';

const BULAN_INDONESIA = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

interface TeacherRecord {
  id: string;
  name: string;
  nip?: string;
  nik?: string;
  mapel?: string;
  jabatan?: string;
  is_kepsek?: boolean;
}

// Data Dummy Fallback jika database Supabase belum terisi / nama tabel beda
const DUMMY_TEACHERS: TeacherRecord[] = [
  { id: '1', name: 'Drs. H. Ahmad Fauzan, M.Pd.', nip: '19850714 201001 1 003', mapel: 'Kepala Sekolah / Matematika', jabatan: 'Kepala Sekolah' },
  { id: '2', name: 'Ahmad Fauzi, S.Pd', nip: '19880312 201402 1 005', mapel: 'Bahasa Indonesia', jabatan: 'Wakasek Kurikulum' },
  { id: '3', name: 'Siti Nurhaliza, S.Si', nip: '19910520 201803 2 008', mapel: 'Fisika & Biologi', jabatan: 'Guru Pengajar' },
  { id: '4', name: 'Budi Santoso, S.Kom', nip: '19931104 202001 1 012', mapel: 'Informatika / IT', jabatan: 'Koor Sarpras' },
  { id: '5', name: 'Dewi Lestari, S.Pd', nip: '19950218 202203 2 015', mapel: 'Bahasa Inggris', jabatan: 'Guru Pengajar' },
  { id: '6', name: 'Rahmat Hidayat, S.Ag', nip: '19870909 201201 1 007', mapel: 'PAI & Budi Pekerti', jabatan: 'Wakasek Kesiswaan' },
  { id: '7', name: 'Rina Marlina, S.Pd', nip: '19960411 202301 2 019', mapel: 'Sejarah Indonesia', jabatan: 'Guru Pengajar' },
  { id: '8', name: 'Hendrik Pratama, S.Or', nip: '19940825 202102 1 014', mapel: 'PJOK / Olahraga', jabatan: 'Guru Pengajar' }
];

export default function AbsenGuruFolderPage() {
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<string>('Agustus');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  
  const [kepsekInfo, setKepsekInfo] = useState<{ name: string; nip: string }>({
    name: 'Drs. H. Ahmad Fauzan, M.Pd.',
    nip: '19850714 201001 1 003'
  });

  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      // 1. Coba tarik dari tabel 'teacher'
      let { data, error } = await supabase
        .from('teacher')
        .select('*')
        .order('name', { ascending: true });

      // 2. Jika gagal atau kosong, coba tarik dari tabel 'teachers' (pakai 's')
      if ((error || !data || data.length === 0)) {
        const resPlural = await supabase
          .from('teachers')
          .select('*')
          .order('name', { ascending: true });
        
        if (!resPlural.error && resPlural.data && resPlural.data.length > 0) {
          data = resPlural.data;
          error = null;
        }
      }

      // 3. Olah data jika ketemu di Supabase
      if (!error && data && data.length > 0) {
        const formatted: TeacherRecord[] = data.map((t: any) => ({
          id: t.id,
          name: t.name || t.nama || t.full_name || 'Nama Guru',
          nip: t.nip || t.nik || t.nuptk || '-',
          nik: t.nik || t.nip || '-',
          mapel: t.mapel || t.mata_pelajaran || 'Guru Pengajar',
          jabatan: t.jabatan,
          is_kepsek: t.is_kepsek
        }));

        setTeachers(formatted);

        const foundKepsek = formatted.find(t => 
          (t.jabatan && t.jabatan.toLowerCase().includes('kepala')) || 
          (t.jabatan && t.jabatan.toLowerCase().includes('kepsek')) ||
          t.is_kepsek === true
        );

        if (foundKepsek) {
          setKepsekInfo({ name: foundKepsek.name, nip: foundKepsek.nip || '-' });
        } else {
          setKepsekInfo({ name: formatted[0].name, nip: formatted[0].nip || '-' });
        }
      } else {
        // Fallback jika database Supabase belum ada isinya
        setTeachers(DUMMY_TEACHERS);
        setKepsekInfo({ name: DUMMY_TEACHERS[0].name, nip: DUMMY_TEACHERS[0].nip || '-' });
      }
    } catch (err) {
      console.error('Menggunakan data guru fallback:', err);
      setTeachers(DUMMY_TEACHERS);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased select-none font-normal text-left">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }

        @media print {
          body * { visibility: hidden !important; }
          #print-area, #print-area * { visibility: visible !important; }
          #print-area {
            position: absolute !important; left: 0 !important; top: 0 !important;
            width: 100% !important; padding: 0 !important; margin: 0 !important;
            background: #ffffff !important; color: #000000 !important;
          }
          @page { size: A4 landscape; margin: 6mm 8mm; }
        }
      ` }} />

      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* NAVBAR BACK & TOOLBAR */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link 
              href="/dashboard/staff/berkas-semester" 
              className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors no-underline"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-base text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
                <UserCheck className="text-emerald-600 w-4 h-4 stroke-[1.5]" /> Cetak Presensi Kehadiran Guru (31 Hari)
              </h1>
              <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
                Folder Dokumen Fisik: Format matriks presensi harian piket guru A4 Landscape.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 h-9 rounded-xl text-xs font-normal">
              <Calendar size={14} className="text-slate-400" />
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-slate-800 outline-none cursor-pointer font-normal"
              >
                {BULAN_INDONESIA.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
              <select 
                value={selectedYear} 
                onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                className="bg-transparent text-slate-800 outline-none cursor-pointer font-normal"
              >
                <option value={2026}>2026</option>
                <option value={2027}>2027</option>
              </select>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-none shadow-3xs"
            >
              <Printer size={14} /> Cetak Lembar Presensi (PDF)
            </button>
          </div>
        </div>

        {/* SCREEN PREVIEW */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs text-center">
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
          ) : (
            <p className="text-xs text-slate-600 m-0">
              Menampilkan <strong>{teachers.length} Guru & Staf</strong> untuk periode <strong>{selectedMonth} {selectedYear}</strong>. Siap dicetak dalam format A4 Landscape.
            </p>
          )}
        </div>

      </div>

      {/* PRINT AREA A4 LANDSCAPE */}
      <div id="print-area" className="bg-white p-4">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
          <div>
            <h4 style={{ fontSize: '10px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0, letterSpacing: '0.05em' }}>
              YAYASAN PENDIDIKAN ISLAM DARUSALAM
            </h4>
            <h1 style={{ fontSize: '15px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0, lineHeight: 1.2 }}>
              LEMBAR REKAPITULASI PRESENSI KEHADIRAN GURU & STAF (MANUAL)
            </h1>
            <p style={{ fontSize: '9px', fontStyle: 'italic', color: '#475569', margin: 0 }}>
              Dokumen Presensi Fisik Piket Harian Guru &mdash; Semester Genap T.A. 2026/2027
            </p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <span style={{ fontSize: '9px', fontFamily: 'monospace', border: '1px solid #000', padding: '2px 6px', borderRadius: '4px', fontWeight: 'bold' }}>
              FORM: TU-ABG-2026
            </span>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', fontSize: '9.5px', padding: '4px 0', marginBottom: '8px', borderTop: '1px solid #000', borderBottom: '1px solid #000' }}>
          <div>
            <p style={{ margin: 0 }}>Satuan Pendidikan : <strong>SMA Cendekia Nusantara</strong></p>
            <p style={{ margin: 0 }}>Jumlah Guru/Staf : <strong>{teachers.length} Pegawai</strong></p>
          </div>
          <div>
            <p style={{ margin: 0 }}>Bulan / Periode : <strong>{selectedMonth} {selectedYear}</strong></p>
            <p style={{ margin: 0 }}>Petugas Piket : <strong>...........................................</strong></p>
          </div>
          <div style={{ textAlign: 'right' }}>
            <p style={{ margin: 0 }}>Kepala Sekolah : <strong>{kepsekInfo.name}</strong></p>
            <p style={{ margin: 0 }}>Tanggal Cetak : <strong>{new Date().getDate()} {selectedMonth} {selectedYear}</strong></p>
          </div>
        </div>

        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8px', color: '#000' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9', textAlign: 'center', fontWeight: 'bold' }}>
              <th style={{ border: '1px solid #000', padding: '3px', width: '22px' }} rowSpan={2}>NO</th>
              <th style={{ border: '1px solid #000', padding: '3px', width: '75px' }} rowSpan={2}>NIP / NIK</th>
              <th style={{ border: '1px solid #000', padding: '3px', textAlign: 'left', minWidth: '150px' }} rowSpan={2}>NAMA LENGKAP GURU</th>
              <th style={{ border: '1px solid #000', padding: '2px' }} colSpan={31}>TANGGAL (1 &hellip; 31)</th>
              <th style={{ border: '1px solid #000', padding: '2px', width: '14px', backgroundColor: '#f8fafc' }} rowSpan={2}>H</th>
              <th style={{ border: '1px solid #000', padding: '2px', width: '14px', backgroundColor: '#f8fafc' }} rowSpan={2}>S</th>
              <th style={{ border: '1px solid #000', padding: '2px', width: '14px', backgroundColor: '#f8fafc' }} rowSpan={2}>I</th>
              <th style={{ border: '1px solid #000', padding: '2px', width: '14px', backgroundColor: '#f8fafc' }} rowSpan={2}>A</th>
            </tr>
            <tr style={{ backgroundColor: '#f8fafc', textAlign: 'center', fontWeight: 'bold' }}>
              {Array.from({ length: 31 }).map((_, i) => (
                <th key={i} style={{ border: '1px solid #000', padding: '1px', width: '12px', fontFamily: 'monospace', fontSize: '7.5px' }}>{i + 1}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {teachers.map((t, idx) => (
              <tr key={t.id} style={{ textAlign: 'center' }}>
                <td style={{ border: '1px solid #000', padding: '3px', fontWeight: 'bold' }}>{idx + 1}</td>
                <td style={{ border: '1px solid #000', padding: '3px', fontFamily: 'monospace' }}>{t.nip || t.nik || '-'}</td>
                <td style={{ border: '1px solid #000', padding: '3px', textAlign: 'left', textTransform: 'uppercase', fontWeight: '600' }}>{t.name}</td>
                {Array.from({ length: 31 }).map((_, i) => (
                  <td key={i} style={{ border: '1px solid #000', padding: '2px' }}></td>
                ))}
                <td style={{ border: '1px solid #000', padding: '2px' }}></td>
                <td style={{ border: '1px solid #000', padding: '2px' }}></td>
                <td style={{ border: '1px solid #000', padding: '2px' }}></td>
                <td style={{ border: '1px solid #000', padding: '2px' }}></td>
              </tr>
            ))}
          </tbody>
        </table>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', fontSize: '9px', marginTop: '14px' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontWeight: 'bold' }}>Petugas Guru Piket,</p>
            <div style={{ height: '35px' }}></div>
            <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline', textTransform: 'uppercase' }}>( ........................................... )</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0, fontWeight: 'bold' }}>Keterangan Presensi:</p>
            <p style={{ margin: 0, color: '#334155', fontFamily: 'monospace' }}>H = Hadir &bull; S = Sakit &bull; I = Izin &bull; A = Alpa</p>
          </div>
          <div style={{ textAlign: 'center' }}>
            <p style={{ margin: 0 }}>Bogor, ......... {selectedMonth} {selectedYear}</p>
            <p style={{ margin: 0, fontWeight: 'bold' }}>Kepala SMA Cendekia Nusantara,</p>
            <div style={{ height: '35px' }}></div>
            <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline' }}>( {kepsekInfo.name} )</p>
            {kepsekInfo.nip && kepsekInfo.nip !== '-' && (
              <p style={{ margin: '1px 0 0 0', fontSize: '8px' }}>NIP. {kepsekInfo.nip}</p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}