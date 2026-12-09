'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Wallet, Download, Upload, Loader2, CheckCircle2, 
  AlertCircle, FileText, QrCode, Calendar, CheckSquare, Square, Info
} from 'lucide-react';

interface SppRecord {
  id: string | number;
  bulan: string;
  tahun: number;
  status: 'lunas' | 'belum_bayar' | 'proses_verifikasi';
  amount: number;
}

export default function StudentPembayaranPage() {
  const [student, setStudent] = useState<any>(null);
  const [sppPayments, setSppPayments] = useState<SppRecord[]>([]);
  const [selectedMonths, setSelectedMonths] = useState<(string | number)[]>([]);
  const [selectedTa, setSelectedTa] = useState<string>('2026/2027');
  const [loading, setLoading] = useState<boolean>(true);
  const [uploading, setUploading] = useState<boolean>(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });

  // 🔄 State untuk mengontrol alur pilihan metode pembayaran
  const [metodePembayaran, setMetodePembayaran] = useState<'cash' | 'transfer' | null>(null);

  const qrisAssetUrl = '/qris.jpg';
  const daftarBulan = ['Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember', 'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'];

  const studentClass = student?.class || student?.class_name || student?.class_target || '';
  const isUpperClass = studentClass.toString().toUpperCase().includes('XI') || studentClass.toString().toUpperCase().includes('XII');
  const listTahunAjaran = isUpperClass ? ['2025/2026', '2026/2027'] : ['2026/2027'];

  // Konversi nama bulan menjadi nomor bulan kalender akademik
  const dapatkanAngkaBulan = (namaBulan: string): number => {
    const pemetaan: Record<string, number> = {
      'Januari': 1, 'Februari': 2, 'Maret': 3, 'April': 4, 'Mei': 5, 'Juni': 6,
      'Juli': 7, 'Agustus': 8, 'September': 9, 'Oktober': 10, 'November': 11, 'Desember': 12
    };
    return pemetaan[namaBulan] || 1;
  };

  const fetchPaymentLogs = async (studentId: string, ta: string) => {
    try {
      setLoading(true);
      setSelectedMonths([]);
      setMetodePembayaran(null);
      
      const { data, error } = await supabase
        .from('spp_payments')
        .select('*')
        .eq('student_id', studentId);

      if (error) throw error;

      const taStartYear = parseInt(ta.split('/')[0]);
      // SKEMA SPP DINAMIS: Tahun lalu (2025/2026) = Rp 30.000, Tahun berjalan (2026/2027) = Rp 50.000
      const currentAmount = taStartYear <= 2025 ? 30000 : 50000;

      const formatted: SppRecord[] = daftarBulan.map((bulan, idx) => {
        const isFirstHalf = idx < 6;
        const tahunKalender = isFirstHalf ? taStartYear : taStartYear + 1;
        
        const match = data?.find((p: any) => p.bulan === bulan && p.tahun === tahunKalender);
        
        return {
          id: match?.id || `temp-${bulan}-${tahunKalender}`,
          bulan,
          tahun: tahunKalender,
          status: match ? match.status : 'belum_bayar',
          amount: currentAmount
        };
      });

      setSppPayments(formatted);
    } catch (err: any) {
      console.error('Gagal memuat log pembayaran:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const stored = localStorage.getItem('student');
    if (stored) {
      const studentData = JSON.parse(stored);
      setStudent(studentData);

      const sClass = studentData.class || studentData.class_name || studentData.class_target || '';
      const checkUpper = sClass.toString().toUpperCase().includes('XI') || sClass.toString().toUpperCase().includes('XII');
      
      const activeTa = checkUpper ? selectedTa : '2026/2027';
      if (!checkUpper && selectedTa !== '2026/2027') {
        setSelectedTa('2026/2027');
      }

      fetchPaymentLogs(studentData.id, activeTa);
    } else {
      setLoading(false);
    }
  }, [selectedTa]);

  const handleToggleSelect = (id: string | number) => {
    setSelectedMonths(prev => {
      const next = prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id];
      if (next.length === 0) setMetodePembayaran(null);
      return next;
    });
  };

  const handleSelectPackage = (count: number) => {
    const unpaidItems = sppPayments.filter(p => p.status === 'belum_bayar');
    const targetIds = unpaidItems.slice(0, count).map(p => p.id);
    setSelectedMonths(targetIds);
    if (targetIds.length === 0) setMetodePembayaran(null);
  };

  const handleDownloadQRIS = async () => {
    try {
      setStatusMessage({ text: 'Mempersiapkan unduhan berkas gambar resmi...', isError: false });
      const response = await fetch(qrisAssetUrl);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const anchor = document.createElement('a');
      anchor.href = blobUrl;
      anchor.download = 'QRIS_Resmi_SMA_Cendekia_Nusantara.jpg';
      document.body.appendChild(anchor);
      anchor.click();
      
      document.body.removeChild(anchor);
      window.URL.revokeObjectURL(blobUrl);
      setStatusMessage({ text: 'Berkas QRIS berhasil disimpan ke penyimpanan lokal perangkat.', isError: false });
    } catch (err) {
      setStatusMessage({ text: 'Gagal mengunduh berkas gambar QRIS resmi.', isError: true });
    }
  };

  const handleBulkPaymentProcess = async (targetStatus: 'lunas' | 'proses_verifikasi', uploadedUrl: string = '') => {
    if (selectedMonths.length === 0) return;
    setUploading(true);
    setStatusMessage({ text: '', isError: false });

    try {
      const promises = selectedMonths.map((sppId) => {
        const currentItem = sppPayments.find(p => p.id === sppId);
        if (!currentItem) return Promise.resolve();

        if (String(sppId).startsWith('temp-')) {
          return supabase.from('spp_payments').insert({
            student_id: student.id,
            bulan: currentItem.bulan,
            tahun: currentItem.tahun,
            jumlah: currentItem.amount,
            status: targetStatus,
            bukti_url: uploadedUrl
          });
        } else {
          return supabase.from('spp_payments').update({
            status: targetStatus,
            jumlah: currentItem.amount,
            bukti_url: uploadedUrl
          }).eq('id', sppId);
        }
      });

      await Promise.all(promises);
      
      setStatusMessage({ 
        text: targetStatus === 'lunas' 
          ? 'Sukses: Administrasi cash langsung dinyatakan lunas oleh sistem internal.' 
          : 'Bukti mutasi transfer berhasil dikirim, menunggu proses verifikasi staf.', 
        isError: false 
      });

      setSelectedMonths([]);
      setMetodePembayaran(null);
      fetchPaymentLogs(student.id, selectedTa);
    } catch (err: any) {
      setStatusMessage({ text: `Gagal memproses pembaruan mutasi: ${err.message}`, isError: true });
    } finally {
      setUploading(false);
    }
  };

  const handleUploadReceiptFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !student?.id || selectedMonths.length === 0) return;

    if (file.size > 2 * 1024 * 1024) {
      setStatusMessage({ text: 'Ukuran kapasitas file gambar bukti resi maksimal adalah 2MB.', isError: true });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const filePath = `receipts/bulk-${student.id}-${Date.now()}.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('payment-receipts')
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from('payment-receipts')
        .getPublicUrl(filePath);

      await handleBulkPaymentProcess('proses_verifikasi', urlData.publicUrl);
    } catch (err: any) {
      setStatusMessage({ text: `Gagal mengunggah dokumen nota transfer: ${err.message}`, isError: true });
      setUploading(false);
    }
  };

  const totalSelectedAmount = selectedMonths.reduce<number>((sum, id) => {
    const item = sppPayments.find(p => p.id === id);
    return sum + (item ? item.amount : 0);
  }, 0);

  const waktuSekarang = new Date();
  const tahunHariIni = waktuSekarang.getFullYear();
  const bulanHariIni = waktuSekarang.getMonth() + 1;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/60 antialiased">
        <Loader2 className="w-5 h-5 text-slate-700 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-5xl mx-auto space-y-5">
        
        {/* HEADER MODUL UTAMA */}
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
            <Wallet className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Laporan Administrasi Transaksi SPP Siswa
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Manajemen verifikasi laporan iuran berkala berdasarkan periodisasi kalender akademik siswa.
          </p>
        </div>

        {statusMessage.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border text-left animate-in fade-in duration-150 ${
            statusMessage.isError ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
          }`}>
            {statusMessage.isError ? <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-500 stroke-[1.5]" /> : <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600 stroke-[1.5]" />}
            <span className="leading-relaxed">{statusMessage.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
          
          {/* PANEL KIRI: RINGKASAN & METODE PEMBAYARAN */}
          <div className="md:col-span-4 space-y-4 text-left font-normal">
            
            {selectedMonths.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-3xs text-center text-xs text-slate-400 font-normal py-10 leading-relaxed">
                <Info size={18} className="mx-auto mb-2 text-slate-300 stroke-[1.5]" />
                Silakan centang bulan tagihan atau pilih paket pembayaran di panel kanan untuk memulai checkout.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/60 p-5 shadow-3xs space-y-4 font-normal animate-in fade-in duration-150">
                <div className="border-b border-slate-100 pb-2 font-normal">
                  <h4 className="text-xs text-slate-900 m-0 font-normal">Ringkasan Transaksi Kolektif</h4>
                </div>

                <div className="space-y-1.5 text-xs font-normal">
                  <div className="flex justify-between text-slate-400 font-normal">
                    <span>Jumlah Bulan Terpilih</span>
                    <span className="text-slate-800 font-normal">{selectedMonths.length} Bulan</span>
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-100 font-normal">
                    <span className="text-slate-900 font-normal">Total Tagihan SPP</span>
                    <span className="text-indigo-700 font-mono font-normal text-sm">
                      Rp {totalSelectedAmount.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* PILIHAN METODE PEMBAYARAN */}
                <div className="space-y-2 pt-1 font-normal">
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal m-0 mb-1">Pilih Opsi Pembayaran</p>
                  
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setMetodePembayaran('cash')}
                      className={`h-9 rounded-lg text-xs font-normal border transition-colors cursor-pointer outline-none ${
                        metodePembayaran === 'cash'
                          ? 'bg-slate-950 border-slate-950 text-white shadow-3xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Bayar Cash
                    </button>
                    
                    <button
                      type="button"
                      onClick={() => setMetodePembayaran('transfer')}
                      className={`h-9 rounded-lg text-xs font-normal border transition-colors cursor-pointer outline-none ${
                        metodePembayaran === 'transfer'
                          ? 'bg-slate-950 border-slate-950 text-white shadow-3xs'
                          : 'bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      Transfer QRIS
                    </button>
                  </div>
                </div>

                {/* MODUL TRANSFER QRIS */}
                {metodePembayaran === 'transfer' && (
                  <div className="space-y-4 pt-2 border-t border-slate-100 animate-in slide-in-from-top-2 duration-200 text-center">
                    <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl inline-block shadow-3xs mx-auto">
                      <img 
                        src={qrisAssetUrl} 
                        alt="QRIS Resmi SMA Cendekia Nusantara" 
                        className="w-40 h-40 bg-white mx-auto rounded-lg object-contain border border-slate-100 shadow-3xs block"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={handleDownloadQRIS}
                      className="w-full h-8.5 bg-slate-950 hover:bg-slate-800 text-white font-normal text-xs rounded-lg flex items-center justify-center gap-1.5 border-none transition-colors cursor-pointer shadow-3xs outline-none uppercase tracking-wide"
                    >
                      <Download size={13} /> <span>Simpan Gambar QRIS</span>
                    </button>

                    <label className="w-full h-9 bg-slate-50 hover:bg-slate-100 text-slate-700 border border-slate-200 rounded-lg text-xs font-normal flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-3xs">
                      {uploading ? <Loader2 size={13} className="animate-spin" /> : <Upload size={13} />}
                      <span>Upload Bukti Transfer</span>
                      <input type="file" accept="image/png, image/jpeg, image/jpg" disabled={uploading} onChange={handleUploadReceiptFile} className="hidden" />
                    </label>
                  </div>
                )}

                {/* MODUL BAYAR CASH BENDAHARA */}
                {metodePembayaran === 'cash' && (
                  <div className="space-y-3 pt-2 border-t border-slate-100 animate-in slide-in-from-top-2 duration-200 font-normal">
                    <div className="p-3 bg-amber-50 border border-amber-100 rounded-xl text-[11px] text-amber-800 leading-normal font-normal">
                      Silakan bawa uang tunai sebesar <strong>Rp {totalSelectedAmount.toLocaleString('id-ID')}</strong> langsung ke ruangan TU Bendahara Sekolah. 
                    </div>
                    
                    <button
                      type="button"
                      onClick={() => handleBulkPaymentProcess('lunas')}
                      disabled={uploading}
                      className="w-full h-9 bg-emerald-600 hover:bg-emerald-700 text-white font-normal text-xs rounded-lg flex items-center justify-center gap-1.5 border-none transition-colors cursor-pointer shadow-3xs outline-none uppercase tracking-wide"
                    >
                      <CheckCircle2 size={13} /> <span>Lunaskan Instan (Cash)</span>
                    </button>
                  </div>
                )}

              </div>
            )}
          </div>

          {/* PANEL KANAN: DAFTAR TAGIHAN BULANAN */}
          <div className="md:col-span-8 bg-white rounded-2xl border border-slate-200/60 p-5 shadow-3xs space-y-4 text-left font-normal">
            
            <div className="flex flex-col gap-3 border-b border-slate-100 pb-3 font-normal">
              
              <div className="flex items-center gap-1.5 font-normal">
                {listTahunAjaran.map((ta) => (
                  <button
                    key={ta}
                    type="button"
                    onClick={() => setSelectedTa(ta)}
                    className={`h-8 px-4 rounded-lg text-xs font-normal border transition-all cursor-pointer outline-none ${
                      selectedTa === ta
                        ? 'bg-slate-950 border-slate-950 text-white shadow-3xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    Tahun Ajaran {ta}
                  </button>
                ))}
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 font-normal">
                <div className="flex items-center gap-1.5 text-slate-900 font-normal">
                  <Calendar size={14} className="text-slate-500" />
                  <h4 className="text-xs font-normal m-0">Rincian Tagihan Bulanan TA {selectedTa}</h4>
                </div>

                <div className="flex items-center gap-1.5 font-normal">
                  <button type="button" onClick={() => handleSelectPackage(3)} className="h-7 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-[10px] font-normal text-slate-600 transition-colors cursor-pointer shadow-3xs outline-none">
                    Paket 3 Bulan
                  </button>
                  <button type="button" onClick={() => handleSelectPackage(6)} className="h-7 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-[10px] font-normal text-slate-600 transition-colors cursor-pointer shadow-3xs outline-none">
                    Paket 6 Bulan
                  </button>
                  <button type="button" onClick={() => handleSelectPackage(12)} className="h-7 px-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-md text-[10px] font-normal text-slate-600 transition-colors cursor-pointer shadow-3xs outline-none">
                    Paket 1 Tahun Full
                  </button>
                </div>
              </div>

            </div>

            {/* DAFTAR BULAN & STATUS TAGIHAN */}
            <div className="divide-y divide-slate-100 max-h-[440px] overflow-y-auto pr-1 font-normal">
              {sppPayments.map((item) => {
                const isChecked = selectedMonths.includes(item.id);
                
                const angkaBulanItem = dapatkanAngkaBulan(item.bulan);
                const sudahTerlewatiAtauSekarang = 
                  (item.tahun < tahunHariIni) || 
                  (item.tahun === tahunHariIni && angkaBulanItem <= bulanHariIni);

                return (
                  <div key={item.id} className="py-3.5 flex items-center justify-between gap-3 text-xs transition-colors hover:bg-slate-50/20 font-normal">
                    
                    <div className="flex items-center gap-3 min-w-0 font-normal">
                      {item.status === 'belum_bayar' ? (
                        sudahTerlewatiAtauSekarang ? (
                          <button
                            type="button"
                            onClick={() => handleToggleSelect(item.id)}
                            className="text-slate-400 hover:text-slate-950 transition-colors bg-transparent border-none p-0 cursor-pointer shrink-0 outline-none"
                          >
                            {isChecked ? <CheckSquare size={16} className="text-slate-950" /> : <Square size={16} />}
                          </button>
                        ) : (
                          <div className="w-4 h-4 shrink-0 bg-slate-100/50 rounded border border-dashed border-slate-200" title="Belum Masuk Waktu Tagihan" />
                        )
                      ) : (
                        <div className="w-4 h-4 shrink-0" />
                      )}

                      <div className="space-y-0.5 font-normal">
                        <p className="font-normal text-slate-800 m-0">{item.bulan} {item.tahun}</p>
                        <p className="text-[11px] text-slate-400 font-mono m-0">Rp {item.amount.toLocaleString('id-ID')}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-3 font-normal">
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-normal border shadow-3xs ${
                        item.status === 'lunas' 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200/40' 
                          : item.status === 'proses_verifikasi'
                            ? 'bg-amber-50 text-amber-600 border-amber-200/40'
                            : 'bg-rose-50 text-rose-700 border-rose-200/40'
                      }`}>
                        {item.status === 'lunas' ? 'Lunas' : item.status === 'proses_verifikasi' ? 'Verifikasi' : 'Belum Bayar'}
                      </span>

                      <div className="w-6 h-6 flex items-center justify-center shrink-0 font-normal">
                        {item.status === 'lunas' && <CheckCircle2 size={14} className="text-emerald-600 stroke-[1.5]" />}
                        {item.status === 'proses_verifikasi' && <FileText size={14} className="text-amber-500 stroke-[1.5]" />}
                      </div>
                    </div>

                  </div>
                );
              })}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}