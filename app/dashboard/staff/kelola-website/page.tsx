'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Layout, Save, UploadCloud, CheckCircle2, Loader2,
  Phone, Mail, MapPin, Camera, Plus, Trash2, Megaphone, Globe, Calendar, Newspaper
} from 'lucide-react';

export default function KelolaWebsiteSekolahPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const [form, setForm] = useState({
    pengumuman_ticker: '',
    hero_title: '',
    hero_subtitle: '',
    sambutan_kepsek: '',
    hero_bg_url: '/logo/logo.png',
    foto_kepsek_url: '/images/kepsek.jpg',
    telepon: '',
    email: '',
    alamat_sekolah: '',
  });

  const [galleryList, setGalleryList] = useState<any[]>([]);
  const [newGalleryTitle, setNewGalleryTitle] = useState('');
  const [newGalleryDesc, setNewGalleryDesc] = useState('');
  const [uploadingGallery, setUploadingGallery] = useState(false);
  const [agendaList, setAgendaList] = useState<any[]>([]);
  const [publicNewsList, setPublicNewsList] = useState<any[]>([]);
  const [newsTitle, setNewsTitle] = useState('');
  const [newsContent, setNewsContent] = useState('');
  const [agDay, setAgDay] = useState('15');
  const [agMonth, setAgMonth] = useState('JAN');
  const [agTitle, setAgTitle] = useState('');
  const [agLoc, setAgLoc] = useState('');

  const loadData = async () => {
    setLoading(true);
    try {
      const { data } = await supabase.from('school_settings').select('*').eq('id', 1).maybeSingle();
      if (data) {
        setForm({
          pengumuman_ticker: data.pengumuman_ticker || '',
          hero_title: data.hero_title || '',
          hero_subtitle: data.hero_subtitle || '',
          sambutan_kepsek: data.sambutan_kepsek || '',
          hero_bg_url: data.hero_bg_url || '/logo/logo.png',
          foto_kepsek_url: data.foto_kepsek_url || '/images/kepsek.jpg',
          telepon: data.telepon || '',
          email: data.email || '',
          alamat_sekolah: data.alamat_sekolah || '',
        });
      }
      const { data: gal } = await supabase.from('school_gallery').select('*').order('created_at', { ascending: false });
      if (gal) setGalleryList(gal);
      const { data: agd } = await supabase.from('school_agendas').select('*').order('created_at', { ascending: true });
      if (agd) setAgendaList(agd);
      const { data: pubNews } = await supabase
        .from('announcements')
        .select('*')
        .eq('target', 'public')
        .order('id', { ascending: false });
      if (pubNews) setPublicNewsList(pubNews);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadData(); }, []);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>, field: 'hero_bg_url' | 'foto_kepsek_url') => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSaving(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `website/${field}_${Date.now()}.${ext}`;
      const { error } = await supabase.storage.from('school-assets').upload(filePath, file, { upsert: true });
      if (error) throw error;
      const { data } = supabase.storage.from('school-assets').getPublicUrl(filePath);
      setForm((prev) => ({ ...prev, [field]: data.publicUrl }));
      setMessage({ type: 'success', text: 'Foto berhasil diunggah! Klik Simpan Tampilan Website.' });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Gagal upload: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const { error } = await supabase.from('school_settings').update({
        ...form,
        updated_at: new Date().toISOString(),
      }).eq('id', 1);
      if (error) throw error;
      setMessage({ type: 'success', text: 'Tampilan Beranda, Banner, Sambutan & Kontak berhasil diperbarui!' });
    } catch (err: any) {
      setMessage({ type: 'error', text: `Gagal menyimpan: ${err.message}` });
    } finally {
      setSaving(false);
    }
  };

  const handleAddGallery = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!newGalleryTitle.trim()) {
      alert('Isi Judul Kegiatan terlebih dahulu!');
      return;
    }
    setUploadingGallery(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `galeri/galeri_${Date.now()}.${ext}`;
      await supabase.storage.from('school-assets').upload(filePath, file, { upsert: true });
      const { data } = supabase.storage.from('school-assets').getPublicUrl(filePath);
      await supabase.from('school_gallery').insert([{
        title: newGalleryTitle,
        desc_text: newGalleryDesc,
        image_url: data.publicUrl,
      }]);
      setNewGalleryTitle('');
      setNewGalleryDesc('');
      loadData();
      setMessage({ type: 'success', text: 'Foto kegiatan berhasil ditambahkan ke galeri website!' });
    } catch (err: any) {
      alert(`Gagal upload galeri: ${err.message}`);
    } finally {
      setUploadingGallery(false);
    }
  };

  const handleAddPublicNews = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsTitle.trim() || !newsContent.trim()) return alert('Isi Judul dan Ringkasan Berita Beranda terlebih dahulu!');
    const todayDate = new Date().toISOString().split('T')[0];
    await supabase.from('announcements').insert([{
      title: newsTitle.trim(),
      content: newsContent.trim(),
      target: 'public',
      date: todayDate,
    }]);
    setNewsTitle('');
    setNewsContent('');
    loadData();
    setMessage({ type: 'success', text: 'Berita & Pengumuman Beranda berhasil diterbitkan ke halaman depan!' });
  };

  const handleDeletePublicNews = async (id: string | number) => {
    if (!confirm('Hapus berita ini dari halaman Beranda?')) return;
    await supabase.from('announcements').delete().eq('id', id);
    loadData();
  };

  const handleAddAgenda = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!agTitle.trim()) return alert('Isi Judul Agenda terlebih dahulu!');
    await supabase.from('school_agendas').insert([{
      day_num: agDay.trim() || '01',
      month_short: agMonth.trim().toUpperCase() || 'JAN',
      title: agTitle.trim(),
      location_or_time: agLoc.trim() || 'Kampus Utama'
    }]);
    setAgTitle('');
    setAgLoc('');
    loadData();
    setMessage({ type: 'success', text: 'Agenda kegiatan berhasil ditambahkan ke Beranda!' });
  };

  const handleDeleteAgenda = async (id: string) => {
    if (!confirm('Hapus agenda ini dari Beranda?')) return;
    await supabase.from('school_agendas').delete().eq('id', id);
    loadData();
  };

  const handleDeleteGallery = async (id: number) => {
    if (!confirm('Hapus foto kegiatan ini dari galeri?')) return;
    await supabase.from('school_gallery').delete().eq('id', id);
    loadData();
  };

  if (loading) {
    return (
      <div className="p-12 text-center text-slate-400 text-xs">
        <Loader2 className="w-6 h-6 animate-spin mx-auto text-blue-600 mb-2" /> Memuat Pengaturan Website...
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-6 text-slate-900 font-sans antialiased text-left">
      <div className="bg-white p-5 rounded-2xl border border-slate-200/80 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h1 className="text-base font-bold text-slate-900 flex items-center gap-2 m-0">
            <Globe className="w-5 h-5 text-blue-600" /> Kelola Konten Website, Banner & Galeri
          </h1>
          <p className="text-xs text-slate-400 m-0 mt-0.5">
            Perbarui banner utama, teks pengumuman berjalan, sambutan kepala sekolah, kontak, dan dokumentasi kegiatan.
          </p>
        </div>
        <button
          onClick={handleSave}
          disabled={saving}
          className="h-9 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-semibold flex items-center gap-2 cursor-pointer border-none"
        >
          {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan Tampilan Website
        </button>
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
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <Layout size={16} className="text-blue-600" /> Banner Utama, Foto Kepsek & Sambutan
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">Foto Gedung / Banner Beranda</p>
              <div className="w-full h-28 bg-white rounded-lg border border-slate-200 overflow-hidden">
                <img src={form.hero_bg_url} alt="Banner" className="w-full h-full object-cover" />
              </div>
              <label className="h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer hover:bg-slate-100">
                <UploadCloud size={12} /> Ganti Foto Banner
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadImage(e, 'hero_bg_url')} />
              </label>
            </div>

            <div className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <p className="text-[10px] font-bold text-slate-500 uppercase m-0">Foto Sambutan Kepala Sekolah</p>
              <div className="w-24 h-28 mx-auto bg-white rounded-lg border border-slate-200 overflow-hidden">
                <img src={form.foto_kepsek_url} alt="Kepsek" className="w-full h-full object-cover" />
              </div>
              <label className="h-8 px-3 bg-white border border-slate-300 text-slate-700 rounded-lg text-[10px] font-bold flex items-center justify-center gap-1 cursor-pointer hover:bg-slate-100">
                <UploadCloud size={12} /> Ganti Foto Kepsek
                <input type="file" accept="image/*" className="hidden" onChange={(e) => handleUploadImage(e, 'foto_kepsek_url')} />
              </label>
            </div>
          </div>

          <div className="space-y-3 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><Megaphone size={12} /> Teks Pengumuman Berjalan (Ticker)</label>
              <input type="text" value={form.pengumuman_ticker} onChange={(e) => setForm({ ...form, pengumuman_ticker: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Judul Banner Beranda</label>
              <input type="text" value={form.hero_title} onChange={(e) => setForm({ ...form, hero_title: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-bold" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Sub-Judul Banner</label>
              <textarea rows={2} value={form.hero_subtitle} onChange={(e) => setForm({ ...form, hero_subtitle: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase">Kata Sambutan Kepala Sekolah</label>
              <textarea rows={3} value={form.sambutan_kepsek} onChange={(e) => setForm({ ...form, sambutan_kepsek: e.target.value })} className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
          <h2 className="text-xs font-bold uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
            <MapPin size={16} className="text-emerald-600" /> Kontak & Alamat Layanan Publik
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><Phone size={12} /> Telepon / WA</label>
              <input type="text" value={form.telepon} onChange={(e) => setForm({ ...form, telepon: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><Mail size={12} /> Email</label>
              <input type="text" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3" />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold uppercase flex items-center gap-1"><MapPin size={12} /> Alamat</label>
              <input type="text" value={form.alamat_sekolah} onChange={(e) => setForm({ ...form, alamat_sekolah: e.target.value })} className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3" />
            </div>
          </div>
        </div>
      </form>

      
      
      {/* KELOLA BERITA & PENGUMUMAN BERANDA (PUBLIK) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
        <div className="border-b border-slate-100 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-wide m-0 flex items-center gap-1.5">
            <Newspaper size={16} className="text-blue-600" /> Berita & Pengumuman Beranda (Halaman Depan Publik)
          </h2>
          <p className="text-[11px] text-slate-400 m-0 mt-0.5">
            Konten di sini tampil di halaman utama website & halaman /berita (terpisah dari pengumuman internal Guru & Siswa).
          </p>
        </div>

        <form onSubmit={handleAddPublicNews} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 text-xs">
          <p className="text-xs font-bold text-slate-800 m-0 flex items-center gap-1"><Plus size={14} /> Terbitkan Berita / Pengumuman Beranda Baru</p>
          <input
            type="text"
            placeholder="Judul Berita atau Pengumuman Publik..."
            value={newsTitle}
            onChange={(e) => setNewsTitle(e.target.value)}
            className="w-full h-9 bg-white border border-slate-200 rounded-xl px-3 font-semibold"
          />
          <textarea
            rows={3}
            placeholder="Isi ringkasan berita atau pengumuman untuk pengunjung website..."
            value={newsContent}
            onChange={(e) => setNewsContent(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl p-3"
          />
          <button type="submit" className="h-9 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border-none">
            <Plus size={14} /> Terbitkan ke Beranda
          </button>
        </form>

        <div className="space-y-2.5 pt-2">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
              Riwayat Berita Beranda Tayang ({publicNewsList.length})
            </span>
            <span className="text-[10px] text-slate-400">Klik ikon sampah untuk menarik/menghapus berita dari Beranda</span>
          </div>
          {publicNewsList.length === 0 ? (
            <p className="text-xs text-slate-400 italic m-0">Belum ada berita beranda khusus. Tambahkan melalui form di atas.</p>
          ) : (
            publicNewsList.map((item) => (
              <div key={item.id} className="border border-slate-200 rounded-xl p-3.5 bg-white flex items-start justify-between gap-3">
                <div className="space-y-1 min-w-0">
                  <span className="text-[10px] font-bold bg-blue-50 text-blue-800 px-2 py-0.5 rounded-md">
                    BERITA BERANDA • {item.date}
                  </span>
                  <h4 className="text-xs font-bold text-slate-900 m-0">{item.title}</h4>
                  <p className="text-[11px] text-slate-500 m-0 line-clamp-2">{item.content}</p>
                </div>
                <button type="button" onClick={() => handleDeletePublicNews(item.id)} title="Hapus Berita dari Beranda" className="h-8 px-2.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-lg flex items-center gap-1 text-[10px] font-bold shrink-0 border-none cursor-pointer transition-colors">
                  <Trash2 size={12} /> Hapus
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      {/* KELOLA AGENDA KEGIATAN MENDATANG */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-2">
          <h2 className="text-xs font-bold uppercase tracking-wide m-0 flex items-center gap-1.5">
            <Calendar size={16} className="text-blue-600" /> Agenda Kegiatan Mendatang (Tampil di Beranda)
          </h2>
          <a href="/dashboard/staff/pengumuman" className="text-[11px] font-bold text-blue-700 hover:underline">
            Kelola Berita & Pengumuman →
          </a>
        </div>

        <form onSubmit={handleAddAgenda} className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <p className="text-xs font-bold text-slate-800 m-0 flex items-center gap-1"><Plus size={14} /> Tambah Agenda Baru</p>
          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2.5 text-xs">
            <input type="text" maxLength={2} placeholder="Tgl (15)" value={agDay} onChange={(e) => setAgDay(e.target.value)} className="h-9 bg-white border border-slate-200 rounded-xl px-3 text-center font-bold" />
            <input type="text" maxLength={3} placeholder="Bln (JAN)" value={agMonth} onChange={(e) => setAgMonth(e.target.value)} className="h-9 bg-white border border-slate-200 rounded-xl px-3 text-center font-bold uppercase" />
            <input type="text" placeholder="Judul Agenda Kegiatan..." value={agTitle} onChange={(e) => setAgTitle(e.target.value)} className="col-span-2 h-9 bg-white border border-slate-200 rounded-xl px-3" />
            <input type="text" placeholder="Lokasi / Jam (misal: Aula Utama)" value={agLoc} onChange={(e) => setAgLoc(e.target.value)} className="col-span-2 h-9 bg-white border border-slate-200 rounded-xl px-3" />
          </div>
          <button type="submit" className="h-9 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer border-none">
            <Plus size={14} /> Tambahkan Agenda ke Beranda
          </button>
        </form>

        <div className="flex items-center justify-between pt-2">
          <span className="text-[11px] font-bold text-slate-600 uppercase tracking-wider">
            Riwayat Agenda Tayang ({agendaList.length})
          </span>
          <span className="text-[10px] text-slate-400">Hapus agenda yang sudah selesai dilaksanakan</span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {agendaList.map((ag) => (
            <div key={ag.id} className="border border-slate-200 rounded-xl p-3 bg-white flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-11 h-11 rounded-xl bg-blue-900 text-white flex flex-col items-center justify-center shrink-0">
                  <span className="text-xs font-black leading-none">{ag.day_num}</span>
                  <span className="text-[9px] font-bold uppercase mt-0.5">{ag.month_short}</span>
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 truncate m-0">{ag.title}</h4>
                  <p className="text-[11px] text-slate-500 truncate m-0">{ag.location_or_time}</p>
                </div>
              </div>
              <button type="button" onClick={() => handleDeleteAgenda(ag.id)} title="Hapus Agenda" className="h-8 px-2.5 bg-rose-50 hover:bg-rose-600 text-rose-600 hover:text-white rounded-lg flex items-center gap-1 text-[10px] font-bold shrink-0 border-none cursor-pointer transition-colors">
                <Trash2 size={12} /> Hapus
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-4">
        <h2 className="text-xs font-bold uppercase tracking-wide border-b border-slate-100 pb-2 m-0 flex items-center gap-1.5">
          <Camera size={16} className="text-blue-600" /> Galeri Foto Kegiatan Sekolah
        </h2>
        <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
          <p className="text-xs font-bold text-slate-800 m-0 flex items-center gap-1"><Plus size={14} /> Tambah Foto Galeri Baru</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <input type="text" placeholder="Judul Kegiatan..." value={newGalleryTitle} onChange={(e) => setNewGalleryTitle(e.target.value)} className="h-9 bg-white border border-slate-200 rounded-xl px-3" />
            <input type="text" placeholder="Deskripsi Singkat..." value={newGalleryDesc} onChange={(e) => setNewGalleryDesc(e.target.value)} className="h-9 bg-white border border-slate-200 rounded-xl px-3" />
          </div>
          <label className="h-9 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 w-fit cursor-pointer">
            {uploadingGallery ? <Loader2 size={14} className="animate-spin" /> : <UploadCloud size={14} />} Upload Foto Galeri
            <input type="file" accept="image/*" disabled={uploadingGallery} className="hidden" onChange={handleAddGallery} />
          </label>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          {galleryList.map((item) => (
            <div key={item.id} className="border border-slate-200 rounded-xl p-2.5 bg-white space-y-2 relative">
              <div className="w-full h-28 bg-slate-100 rounded-lg overflow-hidden">
                <img src={item.image_url} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-slate-900 truncate m-0">{item.title}</h4>
                <p className="text-[10px] text-slate-400 line-clamp-2 m-0">{item.desc_text}</p>
              </div>
              <button type="button" onClick={() => handleDeleteGallery(item.id)} className="w-7 h-7 bg-rose-600 text-white rounded-lg flex items-center justify-center absolute top-1 right-1 border-none cursor-pointer">
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
