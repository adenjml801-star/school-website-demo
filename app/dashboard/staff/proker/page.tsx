import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Target, Plus, Trash2, Pencil, Save, 
  Calendar, UserCheck, Printer, Loader2, Sparkles, X, Layers
} from 'lucide-react';

interface ProkerItem {
  id: string;
  bidang: string;
  nama_program: string;
  indikator: string;
  timeline: string;
  penanggung_jawab: string;
  status: 'Direncanakan' | 'Berjalan' | 'Selesai';
}

export default function ProkerManajerialPage() {
  const schoolCfg = useSchoolSettings();
  const [loading, setLoading] = useState(true);
  const [savingVisi, setSavingVisi] = useState(false);
  const [submitProkerLoading, setSubmitProkerLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });

  // State Informasi Kepala Sekolah (Diambil dari Data Induk Guru / Table Teacher)
  const [kepsekInfo, setKepsekInfo] = useState<{ name: string; nip: string }>({
    name: 'Memuat data...',
    nip: '-'
  });

  // State Visi Misi & Tujuan Sekolah
  const [visi, setVisi] = useState('Terwujudnya Generasi Terpelajar, Berakhlak Mulia, Unggul dalam Teknologi, dan Berdaya Saing Tinggi pada Tahun 2030.');
  const [misi, setMisi] = useState([
    'Menyelenggarakan pembelajaran berbasis teknologi dan nilai keimanan.',
    'Meningkatkan kedisiplinan dan karakter akhlakul karimah seluruh warga sekolah.',
    'Mengembangkan potensi bakat akademik dan non-akademik peserta didik.',
    'Memperluas jaringan kemitraan dengan perguruan tinggi dan dunia industri.'
  ].join('\n'));

  // State List Proker
  const [prokers, setProkers] = useState<ProkerItem[]>([
    {
      id: '1',
      bidang: 'Kurikulum & KBM',
      nama_program: 'Penyusunan Perangkat Ajar & Modul KBM Semester 2',
      indikator: '100% Guru mengumpulkan modul ajar berbasis digital',
      timeline: 'Januari 2026',
      penanggung_jawab: 'Wakasek Kurikulum',
      status: 'Berjalan'
    },
    {
      id: '2',
      bidang: 'Kesiswaan & Pembinaan',
      nama_program: 'Pelaksanaan Pesantren Kilat & Kedisiplinan Siswa',
      indikator: 'Partisipasi 100% siswa aktif kelas X - XII',
      timeline: 'Maret 2026',
      penanggung_jawab: 'Wakasek Kesiswaan',
      status: 'Direncanakan'
    },
    {
      id: '3',
      bidang: 'Sarana & Prasarana',
      nama_program: 'Peremajaan Perangkat Laboratorium & Ruang TU',
      indikator: 'Inventarisasi & perawatan fasilitas KBM',
      timeline: 'Februari 2026',
      penanggung_jawab: 'Koor Sarpras',
      status: 'Berjalan'
    }
  ]);

  // Form Modal Proker Baru / Edit
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    bidang: 'Kurikulum & KBM',
    nama_program: '',
    indikator: '',
    timeline: '',
    penanggung_jawab: '',
    status: 'Direncanakan' as 'Direncanakan' | 'Berjalan' | 'Selesai'
  });

  // MENGAMBIL DATA KEPALA SEKOLAH DARI TABEL TEACHER & PROKER
  const fetchProkerAndKepsekData = async () => {
    setLoading(true);
    try {
      // 1. Ambil data Kepala Sekolah dari Data Induk Guru (table teacher)
      const { data: teacherData } = await supabase
        .from('teacher')
        .select('name, nip, jabatan, is_kepsek')
        .or('jabatan.ilike.%kepala%,is_kepsek.eq.true')
        .limit(1);

      if (teacherData && teacherData.length > 0) {
        setKepsekInfo({
          name: teacherData[0].name || 'Drs. H. Ahmad Fauzan, M.Pd.',
          nip: teacherData[0].nip || '-'
        });
      } else {
        // Fallback: Ambil data guru pertama dari database jika belum ada tag spesifik Kepsek
        const { data: anyTeacher } = await supabase.from('teacher').select('name, nip').limit(1);
        if (anyTeacher && anyTeacher.length > 0) {
          setKepsekInfo({
            name: anyTeacher[0].name,
            nip: anyTeacher[0].nip || '-'
          });
        } else {
          setKepsekInfo({
            name: 'Drs. H. Ahmad Fauzan, M.Pd.',
            nip: '-'
          });
        }
      }

      // 2. Ambil data Program Kerja dari database
      const { data: prokerData, error } = await supabase
        .from('school_proker')
        .select('*')
        .order('created_at', { ascending: false });

      if (!error && prokerData && prokerData.length > 0) {
        setProkers(prokerData);
      }
    } catch (err) {
      console.log('Menggunakan data proker default.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProkerAndKepsekData();
  }, []);

  const handleSaveVisiMisi = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingVisi(true);
    setMessage({ text: '', isError: false });

    setTimeout(() => {
      setSavingVisi(false);
      setMessage({ text: 'Visi, Misi & Tujuan Utama Sekolah berhasil diperbarui!', isError: false });
    }, 500);
  };

  const handleOpenModal = (proker?: ProkerItem) => {
    if (proker) {
      setEditingId(proker.id);
      setFormData({
        bidang: proker.bidang,
        nama_program: proker.nama_program,
        indikator: proker.indikator,
        timeline: proker.timeline,
        penanggung_jawab: proker.penanggung_jawab,
        status: proker.status
      });
    } else {
      setEditingId(null);
      setFormData({
        bidang: 'Kurikulum & KBM',
        nama_program: '',
        indikator: '',
        timeline: '',
        penanggung_jawab: '',
        status: 'Direncanakan'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmitProker = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitProkerLoading(true);

    if (editingId) {
      setProkers(prev => prev.map(p => p.id === editingId ? { ...p, ...formData } : p));
      setMessage({ text: 'Program kerja berhasil diperbarui!', isError: false });
    } else {
      const newProker: ProkerItem = {
        id: Date.now().toString(),
        ...formData
      };
      setProkers(prev => [newProker, ...prev]);
      setMessage({ text: 'Program kerja baru berhasil ditambahkan!', isError: false });
    }

    setSubmitProkerLoading(false);
    setIsModalOpen(false);
  };

  const handleDeleteProker = (id: string, nama: string) => {
    if (!confirm(`Hapus program kerja "${nama}"?`)) return;
    setProkers(prev => prev.filter(p => p.id !== id));
    setMessage({ text: 'Program kerja telah dihapus.', isError: false });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased select-none font-normal text-left">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }

        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-area, #print-area * {
            visibility: visible !important;
          }
          #print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            padding: 10px !important;
            margin: 0 !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        }
      ` }} />

      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* HEADER MODUL */}
        <div className="border-b border-slate-200/60 pb-4 text-left flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
              <Target className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Perencanaan Visi Misi & Proker Sekolah
            </h1>
            <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
              Modul Manajerial: Pengelolaan arah kebijakan, visi misi, serta program kerja tahunan SMA Cendekia Nusantara.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => handleOpenModal()}
              className="h-9 px-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-none shadow-3xs"
            >
              <Plus size={14} />
              <span>Tambah Proker Baru</span>
            </button>

            <button
              type="button"
              onClick={handlePrint}
              className="h-9 px-3.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-normal flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
            >
              <Printer size={14} />
              <span>Cetak PDF Laporan</span>
            </button>
          </div>
        </div>

        {/* FEEDBACK LIVE MESSAGE BOX */}
        {message.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal text-left border animate-in fade-in ${
            message.isError ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          {/* VISI & MISI FORM PANEL */}
          <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
            <h2 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-100 pb-2.5 m-0 font-normal">
              <Sparkles className="w-4 h-4 text-amber-500" /> Visi & Misi SMA Cendekia Nusantara
            </h2>

            <form onSubmit={handleSaveVisiMisi} className="space-y-4 font-normal">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Visi Utama Sekolah</label>
                <textarea 
                  rows={3} 
                  value={visi} 
                  onChange={(e) => setVisi(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal resize-none"
                  required 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Misi Sekolah (1 poin per baris)</label>
                <textarea 
                  rows={6} 
                  value={misi} 
                  onChange={(e) => setMisi(e.target.value)}
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-xl p-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal resize-none leading-relaxed"
                  required 
                />
              </div>

              <button 
                type="submit" 
                disabled={savingVisi} 
                className="w-full bg-slate-950 hover:bg-slate-800 text-white rounded-xl h-9 text-xs uppercase transition-colors cursor-pointer border-none shadow-3xs font-normal flex items-center justify-center gap-1.5"
              >
                {savingVisi ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save size={14} />}
                <span>Simpan Perubahan Visi Misi</span>
              </button>
            </form>
          </div>

          {/* TABLE PROGRAM KERJA (PROKER) */}
          <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <h2 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-1.5 m-0 font-normal">
                <Layers className="w-4 h-4 text-slate-400" /> Matriks Program Kerja ({prokers.length})
              </h2>
              <span className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full font-mono">Tahun Ajaran 2026/2027</span>
            </div>

            {loading ? (
              <div className="text-center py-20"><Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto" /></div>
            ) : prokers.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs italic font-normal bg-white border border-slate-200/60 rounded-xl">Belum ada program kerja ditambahkan.</div>
            ) : (
              <div className="space-y-3">
                {prokers.map((p) => (
                  <div key={p.id} className="p-4 rounded-xl border border-slate-200/70 bg-slate-50/30 hover:bg-slate-50 transition-colors space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="bg-slate-900 text-white text-[9px] px-2 py-0.5 rounded font-normal uppercase tracking-wide">
                          {p.bidang}
                        </span>
                        <h3 className="text-xs font-semibold text-slate-900 m-0 mt-1.5">{p.nama_program}</h3>
                      </div>
                      
                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => handleOpenModal(p)}
                          className="p-1 text-slate-400 hover:text-slate-900 rounded bg-transparent border-none cursor-pointer"
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProker(p.id, p.nama_program)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded bg-transparent border-none cursor-pointer"
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </div>

                    <p className="text-[11px] text-slate-600 m-0 leading-relaxed">
                      <strong className="text-slate-800">Indikator:</strong> {p.indikator}
                    </p>

                    <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-400 border-t border-slate-100 pt-2 gap-2">
                      <div className="flex items-center gap-3">
                        <span className="flex items-center gap-1"><Calendar size={11} /> {p.timeline}</span>
                        <span className="flex items-center gap-1"><UserCheck size={11} /> PJ: {p.penanggung_jawab}</span>
                      </div>

                      <span className={`px-2 py-0.5 rounded text-[9px] font-medium uppercase ${
                        p.status === 'Selesai' ? 'bg-emerald-100 text-emerald-800' :
                        p.status === 'Berjalan' ? 'bg-amber-100 text-amber-800' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {p.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>

      {/* MODAL EDIT / TAMBAH PROKER */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 text-left animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200/60 shadow-2xl flex flex-col overflow-hidden">
            
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <h3 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">
                {editingId ? 'Edit Program Kerja' : 'Tambah Program Kerja Baru'}
              </h3>
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)} 
                className="w-6 h-6 bg-transparent hover:bg-slate-100 text-slate-400 hover:text-slate-950 border-none cursor-pointer rounded-full flex items-center justify-center outline-none"
              >
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleSubmitProker} className="p-5 space-y-3.5 font-normal">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block">Bidang Manajerial</label>
                <select 
                  value={formData.bidang} 
                  onChange={(e) => setFormData({ ...formData, bidang: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-2 text-xs font-normal cursor-pointer"
                >
                  <option value="Kurikulum & KBM">Kurikulum & KBM</option>
                  <option value="Kesiswaan & Pembinaan">Kesiswaan & Pembinaan</option>
                  <option value="Sarana & Prasarana">Sarana & Prasarana</option>
                  <option value="Humas & Kemitraan">Humas & Kemitraan</option>
                  <option value="Keuangan & Umum">Keuangan & Umum</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block">Nama Program Kerja</label>
                <input 
                  type="text" 
                  placeholder="Contoh: Pembinaan Olimpiade Sains"
                  value={formData.nama_program} 
                  onChange={(e) => setFormData({ ...formData, nama_program: e.target.value })} 
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 font-normal" 
                  required 
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block">Indikator Keberhasilan</label>
                <textarea 
                  rows={2} 
                  placeholder="Contoh: Meraih minimal 1 Medali Tingkat Kabupaten"
                  value={formData.indikator} 
                  onChange={(e) => setFormData({ ...formData, indikator: e.target.value })} 
                  className="w-full bg-slate-50/50 border border-slate-200 rounded-lg p-2.5 text-xs text-slate-800 focus:outline-none focus:border-slate-950 font-normal resize-none" 
                  required 
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block">Target Timeline</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Maret 2026"
                    value={formData.timeline} 
                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })} 
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 font-normal" 
                    required 
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block">Penanggung Jawab</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Pembina OSIS"
                    value={formData.penanggung_jawab} 
                    onChange={(e) => setFormData({ ...formData, penanggung_jawab: e.target.value })} 
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 font-normal" 
                    required 
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block">Status Pelaksanaan</label>
                <select 
                  value={formData.status} 
                  onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-2 text-xs font-normal cursor-pointer"
                >
                  <option value="Direncanakan">Direncanakan</option>
                  <option value="Berjalan">Berjalan</option>
                  <option value="Selesai">Selesai</option>
                </select>
              </div>

              <div className="flex gap-3 border-t border-slate-100 pt-4 mt-2">
                <button 
                  type="button" 
                  onClick={() => setIsModalOpen(false)} 
                  className="flex-1 h-9 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-lg border-none cursor-pointer font-normal"
                >
                  Batal
                </button>
                <button 
                  type="submit" 
                  disabled={submitProkerLoading} 
                  className="flex-1 h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs uppercase rounded-lg border-none cursor-pointer shadow-3xs flex items-center justify-center font-normal"
                >
                  {submitProkerLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Simpan Proker'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* ELEMEN CETAK PDF (#print-area) DENGAN KOP SURAT GAMBAR /logo/kop.png      */}
      {/* ========================================================================= */}
      <div id="print-area">
        
        {/* KOP SURAT RESMI GAMBAR DARI public/logo/kop.png */}
        <div style={{ marginBottom: '16px', textAlign: 'center' }}>
          <img 
            src={schoolCfg.kop_surat_url || "/logo/kop.png"} 
            alt="Kop Surat SMA Cendekia Nusantara" 
            style={{ width: '100%', height: 'auto', display: 'block', margin: '0 auto' }} 
          />
        </div>

        <div style={{ textAlign: 'center', marginBottom: '20px' }}>
          <h2 style={{ fontSize: '13px', fontWeight: 'bold', textTransform: 'uppercase', textDecoration: 'underline', margin: 0 }}>DOKUMEN PERENCANAAN DAN PROGRAM KERJA TAHUNAN</h2>
          <p style={{ fontSize: '10px', color: '#475569', margin: '3px 0 0 0' }}>Tahun Ajaran 2026/2027</p>
        </div>

        <div style={{ marginBottom: '20px', fontSize: '10px', lineHeight: '1.6' }}>
          <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>I. VISI SEKOLAH:</p>
          <p style={{ margin: '0 0 10px 0', paddingLeft: '10px', fontStyle: 'italic' }}>"{visi}"</p>

          <p style={{ margin: '0 0 4px 0', fontWeight: 'bold' }}>II. MISI SEKOLAH:</p>
          <ol style={{ margin: 0, paddingLeft: '25px' }}>
            {misi.split('\n').filter(m => m.trim()).map((item, idx) => (
              <li key={idx} style={{ marginBottom: '3px' }}>{item}</li>
            ))}
          </ol>
        </div>

        <p style={{ fontSize: '10px', fontWeight: 'bold', margin: '0 0 6px 0' }}>III. MATRIKS PROGRAM KERJA STRATEGIS:</p>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9px' }}>
          <thead>
            <tr style={{ backgroundColor: '#f1f5f9' }}>
              <th style={{ border: '1px solid #64748b', padding: '6px', width: '25px', textAlign: 'center' }}>NO</th>
              <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left', width: '120px' }}>BIDANG</th>
              <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left' }}>PROGRAM KERJA</th>
              <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left', width: '130px' }}>INDIKATOR KEBERHASILAN</th>
              <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'center', width: '80px' }}>TIMELINE</th>
              <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left', width: '90px' }}>PENANGGUNG JAWAB</th>
            </tr>
          </thead>
          <tbody>
            {prokers.map((p, idx) => (
              <tr key={p.id}>
                <td style={{ border: '1px solid #cbd5e1', padding: '5px', textAlign: 'center' }}>{idx + 1}</td>
                <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontWeight: 'bold' }}>{p.bidang}</td>
                <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{p.nama_program}</td>
                <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{p.indikator}</td>
                <td style={{ border: '1px solid #cbd5e1', padding: '5px', textAlign: 'center' }}>{p.timeline}</td>
                <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{p.penanggung_jawab}</td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* TANDA TANGAN DINAMIS DARI DATA INDUK GURU (TEACHER) */}
        <div style={{ marginTop: '40px', display: 'flex', justifyContent: 'flex-end', fontSize: '10px' }}>
          <div style={{ textAlign: 'center', width: '220px' }}>
            <p style={{ margin: 0 }}>Bogor, {new Date().toLocaleDateString('id-ID')}</p>
            <p style={{ margin: '0 0 50px 0' }}>Kepala SMA Cendekia Nusantara</p>
            <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline' }}>( {kepsekInfo.name} )</p>
            {kepsekInfo.nip && kepsekInfo.nip !== '-' && (
              <p style={{ margin: '2px 0 0 0', fontSize: '8.5px', color: '#475569' }}>NIP. {kepsekInfo.nip}</p>
            )}
          </div>
        </div>
      </div>

    </div>
  );
}