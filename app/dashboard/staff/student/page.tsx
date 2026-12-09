'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useSchoolSettings } from '@/hooks/use-school-settings';
import { 
  UserPlus, Trash2, Search, GraduationCap, 
  FileText, Calendar, Phone, User, Loader2, ChevronsUp, Award, Pencil, X, School,
  Printer, FileDown, RefreshCw
} from 'lucide-react';

interface StudentRecord {
  id: string;
  name: string;
  class: string;
  nisn: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  nama_orang_tua?: string;
  nomor_telepon?: string;
  alamat?: string;
  is_beasiswa?: boolean;
  asal_smp?: string;
}

export default function StaffStudentManagement() {
  const { settings } = useSchoolSettings();
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [syncing, setSyncing] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });
  
  const [selectedClass, setSelectedClass] = useState<string>('ALL');

  // State Cetak PDF
  const [printMode, setPrintMode] = useState<'ROMBEL' | 'SINGLE'>('ROMBEL');
  const [singleStudentPrint, setSingleStudentPrint] = useState<StudentRecord | null>(null);

  // Form Pendaftaran Siswa Baru
  const [formData, setFormData] = useState({
    name: '',
    class: 'X', 
    nisn: '',
    asal_smp: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    nama_orang_tua: '',
    nomor_telepon: '',
    alamat: '',
    is_beasiswa: false
  });

  // Modal Edit Profil Siswa
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<StudentRecord | null>(null);
  const [editFormData, setEditFormData] = useState({
    name: '',
    class: 'X',
    nisn: '',
    asal_smp: '',
    tempat_lahir: '',
    tanggal_lahir: '',
    nama_orang_tua: '',
    nomor_telepon: '',
    alamat: ''
  });

  const fetchStudents = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('student')
      .select('*')
      .neq('class', 'ALUMNI')
      .order('class', { ascending: true })
      .order('name', { ascending: true });

    if (!error && data) {
      setStudents(data);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // FITUR SINKRONISASI DUAL-LOOKUP (MATCHING NISN & NAMA SISWA)
  const handleSyncDataFromSPMB = async () => {
    setSyncing(true);
    setMessage({ text: '', isError: false });
    try {
      // 1. Tarik data dari kedua tabel
      const { data: applicants, error: appError } = await supabase
        .from('spmb_applicants')
        .select('*');

      const { data: currentStudents, error: stError } = await supabase
        .from('student')
        .select('*');

      if (appError) throw appError;
      if (stError) throw stError;

      if (!applicants || applicants.length === 0) {
        setMessage({ text: 'Tidak ada data pendaftar ditemukan di tabel SPMB.', isError: true });
        return;
      }

      // Pembersih Karakter Spasi & Huruf Besar/Kecil
      const cleanStr = (val: any) => String(val || '').toLowerCase().replace(/[^a-z0-9]/g, '').trim();

      // Buat Peta Kamus Data Siswa Aktif saat ini
      const studentByNisn = new Map<string, any>();
      const studentByName = new Map<string, any>();

      (currentStudents || []).forEach(st => {
        if (st.nisn) studentByNisn.set(cleanStr(st.nisn), st);
        if (st.name) studentByName.set(cleanStr(st.name), st);
      });

      let countUpdated = 0;

      // 2. Tandingkan data pendaftar SPMB dengan Siswa Aktif
      for (const app of applicants) {
        const appNisnKey = cleanStr(app.nisn);
        const appNameKey = cleanStr(app.full_name || app.name);

        // Cari berdasarkan NISN dulu, kalau tidak ketemu cari berdasarkan NAMA LENGKAP
        const targetStudent = (appNisnKey ? studentByNisn.get(appNisnKey) : null) || (appNameKey ? studentByName.get(appNameKey) : null);

        if (!targetStudent) continue;

        // Ambil nilai Asal SMP & Biodata
        const schoolName = (app.prev_school || app.school || app.asal_sekolah || app.asal_smp || '').trim();
        const phone = (app.phone || app.telepon || app.whatsapp || app.no_telp || '').trim();
        const wali = (app.wali_ortu || app.parent_name || app.nama_wali || app.nama_orang_tua || '').trim();
        const tglLahir = app.tanggal_lahir || app.birth_date || null;
        const tmptLahir = (app.tempat_lahir || '').trim();
        const alamatHouse = (app.alamat || app.address || '').trim();

        const updatePayload: any = {};
        if (schoolName) updatePayload.asal_smp = schoolName;
        if (phone) updatePayload.nomor_telepon = phone;
        if (wali) updatePayload.nama_orang_tua = wali;
        if (tglLahir) updatePayload.tanggal_lahir = tglLahir;
        if (tmptLahir) updatePayload.tempat_lahir = tmptLahir;
        if (alamatHouse) updatePayload.alamat = alamatHouse;

        if (Object.keys(updatePayload).length > 0) {
          const { error: updateErr } = await supabase
            .from('student')
            .update(updatePayload)
            .eq('id', targetStudent.id);

          if (!updateErr) {
            countUpdated++;
          }
        }
      }

      setMessage({ 
        text: `SINKRONISASI SUKSES: Berhasil memperbarui Asal SMP & Biodata untuk ${countUpdated} siswa dari data SPMB!`, 
        isError: false 
      });
      await fetchStudents();
    } catch (err: any) {
      setMessage({ text: `Gagal melakukan sinkronisasi: ${err.message}`, isError: true });
    } finally {
      setSyncing(false);
    }
  };

  const handleAddStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMessage({ text: '', isError: false });

    try {
      const { error } = await supabase
        .from('student')
        .insert([
          {
            name: formData.name.trim(),
            class: formData.class,
            nisn: formData.nisn.trim(),
            asal_smp: formData.asal_smp.trim(),
            tempat_lahir: formData.tempat_lahir.trim(),
            tanggal_lahir: formData.tanggal_lahir || null,
            nama_orang_tua: formData.nama_orang_tua.trim(),
            nomor_telepon: formData.nomor_telepon.trim(),
            alamat: formData.alamat.trim(),
            password: formData.nisn.trim(),
            is_beasiswa: formData.is_beasiswa
          }
        ]);

      if (error) throw error;

      setMessage({ text: `Berhasil mendaftarkan siswa bernama ${formData.name}. Kata sandi otomatis diset menggunakan nomor NISN.`, isError: false });
      setFormData({ name: '', class: 'X', nisn: '', asal_smp: '', tempat_lahir: '', tanggal_lahir: '', nama_orang_tua: '', nomor_telepon: '', alamat: '', is_beasiswa: false });
      fetchStudents();
    } catch (err: any) {
      setMessage({ text: `Gagal menyimpan data siswa: ${err.message}`, isError: true });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleOpenEditModal = (siswa: StudentRecord) => {
    setEditingStudent(siswa);
    setEditFormData({
      name: siswa.name || '',
      class: siswa.class || 'X',
      nisn: siswa.nisn || '',
      asal_smp: siswa.asal_smp || '',
      tempat_lahir: siswa.tempat_lahir || '',
      tanggal_lahir: siswa.tanggal_lahir || '',
      nama_orang_tua: siswa.nama_orang_tua || '',
      nomor_telepon: siswa.nomor_telepon || '',
      alamat: siswa.alamat || ''
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateStudent = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setSubmitLoading(true);
    setMessage({ text: '', isError: false });

    try {
      const { error } = await supabase
        .from('student')
        .update({
          name: editFormData.name.trim(),
          class: editFormData.class,
          nisn: editFormData.nisn.trim(),
          asal_smp: editFormData.asal_smp.trim(),
          tempat_lahir: editFormData.tempat_lahir.trim(),
          tanggal_lahir: editFormData.tanggal_lahir || null,
          nama_orang_tua: editFormData.nama_orang_tua.trim(),
          nomor_telepon: editFormData.nomor_telepon.trim(),
          alamat: editFormData.alamat.trim()
        })
        .eq('id', editingStudent.id);

      if (error) throw error;

      setMessage({ text: `Sukses: Profil siswa bernama ${editFormData.name} berhasil diperbarui!`, isError: false });
      setIsEditModalOpen(false);
      setEditingStudent(null);
      fetchStudents();
    } catch (err: any) {
      setMessage({ text: `Gagal memperbarui data siswa: ${err.message}`, isError: true });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleToggleBeasiswa = async (id: string, name: string, currentStatus: boolean | undefined) => {
    setLoading(true);
    const targetStatus = !currentStatus;
    try {
      const { error } = await supabase
        .from('student')
        .update({ is_beasiswa: targetStatus })
        .eq('id', id);

      if (error) throw error;

      setMessage({ 
        text: `Sukses: Status beasiswa untuk siswa bernama ${name} resmi ${targetStatus ? 'Diaktifkan' : 'Dicabut'}.`, 
        isError: false 
      });
      fetchStudents();
    } catch (err: any) {
      setMessage({ text: `Gagal mengubah status beasiswa: ${err.message}`, isError: true });
      setLoading(false);
    }
  };

  const handlePromoteStudent = async (id: string, name: string, currentClass: string) => {
    let nextClass = '';
    if (currentClass === 'X') nextClass = 'XI';
    else if (currentClass === 'XI') nextClass = 'XII';
    else return;

    if (!confirm(`Apakah Anda yakin ingin menaikkan kelas ${name} dari Kelas ${currentClass} ke Kelas ${nextClass}?`)) return;

    setLoading(true);
    const { error } = await supabase
      .from('student')
      .update({ class: nextClass })
      .eq('id', id);

    if (!error) {
      setMessage({ text: `Siswa ${name} berhasil dinaikkan ke tingkat kelas ${nextClass}.`, isError: false });
      fetchStudents();
    } else {
      setMessage({ text: 'Gagal memproses kenaikan kelas siswa.', isError: true });
      setLoading(false);
    }
  };

  const handleBulkPromote = async () => {
    if (selectedClass === 'ALL') return;

    let nextClass = '';
    if (selectedClass === 'X') nextClass = 'XI';
    else if (selectedClass === 'XI') nextClass = 'XII';
    else if (selectedClass === 'XII') nextClass = 'ALUMNI';
    else return;

    const confirmText = nextClass === 'ALUMNI'
      ? `Apakah Anda yakin ingin meluluskan seluruh siswa Kelas ${selectedClass} menjadi ALUMNI secara massal?`
      : `Apakah Anda yakin ingin menaikkan seluruh siswa Kelas ${selectedClass} ke tingkat Kelas ${nextClass} secara massal?`;

    if (!confirm(confirmText)) return;

    setLoading(true);
    setMessage({ text: '', isError: false });

    try {
      const updateData = nextClass === 'ALUMNI' 
        ? { class: nextClass, angkatan: '2026/2027' }
        : { class: nextClass };

      const { error } = await supabase
        .from('student')
        .update(updateData)
        .eq('class', selectedClass);

      if (error) throw error;

      setMessage({ 
        text: nextClass === 'ALUMNI'
          ? `Sistem Berhasil: Seluruh siswa Kelas ${selectedClass} resmi diluluskan sebagai Angkatan 2026/2027.`
          : `Sistem Berhasil: Seluruh siswa Kelas ${selectedClass} resmi dinaikkan ke tingkat Kelas ${nextClass}.`, 
        isError: false 
      });

      setSelectedClass('ALL');
      fetchStudents();
    } catch (err: any) {
      setMessage({ text: `Gagal memproses kenaikan kelas massal: ${err.message}`, isError: true });
      setLoading(false);
    }
  };

  const handleGraduateStudent = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin meluluskan siswa ${name} menjadi alumni SMA Cendekia Nusantara?`)) return;

    setLoading(true);
    const { error } = await supabase
      .from('student')
      .update({ class: 'ALUMNI', angkatan: '2026/2027' }) 
      .eq('id', id);

    if (!error) {
      setMessage({ text: `Siswa ${name} telah berhasil diluluskan sebagai Angkatan 2026/2027.`, isError: false });
      fetchStudents();
    } else {
      setMessage({ text: 'Gagal memproses kelulusan siswa.', isError: true });
      setLoading(false);
    }
  };

  const handleDeleteStudent = async (id: string, name: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus siswa ${name} secara permanen?`)) return;

    const { error } = await supabase.from('student').delete().eq('id', id);
    if (!error) {
      setMessage({ text: `Siswa ${name} telah berhasil dihapus dari sistem.`, isError: false });
      fetchStudents();
    } else {
      setMessage({ text: 'Gagal menghapus data siswa.', isError: true });
    }
  };

  const handlePrintRombelPDF = () => {
    setPrintMode('ROMBEL');
    setSingleStudentPrint(null);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const handlePrintSingleStudentPDF = (siswa: StudentRecord) => {
    setPrintMode('SINGLE');
    setSingleStudentPrint(siswa);
    setTimeout(() => {
      window.print();
    }, 150);
  };

  const filteredStudents = students.filter(siswa => {
    const matchesSearch = siswa.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          siswa.nisn?.includes(searchQuery) || 
                          siswa.asal_smp?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = selectedClass === 'ALL' ? true : siswa.class === selectedClass;
    return matchesSearch && matchesClass;
  });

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
            size: auto;
            margin: 8mm;
          }
        }
      ` }} />

      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* HEADER BAR & BUTTON SINKRONISASI DATABASES */}
        <div className="border-b border-slate-200/60 pb-4 text-left flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div>
            <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
              <GraduationCap className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Kontrol Data Induk Siswa
            </h1>
            <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
              Menu Administrasi Staf: Pengelolaan biodata dapodik aktif tingkat X, XI, dan XII secara dinamis.
            </p>
          </div>

          <div className="flex items-center gap-2 w-full md:w-auto">
            {/* TOMBOL DUAL-LOOKUP SINKRONISASI ASAL SMP DARI SPMB */}
            <button
              type="button"
              onClick={handleSyncDataFromSPMB}
              disabled={syncing}
              className="h-9 px-3 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-blue-200"
              title="Tarik Asal SMP & Biodata Pendaftar SPMB berdasarkan NISN / Nama Siswa"
            >
              {syncing ? <Loader2 size={14} className="animate-spin" /> : <RefreshCw size={14} />}
              <span>Sync Asal SMP dari SPMB</span>
            </button>

            <button
              type="button"
              onClick={handlePrintRombelPDF}
              className="flex-1 md:flex-none h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-none shadow-3xs"
            >
              <Printer size={14} />
              <span>Cetak PDF ({selectedClass === 'ALL' ? 'Semua Rombel' : `Rombel ${selectedClass}`})</span>
            </button>
          </div>
        </div>

        {message.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal text-left border animate-in fade-in ${
            message.isError ? 'bg-rose-50 border-rose-100 text-rose-700' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
          }`}>
            {message.text}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          
          <div className="lg:col-span-4 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
            <h2 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-1.5 border-b border-slate-100 pb-2.5 m-0 font-normal">
              <UserPlus className="w-4 h-4 text-slate-400" /> Daftarkan Siswa Baru
            </h2>

            <form onSubmit={handleAddStudent} className="space-y-3.5 font-normal">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Nama Lengkap Siswa</label>
                <input type="text" placeholder="Contoh: Ahmad Dhani" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5">NISN Resmi</label>
                  <input type="text" placeholder="10 digit angka" value={formData.nisn} onChange={(e) => setFormData({ ...formData, nisn: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Rombel Kelas</label>
                  <select value={formData.class} onChange={(e) => setFormData({ ...formData, class: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 text-slate-700 rounded-lg px-2 text-xs font-normal cursor-pointer focus:outline-none outline-none">
                    <option value="X">Kelas X</option>
                    <option value="XI">Kelas XI</option>
                    <option value="XII">Kelas XII</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Asal Sekolah / SMP</label>
                <input type="text" placeholder="Contoh: SMPN 1 Cendekia" value={formData.asal_smp} onChange={(e) => setFormData({ ...formData, asal_smp: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>
              
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5">Tempat Lahir</label>
                  <input type="text" placeholder="Kota Lahir" value={formData.tempat_lahir} onChange={(e) => setFormData({ ...formData, tempat_lahir: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5">Tanggal Lahir</label>
                  <input type="date" value={formData.tanggal_lahir} onChange={(e) => setFormData({ ...formData, tanggal_lahir: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none cursor-pointer" />
                </div>
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5">Nama Orang Tua / Wali</label>
                <input type="text" placeholder="Nama Ayah / Ibu" value={formData.nama_orang_tua} onChange={(e) => setFormData({ ...formData, nama_orang_tua: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5">Nomor WhatsApp Aktif</label>
                <input type="tel" placeholder="08xxxxxxxxxx" value={formData.nomor_telepon} onChange={(e) => setFormData({ ...formData, nomor_telepon: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>
              
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5">Alamat Rumah Lengkap</label>
                <textarea placeholder="Jalan, RT/RW, Kecamatan" value={formData.alamat} onChange={(e) => setFormData({ ...formData, alamat: e.target.value })} rows={3} className="w-full bg-slate-50/50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 resize-none focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>

              <div className="flex items-center gap-2 bg-slate-50 border border-slate-200/60 p-3 rounded-xl">
                <input 
                  type="checkbox" 
                  id="form_is_beasiswa" 
                  checked={formData.is_beasiswa} 
                  onChange={(e) => setFormData({ ...formData, is_beasiswa: e.target.checked })} 
                  className="w-4 h-4 border-slate-300 rounded focus:ring-slate-950 cursor-pointer text-slate-950" 
                />
                <label htmlFor="form_is_beasiswa" className="text-[10px] text-slate-500 cursor-pointer flex items-center gap-1 m-0 font-normal uppercase tracking-wide">
                  <Award className="w-3.5 h-3.5 text-slate-400 shrink-0" /> Klaim Penerima Beasiswa
                </label>
              </div>

              <button type="submit" disabled={submitLoading} className="w-full bg-slate-950 hover:bg-slate-800 text-white rounded-lg h-9 text-xs uppercase transition-colors cursor-pointer border-none shadow-3xs font-normal">
                {submitLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Simpan ke Live Database'}
              </button>
            </form>
          </div>

          <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
            
            <div className="flex flex-wrap gap-2 text-left">
              {[
                { id: 'ALL', label: 'Semua Rombel' },
                { id: 'X', label: 'Rombel Kelas X' },
                { id: 'XI', label: 'Rombel Kelas XI' },
                { id: 'XII', label: 'Rombel Kelas XII' },
              ].map((kelas) => (
                <button key={kelas.id} type="button" onClick={() => setSelectedClass(kelas.id)} className={`px-3 h-8 rounded-lg text-xs transition-colors cursor-pointer border border-solid font-normal ${selectedClass === kelas.id ? 'bg-slate-950 border-slate-950 text-white shadow-3xs' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'}`}>
                  {kelas.label}
                </button>
              ))}
            </div>

            {selectedClass !== 'ALL' && (
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50 border border-slate-200/60 p-4 rounded-xl text-left animate-in fade-in">
                <div className="space-y-0.5">
                  <p className="text-xs text-slate-900 m-0 font-normal">Otomasi Kelulusan dan Kenaikan Kelas Massal</p>
                  <p className="text-[11px] text-slate-400 m-0 font-normal">
                    {selectedClass === 'XII' ? 'Tindakan ini akan memindahkan SELURUH siswa kelas XII menjadi Alumni.' : `Tindakan ini akan menaikkan tingkat seluruh kelas ${selectedClass}.`}
                  </p>
                </div>
                <button type="button" onClick={handleBulkPromote} disabled={loading} className="h-8 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-lg text-xs cursor-pointer transition-colors flex items-center gap-1.5 border-none shadow-3xs font-normal">
                  <ChevronsUp className="w-4 h-4 stroke-[1.5]" />
                  <span>{selectedClass === 'XII' ? 'Luluskan Semua Siswa' : `Naikkan Semua Kelas ${selectedClass}`}</span>
                </button>
              </div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1 text-left">
              <h2 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-1.5 m-0 font-normal">
                <FileText className="w-4 h-4 text-slate-400" /> Daftar Siswa ({filteredStudents.length})
              </h2>
              <div className="relative w-full sm:w-64 flex items-center">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
                <input type="text" placeholder="Cari Nama, NISN, atau Asal SMP..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full h-8 bg-slate-50/50 border border-slate-200 rounded-lg pl-8 pr-4 text-xs focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20"><Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto" /></div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs italic font-normal bg-white border border-slate-200/60 rounded-xl shadow-3xs">Tidak ditemukan data siswa aktif.</div>
            ) : (
              <div className="overflow-x-auto rounded-xl border border-slate-200/60 shadow-3xs">
                <table className="w-full text-left border-collapse text-xs font-normal min-w-[700px]">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 border-b border-slate-200/60 uppercase tracking-wide text-[10px] font-normal">
                      <th className="p-3.5 pl-4 font-normal">Nama / NISN</th>
                      <th className="p-3.5 font-normal">Rombel</th>
                      <th className="p-3.5 font-normal hidden sm:table-cell w-5/12">Biodata, Asal SMP & Wali</th>
                      <th className="p-3.5 text-center font-normal pr-4">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-left text-slate-700 font-normal">
                    {filteredStudents.map((siswa) => (
                      <tr key={siswa.id} className="hover:bg-slate-50/30 transition-colors font-normal">
                        <td className="p-3.5 pl-4 font-normal">
                          <div className="flex items-center gap-1.5 flex-wrap font-normal">
                            <p className="text-slate-900 flex items-center gap-1 m-0 font-normal text-xs uppercase"><User className="w-3 h-3 text-slate-300" /> {siswa.name}</p>
                            {siswa.is_beasiswa && (
                              <span className="bg-amber-50 text-amber-700 border border-amber-200/60 text-[8px] px-1.5 py-0.5 rounded uppercase tracking-wide flex items-center gap-0.5 font-normal">
                                <Award size={8} /> Beasiswa
                              </span>
                            )}
                          </div>
                          <p className="font-mono text-[10px] text-slate-400 m-0 mt-0.5 font-normal">NISN: {siswa.nisn || '-'}</p>
                        </td>
                        <td className="p-3.5 font-normal">
                          <span className="bg-slate-50 border border-slate-200 text-slate-700 px-2 py-0.5 rounded text-[10px] font-normal">Kelas {siswa.class}</span>
                        </td>
                        
                        <td className="p-3.5 hidden sm:table-cell text-slate-400 font-normal space-y-1 text-left">
                          <p className="m-0 text-slate-500 font-normal"><School className="w-3 h-3 text-slate-300 inline mr-1" /> Asal SMP: <span className="text-blue-900 font-bold">{siswa.asal_smp || '-'}</span></p>
                          <p className="m-0 text-slate-500 font-normal"><Calendar className="w-3 h-3 text-slate-300 inline mr-1" /> {siswa.tempat_lahir || '-'}, {siswa.tanggal_lahir || '-'}</p>
                          <p className="font-mono text-[11px] m-0 text-slate-500 font-normal"><Phone className="w-3 h-3 text-slate-300 inline mr-1" /> {siswa.nomor_telepon || '-'}</p>
                          <p className="m-0 text-slate-600 font-normal"><User className="w-3 h-3 text-slate-300 inline mr-1" /> Wali: <span className="text-slate-800 font-normal">{siswa.nama_orang_tua || '-'}</span></p>
                        </td>
                        
                        <td className="p-3.5 font-normal pr-4">
                          <div className="flex items-center justify-center gap-1 font-normal">
                            <button
                              type="button"
                              onClick={() => handlePrintSingleStudentPDF(siswa)}
                              className="p-1.5 text-blue-600 hover:bg-blue-50 rounded border-none bg-transparent cursor-pointer transition-colors font-normal outline-none"
                              title="Cetak PDF Biodata 1 Orang"
                            >
                              <FileDown className="w-3.5 h-3.5 stroke-[1.5]" />
                            </button>

                            <button 
                              type="button" 
                              onClick={() => handleOpenEditModal(siswa)}
                              className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded border-none bg-transparent cursor-pointer transition-colors font-normal outline-none"
                              title="Edit Profil Biodata"
                            >
                              <Pencil className="w-3.5 h-3.5 stroke-[1.5]" />
                            </button>

                            <button 
                              type="button" 
                              onClick={() => handleToggleBeasiswa(siswa.id, siswa.name, siswa.is_beasiswa)}
                              className={`p-1.5 rounded border-none bg-transparent cursor-pointer transition-colors font-normal outline-none ${siswa.is_beasiswa ? 'text-amber-600 hover:bg-amber-50' : 'text-slate-300 hover:text-slate-900 hover:bg-slate-100'}`}
                              title={siswa.is_beasiswa ? "Cabut Hak Beasiswa" : "Klaim Hak Beasiswa"}
                            >
                              <Award className="w-3.5 h-3.5 stroke-[1.5]" />
                            </button>

                            {(siswa.class === 'X' || siswa.class === 'XI') && (
                              <button type="button" onClick={() => handlePromoteStudent(siswa.id, siswa.name, siswa.class)} className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded border-none bg-transparent cursor-pointer font-normal outline-none" title="Naikkan Kelas"><ChevronsUp className="w-3.5 h-3.5 stroke-[1.5]" /></button>
                            )}
                            {siswa.class === 'XII' && (
                              <button type="button" onClick={() => handleGraduateStudent(siswa.id, siswa.name)} className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded border-none bg-transparent cursor-pointer font-normal outline-none" title="Luluskan Siswa"><GraduationCap className="w-3.5 h-3.5 stroke-[1.5]" /></button>
                            )}
                            <button type="button" onClick={() => handleDeleteStudent(siswa.id, siswa.name)} className="p-1.5 text-rose-600 hover:bg-rose-50 rounded border-none bg-transparent cursor-pointer font-normal outline-none" title="Hapus Permanen"><Trash2 className="w-3.5 h-3.5 stroke-[1.5]" /></button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

        </div>
      </div>

      {/* AREA PRINT AREA */}
      <div id="print-area">
        {printMode === 'ROMBEL' && (
          <div>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #000', paddingBottom: '8px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>YAYASAN PENDIDIKAN ISLAM DARUSALAM</h3>
              <h1 style={{ fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase', margin: '4px 0' }}>{settings?.nama_sekolah || 'SMA CENDEKIA NUSANTARA'}</h1>
              <p style={{ fontSize: '10px', color: '#475569', margin: 0 }}>{settings?.alamat || 'Jl. Cendekia Raya No. 88, Kota Bogor, Jawa Barat'} | NPSN {settings?.npsn || '20298765'}</p>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 'bold', marginBottom: '12px' }}>
              <span>REKAPITULASI SISWA: {selectedClass === 'ALL' ? 'SEMUA ROMBEL' : `ROMBEL KELAS ${selectedClass}`}</span>
              <span>TANGGAL: {new Date().toLocaleDateString('id-ID')}</span>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '10px' }}>
              <thead>
                <tr style={{ backgroundColor: '#f1f5f9' }}>
                  <th style={{ border: '1px solid #64748b', padding: '6px', width: '28px', textAlign: 'center' }}>NO</th>
                  <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left' }}>NAMA SISWA</th>
                  <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left' }}>NISN</th>
                  <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'center' }}>ROMBEL</th>
                  <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left' }}>ASAL SMP</th>
                  <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left' }}>TTL</th>
                  <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left' }}>WALI</th>
                  <th style={{ border: '1px solid #64748b', padding: '6px', textAlign: 'left' }}>NO. WA</th>
                </tr>
              </thead>
              <tbody>
                {filteredStudents.map((s, idx) => (
                  <tr key={s.id}>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px', textAlign: 'center' }}>{idx + 1}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px', fontWeight: 'bold', textTransform: 'uppercase' }}>{s.name}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{s.nisn || '-'}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px', textAlign: 'center' }}>Kelas {s.class}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{s.asal_smp || '-'}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{s.tempat_lahir || '-'}{s.tanggal_lahir ? `, ${s.tanggal_lahir}` : ''}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{s.nama_orang_tua || '-'}</td>
                    <td style={{ border: '1px solid #cbd5e1', padding: '5px' }}>{s.nomor_telepon || '-'}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ marginTop: '30px', display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <div>
                <p style={{ margin: 0 }}>Total Terdata: <strong>{filteredStudents.length} Siswa</strong></p>
              </div>
              <div style={{ textAlign: 'center', width: '200px' }}>
                <p style={{ margin: 0 }}>Bogor, {new Date().toLocaleDateString('id-ID')}</p>
                <p style={{ margin: '0 0 50px 0' }}>Staf Administrasi Sekolah</p>
                <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline' }}>( {settings?.nama_kepsek || 'Drs. H. Ahmad Fauzan, M.Pd.'} )</p>
              </div>
            </div>
          </div>
        )}

        {printMode === 'SINGLE' && singleStudentPrint && (
          <div style={{ padding: '10px' }}>
            <div style={{ textAlign: 'center', borderBottom: '2px solid #000', paddingBottom: '8px', marginBottom: '16px' }}>
              <h3 style={{ fontSize: '12px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>YAYASAN PENDIDIKAN ISLAM DARUSALAM</h3>
              <h1 style={{ fontSize: '18px', fontWeight: 'bold', textTransform: 'uppercase', margin: '4px 0' }}>{settings?.nama_sekolah || 'SMA CENDEKIA NUSANTARA'}</h1>
              <p style={{ fontSize: '10px', color: '#475569', margin: 0 }}>{settings?.alamat || 'Jl. Cendekia Raya No. 88, Kota Bogor, Jawa Barat'} | NPSN {settings?.npsn || '20298765'}</p>
            </div>

            <div style={{ textAlign: 'center', marginBottom: '20px' }}>
              <h2 style={{ fontSize: '14px', fontWeight: 'bold', textTransform: 'uppercase', textDecoration: 'underline', margin: 0 }}>LEMBAR BIODATA DAPODIK SISWA</h2>
              <p style={{ fontSize: '11px', color: '#64748b', margin: '4px 0 0 0' }}>NISN: {singleStudentPrint.nisn || '-'}</p>
            </div>

            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '11px', lineHeight: '1.6' }}>
              <tbody>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold', width: '35%' }}>Nama Lengkap Siswa</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold', textTransform: 'uppercase' }}>: {singleStudentPrint.name}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold' }}>Rombel Kelas</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1' }}>: Kelas {singleStudentPrint.class}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold' }}>Asal Sekolah / SMP</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1' }}>: {singleStudentPrint.asal_smp || '-'}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold' }}>Tempat & Tanggal Lahir</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1' }}>: {singleStudentPrint.tempat_lahir || '-'}{singleStudentPrint.tanggal_lahir ? `, ${singleStudentPrint.tanggal_lahir}` : ''}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold' }}>Nama Orang Tua / Wali</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1' }}>: {singleStudentPrint.nama_orang_tua || '-'}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold' }}>Nomor Telepon / WhatsApp</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1' }}>: {singleStudentPrint.nomor_telepon || '-'}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold' }}>Alamat Tempat Tinggal</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1' }}>: {singleStudentPrint.alamat || 'Alamat Belum Dilengkapi'}</td>
                </tr>
                <tr>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1', fontWeight: 'bold' }}>Status Beasiswa</td>
                  <td style={{ padding: '8px', borderBottom: '1px solid #cbd5e1' }}>: {singleStudentPrint.is_beasiswa ? 'Penerima Beasiswa Aktif' : 'Reguler'}</td>
                </tr>
              </tbody>
            </table>

            <div style={{ marginTop: '50px', display: 'flex', justifyContent: 'space-between', fontSize: '11px' }}>
              <div style={{ textAlign: 'center', width: '200px' }}>
                <p style={{ margin: '0 0 55px 0' }}>Siswa Bersangkutan,</p>
                <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline', textTransform: 'uppercase' }}>( {singleStudentPrint.name} )</p>
              </div>
              <div style={{ textAlign: 'center', width: '200px', marginLeft: 'auto' }}>
                <p style={{ margin: 0 }}>Bogor, {new Date().toLocaleDateString('id-ID')}</p>
                <p style={{ margin: '0 0 40px 0' }}>Staf TU / Administrasi,</p>
                <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline' }}>( {settings?.nama_kepsek || 'Drs. H. Ahmad Fauzan, M.Pd.'} )</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* MODAL EDIT PROFIL */}
      {isEditModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 text-left animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200/60 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-98 duration-150">
            
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="space-y-0.5">
                <h3 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">Edit Biodata Dapodik</h3>
                <p className="text-[10px] text-slate-400 font-normal m-0 truncate max-w-[320px]">Siswa: {editingStudent?.name}</p>
              </div>
              <button type="button" onClick={() => { setIsEditModalOpen(false); setEditingStudent(null); }} className="w-6 h-6 bg-transparent hover:bg-slate-100 text-slate-400 hover:text-slate-950 border-none cursor-pointer rounded-full flex items-center justify-center transition-colors outline-none">
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleUpdateStudent} className="p-5 space-y-3.5 font-normal">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal">Nama Lengkap Siswa</label>
                <input type="text" value={editFormData.name} onChange={(e) => setEditFormData({ ...editFormData, name: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal">NISN Resmi</label>
                  <input type="text" value={editFormData.nisn} onChange={(e) => setEditFormData({ ...editFormData, nisn: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" required />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5 font-normal">Rombel Kelas</label>
                  <select value={editFormData.class} onChange={(e) => setEditFormData({ ...editFormData, class: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 text-slate-700 rounded-lg px-2 text-xs font-normal cursor-pointer focus:outline-none outline-none">
                    <option value="X">Kelas X</option>
                    <option value="XI">Kelas XI</option>
                    <option value="XII">Kelas XII</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Asal Sekolah / SMP</label>
                <input type="text" value={editFormData.asal_smp} onChange={(e) => setEditFormData({ ...editFormData, asal_smp: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Tempat Lahir</label>
                  <input type="text" value={editFormData.tempat_lahir} onChange={(e) => setEditFormData({ ...editFormData, tempat_lahir: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Tanggal Lahir</label>
                  <input type="date" value={editFormData.tanggal_lahir} onChange={(e) => setEditFormData({ ...editFormData, tanggal_lahir: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none cursor-pointer" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Nama Orang Tua / Wali</label>
                <input type="text" value={editFormData.nama_orang_tua} onChange={(e) => setEditFormData({ ...editFormData, nama_orang_tua: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Nomor WhatsApp Aktif</label>
                <input type="tel" value={editFormData.nomor_telepon} onChange={(e) => setEditFormData({ ...editFormData, nomor_telepon: e.target.value })} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Alamat Rumah Lengkap</label>
                <textarea value={editFormData.alamat} onChange={(e) => setEditFormData({ ...editFormData, alamat: e.target.value })} rows={3} className="w-full bg-slate-50/50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 resize-none focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>

              <div className="flex gap-3 border-t border-slate-100 pt-4 mt-2">
                <button type="button" onClick={() => { setIsEditModalOpen(false); setEditingStudent(null); }} className="flex-1 h-9 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-lg border-none cursor-pointer transition-colors font-normal">
                  Batal
                </button>
                <button type="submit" disabled={submitLoading} className="flex-1 h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs uppercase rounded-lg border-none cursor-pointer transition-colors shadow-3xs flex items-center justify-center gap-1 font-normal">
                  {submitLoading ? <Loader2 className="w-4 h-4 animate-spin mx-auto" /> : 'Perbarui Data'}
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}