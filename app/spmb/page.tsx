'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  GraduationCap, School, User, FileText, Phone, 
  Mail, Loader2, CheckCircle2, AlertCircle, ArrowLeft 
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function SpmbRegistrationPage() {
  const [formData, setFormData] = useState({
    name: '',
    nisn: '',
    asal_sekolah: '',
    email: '',
    phone: '',
  });

  const [loading, setLoading] = useState(false);
  const [isAccepted, setIsAccepted] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  const handleInputChange = (field: string, value: string) => {
    setFormData({ ...formData, [field]: value });
  };

  // Fungsi pengecekan validitas berkas pendaftaran harian
  const validateForm = () => {
    if (!formData.name.trim() || formData.name.length < 3) {
      return 'Nama lengkap calon siswa harus diisi dengan benar (minimal 3 karakter)!';
    }
    
    // Validasi NISN wajib angka dan standar nasional 10 digit
    if (!formData.nisn.trim() || !/^\d+$/.test(formData.nisn) || formData.nisn.length < 10) {
      return 'Nomor NISN induk wajib berupa angka resmi dan berukuran minimal 10 digit!';
    }

    if (!formData.asal_sekolah.trim() || formData.asal_sekolah.length < 4) {
      return 'Asal Sekolah harus diisi dengan nama instansi/SMP yang jelas!';
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email)) {
      return 'Format alamat email resmi tidak valid, mohon periksa kembali berkas Anda!';
    }

    if (!formData.phone.trim() || formData.phone.length < 10 || !/^\d+$/.test(formData.phone)) {
      return 'Nomor WhatsApp aktif wajib diisi berupa barisan angka (minimal 10 digit)!';
    }

    return null; // Lolos filter berkas masuk
  };

  const handleRegisterSpmb = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage('');
    setIsAccepted(false);

    // Jalankan filter validasi ketat berkas
    const validationError = validateForm();
    if (validationError) {
      setErrorMessage(validationError);
      setLoading(false);
      return;
    }

    try {
      // Kirim data pendaftaran langsung ke database Supabase
      const { error } = await supabase
        .from('spmb_applicants')
        .insert([
          {
            name: formData.name.trim(),
            nisn: formData.nisn.trim(),
            asal_sekolah: formData.asal_sekolah.trim(),
            email: formData.email.toLowerCase().trim(),
            phone: formData.phone.trim(),
            status: 'Diterima' // Otomatis diterima jika dokumen klop lengkap
          }
        ]);

      if (error) {
        if (error.code === '23505') {
          throw new Error('Nomor induk NISN ini sudah terdaftar dalam sistem data administrasi SPMB SMA Cendekia Nusantara!');
        }
        throw error;
      }

      // Buka gerbang panel kelulusan digital
      setIsAccepted(true);
      
      // Reset isian berkas form pendaftaran kembali higienis
      setFormData({
        name: '',
        nisn: '',
        asal_sekolah: '',
        email: '',
        phone: '',
      });

    } catch (err: any) {
      setErrorMessage(err.message || 'Terjadi hambatan error sistem saat memproses berkas digital Anda.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 antialiased select-none font-sans flex flex-col justify-between text-white selection:bg-blue-600 selection:text-white">
      
      {/* ================= 1. PREMIUM HEADER NAVIGATION (FIXED REAL LOGO) ================= */}
      <header className="bg-white/5 backdrop-blur-md border-b border-white/10 py-4 px-6 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 bg-white p-1 rounded-lg flex items-center justify-center border border-white/10 shadow-md relative">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png"
                alt="Logo Kecil SMA Cendekia Nusantara"
                width={22}
                height={22}
                priority
                className="object-contain"
              />
            </div>
            <span className="font-extrabold text-white text-xs tracking-wider uppercase">SMA Cendekia Nusantara</span>
          </div>
          <Link 
            href="/" 
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors bg-white/5 px-3 py-1.5 rounded-lg border border-white/5"
          >
            <ArrowLeft size={12} /> <span>Website Utama</span>
          </Link>
        </div>
      </header>

      {/* ================= 2. MAIN CORE APPLICATION CONTAINER ================= */}
      <main className="flex-1 max-w-lg w-full mx-auto p-4 my-8 flex flex-col justify-center">
        
        {/* PANEL PENGUMUMAN KELULUSAN (VIEW JIKA SUKSES SUBMIT) */}
        {isAccepted ? (
          <div className="bg-white/5 backdrop-blur-xl border-2 border-blue-500/50 rounded-[2.5rem] p-6 md:p-8 shadow-2xl text-center space-y-6 animate-in fade-in zoom-in duration-300">
            
            {/* Logo Kolaborasi & Centang Sukses */}
            <div className="flex items-center justify-center -space-x-2">
              <div className="w-14 h-14 bg-white rounded-xl flex items-center justify-center border border-white/10 shadow-md z-10 relative">
                <Image
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png"
                  alt="Logo Resmi SMA Cendekia Nusantara"
                  width={34}
                  height={34}
                  className="object-contain"
                />
              </div>
              <div className="w-10 h-10 bg-blue-600 text-white rounded-lg flex items-center justify-center shadow-md border border-blue-500 z-20">
                <CheckCircle2 size={20} className="animate-pulse" />
              </div>
            </div>

            <div className="space-y-2">
              <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 font-black text-[9px] tracking-widest uppercase px-3 py-1 rounded-md inline-block">
                Sistem Validasi Instan
              </span>
              <h2 className="text-xl font-black text-white tracking-tight pt-1">
                Selamat, Berkas Diterima! 🎉
              </h2>
              <p className="text-xs text-slate-300 font-medium leading-relaxed px-2">
                Pendaftaran digital Anda telah sukses diamankan oleh pangkalan data sekolah. Silakan lakukan validasi fisik ke loket panitia pada hari kerja.
              </p>
            </div>

            <div className="bg-white/5 border border-white/10 p-4 rounded-xl text-[11px] text-slate-400 font-medium text-left leading-relaxed space-y-1.5">
              <strong className="text-slate-200">Kelengkapan berkas fisik wajib dibawa:</strong>
              <div className="h-px bg-white/10 my-1" />
              <p>1. Cetak lembar bukti lembaran pendaftaran digital online halaman ini.</p>
              <p>2. Fotokopi dokumen Kartu Keluarga & Akta Kelahiran resmi.</p>
              <p>3. Lembar asli Surat Keterangan Lulus (SKL) / Ijazah dari SMP asal.</p>
            </div>

            <button 
              type="button" 
              onClick={() => setIsAccepted(false)}
              className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold transition-all cursor-pointer border-none shadow-md shadow-blue-600/20 uppercase tracking-wider"
            >
              Daftarkan Calon Siswa Baru Lainnya
            </button>
          </div>
        ) : (
          
          /* TAMPILAN ELEGAN FORM PENDAFTARAN SPMB UTAMA */
          <div className="bg-white/5 backdrop-blur-xl border border-white/10 p-6 md:p-8 rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] space-y-6">
            
            {/* Header Form Dengan Logo Glow */}
            <div className="text-center space-y-3">
              <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto border border-white/10 shadow-lg relative">
                <Image
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png"
                  alt="Logo Resmi SMA Cendekia Nusantara"
                  width={38}
                  height={38}
                  priority
                  className="object-contain"
                />
                <div className="absolute inset-0 bg-blue-500/20 blur-xl rounded-full scale-125 -z-10" />
              </div>
              <div>
                <h2 className="text-lg font-black tracking-tight">PENDAFTARAN MASUK SISWA (SPMB)</h2>
                <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mt-0.5">SMA Cendekia Nusantara • TA 2026/2027</p>
              </div>
            </div>

            {/* Kotak Notifikasi Informasi Hambatan/Error */}
            {errorMessage && (
              <div className="p-3.5 bg-red-500/10 border border-red-500/20 text-red-300 rounded-xl text-xs font-medium flex items-start gap-2 animate-pulse">
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-400" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleRegisterSpmb} className="space-y-4">
              {/* Input Nama Siswa */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 pl-1 uppercase tracking-wider block">Nama Lengkap Calon Siswa</label>
                <div className="relative">
                  <User size={14} className="text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="text" 
                    placeholder="Contoh: Ahmad Fauzi" 
                    value={formData.name}
                    onChange={(e) => handleInputChange('name', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-3 text-xs font-semibold focus:outline-none focus:border-blue-400 text-white placeholder-slate-500"
                    required
                  />
                </div>
              </div>

              {/* Input NISN */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 pl-1 uppercase tracking-wider block">Nomor NISN Induk SMP</label>
                <div className="relative">
                  <FileText size={14} className="text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="text" 
                    maxLength={10}
                    placeholder="Wajib berukuran 10 digit angka" 
                    value={formData.nisn}
                    onChange={(e) => handleInputChange('nisn', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-3 text-xs font-semibold focus:outline-none focus:border-blue-400 font-mono text-white placeholder-slate-500"
                    required
                  />
                </div>
              </div>

              {/* Input Asal Sekolah */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 pl-1 uppercase tracking-wider block">Nama Instansi Asal Sekolah</label>
                <div className="relative">
                  <School size={14} className="text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="text" 
                    placeholder="Contoh: SMP Negeri 1 Cendekia" 
                    value={formData.asal_sekolah}
                    onChange={(e) => handleInputChange('asal_sekolah', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-3 text-xs font-semibold focus:outline-none focus:border-blue-400 text-white placeholder-slate-500"
                    required
                  />
                </div>
              </div>

              {/* Input Email */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 pl-1 uppercase tracking-wider block">Email Aktif Wali / Pendaftar</label>
                <div className="relative">
                  <Mail size={14} className="text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="email" 
                    placeholder="Contoh: ahmadfauzi@gmail.com" 
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-3 text-xs font-semibold focus:outline-none focus:border-blue-400 text-white placeholder-slate-500"
                    required
                  />
                </div>
              </div>

              {/* Input No HP */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-300 pl-1 uppercase tracking-wider block">Nomor WhatsApp Wali / Siswa</label>
                <div className="relative">
                  <Phone size={14} className="text-slate-400 absolute left-3.5 top-3.5" />
                  <input 
                    type="tel" 
                    placeholder="Contoh: 081234567890" 
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-3 py-3 text-xs font-semibold focus:outline-none focus:border-blue-400 font-mono text-white placeholder-slate-500"
                    required
                  />
                </div>
              </div>

              {/* Tombol Kirim Form */}
              <button
                type="submit"
                disabled={loading}
                className="w-full py-3 bg-blue-600 hover:bg-blue-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 cursor-pointer border-none transition-all shadow-lg shadow-blue-600/20 mt-2 disabled:opacity-50"
              >
                {loading ? <Loader2 size={14} className="animate-spin" /> : <GraduationCap size={14} />}
                <span>Ajukan Berkas Kelulusan SPMB</span>
              </button>
            </form>
          </div>
        )}
      </main>

      {/* ================= 3. PREMIUM FOOTER ================= */}
      <footer className="text-center py-4 border-t border-white/10 bg-white/5 text-[10px] text-slate-500 font-medium tracking-wide">
        Sistem Otomasi Akademik Terintegrasi © {new Date().getFullYear()} SMA Cendekia Nusantara. All Rights Reserved.
      </footer>

    </div>
  );
}