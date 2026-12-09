'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useSchoolSettings } from '@/hooks/use-school-settings';
import { 
  Loader2, Search, Users, Phone, School, 
  Mail, CheckCircle2, AlertCircle, Clock, UserPlus, Check, RotateCcw, X
} from 'lucide-react';

interface ApplicantRecord {
  id: number;
  full_name?: string;
  name?: string;
  nisn?: string;
  prev_school?: string;
  school?: string;
  asal_sekolah?: string;
  phone?: string;
  telepon?: string;
  whatsapp?: string;
  email?: string;
  status?: string;
  tempat_lahir?: string;
  tanggal_lahir?: string;
  birth_date?: string;
  wali_ortu?: string;
  parent_name?: string;
  nama_wali?: string;
  alamat?: string;
  address?: string;
}

export default function StaffPendaftarSPMBPage() {
  const { settings } = useSchoolSettings();
  const [pendaftar, setPendaftar] = useState<ApplicantRecord[]>([]);
  const [filtered, setFiltered] = useState<ApplicantRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [processingId, setProcessingId] = useState<number | null>(null);
  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  // State Modal Input
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSiswa, setSelectedSiswa] = useState<ApplicantRecord | null>(null);
  
  // State Dokumen Formulir Tambahan Registrasi Siswa
  const [formAsalSmp, setFormAsalSmp] = useState('');
  const [formTempatLahir, setFormTempatLahir] = useState('');
  const [formTanggalLahir, setFormTanggalLahir] = useState('');
  const [formNoTelp, setFormNoTelp] = useState('');
  const [formWaliOrtu, setFormWaliOrtu] = useState('');
  const [formAlamat, setFormAlamat] = useState('');

  async function loadPendaftar() {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('spmb_applicants')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) {
        setPendaftar(data);
        setFiltered(data);
      }
    } catch (error: any) {
      console.error("Gagal menarik data pendaftar:", error.message);
      setAlertMsg({ type: 'error', text: `Gagal menarik data dari server: ${error.message}` });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadPendaftar();
  }, []);

  useEffect(() => {
    const hasil = pendaftar.filter(p => {
      const nameMatch = (p.full_name || p.name || '').toLowerCase().includes(search.toLowerCase());
      const nisnMatch = (p.nisn || '').includes(search);
      const schoolMatch = (p.prev_school || p.school || p.asal_sekolah || '').toLowerCase().includes(search.toLowerCase());
      return nameMatch || nisnMatch || schoolMatch;
    });
    setFiltered(hasil);
  }, [search, pendaftar]);

  const bukaModalMigrasi = (calonSiswa: ApplicantRecord) => {
    setSelectedSiswa(calonSiswa);
    setFormAsalSmp(calonSiswa.prev_school || calonSiswa.school || calonSiswa.asal_sekolah || '');
    setFormTempatLahir(calonSiswa.tempat_lahir || '');
    setFormTanggalLahir(calonSiswa.tanggal_lahir || calonSiswa.birth_date || '');
    setFormNoTelp(calonSiswa.phone || calonSiswa.telepon || calonSiswa.whatsapp || '');
    setFormWaliOrtu(calonSiswa.wali_ortu || calonSiswa.parent_name || calonSiswa.nama_wali || '');
    setFormAlamat(calonSiswa.alamat || calonSiswa.address || '');
    setIsModalOpen(true);
  };

  const handleMigrasiKeKelasX = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSiswa) return;
    
    const namaSiswa = selectedSiswa.full_name || selectedSiswa.name;
    if (!namaSiswa || !selectedSiswa.nisn) {
      setAlertMsg({ type: 'error', text: 'Data nama atau NISN pendaftar kurang lengkap untuk melakukan registrasi' });
      return;
    }

    setProcessingId(selectedSiswa.id);
    setAlertMsg({ type: '', text: '' });
    setIsModalOpen(false);

    try {
      const { data: cekStudentExist, error: errorCek } = await supabase
        .from('student')
        .select('id')
        .eq('nisn', selectedSiswa.nisn.trim())
        .maybeSingle();

      if (errorCek) throw errorCek;

      if (cekStudentExist) {
        const { error: updateError } = await supabase
          .from('spmb_applicants')
          .update({ status: 'Siswa Aktif' })
          .eq('id', selectedSiswa.id);

        if (updateError) throw updateError;

        setAlertMsg({ 
          type: 'success', 
          text: `Sinkronisasi Sukses: Data ${namaSiswa} terdeteksi sudah aman di database siswa utama. Status registrasi diselaraskan.` 
        });
        await loadPendaftar();
        return;
      }

      // FIX COLUMNS MATCHING DATA INDUK SISWA TABLE
      const { error: insertError } = await supabase
        .from('student')
        .insert([
          {
            name: namaSiswa.trim(),
            nisn: selectedSiswa.nisn.trim(),
            class: 'X',
            asal_smp: formAsalSmp.trim() || null,
            tempat_lahir: formTempatLahir.trim() || null,
            tanggal_lahir: formTanggalLahir || null,
            nomor_telepon: formNoTelp.trim() || null,
            nama_orang_tua: formWaliOrtu.trim() || null,
            alamat: formAlamat.trim() || null,
            password: selectedSiswa.nisn.trim()
          }
        ]);

      if (insertError) throw insertError;

      const { error: updateStatusError } = await supabase
        .from('spmb_applicants')
        .update({ status: 'Siswa Aktif' })
        .eq('id', selectedSiswa.id);

      if (updateStatusError) throw updateStatusError;

      setAlertMsg({ 
        type: 'success', 
        text: `Registrasi Berhasil: ${namaSiswa} telah dipindahkan dengan data lengkap (Asal SMP: ${formAsalSmp || '-'}) menjadi siswa aktif Kelas X.` 
      });

      await loadPendaftar();
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: `Gagal memproses pendaftaran otomatis: ${err.message}` });
    } finally {
      setProcessingId(null);
      setSelectedSiswa(null);
    }
  };

  const handleResetStatusPendaftar = async (applicantId: number) => {
    setProcessingId(applicantId);
    setAlertMsg({ type: '', text: '' });

    try {
      const { error } = await supabase
        .from('spmb_applicants')
        .update({ status: 'Approved' })
        .eq('id', applicantId);

      if (error) throw error;

      setAlertMsg({ 
        type: 'success', 
        text: 'Status pendaftar berhasil dikembalikan ke status seleksi untuk proses migrasi ulang.' 
      });

      await loadPendaftar();
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: `Gagal mengembalikan status pendaftar: ${err.message}` });
    } finally {
      setProcessingId(null);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status?.toLowerCase()) {
      case 'siswa aktif':
        return 'bg-blue-50 text-blue-700 border-blue-100/60';
      case 'approved':
      case 'diterima':
        return 'bg-emerald-50 text-emerald-700 border-emerald-100/60';
      case 'pending':
      case 'menunggu':
        return 'bg-amber-50 text-amber-700 border-amber-100/60';
      default:
        return 'bg-slate-50 text-slate-500 border-slate-200/60';
    }
  };

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50/60 font-normal">
      <div className="flex flex-col items-center gap-2">
        <Loader2 className="animate-spin text-slate-700 w-5 h-5" />
        <p className="text-xs text-slate-400 uppercase tracking-wide m-0">Memuat berkas data pendaftar...</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none relative font-normal">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-7xl mx-auto space-y-5">
        
        <div className="bg-white rounded-2xl p-5 border border-slate-200/60 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 text-left shadow-3xs">
          <div className="flex items-center gap-3.5">
            <div className="p-2.5 bg-slate-950 text-white rounded-xl shadow-3xs">
              <Users size={18} />
            </div>
            <div className="space-y-0.5">
              <h1 className="text-lg text-slate-900 tracking-tight m-0 font-normal">Data Pendaftar Baru Resmi (SPMB)</h1>
              <p className="text-slate-400 text-xs font-normal m-0">{settings?.nama_sekolah || 'SMA CENDEKIA NUSANTARA'} • Seleksi Berkas Calon Siswa Baru</p>
            </div>
          </div>
          <div className="bg-slate-950 text-white px-4 h-8 flex items-center rounded-lg text-xs font-mono shadow-3xs border-none">
            Total Berkas: {pendaftar.length} Pendaftar
          </div>
        </div>

        {alertMsg.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border text-left transition-all duration-150 shadow-3xs animate-in fade-in ${
            alertMsg.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'
          }`}>
            {alertMsg.type === 'success' ? <CheckCircle2 size={14} className="shrink-0 text-emerald-600 mt-0.5" /> : <AlertCircle size={14} className="shrink-0 text-rose-500 mt-0.5" />}
            <span className="leading-relaxed">{alertMsg.text}</span>
          </div>
        )}

        <div className="bg-white p-2 rounded-xl border border-slate-200/60 shadow-3xs max-w-md flex items-center relative text-left">
          <Search className="absolute left-4 text-slate-400 pointer-events-none" size={14} />
          <input
            type="text"
            placeholder="Cari berdasarkan nama, nomor NISN, atau sekolah asal..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full h-9 pl-9 pr-4 bg-slate-50/50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-slate-950 focus:bg-white transition-all text-slate-700 font-normal outline-none"
          />
        </div>

        <div className="bg-white border border-slate-200/60 rounded-2xl shadow-3xs overflow-hidden text-left">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[900px] font-normal">
              <thead>
                <tr className="bg-slate-50 text-[10px] tracking-wide text-slate-400 uppercase border-b border-slate-200/60 font-normal">
                  <th className="p-3.5 pl-6 font-normal w-3/12">Identitas Utama Siswa</th>
                  <th className="p-3.5 font-normal w-3/12">Asal Sekolah Instansi</th>
                  <th className="p-3.5 font-normal w-2/12">Kontak Hubung</th>
                  <th className="p-3.5 text-center font-normal w-2/12">Status Dokumen</th>
                  <th className="p-3.5 text-center font-normal w-2/12">Registrasi Kelayakan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700 font-normal">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-16 text-center text-slate-400 font-normal italic bg-white">
                      Tidak ditemukan parameter kecocokan pendaftar pada katakunci ini.
                    </td>
                  </tr>
                ) : (
                  filtered.map((p) => {
                    const statusLower = p.status?.toLowerCase();
                    const isSiswaAktif = statusLower === 'siswa aktif';
                    const isDiterima = statusLower === 'approved' || statusLower === 'diterima';

                    return (
                      <tr key={p.id} className="hover:bg-slate-50/30 transition-colors font-normal">
                        <td className="p-3.5 pl-6 space-y-0.5 text-left">
                          <p className="text-slate-900 truncate m-0 font-normal text-xs uppercase">
                            {p.full_name || p.name || 'Nama Tidak Lengkap'}
                          </p>
                          <p className="text-[10px] text-slate-400 font-mono m-0 font-normal">
                            NISN: {p.nisn || '-'}
                          </p>
                        </td>
                        <td className="p-3.5 text-left font-normal">
                          <div className="flex items-center gap-1.5 text-slate-600 font-normal">
                            <School size={13} className="text-slate-300 shrink-0" />
                            <span className="truncate">{p.prev_school || p.school || p.asal_sekolah || '-'}</span>
                          </div>
                        </td>
                        <td className="p-3.5 space-y-0.5 text-left font-normal">
                          <div className="flex items-center gap-1.5 text-slate-600 font-mono text-[11px] font-normal">
                            <Phone size={12} className="text-slate-300 shrink-0" />
                            <span>{p.phone || p.whatsapp || '-'}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-400 font-normal">
                            <Mail size={11} className="shrink-0 text-slate-300" />
                            <span className="truncate max-w-[150px]">{p.email || '-'}</span>
                          </div>
                        </td>
                        <td className="p-3.5 text-center font-normal">
                          <div className="flex justify-center font-normal">
                            <span className={`inline-flex items-center gap-1 px-2.5 h-6 rounded border border-solid text-[9px] tracking-wide uppercase font-normal ${getStatusBadge(p.status || '')}`}>
                              {isDiterima || isSiswaAktif ? <CheckCircle2 size={10} /> : <Clock size={10} />}
                              <span>{isSiswaAktif ? 'Siswa Aktif X' : p.status || 'Pending'}</span>
                            </span>
                          </div>
                        </td>
                        <td className="p-3.5 font-normal">
                          <div className="flex flex-col items-center justify-center gap-1 font-normal">
                            {isSiswaAktif ? (
                              <>
                                <span className="text-slate-400 text-[11px] inline-flex items-center gap-1 justify-center font-normal">
                                  <Check size={12} className="text-slate-500 rounded p-0.5 bg-slate-100 border border-slate-200" /> Terplot Kelas X
                                </span>
                                <button
                                  type="button"
                                  disabled={processingId === p.id}
                                  onClick={() => handleResetStatusPendaftar(p.id)}
                                  className="text-[10px] text-rose-600 hover:text-rose-700 bg-transparent border-none cursor-pointer flex items-center gap-0.5 transition-colors font-normal outline-none"
                                >
                                  <RotateCcw size={10} /> Reset Status
                                </button>
                              </>
                            ) : isDiterima ? (
                              <button
                                type="button"
                                disabled={processingId === p.id}
                                onClick={() => bukaModalMigrasi(p)}
                                className="h-7 px-3 bg-slate-950 hover:bg-slate-800 text-white text-[10px] uppercase rounded-lg border-none cursor-pointer transition-colors shadow-3xs inline-flex items-center gap-1 font-normal"
                              >
                                <UserPlus size={11} />
                                <span>Jadikan Kelas X</span>
                              </button>
                            ) : (
                              <span className="text-slate-400 text-[10px] italic font-normal">
                                Tahap Seleksi Berkas
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* MODAL EDIT & CONFIRM DATA PENDAFTAR SEBELUM MIGRASI */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center p-4 text-left animate-in fade-in duration-150">
          <div className="bg-white w-full max-w-md rounded-2xl border border-slate-200/60 shadow-2xl flex flex-col overflow-hidden animate-in zoom-in-98 duration-150">
            
            <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50">
              <div className="space-y-0.5">
                <h3 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal">Konfirmasi Profil Siswa Kelas X</h3>
                <p className="text-[10px] text-slate-400 font-normal m-0 truncate max-w-[320px]">Calon Siswa: {selectedSiswa?.full_name || selectedSiswa?.name}</p>
              </div>
              <button type="button" onClick={() => { setIsModalOpen(false); setSelectedSiswa(null); }} className="w-6 h-6 bg-transparent hover:bg-slate-100 text-slate-400 hover:text-slate-950 border-none cursor-pointer rounded-full flex items-center justify-center transition-colors outline-none">
                <X size={14} />
              </button>
            </div>

            <form onSubmit={handleMigrasiKeKelasX} className="p-5 space-y-3.5 font-normal">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Asal Sekolah / SMP</label>
                <input type="text" placeholder="Contoh: SMPN 1 Cendekia" value={formAsalSmp} onChange={(e) => setFormAsalSmp(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" required />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Tempat Lahir</label>
                  <input type="text" placeholder="Kota Lahir" value={formTempatLahir} onChange={(e) => setFormTempatLahir(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Tanggal Lahir</label>
                  <input type="date" value={formTanggalLahir} onChange={(e) => setFormTanggalLahir(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Nomor WhatsApp / HP</label>
                <input type="text" placeholder="Contoh: 08123456789" value={formNoTelp} onChange={(e) => setFormNoTelp(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Nama Orang Tua / Wali Murid</label>
                <input type="text" placeholder="Nama Wali/Ayah/Ibu" value={formWaliOrtu} onChange={(e) => setFormWaliOrtu(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all outline-none font-normal" />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5 font-normal">Alamat Rumah Lengkap</label>
                <textarea rows={3} placeholder="Alamat domisili lengkap" value={formAlamat} onChange={(e) => setFormAlamat(e.target.value)} className="w-full bg-slate-50/50 border border-slate-200 rounded-lg p-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all resize-none outline-none font-normal" />
              </div>

              <div className="flex gap-3 border-t border-slate-100 pt-4 mt-2">
                <button type="button" onClick={() => { setIsModalOpen(false); setSelectedSiswa(null); }} className="flex-1 h-9 bg-slate-100 hover:bg-slate-200 text-slate-600 text-xs rounded-lg border-none cursor-pointer transition-colors font-normal">
                  Batal
                </button>
                <button type="submit" className="flex-1 h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs uppercase rounded-lg border-none cursor-pointer transition-colors shadow-3xs flex items-center justify-center gap-1 font-normal">
                  <UserPlus size={13} />
                  <span>Simpan Murid</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
}