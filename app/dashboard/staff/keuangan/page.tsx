'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  CreditCard, Plus, Check, Users, Search, 
  Loader2, Calendar, Wallet, BookOpen, 
  CheckCircle2, AlertCircle, ArrowRight,
  ChevronDown, ChevronRight, Layers, FileText, ArrowLeft
} from 'lucide-react';

interface ExamRecord {
  id: number;
  nama_ujian: string;
  tanggal_ujian: string;
  jumlah: number;
  is_published: boolean;
}

interface StudentRecord {
  id: string;
  name: string;
  nisn: string;
  class: string;
}

interface MappedSpp {
  id: string;
  student_id: string;
  bulan: string;
  tahun: number;
  jumlah: number;
  status: 'lunas' | 'belum_bayar' | 'proses_verifikasi';
}

interface MappedExam {
  id: number;
  nama_ujian: string;
  tanggal_ujian: string;
  jumlah: number;
  is_published: boolean;
  payment_id: string | null;
  status: 'lunas' | 'belum_bayar' | 'proses_verifikasi';
}

export default function StaffFinanceManagement() {
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'ujian' | 'validasi'>('validasi');

  // State Kelola Master Ujian Sekolah
  const [exams, setExams] = useState<ExamRecord[]>([]);
  const [namaUjian, setNamaUjian] = useState('');
  const [tanggalUjian, setTanggalUjian] = useState('');
  const [biayaUjian, setBiayaUjian] = useState('0');
  const [btnExamLoading, setBtnExamLoading] = useState(false);

  // State Validasi Pembayaran Mandiri Siswa
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedFolder, setExpandedFolder] = useState<'X' | 'XI' | 'XII' | null>('XII');
  
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [studentSpp, setStudentSpp] = useState<MappedSpp[]>([]);
  const [studentExams, setStudentExams] = useState<MappedExam[]>([]);
  const [financeLoading, setFinanceLoading] = useState(false);

  const [selectedClassTab, setSelectedClassTab] = useState<'X' | 'XI' | 'XII'>('XII');
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  const formatRupiah = (angka: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0
    }).format(angka);
  };

  const daftarBulan = [
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'
  ];

  const dapatkanTahunAjaranAktif = () => {
    const sekarang = new Date();
    const tahunSekarang = sekarang.getFullYear();
    const bulanSekarang = sekarang.getMonth(); 
    return bulanSekarang >= 6 ? tahunSekarang : tahunSekarang - 1;
  };

  const dapatkanGrupKelas = (namaKelas: string): 'X' | 'XI' | 'XII' | 'LAINNYA' => {
    if (!namaKelas) return 'LAINNYA';
    const upper = namaKelas.toUpperCase();
    if (upper.startsWith('XII')) return 'XII';
    if (upper.startsWith('XI')) return 'XI';
    if (upper.startsWith('X')) return 'X';
    return 'LAINNYA';
  };

  const loadInitialData = async () => {
    try {
      setLoading(true);

      const { data: examData, error: examErr } = await supabase
        .from('master_exams')
        .select('*')
        .order('id', { ascending: false });
      
      if (examErr) throw examErr;
      setExams(examData || []);

      const { data: studentData, error: studentErr } = await supabase
        .from('student')
        .select('id, name, nisn, class')
        .neq('class', 'ALUMNI') 
        .order('name', { ascending: true });
        
      if (studentErr) throw studentErr;
      setStudents(studentData || []);
    } catch (err: any) {
      console.error('Gagal mengambil data master:', err.message);
      setAlertMsg({ type: 'error', text: `Gagal memuat data awal: ${err.message}` });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleCreateExam = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!namaUjian || !tanggalUjian || Number(biayaUjian) <= 0) {
      setAlertMsg({ type: 'error', text: 'Semua kolom isian data ujian wajib dilengkapi dengan valid' });
      return;
    }

    setBtnExamLoading(true);
    setAlertMsg({ type: '', text: '' });

    try {
      const { error } = await supabase
        .from('master_exams')
        .insert([{
          nama_ujian: namaUjian.trim(),
          tanggal_ujian: tanggalUjian.trim(),
          jumlah: Number(biayaUjian),
          is_published: false
        }]);

      if (error) throw error;

      setNamaUjian('');
      setTanggalUjian('');
      setBiayaUjian('0');
      setAlertMsg({ type: 'success', text: 'Sukses: Draf agenda ujian baru berhasil diciptakan di server' });
      
      const { data: updatedExams } = await supabase.from('master_exams').select('*').order('id', { ascending: false });
      setExams(updatedExams || []);
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message });
    } finally {
      setBtnExamLoading(false);
    }
  };

  const togglePublishExam = async (examId: number, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('master_exams')
        .update({ is_published: !currentStatus })
        .eq('id', examId);

      if (error) throw error;

      setAlertMsg({ 
        type: 'success', 
        text: !currentStatus 
          ? 'Berhasil Disebarkan: Seluruh siswa dapat melihat tagihan ujian ini di portal mereka' 
          : 'Agenda ujian berhasil ditarik kembali ke draf internal staff'
      });

      const { data: updatedExams } = await supabase.from('master_exams').select('*').order('id', { ascending: false });
      setExams(updatedExams || []);
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message });
    }
  };

  const pilihSiswaValidasi = async (mrd: StudentRecord, targetTab = selectedClassTab) => {
    setSelectedStudent(mrd);
    setFinanceLoading(true);
    setAlertMsg({ type: '', text: '' });

    try {
      const { data: sppData, error: sppErr } = await supabase
        .from('spp_payments')
        .select('*')
        .eq('student_id', mrd.id);
      
      if (sppErr) throw sppErr;
      
      const tahunAjaranAktif = dapatkanTahunAjaranAktif();
      const kelasSekarang = dapatkanGrupKelas(mrd.class);
      
      let baseTahunX = tahunAjaranAktif;
      if (kelasSekarang === 'XI') baseTahunX = tahunAjaranAktif - 1;
      if (kelasSekarang === 'XII') baseTahunX = tahunAjaranAktif - 2;

      let tahunPilihanBuku = baseTahunX;
      if (targetTab === 'XI') tahunPilihanBuku = baseTahunX + 1;
      if (targetTab === 'XII') tahunPilihanBuku = baseTahunX + 2;

      const saringanDuaBelasBulan: MappedSpp[] = daftarBulan.map((bln, idx) => {
        const barisCocok = sppData?.find((s: any) => 
          String(s.bulan).toLowerCase() === bln.toLowerCase() && Number(s.tahun) === tahunPilihanBuku
        );
        
        return {
          id: barisCocok ? barisCocok.id : `mock_${idx}`,
          student_id: mrd.id,
          bulan: bln,
          tahun: tahunPilihanBuku,
          jumlah: targetTab === 'X' ? 30000 : 50000,
          status: barisCocok ? barisCocok.status : 'belum_bayar'
        };
      });
      setStudentSpp(saringanDuaBelasBulan);

      const { data: publishedExams, error: pExErr } = await supabase.from('master_exams').select('*').eq('is_published', true);
      if (pExErr) throw pExErr;

      const { data: paymentRecords, error: pRecErr } = await supabase.from('exam_payments').select('*').eq('student_id', mrd.id);
      if (pRecErr) throw pRecErr;

      if (publishedExams) {
        const combinedExams: MappedExam[] = publishedExams.map((ex: any) => {
          const rec = paymentRecords?.find((p: any) => p.exam_id === ex.id);
          return {
            ...ex,
            payment_id: rec ? rec.id : null,
            status: rec ? rec.status : 'belum_bayar'
          };
        });
        setStudentExams(combinedExams);
      } else {
        setStudentExams([]);
      }
    } catch (err: any) {
      console.error(err.message);
      setAlertMsg({ type: 'error', text: `Gagal sinkronisasi data keuangan murid: ${err.message}` });
    } finally {
      setFinanceLoading(false);
    }
  };

  const setSppLunas = async (spp: MappedSpp) => {
    if (!selectedStudent) return;
    try {
      setAlertMsg({ type: '', text: '' });
      
      const { data: cekReal, error: errorCek } = await supabase
        .from('spp_payments')
        .select('id')
        .eq('student_id', selectedStudent.id)
        .eq('bulan', spp.bulan)
        .eq('tahun', spp.tahun)
        .maybeSingle();

      if (errorCek) throw errorCek;

      if (cekReal?.id) {
        const { error: errorUpdate } = await supabase
          .from('spp_payments')
          .update({ 
            status: 'lunas', 
            jumlah: spp.jumlah, 
            tanggal_bayar: new Date().toISOString() 
          })
          .eq('id', cekReal.id);
          
        if (errorUpdate) throw errorUpdate;
      } else {
        const { error: errorInsert } = await supabase
          .from('spp_payments')
          .insert([{
            student_id: selectedStudent.id,
            bulan: spp.bulan,
            tahun: spp.tahun,
            jumlah: spp.jumlah,
            status: 'lunas',
            tanggal_bayar: new Date().toISOString()
          }]);
          
        if (errorInsert) throw errorInsert;
      }

      setAlertMsg({ type: 'success', text: `Validasi Berhasil: SPP Bulan ${spp.bulan} ${spp.tahun} resmi LUNAS!` });
      pilihSiswaValidasi(selectedStudent, selectedClassTab); 
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: `Gagal Simpan Database: ${err.message || 'Periksa koneksi Supabase'}` });
    }
  };

  const setSppBatal = async (spp: MappedSpp) => {
    if (!selectedStudent) return;
    try {
      setAlertMsg({ type: '', text: '' });

      const { error: errorDel } = await supabase
        .from('spp_payments')
        .delete()
        .eq('student_id', selectedStudent.id)
        .eq('bulan', spp.bulan)
        .eq('tahun', spp.tahun);
        
      if (errorDel) throw errorDel;

      setAlertMsg({ type: 'success', text: `Pembatalan Berhasil: Rekam SPP Bulan ${spp.bulan} ${spp.tahun} dikembalikan menjadi Belum Lunas.` });
      pilihSiswaValidasi(selectedStudent, selectedClassTab);
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: `Gagal membatalkan transaksi: ${err.message}` });
    }
  };

  const setExamLunas = async (exam: MappedExam) => {
    if (!selectedStudent) return;
    try {
      setAlertMsg({ type: '', text: '' });
      
      const { data: cekExamReal, error: eCekErr } = await supabase
        .from('exam_payments')
        .select('id')
        .eq('student_id', selectedStudent.id)
        .eq('exam_id', exam.id)
        .maybeSingle();

      if (eCekErr) throw eCekErr;

      if (cekExamReal?.id) {
        const { error: examUpErr } = await supabase
          .from('exam_payments')
          .update({ status: 'lunas', tanggal_bayar: new Date().toISOString() })
          .eq('id', cekExamReal.id);
        if (examUpErr) throw examUpErr;
      } else {
        const { error: examInsErr } = await supabase
          .from('exam_payments')
          .insert([{
            student_id: selectedStudent.id,
            exam_id: exam.id,
            status: 'lunas',
            tanggal_bayar: new Date().toISOString()
          }]);
        if (examInsErr) throw examInsErr;
      }

      setAlertMsg({ type: 'success', text: `Validasi Berhasil: Biaya ${exam.nama_ujian} resmi diset LUNAS!` });
      pilihSiswaValidasi(selectedStudent, selectedClassTab); 
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: `Gagal validasi ujian: ${err.message}` });
    }
  };

  const setExamBatal = async (exam: MappedExam) => {
    if (!selectedStudent) return;
    try {
      setAlertMsg({ type: '', text: '' });
      
      const { error: examCancelErr } = await supabase
        .from('exam_payments')
        .delete()
        .eq('student_id', selectedStudent.id)
        .eq('exam_id', exam.id);

      if (examCancelErr) throw examCancelErr;
      
      setAlertMsg({ type: 'success', text: `Pembatalan Berhasil: Status ${exam.nama_ujian} dikembalikan Belum Lunas.` });
      pilihSiswaValidasi(selectedStudent, selectedClassTab);
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: `Gagal merestart status ujian: ${err.message}` });
    }
  };

  const muridTerfilter = students.filter(s => 
    s.name?.toLowerCase().includes(searchQuery.toLowerCase()) || s.nisn?.includes(searchQuery)
  );

  const daftarMuridKelasX = muridTerfilter.filter(s => dapatkanGrupKelas(s.class) === 'X');
  const daftarMuridKelasXI = muridTerfilter.filter(s => dapatkanGrupKelas(s.class) === 'XI');
  const daftarMuridKelasXII = muridTerfilter.filter(s => dapatkanGrupKelas(s.class) === 'XII');

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50/60 font-normal">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="w-5 h-5 text-slate-700 animate-spin" />
        <p className="text-xs font-normal text-slate-400 tracking-wider uppercase m-0">Memuat Basis Data Finansial...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-6xl mx-auto space-y-5">
        
        {/* TOP HEADER */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-200/60 pb-4 text-left">
          <div className="space-y-0.5">
            <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
              <Layers size={14} className="text-slate-700 stroke-[1.5]" /> Manajemen Finansial & Administrasi Ujian
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
              Panel eksklusif Bendahara Tata Usaha untuk kontrol iuran berkala dan otorisasi publikasi lembar ujian siswa.
            </p>
          </div>
        </div>

        {/* NOTIFIKASI ALERTS */}
        {alertMsg.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border text-left transition-all duration-150 shadow-3xs animate-in fade-in ${
            alertMsg.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}>
            {alertMsg.type === 'success' ? <CheckCircle2 size={15} className="shrink-0 text-emerald-600 mt-0.5" /> : <AlertCircle size={15} className="shrink-0 text-rose-500 mt-0.5" />}
            <span className="leading-relaxed">{alertMsg.text}</span>
          </div>
        )}

        {/* MODERN NAVIGATION TABS */}
        <div className="flex border-b border-slate-200/60 gap-1.5 text-left bg-white p-1 rounded-xl shadow-3xs border border-solid">
          <button 
            type="button" 
            onClick={() => { setActiveTab('validasi'); setAlertMsg({ type: '', text: '' }); }} 
            className={`px-4 h-8 text-xs rounded-lg transition-all border-none cursor-pointer flex items-center gap-2 font-normal ${
              activeTab === 'validasi' ? 'bg-slate-950 text-white shadow-3xs' : 'text-slate-400 bg-transparent hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <Wallet size={13} />
            <span>Loket Validasi & Buku Kas Siswa</span>
          </button>

          <button 
            type="button" 
            onClick={() => { setActiveTab('ujian'); setAlertMsg({ type: '', text: '' }); }} 
            className={`px-4 h-8 text-xs rounded-lg transition-all border-none cursor-pointer flex items-center gap-2 font-normal ${
              activeTab === 'ujian' ? 'bg-slate-950 text-white shadow-3xs' : 'text-slate-400 bg-transparent hover:text-slate-800 hover:bg-slate-50'
            }`}
          >
            <FileText size={13} />
            <span>Pembuatan & Sebaran Ujian</span>
          </button>
        </div>

        {/* INTERFACE PANEL 1: KELOLA MASTER UJIAN */}
        {activeTab === 'ujian' && (
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 animate-in fade-in duration-150 text-left items-start">
            <div className="md:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
              <div className="border-b border-slate-100 pb-2.5">
                <h3 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">
                  Rilis Ujian Baru
                </h3>
              </div>
              <form onSubmit={handleCreateExam} className="space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5">Nama Agenda Ujian</label>
                  <input type="text" placeholder="Contoh: PSAS Ganjil Kelas XI" value={namaUjian} onChange={(e) => setNamaUjian(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5">Rentang Tanggal Pelaksanaan</label>
                  <input type="text" placeholder="Contoh: 1 - 12 Desember 2026" value={tanggalUjian} onChange={(e) => setTanggalUjian(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5">Biaya Cetak Berkas & Admin</label>
                  <input type="number" value={biayaUjian} onChange={(e) => setBiayaUjian(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs font-mono text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" required />
                </div>
                <button type="submit" disabled={btnExamLoading} className="w-full h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs rounded-lg flex items-center justify-center gap-2 border-none cursor-pointer transition-colors shadow-3xs font-normal">
                  {btnExamLoading ? <Loader2 size={13} className="animate-spin" /> : <Plus size={13} />}
                  <span>Simpan ke Sistem</span>
                </button>
              </form>
            </div>

            <div className="md:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col min-h-[400px]">
              <div className="border-b border-slate-100 pb-2.5 mb-3">
                <h3 className="text-xs text-slate-400 uppercase tracking-wide m-0 font-normal">Log Master Agenda</h3>
              </div>
              {exams.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-xs italic py-16 font-normal">
                  Belum ada draf agenda ujian terdaftar di pangkalan data sekolah.
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 max-h-[480px] overflow-y-auto pr-1">
                  {exams.map((ex) => (
                    <div key={ex.id} className="p-4 bg-white border border-slate-200/80 rounded-xl flex flex-col justify-between gap-4 text-xs transition-all shadow-3xs group hover:border-slate-300">
                      <div className="space-y-1 text-left">
                        <h4 className="text-slate-950 text-xs leading-tight m-0 font-normal">{ex.nama_ujian}</h4>
                        <div className="text-[10px] text-slate-400 flex items-center gap-1.5 mt-2 font-normal">
                          <Calendar size={12} className="text-slate-300" /> {ex.tanggal_ujian}
                        </div>
                        <p className="text-[11px] font-mono text-slate-500 pt-1 m-0 font-normal">Tarif: {formatRupiah(ex.jumlah)}</p>
                      </div>
                      <div className="flex items-center justify-between border-t border-slate-100 pt-3">
                        <span className={`text-[9px] px-2 py-0.5 rounded text-center uppercase border tracking-wide font-normal ${
                          ex.is_published ? 'text-emerald-700 bg-emerald-50 border-emerald-200/40' : 'text-slate-500 bg-slate-50 border-slate-200'
                        }`}>{ex.is_published ? 'Live Portal' : 'Draf Internal'}</span>
                        <button type="button" onClick={() => togglePublishExam(ex.id, ex.is_published)} className={`h-7 px-3 rounded-md text-[10px] uppercase border-none cursor-pointer transition-colors shadow-3xs font-normal ${
                          ex.is_published ? 'bg-rose-50 hover:bg-rose-100 text-rose-700' : 'bg-slate-950 hover:bg-slate-800 text-white'
                        }`}>
                          <span>{ex.is_published ? 'Tarik Draf' : 'Sebarkan'}</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* INTERFACE PANEL 2: VALIDASI PEMBAYARAN KAS */}
        {activeTab === 'validasi' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-in fade-in duration-150 items-start">
            
            {/* SIDEBAR FOLDER MURID */}
            <div className={`lg:col-span-4 bg-white p-4 rounded-2xl border border-slate-200/60 shadow-3xs h-[600px] flex flex-col space-y-3 text-left ${
              selectedStudent ? 'hidden lg:flex' : 'flex'
            }`}>
              <div className="relative shrink-0 flex items-center">
                <Search size={13} className="text-slate-400 absolute left-3 pointer-events-none" />
                <input type="text" placeholder="Ketik nama atau NISN murid..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" />
              </div>

              <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 text-xs text-slate-700 font-normal">
                {/* 📂 TINGKAT XII */}
                <div className="space-y-1">
                  <button type="button" onClick={() => setExpandedFolder(expandedFolder === 'XII' ? null : 'XII')} className={`w-full px-3 h-9 rounded-xl flex items-center justify-between border-none cursor-pointer transition-all ${expandedFolder === 'XII' ? 'bg-slate-950 text-white shadow-3xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <span className="text-[10px] tracking-wide uppercase font-normal">Kelas XII Induk</span>
                    <div className={`flex items-center gap-1 text-[10px] font-normal ${expandedFolder === 'XII' ? 'text-slate-400' : 'text-slate-400'}`}>
                      <span>({daftarMuridKelasXII.length})</span>
                      {expandedFolder === 'XII' ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    </div>
                  </button>
                  {expandedFolder === 'XII' && (
                    <div className="pl-2 py-1 space-y-0.5 border-l border-dashed border-slate-200 max-h-[180px] overflow-y-auto mt-1 font-normal">
                      {daftarMuridKelasXII.map(mrd => (
                        <button key={mrd.id} type="button" onClick={() => {
                          setSelectedClassTab('XII');
                          pilihSiswaValidasi(mrd, 'XII');
                        }} className={`w-full text-left px-3 py-1.5 rounded-lg border-none cursor-pointer text-xs truncate block transition-all font-normal ${selectedStudent?.id === mrd.id ? 'bg-slate-100 text-slate-950 font-normal' : 'bg-transparent text-slate-500 hover:bg-slate-50/80'}`}>{mrd.name}</button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 📂 TINGKAT XI */}
                <div className="space-y-1">
                  <button type="button" onClick={() => setExpandedFolder(expandedFolder === 'XI' ? null : 'XI')} className={`w-full px-3 h-9 rounded-xl flex items-center justify-between border-none cursor-pointer transition-all ${expandedFolder === 'XI' ? 'bg-slate-950 text-white shadow-3xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <span className="text-[10px] tracking-wide uppercase font-normal">Kelas XI Induk</span>
                    <div className={`flex items-center gap-1 text-[10px] font-normal ${expandedFolder === 'XI' ? 'text-slate-400' : 'text-slate-400'}`}>
                      <span>({daftarMuridKelasXI.length})</span>
                      {expandedFolder === 'XI' ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    </div>
                  </button>
                  {expandedFolder === 'XI' && (
                    <div className="pl-2 py-1 space-y-0.5 border-l border-dashed border-slate-200 max-h-[180px] overflow-y-auto mt-1 font-normal">
                      {daftarMuridKelasXI.map(mrd => (
                        <button key={mrd.id} type="button" onClick={() => {
                          setSelectedClassTab('XI');
                          pilihSiswaValidasi(mrd, 'XI');
                        }} className={`w-full text-left px-3 py-1.5 rounded-lg border-none cursor-pointer text-xs truncate block transition-all font-normal ${selectedStudent?.id === mrd.id ? 'bg-slate-100 text-slate-950 font-normal' : 'bg-transparent text-slate-500 hover:bg-slate-50/80'}`}>{mrd.name}</button>
                      ))}
                    </div>
                  )}
                </div>

                {/* 📂 TINGKAT X */}
                <div className="space-y-1">
                  <button type="button" onClick={() => setExpandedFolder(expandedFolder === 'X' ? null : 'X')} className={`w-full px-3 h-9 rounded-xl flex items-center justify-between border-none cursor-pointer transition-all ${expandedFolder === 'X' ? 'bg-slate-950 text-white shadow-3xs' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'}`}>
                    <span className="text-[10px] tracking-wide uppercase font-normal">Kelas X Induk</span>
                    <div className={`flex items-center gap-1 text-[10px] font-normal ${expandedFolder === 'X' ? 'text-slate-400' : 'text-slate-400'}`}>
                      <span>({daftarMuridKelasX.length})</span>
                      {expandedFolder === 'X' ? <ChevronDown size={13} /> : <ChevronRight size={13} />}
                    </div>
                  </button>
                  {expandedFolder === 'X' && (
                    <div className="pl-2 py-1 space-y-0.5 border-l border-dashed border-slate-200 max-h-[180px] overflow-y-auto mt-1 font-normal">
                      {daftarMuridKelasX.map(mrd => (
                        <button key={mrd.id} type="button" onClick={() => {
                          setSelectedClassTab('X');
                          pilihSiswaValidasi(mrd, 'X');
                        }} className={`w-full text-left px-3 py-1.5 rounded-lg border-none cursor-pointer text-xs truncate block transition-all font-normal ${selectedStudent?.id === mrd.id ? 'bg-slate-100 text-slate-950 font-normal' : 'bg-transparent text-slate-500 hover:bg-slate-50/80'}`}>{mrd.name}</button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* MAIN PANEL LEMBAR KAS SISWA */}
            <div className={`lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs h-[600px] flex flex-col overflow-hidden text-left ${
              selectedStudent ? 'flex' : 'hidden lg:flex'
            }`}>
              {financeLoading ? (
                <div className="text-center my-auto flex flex-col items-center justify-center gap-2">
                  <Loader2 className="w-5 h-5 text-slate-700 animate-spin" />
                  <p className="text-[10px] text-slate-400 uppercase tracking-wide m-0 font-normal">Sinkronisasi Pangkalan Kas...</p>
                </div>
              ) : !selectedStudent ? (
                <div className="text-center text-slate-400 text-xs flex flex-col items-center justify-center gap-3 my-auto py-12 font-normal">
                  <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center border border-slate-200/60 shadow-3xs">
                    <Users size={16} className="text-slate-400" />
                  </div>
                  <p className="max-w-xs leading-relaxed m-0 text-slate-400 font-normal">
                    Silakan ketuk nama murid di bilah folder sebelah kiri untuk memicu visualisasi kontrol kas iuran SPP dan administrasi berkas ujian mereka.
                  </p>
                </div>
              ) : (
                <div className="flex-1 flex flex-col justify-between overflow-hidden space-y-4 animate-in fade-in duration-150">
                  
                  {/* BAR NAVIGASI KEMBALI KHUSUS HP */}
                  <div className="flex lg:hidden justify-start mb-0.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => setSelectedStudent(null)}
                      className="inline-flex items-center gap-1.5 text-[11px] font-normal text-slate-600 hover:text-slate-950 transition-all bg-slate-50 border border-slate-200 px-3 h-8 rounded-lg cursor-pointer"
                    >
                      <ArrowLeft size={13} />
                      <span>Kembali ke Daftar Murid</span>
                    </button>
                  </div>

                  {/* SLIP IDENTITAS ATAS & SELEKTOR TAB KELAS DINAMIS */}
                  <div className="bg-slate-50/50 border border-slate-200/60 p-4 rounded-xl shrink-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-0.5">
                      <div className="text-[9px] text-slate-400 uppercase tracking-wide font-normal">Laporan Akun Keuangan Murid</div>
                      <h4 className="text-sm text-slate-950 uppercase m-0 font-normal">{selectedStudent.name}</h4>
                      <p className="font-mono text-[10px] text-slate-400 m-0 font-normal">
                        NISN: {selectedStudent.nisn} • Kelas Saat Ini: <span className="text-slate-950 font-normal">{selectedStudent.class}</span>
                      </p>
                    </div>

                    {/* TAB FILTER TINGKATAN KELAS */}
                    <div className="flex items-center gap-1 bg-white border border-slate-200/60 rounded-xl p-1 shadow-3xs select-none">
                      {['X', 'XI', 'XII'].map((tkt) => {
                        const isAktif = selectedClassTab === tkt;
                        return (
                          <button
                            key={tkt}
                            type="button"
                            onClick={() => {
                              setSelectedClassTab(tkt as any);
                              pilihSiswaValidasi(selectedStudent, tkt as any);
                            }}
                            className="px-3 h-7 text-[10px] border-none rounded-lg cursor-pointer transition-all font-normal"
                            style={{
                              backgroundColor: isAktif ? '#0f172a' : 'transparent',
                              color: isAktif ? '#ffffff' : '#94a3b8'
                            }}
                          >
                            Kelas {tkt}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* SPLIT COLUMN: SPP & UJIAN */}
                  <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-4 overflow-hidden">
                    
                    {/* BLOK KAS SPP SISWA */}
                    <div className="border border-slate-200/60 rounded-xl p-3.5 bg-white flex flex-col overflow-hidden shadow-3xs">
                      <h5 className="text-[10px] text-slate-900 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2.5 shrink-0 font-normal m-0">
                        <Wallet size={13} className="text-slate-400" /> Buku Kontrol SPP - Kelas {selectedClassTab}
                      </h5>
                      
                      <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 mt-2.5 custom-scrollbar">
                        {studentSpp.map((spp, idx) => {
                          const isLunas = spp.status === 'lunas';
                          return (
                            <div 
                              key={idx} 
                              className="p-2.5 rounded-xl border border-solid flex items-center justify-between gap-3 transition-colors text-left"
                              style={{
                                backgroundColor: isLunas ? '#ecfdf5' : '#fff1f2',
                                borderColor: isLunas ? '#a7f3d0' : '#fecdd3',
                                color: isLunas ? '#065f46' : '#9f1239'
                              }}
                            >
                              <div className="space-y-0.5">
                                <p className="text-xs m-0 tracking-wide font-normal">{spp.bulan} {spp.tahun}</p>
                                <p className="text-[9px] m-0 font-normal opacity-80">
                                  Tagihan: {formatRupiah(spp.jumlah)}
                                </p>
                              </div>

                              <div className="flex items-center gap-1.5">
                                {isLunas ? (
                                  <button 
                                    type="button" 
                                    onClick={() => setSppBatal(spp)} 
                                    className="px-2.5 h-6 text-[9px] uppercase text-slate-800 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors shadow-3xs cursor-pointer font-normal"
                                  >
                                    Batal
                                  </button>
                                ) : (
                                  <button 
                                    type="button" 
                                    onClick={() => setSppLunas(spp)} 
                                    className="px-2.5 h-6 text-[9px] uppercase text-slate-800 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors shadow-3xs cursor-pointer flex items-center gap-0.5 font-normal"
                                  >
                                    <span>Lunas</span> <ArrowRight size={10} />
                                  </button>
                                )}
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* BLOK BERKAS UJIAN SISWA */}
                    <div className="border border-slate-200/60 rounded-xl p-3.5 bg-white flex flex-col overflow-hidden shadow-3xs">
                      <h5 className="text-[10px] text-slate-900 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-2.5 shrink-0 font-normal m-0">
                        <BookOpen size={13} className="text-slate-400" /> Lembar Validasi Berkas Ujian
                      </h5>
                      
                      <div className="flex-1 overflow-y-auto space-y-2 pr-1 mt-2.5 custom-scrollbar">
                        {studentExams.length === 0 ? (
                          <div className="text-[10px] text-slate-400 py-16 text-center italic font-normal">
                            Belum ada tagihan berkas ujian yang disebarkan staff.
                          </div>
                        ) : (
                          studentExams.map((ex, idx) => {
                            const isLunas = ex.status === 'lunas';
                            return (
                              <div 
                                key={idx} 
                                className="p-2.5 rounded-xl border border-solid flex flex-col gap-2 transition-colors text-left"
                                style={{
                                  backgroundColor: isLunas ? '#ecfdf5' : '#fff1f2',
                                  borderColor: isLunas ? '#a7f3d0' : '#fecdd3',
                                  color: isLunas ? '#065f46' : '#9f1239'
                                }}
                              >
                                <div className="space-y-0.5">
                                  <p className="text-xs m-0 truncate leading-tight tracking-wide font-normal">{ex.nama_ujian}</p>
                                  <p className="text-[9px] font-mono m-0 opacity-85 font-normal">
                                    Admin: {formatRupiah(ex.jumlah)}
                                  </p>
                                </div>

                                <div className="border-t border-black/5 pt-2 flex justify-between items-center">
                                  <span className="text-[9px] uppercase tracking-wide bg-white/50 px-2 py-0.5 rounded font-normal">
                                    {isLunas ? 'Sudah Valid' : 'Tertahan'}
                                  </span>

                                  {isLunas ? (
                                    <button 
                                      type="button" 
                                      onClick={() => setExamBatal(ex)} 
                                      className="px-2.5 h-6 text-[9px] uppercase text-slate-800 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors shadow-3xs cursor-pointer font-normal"
                                    >
                                      Batal
                                    </button>
                                  ) : (
                                    <button 
                                      type="button" 
                                      onClick={() => setExamLunas(ex)} 
                                      className="px-2.5 h-6 text-[9px] uppercase text-slate-800 bg-white border border-slate-200 rounded-md hover:bg-slate-50 transition-colors shadow-3xs cursor-pointer flex items-center gap-0.5 font-normal"
                                    >
                                      <span>Lunas</span> <ArrowRight size={10} />
                                    </button>
                                  )}
                                </div>
                              </div>
                            );
                          })
                        )}
                      </div>
                    </div>

                  </div>
                </div>
              )}
            </div>

          </div>
        )}
      </div>
    </div>
  );
}