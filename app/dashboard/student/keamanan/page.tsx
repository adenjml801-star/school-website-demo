'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { ShieldAlert, KeyRound, Loader2, CheckCircle2 } from 'lucide-react';

export default function StudentSecurityPage() {
  const [student, setStudent] = useState<any>(null);
  const [oldPassword, setOldPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });

  useEffect(() => {
    const storedStudent = localStorage.getItem('student');
    if (storedStudent) {
      setStudent(JSON.parse(storedStudent));
    }
  }, []);

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ text: '', isError: false });

    // Validasi 1: Pastikan Password Lama Benar
    if (oldPassword !== student?.password) {
      setMessage({ text: 'Kata sandi lama yang Anda masukkan tidak sesuai.', isError: true });
      setLoading(false);
      return;
    }

    // Validasi 2: Sinkronisasi Password Baru & Konfirmasi
    if (newPassword !== confirmPassword) {
      setMessage({ text: 'Konfirmasi kata sandi baru tidak cocok.', isError: true });
      setLoading(false);
      return;
    }

    // Validasi 3: Kompleksitas Minimum
    if (newPassword.length < 6) {
      setMessage({ text: 'Kata sandi baru minimal harus terdiri dari 6 karakter.', isError: true });
      setLoading(false);
      return;
    }

    try {
      // Pembaruan kata sandi riil di database Supabase
      const { error } = await supabase
        .from('student')
        .update({ password: newPassword })
        .eq('id', student.id);

      if (error) throw error;

      // Perbarui sesi lokal data siswa agar tetap sinkron
      const updatedStudent = { ...student, password: newPassword };
      localStorage.setItem('student', JSON.stringify(updatedStudent));
      setStudent(updatedStudent);

      setMessage({ text: 'Kata sandi akun Anda berhasil diperbarui!', isError: false });
      setOldPassword('');
      setNewPassword('');
      setConfirmPassword('');
    } catch (err: any) {
      setMessage({ text: `Gagal memperbarui data: ${err.message}`, isError: true });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-5 antialiased text-slate-800 select-none p-4 md:p-8">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />
      
      {/* HEADER UTAMA */}
      <div className="border-b border-slate-200/60 pb-5 text-left">
        <h1 className="text-lg font-semibold text-slate-900 flex items-center gap-2 m-0">
          <KeyRound className="text-slate-700 w-4 h-4 stroke-[2]" /> Keamanan Akun siswa
        </h1>
        <p className="text-xs text-slate-400 font-normal m-0 mt-1">
          Demi menjaga keamanan akses data akademik, lakukan pembaruan kata sandi secara berkala.
        </p>
      </div>

      {/* NOTIFIKASI BALIKAN SOFT PASTEL */}
      {message.text && (
        <div className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border text-left animate-in fade-in duration-200 ${
          message.isError 
            ? 'bg-rose-50 border-rose-100 text-rose-800' 
            : 'bg-emerald-50 border-emerald-100 text-emerald-800'
        }`}>
          {message.isError ? <ShieldAlert size={14} className="text-rose-500" /> : <CheckCircle2 size={14} className="text-emerald-600" />}
          <span>{message.text}</span>
        </div>
      )}

      {/* FORMULIR PEMBARUAN BORDER LEMBUT */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs text-left">
        <form onSubmit={handleChangePassword} className="space-y-4">
          
          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1.5 pl-0.5">
              Kata Sandi Saat Ini
            </label>
            <input
              type="password"
              placeholder="Masukkan kata sandi lama Anda"
              value={oldPassword}
              onChange={(e) => setOldPassword(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200/70 rounded-xl px-3 h-10 text-xs focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal text-slate-800"
              required
            />
          </div>

          <div className="border-t border-slate-100 my-2 pt-2" />

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1.5 pl-0.5">
              Kata Sandi Baru
            </label>
            <input
              type="password"
              placeholder="Minimal 6 karakter"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200/70 rounded-xl px-3 h-10 text-xs focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal text-slate-800"
              required
            />
          </div>

          <div>
            <label className="text-[11px] font-medium text-slate-400 block mb-1.5 pl-0.5">
              Konfirmasi Kata Sandi Baru
            </label>
            <input
              type="password"
              placeholder="Ulangi kata sandi baru Anda"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className="w-full bg-slate-50/50 border border-slate-200/70 rounded-xl px-3 h-10 text-xs focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal text-slate-800"
              required
            />
          </div>

          {/* BUTTON PREMIUM SLATE-950 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full h-10 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-medium transition-all shadow-3xs flex items-center justify-center gap-1.5 mt-2 disabled:opacity-50 cursor-pointer"
          >
            {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : 'Perbarui Kata Sandi Akun'}
          </button>
        </form>
      </div>

    </div>
  );
}