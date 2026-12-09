'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import Image from 'next/image';
import Link from 'next/link';
import { GraduationCap, Lock, UserCheck, Eye, EyeOff, Loader2, ArrowLeft } from 'lucide-react';

export default function StudentLoginPage() {
  const router = useRouter();
  const [nisnOrUsername, setNisnOrUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleStudentLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    const identifier = nisnOrUsername.trim();

    try {
      // 1. Cari data siswa berdasarkan NISN atau Nama resmi di database Supabase
      const { data: studentData, error: studentError } = await supabase
        .from('student')
        .select('*')
        .or(`nisn.eq.${identifier},name.ilike.%${identifier}%`)
        .single();

      if (studentError || !studentData) {
        throw new Error('Data siswa tidak ditemukan. Silakan periksa kembali NISN atau nama Anda.');
      }

      // 2. Validasi Produksi Ketat: Tolak login jika kolom password di database kosong/belum di-set
      if (!studentData.password) {
        throw new Error('Akun Anda belum dikonfigurasi dengan kata sandi. Silakan hubungi Staf Administrasi.');
      }

      // 3. Mencocokkan kata sandi input dengan data riil di database secara absolut
      if (studentData.password !== password) {
        throw new Error('Kata sandi yang Anda masukkan salah. Silakan coba lagi.');
      }

      // 4. Simpan data sesi siswa ke localStorage untuk keperluan internal dashboard
      localStorage.setItem('student', JSON.stringify(studentData));

      // 5. Alihkan ke dashboard utama siswa
      router.push('/dashboard/student');

    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan sistem saat melakukan proses login.');
    } finally {
      saveSessiState();
    }
  };

  const saveSessiState = () => {
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-950 to-slate-950 flex flex-col justify-between p-6 md:p-8 antialiased text-white selection:bg-blue-600 selection:text-white">
      
      {/* Tombol Kembali */}
      <div className="w-full max-w-md mx-auto">
        <Link 
          href="/" 
          className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white transition-colors group bg-white/5 px-4 py-2 rounded-xl border border-white/5 cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
          <span>Kembali ke Website Utama</span>
        </Link>
      </div>

      {/* Kotak Form Login Premium */}
      <div className="w-full max-w-md bg-white/5 backdrop-blur-xl border border-white/10 p-6 md:p-8 rounded-[2.5rem] shadow-[0_25px_60px_-15px_rgba(0,0,0,0.5)] mx-auto my-auto space-y-6">
        
        {/* Header Identitas Dengan Logo Glow */}
        <div className="text-center space-y-3">
          <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto border border-white/10 shadow-lg relative group">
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
            <h1 className="text-xl font-black tracking-tight">PORTAL SISWA UTAMA</h1>
            <p className="text-[10px] font-black text-blue-400 uppercase tracking-widest mt-0.5">SMA Cendekia Nusantara</p>
          </div>
        </div>

        {/* Notifikasi Eror */}
        {error && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-300 text-xs rounded-xl text-center font-medium animate-pulse">
            {error}
          </div>
        )}

        <form onSubmit={handleStudentLogin} className="space-y-4">
          {/* Input NISN / Nama */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-300 pl-1 uppercase tracking-wider">Nomor NISN / Nama Siswa</label>
            <div className="relative">
              <UserCheck className="w-4 h-4 text-slate-400/70 absolute left-3.5 top-3.5" />
              <input
                type="text"
                placeholder="Masukkan NISN atau nama Anda"
                value={nisnOrUsername}
                onChange={(e) => setNisnOrUsername(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-4 py-3 text-xs focus:outline-none focus:border-blue-400 font-medium text-white placeholder-slate-500"
                required
              />
            </div>
          </div>

          {/* Input Password */}
          <div className="space-y-1.5">
            <label className="text-[11px] font-bold text-slate-300 pl-1 uppercase tracking-wider">Kata Sandi Akun</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-400/70 absolute left-3.5 top-3.5" />
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan kata sandi Anda"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl pl-11 pr-10 py-3 text-xs focus:outline-none focus:border-blue-400 font-medium text-white placeholder-slate-500"
                required
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white transition-colors cursor-pointer"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Tombol Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl py-3 text-xs font-bold transition-all mt-2 cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-blue-600/20"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <GraduationCap className="w-4 h-4" />}
            <span>Masuk ke Ruang Belajar</span>
          </button>
        </form>

      </div>

      {/* Footer Hak Cipta */}
      <div className="text-center text-[10px] text-slate-500 font-medium w-full max-w-md mx-auto pt-6">
        Sistem Otomasi Akademik Terintegrasi © {new Date().getFullYear()} SMA Cendekia Nusantara. All Rights Reserved.
      </div>

    </div>
  );
}