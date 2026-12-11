import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import React from 'react';

export interface StudentRecord {
  id: string | number;
  name: string;
  nisn: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  class?: string;
  alamat?: string;
  photo_url?: string;
  foto_url?: string;
}

interface StudentCardProps {
  student: StudentRecord;
}

export default function StudentCard({ student }: StudentCardProps) {
  const schoolCfg = useSchoolSettings();
  const mainLogoUrl = schoolCfg.logo_url || "/logo/logo.png";
  
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const stempelUrl = schoolCfg.stempel_url?.startsWith("http") ? schoolCfg.stempel_url : `${origin}${schoolCfg.stempel_url || "/logo/stempel.png"}`;
  const ttdUrl = schoolCfg.ttd_kepsek_url?.startsWith("http") ? schoolCfg.ttd_kepsek_url : `${origin}${schoolCfg.ttd_kepsek_url || "/logo/tandatangan.png"}`;

  const nisnVal = student.nisn || '0000000000';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(nisnVal)}`;

  // BACA DARI PHOTO_URL ATAU FOTO_URL AGAR SELALU MUNCUL
  const displayPhoto = student.photo_url || student.foto_url || '';

  return (
    /* Skala Presisi Kartu Pelajar (8,56 cm x 5,4 cm) */
    <div className="student-card-root w-[340px] h-[214px] border-2 border-[#023c59] bg-slate-50 rounded-md overflow-hidden shadow-sm font-sans text-left flex flex-col justify-between select-none shrink-0 box-border">
      
      {/* HEADER KARTU */}
      <div className="bg-[#023c59] px-2 py-1 flex items-center justify-between text-white shrink-0">
        <img src={mainLogoUrl} width={24} height={24} alt="Logo" crossOrigin="anonymous" className="w-6 h-6 object-contain" />
        <div className="text-center space-y-0">
          <div className="text-[6.5px] font-bold text-slate-300 uppercase tracking-tight leading-tight">Yayasan Pendidikan Cendekia Nusantara</div>
          <div className="text-[11px] font-bold tracking-wide leading-tight">{schoolCfg.nama_sekolah}</div>
          <div className="text-[5px] text-slate-300 leading-tight">Jl. Cendekia Raya No. 88, Kota Bogor</div>
        </div>
        <img src={mainLogoUrl} width={24} height={24} alt="Logo" crossOrigin="anonymous" className="w-6 h-6 object-contain" />
      </div>

      {/* ISI KARTU */}
      <div className="px-2 py-1 flex gap-2 bg-slate-50 flex-1 items-start">
        {/* FOTO & QR CODE */}
        <div className="w-[68px] shrink-0 space-y-1">
          <div className="w-[68px] h-[75px] border border-slate-300 bg-slate-200 rounded overflow-hidden flex items-center justify-center">
            {displayPhoto ? (
              <img src={displayPhoto} alt={student.name} crossOrigin="anonymous" className="w-full h-full object-cover" />
            ) : (
              <span className="text-2xl text-slate-400">👤</span>
            )}
          </div>

          <div className="w-[68px] border border-slate-300 bg-white p-0.5 rounded flex items-center justify-center">
            <img src={qrUrl} alt="QR NISN" crossOrigin="anonymous" className="w-[52px] h-[52px] object-contain" />
          </div>
        </div>

        {/* DETAIL BIODATA SISWA */}
        <div className="flex-1 pl-0.5 flex flex-col justify-between h-full">
          <div>
            <div className="text-[9px] font-bold text-[#023c59] uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1">
              KARTU PELAJAR SISWA
            </div>

            <table className="w-full text-[7.5px] text-slate-900 font-bold border-collapse">
              <tbody>
                <tr>
                  <td className="w-11 text-[#023c59] py-0.2 align-top">Nama</td>
                  <td className="w-1 text-center py-0.2 align-top">:</td>
                  <td className="text-[#023c59] uppercase py-0.2 align-top truncate max-w-[115px]">{student.name || '-'}</td>
                </tr>
                <tr>
                  <td className="text-[#023c59] py-0.2 align-top">NISN</td>
                  <td className="text-center py-0.2 align-top">:</td>
                  <td className="font-mono py-0.2 align-top">{student.nisn || '-'}</td>
                </tr>
                <tr>
                  <td className="text-[#023c59] py-0.2 align-top">T.T.L</td>
                  <td className="text-center py-0.2 align-top">:</td>
                  <td className="uppercase py-0.2 align-top text-[7px]">{`${student.tempat_lahir || '-'}, ${student.tanggal_lahir || '-'}`}</td>
                </tr>
                <tr>
                  <td className="text-[#023c59] py-0.2 align-top">Kelas</td>
                  <td className="text-center py-0.2 align-top">:</td>
                  <td className="uppercase py-0.2 align-top">{student.class || '-'}</td>
                </tr>
                <tr>
                  <td className="text-[#023c59] py-0.2 align-top">Alamat</td>
                  <td className="text-center py-0.2 align-top">:</td>
                  <td className="font-normal text-slate-700 text-[6.5px] leading-tight py-0.2 align-top line-clamp-2">{student.alamat || 'Alamat belum dilengkapi.'}</td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* STEMPEL & TANDA TANGAN */}
          <div className="w-[125px] ml-auto text-center space-y-0.5 pt-0.5 pr-1">
            <div className="text-[6px] text-slate-600 leading-none">Bogor, 15 Juli 2026</div>
            <div className="text-[6px] font-bold text-[#023c59] leading-none">Kepala Sekolah</div>
            
            <div className="relative h-7 w-full flex items-center justify-center my-0">
              <img 
                src={stempelUrl} 
                alt="Stempel" 
                crossOrigin="anonymous" 
                className="w-8 h-8 object-contain absolute left-2 -top-0.5 opacity-90" 
              />
              <img 
                src={ttdUrl} 
                alt="TTD" 
                crossOrigin="anonymous" 
                className="w-11 h-7 object-contain absolute left-7 -top-1 z-10" 
              />
            </div>

            <div className="text-[6.5px] font-bold text-[#023c59] uppercase underline leading-none">
              {schoolCfg.nama_kepsek}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER STRIP */}
      <div className="flex h-2.5 text-[6.5px] font-bold shrink-0">
        <div className="bg-[#ffcc00] text-[#023c59] px-2 flex items-center">www.smacendekianusantara.sch.id</div>
        <div className="bg-[#023c59] flex-1"></div>
      </div>
    </div>
  );
}