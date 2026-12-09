'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { Megaphone, Calendar, Loader2, ShieldCheck } from 'lucide-react';

export default function TeacherPengumumanPage() {
  const [announcements, setAnnouncements] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    async function fetchAnnouncements() {
      try {
        setLoading(true);
        // Menarik data maklumat resmi yang diterbitkan oleh pihak staf administrasi
        const { data } = await supabase
          .from('announcements')
          .select('*')
          .order('created_at', { ascending: false });

        if (data) setAnnouncements(data);
      } catch (err) {
        console.error('Gagal mengambil data maklumat pusat:', err);
      } finally {
        setLoading(false);
      }
    }
    fetchAnnouncements();
  }, []);

  if (!mounted) return null;

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 max-w-3xl mx-auto space-y-5 antialiased text-slate-800 select-none">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />
      
      {/* HEADER BANNER UTAMA */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-3xs flex items-center gap-4 text-left">
        <div className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50 shrink-0">
          <Megaphone size={20} className="stroke-[2]" />
        </div>
        <div className="space-y-0.5">
          <h1 className="text-lg font-semibold text-slate-900 m-0 tracking-tight">Papan Informasi Pusat</h1>
          <p className="text-xs text-slate-400 font-normal m-0">Maklumat, regulasi, dan nota dinas resmi internal SMA Cendekia Nusantara.</p>
        </div>
      </div>

      {/* FEED CONTAINER FEED LIST PENGUMUMAN */}
      <div className="space-y-4">
        {loading ? (
          <div className="flex h-40 flex-col items-center justify-center gap-2 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
            <Loader2 className="animate-spin text-slate-700" size={20} />
            <p className="text-xs font-normal text-slate-400 m-0">Sinkronisasi maklumat sekretariat...</p>
          </div>
        ) : announcements.length === 0 ? (
          <div className="bg-white border border-slate-200/60 text-center py-16 rounded-2xl shadow-3xs">
            <p className="text-xs font-normal text-slate-400 italic m-0">Belum ada maklumat atau agenda pengumuman resmi yang diterbitkan.</p>
          </div>
        ) : (
          announcements.map((item, index) => (
            <div 
              key={item.id || index} 
              className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-3xs space-y-3 relative overflow-hidden text-left transition-all hover:border-slate-300"
            >
              
              {/* PANEL ATAS VALIDITAS DOKUMEN */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-200/40">
                  <Calendar size={11} className="text-slate-400" />
                  <span>
                    {new Date(item.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                  </span>
                </div>
                <span className="flex items-center gap-1 text-[10px] font-medium text-indigo-700 bg-indigo-50 border border-indigo-200/40 px-2 py-0.5 rounded-md shadow-3xs">
                  <ShieldCheck size={11} className="text-indigo-600" /> Sekretariat Sekolah
                </span>
              </div>

              {/* KONTEN INFORMASI UTAMA */}
              <div className="space-y-1.5 pt-0.5">
                <h3 className="font-semibold text-sm tracking-tight text-slate-900 leading-snug m-0">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed font-normal whitespace-pre-line text-justify m-0">
                  {item.content}
                </p>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}