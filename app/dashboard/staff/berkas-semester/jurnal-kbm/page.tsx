'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Printer, BookOpen, Calendar, Users, Loader2, ArrowLeft, UserCheck } from 'lucide-react';
import Link from 'next/link';

const BULAN_INDONESIA = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
];

interface TeacherRecord {
  id: string;
  name: string;
  nip?: string;
  mapel?: string;
  jabatan?: string;
  is_kepsek?: boolean;
}

const DUMMY_TEACHERS: TeacherRecord[] = [
  { id: '1', name: 'Irsyadul Ibad, S.Pd', nip: '19830911 202321 1 003', mapel: 'Matematika' },
  { id: '2', name: 'Ahmad Fauzi, S.Pd', nip: '19880312 201402 1 005', mapel: 'Bahasa Indonesia' },
  { id: '3', name: 'Siti Nurhaliza, S.Si', nip: '19910520 201803 2 008', mapel: 'Fisika' },
  { id: '4', name: 'Budi Santoso, S.Kom', nip: '19931104 202001 1 012', mapel: 'Informatika' },
  { id: '5', name: 'Dewi Lestari, S.Pd', nip: '19950218 202203 2 015', mapel: 'Bahasa Inggris' }
];

export default function JurnalKBMFolderPage() {
  const [loading, setLoading] = useState(true);
  const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  
  // Pengaturan Filter
  const [selectedClass, setSelectedClass] = useState<'X' | 'XI' | 'XII'>('X');
  const [selectedSemester, setSelectedSemester] = useState<string>('II');
  const [selectedMonth, setSelectedMonth] = useState<string>('Agustus');
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [tahunAjaran, setTahunAjaran] = useState<string>('2026/2027');

  // State Kepala Sekolah
  const [kepsekInfo, setKepsekInfo] = useState<{ name: string; nip: string }>({
    name: 'Drs. H. Ahmad Fauzan, M.Pd.',
    nip: '19850714 201001 1 003'
  });

  // Fetch Data Induk Guru
  useEffect(() => {
    fetchTeachers();
  }, []);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      let { data, error } = await supabase
        .from('teacher')
        .select('*')
        .order('name', { ascending: true });

      if (error || !data || data.length === 0) {
        const resPlural = await supabase
          .from('teachers')
          .select('*')
          .order('name', { ascending: true });
        
        if (!resPlural.error && resPlural.data && resPlural.data.length > 0) {
          data = resPlural.data;
          error = null;
        }
      }

      if (!error && data && data.length > 0) {
        const formatted: TeacherRecord[] = data.map((t: any) => ({
          id: t.id,
          name: t.name || t.nama || t.full_name || 'Nama Guru',
          nip: t.nip || t.nik || t.nuptk || '-',
          mapel: t.mapel || t.mata_pelajaran || '',
          jabatan: t.jabatan,
          is_kepsek: t.is_kepsek
        }));

        setTeachers(formatted);
        setSelectedTeacherId(formatted[0].id);

        // Set Kepsek
        const foundKepsek = formatted.find(t => 
          (t.jabatan && t.jabatan.toLowerCase().includes('kepala')) || t.is_kepsek === true
        );
        if (foundKepsek) {
          setKepsekInfo({ name: foundKepsek.name, nip: foundKepsek.nip || '-' });
        }
      } else {
        setTeachers(DUMMY_TEACHERS);
        setSelectedTeacherId(DUMMY_TEACHERS[0].id);
      }
    } catch (err) {
      setTeachers(DUMMY_TEACHERS);
      setSelectedTeacherId(DUMMY_TEACHERS[0].id);
    } finally {
      setLoading(false);
    }
  };

  const selectedTeacher = teachers.find(t => t.id === selectedTeacherId) || teachers[0] || DUMMY_TEACHERS[0];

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
          @page { size: A4 portrait; margin: 8mm 10mm; }
        }
      ` }} />

      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* TOOLBAR NAVIGASI & KONTROL */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link 
              href="/dashboard/staff/berkas-semester" 
              className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors no-underline"
            >
              <ArrowLeft size={18} />
            </Link>
            <div>
              <h1 className="text-base text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
                <BookOpen className="text-amber-600 w-4 h-4 stroke-[1.5]" /> Jurnal Harian Guru (Kurikulum Merdeka)
              </h1>
              <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
                Format Cetak Buku Agenda KBM Deep Learning SMA Cendekia Nusantara.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* PILIH GURU */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 h-9 rounded-xl text-xs font-normal">
              <UserCheck size={14} className="text-slate-400" />
              <select 
                value={selectedTeacherId} 
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="bg-transparent text-slate-800 outline-none cursor-pointer font-medium max-w-[180px] truncate"
              >
                {teachers.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>

            {/* PILIH KELAS & SEMESTER */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 h-9 rounded-xl text-xs font-normal">
              <Users size={14} className="text-slate-400" />
              <select 
                value={selectedClass} 
                onChange={(e) => setSelectedClass(e.target.value as any)}
                className="bg-transparent text-slate-800 outline-none cursor-pointer font-medium"
              >
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
              </select>
              <span>/</span>
              <select 
                value={selectedSemester} 
                onChange={(e) => setSelectedSemester(e.target.value)}
                className="bg-transparent text-slate-800 outline-none cursor-pointer font-medium"
              >
                <option value="I">Smtr I</option>
                <option value="II">Smtr II</option>
              </select>
            </div>

            {/* PILIH BULAN */}
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 px-3 h-9 rounded-xl text-xs font-normal">
              <Calendar size={14} className="text-slate-400" />
              <select 
                value={selectedMonth} 
                onChange={(e) => setSelectedMonth(e.target.value)}
                className="bg-transparent text-slate-800 outline-none cursor-pointer font-medium"
              >
                {BULAN_INDONESIA.map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => window.print()}
              className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-none shadow-3xs shrink-0"
            >
              <Printer size={14} /> Cetak Jurnal (PDF)
            </button>
          </div>
        </div>

        {/* SCREEN PREVIEW */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs text-center">
          {loading ? (
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-400" />
          ) : (
            <p className="text-xs text-slate-600 m-0">
              Pratinjau Jurnal Harian Guru: <strong>{selectedTeacher?.name}</strong> &bull; Kelas {selectedClass} / Semester {selectedSemester} &bull; Periode <strong>{selectedMonth} {selectedYear}</strong>
            </p>
          )}
        </div>

      </div>

      {/* AREA DOKUMEN CETAK KERTAS PDF (#print-area) */}
      <div id="print-area" className="bg-white p-2">
        
        {/* JUDUL DOKUMEN */}
        <div style={{ textAlign: 'center', marginBottom: '16px' }}>
          <h2 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0, fontFamily: 'serif' }}>
            JURNAL HARIAN GURU KURIKULUM MERDEKA (Deep Learning)
          </h2>
          <h1 style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', margin: '2px 0 0 0', fontFamily: 'serif' }}>
            SMA CENDEKIA NUSANTARA
          </h1>
          <p style={{ fontSize: '10px', fontWeight: 'bold', margin: '2px 0 0 0', fontFamily: 'serif' }}>
            TP {tahunAjaran}
          </p>
        </div>

        {/* METADATA BARIS ATAS */}
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10px', marginBottom: '8px', fontFamily: 'sans-serif' }}>
          <div>
            <div style={{ display: 'flex', gap: '8px', marginBottom: '2px' }}>
              <span style={{ width: '90px' }}>Nama Guru</span>
              <span>: <strong>{selectedTeacher?.name}</strong></span>
            </div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span style={{ width: '90px' }}>Kelas/Semester</span>
              <span>: <strong>{selectedClass} / {selectedSemester}</strong></span>
            </div>
          </div>
          <div>
            <div style={{ display: 'flex', gap: '8px' }}>
              <span>Bulan:</span>
              <span style={{ fontWeight: 'bold', minWidth: '100px', borderBottom: '1px dotted #000' }}>{selectedMonth} {selectedYear}</span>
            </div>
          </div>
        </div>

        {/* TABEL JURNAL HARIAN */}
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px', fontFamily: 'sans-serif', color: '#000' }}>
          <thead>
            <tr style={{ textAlign: 'center', fontWeight: 'bold', backgroundColor: '#ffffff' }}>
              <th style={{ border: '1.5px solid #000', padding: '5px', width: '25px' }}>NO</th>
              <th style={{ border: '1.5px solid #000', padding: '5px', width: '90px' }}>HARI & TANGGAL</th>
              <th style={{ border: '1.5px solid #000', padding: '5px', width: '45px' }}>JAM</th>
              <th style={{ border: '1.5px solid #000', padding: '5px', width: '85px' }}>MAPEL</th>
              <th style={{ border: '1.5px solid #000', padding: '5px' }}>TUJUAN PEMBELAJARAN</th>
              <th style={{ border: '1.5px solid #000', padding: '5px', width: '210px' }}>Materi</th>
              <th style={{ border: '1.5px solid #000', padding: '5px', width: '45px' }}>KET</th>
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: 15 }).map((_, idx) => (
              <tr key={idx} style={{ height: '24px' }}>
                <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'center' }}></td>
                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
                <td style={{ border: '1px solid #000', padding: '4px' }}></td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* FOOTER TANDA TANGAN */}
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '20px', fontSize: '10px', fontFamily: 'sans-serif' }}>
          <div style={{ textAlign: 'center', width: '220px' }}>
            <p style={{ margin: 0 }}>Mengetahui,</p>
            <p style={{ margin: 0 }}>Kepala SMA CENDEKIA NUSANTARA</p>
            <div style={{ height: '55px' }}></div>
            <p style={{ margin: 0, fontWeight: 'bold' }}>{kepsekInfo.name}</p>
            <p style={{ margin: '1px 0 0 0', fontSize: '9px' }}>NIP. {kepsekInfo.nip}</p>
          </div>

          <div style={{ textAlign: 'center', width: '220px' }}>
            <p style={{ margin: 0 }}>Bogor, ......... {selectedMonth} {selectedYear}</p>
            <p style={{ margin: 0 }}>Guru Pengajar</p>
            <div style={{ height: '55px' }}></div>
            <p style={{ margin: 0, fontWeight: 'bold' }}>{selectedTeacher?.name}</p>
            <p style={{ margin: '1px 0 0 0', fontSize: '9px' }}>
              {selectedTeacher?.nip && selectedTeacher.nip !== '-' ? `NIPPPK. ${selectedTeacher.nip}` : 'NIP. -'}
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}