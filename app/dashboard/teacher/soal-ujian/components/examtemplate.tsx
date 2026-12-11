import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import React from 'react';

export interface ExamHeaderData {
  subject: string;
  class_grade: string;
  exam_type: string;
  teacher_name: string;
}

interface ExamTemplateProps {
  data: ExamHeaderData;
}

// Memanggil langsung dari folder public Next.js
const (schoolCfg.kop_surat_url || "/logo/kop.png") = "/logo/kop.png"; 

export default function ExamTemplate({ data }: ExamTemplateProps) {
  const schoolCfg = useSchoolSettings();
  return (
    <div 
      className="bg-white border border-slate-300 shadow-lg mx-auto print:border-none print:shadow-none"
      style={{
        width: '210mm', 
        minHeight: '297mm',
        padding: '10mm 20mm 20mm 20mm', // Margin atas rapat & rapi
        fontFamily: 'Arial, sans-serif',
        color: '#000000',
        backgroundColor: '#ffffff',
        lineHeight: '1.3',
        boxSizing: 'border-box'
      }}
    >
      {/* 1. KOP SURAT SINGLE IMAGE BANNER */}
      <div style={{ width: '100%', marginBottom: '8px' }}>
        <img 
          src={(schoolCfg.kop_surat_url || "/logo/kop.png")} 
          style={{ width: '100%', height: 'auto', display: 'block' }} 
          alt="Kop Surat Resmi SMA Cendekia Nusantara"
        />
      </div>

      {/* 2. JUDUL UTAMA UJIAN */}
      <div style={{ textAlign: 'center', fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '10px' }}>
        LEMBAR SOAL {data.exam_type || 'UJIAN'} SEMESTER<br />
        TAHUN AJARAN 2026/2027
      </div>

      {/* 3. TABEL IDENTITAS MATA PELAJARAN (JARAK DIRAPATKAN) */}
      <table 
        width="100%" 
        border={0} 
        cellSpacing={0} 
        cellPadding={2} 
        style={{ 
          width: '100%', 
          borderCollapse: 'collapse', 
          fontSize: '11px', 
          marginBottom: '12px' 
        }}
      >
        <tbody>
          <tr>
            <td width="18%" style={{ fontWeight: 'bold', padding: '2px 4px' }}>Mata Pelajaran</td>
            <td width="32%" style={{ padding: '2px 4px' }}>: {data.subject || '-'}</td>
            <td width="18%" style={{ fontWeight: 'bold', padding: '2px 4px' }}>Kelas / Rombel</td>
            <td width="32%" style={{ padding: '2px 4px' }}>: Kelas {data.class_grade || '-'}</td>
          </tr>
          <tr>
            <td style={{ fontWeight: 'bold', padding: '2px 4px' }}>Guru Pengampu</td>
            <td style={{ padding: '2px 4px' }}>: {data.teacher_name || '-'}</td>
            <td style={{ fontWeight: 'bold', padding: '2px 4px' }}>Nama Siswa</td>
            <td style={{ padding: '2px 4px', color: '#94a3b8', fontStyle: 'italic' }}>: ..........................................</td>
          </tr>
        </tbody>
      </table>

      {/* 4. PETUNJUK UMUM */}
      <div style={{ fontSize: '10px', border: '1px dashed #000000', padding: '8px', marginBottom: '16px', backgroundColor: '#fafafa' }}>
        <strong>PETUNJUK UMUM:</strong>
        <ol style={{ margin: '3px 0 0 15px', padding: 0 }}>
          <li>Awali ujian dengan berdoa kepada Tuhan Yang Maha Esa.</li>
          <li>Tuliskan nama dan nomor peserta Anda pada kolom identitas yang disediakan di atas.</li>
          <li>Periksa dan bacalah soal-soal dengan teliti sebelum Anda menjawabnya.</li>
          <li>Dilarang bekerja sama atau menggunakan gawai (HP) selama ujian berlangsung.</li>
        </ol>
      </div>

      {/* 5. AREA PRATINJAU SOAL (KOSONG SIAP NGETIK) */}
      <div style={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: '10px', borderBottom: '1px solid #000000', paddingBottom: '3px' }}>
        I. Pilihlah salah satu jawaban yang paling tepat dengan memberi tanda silang (X)!
      </div>

      <table width="100%" border={0} cellSpacing={0} cellPadding={2} style={{ width: '100%', fontSize: '11px', marginBottom: '20px' }}>
        <tbody>
          <tr>
            <td width="20" valign="top" align="left" style={{ fontWeight: 'bold' }}>1.</td>
            <td valign="top">&nbsp;</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}