'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Megaphone, Loader2, AlertCircle, CheckCircle2, Trash2, Calendar, Users, GraduationCap, UserCheck } from 'lucide-react';

interface Announcement {
  id: string | number;
  title: string;
  content: string;
  target: string;
  date: string;
  created_at?: string;
}

export default function StaffPengumumanPage() {
  const [annTitle, setAnnTitle] = useState('');
  const [annContent, setAnnContent] = useState('');
  const [target, setTarget] = useState('all');
  const [loadingAnn, setLoadingAnn] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });

  // State untuk daftar pengumuman
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [loadingFetch, setLoadingFetch] = useState(true);

  // Mengambil daftar pengumuman dari Supabase
  const fetchAnnouncements = async () => {
    setLoadingFetch(true);
    try {
      const { data, error } = await supabase
        .from('announcements')
        .select('*')
        .neq('target', 'public')
        .order('id', { ascending: false });

      if (error) throw error;
      if (data) setAnnouncements(data);
    } catch (err: any) {
      console.error('Gagal mengambil daftar pengumuman:', err.message);
    } finally {
      setLoadingFetch(false);
    }
  };

  useEffect(() => { 
    setMounted(true); 
    fetchAnnouncements();
  }, []);

  // Menerbitkan pengumuman baru
  const handlePublishAnnouncement = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatusMessage({ text: '', isError: false });

    if (!annTitle.trim() || !annContent.trim()) {
      setStatusMessage({ text: 'Mohon isi Judul dan Konten informasi pengumuman secara lengkap!', isError: true });
      return;
    }

    try {
      setLoadingAnn(true);

      const todayDate = new Date().toISOString().split('T')[0];
      
      const { error } = await supabase
        .from('announcements')
        .insert([{ 
          title: annTitle.trim(), 
          content: annContent.trim(),
          target: target,
          date: todayDate 
        }]);

      if (error) throw error;

      setStatusMessage({ 
        text: `Pengumuman berhasil dipublikasikan untuk kategori: [${target.toUpperCase()}]`, 
        isError: false 
      });
      setAnnTitle('');
      setAnnContent('');
      setTarget('all');
      await fetchAnnouncements();
    } catch (err: any) {
      setStatusMessage({ 
        text: `Gagal menerbitkan pengumuman: ${err.message}`, 
        isError: true 
      });
      console.error('Database Error:', err);
    } finally {
      setLoadingAnn(false);
    }
  };

  // Menghapus pengumuman permanen dari database
  const handleDeleteAnnouncement = async (id: string | number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus pengumuman ini secara permanen?')) return;

    setStatusMessage({ text: '', isError: false });

    try {
      // Menangani fleksibilitas tipe data ID (string / number)
      const parsedId = typeof id === 'string' && !isNaN(Number(id)) ? Number(id) : id;

      const { error } = await supabase
        .from('announcements')
        .delete()
        .eq('id', parsedId);

      if (error) throw error;

      setStatusMessage({ text: 'Pengumuman berhasil dihapus dari sistem.', isError: false });
      
      // Re-fetch data mutakhir langsung dari server
      await fetchAnnouncements();
    } catch (err: any) {
      setStatusMessage({ text: `Gagal menghapus pengumuman: ${err.message}`, isError: true });
      console.error('Delete Error:', err);
    }
  };

  // Badge Target Tampilan
  const renderTargetBadge = (targetType: string) => {
    switch (targetType) {
      case 'teacher':
        return (
          <span className="bg-purple-50 text-purple-700 border border-purple-200/50 px-2 py-0.5 rounded text-[10px] flex items-center gap-1 w-fit uppercase font-normal">
            <UserCheck size={11} /> Khusus Guru
          </span>
        );
      case 'student':
        return (
          <span className="bg-amber-50 text-amber-700 border border-amber-200/50 px-2 py-0.5 rounded text-[10px] flex items-center gap-1 w-fit uppercase font-normal">
            <GraduationCap size={11} /> Khusus Siswa
          </span>
        );
      default:
        return (
          <span className="bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded text-[10px] flex items-center gap-1 w-fit uppercase font-normal">
            <Users size={11} /> Semua (Guru & Siswa)
          </span>
        );
    }
  };

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 max-w-4xl mx-auto space-y-6 antialiased text-slate-800 select-none font-normal text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      {/* NOTIFIKASI INFORMASI SINKRONISASI */}
      {statusMessage.text && (
        <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border text-left animate-in fade-in duration-200 ${
          statusMessage.isError ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
        }`}>
          {statusMessage.isError ? (
            <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-500 stroke-[1.5]" />
          ) : (
            <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600 stroke-[1.5]" />
          )}
          <span className="leading-relaxed">{statusMessage.text}</span>
        </div>
      )}

      {/* FORMULIR BUAT PENGUMUMAN */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4 text-left font-normal">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-3 font-normal">
          <Megaphone size={16} className="text-slate-700 stroke-[1.5]" />
          <h2 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">Diseminasi Pengumuman Sekolah</h2>
        </div>
        
        <form onSubmit={handlePublishAnnouncement} className="space-y-4 font-normal">
          <div className="space-y-1 font-normal">
            <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Target Otoritas Penerima</label>
            <select 
              value={target} 
              onChange={(e) => setTarget(e.target.value)} 
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 h-9 text-xs text-slate-700 focus:outline-none focus:border-slate-950 transition-colors cursor-pointer outline-none font-normal"
            >
              <option value="all">SEMUA (GURU & SISWA)</option>
              <option value="teacher">KHUSUS INTERNAL GURU</option>
              <option value="student">KHUSUS INTERNAL SISWA</option>
            </select>
          </div>

          <div className="space-y-1 font-normal">
            <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Judul Maklumat</label>
            <input 
              type="text" 
              placeholder="Contoh: Lampiran Memo Rapat Kerja Kedinasan" 
              value={annTitle} 
              onChange={(e) => setAnnTitle(e.target.value)} 
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-3 h-9 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" 
            />
          </div>

          <div className="space-y-1 font-normal">
            <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Isi Konten Informasi</label>
            <textarea 
              rows={4} 
              placeholder="Tulis rincian maklumat resmi internal sekolah..." 
              value={annContent} 
              onChange={(e) => setAnnContent(e.target.value)} 
              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all resize-none outline-none font-normal" 
            />
          </div>

          <button 
            type="submit" 
            disabled={loadingAnn} 
            className="w-full h-9 bg-slate-950 text-white rounded-lg text-xs uppercase hover:bg-slate-800 disabled:opacity-50 transition-colors shadow-3xs border-none cursor-pointer flex items-center justify-center gap-1.5 font-normal outline-none tracking-wide"
          >
            {loadingAnn ? (
              <>
                <Loader2 size={13} className="animate-spin" />
                <span>Menyiarkan Maklumat...</span>
              </>
            ) : (
              <span>Siarkan Pengumuman Pusat</span>
            )}
          </button>
        </form>
      </div>

      {/* DAFTAR PENGUMUMAN TERBIT & FITUR HAPUS */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4 text-left">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3">
          <h2 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">Daftar Pengumuman Aktif ({announcements.length})</h2>
          <button onClick={fetchAnnouncements} className="text-[10px] text-slate-400 hover:text-slate-950 bg-transparent border-none cursor-pointer">Segarkan Data</button>
        </div>

        {loadingFetch ? (
          <div className="text-center py-8 text-xs text-slate-400">
            <Loader2 size={16} className="animate-spin mx-auto mb-1" /> Memuat daftar pengumuman...
          </div>
        ) : announcements.length === 0 ? (
          <div className="text-center py-8 text-xs text-slate-400 italic">
            Belum ada pengumuman yang diterbitkan.
          </div>
        ) : (
          <div className="space-y-3">
            {announcements.map((item) => (
              <div key={item.id} className="p-4 rounded-xl border border-slate-200/60 bg-slate-50/30 hover:border-slate-300 transition-all space-y-2">
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    {renderTargetBadge(item.target)}
                    <h3 className="text-xs font-normal text-slate-900 m-0 uppercase tracking-tight">{item.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAnnouncement(item.id)}
                    className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                    title="Hapus Pengumuman"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>

                <p className="text-xs text-slate-600 font-normal m-0 whitespace-pre-line leading-relaxed">
                  {item.content}
                </p>

                <div className="flex items-center gap-1 text-[10px] text-slate-400 pt-1 border-t border-slate-100">
                  <Calendar size={11} />
                  <span>Diterbitkan: {item.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}