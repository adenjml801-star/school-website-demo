import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import React from 'react';

export interface TeacherRecord {
  id: string | number;
  name: string;
  nip?: string;
  position?: string;
  subject?: string;
  phone?: string;
  nomor_telepon?: string;
  email?: string;
  alamat?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  photo_url?: string;
  foto_url?: string;
  avatar_url?: string;
}

interface TeacherCardProps {
  teacher: TeacherRecord;
  side?: 'front' | 'back';
}

export function TeacherCard({ teacher, side = 'front' }: TeacherCardProps) {
  const origin = typeof window !== 'undefined' ? window.location.origin : '';
  const schoolCfg = useSchoolSettings();
  const mainLogoUrl = schoolCfg.logo_url?.startsWith("http") ? schoolCfg.logo_url : `${origin}${schoolCfg.logo_url || "/logo/logo.png"}`;
  const stempelUrl = schoolCfg.stempel_url?.startsWith("http") ? schoolCfg.stempel_url : `${origin}${schoolCfg.stempel_url || "/logo/stempel.png"}`;
  const ttdUrl = schoolCfg.ttd_kepsek_url?.startsWith("http") ? schoolCfg.ttd_kepsek_url : `${origin}${schoolCfg.ttd_kepsek_url || "/logo/tandatangan.png"}`;

  const qrData = teacher.nip || `GURU-${teacher.id}`;
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(qrData)}`;
  const displayPhoto = teacher.photo_url || teacher.foto_url || teacher.avatar_url || '';
  const displayPhone = teacher.phone || teacher.nomor_telepon || '-';

  const ttlText = (teacher.tempat_lahir || teacher.tanggal_lahir)
    ? `${teacher.tempat_lahir || ''}${teacher.tempat_lahir && teacher.tanggal_lahir ? ', ' : ''}${teacher.tanggal_lahir || ''}`
    : '-';

  // Format Nomor ID/NIP Rapi
  const getFormattedId = () => {
    if (teacher.nip && teacher.nip !== '-' && teacher.nip.trim() !== '') {
      return teacher.nip.trim();
    }
    const cleanId = String(teacher.id).replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
    return cleanId.length > 12 ? cleanId.slice(0, 16) : `3201.${cleanId.slice(0, 4)}.${cleanId.slice(4, 8) || '0001'}`;
  };

  const displayIdNumber = getFormattedId();

  // SISI DEPAN (FRONT SIDE - FOTO DIPERKECIL & UTUH)
  if (side === 'front') {
    return (
      <div className="teacher-card-front w-[214px] h-[340px] bg-[#eef2f6] rounded-[22px] overflow-hidden shadow-2xl font-sans text-left flex flex-col justify-between select-none shrink-0 box-border relative border border-slate-300">
        
        {/* ========================================================= */}
        {/* BAGIAN ATAS: BANNER BIRU & FOTO PROPOSIONAL DI TENGAH      */}
        {/* ========================================================= */}
        <div className="h-[205px] w-full relative bg-[#0b5394] overflow-hidden shrink-0">
          
          {/* SVG SWOOSH & GELOMBANG KURVA BAWAH */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none z-0" viewBox="0 0 214 205">
            {/* Watermark Teks Belakang */}
            <g fill="#ffffff" opacity="0.04" fontSize="16" fontWeight="900">
              <text x="10" y="70">CENDEKIA</text>
              <text x="30" y="115">PENDIDIK</text>
              <text x="10" y="160">CENDEKIA</text>
            </g>

            {/* Aksen Lengkungan Merah Kanan Atas */}
            <path d="M 140 0 C 170 30, 200 30, 214 10 L 214 0 Z" fill="#d92525" />
            <path d="M 125 0 C 160 45, 200 45, 214 22 L 214 0 Z" fill="none" stroke="#ffffff" strokeWidth="3.5" opacity="0.9" />
            <path d="M 145 0 C 175 35, 205 35, 214 15 L 214 0 Z" fill="none" stroke="#d92525" strokeWidth="4.5" />

            {/* Gelombang Kurva Bawah Simetris */}
            <path d="M 0 175 Q 107 220 214 175 L 214 205 L 0 205 Z" fill="#062e54" />
            <path d="M 0 165 Q 107 210 214 165 L 214 0 L 0 0 Z" fill="#0b5394" />
          </svg>

          {/* LUBANG TALI LANYARD */}
          <div className="absolute top-2 left-1/2 -translate-x-1/2 w-14 h-3 bg-slate-200/90 rounded-full border border-slate-400/60 shadow-inner z-20 flex items-center justify-center">
            <div className="w-10 h-1.5 bg-slate-400/40 rounded-full" />
          </div>

          {/* LOGO & NAMA SEKOLAH (KIRI ATAS) */}
          <div className="absolute top-7 left-3.5 z-20 flex items-center gap-1.5">
            <div className="w-5.5 h-5.5 rounded-md bg-white/10 p-0.5 flex items-center justify-center border border-white/20 shrink-0">
              <img 
                src={mainLogoUrl} 
                alt="Logo" 
                crossOrigin="anonymous" 
                className="w-full h-full object-contain"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "/logo/logo.png";
                }}
              />
            </div>
            <div className="flex flex-col leading-none text-white">
              <span className="text-[8.5px] font-black tracking-wider">{schoolCfg.nama_sekolah}</span>
              <span className="text-[5px] font-medium text-slate-200 tracking-tight">BOGOR • INDONESIA</span>
            </div>
          </div>

          {/* FOTO GURU (POSISI PROPORSI DIPERKECIL & AKURAT) */}
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[130px] h-[155px] z-10 flex items-end justify-center overflow-hidden pb-0.5">
            {displayPhoto ? (
              <img 
                src={displayPhoto} 
                alt={teacher.name} 
                crossOrigin="anonymous" 
                className="h-full w-auto max-w-full object-contain object-bottom drop-shadow-md" 
              />
            ) : (
              <div className="w-28 h-36 bg-slate-300 rounded-t-lg flex flex-col items-center justify-center text-slate-600 space-y-1 shadow-inner">
                <span className="text-3xl">👤</span>
                <span className="text-[7.5px] font-bold uppercase tracking-wider">FOTO GURU</span>
              </div>
            )}
          </div>

        </div>

        {/* ========================================================= */}
        {/* INFORMASI BAWAH: NAMA GURU, ID & DETAIL (DESAIN RAPI)     */}
        {/* ========================================================= */}
        <div className="h-[135px] w-full bg-[#eef2f6] px-3.5 pt-1.5 pb-2 flex flex-col justify-between z-20 relative shrink-0">
          
          {/* BARIS NAMA GURU */}
          <div className="text-center pb-1 border-b border-slate-200/90 min-h-[24px] flex items-center justify-center">
            <h1 className="text-[12px] font-extrabold text-[#0b5394] tracking-tight leading-tight m-0 truncate w-full">
              {teacher.name || 'Nama Guru'}
            </h1>
          </div>

          {/* BARIS NOMOR ID & MENUBAR ICON */}
          <div className="flex items-center justify-between pt-1 pb-0.5">
            <div className="leading-none flex items-center gap-1 min-w-0">
              <span className="text-[7.5px] font-bold text-[#0b5394] uppercase tracking-wider shrink-0">ID:</span>
              <span className="text-[9.5px] font-extrabold text-[#0b5394] tracking-wide font-mono truncate max-w-[135px]">
                {displayIdNumber}
              </span>
            </div>

            {/* Aksen 4 Garis Mendatar Biru */}
            <div className="space-y-[1.5px] shrink-0">
              <div className="w-4 h-[1.2px] bg-[#0b5394]" />
              <div className="w-4 h-[1.2px] bg-[#0b5394]" />
              <div className="w-4 h-[1.2px] bg-[#0b5394]" />
              <div className="w-4 h-[1.2px] bg-[#0b5394]" />
            </div>
          </div>

          {/* BARIS QR CODE & DETAIL TABEL */}
          <div className="flex items-start justify-between gap-2 pt-0.5 flex-1">
            
            {/* QR CODE */}
            <div className="w-[42px] h-[42px] bg-white p-0.5 rounded-lg shrink-0 border border-slate-300 shadow-2xs flex items-center justify-center self-start">
              <img src={qrUrl} alt="QR Code" crossOrigin="anonymous" className="w-full h-full object-contain" />
            </div>

            {/* TABEL DETAIL BIODATA */}
            <table className="text-[6.8px] text-slate-800 border-collapse flex-1 leading-tight font-sans self-start">
              <tbody>
                <tr>
                  <td className="w-9 text-slate-500 font-semibold py-0.2 align-top">Position</td>
                  <td className="w-1 text-center py-0.2 align-top">:</td>
                  <td className="font-extrabold text-[#0b5394] uppercase truncate max-w-[95px] py-0.2 pl-0.5 align-top">
                    {teacher.position || 'Tenaga Pendidik'}
                  </td>
                </tr>
                <tr>
                  <td className="text-slate-500 font-semibold py-0.2 align-top">Phone</td>
                  <td className="text-center py-0.2 align-top">:</td>
                  <td className="font-mono text-slate-800 py-0.2 pl-0.5 align-top">
                    {displayPhone}
                  </td>
                </tr>
                <tr>
                  <td className="text-slate-500 font-semibold py-0.2 align-top">Mail</td>
                  <td className="text-center py-0.2 align-top">:</td>
                  <td className="font-sans text-slate-800 truncate max-w-[95px] py-0.2 pl-0.5 align-top">
                    {teacher.email || 'info@smacendekianusantara.sch.id'}
                  </td>
                </tr>
              </tbody>
            </table>

          </div>

        </div>

      </div>
    );
  }

  // SISI BELAKANG (BACK SIDE)
  return (
    <div className="teacher-card-back w-[214px] h-[340px] border border-[#0b5394] bg-white rounded-[22px] overflow-hidden shadow-md font-sans text-left flex flex-col justify-between select-none shrink-0 box-border">
      
      {/* KOP HEADER SEKOLAH */}
      <div className="bg-[#0b5394] px-2 py-1.5 flex items-center justify-between text-white shrink-0">
        <img 
          src={mainLogoUrl} 
          alt="Logo Kiri" 
          crossOrigin="anonymous" 
          className="w-5 h-5 object-contain shrink-0"
          onError={(e) => { (e.target as HTMLImageElement).src = "/logo/logo.png"; }}
        />
        
        <div className="text-center space-y-[1px] text-white flex-1 px-1 font-sans">
          <div className="text-[5.5px] font-bold text-white uppercase tracking-tight leading-tight">
            YAYASAN PENDIDIKAN ISLAM DARUSALAM
          </div>
          <div className="text-[5.8px] font-extrabold text-white uppercase tracking-tight leading-tight">
            {schoolCfg.nama_sekolah}
          </div>
          <div className="text-[4.2px] font-medium text-slate-100 leading-tight">
            TERAKREDITASI -BAP. S/M. NPSN {schoolCfg.npsn}
          </div>
        </div>

        <img 
          src={mainLogoUrl} 
          alt="Logo Kanan" 
          crossOrigin="anonymous" 
          className="w-5 h-5 object-contain shrink-0"
          onError={(e) => { (e.target as HTMLImageElement).src = "/logo/logo.png"; }}
        />
      </div>

      {/* BODY KARTU */}
      <div className="px-3 pt-2 pb-1 flex-1 flex flex-col justify-between">
        
        {/* TITEL & TABEL BIODATA */}
        <div>
          <div className="text-[9px] font-semibold text-[#0b5394] tracking-wide text-center pb-1 border-b border-slate-200/80 uppercase">
            KARTU IDENTITAS RESMI
          </div>

          <table className="w-full text-[6.8px] border-collapse mt-1">
            <tbody>
              <tr className="border-b border-slate-100">
                <td className="w-[52px] text-[#0b5394] font-medium py-1 align-top">Nama</td>
                <td className="w-2 text-center text-[#0b5394] font-medium py-1 align-top">:</td>
                <td className="text-[#0b5394] font-medium uppercase py-1 align-top break-words">
                  {teacher.name || '-'}
                </td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="text-[#0b5394] font-medium py-1 align-top">NIP/NIK</td>
                <td className="text-center text-[#0b5394] font-medium py-1 align-top">:</td>
                <td className="text-[#0b5394] font-medium py-1 align-top font-sans">
                  {teacher.nip || '-'}
                </td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="text-[#0b5394] font-medium py-1 align-top">TTL</td>
                <td className="text-center text-[#0b5394] font-medium py-1 align-top">:</td>
                <td className="text-[#0b5394] font-medium py-1 align-top break-words">
                  {ttlText}
                </td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="text-[#0b5394] font-medium py-1 align-top">Alamat</td>
                <td className="text-center text-[#0b5394] font-medium py-1 align-top">:</td>
                <td className="text-[#0b5394] font-medium py-1 align-top break-words leading-tight">
                  {teacher.alamat || '-'}
                </td>
              </tr>
              <tr className="border-b border-slate-100">
                <td className="text-[#0b5394] font-medium py-1 align-top">No. HP/WA</td>
                <td className="text-center text-[#0b5394] font-medium py-1 align-top">:</td>
                <td className="text-[#0b5394] font-medium py-1 align-top font-sans">
                  {displayPhone}
                </td>
              </tr>
              <tr>
                <td className="text-[#0b5394] font-medium py-1 align-top">Gmail</td>
                <td className="text-center text-[#0b5394] font-medium py-1 align-top">:</td>
                <td className="text-[#0b5394] font-medium py-1 align-top break-all font-sans">
                  {teacher.email || '-'}
                </td>
              </tr>
            </tbody>
          </table>
        </div>

        {/* CATATAN RESMI */}
        <div className="bg-[#f2f5f8] px-2 py-1.5 rounded-xl text-[5.8px] text-[#5a6e7f] leading-tight my-1 border border-slate-100">
          <p className="m-0">* Kartu ini berlaku selama menjadi Tenaga Pendidik aktif di {schoolCfg.nama_sekolah}.</p>
          <p className="m-0 mt-0.5">* Digunakan untuk verifikasi kepegawaian & presensi kehadiran.</p>
        </div>

        {/* TANDA TANGAN & STEMPEL */}
        <div className="w-full flex flex-col items-end text-center pr-1 pb-0.5">
          <div className="w-28 flex flex-col items-center">
            <div className="text-[6.5px] text-[#0b5394] font-medium leading-none mb-0.5">
              Bogor, 15 Juli 2026
            </div>
            <div className="text-[6.5px] text-[#0b5394] font-semibold leading-none mb-0.5">
              Kepala Sekolah
            </div>
            
            <div className="relative h-7 w-full flex items-center justify-center my-0">
              <img 
                src={stempelUrl} 
                alt="Stempel" 
                crossOrigin="anonymous" 
                className="w-8 h-8 object-contain absolute left-2 -top-1 opacity-90" 
              />
              <img 
                src={ttdUrl} 
                alt="TTD" 
                crossOrigin="anonymous" 
                className="w-10 h-7 object-contain absolute left-6 -top-0.5 z-10" 
              />
            </div>

            <div className="text-[6.8px] font-bold text-[#0b5394] uppercase underline decoration-[#0b5394] underline-offset-2 leading-none">
              {schoolCfg.nama_kepsek}
            </div>
          </div>
        </div>
      </div>

      {/* FOOTER BAR */}
      <div className="flex h-3.5 text-[5.8px] font-semibold shrink-0">
        <div className="bg-[#0b5394] text-white px-2.5 flex items-center tracking-wide">www.smacendekianusantara.sch.id</div>
        <div className="bg-[#d92525] flex-1"></div>
      </div>
    </div>
  );
}

export default TeacherCard;