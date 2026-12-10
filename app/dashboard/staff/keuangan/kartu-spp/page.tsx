'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useSchoolSettings } from '@/hooks/use-school-settings';
import { KopSuratResmi } from '@/components/kop-surat-resmi';
import { 
  Printer, Search, ChevronDown, X, CreditCard, CheckSquare, Square, Users, User, Calendar
} from 'lucide-react';

const BULAN_AKADEMIK = [
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni'
];

const JENIS_ADMINISTRASI_LIST = [
  { key: 'PTS Semester 1', defaultNominal: 125000 },
  { key: 'PAS', defaultNominal: 150000 },
  { key: 'PTS Semester 2', defaultNominal: 125000 },
  { key: 'PAT', defaultNominal: 150000 },
  { key: 'Raport', defaultNominal: 100000 },
  { key: 'Daftar Ulang', defaultNominal: 75000 },
  { key: 'Seragam Sekolah', defaultNominal: 150000 }
];

interface CardPrintItem {
  student: any;
  tahun: number;
  kelasKartu: string;
  nominalSpp: number;
  isTunggakan: boolean;
}

export default function KartuSPPPage() {
  const { settings } = useSchoolSettings();

  // TAHUN AJARAN AKTIF DEFAULT
  const currentYear = 2026;

  // STATE PILIHAN TAHUN CETAK
  const [selectedYear, setSelectedYear] = useState<number>(2026);

  // DATA INDUK
  const [students, setStudents] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState<boolean>(true);
  const [allSppPayments, setAllSppPayments] = useState<any[]>([]);
  const [allAdminPayments, setAllAdminPayments] = useState<any[]>([]);

  // MODE PRINT
  const [printMode, setPrintMode] = useState<'INDIVIDUAL' | 'KELAS'>('INDIVIDUAL');
  const [selectedClass, setSelectedClass] = useState<string>('XII');

  // SELEKSI SISWA & SEARCH
  const [selectedStudentId, setSelectedStudentId] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isDropdownOpen, setIsDropdownOpen] = useState<boolean>(false);

  // OPTION STEMPEL & TTD
  const [useTtdStempel, setUseTtdStempel] = useState<boolean>(true);

  // HELPER GRUP KELAS
  const dapatkanGrupKelas = (namaKelas: string): 'X' | 'XI' | 'XII' | 'LAINNYA' => {
    if (!namaKelas) return 'LAINNYA';
    const upper = String(namaKelas).toUpperCase().trim();
    if (upper.startsWith('XII')) return 'XII';
    if (upper.startsWith('XI')) return 'XI';
    if (upper.startsWith('X')) return 'X';
    return 'LAINNYA';
  };

  useEffect(() => {
    async function loadAllData() {
      setLoadingData(true);
      try {
        const [stRes, sppRes, admRes] = await Promise.all([
          supabase.from('student').select('*').neq('class', 'ALUMNI').order('name', { ascending: true }),
          supabase.from('spp_payments').select('*'),
          supabase.from('admin_payments').select('*')
        ]);

        if (stRes.data) setStudents(stRes.data);
        if (sppRes.data) setAllSppPayments(sppRes.data);
        if (admRes.data) setAllAdminPayments(admRes.data);
      } catch (err) {
        console.error('Error load data:', err);
      } finally {
        setLoadingData(false);
      }
    }
    loadAllData();
  }, []);

  const handlePrint = () => {
    window.print();
  };

  // GENERASI KARTU CETAK (EXACT 1 KARTU PER SISWA SESUAI TAHUN YANG DIPILIH)
  const targetCardsToPrint = React.useMemo(() => {
    let selectedStudentsList: any[] = [];
    if (printMode === 'INDIVIDUAL') {
      const found = students.find(s => String(s.id) === String(selectedStudentId));
      if (found) selectedStudentsList = [found];
    } else {
      if (selectedClass === 'SEMUA') selectedStudentsList = students;
      else selectedStudentsList = students.filter(s => dapatkanGrupKelas(s.class || s.kelas) === selectedClass);
    }

    const cards: CardPrintItem[] = [];

    selectedStudentsList.forEach(st => {
      const grupKelas = dapatkanGrupKelas(st.class || st.kelas);
      
      // Menentukan nominal standar SPP berdasarkan tahun/kelas (opsional)
      const nominal = selectedYear === 2024 ? 30000 : 50000;

      cards.push({
        student: st,
        tahun: selectedYear,
        kelasKartu: st.class || st.kelas || grupKelas,
        nominalSpp: nominal,
        isTunggakan: selectedYear < currentYear
      });
    });

    return cards;
  }, [printMode, selectedStudentId, selectedClass, students, selectedYear, currentYear]);

  const filteredStudents = students.filter(s => {
    const q = searchQuery.toLowerCase().trim();
    const nama = String(s.name || s.nama || '').toLowerCase();
    const nisn = String(s.nisn || '').toLowerCase();
    const kelas = String(s.class || s.kelas || '').toLowerCase();
    return nama.includes(q) || nisn.includes(q) || kelas.includes(q);
  });

  const selectedStudent = students.find(s => String(s.id) === String(selectedStudentId));

  const stempelUrl = settings?.stempel_url || '/logo/stempel.png';
  const ttdUrl = settings?.ttd_kepsek_url || '/logo/tandatangan.png';
  const namaKepsek = settings?.nama_kepsek || 'Drs. H. Ahmad Fauzan, S.Pd., M.Pd.';

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-900 select-none">
      
      {/* ATURAN CETAK PRESISI A4 */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          body {
            background: #ffffff !important;
            margin: 0 !important;
            padding: 0 !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          body * {
            visibility: hidden !important;
          }
          #printable-area, #printable-area * {
            visibility: visible !important;
          }
          #printable-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 210mm !important;
            margin: 0 !important;
            padding: 4mm 5mm !important;
            box-sizing: border-box !important;
          }
          .kartu-item {
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            height: 138mm !important;
            max-height: 138mm !important;
            margin-bottom: 5mm !important;
            border: 1px solid #000000 !important;
            box-sizing: border-box !important;
            overflow: hidden !important;
          }
          @page {
            size: A4 portrait;
            margin: 0;
          }
        }
      ` }} />

      {/* PANEL CONTROL OPERATOR */}
      <div className="max-w-[210mm] mx-auto mb-6 bg-white p-6 rounded-2xl border border-slate-200 shadow-3xs space-y-4 print:hidden text-left">
        <div className="flex justify-between items-center border-b pb-3 border-slate-100">
          <div>
            <h1 className="text-base font-bold text-slate-900 m-0 flex items-center gap-2">
              <CreditCard className="w-5 h-5 text-blue-900" /> CETAK KARTU SPP (1 A4 = 2 KARTU)
            </h1>
            <p className="text-xs text-slate-400 m-0 mt-0.5">Pilih tahun ajaran yang ingin dicetak tanpa duplikasi kartu.</p>
          </div>

          <button
            onClick={handlePrint}
            disabled={targetCardsToPrint.length === 0}
            className="h-10 px-5 bg-blue-900 hover:bg-blue-950 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold flex items-center gap-2 border-none cursor-pointer shadow-md transition-colors"
          >
            <Printer size={15} /> Cetak ({targetCardsToPrint.length} Kartu)
          </button>
        </div>

        {/* MODE SAKELAR */}
        <div className="flex bg-slate-100 p-1 rounded-xl gap-1">
          <button
            type="button"
            onClick={() => setPrintMode('INDIVIDUAL')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border-none ${
              printMode === 'INDIVIDUAL' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <User size={15} /> MODE INDIVIDUAL (PER ORANGAN)
          </button>
          <button
            type="button"
            onClick={() => setPrintMode('KELAS')}
            className={`flex-1 py-2 rounded-lg text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer border-none ${
              printMode === 'KELAS' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
            }`}
          >
            <Users size={15} /> MODE MASSAL (PER KELAS)
          </button>
        </div>

        {/* INPUT SELEKSI */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 text-xs">
          {printMode === 'INDIVIDUAL' ? (
            <div className="md:col-span-5">
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">CARI SISWA</label>
              <div className="relative">
                {selectedStudent ? (
                  <div className="w-full h-10 bg-blue-50 border border-blue-200 rounded-xl px-3 flex items-center justify-between">
                    <span className="font-bold text-blue-900 text-xs truncate">
                      {selectedStudent.name || selectedStudent.nama} — {selectedStudent.class || selectedStudent.kelas}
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
                        placeholder={loadingData ? "Memuat data siswa..." : "Ketik nama, NISN, atau kelas..."}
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
                                className="p-2.5 hover:bg-blue-50 cursor-pointer text-xs text-slate-700 flex items-center justify-between"
                              >
                                <p className="font-bold m-0 text-slate-900">{s.name || s.nama}</p>
                                <p className="text-[10px] text-slate-400 m-0">Kelas: {s.class || s.kelas || '-'} • NISN: {s.nisn || '-'}</p>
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
            <div className="md:col-span-5">
              <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">PILIH TARGET KELAS</label>
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3 font-bold text-slate-800 outline-none focus:border-blue-900 shadow-2xs text-xs cursor-pointer"
              >
                <option value="XII">Seluruh Kelas XII (Dua Belas)</option>
                <option value="XI">Seluruh Kelas XI (Sebelas)</option>
                <option value="X">Seluruh Kelas X (Sepuluh)</option>
                <option value="SEMUA">Semua Kelas (X, XI, XII)</option>
              </select>
            </div>
          )}

          {/* PILIHAN TAHUN AJARAN */}
          <div className="md:col-span-3">
            <label className="text-[10px] text-slate-400 font-bold uppercase block mb-1">TAHUN AJARAN</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              className="w-full h-10 bg-white border border-slate-200 rounded-xl px-3 font-bold text-slate-800 outline-none focus:border-blue-900 shadow-2xs text-xs cursor-pointer"
            >
              <option value={2026}>2026 / 2027 (Tahun Ini)</option>
              <option value={2025}>2025 / 2026</option>
              <option value={2024}>2024 / 2025</option>
            </select>
          </div>

          {/* OPTION STEMPEL & TTD */}
          <div className="md:col-span-4 flex items-end">
            <button
              type="button"
              onClick={() => setUseTtdStempel(!useTtdStempel)}
              className={`w-full h-10 px-3 rounded-xl border flex items-center justify-between text-xs font-semibold cursor-pointer ${
                useTtdStempel ? 'bg-blue-50 border-blue-200 text-blue-900' : 'bg-slate-50 border-slate-200 text-slate-500'
              }`}
            >
              <span>Stempel & TTD: {useTtdStempel ? 'Digital' : 'Basah'}</span>
              {useTtdStempel ? <CheckSquare size={16} /> : <Square size={16} />}
            </button>
          </div>
        </div>
      </div>

      {/* AREA CETAK PREVIEW A4 */}
      <div id="printable-area" className="max-w-[210mm] mx-auto space-y-4">
        {targetCardsToPrint.length === 0 ? (
          <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-xs text-slate-400 italic print:hidden">
            Silakan pilih siswa atau kelas untuk menampilkan preview kartu SPP...
          </div>
        ) : (
          targetCardsToPrint.map((card, idx) => {
            const st = card.student;

            // SINKRONISASI PEMBAYARAN BERDASARKAN ID SISWA DAN TAHUN SPESIFIK
            const currentSppList = allSppPayments.filter(
              p => String(p.student_id) === String(st.id) && Number(p.tahun) === card.tahun
            );
            const currentAdminList = allAdminPayments.filter(
              a => String(a.student_id) === String(st.id) && Number(a.tahun) === card.tahun
            );

            return (
              <div 
                key={`${st.id}_${card.tahun}_${idx}`} 
                className="kartu-item bg-white p-3 shadow-md border border-slate-900 rounded-xl font-sans text-slate-900 text-left box-border relative"
              >
                {/* KOP SURAT */}
                <KopSuratResmi />

                {/* JUDUL */}
                <div className="text-center my-1 relative">
                  <h2 className="text-[11px] font-extrabold uppercase tracking-wide underline m-0 leading-tight">
                    KARTU PEMBAYARAN SPP & ADMINISTRASI
                  </h2>
                  {card.isTunggakan && (
                    <span className="text-[8px] font-bold text-amber-700 bg-amber-50 border border-amber-200 px-1.5 py-0.5 rounded uppercase inline-block mt-0.5">
                      📜 KARTU TAHUN AJARAN {card.tahun}/{card.tahun + 1}
                    </span>
                  )}
                </div>

                {/* IDENTITAS SISWA */}
                <div className="grid grid-cols-12 text-[9px] font-semibold my-1 gap-y-0.5">
                  <div className="col-span-2 text-slate-700">Nama Siswa</div>
                  <div className="col-span-10 font-bold uppercase text-slate-900">
                    : {st.name || st.nama || '...................................................'}
                  </div>

                  <div className="col-span-2 text-slate-700">NIS / NISN</div>
                  <div className="col-span-10 font-mono font-bold text-slate-900">
                    : {st.nisn || st.nis || '...................................................'}
                  </div>

                  <div className="col-span-2 text-slate-700">Kelas</div>
                  <div className="col-span-10 font-bold uppercase text-slate-900">
                    : {card.kelasKartu}
                  </div>

                  <div className="col-span-2 text-slate-700">Tahun Ajaran</div>
                  <div className="col-span-10 font-bold text-slate-900">
                    : {card.tahun} / {card.tahun + 1}
                  </div>
                </div>

                {/* LAYOUT TABEL */}
                <div className="grid grid-cols-12 gap-2 my-1 text-[8.5px] items-start">
                  
                  {/* KOLOM KIRI: TABEL SPP */}
                  <div className="col-span-6">
                    <table className="w-full border-collapse border border-slate-900 text-center">
                      <thead>
                        <tr className="bg-slate-100 font-bold border-b border-slate-900 text-[8.5px]">
                          <th colSpan={4} className="border border-slate-900 py-0.5 px-1 text-left uppercase bg-slate-200">
                            Tabel Pembayaran Bulanan (SPP)
                          </th>
                        </tr>
                        <tr className="bg-slate-50 font-bold border-b border-slate-900 text-[8px]">
                          <th className="border border-slate-900 py-0.5 px-1 text-left w-16">Bulan</th>
                          <th className="border border-slate-900 py-0.5 px-1 w-10">Tgl</th>
                          <th className="border border-slate-900 py-0.5 px-1 w-16">Jmlah (Rp)</th>
                          <th className="border border-slate-900 py-0.5 px-1">Paraf</th>
                        </tr>
                      </thead>
                      <tbody>
                        {BULAN_AKADEMIK.map((bulan) => {
                          const pay = currentSppList.find(p => String(p.bulan).trim().toLowerCase() === bulan.trim().toLowerCase());
                          const isLunas = pay?.status === 'lunas';

                          return (
                            <tr key={bulan} className="border-b border-slate-900 h-3 text-[8px]">
                              <td className="border border-slate-900 py-0 px-1 text-left font-semibold">{bulan}</td>
                              <td className="border border-slate-900 py-0 px-0.5 font-mono text-[7px]">
                                {isLunas && pay?.tanggal_bayar ? new Date(pay.tanggal_bayar).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }) : ''}
                              </td>
                              <td className="border border-slate-900 py-0 px-0.5 text-right font-mono text-[7px] pr-1">
                                Rp {card.nominalSpp.toLocaleString('id-ID')}
                              </td>
                              <td className="border border-slate-900 py-0 px-0.5 font-mono text-[7px] font-bold text-slate-800">
                                {isLunas ? 'PARAF' : ''}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {/* CATATAN DI BAWAH TABEL SPP */}
                    <div className="text-slate-900 space-y-0.5 pt-2">
                      <p className="font-bold m-0 underline">Catatan:</p>
                      <p className="m-0">- Kartu ini harus dibawa setiap kali melakukan pembayaran.</p>
                      <p className="m-0">- Mohon disimpan dengan baik sebagai bukti resmi pembayaran.</p>
                    </div>
                  </div>

                  {/* KOLOM KANAN: TABEL ADMIN + TTD & STEMPEL */}
                  <div className="col-span-6">
                    <table className="w-full border-collapse border border-slate-900 text-center">
                      <thead>
                        <tr className="bg-slate-100 font-bold border-b border-slate-900 text-[8.5px]">
                          <th colSpan={4} className="border border-slate-900 py-0.5 px-1 text-left uppercase bg-slate-200">
                            Jenis Pembayaran Administrasi
                          </th>
                        </tr>
                        <tr className="bg-slate-50 font-bold border-b border-slate-900 text-[8px]">
                          <th className="border border-slate-900 py-0.5 px-1 text-left">Jenis Pembayaran</th>
                          <th className="border border-slate-900 py-0.5 px-1 w-10">Tgl</th>
                          <th className="border border-slate-900 py-0.5 px-1 w-16">Jmlah (Rp)</th>
                          <th className="border border-slate-900 py-0.5 px-1 w-10">Paraf</th>
                        </tr>
                      </thead>
                      <tbody>
                        {JENIS_ADMINISTRASI_LIST.map((item) => {
                          const admPay = currentAdminList.find(a => String(a.jenis_pembayaran).trim().toLowerCase() === item.key.trim().toLowerCase());
                          const isLunasAdm = admPay?.status === 'lunas';
                          const nominalVal = admPay?.nominal ? Number(admPay.nominal) : item.defaultNominal;

                          return (
                            <tr key={item.key} className="border-b border-slate-900 h-3 text-[8px]">
                              <td className="border border-slate-900 py-0 px-1 text-left font-semibold">{item.key}</td>
                              <td className="border border-slate-900 py-0 px-0.5 font-mono text-[7px]">
                                {isLunasAdm && admPay?.tanggal_bayar ? new Date(admPay.tanggal_bayar).toLocaleDateString('id-ID', { day: '2-digit', month: '2-digit' }) : ''}
                              </td>
                              <td className="border border-slate-900 py-0 px-0.5 text-right font-mono text-[7px] pr-0.5">
                                {nominalVal > 0 ? `Rp ${nominalVal.toLocaleString('id-ID')}` : ''}
                              </td>
                              <td className="border border-slate-900 py-0 px-0.5 font-mono text-[7px] font-bold text-slate-800">
                                {isLunasAdm ? 'PARAF' : ''}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>

                    {/* TTD & STEMPEL PRESISE */}
                    <div className="text-center relative pt-1">
                      <p className="text-[8.5px] text-slate-900 m-0 leading-tight">
                        Bogor, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                      </p>
                      <p className="text-[8.5px] font-bold text-slate-900 m-0 leading-tight">
                        Kepala Sekolah
                      </p>

                      <div className="relative h-9 w-36 mx-auto my-0.5">
                        {useTtdStempel && (
                          <>
                            <img 
                              src={stempelUrl} 
                              alt="Stempel Basah" 
                              className="w-[70px] h-[55px] object-contain absolute -left-2 -top-2 opacity-85 mix-blend-multiply pointer-events-none z-10" 
                            />
                            <img 
                              src={ttdUrl} 
                              alt="TTD Kepsek" 
                              className="w-[160px] h-[40px] object-contain absolute right-0 -top-1 pointer-events-none z-20" 
                            />
                          </>
                        )}
                      </div>

                      <p className="text-[8.5px] font-bold text-slate-900 uppercase underline m-0 leading-tight">
                        {namaKepsek}
                      </p>
                    </div>

                  </div>

                </div>

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}