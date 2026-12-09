'use client';

import React, { useState } from 'react';
import { Printer, ArrowLeft, Calendar, UserCheck } from 'lucide-react';
import Link from 'next/link';

export default function CetakJadwalGuruPage() {
  const [selectedTeacher, setSelectedTeacher] = useState<string>('Siti Sobariah, S.Pd');

  const handlePrint = () => {
    window.print();
  };

  // DAFTAR SELURUH GURU & JADWAL MENGAJAR RESMI INDIVIDUAL
  const teacherSchedules: Record<string, { nip: string; mapel: string; items: Array<{ day: string; time: string; subject: string; classTarget: string; color: string }> }> = {
    'Siti Sobariah, S.Pd': {
      nip: '-',
      mapel: 'Matematika Wajib, Matematika Peminatan, Biologi',
      items: [
        { day: 'SELASA', time: '06.30 - 08.30', subject: 'Matematika (Wajib)', classTarget: 'Kelas XII', color: '#ffedd5' },
        { day: 'SELASA', time: '08.30 - 09.30', subject: 'Matematika (Wajib)', classTarget: 'Kelas X', color: '#ffedd5' },
        { day: 'SELASA', time: '10.00 - 11.00', subject: 'Matematika (Wajib)', classTarget: 'Kelas XI', color: '#ffedd5' },
        { day: 'SELASA', time: '11.00 - 12.00', subject: 'Matematika (Wajib)', classTarget: 'Kelas X', color: '#ffedd5' },
        { day: 'SELASA', time: '12.30 - 13.30', subject: 'Matematika (Wajib)', classTarget: 'Kelas XI', color: '#ffedd5' },

        { day: 'RABU', time: '06.30 - 08.30', subject: 'Matematika Peminatan', classTarget: 'Kelas XII', color: '#fef9c3' },
        { day: 'RABU', time: '08.30 - 11.00', subject: 'Matematika Peminatan', classTarget: 'Kelas XI', color: '#fef9c3' },
        { day: 'RABU', time: '11.00 - 13.30', subject: 'Matematika Peminatan', classTarget: 'Kelas X', color: '#fef9c3' },

        { day: 'KAMIS', time: '06.30 - 08.30', subject: 'IPA: Biologi', classTarget: 'Kelas XII', color: '#dcfce7' },
        { day: 'KAMIS', time: '08.30 - 11.00', subject: 'IPA: Biologi', classTarget: 'Kelas X', color: '#dcfce7' },
        { day: 'KAMIS', time: '11.00 - 13.30', subject: 'IPA: Biologi', classTarget: 'Kelas XI', color: '#dcfce7' },
      ]
    },
    'Arya Azzilla, S.Pd': {
      nip: '-',
      mapel: 'Bahasa Indonesia, PKN, Bimbingan Konseling (BK)',
      items: [
        { day: 'SENIN', time: '07.30 - 08.30', subject: 'Bahasa Indonesia', classTarget: 'Kelas X', color: '#ffedd5' },
        { day: 'SENIN', time: '11.30 - 13.00', subject: 'Bahasa Indonesia', classTarget: 'Kelas XI', color: '#ffedd5' },

        { day: 'SELASA', time: '08.30 - 09.30', subject: 'Bahasa Indonesia', classTarget: 'Kelas XI', color: '#ffedd5' },
        { day: 'SELASA', time: '10.00 - 11.00', subject: 'Bahasa Indonesia', classTarget: 'Kelas XII', color: '#ffedd5' },

        { day: 'RABU', time: '07.30 - 08.30', subject: 'Bahasa Indonesia', classTarget: 'Kelas X', color: '#ffedd5' },
        { day: 'RABU', time: '10.00 - 11.00', subject: 'Bahasa Indonesia', classTarget: 'Kelas XII', color: '#ffedd5' },
        { day: 'RABU', time: '12.30 - 13.30', subject: 'Bahasa Indonesia', classTarget: 'Kelas XI', color: '#ffedd5' },

        { day: 'KAMIS', time: '06.30 - 07.30', subject: 'PKN / PPKn', classTarget: 'Kelas X', color: '#f1f5f9' },
        { day: 'KAMIS', time: '07.30 - 08.30', subject: 'PKN / PPKn', classTarget: 'Kelas XI', color: '#f1f5f9' },
        { day: 'KAMIS', time: '10.00 - 11.00', subject: 'Bimbingan Konseling (BK)', classTarget: 'Kelas XI', color: '#fae8ff' },
        { day: 'KAMIS', time: '11.00 - 12.00', subject: 'PKN / PPKn', classTarget: 'Kelas XII', color: '#f1f5f9' },
        { day: 'KAMIS', time: '12.30 - 13.30', subject: 'Bimbingan Konseling (BK)', classTarget: 'Kelas XII', color: '#fae8ff' },

        { day: 'JUMAT', time: '10.00 - 11.00', subject: 'Bimbingan Konseling (BK)', classTarget: 'Kelas XI', color: '#fae8ff' },
        { day: 'JUMAT', time: '11.00 - 12.00', subject: 'Bimbingan Konseling (BK)', classTarget: 'Kelas X', color: '#fae8ff' },
      ]
    },
    'M. Taufiq, S.Pd': {
      nip: '-',
      mapel: 'Kimia, Fisika',
      items: [
        { day: 'SELASA', time: '06.30 - 08.30', subject: 'Kimia', classTarget: 'Kelas XI', color: '#e0e7ff' },
        { day: 'SELASA', time: '08.30 - 09.30', subject: 'Kimia', classTarget: 'Kelas XII', color: '#e0e7ff' },
        { day: 'SELASA', time: '10.00 - 11.00', subject: 'Kimia', classTarget: 'Kelas X', color: '#e0e7ff' },
        { day: 'SELASA', time: '11.00 - 12.00', subject: 'Kimia', classTarget: 'Kelas XII', color: '#e0e7ff' },
        { day: 'SELASA', time: '12.30 - 13.30', subject: 'Kimia', classTarget: 'Kelas X', color: '#e0e7ff' },

        { day: 'RABU', time: '06.30 - 08.30', subject: 'Fisika', classTarget: 'Kelas XI', color: '#e0e7ff' },
        { day: 'RABU', time: '08.30 - 11.00', subject: 'Fisika', classTarget: 'Kelas X', color: '#e0e7ff' },
        { day: 'RABU', time: '11.00 - 13.30', subject: 'Fisika', classTarget: 'Kelas XII', color: '#e0e7ff' },
      ]
    },
    'Sismanto, S.Pd.': {
      nip: '3329032511900007',
      mapel: 'Bahasa Inggris',
      items: [
        { day: 'SENIN', time: '07.30 - 08.30', subject: 'Bahasa Inggris', classTarget: 'Kelas XI', color: '#fef9c3' },
        { day: 'SENIN', time: '08.30 - 10.00', subject: 'Bahasa Inggris', classTarget: 'Kelas X', color: '#fef9c3' },
        { day: 'SENIN', time: '10.00 - 11.00', subject: 'Bahasa Inggris', classTarget: 'Kelas XII', color: '#fef9c3' },

        { day: 'KAMIS', time: '07.30 - 08.30', subject: 'Bahasa Inggris', classTarget: 'Kelas X', color: '#fef9c3' },
        { day: 'KAMIS', time: '08.30 - 09.30', subject: 'Bahasa Inggris', classTarget: 'Kelas XI', color: '#fef9c3' },
        { day: 'KAMIS', time: '10.00 - 11.00', subject: 'Bahasa Inggris', classTarget: 'Kelas XII', color: '#fef9c3' },
      ]
    }
  };

  const activeTeacherData = teacherSchedules[selectedTeacher] || teacherSchedules['Siti Sobariah, S.Pd'];

  // GROUPING PER HARI UNTUK MERGE (ROWSPAN) HARI
  const groupedSchedule = activeTeacherData.items.reduce((acc: any, item) => {
    if (!acc[item.day]) {
      acc[item.day] = [];
    }
    acc[item.day].push(item);
    return acc;
  }, {});

  return (
    <div className="min-h-screen bg-slate-100/80 p-4 md:p-8 antialiased text-slate-900">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; }

        @media print {
          body * { visibility: hidden !important; }
          #print-document, #print-document * { visibility: visible !important; }
          #print-document {
            position: absolute !important; left: 0 !important; top: 0 !important;
            width: 100% !important; padding: 0 !important; margin: 0 !important;
            background: #ffffff !important; color: #000000 !important;
            border: none !important; box-shadow: none !important;
          }
          @page { size: A4 portrait; margin: 10mm 12mm; }
        }
      ` }} />

      {/* TOP CONTROL BAR (WEB ONLY) */}
      <div className="max-w-[850px] mx-auto mb-5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-3xs print:hidden">
        <div className="flex items-center gap-3">
          <Link 
            href="/dashboard/staff/jadwal" 
            className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors"
          >
            <ArrowLeft size={18} />
          </Link>
          <div>
            <h1 className="text-sm font-semibold text-slate-900 flex items-center gap-2 m-0">
              <Calendar size={16} className="text-slate-600" /> Cetak Jadwal Mengajar Per-Guru
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">SMA Cendekia Nusantara • TA 2026/2027</p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* SELECTOR NAMA GURU */}
          <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-xl px-3 h-9">
            <UserCheck size={14} className="text-slate-500 shrink-0" />
            <select 
              value={selectedTeacher} 
              onChange={(e: any) => setSelectedTeacher(e.target.value)}
              className="bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer truncate max-w-[200px]"
            >
              {Object.keys(teacherSchedules).map((name) => (
                <option key={name} value={name}>{name}</option>
              ))}
            </select>
          </div>

          <button
            onClick={handlePrint}
            className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal flex items-center gap-2 cursor-pointer transition-colors shadow-3xs border-none"
          >
            <Printer size={15} /> Cetak (PDF)
          </button>
        </div>
      </div>

      {/* DOKUMEN SIAP CETAK (A4 PORTRAIT) (#print-document) */}
      <div id="print-document" className="max-w-[850px] mx-auto bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-slate-900">
        
        {/* HEADER DOKUMEN CETAK */}
        <div className="border-b-2 border-slate-900 pb-3 mb-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-[10px] font-bold tracking-widest text-slate-500 uppercase m-0">SMA CENDEKIA NUSANTARA</p>
              <h1 className="text-lg font-extrabold uppercase text-slate-900 tracking-tight m-0">JADWAL MENGAJAR GURU / PENDIDIK</h1>
              <p className="text-xs font-medium text-slate-600 m-0 mt-0.5">Tahun Ajaran 2026/2027 • Semester Ganjil</p>
            </div>
            <div className="text-right">
              <span className="inline-block border-2 border-slate-900 px-3 py-1 bg-slate-50 text-slate-900 font-extrabold text-xs uppercase rounded">
                GURU PENGAJAR
              </span>
            </div>
          </div>
        </div>

        {/* INFORMASI PROFILE GURU */}
        <div className="bg-slate-50 border border-slate-300 rounded-lg p-3 mb-4 text-xs font-medium grid grid-cols-2 gap-2">
          <div>
            <p className="m-0 text-slate-500 text-[10px] uppercase font-bold">NAMA GURU / PENDIDIK</p>
            <p className="m-0 text-slate-900 font-bold text-sm">{selectedTeacher}</p>
          </div>
          <div>
            <p className="m-0 text-slate-500 text-[10px] uppercase font-bold">MATA PELAJARAN YANG DIAMPU</p>
            <p className="m-0 text-slate-900 font-bold text-xs">{activeTeacherData.mapel}</p>
          </div>
        </div>

        {/* TABEL MODEL DOSEN/GURU LINIER */}
        <table className="w-full border-collapse border-2 border-slate-900 text-xs text-slate-900 mb-6">
          <thead>
            <tr className="bg-slate-300 text-slate-900 font-bold border-b-2 border-slate-900 text-[11px] uppercase tracking-wide">
              <th className="border-r-2 border-slate-900 py-2.5 px-3 w-28 text-center">HARI</th>
              <th className="border-r-2 border-slate-900 py-2.5 px-3 w-32 text-center">JAM OPERASIONAL</th>
              <th className="border-r-2 border-slate-900 py-2.5 px-3 text-left">MATA PELAJARAN</th>
              <th className="py-2.5 px-3 text-center w-32">ROMBEL KELAS</th>
            </tr>
          </thead>
          <tbody>
            {Object.keys(groupedSchedule).map((day) => {
              const items = groupedSchedule[day];
              return items.map((row: any, idx: number) => (
                <tr key={`${day}-${idx}`} style={{ backgroundColor: row.color }} className="border-b border-slate-800">
                  {/* MERGED HARI (ROWSPAN) */}
                  {idx === 0 && (
                    <td 
                      rowSpan={items.length} 
                      className="border-r-2 border-slate-900 font-bold text-center align-middle bg-white text-slate-900 text-sm tracking-wider uppercase"
                    >
                      {day}
                    </td>
                  )}

                  {/* JAM */}
                  <td className="border-r-2 border-slate-900 py-2 px-3 text-center font-mono font-bold text-[11px]">
                    {row.time}
                  </td>

                  {/* MAPEL */}
                  <td className="border-r-2 border-slate-900 py-2 px-3 font-bold text-[11.5px]">
                    {row.subject}
                  </td>

                  {/* KELAS TARGET */}
                  <td className="py-2 px-3 text-center font-extrabold text-[11.5px] uppercase">
                    {row.classTarget}
                  </td>
                </tr>
              ));
            })}
          </tbody>
        </table>

        {/* TANDA TANGAN KEPALA SEKOLAH */}
        <div className="flex justify-between items-end text-xs font-serif pt-2">
          <div className="text-slate-600 font-sans text-[10px]">
            <p className="m-0">* Harap mengajar tepat waktu sesuai jam yang ditentukan.</p>
            <p className="m-0">* Apabila berhalangan hadir, wajib melapor ke Bagian Kurikulum.</p>
          </div>

          <div className="text-center w-52 font-sans">
            <p className="m-0 text-slate-700">Bogor, 9 Juli 2026</p>
            <p className="font-bold m-0 text-slate-900 mt-0.5">Kepala SMA Cendekia Nusantara,</p>
            <div className="h-14"></div>
            <p className="font-bold underline m-0 text-slate-900">Drs. H. Ahmad Fauzan, M.Pd.</p>
            <p className="text-[9px] text-slate-500 m-0 font-mono">NIP. 19850714 201001 1 003</p>
          </div>
        </div>

      </div>
    </div>
  );
}