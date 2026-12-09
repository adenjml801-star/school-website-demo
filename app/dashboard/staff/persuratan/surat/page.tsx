'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useSchoolSettings } from '@/hooks/use-school-settings';
import { KopSuratResmi } from '@/components/kop-surat-resmi';
import { 
  Printer, Download, FileText, Calendar, CheckSquare, Square, Loader2, Search, ChevronDown, X, GraduationCap, Briefcase, Users, Plus, Trash2, Edit3, MapPin, Clock, Tag, UserPlus
} from 'lucide-react';

export default function ModulPersuratanTerpaduPage() {
  const { settings } = useSchoolSettings();

  // DATA INDUK
  const [students, setStudents] = useState<any[]>([]);
  const [teachers, setTeachers] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(true);

  // TARGET SURAT (SISWA | GURU | KELAS)
  const [targetSurat, setTargetSurat] = useState<'SISWA' | 'GURU' | 'KELAS'>('GURU');

  // SUBJEK INDIVIDUAL & TARGET KELAS
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [selectedTeacherId, setSelectedTeacherId] = useState<string>('');
  const [selectedTeacher2Id, setSelectedTeacher2Id] = useState<string>(''); // GURU KE-2
  
  // SELEKSI KELAS
  const [opsiKelasTarget, setOpsiKelasTarget] = useState<string>('ALL');
  const [manualKelasTarget, setManualKelasTarget] = useState<string>('');

  // SEARCH DROPDOWN STATE
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [searchQuery2, setSearchQuery2] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);
  const [isDropdown2Open, setIsDropdown2Open] = useState<boolean>(false);

  // KEPERLUAN SURAT
  const [jenisSuratSiswa, setJenisSuratSiswa] = useState<string>('AKTIF');
  const [jenisSuratGuru, setJenisSuratGuru] = useState<string>('SURAT_TUGAS');
  const [jenisSuratKelas, setJenisSuratKelas] = useState<string>('PSAT');

  // METADATA SURAT
  const [nomorUrut, setNomorUrut] = useState<number>(453);
  const [kodeJenis, setKodeJenis] = useState<string>('ST');
  const [tanggalSurat, setTanggalSurat] = useState<string>(new Date().toISOString().split('T')[0]);
  const [useTtdStempel, setUseTtdStempel] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);

  // KONTEN SURAT INDIVIDUAL (SISWA / GURU NON-TUGAS)
  const [judulSurat, setJudulSurat] = useState<string>('');
  const [paragrafPembuka, setParagrafPembuka] = useState<string>('');
  const [paragrafIsi, setParagrafIsi] = useState<string>('');
  const [paragrafPenutup, setParagrafPenutup] = useState<string>('');

  // KONTEN KHUSUS SURAT TUGAS GURU
  const [kategoriTugas, setKategoriTugas] = useState<string>('MGMP');
  const [tugasKeperluan, setTugasKeperluan] = useState<string>('Kegiatan MGMP / MGBK');
  const [tugasHariTanggal, setTugasHariTanggal] = useState<string>('Selasa, 11 Agustus 2026');
  const [tugasWaktu, setTugasWaktu] = useState<string>('07.30 WIB - selesai');
  const [tugasTempat, setTugasTempat] = useState<string>('Aula SMA Bina Bangsa Sejahtera (SMAIT BBS) Jalan Raya Dramaga KM. 7, RT.03/RW.01, Kelurahan Margajaya, Kecamatan Bogor Barat, Kota Bogor, Jawa Barat');

  // KONTEN KHUSUS SURAT EDARAN PER KELAS
  const [perihalEdaran, setPerihalEdaran] = useState<string>('Pemberitahuan Pelaksanaan Penilaian Sumatif Akhir Tahun Pelajaran 2025/2026');
  const [pembukaEdaran, setPembukaEdaran] = useState<string>("Ba'da salam kami haturkan silaturahmi semoga Bapak/Ibu selalu ada dalam keadaan sehat walafiat, sehingga dapat menjalankan aktifitas sehari-hari dengan baik. Aamiin.");
  const [subIsiEdaran, setSubIsiEdaran] = useState<string>('Selanjutnya dengan telah dekatnya pelaksanaan Penilaian Sumatif Akhir Tahun (PSAT) Tahun Pelajaran 2025/2026, maka dari itu kami sampaikan hal-hal sebagai berikut:');
  const [poinEdaran, setPoinEdaran] = useState<string[]>([
    'Membayar Dana Partisipasi Penilaian Sumatif Akhir Tahun Rp. 150.000,-',
    'Melunasi SPP bulan Juli s/d Juni',
    'Melunasi Raport Bagi kelas X dan XI',
    'Penilaian Sumatif Akhir Tahun (PSAT) Insya Allah akan dilaksanakan tanggal 22 Mei 2026 (bila tidak ada perubahan jadwal)',
    'Pembayaran paling lambat tanggal 18 Mei 2026',
    'Tidak bisa mengikuti ujian jika tidak memiliki kartu ujian (Wajib membayar ujian sebelum tanggal ujian berlangsung)'
  ]);
  const [penutupEdaran, setPenutupEdaran] = useState<string>('Demi lancarnya pelaksanaan kegiatan tersebut Kami mohon Perhatian dan kerjasamanya dari Orang tua Siswa dengan segera melunasi semua pembayaran diatas. Sebagai wujud tanggung jawab terhadap keberlangsungan anak didik kita.');

  // FORMAT KELAS SASARAN FINAL UNTUK SURAT
  const getKelasDisplay = () => {
    if (opsiKelasTarget === 'ALL') return 'Kelas X, XI, & XII SMA Cendekia Nusantara';
    if (opsiKelasTarget === 'X') return 'Kelas X SMA Cendekia Nusantara';
    if (opsiKelasTarget === 'XI') return 'Kelas XI SMA Cendekia Nusantara';
    if (opsiKelasTarget === 'XII') return 'Kelas XII SMA Cendekia Nusantara';
    if (opsiKelasTarget === 'X_XI') return 'Kelas X & XI SMA Cendekia Nusantara';
    if (opsiKelasTarget === 'XI_XII') return 'Kelas XI & XII SMA Cendekia Nusantara';
    if (opsiKelasTarget === 'CUSTOM') return manualKelasTarget || 'Kelas SMA Cendekia Nusantara';
    return 'Kelas X, XI, & XII SMA Cendekia Nusantara';
  };

  // FORMAT NOMOR SURAT RESMI
  const dateObj = new Date(tanggalSurat);
  const yearVal = dateObj.getFullYear();
  const nomorSuratResmi = targetSurat === 'GURU' && jenisSuratGuru === 'SURAT_TUGAS' 
    ? `${nomorUrut}/SMA-HNR/${yearVal}`
    : `${nomorUrut}/${kodeJenis}/SMA-HNR/${['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'][dateObj.getMonth()] || 'IX'}/${yearVal}`;

  // FETCH DATA SISWA & GURU
  useEffect(() => {
    async function loadDataInduk() {
      setLoadingData(true);
      try {
        const { data: stData } = await supabase.from('student').select('*').order('name', { ascending: true });
        if (stData) setStudents(stData);

        let tcDataFinal: any[] = [];
        const { data: tcSingle, error: tcErr } = await supabase.from('teacher').select('*');
        if (!tcErr && tcSingle && tcSingle.length > 0) {
          tcDataFinal = tcSingle;
        } else {
          const { data: tcPlural } = await supabase.from('teachers').select('*');
          if (tcPlural) tcDataFinal = tcPlural;
        }
        setTeachers(tcDataFinal);

        const { data: mailRes } = await supabase.from('school_mail').select('nomor_urut').order('nomor_urut', { ascending: false }).limit(1);
        if (mailRes && mailRes.length > 0) {
          setNomorUrut(mailRes[0].nomor_urut + 1);
        }
      } catch (err) {
        console.error('Fetch error:', err);
      } finally {
        setLoadingData(false);
      }
    }
    loadDataInduk();
  }, []);

  const selectedTeacher = teachers.find(t => String(t.id) === String(selectedTeacherId));
  const selectedTeacher2 = teachers.find(t => String(t.id) === String(selectedTeacher2Id));
  const selectedStudent = students.find(s => String(s.id) === String(selectedStudentId));

  // AUTO SET KETIKA PILIH GURU & KATEGORI TUGAS
  useEffect(() => {
    if (targetSurat === 'GURU' && jenisSuratGuru === 'SURAT_TUGAS') {
      const mapelOrJabatan = selectedTeacher?.mapel || selectedTeacher?.jabatan || selectedTeacher?.role || '';
      
      if (kategoriTugas === 'MGBK') {
        setTugasKeperluan('Kegiatan MGBK (Musyawarah Guru Bimbingan dan Konseling)');
      } else if (kategoriTugas === 'MGMP') {
        if (mapelOrJabatan && !mapelOrJabatan.toLowerCase().includes('kepala')) {
          setTugasKeperluan(`Kegiatan MGMP ${mapelOrJabatan}`);
        } else {
          setTugasKeperluan('Kegiatan MGMP (Musyawarah Guru Mata Pelajaran)');
        }
      } else if (kategoriTugas === 'WORKSHOP') {
        setTugasKeperluan('Kegiatan Workshop & Pelatihan Peningkatan Kompetensi Guru');
      } else if (kategoriTugas === 'LOMBA') {
        setTugasKeperluan('Pendampingan Siswa dalam Kegiatan Lomba / Olimpiade');
      } else if (kategoriTugas === 'DINAS') {
        setTugasKeperluan('Rapat Koordinasi Kedinasan Dinas Pendidikan');
      }
    }
  }, [kategoriTugas, selectedTeacherId, targetSurat, jenisSuratGuru]);

  // TEMPLATE PRESET SURAT
  useEffect(() => {
    const namaSekolah = settings?.nama_sekolah || 'SMA CENDEKIA NUSANTARA';

    if (targetSurat === 'SISWA') {
      if (jenisSuratSiswa === 'AKTIF') {
        setKodeJenis('SK');
        setJudulSurat('SURAT KETERANGAN SISWA AKTIF');
        setParagrafPembuka(`Yang bertanda tangan di bawah ini Kepala Sekolah ${namaSekolah}, Kecamatan Bogor Tengah, Kota Bogor, Jawa Barat, dengan ini menerangkan bahwa:`);
        setParagrafIsi(`Adalah benar-benar terdaftar aktif sebagai peserta didik di ${namaSekolah} Tahun Ajaran berjalan, serta memiliki kelakuan baik dan tidak sedang menjalani sanksi tata tertib sekolah.`);
        setParagrafPenutup(`Demikian Surat Keterangan ini dibuat dengan sebenarnya untuk dapat dipergunakan sebagaimana mestinya.`);
      } else if (jenisSuratSiswa === 'MUTASI') {
        setKodeJenis('SPM');
        setJudulSurat('SURAT KETERANGAN PINDAH / MUTASI SISWA');
        setParagrafPembuka(`Yang bertanda tangan di bawah ini Kepala Sekolah ${namaSekolah}, Kecamatan Bogor Tengah, Kota Bogor, Jawa Barat, menerangkan bahwa peserta didik berikut:`);
        setParagrafIsi(`Telah mengajukan permohonan pindah/mutasi sekolah atas permintaan Orang Tua / Wali Murid yang bersangkutan.`);
        setParagrafPenutup(`Demikian Surat Keterangan Pindah/Mutasi ini diterbitkan untuk dipergunakan sebagai syarat kelengkapan pendaftaran di sekolah tujuan.`);
      } else if (jenisSuratSiswa === 'LULUS') {
        setKodeJenis('SKL');
        setJudulSurat('SURAT KETERANGAN LULUS (SKL)');
        setParagrafPembuka(`Yang bertanda tangan di bawah ini Kepala Sekolah ${namaSekolah}, Kecamatan Bogor Tengah, Kota Bogor, Jawa Barat, berdasarkan rapat pleno dewan guru, menerangkan bahwa:`);
        setParagrafIsi(`Dinyatakan LULUS dari satuan pendidikan ${namaSekolah} Tahun Ajaran berjalan setelah memenuhi seluruh kriteria kelulusan.`);
        setParagrafPenutup(`Surat Keterangan Lulus (SKL) ini bersifat sementara sampai diterbitkannya Ijazah Asli.`);
      } else if (jenisSuratSiswa === 'ALUMNI') {
        setKodeJenis('SKA');
        setJudulSurat('SURAT KETERANGAN PERNAH BERSEKOLAH / ALUMNI');
        setParagrafPembuka(`Yang bertanda tangan di bawah ini Kepala Sekolah ${namaSekolah}, Kecamatan Bogor Tengah, Kota Bogor, Jawa Barat, dengan ini menerangkan bahwa:`);
        setParagrafIsi(`Adalah benar-benar ALUMNI yang pernah menempuh pendidikan dan telah resmi menyelesaikan seluruh masa studi di ${namaSekolah}.`);
        setParagrafPenutup(`Demikian Surat Keterangan Alumni ini dibuat dengan sebenarnya agar dapat dipergunakan sebagaimana mestinya.`);
      }
    } 
    else if (targetSurat === 'GURU') {
      if (jenisSuratGuru === 'SURAT_TUGAS') {
        setKodeJenis('ST');
        setJudulSurat('SURAT TUGAS');
      } else if (jenisSuratGuru === 'AKTIF_MENGAJAR') {
        setKodeJenis('SK');
        setJudulSurat('SURAT KETERANGAN AKTIF MENGAJAR');
        setParagrafPembuka(`Yang bertanda tangan di bawah ini Kepala Sekolah ${namaSekolah}, Kecamatan Bogor Tengah, Kota Bogor, Jawa Barat, dengan ini menerangkan bahwa:`);
        setParagrafIsi(`Adalah benar-benar Tenaga Pendidik / Guru Aktif yang masih terdaftar dan secara rutin mengampu mata pelajaran di ${namaSekolah} pada Tahun Ajaran berjalan.`);
        setParagrafPenutup(`Demikian Surat Keterangan Aktif Mengajar ini dibuat dengan sebenarnya untuk dipergunakan dalam pemenuhan berkas administrasi kedinasan.`);
      }
    }
    else if (targetSurat === 'KELAS') {
      setKodeJenis('SE');
      if (jenisSuratKelas === 'PSAT') {
        setPerihalEdaran('Pemberitahuan Pelaksanaan Penilaian Sumatif Akhir Tahun Pelajaran 2025/2026');
        setPembukaEdaran("Ba'da salam kami haturkan silaturahmi semoga Bapak/Ibu selalu ada dalam keadaan sehat walafiat, sehingga dapat menjalankan aktifitas sehari-hari dengan baik. Aamiin.");
        setSubIsiEdaran('Selanjutnya dengan telah dekatnya pelaksanaan Penilaian Sumatif Akhir Tahun (PSAT) Tahun Pelajaran 2025/2026, maka dari itu kami sampaikan hal-hal sebagai berikut:');
        setPoinEdaran([
          'Membayar Dana Partisipasi Penilaian Sumatif Akhir Tahun Rp. 150.000,-',
          'Melunasi SPP bulan Juli s/d Juni',
          'Melunasi Raport Bagi kelas X dan XI',
          'Penilaian Sumatif Akhir Tahun (PSAT) Insya Allah akan dilaksanakan tanggal 22 Mei 2026 (bila tidak ada perubahan jadwal)',
          'Pembayaran paling lambat tanggal 18 Mei 2026',
          'Tidak bisa mengikuti ujian jika tidak memiliki kartu ujian (Wajib membayar ujian sebelum tanggal ujian berlangsung)'
        ]);
        setPenutupEdaran('Demi lancarnya pelaksanaan kegiatan tersebut Kami mohon Perhatian dan kerjasamanya dari Orang tua Siswa dengan segera melunasi semua pembayaran diatas. Sebagai wujud tanggung jawab terhadap keberlangsungan anak didik kita.');
      }
    }
  }, [targetSurat, jenisSuratSiswa, jenisSuratGuru, jenisSuratKelas, settings]);

  const filteredStudents = students.filter(s => {
    const q = searchQuery.toLowerCase().trim();
    const nama = String(s.name || s.nama || '').toLowerCase();
    const nisn = String(s.nisn || '').toLowerCase();
    const kelas = String(s.class || s.kelas || '').toLowerCase();
    return nama.includes(q) || nisn.includes(q) || kelas.includes(q);
  });

  const filteredTeachers = teachers.filter(t => {
    const q = searchQuery.toLowerCase().trim();
    const nama = String(t.nama || t.name || t.full_name || t.nama_lengkap || '').toLowerCase();
    const nip = String(t.nip || t.nuptk || t.nip_nuptk || '').toLowerCase();
    const mapel = String(t.mapel || t.jabatan || t.role || '').toLowerCase();
    return nama.includes(q) || nip.includes(q) || mapel.includes(q);
  });

  const filteredTeachers2 = teachers.filter(t => {
    if (String(t.id) === String(selectedTeacherId)) return false; // Jangan tampilkan guru ke-1 di pilihan guru ke-2
    const q = searchQuery2.toLowerCase().trim();
    const nama = String(t.nama || t.name || t.full_name || t.nama_lengkap || '').toLowerCase();
    const nip = String(t.nip || t.nuptk || t.nip_nuptk || '').toLowerCase();
    const mapel = String(t.mapel || t.jabatan || t.role || '').toLowerCase();
    return nama.includes(q) || nip.includes(q) || mapel.includes(q);
  });

  // FUNGSI HELPER UNTUK MENYIMPAN REKORD KE ARSIP
  const saveToArchiveDB = async () => {
    let namaTarget = 'Wali Murid / Guru';
    let keperluanText = paragrafIsi;

    if (targetSurat === 'SISWA') {
      namaTarget = selectedStudent?.name || selectedStudent?.nama || 'Peserta Didik';
      keperluanText = `[${judulSurat}] ${paragrafIsi}`;
    } else if (targetSurat === 'GURU') {
      const g1 = selectedTeacher?.nama || selectedTeacher?.name || 'Guru 1';
      const g2 = selectedTeacher2 ? ` & ${selectedTeacher2?.nama || selectedTeacher2?.name}` : '';
      namaTarget = `${g1}${g2}`;
      keperluanText = jenisSuratGuru === 'SURAT_TUGAS' 
        ? `[Surat Tugas Multi-Guru] Keperluan: ${tugasKeperluan} | Lokasi: ${tugasTempat}`
        : `[${judulSurat}] ${paragrafIsi}`;
    } else if (targetSurat === 'KELAS') {
      namaTarget = `Orang Tua / Wali Murid (${getKelasDisplay()})`;
      keperluanText = `[Surat Edaran] ${perihalEdaran}`;
    }

    await supabase.from('school_mail').insert([{
      nomor_urut: nomorUrut,
      nomor_surat_lengkap: nomorSuratResmi,
      target_subjek: targetSurat,
      jenis_surat: kodeJenis,
      student_id: targetSurat === 'SISWA' ? selectedStudent?.id || null : null,
      teacher_id: targetSurat === 'GURU' ? selectedTeacher?.id || null : null,
      nama_penerima: namaTarget,
      keperluan: keperluanText
    }]);
  };

  // 1. PROSES CETAK SURAT LANGSUNG
  const handlePrint = async () => {
    setSaving(true);
    try {
      await saveToArchiveDB();
      setTimeout(() => {
        window.print();
      }, 150);
    } catch (err) {
      window.print();
    } finally {
      setSaving(false);
    }
  };

  // 2. PROSES DOWNLOAD PDF FILE
  const handleDownloadPDF = async () => {
    setSaving(true);
    try {
      await saveToArchiveDB();

      const element = document.getElementById('surat-printable');
      if (element) {
        try {
          // @ts-ignore
          const html2pdfModule = await import('html2pdf.js');
          const html2pdf = html2pdfModule.default || html2pdfModule;
          
          const opt: any = {
            margin:       10,
            filename:     `Surat_${nomorUrut}_${targetSurat}.pdf`,
            image:        { type: 'jpeg', quality: 0.98 },
            html2canvas:  { scale: 2, useCORS: true, logging: false },
            jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
          };

          await html2pdf().set(opt).from(element).save();
        } catch (pdfErr) {
          window.print();
        }
      } else {
        window.print();
      }
    } catch (err) {
      window.print();
    } finally {
      setSaving(false);
    }
  };

  const formattedDateIndo = dateObj.toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' });

  const stempelUrl = settings?.stempel_url || '/logo/stempel.png';
  const ttdUrl = settings?.ttd_kepsek_url || '/logo/tandatangan.png';
  const namaKepsek = settings?.nama_kepsek || 'Drs. H. Ahmad Fauzan, M.Pd.';

  // HELPER MANAJEMEN POIN EDARAN DINAMIS
  const updatePoinEdaran = (index: number, val: string) => {
    const updated = [...poinEdaran];
    updated[index] = val;
    setPoinEdaran(updated);
  };

  const tambahPoinEdaran = () => {
    setPoinEdaran([...poinEdaran, 'Poin informasi tambahan...']);
  };

  const hapusPoinEdaran = (index: number) => {
    setPoinEdaran(poinEdaran.filter((_, i) => i !== index));
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans antialiased text-slate-900 select-none">
      
      {/* STYLE KHUSUS TIMES NEW ROMAN */}
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Times+New+Roman&display=swap');
        .font-surat, .font-surat * { font-family: 'Times New Roman', Times, serif !important; }

        @media print {
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
          }
          body * {
            visibility: hidden !important;
          }
          #surat-printable, #surat-printable * {
            visibility: visible !important;
          }
          #surat-printable {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 12mm 18mm !important;
            box-shadow: none !important;
            border: none !important;
          }
          @page {
            size: A4 portrait;
            margin: 0;
          }
        }
      ` }} />

      {/* PANEL KONTROL ADMINISTRASI PERSURATAN */}
      <div className="max-w-[210mm] mx-auto mb-6 bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs space-y-5 print:hidden text-left">
        
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b pb-3 border-slate-100">
          <div>
            <h1 className="text-base font-bold text-slate-900 m-0 flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-900" /> Penerbitan Surat Resmi Sekolah
            </h1>
            <p className="text-xs text-slate-400 m-0 mt-0.5">Generator persuratan otomatis: Individual Siswa, Multi-Guru, dan Edaran Per Kelas.</p>
          </div>

          {/* DUA TOMBOL AKSI: DOWNLOAD PDF & CETAK */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <button
              onClick={handleDownloadPDF}
              disabled={saving}
              className="flex-1 sm:flex-initial h-10 px-4 bg-emerald-700 hover:bg-emerald-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-none cursor-pointer shadow-md transition-colors"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Download size={15} />} Download PDF
            </button>

            <button
              onClick={handlePrint}
              disabled={saving}
              className="flex-1 sm:flex-initial h-10 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-2 border-none cursor-pointer shadow-md transition-colors"
            >
              {saving ? <Loader2 size={15} className="animate-spin" /> : <Printer size={15} />} Cetak Surat
            </button>
          </div>
        </div>

        {/* SAKELAR 3 KATEGORI */}
        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => {
              setTargetSurat('SISWA');
              setSearchQuery('');
              setSelectedStudentId('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border-none ${
              targetSurat === 'SISWA' ? 'bg-white text-blue-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <GraduationCap size={16} /> SURAT SISWA (INDIVIDUAL)
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetSurat('GURU');
              setSearchQuery('');
              setSelectedTeacherId('');
              setSelectedTeacher2Id('');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border-none ${
              targetSurat === 'GURU' ? 'bg-white text-blue-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Briefcase size={16} /> SURAT GURU / TENDIK
          </button>

          <button
            type="button"
            onClick={() => {
              setTargetSurat('KELAS');
            }}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border-none ${
              targetSurat === 'KELAS' ? 'bg-white text-blue-900 shadow-sm' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users size={16} /> EDARAN PER KELAS (MASSAL)
          </button>
        </div>

        {/* INPUT FORM PENCARIAN & SELEKSI KEPERLUAN */}
        <div className="p-4 bg-slate-50/70 border border-slate-200/70 rounded-2xl space-y-4">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            
            {/* SUBJEK TARGET */}
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                1. PILIH SUBJEK {targetSurat === 'SISWA' ? 'SISWA' : targetSurat === 'GURU' ? 'GURU UTAMA (KE-1)' : 'SASARAN KELAS'}
              </label>

              {targetSurat === 'SISWA' && (
                <div className="relative">
                  {selectedStudent ? (
                    <div className="w-full h-10 bg-blue-50 border border-blue-200 rounded-xl px-3 flex items-center justify-between">
                      <span className="font-bold text-blue-900 text-xs">
                        {selectedStudent.name || selectedStudent.nama} (NISN: {selectedStudent.nisn || '-'})
                      </span>
                      <button
                        type="button"
                        onClick={() => { setSelectedStudentId(''); setSearchQuery(''); }}
                        className="text-blue-700 hover:text-rose-600 bg-transparent border-none cursor-pointer p-1"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="relative flex items-center">
                        <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          placeholder={loadingData ? "Memuat data..." : "Ketik nama siswa, NISN, atau kelas..."}
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setIsDropdownOpen(true);
                          }}
                          onFocus={() => setIsDropdownOpen(true)}
                          className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-9 pr-8 font-medium text-slate-800 outline-none focus:border-blue-900 shadow-2xs text-xs"
                        />
                        <ChevronDown className="w-4 h-4 absolute right-2.5 text-slate-400 pointer-events-none" />
                      </div>

                      {isDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                          <div className="absolute top-11 left-0 right-0 max-h-56 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl z-20 divide-y divide-slate-100">
                            {filteredStudents.length === 0 ? (
                              <div className="p-3 text-xs text-slate-400 italic text-center">Siswa tidak ditemukan...</div>
                            ) : (
                              filteredStudents.map(s => (
                                <div
                                  key={s.id}
                                  onClick={() => {
                                    setSelectedStudentId(String(s.id));
                                    setIsDropdownOpen(false);
                                  }}
                                  className="p-2.5 hover:bg-blue-50 cursor-pointer text-xs transition-colors text-slate-700 flex items-center justify-between"
                                >
                                  <div>
                                    <p className="font-bold m-0 text-slate-900">{s.name || s.nama}</p>
                                    <p className="text-[10px] text-slate-400 m-0">Kelas: {s.class || s.kelas || '-'} • NISN: {s.nisn || '-'}</p>
                                  </div>
                                </div>
                              ))
                            )}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}

              {targetSurat === 'GURU' && (
                <div className="relative">
                  {selectedTeacher ? (
                    <div className="w-full h-10 bg-blue-50 border border-blue-200 rounded-xl px-3 flex items-center justify-between">
                      <span className="font-bold text-blue-900 text-xs">
                        1. {selectedTeacher.nama || selectedTeacher.name || selectedTeacher.full_name} ({selectedTeacher.mapel || selectedTeacher.jabatan || selectedTeacher.role || 'Guru'})
                      </span>
                      <button
                        type="button"
                        onClick={() => { setSelectedTeacherId(''); setSearchQuery(''); }}
                        className="text-blue-700 hover:text-rose-600 bg-transparent border-none cursor-pointer p-1"
                      >
                        <X size={14} />
                      </button>
                    </div>
                  ) : (
                    <>
                      <div className="relative flex items-center">
                        <Search className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
                        <input
                          type="text"
                          placeholder={loadingData ? "Memuat data guru..." : "Pilih guru utama (ke-1)..."}
                          value={searchQuery}
                          onChange={(e) => {
                            setSearchQuery(e.target.value);
                            setIsDropdownOpen(true);
                          }}
                          onFocus={() => setIsDropdownOpen(true)}
                          className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-9 pr-8 font-medium text-slate-800 outline-none focus:border-blue-900 shadow-2xs text-xs"
                        />
                        <ChevronDown className="w-4 h-4 absolute right-2.5 text-slate-400 pointer-events-none" />
                      </div>

                      {isDropdownOpen && (
                        <>
                          <div className="fixed inset-0 z-10" onClick={() => setIsDropdownOpen(false)} />
                          <div className="absolute top-11 left-0 right-0 max-h-56 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl z-20 divide-y divide-slate-100">
                            {filteredTeachers.length === 0 ? (
                              <div className="p-3 text-xs text-slate-400 italic text-center">Data guru tidak ditemukan...</div>
                            ) : (
                              filteredTeachers.map(t => (
                                <div
                                  key={t.id}
                                  onClick={() => {
                                    setSelectedTeacherId(String(t.id));
                                    setIsDropdownOpen(false);
                                  }}
                                  className="p-2.5 hover:bg-blue-50 cursor-pointer text-xs transition-colors text-slate-700"
                                >
                                  <p className="font-bold m-0 text-slate-900">{t.nama || t.name || t.full_name}</p>
                                  <p className="text-[10px] text-slate-400 m-0">NIP: {t.nip || t.nuptk || '-'} • Jabatan/Mapel: {t.mapel || t.jabatan || t.role || 'Guru'}</p>
                                </div>
                              ))
                            )}
                          </div>
                        </>
                      )}
                    </>
                  )}
                </div>
              )}

              {targetSurat === 'KELAS' && (
                <div className="space-y-2">
                  <select 
                    value={opsiKelasTarget} 
                    onChange={(e) => setOpsiKelasTarget(e.target.value)}
                    className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3 font-bold text-slate-800 outline-none focus:border-blue-900 cursor-pointer shadow-2xs text-xs"
                  >
                    <option value="ALL">Seluruh Kelas X, XI, & XII SMA Cendekia Nusantara</option>
                    <option value="X">Khusus Kelas X SMA Cendekia Nusantara</option>
                    <option value="XI">Khusus Kelas XI SMA Cendekia Nusantara</option>
                    <option value="XII">Khusus Kelas XII SMA Cendekia Nusantara</option>
                    <option value="X_XI">Gabungan Kelas X & XI SMA Cendekia Nusantara</option>
                    <option value="XI_XII">Gabungan Kelas XI & XII SMA Cendekia Nusantara</option>
                    <option value="CUSTOM">✏️ Input Teks Kelas Manual / Kustom</option>
                  </select>

                  {opsiKelasTarget === 'CUSTOM' && (
                    <input
                      type="text"
                      value={manualKelasTarget}
                      onChange={(e) => setManualKelasTarget(e.target.value)}
                      placeholder="Ketik manual sasaran kelas..."
                      className="w-full h-9 bg-blue-50/50 border border-blue-200 rounded-xl px-3 font-semibold text-slate-800 outline-none focus:border-blue-900 text-xs"
                    />
                  )}
                </div>
              )}
            </div>

            {/* SELEKSI KEPERLUAN SURAT / GURU KE-2 */}
            <div>
              {targetSurat === 'GURU' && jenisSuratGuru === 'SURAT_TUGAS' ? (
                <div>
                  <label className="text-[10px] text-emerald-800 font-bold uppercase tracking-wider block mb-1">
                    2. PILIH GURU KE-2 (OPSIONAL / MULTI-GURU)
                  </label>
                  <div className="relative">
                    {selectedTeacher2 ? (
                      <div className="w-full h-10 bg-emerald-50 border border-emerald-200 rounded-xl px-3 flex items-center justify-between">
                        <span className="font-bold text-emerald-900 text-xs">
                          2. {selectedTeacher2.nama || selectedTeacher2.name || selectedTeacher2.full_name} ({selectedTeacher2.mapel || selectedTeacher2.jabatan || selectedTeacher2.role || 'Guru'})
                        </span>
                        <button
                          type="button"
                          onClick={() => { setSelectedTeacher2Id(''); setSearchQuery2(''); }}
                          className="text-emerald-700 hover:text-rose-600 bg-transparent border-none cursor-pointer p-1"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    ) : (
                      <>
                        <div className="relative flex items-center">
                          <UserPlus className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
                          <input
                            type="text"
                            placeholder="Klik untuk menambah guru ke-2..."
                            value={searchQuery2}
                            onChange={(e) => {
                              setSearchQuery2(e.target.value);
                              setIsDropdown2Open(true);
                            }}
                            onFocus={() => setIsDropdown2Open(true)}
                            className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-9 pr-8 font-medium text-slate-800 outline-none focus:border-blue-900 shadow-2xs text-xs"
                          />
                          <ChevronDown className="w-4 h-4 absolute right-2.5 text-slate-400 pointer-events-none" />
                        </div>

                        {isDropdown2Open && (
                          <>
                            <div className="fixed inset-0 z-10" onClick={() => setIsDropdown2Open(false)} />
                            <div className="absolute top-11 left-0 right-0 max-h-56 overflow-y-auto bg-white border border-slate-200 rounded-xl shadow-xl z-20 divide-y divide-slate-100">
                              {filteredTeachers2.length === 0 ? (
                                <div className="p-3 text-xs text-slate-400 italic text-center">Data guru tidak ditemukan...</div>
                              ) : (
                                filteredTeachers2.map(t => (
                                  <div
                                    key={t.id}
                                    onClick={() => {
                                      setSelectedTeacher2Id(String(t.id));
                                      setIsDropdown2Open(false);
                                    }}
                                    className="p-2.5 hover:bg-emerald-50 cursor-pointer text-xs transition-colors text-slate-700"
                                  >
                                    <p className="font-bold m-0 text-slate-900">{t.nama || t.name || t.full_name}</p>
                                    <p className="text-[10px] text-slate-400 m-0">NIP: {t.nip || t.nuptk || '-'} • Jabatan/Mapel: {t.mapel || t.jabatan || t.role || 'Guru'}</p>
                                  </div>
                                ))
                              )}
                            </div>
                          </>
                        )}
                      </>
                    )}
                  </div>
                </div>
              ) : (
                <div>
                  <label className="text-[10px] text-blue-900 font-bold uppercase tracking-wider block mb-1">
                    2. PILIH KEPERLUAN SURAT {targetSurat}
                  </label>
                  
                  {targetSurat === 'SISWA' && (
                    <select 
                      value={jenisSuratSiswa} 
                      onChange={(e) => setJenisSuratSiswa(e.target.value)}
                      className="w-full h-10 bg-blue-50/80 border border-blue-200 rounded-xl px-3 font-bold text-blue-900 outline-none focus:border-blue-900 cursor-pointer shadow-2xs text-xs"
                    >
                      <option value="AKTIF">Surat Keterangan Aktif Siswa</option>
                      <option value="MUTASI">Surat Keterangan Pindah / Mutasi</option>
                      <option value="LULUS">Surat Keterangan Lulus (SKL)</option>
                      <option value="ALUMNI">Surat Keterangan Pernah Bersekolah / Alumni</option>
                    </select>
                  )}

                  {targetSurat === 'GURU' && (
                    <select 
                      value={jenisSuratGuru} 
                      onChange={(e) => setJenisSuratGuru(e.target.value)}
                      className="w-full h-10 bg-blue-50/80 border border-blue-200 rounded-xl px-3 font-bold text-blue-900 outline-none focus:border-blue-900 cursor-pointer shadow-2xs text-xs"
                    >
                      <option value="SURAT_TUGAS">Surat Tugas Kedinasan Guru (MGMP / MGBK / Pelatihan / Lomba)</option>
                      <option value="AKTIF_MENGAJAR">Surat Keterangan Aktif Mengajar</option>
                    </select>
                  )}

                  {targetSurat === 'KELAS' && (
                    <select 
                      value={jenisSuratKelas} 
                      onChange={(e) => setJenisSuratKelas(e.target.value)}
                      className="w-full h-10 bg-blue-50/80 border border-blue-200 rounded-xl px-3 font-bold text-blue-900 outline-none focus:border-blue-900 cursor-pointer shadow-2xs text-xs"
                    >
                      <option value="PSAT">Edaran Penilaian Sumatif Akhir Tahun (PSAT / PAS)</option>
                      <option value="PTS">Edaran Penilaian Tengah Semester (PTS)</option>
                      <option value="RAPAT_ORTU">Edaran Rapat Musyawarah Orang Tua / Wali</option>
                      <option value="PEMBAYARAN_SPP">Edaran Administrasi Keuangan / SPP</option>
                    </select>
                  )}
                </div>
              )}
            </div>

          </div>

          {/* FORM ISIAN KHUSUS SURAT TUGAS GURU */}
          {targetSurat === 'GURU' && jenisSuratGuru === 'SURAT_TUGAS' && (
            <div className="border-t border-slate-200 pt-3 space-y-3 bg-white p-4 rounded-xl border border-slate-200/80">
              <span className="text-[11px] text-blue-900 font-bold uppercase tracking-wider block flex items-center gap-1.5">
                <Edit3 size={14} /> RINCIAN TUGAS KEDINASAN GURU
              </span>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Kategori Jenis Kegiatan</label>
                  <select
                    value={kategoriTugas}
                    onChange={(e) => setKategoriTugas(e.target.value)}
                    className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-bold text-blue-900 text-xs cursor-pointer"
                  >
                    <option value="MGMP">📘 Musyawarah Guru Mata Pelajaran (MGMP)</option>
                    <option value="MGBK">💚 Musyawarah Guru Bimbingan Konseling (MGBK)</option>
                    <option value="WORKSHOP">💻 Workshop / Pelatihan Kurikulum & Pendidik</option>
                    <option value="LOMBA">🏆 Pendampingan Siswa Lomba / Olimpiade</option>
                    <option value="DINAS">🏛️ Rapat / Kegiatan Kedinasan Dinas Pendidikan</option>
                    <option value="CUSTOM">✏️ Input Manual Teks Keperluan Bebas</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Teks Untuk Keperluan (Di Surat)</label>
                  <div className="relative flex items-center">
                    <Tag className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={tugasKeperluan}
                      onChange={(e) => setTugasKeperluan(e.target.value)}
                      placeholder="Contoh: Kegiatan MGMP Matematika / Kegiatan MGBK"
                      className="w-full h-9 bg-white border border-slate-200 rounded-xl pl-8 pr-3 font-bold text-slate-800 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Hari / Tanggal Pelaksanaan</label>
                  <div className="relative flex items-center">
                    <Calendar className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={tugasHariTanggal}
                      onChange={(e) => setTugasHariTanggal(e.target.value)}
                      placeholder="Contoh: Selasa, 11 Agustus 2026"
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 font-semibold text-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Waktu Pelaksanaan</label>
                  <div className="relative flex items-center">
                    <Clock className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={tugasWaktu}
                      onChange={(e) => setTugasWaktu(e.target.value)}
                      placeholder="Contoh: 07.30 WIB - selesai"
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 font-medium text-slate-800 text-xs"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Tempat / Lokasi Kegiatan</label>
                  <div className="relative flex items-center">
                    <MapPin className="w-3.5 h-3.5 absolute left-3 text-slate-400 pointer-events-none" />
                    <input
                      type="text"
                      value={tugasTempat}
                      onChange={(e) => setTugasTempat(e.target.value)}
                      placeholder="Contoh: Aula SMA Bina Bangsa Sejahtera..."
                      className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl pl-8 pr-3 font-medium text-slate-800 text-xs"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* EDITOR DINAMIS EDARAN KELAS */}
          {targetSurat === 'KELAS' && (
            <div className="border-t border-slate-200 pt-3 space-y-3 bg-white p-4 rounded-xl border border-slate-200/80">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-[11px] text-blue-900 font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Edit3 size={14} /> EDITOR TEKS & POIN EDARAN
                </span>
                <button
                  type="button"
                  onClick={tambahPoinEdaran}
                  className="h-7 px-3 bg-blue-900 hover:bg-blue-950 text-white rounded-lg text-[10px] font-bold flex items-center gap-1 cursor-pointer border-none shadow-xs"
                >
                  <Plus size={12} /> Tambah Poin
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Judul Perihal Surat</label>
                  <input
                    type="text"
                    value={perihalEdaran}
                    onChange={(e) => setPerihalEdaran(e.target.value)}
                    className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg px-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Kalimat Salam / Pembuka</label>
                  <input
                    type="text"
                    value={pembukaEdaran}
                    onChange={(e) => setPembukaEdaran(e.target.value)}
                    className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg px-2.5 text-xs text-slate-800"
                  />
                </div>
              </div>

              <div className="space-y-2 pt-1">
                <label className="text-[10px] text-slate-500 font-bold uppercase block">Daftar Poin-Poin Edaran Berurut:</label>
                {poinEdaran.map((poin, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <span className="text-xs font-mono font-bold w-5 text-slate-400 text-right">{idx + 1}.</span>
                    <input
                      type="text"
                      value={poin}
                      onChange={(e) => updatePoinEdaran(idx, e.target.value)}
                      className="flex-1 h-8 bg-slate-50 border border-slate-200 rounded-lg px-2.5 text-xs text-slate-800"
                    />
                    <button
                      type="button"
                      onClick={() => hapusPoinEdaran(idx)}
                      className="text-rose-500 hover:text-rose-700 bg-transparent border-none cursor-pointer p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                NOMOR SURAT RESMI
              </label>
              <input 
                type="text" 
                readOnly
                value={nomorSuratResmi}
                className="w-full h-10 bg-slate-100 border border-slate-200 rounded-xl px-3 font-mono font-bold text-slate-800 outline-none text-xs" 
              />
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                TANGGAL PENETAPAN SURAT
              </label>
              <div className="relative flex items-center">
                <Calendar className="w-4 h-4 absolute left-3 text-slate-400 pointer-events-none" />
                <input 
                  type="date" 
                  value={tanggalSurat}
                  onChange={(e) => setTanggalSurat(e.target.value)}
                  className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-9 pr-3 font-medium text-slate-800 outline-none focus:border-blue-900 cursor-pointer shadow-2xs text-xs" 
                />
              </div>
            </div>

            <div>
              <label className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-1">
                STEMPEL & TTD DIGITAL
              </label>
              <button
                type="button"
                onClick={() => setUseTtdStempel(!useTtdStempel)}
                className={`w-full h-10 px-3 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer ${
                  useTtdStempel ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-500'
                }`}
              >
                <span>{useTtdStempel ? 'Digital (Aktif)' : 'Basah (Kosong)'}</span>
                {useTtdStempel ? <CheckSquare size={16} /> : <Square size={16} />}
              </button>
            </div>
          </div>

        </div>

      </div>

      {/* TARGET PRINT AREA KERTAS A4 REAL */}
      <div id="surat-printable" className="max-w-[210mm] min-h-[297mm] mx-auto bg-white p-10 md:p-14 shadow-xl font-surat text-slate-900 text-left">
        
        {/* KOP SURAT RESMI */}
        <KopSuratResmi />

        {/* FORMAT 1: SURAT TUGAS GURU (PRESISI 1 ATAU 2 GURU DALAM 1 LEMBAR) */}
        {targetSurat === 'GURU' && jenisSuratGuru === 'SURAT_TUGAS' ? (
          <>
            <div className="text-center my-6 space-y-1 font-surat">
              <h2 className="text-base font-bold uppercase tracking-wider m-0 font-surat underline">
                SURAT TUGAS
              </h2>
              <p className="text-xs font-mono text-slate-900 m-0">
                Nomor: {nomorSuratResmi}
              </p>
            </div>

            <div className="text-xs md:text-sm leading-relaxed space-y-3.5 text-justify mt-6 font-surat">
              <p className="m-0 font-surat">Yang bertanda tangan dibawah ini:</p>

              {/* DATA KEPALA SEKOLAH */}
              <table className="w-full ml-2 font-surat border-collapse">
                <tbody>
                  <tr className="align-top">
                    <td className="w-28 py-0.5">1. Nama</td>
                    <td className="w-3 py-0.5">:</td>
                    <td className="py-0.5 font-bold">{namaKepsek}</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5">2. Jabatan</td>
                    <td className="py-0.5">:</td>
                    <td className="py-0.5">Kepala Sekolah</td>
                  </tr>
                  <tr className="align-top">
                    <td className="py-0.5">3. Unit kerja</td>
                    <td className="py-0.5">:</td>
                    <td className="py-0.5 uppercase">{settings?.nama_sekolah || 'SMA Cendekia Nusantara'}</td>
                  </tr>
                </tbody>
              </table>

              <p className="m-0 pt-2 font-surat">Dengan ini menugaskan kepada :</p>

              {/* DUA FORMAT: MULTI-GURU (2 GURU) ATAU TUNGGAL (1 GURU) */}
              {selectedTeacher2 ? (
                <table className="w-full ml-2 font-surat border-collapse">
                  <tbody>
                    <tr className="align-top">
                      <td className="w-32 py-1">1. Nama / Jabatan</td>
                      <td className="w-3 py-1">:</td>
                      <td className="py-1">
                        <ol className="list-decimal pl-4 m-0 space-y-1.5 font-surat">
                          <li>
                            <span className="font-bold uppercase">{selectedTeacher?.nama || selectedTeacher?.name || selectedTeacher?.full_name || 'M. Taufik, S.Pd'}</span> — ({selectedTeacher?.mapel || selectedTeacher?.jabatan || selectedTeacher?.role || 'Guru BK'})
                          </li>
                          <li>
                            <span className="font-bold uppercase">{selectedTeacher2?.nama || selectedTeacher2?.name || selectedTeacher2?.full_name}</span> — ({selectedTeacher2?.mapel || selectedTeacher2?.jabatan || selectedTeacher2?.role || 'Guru'})
                          </li>
                        </ol>
                      </td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">2. Untuk keperluan</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-bold">{tugasKeperluan}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">3. Hari/Tanggal</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{tugasHariTanggal}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">4. Waktu</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{tugasWaktu}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">5. Tempat</td>
                      <td className="py-1">:</td>
                      <td className="py-1 leading-normal">{tugasTempat}</td>
                    </tr>
                  </tbody>
                </table>
              ) : (
                <table className="w-full ml-2 font-surat border-collapse">
                  <tbody>
                    <tr className="align-top">
                      <td className="w-32 py-1">1. Nama</td>
                      <td className="w-3 py-1">:</td>
                      <td className="py-1 font-bold uppercase">{selectedTeacher?.nama || selectedTeacher?.name || selectedTeacher?.full_name || 'M. Taufik, S.Pd'}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">2. Jabatan</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{selectedTeacher?.mapel || selectedTeacher?.jabatan || selectedTeacher?.role || 'Guru BK'}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">3. Untuk keperluan</td>
                      <td className="py-1">:</td>
                      <td className="py-1 font-bold">{tugasKeperluan}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">4. Hari/Tanggal</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{tugasHariTanggal}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">5. Waktu</td>
                      <td className="py-1">:</td>
                      <td className="py-1">{tugasWaktu}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-1">6. Tempat</td>
                      <td className="py-1">:</td>
                      <td className="py-1 leading-normal">{tugasTempat}</td>
                    </tr>
                  </tbody>
                </table>
              )}

              <p className="m-0 pt-4 font-surat">
                Demikian surat ini dibuat untuk dapat dipergunakan sebagaimana mestinya.
              </p>
            </div>
          </>
        ) : targetSurat === 'KELAS' ? (
          /* FORMAT 2: SURAT EDARAN PER KELAS */
          <>
            <div className="grid grid-cols-12 gap-2 my-6 text-xs md:text-sm font-surat leading-snug">
              <div className="col-span-7 font-surat">
                <table className="w-full border-collapse font-surat">
                  <tbody>
                    <tr className="align-top">
                      <td className="w-20 py-0.5 underline">Nomor</td>
                      <td className="w-3 py-0.5">:</td>
                      <td className="py-0.5 font-mono">{nomorSuratResmi}</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-0.5 underline">Lampiran</td>
                      <td className="py-0.5">:</td>
                      <td className="py-0.5">-</td>
                    </tr>
                    <tr className="align-top">
                      <td className="py-0.5 underline">Perihal</td>
                      <td className="py-0.5">:</td>
                      <td className="py-0.5 font-bold underline leading-tight">
                        {perihalEdaran}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="col-span-5 pl-4 font-surat">
                <p className="m-0 underline font-normal">Kepada Yth</p>
                <p className="m-0 font-bold">Bapak/Ibu Orang Tua/Wali Murid</p>
                <p className="m-0 font-bold">{getKelasDisplay()}</p>
                <p className="m-0 mt-1">Di</p>
                <p className="m-0 pl-10 underline font-normal">Tempat</p>
              </div>
            </div>

            <div className="text-xs md:text-sm font-surat leading-relaxed space-y-3.5 text-justify mt-6">
              <p className="m-0 font-bold italic">Assalamu’alaikum Wr. Wb.</p>
              <p className="m-0 leading-relaxed font-surat">{pembukaEdaran}</p>
              <p className="m-0 leading-relaxed font-surat">{subIsiEdaran}</p>

              {poinEdaran.length > 0 && (
                <ol className="list-decimal pl-6 my-2 space-y-1 font-surat">
                  {poinEdaran.map((poin, idx) => (
                    <li key={idx} className="pl-1 leading-snug font-surat">
                      {poin}
                    </li>
                  ))}
                </ol>
              )}

              <p className="m-0 leading-relaxed font-surat">{penutupEdaran}</p>
              <p className="m-0 leading-relaxed font-surat">
                Demikian pemberitahuan ini kami sampaikan. Atas perhatian dan kerjasamanya kami ucapkan banyak terima kasih. <span className="font-bold italic">Wassalamu'alaikum Wr. Wb</span>
              </p>
            </div>
          </>
        ) : (
          /* FORMAT 3: SURAT INDIVIDUAL UMUM */
          <>
            <div className="text-center my-6 space-y-1 font-surat">
              <h2 className="text-base font-bold uppercase underline tracking-wider m-0 font-surat">
                {judulSurat}
              </h2>
              <p className="text-xs font-mono text-slate-800 m-0">
                Nomor: {nomorSuratResmi}
              </p>
            </div>

            <div className="text-xs md:text-sm leading-relaxed space-y-4 text-justify mt-8 font-surat">
              <p className="m-0 whitespace-pre-line font-surat">
                {paragrafPembuka}
              </p>

              {targetSurat === 'SISWA' && (
                <table className="w-full ml-6 my-4 text-xs md:text-sm border-collapse font-surat">
                  <tbody>
                    <tr>
                      <td className="w-40 py-1 font-semibold">Nama Lengkap Siswa</td>
                      <td className="w-2">:</td>
                      <td className="font-bold uppercase">{selectedStudent?.name || selectedStudent?.nama || '......................................................'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">NISN / NIK</td>
                      <td>:</td>
                      <td className="font-mono">{selectedStudent?.nisn || '......................................................'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">Kelas / Status</td>
                      <td>:</td>
                      <td className="uppercase">{selectedStudent?.class || selectedStudent?.kelas || '......................................................'}</td>
                    </tr>
                  </tbody>
                </table>
              )}

              {targetSurat === 'GURU' && (
                <table className="w-full ml-6 my-4 text-xs md:text-sm border-collapse font-surat">
                  <tbody>
                    <tr>
                      <td className="w-40 py-1 font-semibold">Nama Pendidik / Staff</td>
                      <td className="w-2">:</td>
                      <td className="font-bold uppercase">{selectedTeacher?.nama || selectedTeacher?.name || selectedTeacher?.full_name || '......................................................'}</td>
                    </tr>
                    <tr>
                      <td className="py-1 font-semibold">NIP / NUPTK</td>
                      <td>:</td>
                      <td className="font-mono">{selectedTeacher?.nip || selectedTeacher?.nuptk || '......................................................'}</td>
                    </tr>
                  </tbody>
                </table>
              )}

              <p className="m-0 whitespace-pre-line font-surat">
                {paragrafIsi}
              </p>

              <p className="m-0 whitespace-pre-line font-surat">
                {paragrafPenutup}
              </p>
            </div>
          </>
        )}

        {/* OVERLAY TTD & STEMPEL */}
        <div className="w-full flex flex-col items-end text-center mt-12 pr-4 font-surat">
          <div className="w-64 flex flex-col items-center relative font-surat">
            
            <p className="text-xs text-slate-900 font-normal leading-none mb-1 font-surat">
              {targetSurat === 'GURU' && jenisSuratGuru === 'SURAT_TUGAS' 
                ? `${formattedDateIndo}` 
                : `Bogor, ${formattedDateIndo}`}
            </p>

            <p className="text-xs text-slate-900 font-bold leading-none mb-1 font-surat">
              Kepala Sekolah
            </p>

            <div className="relative h-24 w-full flex items-center justify-center my-1">
              {useTtdStempel && (
                <>
                  <img 
                    src={stempelUrl} 
                    alt="Stempel Basah" 
                    crossOrigin="anonymous" 
                    className="w-35 h-30 object-contain absolute -left-2 -top-5 opacity-90 mix-blend-multiply z-10 pointer-events-none" 
                  />
                  <img 
                    src={ttdUrl} 
                    alt="TTD Kepsek" 
                    crossOrigin="anonymous" 
                    className="w-55 h-30 object-contain absolute right-5 -top-5 z-35 pointer-events-none" 
                  />
                </>
              )}
            </div>

            <p className="text-xs font-bold text-slate-900 uppercase underline decoration-slate-900 underline-offset-2 leading-none mt-1 z-30 font-surat">
              {namaKepsek}
            </p>

          </div>
        </div>

      </div>

    </div>
  );
}