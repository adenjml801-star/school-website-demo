'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Building2, Save, UploadCloud, CheckCircle2, 
  Image as ImageIcon, ShieldCheck, Loader2,
  Lock, Unlock, Layout, Phone, Mail, MapPin, KeyRound, Eye, EyeOff,
  Camera, Plus, Trash2, Megaphone
} from 'lucide-react';

const DEFAULT_SETTINGS = {
  nama_sekolah: 'SMA CENDEKIA NUSANTARA',
  npsn: '20298765',
  sk_pendirian: 'SK Pendirian No: 732/102.5.9/PR/2000',
  tgl_pendirian: '8 Agustus 2000',
  alamat_sekolah: 'Jl. Cendekia Raya No. 88, Kota Bogor, Jawa Barat 16121',
  telepon: '0812-9900-8877',
  email: 'info@smacendekianusantara.sch.id',
  nama_kepsek: 'Drs. H. Ahmad Fauzan, S.Pd., M.Pd.',
  nip_kepsek: '19880512 201403 1 002',
  sambutan_kepsek: 'Assalamu’alaikum Wr. Wb. Selamat datang di portal sistem informasi akademik SMA Cendekia Nusantara. Situs ini dikembangkan secara resmi sebagai instrumen transparansi tata kelola data pendidikan, efisiensi manajemen internal harian lembaga, sekaligus jembatan integrasi bagi seluruh pemangku kepentingan.',
  hero_title: 'MEMBENTUK GENERASI CERDAS, UNGGUL & BERAKHLAK MULIA',
  hero_subtitle: 'Selamat datang di SMA Cendekia Nusantara. Kami berkomitmen menyediakan lingkungan belajar sekolah menengah yang adaptif teknologi, berdisiplin tinggi, serta kokoh dalam pengkondisian karakter spiritual anak didik.',
  pengumuman_ticker: 'Selamat Datang di Portal Resmi SMA Cendekia Nusantara • Sistem Penerimaan Murid Baru (SPMB) TA 2026/2027 Gelombang 1 Telah Resmi Dibuka Online!',
  logo_url: '/logo/logo.png',
  foto_kepsek_url: '/images/kepsek.jpg',
  stempel_url: '/logo/stempel.png',
  ttd_kepsek_url: '/logo/tandatangan.png',
  kop_surat_url: '/logo/kop.png',
  hero_bg_url: '/logo/logo.png',
};

export default function MasterIdentitasSekolahPage() {
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [isLocked, setIsLocked] = useState<boolean>(true);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState(DEFAULT_SETTINGS);

  // GALERI STATE
  const [galleryList, setGalleryList] = useState<any[]>([]);
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryDesc, setNewGalleryDesc] = useState('');
  const [uploadingGallery, setUploadingGallery] = useState(false);

  // FETCH ALL DATA
  const loadAllData = async () => {
    setLoading(true);
    try {
      const { data: setRes } = await supabase.from('school_settings').select('*').eq('id', 1).maybeSingle();
      if (setRes) {
        setForm({
          nama_sekolah: setRes.nama_sekolah || DEFAULT_SETTINGS.nama_sekolah,
          npsn: setRes.npsn || DEFAULT_SETTINGS.npsn,
          sk_pendirian: setRes.sk_pendirian || DEFAULT_SETTINGS.sk_pendirian,
          tgl_pendirian: setRes.tgl_pendirian || DEFAULT_SETTINGS.tgl_pendirian,
          alamat_sekolah: setRes.alamat_sekolah || DEFAULT_SETTINGS.alamat_sekolah,
          telepon: setRes.telepon || DEFAULT_SETTINGS.telepon,
          email: setRes.email || DEFAULT_SETTINGS.email,
          nama_kepsek: setRes.nama_kepsek || DEFAULT_SETTINGS.nama_kepsek,
          nip_kepsek: setRes.nip_kepsek || DEFAULT_SETTINGS.nip_kepsek,
          sambutan_kepsek: setRes.sambutan_kepsek || DEFAULT_SETTINGS.sambutan_kepsek,
          hero_title: setRes.hero_title || DEFAULT_SETTINGS.hero_title,
          hero_subtitle: setRes.hero_subtitle || DEFAULT_SETTINGS.hero_subtitle,
          pengumuman_ticker: setRes.pengumuman_ticker || DEFAULT_SETTINGS.pengumuman_ticker,
          logo_url: setRes.logo_url || DEFAULT_SETTINGS.logo_url,
          foto_kepsek_url: setRes.foto_kepsek_url || DEFAULT_SETTINGS.foto_kepsek_url,
          stempel_url: setRes.stempel_url || DEFAULT_SETTINGS.stempel_url,
          ttd_kepsek_url: setRes.ttd_kepsek_url || DEFAULT_SETTINGS.ttd_kepsek_url,
          kop_surat_url: setRes.kop_surat_url || DEFAULT_SETTINGS.kop_surat_url,
          hero_bg_url: setRes.hero_bg_url || DEFAULT_SETTINGS.hero_bg_url,
        });
      }

      const { data: galRes } = await supabase.from('school_gallery').select('*').order('created_at', { ascending: false });
      if (galRes) setGalleryList(galRes);

    } catch (err) {
      console.error('Fetch settings error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (typeof window !== 'undefined' && sessionStorage.getItem('owner_master_unlocked') === '1') {
      setOwnerAuthorized(true);
    }
    loadAllData();
  }, []);

  const handleUnlockOwner = (e: React.FormEvent) => {
    e.preventDefault();
    if (pinInput.trim() === OWNER_MASTER_PIN) {
      setOwnerAuthorized(true);
      setPinError('');
      sessionStorage.setItem('owner_master_unlocked', '1');
    } else {
      setPinError('PIN Master Owner tidak valid. Akses ditolak.');
    }
  };

  // UPLOAD ASSET MEDIA DARI STORAGE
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

      const { data: publicUrlData } = supabase.storage.from('school-assets').getPublicUrl(filePath);
      
      setForm((prev) => ({ ...prev, [fieldName]: publicUrlData.publicUrl }));
      setMessage({ type: 'success', text: `Aset ${fieldName.replace('_url', '')} berhasil diperbarui!` });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Gagal upload: ${err.message || 'Pastikan bucket school-assets sudah ada'}` });
    } finally {
      setSaving(false);
    }
  };

  // TAMBAH FOTO GALERI
  const handleAddGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!newGalleryTitle) {
      alert('Isi Judul Kegiatan Foto terlebih dahulu!');
      return;
    }

    setUploadingGallery(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `galeri/galeri_${Date.now()}.${fileExt}`;
      
      await supabase.storage.from('school-assets').upload(filePath, file, { upsert: true });
      const { data } = supabase.storage.from('school-assets').getPublicUrl(filePath);

      await supabase.from('school_gallery').insert([{
        title: newGalleryTitle,
        desc_text: newGalleryDesc,
        image_url: data.publicUrl
      }]);

      setNewGalleryTitle('');
      setNewGalleryDesc('');
      loadAllData();
      setMessage({ type: 'success', text: 'Foto kegiatan berhasil ditambahkan ke galeri web depan!' });
    } catch (err: any) {
      alert(`Gagal upload galeri: ${err.message}`);
    } finally {
      setUploadingGallery(false);
    }
  };

  // HAPUS FOTO GALERI
  const handleDeleteGallery = async (id: number) => {
    if (!confirm('Hapus foto ini dari galeri website depan?')) return;
    await supabase.from('school_gallery').delete().eq('id', id);
    loadAllData();
  };

  // SIMPAN KONFIGURASI PUSAT
  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked) {
      setMessage({ type: 'error', text: 'Buka kunci edit terlebih dahulu!' });
      return;
    }

    setSaving(true);
    setMessage(null);

    try {
      const { error } = await supabase.from('school_settings').upsert({
        id: 1,
        ...form,
        updated_at: new Date().toISOString(),
      });

      if (error) throw error;

      setIsLocked(true);
      setMessage({ type: 'success', text: 'Semua perubahan identitas & website berhasil disimpan secara Live!' });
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
            <h1 className="text-lg font-extrabold tracking-tight">Otentikasi Master Identitas</h1>
            <p className="text-xs text-slate-400">Masukkan PIN Master Owner untuk mengelola identitas, kop surat, stempel, TTD, dan aset website.</p>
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
      <div className="p-12 text-center text-slate-400 font-sans text-xs">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-amber-500 mb-2" />
        <p className="m-0">Memuat CMS Identitas Sekolah...</p>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 text-slate-900 font-sans antialiased select-none text-left">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; }
      ` }} />

      {/* HEADER BAR CMS */}
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-900 flex items-center gap-2 m-0">
            <Building2 className="w-5 h-5 text-amber-500" /> [OWNER CONSOLE] Master Identitas & White-Label Setup
          </h1>
          <p className="text-xs text-slate-400 m-0 mt-0.5">
            Satu pusat kontrol untuk mengubah Logo, Banner, Kop Surat, Stempel, TTD Kepsek, dan Galeri.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsLocked(!isLocked)}
            className={`h-9 px-3.5 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer border ${
              isLocked 
                ? 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100' 
                : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
            }`}
          >
            {isLocked ? <Lock size={14} /> : <Unlock size={14} />}
            <span>{isLocked ? 'Buka Kunci Edit' : 'Kunci Mode Edit'}</span>
          </button>

          {!isLocked && (
            <button
              onClick={handleSave}
              disabled={saving}
              className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer border-none shadow-3xs"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Save size={15} />} Simpan Perubahan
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
        
        {/* MODUL 1: PROFIL RESMI & LEGALITAS */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <ShieldCheck size={16} className="text-emerald-500" /> Profil Sekolah & Legitimasi Hukum Real
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Nama Resmi Sekolah</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.nama_sekolah}
                onChange={(e) => setForm({ ...form, nama_sekolah: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 font-semibold disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">NPSN Sekolah</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.npsn}
                onChange={(e) => setForm({ ...form, npsn: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 font-mono disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">SK Pendirian Sekolah</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.sk_pendirian}
                onChange={(e) => setForm({ ...form, sk_pendirian: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Tanggal SK Pendirian</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.tgl_pendirian}
                onChange={(e) => setForm({ ...form, tgl_pendirian: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Nama Kepala Sekolah</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.nama_kepsek}
                onChange={(e) => setForm({ ...form, nama_kepsek: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">NIP Kepala Sekolah</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.nip_kepsek}
                onChange={(e) => setForm({ ...form, nip_kepsek: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 font-mono disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>
          </div>
        </div>

        {/* MODUL 2: BANNERS & KONTEN WEBSITE */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <Layout size={16} className="text-blue-500" /> Tampilan Banner & Teks Halaman Depan
          </h2>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><Megaphone size={12} /> Teks Pengumuman Berjalan (Ticker Bar)</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.pengumuman_ticker}
                onChange={(e) => setForm({ ...form, pengumuman_ticker: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100 font-medium"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Judul Utama Banner (Hero Title)</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.hero_title}
                onChange={(e) => setForm({ ...form, hero_title: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 font-bold disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Sub-Judul / Deskripsi Banner</label>
              <textarea
                rows={2}
                disabled={isLocked}
                value={form.hero_subtitle}
                onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Kata Sambutan Resmi Kepala Sekolah</label>
              <textarea
                rows={4}
                disabled={isLocked}
                value={form.sambutan_kepsek}
                onChange={(e) => setForm({ ...form, sambutan_kepsek: e.target.value })}
                className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>
          </div>
        </div>

        {/* MODUL 3: UPLOAD MEDIA ASET LENGKAP */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <ImageIcon size={16} className="text-amber-500" /> Aset Logo, Banner, Kop Surat, Stempel & TTD
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            
            {/* LOGO */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">1. Logo Utama Sekolah</p>
              <div className="w-16 h-16 mx-auto bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                <img src={form.logo_url || '/logo/logo.png'} alt="Logo" className="w-full h-full object-contain" />
              </div>
              <label className={`h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${
                isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'
              }`}>
                <UploadCloud size={12} /> Ganti Logo
                <input type="file" disabled={isLocked} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'logo_url')} />
              </label>
            </div>

            {/* BANNER WEBSITE */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">2. Foto Banner Web Utama</p>
              <div className="w-full h-16 bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden">
                <img src={form.hero_bg_url || '/logo/logo.png'} alt="Hero Banner" className="w-full h-full object-cover" />
              </div>
              <label className={`h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${
                isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'
              }`}>
                <UploadCloud size={12} /> Ganti Banner Web
                <input type="file" disabled={isLocked} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'hero_bg_url')} />
              </label>
            </div>

            {/* FOTO KEPSEK */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">3. Foto Resmi Kepsek</p>
              <div className="w-16 h-16 mx-auto bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden">
                <img src={form.foto_kepsek_url || '/images/kepsek.jpg'} alt="Foto Kepsek" className="w-full h-full object-cover" />
              </div>
              <label className={`h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${
                isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'
              }`}>
                <UploadCloud size={12} /> Ganti Foto Kepsek
                <input type="file" disabled={isLocked} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'foto_kepsek_url')} />
              </label>
            </div>

            {/* KOP SURAT */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">4. Kop Surat Resmi</p>
              <div className="w-full h-16 bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                <img src={form.kop_surat_url || '/logo/kop.png'} alt="Kop Surat" className="w-full h-full object-contain" />
              </div>
              <label className={`h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${
                isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'
              }`}>
                <UploadCloud size={12} /> Ganti Kop Surat
                <input type="file" disabled={isLocked} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'kop_surat_url')} />
              </label>
            </div>

            {/* STEMPEL */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">5. Stempel Basah Digital</p>
              <div className="w-16 h-16 mx-auto bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                <img src={form.stempel_url || '/logo/stempel.png'} alt="Stempel" className="w-full h-full object-contain" />
              </div>
              <label className={`h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${
                isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'
              }`}>
                <UploadCloud size={12} /> Ganti Stempel
                <input type="file" disabled={isLocked} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'stempel_url')} />
              </label>
            </div>

            {/* TTD KEPSEK */}
            <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 text-center space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">6. TTD Digital Kepsek</p>
              <div className="w-16 h-16 mx-auto bg-white rounded-xl border border-slate-200 flex items-center justify-center overflow-hidden p-1">
                <img src={form.ttd_kepsek_url || '/logo/tandatangan.png'} alt="TTD" className="w-full h-full object-contain" />
              </div>
              <label className={`h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 ${
                isLocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer hover:bg-slate-100'
              }`}>
                <UploadCloud size={12} /> Ganti TTD Kepsek
                <input type="file" disabled={isLocked} accept="image/*" className="hidden" onChange={(e) => handleFileUpload(e, 'ttd_kepsek_url')} />
              </label>
            </div>

          </div>
        </div>

        {/* MODUL 4: KONTAK & ALAMAT FOOTER */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
          <h2 className="text-xs font-bold text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <MapPin size={16} className="text-purple-500" /> Informasi Kontak & Alamat Lengkap Real
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><Phone size={12} /> Telepon / WA SPMB</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.telepon}
                onChange={(e) => setForm({ ...form, telepon: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 font-mono disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><Mail size={12} /> Email Resmi Sekolah</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><MapPin size={12} /> Alamat Domisili Sekolah</label>
              <input
                type="text"
                disabled={isLocked}
                value={form.alamat_sekolah}
                onChange={(e) => setForm({ ...form, alamat_sekolah: e.target.value })}
                className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900 disabled:opacity-60 disabled:bg-slate-100"
              />
            </div>
          </div>
        </div>

      </form>

      {/* MODUL 5: KELOLA GALERI FOTO HARI KEGIATAN */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-5">
        <div className="flex justify-between items-center border-b border-slate-100 pb-3">
          <h2 className="text-xs font-bold uppercase tracking-wide m-0 flex items-center gap-1.5 text-slate-900">
            <Camera size={16} className="text-blue-600" /> Upload & Kelola Galeri Foto Aktivitas Siswa
          </h2>
        </div>

        {/* FORM ADD FOTO */}
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <p className="text-xs font-bold text-slate-800 m-0 flex items-center gap-1"><Plus size={14} /> Tambah Foto Galeri Baru</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input 
              type="text" 
              placeholder="Judul Kegiatan (misal: Upacara / Lab Komputer)..." 
              value={newGalleryTitle} 
              onChange={(e) => setNewGalleryTitle(e.target.value)} 
              className="h-9 bg-white border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900" 
            />
            <input 
              type="text" 
              placeholder="Deskripsi Singkat Kegiatan..." 
              value={newGalleryDesc} 
              onChange={(e) => setNewGalleryDesc(e.target.value)} 
              className="h-9 bg-white border border-slate-200 rounded-xl px-3 outline-none focus:border-slate-900" 
            />
          </div>
          <label className={`h-9 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 w-fit cursor-pointer ${uploadingGallery ? 'opacity-50' : ''}`}>
            {uploadingGallery ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />} Upload & Tambahkan ke Website
            <input type="file" accept="image/*" disabled={uploadingGallery} className="hidden" onChange={handleAddGallery} />
          </label>
        </div>

        {/* LIST FOTO GALERI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4 pt-2">
          {galleryList.map((item) => (
            <div key={item.id} className="border border-slate-200 rounded-xl p-2.5 bg-white space-y-2 relative group shadow-2xs">
              <div className="w-full h-28 bg-slate-100 rounded-lg overflow-hidden relative">
                <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="space-y-0.5 text-left">
                <h4 className="text-xs font-bold text-slate-900 truncate m-0">{item.title}</h4>
                <p className="text-[10px] text-slate-400 line-clamp-2 m-0">{item.desc_text}</p>
              </div>
              <button 
                type="button" 
                onClick={() => handleDeleteGallery(item.id)} 
                className="w-7 h-7 bg-rose-600 text-white rounded-lg flex items-center justify-center absolute top-1 right-1 opacity-90 hover:opacity-100 border-none cursor-pointer"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}