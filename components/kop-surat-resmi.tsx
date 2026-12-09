'use client';

import React from 'react';
import { useSchoolSettings } from '@/hooks/use-school-settings';

export function KopSuratResmi() {
  const { settings, loading } = useSchoolSettings();

  // FALLBACK DATA KHUSUS SMA CENDEKIA NUSANTARA
  const logoUrl = settings?.logo_url || '/logo/logo.png';
  const kopSuratUrl = settings?.kop_surat_url || '/logo/kop.png';
  const namaSekolah = settings?.nama_sekolah || 'SMA CENDEKIA NUSANTARA';
  const npsn = settings?.npsn || '20298765';
  const alamat = settings?.alamat_sekolah || 'Jl. Cendekia Raya No. 88, Kec. Bogor Tengah, Kota Bogor, Jawa Barat 16121';
  const telepon = settings?.telepon || '0812-9900-8877';
  const email = settings?.email || 'info@smacendekianusantara.sch.id';

  if (loading) {
    return (
      <div className="w-full h-24 bg-slate-100 animate-pulse rounded-xl mb-6 flex items-center justify-center text-xs text-slate-400">
        Memuat Kop Surat Resmi...
      </div>
    );
  }

  return (
    <div className="w-full mb-6 font-serif select-none">
      {/* PRIORITAS 1: GAMBAR KOP SURAT ASLI (DARI /logo/kop.png ATAU SUPABASE CMS) */}
      {kopSuratUrl ? (
        <div className="w-full border-b-2 border-slate-900 pb-2">
          <img 
            src={kopSuratUrl} 
            alt={`Kop Surat ${namaSekolah}`} 
            className="w-full max-h-36 object-contain mx-auto"
          />
        </div>
      ) : (
        /* PRIORITAS 2: STRUKTUR KOP SURAT TEKS HIERARKI DENGAN GARIS GANDA */
        <div className="w-full border-b-4 border-double border-slate-950 pb-3 flex items-center justify-between gap-4">
          {/* LOGO SEKOLAH KIRI */}
          <div className="w-20 h-20 flex items-center justify-center shrink-0">
            <img 
              src={logoUrl} 
              alt="Logo Sekolah" 
              className="w-full h-full object-contain" 
            />
          </div>

          {/* TEKS HEADER DINAMIS */}
          <div className="text-center flex-1 space-y-0.5">
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-800 m-0">
              Yayasan Pendidikan Cendekia Nusantara
            </h3>
            <h1 className="text-xl font-black uppercase text-slate-950 m-0 tracking-tight">
              {namaSekolah}
            </h1>
            <p className="text-[11px] font-bold text-slate-700 m-0 uppercase tracking-wider">
              TERAKREDITASI • NPSN: {npsn}
            </p>
            <p className="text-[10px] text-slate-600 m-0 leading-tight">
              {alamat}
            </p>
            <p className="text-[10px] text-slate-600 m-0 font-mono">
              Telp/WA: {telepon} | Email: {email}
            </p>
          </div>

          {/* SPACER KANAN UNTUK KESEIMBANGAN LAYOUT */}
          <div className="w-20 shrink-0" />
        </div>
      )}
    </div>
  );
}