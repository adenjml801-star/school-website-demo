'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Building2, Save, UploadCloud, CheckCircle2,
  Image as ImageIcon, ShieldCheck, Loader2,
  Lock, Unlock, KeyRound, Eye, EyeOff
} from 'lucide-react';


const DEFAULT_LICENSE = {
  nama_sekolah: 'SMA CENDEKIA NUSANTARA',
  npsn: '20298765',
  sk_pendirian: 'SK Pendirian No: 732/102.5.9/PR/2000',
  tgl_pendirian: '8 Agustus 2000',
  nama_kepsek: 'Drs. H. Ahmad Fauzan, M.Pd.',
  nip_kepsek: '197204151998021001',
  logo_url: '/logo/logo.png',
  kop_surat_url: '/logo/kop.png',
  stempel_url: '/logo/stempel.png',
  ttd_kepsek_url: '/logo/tandatangan.png',
};

export default function OwnerMasterSetupPage() {
  const [ownerAuthorized, setOwnerAuthorized] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [showPin, setShowPin] = useState(false);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [isLocked, setIsLocked] = useState(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [form, setForm] = useState(DEFAULT_LICENSE);

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('owner_master_unlocked') === '1') {
      setOwnerAuthorized(true);
    }
    async function loadLicense() {
      setLoading(true);
      try {
        const { data } = await supabase.from('school_settings').select('*').eq('id', 1).maybeSingle();
        if (data) {
          setForm({
            nama_sekolah: data.nama_sekolah || DEFAULT_LICENSE.nama_sekolah,
            npsn: data.npsn || DEFAULT_LICENSE.npsn,
            sk_pendirian: data.sk_pendirian || DEFAULT_LICENSE.sk_pendirian,
            tgl_pendirian: data.tgl_pendirian || DEFAULT_LICENSE.tgl_pendirian,
            nama_kepsek: data.nama_kepsek || DEFAULT_LICENSE.nama_kepsek,
            nip_kepsek: data.nip_kepsek || DEFAULT_LICENSE.nip_kepsek,
            logo_url: data.logo_url || DEFAULT_LICENSE.logo_url,
            kop_surat_url: data.kop_surat_url || DEFAULT_LICENSE.kop_surat_url,
            stempel_url: data.stempel_url || DEFAULT_LICENSE.stempel_url,
            ttd_kepsek_url: data.ttd_kepsek_url || DEFAULT_LICENSE.ttd_kepsek_url,
          });
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    }
    loadLicense();
  }, []);

  const handleUnlockOwner = async (e: React.FormEvent) => {
    e.preventDefault();
    setPinError('');
    try {
      const res = await fetch('/api/auth/owner', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pin: pinInput.trim() }),
      });
      const data = await res.json();
      if (!res.ok) {
        setPinError(data.error || 'PIN Master Owner tidak valid. Akses ditolak.');
        return;
      }
      setOwnerAuthorized(true);
      sessionStorage.setItem('owner_master_unlocked', '1');
    } catch {
      setPinError('Gagal memverifikasi PIN ke server.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName: string) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    setMessage(null);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `identitas/${fieldName}_${Date.now()}.${fileExt}`;
      const { error: uploadError } = await supabase.storage.from('school-assets').upload(filePath, file, { upsert: true });
      if (uploadError) throw uploadError;
      const { data } = supabase.storage.from('school-assets').getPublicUrl(filePath);
      setForm((prev) => ({ ...prev, [fieldName]: data.publicUrl }));
      setMessage({ type: 'success', text: `Aset ${fieldName.replace('_url', '')} berhasil diunggah! Klik Simpan Perubahan.` });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Gagal upload: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) {
      setMessage({ type: 'error', text: 'Buka kunci edit terlebih dahulu!' });
      return;
    }
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch('/api/owner/license', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });
      const resData = await res.json();
      const error = !res.ok ? new Error(resData.error || 'Gagal menyimpan lisensi.') : null;
      if (error) throw error;
      setIsLocked(true);
      setMessage({ type: 'success', text: 'Lisensi & Identitas Inti Sekolah berhasil diperbarui secara Live!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Gagal menyimpan: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  if (!ownerAuthorized) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex items-center justify-center p-4 font-sans select-none">
        <div className="w-full max-w-md bg-slate-900 border border-slate-800 rounded-3xl p-7 shadow-2xl space-y-5">
          <div className="w-12 h-12 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto">
            <KeyRound size={22} />
          </div>
          <div className="text-center space-y-1">
            <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Developer & Owner White-Label Console</span>
            <h1 className="text-lg font-extrabold tracking-tight">Otentikasi Lisensi & Identitas Inti</h1>
            <p className="text-xs text-slate-400">Halaman khusus pemilik sistem untuk setup klien sekolah baru (Nama Sekolah, NPSN, SK, Logo, Kop, Stempel & TTD).</p>
          </div>
          <form onSubmit={handleUnlockOwner} className="space-y-3">
            <div className="relative">
              <input
                type={showPin ? 'text' : 'password'}
                value={pinInput}
                onChange={(e) => setPinInput(e.target.value)}
                placeholder="Masukkan PIN Master Owner..."
                className="w-full h-11 bg-slate-950 border border-slate-700 rounded-xl px-4 pr-10 text-sm text-white tracking-widest focus:outline-none focus:border-amber-500"
              />
              <button
                type="button"
                onClick={() => setShowPin(!showPin)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white bg-transparent border-none cursor-pointer"
              >
                {showPin ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
            {pinError && <p className="text-xs text-rose-400 font-medium text-center">{pinError}</p>}
            <button
              type="submit"
              className="w-full h-11 bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs uppercase tracking-wider rounded-xl transition-colors border-none cursor-pointer"
            >
              Buka Konsol Master Owner
            </button>
          </form>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-slate-400 text-xs">
        <Loader2 className="w-6 h-6 animate-spin text-amber-500 mr-2" /> Memuat Konsol Owner...
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 text-slate-900 font-sans antialiased select-none text-left">
      <div className="bg-slate-950 text-white p-5 rounded-2xl border border-slate-800 shadow-lg flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Protected Owner Console</span>
          <h1 className="text-base font-bold flex items-center gap-2 m-0 mt-0.5">
            <Building2 className="w-5 h-5 text-amber-400" /> Master Lisensi, Identitas Sekolah & Kop Resmi
          </h1>
          <p className="text-xs text-slate-400 m-0 mt-0.5">
            Hanya dapat diakses oleh pemilik sistem agar aplikasi tidak dapat di-rebrand atau dijual ulang oleh pihak lain.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsLocked(!isLocked)}
            className={`h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
              isLocked ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-rose-500/20 text-rose-300 border-rose-500/40'
            }`}
          >
            {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
            <span>{isLocked ? 'Buka Kunci Edit' : 'Kunci Mode Edit'}</span>
          </button>

          {!isLocked && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="h-9 px-4 bg-amber-500 hover:bg-amber-400 text-slate-950 rounded-xl text-xs font-extrabold flex items-center gap-2 transition-colors cursor-pointer border-none"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Simpan Lisensi
            </button>
          )}
        </div>
      </div>

      {message && (
        <div className={`p-4 rounded-xl text-xs font-medium flex items-center gap-2 ${
          message.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
        }`}>
          <CheckCircle2 size={16} /> {message.text}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <ShieldCheck size={16} className="text-emerald-500" /> Identitas & Legalitas Lembaga Pembeli
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Nama Resmi Sekolah</label>
              <input type="text" disabled={isLocked} value={form.nama_sekolah} onChange={(e) => setForm({ ...form, nama_sekolah: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-semibold disabled:opacity-60" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">NPSN Sekolah</label>
              <input type="text" disabled={isLocked} value={form.npsn} onChange={(e) => setForm({ ...form, npsn: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-mono disabled:opacity-60" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">SK Pendirian Sekolah</label>
              <input type="text" disabled={isLocked} value={form.sk_pendirian} onChange={(e) => setForm({ ...form, sk_pendirian: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 disabled:opacity-60" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Tanggal SK Pendirian</label>
              <input type="text" disabled={isLocked} value={form.tgl_pendirian} onChange={(e) => setForm({ ...form, tgl_pendirian: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 disabled:opacity-60" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Nama Kepala Sekolah</label>
              <input type="text" disabled={isLocked} value={form.nama_kepsek} onChange={(e) => setForm({ ...form, nama_kepsek: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 disabled:opacity-60" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">NIP Kepala Sekolah</label>
              <input type="text" disabled={isLocked} value={form.nip_kepsek} onChange={(e) => setForm({ ...form, nip_kepsek: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-mono disabled:opacity-60" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <ImageIcon size={16} className="text-amber-500" /> Aset Resmi (Logo, Kop Surat, Stempel & TTD Kepsek)
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: '1. Logo Sekolah', key: 'logo_url', fallback: '/logo/logo.png' },
              { label: '2. Kop Surat Resmi', key: 'kop_surat_url', fallback: '/logo/kop.png' },
              { label: '3. Stempel Digital', key: 'stempel_url', fallback: '/logo/stempel.png' },
              { label: '4. TTD Kepsek', key: 'ttd_kepsek_url', fallback: '/logo/tandatangan.png' },
            ].map((item) => (
              <div key={item.key} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
                <p className="text-[10px] font-bold text-slate-500 uppercase m-0">{item.label}</p>
                <div className="w-full h-20 bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden p-1.5">
                  <img src={(form as any)[item.key] || item.fallback} alt={item.label} className="w-full h-full object-contain" />
                </div>
                <label className={`h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'}`}>
                  <UploadCloud size={12} /> Ganti Aset
                  <input type="file" disabled={isLocked} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, item.key)} />
                </label>
              </div>
            ))}
          </div>
        </div>
      </form>
    </div>
  );
}
