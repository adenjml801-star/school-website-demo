'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, KeyRound, Eye, EyeOff, CheckCircle2, AlertCircle } from 'lucide-react';
// Menggunakan client terintegrasi terpercaya project lo
import { supabase } from '@/lib/supabase';

export default function ChangePasswordPage() {
  const router = useRouter();
  const [teacher, setTeacher] = useState<any>(null);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    // Ambil data sesi guru dari localStorage (antisipasi key 'teacher' atau 'user')
    const stored = localStorage.getItem('teacher') || localStorage.getItem('user');
    if (stored) {
      setTeacher(JSON.parse(stored));
    }
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    if (!teacher?.id) {
      setError('Sesi identitas guru tidak terbaca di penyimpanan lokal. Silakan login ulang.');
      setLoading(false);
      return;
    }

    if (newPassword.length < 6) {
      setError('Kata sandi baru minimal harus terdiri dari 6 karakter.');
      setLoading(false);
      return;
    }

    if (newPassword !== confirmPassword) {
      setError('Konfirmasi kata sandi tidak cocok. Silakan periksa kembali.');
      setLoading(false);
      return;
    }

    try {
      // 🚀 SOLUSI DIRECT: Langsung update kolom password di tabel 'users' Supabase
      const { error: updateError } = await queryUsersApi({ action: 'update', payload: { password: newPassword }, filters: { eq: { id: teacher.id } } });

      if (updateError) throw updateError;

      // Sinkronisasi data baru ke local storage biar data sandi lokal ikut ter-update
      const updatedData = { ...teacher, password: newPassword };
      const activeKey = localStorage.getItem('teacher') ? 'teacher' : 'user';
      localStorage.setItem(activeKey, JSON.stringify(updatedData));

      setSuccess(true);
      setNewPassword('');
      setConfirmPassword('');
      
      setTimeout(() => {
        router.push('/dashboard/teacher');
      }, 3000);

    } catch (err: any) {
      setError(`Gagal memperbarui kata sandi: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 flex flex-col items-center justify-center p-4 antialiased text-slate-800 select-none font-normal">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="w-full max-w-md bg-white border border-slate-200/60 p-6 md:p-8 rounded-2xl shadow-3xs font-normal">
        
        {/* IDENTITAS BAGIAN ATAS */}
        <div className="text-center mb-5 font-normal">
          <div className="w-11 h-11 bg-slate-50 text-slate-700 rounded-xl flex items-center justify-center mx-auto mb-3 border border-slate-200/40 shadow-3xs">
            <KeyRound className="w-5 h-5 stroke-[1.5]" />
          </div>
          <h1 className="text-lg text-slate-900 m-0 tracking-tight font-normal">Perbarui Kata Sandi</h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">Proteksi Kredensial Keamanan Akun Pendidik</p>
        </div>

        {/* NOTIFIKASI KONDISI ERROR */}
        {error && (
          <div className="mb-4 p-3.5 bg-rose-50 border border-rose-100 text-rose-800 text-xs rounded-xl text-left font-normal flex items-start gap-2 animate-in fade-in duration-200">
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-500 stroke-[1.5]" />
            <span className="leading-relaxed">{error}</span>
          </div>
        )}

        {/* NOTIFIKASI KONDISI SUKSES */}
        {success && (
          <div className="mb-4 p-4 bg-emerald-50 border border-emerald-100 text-emerald-800 text-xs rounded-xl flex flex-col items-center gap-2 text-center font-normal animate-in fade-in duration-200">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 stroke-[1.5]" />
            <span>Kata sandi berhasil diperbarui langsung ke database cloud. Halaman akan dialihkan...</span>
          </div>
        )}

        {/* FORMULIR INPUT KATA SANDI */}
        <form onSubmit={handleChangePassword} className="space-y-4 text-left font-normal">
          <div className="space-y-1.5 font-normal">
            <label className="text-[11px] text-slate-400 block pl-0.5 font-normal">Kata Sandi Baru</label>
            <div className="relative flex items-center font-normal">
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Masukkan minimal 6 karakter"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full bg-slate-50/50 border border-slate-200 rounded-xl pl-4 pr-10 h-10 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-colors font-normal"
                required
                disabled={success}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 flex items-center text-slate-400 hover:text-slate-600 transition-colors border-none bg-transparent cursor-pointer outline-none"
              >
                {showPassword ? <EyeOff className="w-4 h-4 stroke-[1.5]" /> : <Eye className="w-4 h-4 stroke-[1.5]" />}
              </button>
            </div>
          </div>

          <div className="space-y-1.5 font-normal">
            <label className="text-[11px] text-slate-400 block pl-0.5 font-normal">Konfirmasi Kata Sandi Baru</label>
            <input
              type={showPassword ? 'text' : 'password'}
              placeholder="Ulangi penulisan kata sandi baru"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200 rounded-xl px-4 h-10 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-colors font-normal"
              required
              disabled={success}
            />
          </div>

          <button
            type="submit"
            disabled={loading || success}
            className="w-full h-10 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal transition-colors shadow-3xs cursor-pointer disabled:opacity-50 mt-2 border-none outline-none uppercase tracking-wide"
          >
            {loading ? 'Menyimpan Konfigurasi...' : 'Simpan Perubahan'}
          </button>
        </form>

        {/* BATAL / KEMBALI MANUAL */}
        <div className="text-center mt-5 border-t border-slate-100 pt-4 font-normal">
          <Link 
            href="/dashboard/teacher" 
            className="inline-flex items-center justify-center gap-1.5 text-xs font-normal text-slate-400 hover:text-slate-950 transition-colors group cursor-pointer text-decoration-none"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5 stroke-[1.5]" /> 
            <span>Batal & Kembali ke Dashboard</span>
          </Link>
        </div>

      </div>
    </div>
  );
}