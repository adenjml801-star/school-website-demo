'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { 
  Search, GraduationCap, FileText, User, Loader2, 
  Folder, FolderOpen, ChevronLeft, UploadCloud, Trash2, 
  CheckCircle2, AlertCircle, ArrowLeft, Image as ImageIcon,
  Lock, Unlock, Plus, X, Eye, Wallet, Hash
} from 'lucide-react';

interface AlumniRecord {
  id: string | number;
  name: string;
  nisn: string;
  class: string;
  angkatan: string;
  is_ijazah_unlocked: boolean;
  e_ijazah_url?: string | null;
  foto_ijazah_url?: string | null;
  sisa_tunggakan?: number | string | null;
  no_seri_ijazah?: string | null;
}

export default function StaffAlumniManagement() {
  const [students, setStudents] = useState<AlumniRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Navigasi Tampilan
  const [viewMode, setViewMode] = useState<'folders' | 'students'>('folders');
  const [selectedCohort, setSelectedCohort] = useState<string>('');

  // Folder Manual/Baru yang dibuat oleh staf
  const [customFolders, setCustomFolders] = useState<string[]>([]);

  // State Modal 1: Buat Folder Angkatan Baru (Main Page)
  const [isFolderModalOpen, setIsFolderModalOpen] = useState(false);
  const [newCohortYear, setNewCohortYear] = useState('2024');

  // State Modal 2: Tambah Alumni (Di Dalam Folder)
  const [isStudentModalOpen, setIsStudentStudentModalOpen] = useState(false);
  const [studentFormData, setStudentFormData] = useState({ 
    name: '', 
    nisn: '', 
    sisa_tunggakan: '0',
    no_seri_ijazah: ''
  });
  const [ijazahFile, setIjazahFile] = useState<File | null>(null);

  // State Laci Detail & Upload
  const [activeStudentFolder, setActiveStudentFolder] = useState<AlumniRecord | null>(null);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });

  // Fetch data alumni dari database Supabase
  const fetchAlumni = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student')
        .select('*')
        .eq('class', 'ALUMNI')
        .order('name', { ascending: true });

      if (!error && data) {
        const normalized: AlumniRecord[] = data.map(item => ({
          ...item,
          angkatan: item.angkatan || '2026/2027',
          is_ijazah_unlocked: item.is_ijazah_unlocked ?? false,
          sisa_tunggakan: item.sisa_tunggakan ?? 0,
          no_seri_ijazah: item.no_seri_ijazah || null
        }));
        setStudents(normalized);
      }
    } catch (err) {
      console.error('Gagal memuat dokumen alumni:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAlumni();
  }, []);

  // Menggabungkan angkatan dari database + folder buatan manual
  const dbCohorts = Array.from(new Set(students.map(item => item.angkatan)));
  const allCohorts = Array.from(new Set([...dbCohorts, ...customFolders])).sort().reverse();

  // Filter siswa per angkatan yang dibuka
  const filteredStudents = students.filter(item => {
    const matchesCohort = item.angkatan === selectedCohort;
    const matchesSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          item.nisn?.includes(searchQuery) ||
                          item.no_seri_ijazah?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCohort && matchesSearch;
  });

  // FOTO 1 LOGIC: Buat Folder Angkatan Baru
  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCohortYear) return;

    const formattedFolder = newCohortYear.includes('/') ? newCohortYear : `${newCohortYear}`;
    
    if (!customFolders.includes(formattedFolder) && !dbCohorts.includes(formattedFolder)) {
      setCustomFolders(prev => [...prev, formattedFolder]);
    }

    setIsFolderModalOpen(false);
    setStatusMessage({ text: `Folder Angkatan ${formattedFolder} berhasil dibuat!`, isError: false });
  };

  // FOTO 2 LOGIC: Tambah Alumni Baru + Input Sisa Tunggakan + No Seri Ijazah + Direct Upload PDF
  const handleAddStudentToCohort = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!studentFormData.name.trim() || !studentFormData.nisn.trim()) {
      alert('Nama dan NISN wajib diisi!');
      return;
    }

    setSubmitting(true);
    try {
      let uploadedPdfUrl: string | null = null;
      const parsedTunggakan = Number(String(studentFormData.sisa_tunggakan).replace(/[^0-9]/g, '')) || 0;

      // 1. Upload PDF ke Supabase Storage jika file disematkan
      if (ijazahFile) {
        if (ijazahFile.type !== 'application/pdf') {
          throw new Error('Berkas Ijazah wajib berformat PDF!');
        }

        const fileExt = ijazahFile.name.split('.').pop();
        const fileName = `ijazah_${studentFormData.nisn.trim()}_${Date.now()}.${fileExt}`;
        const filePath = `${selectedCohort.replace('/', '-')}/documents/${fileName}`;

        const { error: uploadError } = await supabase.storage
          .from('ijazah')
          .upload(filePath, ijazahFile, { cacheControl: '3600', upsert: true });

        if (uploadError) throw uploadError;

        const { data: urlData } = supabase.storage.from('ijazah').getPublicUrl(filePath);
        uploadedPdfUrl = urlData.publicUrl;
      }

      // 2. Insert Record ke Supabase Table 'student'
      const { error: dbError } = await supabase
        .from('student')
        .insert([{
          name: studentFormData.name.trim(),
          nisn: studentFormData.nisn.trim(),
          class: 'ALUMNI',
          angkatan: selectedCohort,
          password: studentFormData.nisn.trim(),
          is_ijazah_unlocked: parsedTunggakan <= 0,
          sisa_tunggakan: parsedTunggakan,
          no_seri_ijazah: studentFormData.no_seri_ijazah.trim() || null,
          e_ijazah_url: uploadedPdfUrl
        }]);

      if (dbError) throw dbError;

      setStatusMessage({ 
        text: `Berhasil menambahkan alumni ${studentFormData.name} ke Angkatan ${selectedCohort}`, 
        isError: false 
      });

      // Reset Modal & Refresh Data
      setIsStudentStudentModalOpen(false);
      setStudentFormData({ name: '', nisn: '', sisa_tunggakan: '0', no_seri_ijazah: '' });
      setIjazahFile(null);
      await fetchAlumni();
    } catch (err: any) {
      alert(`Gagal menambah data alumni: ${err.message}`);
    } finally {
      setSubmitting(false);
    }
  };

  // Upload PDF dari Laci Detail
  const handleUploadIjazahPDF = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !activeStudentFolder) return;

    if (file.type !== 'application/pdf') {
      setStatusMessage({ text: 'Gagal: Dokumen berkas ijazah wajib berformat PDF!', isError: true });
      return;
    }

    setUploading(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `ijazah_${activeStudentFolder.nisn}_${Date.now()}.${fileExt}`;
      const filePath = `${String(activeStudentFolder.angkatan).replace('/', '-')}/documents/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('ijazah')
        .upload(filePath, file, { cacheControl: '3600', upsert: true });

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage.from('ijazah').getPublicUrl(filePath);
      const publicUrl = urlData.publicUrl;

      const { error: dbError } = await supabase
        .from('student')
        .update({ e_ijazah_url: publicUrl })
        .eq('id', activeStudentFolder.id);

      if (dbError) throw dbError;

      setStatusMessage({ text: `Sukses: Berkas E-Ijazah ${activeStudentFolder.name} berhasil disimpan.`, isError: false });
      
      const updatedFolder = { ...activeStudentFolder, e_ijazah_url: publicUrl };
      setActiveStudentFolder(updatedFolder);
      setStudents(prev => prev.map(s => s.id === updatedFolder.id ? updatedFolder : s));
    } catch (err: any) {
      setStatusMessage({ text: `Eror unggah dokumen: ${err.message}`, isError: true });
    } finally {
      setUploading(false);
    }
  };

  // Toggle Lock
  const handleToggleLockIjazah = async () => {
    if (!activeStudentFolder) return;
    setUploading(true);
    const nextLockState = !activeStudentFolder.is_ijazah_unlocked;

    try {
      const { error } = await supabase
        .from('student')
        .update({ is_ijazah_unlocked: nextLockState })
        .eq('id', activeStudentFolder.id);

      if (error) throw error;

      const updatedFolder = { ...activeStudentFolder, is_ijazah_unlocked: nextLockState };
      setActiveStudentFolder(updatedFolder);
      setStudents(prev => prev.map(s => s.id === updatedFolder.id ? updatedFolder : s));
    } catch (err: any) {
      setStatusMessage({ text: `Gagal mengubah status: ${err.message}`, isError: true });
    } finally {
      setUploading(false);
    }
  };

  // Delete Alumni
  const handleDeleteAlumniRecord = async (id: string | number, name: string) => {
    if (!confirm(`Hapus data alumni ${name}?`)) return;
    try {
      const { error } = await supabase.from('student').delete().eq('id', id);
      if (error) throw error;
      if (activeStudentFolder?.id === id) setActiveStudentFolder(null);
      fetchAlumni();
    } catch (err: any) {
      alert(`Gagal menghapus: ${err.message}`);
    }
  };

  // Generate Opsi Tahun dari 2024 sampai 2000
  const yearsList = Array.from({ length: 25 }, (_, i) => String(2024 - i));

  // Format IDR Rupiah
  const formatRupiah = (val: number | string | null | undefined) => {
    const num = Number(val) || 0;
    return new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(num);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-7xl w-full mx-auto space-y-5">
        
        {/* NAVIGASI ATAS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
          <Link href="/dashboard/staff" className="inline-flex items-center gap-1.5 text-xs font-normal text-slate-600 hover:text-slate-950 transition-colors bg-white border border-slate-200/60 px-4 h-8 rounded-lg shadow-3xs text-decoration-none">
            <ArrowLeft size={13} /> <span>Kembali ke Dashboard</span>
          </Link>

          {/* TOMBOL FOTO 1: BUAT FOLDER ARSIP ANGKATAN BARU */}
          {viewMode === 'folders' && (
            <button
              type="button"
              onClick={() => setIsFolderModalOpen(true)}
              className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal transition-colors cursor-pointer shadow-3xs flex items-center gap-2 border-none shrink-0"
            >
              <Plus size={15} />
              <span>Tambah Arsip Alumni / Folder</span>
            </button>
          )}
        </div>

        {/* HEADER MODUL */}
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
            <GraduationCap className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Lemari Arsip Digital Kelulusan Alumni
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Portal Administrasi Staf: Pengelolaan berkas ijazah, dokumen angkatan lama/baru, pas foto, dan gembok sekuriti.
          </p>
        </div>

        {/* PESAN STATUS */}
        {statusMessage.text && !activeStudentFolder && !isFolderModalOpen && !isStudentModalOpen && (
          <div className={`p-3.5 rounded-xl text-xs text-left border ${statusMessage.isError ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-emerald-50 border-emerald-100 text-emerald-800'}`}>
            {statusMessage.text}
          </div>
        )}

        {loading ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/60 shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-400 font-normal m-0">Membuka lemari arsip alumni...</p>
          </div>
        ) : (
          <>
            {/* TAMPILAN FOTO 2: GRID FOLDER ANGKATAN */}
            {viewMode === 'folders' ? (
              <div className="space-y-3.5 animate-in fade-in duration-150 text-left">
                <h2 className="text-xs text-slate-400 uppercase tracking-wide flex items-center gap-2 pl-0.5 font-normal m-0">
                  <Folder size={14} className="text-slate-400" /> Pilih Berkas Tahun Kelulusan Alumni
                </h2>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                  {allCohorts.map((cohortName) => {
                    const totalAnak = students.filter(s => s.angkatan === cohortName).length;
                    return (
                      <div 
                        key={cohortName} 
                        onClick={() => { setSelectedCohort(cohortName); setViewMode('students'); }} 
                        className="bg-white p-4 rounded-xl border border-slate-200/60 hover:border-slate-300 cursor-pointer transition-all flex items-center gap-4 group relative overflow-hidden shadow-3xs"
                      >
                        <div className="w-12 h-12 bg-slate-50 text-slate-400 rounded-xl flex items-center justify-center shrink-0 group-hover:bg-slate-950 group-hover:text-white transition-all">
                          <Folder size={20} />
                        </div>
                        <div className="space-y-0.5 min-w-0 flex-1">
                          <h3 className="text-xs text-slate-800 transition-colors truncate m-0 font-normal">Angkatan / Tahun {cohortName}</h3>
                          <p className="text-[10px] text-slate-400 uppercase tracking-wide m-0 font-normal">Arsip Dokumen Resmi</p>
                          <span className="inline-block text-[10px] text-slate-500 font-normal mt-1 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">Total: {totalAnak} Lulusan</span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            ) : (
              /* TAMPILAN DI DALAM FOLDER: DAFTAR ALUMNI */
              <div className="space-y-4 text-left animate-in fade-in duration-150">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <button type="button" onClick={() => { setViewMode('folders'); setSearchQuery(''); }} className="flex items-center gap-1.5 text-xs font-normal text-slate-600 hover:text-slate-950 bg-white border border-slate-200/60 px-3 h-8 rounded-lg cursor-pointer transition-colors shadow-3xs">
                    <ChevronLeft size={14} /> Kembali ke Lemari Arsip
                  </button>

                  <div className="flex items-center gap-2 w-full sm:w-auto">
                    <div className="relative w-full sm:w-64 flex items-center">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                      <input 
                        type="text" 
                        placeholder="Cari nama, NISN, No Seri..." 
                        value={searchQuery} 
                        onChange={(e) => setSearchQuery(e.target.value)} 
                        className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 h-9 text-xs font-normal focus:outline-none focus:border-slate-950 text-slate-800 shadow-3xs" 
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsStudentStudentModalOpen(true)}
                      className="h-9 px-3.5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal transition-colors cursor-pointer shadow-3xs flex items-center gap-1.5 border-none shrink-0"
                    >
                      <Plus size={14} />
                      <span>Tambah Alumni</span>
                    </button>
                  </div>
                </div>

                <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
                  <h2 className="text-xs text-slate-400 uppercase tracking-wide flex items-center gap-2 border-b border-slate-100 pb-3 m-0 font-normal">
                    <FolderOpen size={14} className="text-slate-400" /> Berkas Angkatan {selectedCohort} — ({filteredStudents.length} Lulusan Terhimpun)
                  </h2>

                  {filteredStudents.length === 0 ? (
                    <div className="text-center py-16 text-slate-400 text-xs italic font-normal">
                      Belum ada data alumni di folder ini. Klik tombol <strong>"+ Tambah Alumni"</strong> di atas.
                    </div>
                  ) : (
                    <div className="overflow-x-auto rounded-xl border border-slate-200/60">
                      <table className="w-full text-left border-collapse text-xs min-w-[800px] font-normal">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 font-normal border-b border-slate-200/60 uppercase tracking-wide text-[10px]">
                            <th className="p-3.5 pl-5 w-3/12 font-normal">Nama Lengkap Lulusan</th>
                            <th className="p-3.5 font-normal w-2/12">NISN / No. Seri</th>
                            <th className="p-3.5 font-normal w-2/12">Sisa Tunggakan</th>
                            <th className="p-3.5 font-normal w-3/12">File PDF Ijazah</th>
                            <th className="p-3.5 text-center pr-5 font-normal w-20">Aksi</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                          {filteredStudents.map((siswa) => {
                            const tunggakanVal = Number(siswa.sisa_tunggakan || 0);
                            return (
                              <tr key={siswa.id} className="hover:bg-slate-50/30 transition-colors font-normal">
                                <td className="p-3.5 pl-5">
                                  <span className="text-slate-900 flex items-center gap-2 uppercase font-normal"><User size={13} className="text-slate-300 shrink-0" /> {siswa.name}</span>
                                </td>
                                
                                <td className="p-3.5 space-y-0.5 font-normal">
                                  <p className="font-mono text-slate-500 m-0">{siswa.nisn}</p>
                                  {siswa.no_seri_ijazah ? (
                                    <p className="text-[9px] text-slate-400 m-0 truncate">Seri: {siswa.no_seri_ijazah}</p>
                                  ) : (
                                    <p className="text-[9px] text-slate-300 italic m-0">-</p>
                                  )}
                                </td>

                                {/* KOLOM SISA TUNGGAKAN */}
                                <td className="p-3.5">
                                  {tunggakanVal <= 0 ? (
                                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-200/50 px-2 py-0.5 rounded text-[10px] font-normal inline-flex items-center gap-1">
                                      <CheckCircle2 size={11} /> Lunas (Rp 0)
                                    </span>
                                  ) : (
                                    <span className="bg-rose-50 text-rose-700 border border-rose-200/50 px-2 py-0.5 rounded text-[10px] font-normal inline-flex items-center gap-1">
                                      <AlertCircle size={11} /> {formatRupiah(tunggakanVal)}
                                    </span>
                                  )}
                                </td>

                                {/* KOLOM FILE PDF IJAZAH */}
                                <td className="p-3.5">
                                  {siswa.e_ijazah_url ? (
                                    <a 
                                      href={siswa.e_ijazah_url} 
                                      target="_blank" 
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-lg text-[11px] font-normal border border-slate-200 transition-colors text-decoration-none"
                                    >
                                      <FileText size={12} className="text-rose-600" />
                                      <span>Pratinjau PDF</span>
                                      <Eye size={11} className="text-slate-400 ml-0.5" />
                                    </a>
                                  ) : (
                                    <span className="text-[10px] text-slate-400 italic">Belum ada PDF</span>
                                  )}
                                </td>

                                <td className="p-3.5 text-center pr-5">
                                  <div className="flex items-center justify-center gap-1.5">
                                    <button 
                                      type="button" 
                                      onClick={() => { setActiveStudentFolder(siswa); setStatusMessage({ text: '', isError: false }); }} 
                                      title="Detail / Edit Berkas"
                                      className="w-7 h-7 rounded-lg border border-slate-200 text-slate-600 bg-slate-50 hover:bg-slate-950 hover:text-white transition-all cursor-pointer inline-flex items-center justify-center"
                                    >
                                      <FolderOpen className="w-3.5 h-3.5" />
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => handleDeleteAlumniRecord(siswa.id, siswa.name)}
                                      title="Hapus Alumni"
                                      className="w-7 h-7 rounded-lg border border-rose-200 text-rose-600 bg-rose-50 hover:bg-rose-100 cursor-pointer inline-flex items-center justify-center transition-all"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </>
        )}

        {/* ================= MODAL 1 (FOTO 1): BUAT FOLDER ARSIP ANGKATAN BARU ================= */}
        {isFolderModalOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[999] flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-98 duration-150 text-left">
              
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="space-y-0.5">
                  <h3 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">Tambah Arsip Alumni / Buat Folder</h3>
                  <p className="text-[10px] text-slate-400 font-normal m-0">Pilih tahun angkatan lama untuk membuat map folder baru.</p>
                </div>
                <button type="button" onClick={() => setIsFolderModalOpen(false)} className="w-6 h-6 bg-transparent hover:bg-slate-100 text-slate-400 hover:text-slate-950 border-none cursor-pointer rounded-full flex items-center justify-center transition-colors outline-none">
                  <X size={14} />
                </button>
              </div>

              <form onSubmit={handleCreateFolder} className="p-5 space-y-4 font-normal">
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal">Pilih Tahun Angkatan Kelulusan</label>
                  <select 
                    value={newCohortYear} 
                    onChange={(e) => setNewCohortYear(e.target.value)} 
                    className="w-full h-10 bg-slate-50/50 border border-slate-200 text-slate-800 rounded-xl px-3 text-xs font-normal cursor-pointer focus:outline-none focus:border-slate-950 outline-none"
                  >
                    {yearsList.map((yr) => (
                      <option key={yr} value={yr}>Angkatan Tahun {yr}</option>
                    ))}
                  </select>
                </div>

                <div className="flex gap-3 border-t border-slate-100 pt-4">
                  <button type="button" onClick={() => setIsFolderModalOpen(false)} className="flex-1 h-9 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-xl border-none cursor-pointer transition-colors font-normal">
                    Batal
                  </button>
                  <button type="submit" className="flex-1 h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs uppercase rounded-xl border-none cursor-pointer transition-colors shadow-3xs flex items-center justify-center gap-1 font-normal">
                    Buat Folder
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* ================= MODAL 2: TAMBAH ALUMNI + NAMA + NISN + SISA TUNGGAKAN + NO SERI + PDF ================= */}
        {isStudentModalOpen && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[999] flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-98 duration-150 text-left">
              
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="space-y-0.5">
                  <h3 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">Tambah Alumni — Angkatan {selectedCohort}</h3>
                  <p className="text-[10px] text-slate-400 font-normal m-0">Input Nama, NISN, Sisa Tunggakan, No. Seri, dan berkas PDF Ijazah.</p>
                </div>
                <button type="button" onClick={() => setIsStudentStudentModalOpen(false)} className="w-6 h-6 bg-transparent hover:bg-slate-100 text-slate-400 hover:text-slate-950 border-none cursor-pointer rounded-full flex items-center justify-center transition-colors outline-none">
                  <X size={14} />
                </button>
              </div>

              <form onSubmit={handleAddStudentToCohort} className="p-5 space-y-3 font-normal">
                {/* 1. NAMA SISWA */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal">Nama Lengkap Alumni</label>
                  <input 
                    type="text" 
                    placeholder="Contoh: Budi Santoso"
                    value={studentFormData.name} 
                    onChange={(e) => setStudentFormData({ ...studentFormData, name: e.target.value })} 
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-all font-normal outline-none" 
                    required 
                  />
                </div>

                {/* 2. NISN */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal">NISN / ID Resmi</label>
                  <input 
                    type="text" 
                    placeholder="10 digit angka NISN"
                    value={studentFormData.nisn} 
                    onChange={(e) => setStudentFormData({ ...studentFormData, nisn: e.target.value })} 
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-all font-normal outline-none" 
                    required 
                  />
                </div>

                {/* 3. NOMOR SERI IJAZAH (OPSIONAL) */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal flex items-center gap-1">
                    <Hash size={11} className="text-slate-400" /> Nomor Seri Ijazah (Opsional)
                  </label>
                  <input 
                    type="text" 
                    placeholder="Contoh: DN-01/M-SMA/13/0012345"
                    value={studentFormData.no_seri_ijazah} 
                    onChange={(e) => setStudentFormData({ ...studentFormData, no_seri_ijazah: e.target.value })} 
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-all font-normal outline-none" 
                  />
                </div>

                {/* 4. SISA TUNGGAKAN */}
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal flex items-center gap-1">
                    <Wallet size={11} className="text-slate-400" /> Sisa Tunggakan (Rp)
                  </label>
                  <input 
                    type="number" 
                    placeholder="Isi 0 jika LUNAS"
                    value={studentFormData.sisa_tunggakan} 
                    onChange={(e) => setStudentFormData({ ...studentFormData, sisa_tunggakan: e.target.value })} 
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-all font-normal outline-none" 
                    required 
                  />
                </div>

                {/* 5. FILE PDF IJAZAH */}
                <div className="space-y-1 pt-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal">Upload File PDF Ijazah</label>
                  <label className="w-full h-16 bg-slate-50/50 border border-dashed border-slate-200 hover:border-slate-400 rounded-xl flex flex-col items-center justify-center cursor-pointer p-2 text-center transition-colors shadow-3xs">
                    <input 
                      type="file" 
                      accept="application/pdf" 
                      onChange={(e) => setIjazahFile(e.target.files?.[0] || null)} 
                      className="hidden" 
                    />
                    <UploadCloud size={16} className="text-slate-400 mb-0.5" />
                    <p className="text-xs font-normal text-slate-700 m-0">
                      {ijazahFile ? `Terpilih: ${ijazahFile.name}` : 'Klik untuk memilih dokumen PDF Ijazah'}
                    </p>
                    <p className="text-[9px] text-slate-400 font-normal m-0">Format PDF resmi (Opsional)</p>
                  </label>
                </div>

                <div className="flex gap-3 border-t border-slate-100 pt-4 mt-2">
                  <button type="button" onClick={() => setIsStudentStudentModalOpen(false)} className="flex-1 h-9 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-lg border-none cursor-pointer transition-colors font-normal">
                    Batal
                  </button>
                  <button type="submit" disabled={submitting} className="flex-1 h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs uppercase rounded-lg border-none cursor-pointer transition-colors shadow-3xs flex items-center justify-center gap-1 font-normal">
                    {submitting ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Simpan Data Alumni'}
                  </button>
                </div>
              </form>

            </div>
          </div>
        )}

        {/* ================= DRAWER DETAIL ALUMNI & EDIT BERKAS ================= */}
        {activeStudentFolder && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[999] flex items-center justify-center p-4 animate-in fade-in duration-150">
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-2xl max-w-md w-full overflow-hidden animate-in zoom-in-98 duration-150 flex flex-col max-h-[90vh] text-left">
              
              <div className="bg-slate-950 p-4 text-white flex items-start gap-3 relative shrink-0 border-b border-slate-900">
                <div className="w-9 h-9 bg-white/10 rounded-xl flex items-center justify-center text-white shrink-0"><FolderOpen size={16} /></div>
                <div className="min-w-0 space-y-0.5 flex-1">
                  <span className="bg-white/10 border border-white/10 text-slate-300 px-2 py-0.5 rounded text-[8px] font-normal uppercase tracking-wide">Map Berkas Kelulusan</span>
                  <h3 className="text-xs truncate uppercase m-0 font-normal text-white">{activeStudentFolder.name}</h3>
                  <p className="text-[10px] text-slate-400 font-mono font-normal m-0">
                    NISN: {activeStudentFolder.nisn} | Angkatan {activeStudentFolder.angkatan}
                  </p>
                </div>
              </div>

              <div className="p-5 space-y-4 overflow-y-auto flex-1 custom-scrollbar">
                {/* INFORMASI NO SERI IJAZAH */}
                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-normal text-slate-800 m-0">Nomor Seri Ijazah</p>
                    <p className="text-[10px] text-slate-400 font-normal m-0">Kode unik lembar dokumen resmi.</p>
                  </div>
                  <span className="text-xs font-mono font-normal bg-white px-2.5 py-1 rounded-lg border border-slate-200 text-slate-800">
                    {activeStudentFolder.no_seri_ijazah || 'Belum diisi'}
                  </span>
                </div>

                {/* STATUS SISA TUNGGAKAN */}
                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-normal text-slate-800 m-0">Sisa Tunggakan Administrasi</p>
                    <p className="text-[10px] text-slate-400 font-normal m-0">Catatan kewajiban pembayaran siswa.</p>
                  </div>
                  <span className={`text-xs font-normal px-2.5 py-1 rounded-lg border ${
                    Number(activeStudentFolder.sisa_tunggakan || 0) <= 0 
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                      : 'bg-rose-50 text-rose-700 border-rose-200'
                  }`}>
                    {formatRupiah(activeStudentFolder.sisa_tunggakan)}
                  </span>
                </div>

                {/* GEMBOK AKSES */}
                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl flex items-center justify-between">
                  <div className="space-y-0.5">
                    <p className="text-xs font-normal text-slate-800 m-0">Gembok Akses Download Ijazah</p>
                    <p className="text-[10px] text-slate-400 font-normal m-0">Atur hak akses unduh mandiri pada portal siswa.</p>
                  </div>
                  <button
                    type="button"
                    onClick={handleToggleLockIjazah}
                    disabled={uploading}
                    className={`h-7 px-3 rounded-lg text-[10px] font-normal flex items-center gap-1 border border-solid cursor-pointer transition-all ${
                      activeStudentFolder.is_ijazah_unlocked 
                        ? 'bg-slate-950 border-slate-950 text-white hover:bg-slate-800 shadow-3xs' 
                        : 'bg-white border-rose-200 text-rose-600 hover:bg-rose-50'
                    }`}
                  >
                    {activeStudentFolder.is_ijazah_unlocked ? <Unlock size={11} /> : <Lock size={11} />}
                    <span>{activeStudentFolder.is_ijazah_unlocked ? 'TERBUKA' : 'TERKUNCI'}</span>
                  </button>
                </div>

                {/* FILE IJAZAH PDF */}
                <div className="space-y-1.5">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wide block font-normal">
                    Dokumen E-Ijazah (Format PDF)
                  </label>
                  
                  {activeStudentFolder.e_ijazah_url ? (
                    <div className="bg-slate-50 border border-slate-200/60 p-3 rounded-xl flex items-center justify-between shadow-3xs">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 bg-slate-100 text-slate-500 rounded-lg flex items-center justify-center shrink-0 text-[9px] border border-slate-200">PDF</div>
                        <div className="min-w-0">
                          <p className="text-xs font-normal text-slate-800 truncate m-0">Lembar_Ijazah_Digital.pdf</p>
                          <a href={activeStudentFolder.e_ijazah_url} target="_blank" rel="noopener noreferrer" className="text-[10px] text-slate-400 hover:text-slate-950 hover:underline">Pratinjau Dokumen PDF →</a>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <label className="w-full h-20 bg-slate-50/50 border border-dashed border-slate-200 hover:border-slate-400 rounded-xl flex flex-col items-center justify-center cursor-pointer p-3 text-center transition-colors shadow-3xs">
                      <input type="file" accept="application/pdf" onChange={handleUploadIjazahPDF} disabled={uploading} className="hidden" />
                      <UploadCloud size={18} className="text-slate-400 mb-0.5" />
                      <p className="text-xs font-normal text-slate-700 m-0">Unggah Dokumen PDF Ijazah</p>
                    </label>
                  )}
                </div>
              </div>

              <div className="bg-slate-50 border-t border-slate-100 p-3 flex justify-end shrink-0">
                <button type="button" onClick={() => setActiveStudentFolder(null)} className="h-8 px-4 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg text-xs font-normal text-slate-600 cursor-pointer shadow-3xs transition-colors">
                  Tutup
                </button>
              </div>

            </div>
          </div>
        )}

      </div>
    </div>
  );
}