'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  FileText, CheckCircle2, XCircle, AlertCircle, 
  Loader2, Download, Search, Inbox, Check, X 
} from 'lucide-react';

interface ExamSubmission {
  id: string;
  teacher_id: string;
  teacher_name: string;
  subject: string;
  class_grade: string;
  exam_type: string;
  file_url: string;
  status: string;
  rejection_reason?: string;
  created_at: string;
}

export default function StaffExamManagementPage() {
  // 1. State Data Manajemen
  const [submissions, setSubmissions] = useState<ExamSubmission[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  
  // 2. State Filter & Pencarian
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');

  // 3. State Dialog Penolakan (Rejection Modal)
  const [selectedSubId, setSelectedSubId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [isRejectModalOpen, setIsRejectModalOpen] = useState(false);

  // 4. Fetch Seluruh Data Soal dari Semua Guru
  const fetchAllSubmissions = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('exam_submissions')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setSubmissions(data);
    } catch (err) {
      console.error('Gagal memuat berkas ujian masuk:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAllSubmissions();
  }, []);

  // 5. AKSI: SETUJUI SOAL UJIAN (STATUS -> DISETUJUI)
  const handleApproveSubmission = async (id: string) => {
    if (!confirm('Apakah Anda yakin soal ujian ini sudah sesuai dengan template baku dan siap dicetak?')) return;
    
    setActionLoadingId(id);
    try {
      const { error } = await supabase
        .from('exam_submissions')
        .update({ status: 'Disetujui', rejection_reason: null })
        .eq('id', id);

      if (error) throw error;

      // Update local state instan tanpa full reload
      setSubmissions(prev => 
        prev.map(sub => sub.id === id ? { ...sub, status: 'Disetujui', rejection_reason: undefined } : sub)
      );
    } catch (err) {
      console.error('Gagal menyetujui soal:', err);
      alert('Terjadi kesalahan sistem saat memperbarui status berkas.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // 6. AKSI: TOLAK SOAL DENGAN ALASAN REVISI (STATUS -> DITOLAK)
  const handleOpenRejectModal = (id: string) => {
    setSelectedSubId(id);
    setRejectionReason('');
    setIsRejectModalOpen(true);
  };

  const handleSubmitRejection = async () => {
    if (!rejectionReason.trim()) {
      alert('Mohon tuliskan alasan penolakan agar guru tahu bagian mana yang harus direvisi!');
      return;
    }
    if (!selectedSubId) return;

    setActionLoadingId(selectedSubId);
    setIsRejectModalOpen(false);
    try {
      const { error } = await supabase
        .from('exam_submissions')
        .update({ 
          status: 'Ditolak', 
          rejection_reason: rejectionReason.trim() 
        })
        .eq('id', selectedSubId);

      if (error) throw error;

      // Update local state instan
      setSubmissions(prev => 
        prev.map(sub => sub.id === selectedSubId ? { ...sub, status: 'Ditolak', rejection_reason: rejectionReason.trim() } : sub)
      );
      setSelectedSubId(null);
    } catch (err) {
      console.error('Gagal menolak soal:', err);
      alert('Terjadi kesalahan sistem saat memperbarui status berkas.');
    } finally {
      setActionLoadingId(null);
    }
  };

  // 7. FILTERING & SEARCH LOGIC
  const filteredSubmissions = submissions.filter(item => {
    const matchesSearch = 
      item.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      item.teacher_name.toLowerCase().includes(searchQuery.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || item.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });

  // Hitung counter summary statistik kotak kecil di atas
  const countTotal = submissions.length;
  const countPending = submissions.filter(s => s.status === 'Pending').length;
  const countApproved = submissions.filter(s => s.status === 'Disetujui').length;
  const countRejected = submissions.filter(s => s.status === 'Ditolak').length;

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-800 antialiased text-left font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* HEADER MENU UTAMA */}
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2 m-0 tracking-tight">
            <Inbox className="text-blue-600 w-5 h-5" /> Pusat Kendali Soal Ujian Masuk (Staff TU)
          </h1>
          <p className="text-xs text-slate-400 m-0 mt-1">
            Monitoring lembar ujian dari guru pengampu. Unduh untuk review kesesuaian template lalu validasi berkasnya.
          </p>
        </div>

        {/* SUMMARY STATS BAR CARDS */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-medium">
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs">
            <span className="text-slate-400 block font-normal">Total Berkas</span>
            <span className="text-lg font-bold text-slate-900 mt-0.5 block">{countTotal} Soal</span>
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex justify-between items-start">
            <div>
              <span className="text-slate-400 block font-normal">Perlu Diperiksa</span>
              <span className="text-lg font-bold text-amber-600 mt-0.5 block">{countPending} Dokumen</span>
            </div>
            <AlertCircle size={16} className="text-amber-500 mt-0.5" />
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex justify-between items-start">
            <div>
              <span className="text-slate-400 block font-normal">Disetujui / Siap Cetak</span>
              <span className="text-lg font-bold text-green-600 mt-0.5 block">{countApproved} Soal</span>
            </div>
            <CheckCircle2 size={16} className="text-green-500 mt-0.5" />
          </div>
          <div className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-2xs flex justify-between items-start">
            <div>
              <span className="text-slate-400 block font-normal">Ditolak (Butuh Revisi)</span>
              <span className="text-lg font-bold text-red-600 mt-0.5 block">{countRejected} Soal</span>
            </div>
            <XCircle size={16} className="text-red-500 mt-0.5" />
          </div>
        </div>

        {/* BAR FILTER & BAR PENCARIAN MASUK */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-3xs flex flex-col sm:flex-row gap-3 items-center justify-between">
          <div className="relative w-full sm:max-w-md flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari berdasarkan nama guru pengampu atau mata pelajaran..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-4 text-xs focus:outline-none focus:border-blue-600 font-normal text-slate-800"
            />
          </div>

          <div className="flex gap-1.5 self-stretch sm:self-auto text-xs font-semibold">
            {[
              { label: 'Semua', value: 'ALL' },
              { label: 'Pending', value: 'Pending' },
              { label: 'Disetujui', value: 'Disetujui' },
              { label: 'Ditolak', value: 'Ditolak' }
            ].map(tab => (
              <button
                key={tab.value}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`px-3 h-8 rounded-lg border transition-colors cursor-pointer ${
                  statusFilter === tab.value 
                    ? 'bg-blue-600 border-blue-600 text-white shadow-3xs' 
                    : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* DISPLAY UTAMA TABEL SUBMISSION SOAL MASUK */}
        {loading ? (
          <div className="text-center py-20 bg-white rounded-xl border border-slate-200 shadow-3xs">
            <Loader2 className="w-6 h-6 text-slate-600 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-400">Memuat riwayat pengiriman berkas ujian...</p>
          </div>
        ) : filteredSubmissions.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-slate-200 shadow-3xs text-slate-400 text-xs italic">
            Tidak ditemukan kiriman berkas soal ujian yang cocok dengan parameter filter saat ini.
          </div>
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-bold">
                    <th className="p-3">Guru Pengampu</th>
                    <th className="p-3">Mata Pelajaran</th>
                    <th className="p-3">Rombel</th>
                    <th className="p-3">Jenis</th>
                    <th className="p-3">Tanggal Kirim</th>
                    <th className="p-3">Status Verifikasi</th>
                    <th className="p-3 text-center">Aksi Manajemen Berkas</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredSubmissions.map((item) => (
                    <tr key={item.id} className="hover:bg-slate-50/30">
                      <td className="p-3 font-semibold text-slate-900">{item.teacher_name}</td>
                      <td className="p-3 font-medium uppercase text-slate-700">{item.subject}</td>
                      <td className="p-3 text-slate-600">Kelas {item.class_grade}</td>
                      <td className="p-3">
                        <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 font-bold rounded text-[9px] border border-blue-100">
                          {item.exam_type}
                        </span>
                      </td>
                      <td className="p-3 text-slate-400 font-mono">
                        {new Date(item.created_at).toLocaleDateString('id-ID', { 
                          day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' 
                        })}
                      </td>
                      <td className="p-3">
                        <div className="flex flex-col gap-0.5">
                          {item.status === 'Pending' && (
                            <span className="inline-flex items-center gap-1 text-amber-600 font-bold"><AlertCircle size={12} /> Menunggu Validasi</span>
                          )}
                          {item.status === 'Disetujui' && (
                            <span className="inline-flex items-center gap-1 text-green-600 font-bold"><CheckCircle2 size={12} /> Siap Cetak Master</span>
                          )}
                          {item.status === 'Ditolak' && (
                            <span className="inline-flex items-center gap-1 text-red-600 font-bold"><XCircle size={12} /> Butuh Revisi</span>
                          )}
                          {item.rejection_reason && (
                            <p className="m-0 text-[9px] text-red-400 italic max-w-[150px] leading-tight">
                              Catatan: "{item.rejection_reason}"
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex items-center justify-center gap-2">
                          {/* TOMBOL UNDUH UNTUK REVIEW */}
                          <a
                            href={item.file_url}
                            target="_blank"
                            rel="noreferrer"
                            className="h-7 px-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg flex items-center gap-1 font-medium text-[11px] transition-colors decoration-none"
                            title="Unduh Berkas Soal Asli"
                          >
                            <Download size={12} /> Unduh (.doc)
                          </a>

                          {/* KENDALI AKSI VALIDASI CEK JIKA STATUS PENDING */}
                          {item.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                disabled={actionLoadingId === item.id}
                                onClick={() => handleApproveSubmission(item.id)}
                                className="h-7 w-7 bg-green-600 hover:bg-green-700 text-white rounded-lg flex items-center justify-center border-none cursor-pointer disabled:bg-slate-200 transition-colors"
                                title="Setujui & Siap Cetak"
                              >
                                {actionLoadingId === item.id ? (
                                  <Loader2 size={12} className="animate-spin" />
                                ) : (
                                  <Check size={13} strokeWidth={2.5} />
                                )}
                              </button>
                              <button
                                type="button"
                                disabled={actionLoadingId === item.id}
                                onClick={() => handleOpenRejectModal(item.id)}
                                className="h-7 w-7 bg-red-600 hover:bg-red-700 text-white rounded-lg flex items-center justify-center border-none cursor-pointer disabled:bg-slate-200 transition-colors"
                                title="Tolak & Minta Revisi Layout"
                              >
                                <X size={13} strokeWidth={2.5} />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* MODAL PENOLAKAN / REVISI DIALOG */}
      {isRejectModalOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[999] flex items-center justify-center p-4">
          <div className="bg-white rounded-xl border border-slate-200 p-5 max-w-md w-full shadow-2xl space-y-3.5 text-xs text-left">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-slate-900 text-sm m-0">Formulir Catatan Pengembalian Berkas</h3>
              <button 
                onClick={() => setIsRejectModalOpen(false)} 
                className="w-5 h-5 bg-slate-100 hover:bg-slate-200 rounded-full flex items-center justify-center border-none cursor-pointer"
              >
                ✕
              </button>
            </div>
            
            <div>
              <label className="font-semibold block mb-1 text-slate-600">Alasan Penolakan / Catatan Perbaikan Soal</label>
              <textarea
                placeholder="Contoh: Format pilihan ganda nomor 4 berantakan, mohon dirapikan sesuai template baris kolom resmi sekolah..."
                rows={4}
                value={rejectionReason}
                onChange={(e) => setRejectionReason(e.target.value)}
                className="w-full p-2.5 border border-slate-200 rounded-lg focus:outline-none focus:border-red-600 text-slate-800 font-normal resize-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3 pt-1 text-xs font-semibold">
              <button 
                type="button" 
                onClick={() => setIsRejectModalOpen(false)} 
                className="w-full h-8 bg-slate-100 text-slate-600 rounded-lg border-none cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSubmitRejection}
                className="w-full h-8 bg-red-600 hover:bg-red-700 text-white rounded-lg border-none cursor-pointer transition-colors"
              >
                Kirim Catatan Revisi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}