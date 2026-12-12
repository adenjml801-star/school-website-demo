'use client';
import Link from 'next/link';
import { useSchoolSettings } from '@/lib/use-school-settings';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Award, Search, Loader2, ArrowLeft, 
  UserCheck, RefreshCw, Layers, Save, CheckCircle2, AlertCircle, FileText 
} from 'lucide-react';

interface TeacherSKItem {
  id: string;
  name: string;
  nip: string;
  nuptk: string;
  tmt: string;
  jabatan: string;
  mapel: string;
  rombel_hours: { [key: string]: number };
  jam_tatap_muka: number;
  tugas_tambahan: string;
  ekuivalensi_jam: number;
  total_beban_kerja: number;
  keterangan: string;
}

const CLASS_LIST = ['X', 'XI', 'XII'];

export default function SKMengajarPage() {
  const schoolCfg = useSchoolSettings();
  const [loading, setLoading] = useState(true);
  const [teachersSK, setTeachersSK] = useState<TeacherSKItem[]>([]);
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Auto-Increment Nomor SK Persuratan
  const [skNumberSeq, setSkNumberSeq] = useState<number>(105);

  const [skConfig, setSkConfig] = useState({
    prefix_sk: 'SK/SMA-HNR',
    tahun_ajaran: '2026/2027',
    semester: '1 (Ganjil)',
    tanggal_penetapan: '15 Juli 2026',
    nama_kepsek: schoolCfg.nama_kepsek,
    no_kalender_pendidikan: '[NOMOR KEPUTUSAN KALENDER PENDIDIKAN 2026/2027]',
    tgl_kalender_pendidikan: '[TANGGAL KEPUTUSAN]'
  });

  const formattedNomorSK = `${skNumberSeq}/${skConfig.prefix_sk}/${skConfig.tahun_ajaran.split('/')[0]}`;

  // HITUNG EKUIVALENSI TUGAS TAMBAHAN BERDASARKAN PERMENDIKDASMEN NO. 11 TAHUN 2025
  const calculateEquivalence = (jabatan: string, homeroom: string): { tugas: string; ekuivalensi: number } => {
    let tugasList: string[] = [];
    let totalEkuivalensi = 0;

    const lowerJabatan = (jabatan || '').toLowerCase();
    const lowerHomeroom = (homeroom || '').toLowerCase();

    if (lowerJabatan.includes('wakil kepala') || lowerJabatan.includes('wakasek')) {
      tugasList.push('Wakil Kepala Sekolah');
      totalEkuivalensi += 12;
    }
    if (lowerJabatan.includes('kepala perpustakaan')) {
      tugasList.push('Kepala Perpustakaan');
      totalEkuivalensi += 12;
    }
    if (lowerJabatan.includes('kepala laboratorium')) {
      tugasList.push('Kepala Laboratorium');
      totalEkuivalensi += 12;
    }
    if (lowerHomeroom && lowerHomeroom !== 'bukan wali kelas' && lowerHomeroom !== '-') {
      tugasList.push(`Wali Kelas ${homeroom}`);
      totalEkuivalensi += 2;
    }
    if (lowerJabatan.includes('pembina osis')) {
      tugasList.push('Pembina OSIS');
      totalEkuivalensi += 2;
    }
    if (lowerJabatan.includes('pembina ekstracurricular') || lowerJabatan.includes('pembina ekskul')) {
      tugasList.push('Pembina Ekstrakulikuler');
      totalEkuivalensi += 2;
    }
    if (lowerJabatan.includes('koordinator pkb') || lowerJabatan.includes('penjaminan mutu')) {
      tugasList.push('Koordinator PKB/Penjaminan Mutu');
      totalEkuivalensi += 2;
    }

    if (tugasList.length === 0) {
      if (lowerJabatan.includes('tata usaha') || lowerJabatan.includes('bendahara')) {
        return { tugas: 'Tenaga Kependidikan / Administrasi', ekuivalensi: 0 };
      }
      return { tugas: '-', ekuivalensi: 0 };
    }

    return { tugas: tugasList.join(', '), ekuivalensi: totalEkuivalensi };
  };

  // KONSUMSI DATA DIRECT DARI SUPABASE VIEW 'v_sk_guru_mengajar' ATAU TABLE 'users'
  const fetchSKData = async () => {
    setLoading(true);
    setFetchError(null);
    try {
      let rows: any[] = [];
      const { data, error } = await supabase.from('v_sk_guru_mengajar').select('*');
      if (!error && Array.isArray(data) && data.length > 0) {
        rows = data;
      } else {
        const res = await fetch('/api/staff/teachers');
        const json = await res.json();
        rows = Array.isArray(json.teachers) ? json.teachers : [];
      }

      const formattedData: TeacherSKItem[] = rows.map((item: any, idx: number) => {
        const jpX = Number(item.jp_kelas_x) || 8;
        const jpXI = Number(item.jp_kelas_xi) || 8;
        const jpXII = Number(item.jp_kelas_xii) || 8;
        const totalJPMorgan = Number(item.total_jjm) || (jpX + jpXI + jpXII);

        const { tugas, ekuivalensi } = calculateEquivalence(
          item.jabatan_resmi || item.position || item.jabatan || '',
          item.wali_kelas || item.homeroom_class || ''
        );

        const totalBebanKerja = totalJPMorgan + ekuivalensi;
        const posLower = String(item.position || item.jabatan || '').toLowerCase();
        let ket = 'Memenuhi Beban Kerja';
        if (posLower.includes('tata usaha') || posLower.includes('bendahara')) {
          ket = 'Tenaga Kependidikan';
        } else if (totalBebanKerja < 24) {
          ket = 'Perlu Penyesuaian Beban Kerja';
        }

        const subjects = Array.isArray(item.teaching_subjects) && item.teaching_subjects.length > 0
          ? item.teaching_subjects.join(', ')
          : item.mapel || 'Mata Pelajaran Wajib';

        return {
          id: String(item.id || idx + 1).trim(),
          name: item.name || 'Nama Guru',
          nip: item.nip && item.nip !== '-' ? item.nip : '-',
          nuptk: item.nuptk && item.nuptk !== '-' ? item.nuptk : '-',
          tmt: item.tmt || '15/07/2020',
          jabatan: item.jabatan_resmi || item.position || item.jabatan || 'Guru Mata Pelajaran',
          mapel: subjects,
          rombel_hours: { X: jpX, XI: jpXI, XII: jpXII },
          jam_tatap_muka: totalJPMorgan,
          tugas_tambahan: tugas,
          ekuivalensi_jam: ekuivalensi,
          total_beban_kerja: totalBebanKerja,
          keterangan: ket,
        };
      });

      setTeachersSK(formattedData);
    } catch (err: any) {
      setFetchError(err?.message || 'Gagal memuat data SK.');
      setTeachersSK([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSKData();
  }, []);

  const displayTeachers = selectedTeacherId === 'all' 
    ? teachersSK.filter(t => t.name.toLowerCase().includes(searchQuery.toLowerCase()))
    : teachersSK.filter(t => String(t.id).trim() === String(selectedTeacherId).trim());

  const selectedSingleTeacher = teachersSK.find(t => String(t.id).trim() === String(selectedTeacherId).trim());

  const handleSaveAndPrint = () => {
    setSavedSuccess(true);
    setTimeout(() => {
      window.print();
      setSkNumberSeq(prev => prev + 1);
      setSavedSuccess(false);
    }, 400);
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased select-none font-normal text-left">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }

        @media print {
          body * { visibility: hidden !important; }
          #print-area, #print-area * { visibility: visible !important; }
          #print-area {
            position: absolute !important; left: 0 !important; top: 0 !important;
            width: 100% !important; padding: 0 !important; margin: 0 !important;
            background: #ffffff !important; color: #000000 !important;
          }
          @page { size: A4 portrait; margin: 10mm 12mm; }
        }
      ` }} />

      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* HEADER MODUL */}
        <div className="border-b border-slate-200/60 pb-4 text-left flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/staff/berkas-semester"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors no-underline border border-slate-200/70 bg-white"
              title="Kembali ke Berkas Semester"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
              <Award className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Penerbitan SK Pembagian Tugas Mengajar & Tugas Tambahan Guru
            </h1>
            <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
              Terintegrasi dengan Permendikdasmen No. 11 Tahun 2025 & Data Real-Time Supabase {schoolCfg.nama_sekolah}.
            </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={fetchSKData}
              className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-normal flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
            >
              <RefreshCw size={14} /> Sync Ulang Data
            </button>

            <button
              type="button"
              onClick={handleSaveAndPrint}
              className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-normal flex items-center justify-center gap-1.5 transition-colors cursor-pointer border-none shadow-3xs"
            >
              {savedSuccess ? <CheckCircle2 size={14} className="text-emerald-400" /> : <Save size={14} />}
              <span>Simpan & Cetak SK Resmi (PDF)</span>
            </button>
          </div>
        </div>

        {fetchError && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-center gap-2">
            <AlertCircle size={15} />
            <span>Notifikasi Koneksi Database: {fetchError}</span>
          </div>
        )}

        {/* CONTROLS UTAMA */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/60 shadow-3xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase block font-normal">PILIH GURU (KOLEKTIF / INDIVIDUAL)</label>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 h-8.5">
              <UserCheck size={14} className="text-slate-400 shrink-0" />
              <select 
                value={selectedTeacherId} 
                onChange={(e) => setSelectedTeacherId(e.target.value)}
                className="w-full bg-transparent text-xs text-slate-800 font-medium outline-none cursor-pointer truncate"
              >
                <option value="all">-- Semua Guru (Lampiran Kolektif SK) --</option>
                {teachersSK.map(t => (
                  <option key={t.id} value={t.id}>
                    {t.name} ({t.mapel} - {t.total_beban_kerja} JP)
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase block font-normal">NOMOR SK RESMI</label>
            <input 
              type="text" 
              value={formattedNomorSK} 
              readOnly
              className="w-full h-8.5 bg-slate-100 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 font-mono font-medium focus:outline-none cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase block font-normal">TAHUN PELAJARAN</label>
            <input 
              type="text" 
              value={skConfig.tahun_ajaran} 
              readOnly
              className="w-full h-8.5 bg-slate-100 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 font-medium focus:outline-none cursor-not-allowed"
            />
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase block font-normal">TANGGAL PENETAPAN SK</label>
            <input 
              type="text" 
              value={skConfig.tanggal_penetapan} 
              onChange={(e) => setSkConfig({ ...skConfig, tanggal_penetapan: e.target.value })}
              className="w-full h-8.5 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 font-normal focus:outline-none focus:border-slate-950"
            />
          </div>
        </div>

        {/* TABEL PREVIEW DATA REAL DATABASE */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
            <h2 className="text-xs text-slate-900 uppercase tracking-wide flex items-center gap-1.5 m-0 font-normal">
              <Layers className="w-4 h-4 text-slate-400" /> Matriks Beban Kerja Guru & Ekuivalensi Permendikdasmen No. 11/2025 ({displayTeachers.length} Pendidik)
            </h2>

            {selectedTeacherId === 'all' && (
              <div className="relative w-full sm:w-64">
                <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
                <input 
                  type="text" 
                  placeholder="Cari nama guru..." 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full h-8.5 bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-3 text-xs font-normal focus:outline-none focus:border-slate-950"
                />
              </div>
            )}
          </div>

          {loading ? (
            <div className="py-16 text-center"><Loader2 className="w-5 h-5 animate-spin mx-auto text-slate-400" /></div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200/60">
              <table className="w-full text-left border-collapse text-xs font-normal">
                <thead>
                  <tr className="bg-slate-50 text-slate-500 border-b border-slate-200/60 text-[10px] uppercase font-normal">
                    <th className="p-3 pl-4 font-normal">Nama Guru / Identitas</th>
                    <th className="p-3 font-normal">Mata Pelajaran Utama</th>
                    <th className="p-3 font-normal text-center">Tatap Muka (JP)</th>
                    <th className="p-3 font-normal">Tugas Tambahan</th>
                    <th className="p-3 font-normal text-center">Ekuivalensi</th>
                    <th className="p-3 font-normal text-center pr-4">Total Beban Kerja</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {displayTeachers.map((t) => (
                    <tr key={t.id} className="hover:bg-slate-50/50 transition-colors">
                      <td className="p-3 pl-4">
                        <p className="font-medium text-slate-900 m-0">{t.name}</p>
                        <p className="text-[10px] text-slate-400 font-mono m-0 mt-0.5">NIP: {t.nip} | NUPTK: {t.nuptk}</p>
                      </td>
                      <td className="p-3 text-slate-900 font-medium">{t.mapel}</td>
                      <td className="p-3 text-center font-mono font-medium">{t.jam_tatap_muka} JP</td>
                      <td className="p-3 text-slate-600">{t.tugas_tambahan}</td>
                      <td className="p-3 text-center font-mono text-slate-600">+{t.ekuivalensi_jam} JP</td>
                      <td className="p-3 text-center pr-4 font-bold text-slate-900 font-mono">
                        {t.total_beban_kerja} JP
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </div>

      {/* DOKUMEN CETAK KERTAS RESMI (#print-area) */}
      <div id="print-area" className="bg-white">
        
        {/* HALAMAN 1: NASKAH UTAMA SURAT KEPUTUSAN */}
        <div style={{ padding: '6px' }}>
          
          {/* KOP SURAT INDUK */}
          <div style={{ marginBottom: '12px', textAlign: 'center' }}>
            <img src={schoolCfg.kop_surat_url || "/logo/kop.png"} alt="Kop Surat {schoolCfg.nama_sekolah}" style={{ width: '100%', height: 'auto', display: 'block' }} />
          </div>

          {/* JUDUL DAN NOMOR SK RESMI */}
          <div style={{ textAlign: 'center', marginBottom: '16px' }}>
            <h2 style={{ fontSize: '11px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0, fontFamily: 'serif', letterSpacing: '0.02em' }}>
              KEPUTUSAN KEPALA SEKOLAH MENENGAH ATAS CENDEKIA NUSANTARA
            </h2>
            <p style={{ fontSize: '10px', fontWeight: 'bold', margin: '2px 0 0 0', fontFamily: 'serif' }}>
              Nomor : {formattedNomorSK}
            </p>
            <h3 style={{ fontSize: '10.5px', fontWeight: 'bold', textTransform: 'uppercase', margin: '8px 0 0 0', fontFamily: 'serif', lineHeight: '1.4' }}>
              TENTANG<br />
              PEMBAGIAN TUGAS MENGAJAR DAN TUGAS TAMBAHAN GURU<br />
              {schoolCfg.nama_sekolah}<br />
              SEMESTER 1 (GANJIL) TAHUN PELAJARAN 2026/2027
            </h3>
          </div>

          <p style={{ fontSize: '10px', textAlign: 'center', fontStyle: 'italic', margin: '0 0 12px 0', fontFamily: 'serif' }}>
            Dengan Rahmat Tuhan Yang Maha Esa<br />
            Kepala Sekolah Menengah Atas (SMA) Cendekia Nusantara,
          </p>

          {/* STRUKTUR MENIMBANG DAN MENGINGAT */}
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '9.5px', fontFamily: 'serif', lineHeight: '1.45', marginBottom: '12px' }}>
            <tbody>
              <tr>
                <td style={{ verticalAlign: 'top', width: '90px', fontWeight: 'bold' }}>Menimbang</td>
                <td style={{ verticalAlign: 'top', width: '15px' }}>:</td>
                <td style={{ verticalAlign: 'top' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span>a.</span>
                    <span>bahwa proses belajar mengajar merupakan inti penyelenggaraan pendidikan pada satuan pendidikan;</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                    <span>b.</span>
                    <span>bahwa untuk menjamin kelancaran dan efektivitas proses pembelajaran serta pemenuhan beban kerja guru, perlu ditetapkan pembagian tugas mengajar dan tugas tambahan bagi guru;</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                    <span>c.</span>
                    <span>bahwa berdasarkan pertimbangan sebagaimana dimaksud pada huruf a dan huruf b, perlu menetapkan Keputusan Kepala {schoolCfg.nama_sekolah} tentang Pembagian Tugas Mengajar dan Tugas Tambahan Guru Semester 1 (Ganjil) Tahun Pelajaran 2026/2027.</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold', paddingTop: '6px' }}>Mengingat</td>
                <td style={{ verticalAlign: 'top', paddingTop: '6px' }}>:</td>
                <td style={{ verticalAlign: 'top', paddingTop: '6px' }}>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <span>1.</span><span>Undang-Undang Nomor 20 Tahun 2003 tentang Sistem Pendidikan Nasional;</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                    <span>2.</span><span>Undang-Undang Nomor 14 Tahun 2005 tentang Guru dan Dosen;</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                    <span>3.</span><span>Peraturan Pemerintah Nomor 74 Tahun 2008 tentang Guru sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 19 Tahun 2017;</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                    <span>4.</span><span>Peraturan Pemerintah Nomor 57 Tahun 2021 tentang Standar Nasional Pendidikan sebagaimana telah diubah dengan Peraturan Pemerintah Nomor 4 Tahun 2022;</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                    <span>5.</span><span>Peraturan Menteri Pendidikan Dasar dan Menengah Nomor 11 Tahun 2025 tentang Pemenuhan Beban Kerja Guru;</span>
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '2px' }}>
                    <span>6.</span><span>Keputusan Kepala Dinas Pendidikan Provinsi Jawa Barat Nomor {skConfig.no_kalender_pendidikan} tanggal {skConfig.tgl_kalender_pendidikan} tentang Kalender Pendidikan SMA/SMK/SLB Provinsi Jawa Barat Tahun Pelajaran 2026/2027.</span>
                  </div>
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold', paddingTop: '8px', textAlign: 'center' }} colSpan={3}>
                  MEMUTUSKAN:
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold' }}>Menetapkan</td>
                <td style={{ verticalAlign: 'top' }}>:</td>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold' }}>
                  KEPUTUSAN KEPALA {schoolCfg.nama_sekolah} TENTANG PEMBAGIAN TUGAS MENGAJAR DAN TUGAS TAMBAHAN GURU SEMESTER 1 (GANJIL) TAHUN PELAJARAN 2026/2027.
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold', paddingTop: '4px' }}>PERTAMA</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>:</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>
                  {selectedTeacherId === 'all' ? (
                    'Menetapkan Pembagian Tugas Mengajar dan Tugas Tambahan Guru {schoolCfg.nama_sekolah} Semester 1 (Ganjil) Tahun Pelajaran 2026/2027 sebagaimana tercantum dalam Lampiran yang merupakan bagian tidak terpisahkan dari Keputusan ini.'
                  ) : (
                    <>
                      Menugaskan Saudara/i <strong>{selectedSingleTeacher?.name?.toUpperCase()}</strong> (NIP: {selectedSingleTeacher?.nip} / NUPTK: {selectedSingleTeacher?.nuptk}) Jabatan <strong>{selectedSingleTeacher?.jabatan}</strong> dalam Pembagian Tugas Mengajar Mata Pelajaran <strong>{selectedSingleTeacher?.mapel}</strong> dengan Total Beban Kerja sebanyak <strong>{selectedSingleTeacher?.total_beban_kerja} JP</strong> ({selectedSingleTeacher?.jam_tatap_muka} JP Tatap Muka + {selectedSingleTeacher?.ekuivalensi_jam} JP Ekuivalensi Tugas Tambahan) pada {schoolCfg.nama_sekolah} Semester 1 (Ganjil) Tahun Pelajaran 2026/2027.
                    </>
                  )}
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold', paddingTop: '4px' }}>KEDUA</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>:</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>
                  Pembagian tugas mengajar, beban kerja, dan tugas tambahan Guru sebagaimana dimaksud dalam Diktum PERTAMA dilaksanakan sesuai dengan ketentuan peraturan perundang-undangan yang berlaku.
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold', paddingTop: '4px' }}>KETIGA</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>:</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>
                  Setiap Guru wajib melaksanakan tugas mengajar dan tugas tambahan yang telah ditetapkan dengan penuh tanggung jawab sesuai dengan ketentuan yang berlaku.
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold', paddingTop: '4px' }}>KEEMPAT</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>:</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>
                  Apabila di kemudian hari terdapat kekeliruan dalam Keputusan ini, akan dilakukan perbaikan sebagaimana mestinya.
                </td>
              </tr>
              <tr>
                <td style={{ verticalAlign: 'top', fontWeight: 'bold', paddingTop: '4px' }}>KELIMA</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>:</td>
                <td style={{ verticalAlign: 'top', paddingTop: '4px' }}>
                  Keputusan ini mulai berlaku sejak tanggal ditetapkan.
                </td>
              </tr>
            </tbody>
          </table>

          {/* DITETAPKAN & TANDA TANGAN */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginTop: '16px', fontSize: '9.5px', fontFamily: 'serif' }}>
            <div>
              <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline' }}>Tembusan Yth.:</p>
              <ol style={{ margin: '2px 0 0 0', paddingLeft: '16px' }}>
                <li>Kepala Cabang Dinas Pendidikan Wilayah I Provinsi Jawa Barat;</li>
                <li>Ketua Yayasan Pendidikan {schoolCfg.nama_sekolah};</li>
                <li>Yang bersangkutan untuk dilaksanakan;</li>
                <li>Arsip.</li>
              </ol>
            </div>

            <div style={{ textAlign: 'center', width: '220px' }}>
              <p style={{ margin: 0 }}>Ditetapkan di : Bogor</p>
              <p style={{ margin: 0 }}>Pada tanggal : {skConfig.tanggal_penetapan}</p>
              <p style={{ margin: '6px 0 0 0', fontWeight: 'bold' }}>Kepala {schoolCfg.nama_sekolah},</p>
              <div style={{ height: '48px' }}></div>
              <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline' }}>{schoolCfg.nama_kepsek}</p>
            </div>
          </div>

        </div>

        {/* HALAMAN 2: LAMPIRAN A - PEMBAGIAN TUGAS MENGAJAR DAN TUGAS TAMBAHAN */}
        <div style={{ pageBreakBefore: 'always', paddingTop: '10px' }}>
          
          <div style={{ fontSize: '9px', fontFamily: 'serif', marginBottom: '8px' }}>
            <p style={{ margin: 0 }}>Lampiran I : Keputusan Kepala {schoolCfg.nama_sekolah}</p>
            <p style={{ margin: 0 }}>Nomor : {formattedNomorSK}</p>
            <p style={{ margin: 0 }}>Tanggal : {skConfig.tanggal_penetapan}</p>
          </div>

          <div style={{ textAlign: 'center', marginBottom: '12px', fontFamily: 'serif' }}>
            <h2 style={{ fontSize: '10.5px', fontWeight: 'bold', textTransform: 'uppercase', margin: 0 }}>
              PEMBAGIAN TUGAS MENGAJAR DAN TUGAS TAMBAHAN GURU<br />
              {schoolCfg.nama_sekolah}<br />
              SEMESTER 1 (GANJIL) TAHUN PELAJARAN 2026/2027
            </h2>
            {selectedTeacherId !== 'all' && selectedSingleTeacher && (
              <p style={{ fontSize: '9.5px', fontWeight: 'bold', margin: '4px 0 0 0', textTransform: 'uppercase' }}>
                RINCIAN PENUGASAN INDIVIDUAL: {selectedSingleTeacher.name}
              </p>
            )}
          </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '8px', fontFamily: 'sans-serif', color: '#000' }}>
            <thead>
              <tr style={{ backgroundColor: '#f1f5f9', textAlign: 'center', fontWeight: 'bold' }}>
                <th style={{ border: '1px solid #000', padding: '4px', width: '22px' }} rowSpan={2}>No.</th>
                <th style={{ border: '1px solid #000', padding: '4px', textAlign: 'left', minWidth: '130px' }} rowSpan={2}>Nama Guru / NIP / NUPTK</th>
                <th style={{ border: '1px solid #000', padding: '4px', textAlign: 'left', minWidth: '110px' }} rowSpan={2}>Mata Pelajaran</th>
                <th style={{ border: '1px solid #000', padding: '2px' }} colSpan={CLASS_LIST.length}>Jam Tatap Muka (JP)</th>
                <th style={{ border: '1px solid #000', padding: '4px', width: '35px' }} rowSpan={2}>Total JTM</th>
                <th style={{ border: '1px solid #000', padding: '4px', textAlign: 'left', minWidth: '110px' }} rowSpan={2}>Tugas Tambahan (Permendikdasmen 11/2025)</th>
                <th style={{ border: '1px solid #000', padding: '4px', width: '35px' }} rowSpan={2}>Ekuivalensi</th>
                <th style={{ border: '1px solid #000', padding: '4px', width: '40px' }} rowSpan={2}>Total Beban Kerja</th>
                <th style={{ border: '1px solid #000', padding: '4px', width: '70px' }} rowSpan={2}>Keterangan</th>
              </tr>
              <tr style={{ backgroundColor: '#f8fafc', textAlign: 'center', fontWeight: 'bold' }}>
                {CLASS_LIST.map(c => (
                  <th key={c} style={{ border: '1px solid #000', padding: '2px', width: '28px' }}>Kelas {c}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayTeachers.map((t, idx) => (
                <tr key={t.id} style={{ textAlign: 'center' }}>
                  <td style={{ border: '1px solid #000', padding: '4px', fontWeight: 'bold' }}>{idx + 1}</td>
                  <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'left' }}>
                    <strong style={{ display: 'block' }}>{t.name}</strong>
                    <span style={{ fontSize: '7px', color: '#334155' }}>NIP: {t.nip}</span><br />
                    <span style={{ fontSize: '7px', color: '#334155' }}>NUPTK: {t.nuptk}</span>
                  </td>
                  <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'left', fontWeight: '500' }}>
                    {t.mapel}
                  </td>

                  {CLASS_LIST.map(cls => (
                    <td key={cls} style={{ border: '1px solid #000', padding: '2px', fontWeight: t.rombel_hours[cls] ? 'bold' : 'normal' }}>
                      {t.rombel_hours[cls] ? `${t.rombel_hours[cls]}` : '-'}
                    </td>
                  ))}

                  <td style={{ border: '1px solid #000', padding: '4px', fontWeight: 'bold' }}>
                    {t.jam_tatap_muka}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '4px', textAlign: 'left', fontSize: '7.5px' }}>
                    {t.tugas_tambahan}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '4px', fontStyle: 'italic' }}>
                    +{t.ekuivalensi_jam}
                  </td>
                  <td style={{ border: '1px solid #000', padding: '4px', fontWeight: 'bold', backgroundColor: '#f8fafc' }}>
                    {t.total_beban_kerja} JP
                  </td>
                  <td style={{ border: '1px solid #000', padding: '4px', fontSize: '7px' }}>
                    {t.keterangan}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* SIGNATURE LAMPIRAN */}
          <div style={{ marginTop: '20px', display: 'flex', justifyContent: 'flex-end', fontSize: '9.5px', fontFamily: 'serif' }}>
            <div style={{ textAlign: 'center', width: '220px' }}>
              <p style={{ margin: 0 }}>Ditetapkan di : Bogor</p>
              <p style={{ margin: 0 }}>Pada tanggal : {skConfig.tanggal_penetapan}</p>
              <p style={{ margin: '6px 0 0 0', fontWeight: 'bold' }}>Kepala {schoolCfg.nama_sekolah},</p>
              <div style={{ height: '48px' }}></div>
              <p style={{ margin: 0, fontWeight: 'bold', textDecoration: 'underline' }}>{schoolCfg.nama_kepsek}</p>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}