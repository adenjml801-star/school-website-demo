'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  User, Mail, Phone, Award, 
  ShieldCheck, Loader2, AlertCircle, Save, CheckCircle2, ArrowLeft, KeyRound, X
} from 'lucide-react';
import Link from 'next/link';

interface UserProfile {
  username: string;
  email?: string;
  nomor_telepon?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  no_ijazah?: string;
  is_email_verified?: boolean;
  is_phone_verified?: boolean;
  name?: string;
  role?: string;
}

export default function StaffProfilePage() {
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  
  // State Form Inputs
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [tempatLahirInput, setTempatLahirInput] = useState('');
  const [tanggalLahirInput, setTanggalLahirInput] = useState('');
  const [noIjazahInput, setNoIjazahInput] = useState('');
  
  const [saving, setSaving] = useState(false);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });

  // State Status Verifikasi (Sinkron Langsung dari Supabase)
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isPhoneVerified, setIsPhoneVerified] = useState(false);
  
  // State Modal OTP Gmail
  const [otpModal, setOtpModal] = useState({ 
    isOpen: false, targetValue: '', loading: false, inputCode: '', error: '', serverOtp: '' 
  });

  // Ambil data fresh dari database Supabase
  const fetchFreshProfile = async (username: string) => {
    try {
      const { data, error } = await queryUsersApi({ action: 'select', filters: { eq: { username: username } } });

      if (error) throw error;
      
      if (data && data.length > 0) {
        const freshData = data[0];
        setProfile(freshData);
        setEmailInput(freshData.email || '');
        setPhoneInput(freshData.nomor_telepon || '');
        setTempatLahirInput(freshData.tempat_lahir || '');
        setTanggalLahirInput(freshData.tanggal_lahir || '');
        setNoIjazahInput(freshData.no_ijazah || '');
        
        // Kunci status verifikasi dari kolom database Supabase
        setIsEmailVerified(freshData.is_email_verified === true);
        setIsPhoneVerified(freshData.is_phone_verified === true);
        
        localStorage.setItem('admin', JSON.stringify(freshData));
      }
    } catch (err: any) {
      console.error('Gagal sinkronisasi data profil:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedAdmin = localStorage.getItem('admin');
    if (storedAdmin) {
      const parsedAdmin = JSON.parse(storedAdmin);
      setProfile(parsedAdmin); 
      setEmailInput(parsedAdmin.email || '');
      setPhoneInput(parsedAdmin.nomor_telepon || '');
      setTempatLahirInput(parsedAdmin.tempat_lahir || '');
      setTanggalLahirInput(parsedAdmin.tanggal_lahir || '');
      setNoIjazahInput(parsedAdmin.no_ijazah || '');
      
      fetchFreshProfile(parsedAdmin.username);
    } else {
      setLoading(false);
    }
  }, []);

  // Menyimpan perubahan data profil induk
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSaving(true);
    setActionMessage({ type: '', text: '' });

    try {
      const { error } = await queryUsersApi({ action: 'update', payload: {
          email: emailInput.trim(),
          nomor_telepon: phoneInput.trim(),
          tempat_lahir: tempatLahirInput.trim(),
          tanggal_lahir: tanggalLahirInput.trim(),
          no_ijazah: noIjazahInput.trim()
        }, filters: { eq: { username: profile.username } } });

      if (error) throw error;

      // Jika email/nomor hp diganti, otomatis copot status verifikasi di database
      if (profile.email !== emailInput.trim() || profile.nomor_telepon !== phoneInput.trim()) {
        await queryUsersApi({ action: 'update', payload: {
            is_email_verified: profile.email === emailInput.trim() ? isEmailVerified : false,
            is_phone_verified: profile.nomor_telepon === phoneInput.trim() ? isPhoneVerified : false
          }, filters: { eq: { username: profile.username } } });
        
        if (profile.email !== emailInput.trim()) setIsEmailVerified(false);
        if (profile.nomor_telepon !== phoneInput.trim()) setIsPhoneVerified(false);
      }

      setActionMessage({ type: 'success', text: 'Biodata fungsional berhasil diperbarui di cloud database!' });
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Gagal memperbarui profil.' });
    } finally {
      setSaving(false);
    }
  };

  // VERIFIKASI GMAIL: MENEMBAK OTP NYATA
  const triggerGmailVerification = async () => {
    if (!emailInput.trim()) {
      setActionMessage({ type: 'error', text: 'Masukkan alamat email Gmail yang valid!' });
      return;
    }

    setOtpModal({ isOpen: true, targetValue: emailInput, loading: true, inputCode: '', error: '', serverOtp: '' });

    try {
      const response = await fetch('/api/send-otp', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ mode: 'GMAIL', target: emailInput.trim() })
      });

      const result = await response.json().catch(() => null);
      if (!response.ok || !result || !result.success) throw new Error(result?.error || 'Gagal mengirim OTP.');

      setOtpModal(prev => ({ ...prev, loading: false, serverOtp: result.validOtp }));
    } catch (err: any) {
      setOtpModal(prev => ({ ...prev, isOpen: false, loading: false }));
      setActionMessage({ type: 'error', text: `Gagal mengirim email OTP: ${err.message}` });
    }
  };

  // Submit pencocokan kode OTP Gmail
  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setOtpModal(prev => ({ ...prev, loading: true, error: '' }));

    if (otpModal.inputCode === otpModal.serverOtp) {
      try {
        const { error } = await queryUsersApi({ action: 'update', payload: { is_email_verified: true }, filters: { eq: { username: profile.username } } });

        if (error) throw error;

        setIsEmailVerified(true);
        setOtpModal({ isOpen: false, targetValue: '', loading: false, inputCode: '', error: '', serverOtp: '' });
        setActionMessage({ type: 'success', text: 'Sukses: Alamat email Gmail Anda telah terverifikasi riil di Supabase!' });
      } catch (dbErr: any) {
        setOtpModal(prev => ({ ...prev, loading: false, error: dbErr.message }));
      }
    } else {
      setOtpModal(prev => ({ ...prev, loading: false, error: 'Kode OTP salah! Silakan periksa kotak masuk Gmail Anda.' }));
    }
  };

  // VERIFIKASI WHATSAPP: INSTANT LANGSUNG IJO & SIMPAN KE SUPABASE
  const triggerInstantWhatsAppVerification = async () => {
    if (!profile || !phoneInput.trim()) {
      setActionMessage({ type: 'error', text: 'Masukkan nomor WhatsApp terlebih dahulu!' });
      return;
    }

    setSaving(true);
    setActionMessage({ type: '', text: '' });

    try {
      const { error } = await queryUsersApi({ action: 'update', payload: { is_phone_verified: true }, filters: { eq: { username: profile.username } } });

      if (error) throw error;

      setIsPhoneVerified(true);
      setActionMessage({ type: 'success', text: 'Sukses: Nomor WhatsApp berhasil diverifikasi sistem secara instan!' });
    } catch (err: any) {
      setActionMessage({ type: 'error', text: `Gagal mengaktifkan verifikasi WA: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50/60 font-normal">
      <Loader2 className="w-5 h-5 text-slate-700 animate-spin" />
    </div>
  );

  return (
    <div className="space-y-5 antialiased text-slate-800 select-none font-normal text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />
      
      {/* HEADER */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-4">
        <div className="space-y-0.5">
          <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 font-normal m-0">
            <User className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Profil Operator Sekolah
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">Kelola data induk dan status verifikasi akun keamanan cloud Supabase Anda.</p>
        </div>
        <Link href="/dashboard/staff" className="inline-flex items-center gap-1.5 text-xs font-normal text-slate-600 hover:text-slate-950 transition-colors bg-white h-8 px-4 rounded-lg border border-slate-200/60 shadow-3xs text-decoration-none cursor-pointer">
          <ArrowLeft size={13} /> <span>Kembali ke Dasbor</span>
        </Link>
      </div>

      {/* COMPARTMENT SPLIT INPUT */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
        <div className="md:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
          <h3 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2.5 m-0 font-normal">
            <ShieldCheck size={14} className="text-slate-400" /> Isian Biodata Pokok Pegawai
          </h3>

          {actionMessage.text && (
            <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border ${actionMessage.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-700' : 'bg-rose-50 border-rose-100 text-rose-600'}`}>
              {actionMessage.type === 'success' ? <CheckCircle2 size={14} className="shrink-0 mt-0.5 text-emerald-600" /> : <AlertCircle size={14} className="shrink-0 mt-0.5 text-rose-500" />}
              <span className="leading-relaxed">{actionMessage.text}</span>
            </div>
          )}
          
          <form onSubmit={handleSaveProfile} className="space-y-4 font-normal">
            {/* INPUT EMAIL (REAL GMAIL VERIFICATION) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between pl-0.5">
                <label className="text-[10px] text-slate-400 uppercase block font-normal">Email Fungsional (Gmail Riil)</label>
                <span className={`text-[9px] px-2 py-0.5 rounded uppercase border font-normal ${isEmailVerified ? 'text-emerald-700 bg-emerald-50 border-emerald-200/40' : 'text-amber-700 bg-amber-50 border-amber-200/40'}`}>
                  {isEmailVerified ? '✓ Terverifikasi Riil' : 'Belum Verif'}
                </span>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1 flex items-center">
                  <Mail size={13} className="text-slate-400 absolute left-3 pointer-events-none" />
                  <input type="email" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-8 pr-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
                </div>
                {!isEmailVerified && (
                  <button type="button" onClick={triggerGmailVerification} className="bg-slate-950 hover:bg-slate-800 text-white text-[10px] px-4 h-9 rounded-lg border-none transition-colors cursor-pointer shadow-3xs font-normal">Verif</button>
                )}
              </div>
            </div>

            {/* INPUT TELEPON WHATSAPP (INSTANT FAKE BYPASS VERIFICATION) */}
            <div className="space-y-1">
              <div className="flex items-center justify-between pl-0.5">
                <label className="text-[10px] text-slate-400 uppercase block font-normal">Nomor WhatsApp (Instant Bypass)</label>
                <span className={`text-[9px] px-2 py-0.5 rounded uppercase border font-normal ${isPhoneVerified ? 'text-emerald-700 bg-emerald-50 border-emerald-200/40' : 'text-amber-700 bg-amber-50 border-amber-200/40'}`}>
                  {isPhoneVerified ? '✓ Aktif / Hijau' : 'Belum Verif'}
                </span>
              </div>
              <div className="flex gap-2">
                <div className="relative flex-1 flex items-center">
                  <Phone size={13} className="text-slate-400 absolute left-3 pointer-events-none" />
                  <input type="tel" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-8 pr-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
                </div>
                {!isPhoneVerified && (
                  <button type="button" onClick={triggerInstantWhatsAppVerification} className="bg-slate-950 hover:bg-slate-800 text-white text-[10px] px-4 h-9 rounded-lg border-none transition-colors cursor-pointer shadow-3xs font-normal">Verif</button>
                )}
              </div>
            </div>

            {/* TTL BLOCK */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Tempat Lahir</label>
                <input type="text" value={tempatLahirInput} onChange={(e) => setTempatLahirInput(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Tanggal Lahir</label>
                <input type="date" value={tanggalLahirInput} onChange={(e) => setTanggalLahirInput(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none cursor-pointer" required />
              </div>
            </div>

            {/* NOMOR IJAZAH */}
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Nomor Ijazah / SK Pegawai</label>
              <input type="text" value={noIjazahInput} onChange={(e) => setNoIjazahInput(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
            </div>

            <button type="submit" disabled={saving} className="w-full h-9 bg-slate-950 hover:bg-slate-800 text-white rounded-lg text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border-none shadow-3xs font-normal">
              {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
              <span>Simpan Konfigurasi Profil</span>
            </button>
          </form>
        </div>

        {/* JABATAN INFO PANEL */}
        <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-3">
          <h3 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2.5 m-0 font-normal">
            <Award size={14} className="text-slate-400" /> Otoritas Hak Akses
          </h3>
          <p className="text-xs text-slate-600 bg-slate-50 border border-slate-200/60 px-3 py-2.5 rounded-xl m-0 leading-relaxed font-normal">
            Level Akses Server: <span className="text-slate-950 font-normal">Super Administrator System</span>
          </p>
        </div>
      </div>

      {/* MODAL WINDOW POPUP INPUT OTP GMAIL REAL */}
      {otpModal.isOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[999] flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200/60 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-98 duration-150">
            
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="flex items-center gap-1.5 text-slate-900">
                <KeyRound size={14} className="text-slate-700" />
                <h4 className="text-xs uppercase tracking-wide m-0 font-normal">Verifikasi Keamanan Gmail</h4>
              </div>
              <button onClick={() => setOtpModal(prev => ({ ...prev, isOpen: false }))} className="w-6 h-6 bg-transparent hover:bg-slate-100 text-slate-400 hover:text-slate-950 border-none cursor-pointer rounded-full flex items-center justify-center transition-colors outline-none"><X size={14} /></button>
            </div>

            {otpModal.loading ? (
              <div className="text-center py-10 space-y-2">
                <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto" />
                <p className="text-xs text-slate-400 uppercase tracking-wide m-0 font-normal">Mengirim kode keamanan ke Gmail asli...</p>
              </div>
            ) : (
              <form onSubmit={handleVerifyOtpSubmit} className="p-5 space-y-4 font-normal">
                <p className="text-xs text-slate-400 leading-relaxed m-0 font-normal">
                  Masukkan 6 digit kode keamanan fungsional yang baru saja dikirim ke <span className="text-slate-950">{otpModal.targetValue}</span>.
                </p>
                <input type="text" maxLength={6} placeholder="------" value={otpModal.inputCode} onChange={(e) => setOtpModal(prev => ({ ...prev, inputCode: e.target.value }))} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg py-1 text-center text-sm font-mono tracking-widest text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
                
                {otpModal.error && (
                  <p className="text-[10px] text-rose-700 bg-rose-50 p-2.5 rounded-lg border border-rose-100/60 m-0 font-normal leading-relaxed">
                    {otpModal.error}
                  </p>
                )}
                
                <button type="submit" disabled={otpModal.inputCode.length !== 6} className="w-full h-9 bg-slate-950 hover:bg-slate-800 text-white rounded-lg text-xs transition-colors cursor-pointer border-none shadow-3xs font-normal disabled:opacity-50">
                  Selesaikan Otentikasi Gmail
                </button>
              </form>
            )}
          </div>
        </div>
      )}

    </div>
  );
}