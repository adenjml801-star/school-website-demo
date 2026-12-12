'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Printer, RefreshCw, Coins, Calendar, User, AlertCircle } from 'lucide-react';

interface SalarySummary {
  id: string | number;
  name: string;
  jabatan: string;
  totalTunjangan: number;
  totalPertemuan: number;
  totalTransport: number;
  totalJP: number;
  totalHonorJP: number;
  totalGaji: number;
}

export default function LaporanGajiPage() {
  const [rekap, setRekap] = useState<SalarySummary[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedMonth, setSelectedMonth] = useState<string>(
    () => (new Date().getMonth() + 1).toString().padStart(2, '0')
  );
  const [selectedYear, setSelectedYear] = useState<string>(
    () => new Date().getFullYear().toString()
  );

  const daftarBulan = [
    { value: '01', label: 'Januari' }, { value: '02', label: 'Februari' },
    { value: '03', label: 'Maret' }, { value: '04', label: 'April' },
    { value: '05', label: 'Mei' }, { value: '06', label: 'Juni' },
    { value: '07', label: 'Juli' }, { value: '08', label: 'Agustus' },
    { value: '09', label: 'September' }, { value: '10', label: 'Oktober' },
    { value: '11', label: 'November' }, { value: '12', label: 'Desember' }
  ];

  async function hitungGajiOtomatis() {
    setLoading(true);
    try {
      // 1. Mengambil master data pengajar/staf langsung dari tabel utama 'users'
      const { data: teachers, error: tErr } = await queryUsersApi({ action: 'select', filters: { eq: { role: 'teacher' } }, order: { column: 'name', ascending: true } });
      
      if (tErr) throw tErr;

      // 2. Mengambil log data alokasi beban mengajar guru harian
      const { data: schedules, error: sErr } = await supabase
        .from('teacher_schedules')
        .select('teacher_id');
        
      if (sErr) throw sErr;

      // 3. Menghitung kalkulasi range penarikan data 1 bulan penuh
      const yearNum = parseInt(selectedYear);
      const monthNum = parseInt(selectedMonth);
      const lastDayInMonth = new Date(yearNum, monthNum, 0).getDate();

      const startDay = `${selectedYear}-${selectedMonth}-01`;
      const endDay = `${selectedYear}-${selectedMonth}-${String(lastDayInMonth).padStart(2, '0')}`;

      // 4. Tarik log presensi realtime guru via teacher_id relasional
      const { data: attendanceData, error: aErr } = await supabase
        .from('staff_attendance')
        .select('teacher_id, status, date')
        .gte('date', startDay)
        .lte('date', endDay);

      if (aErr) throw aErr;

      if (teachers) {
        const kalkulasiFinal: SalarySummary[] = teachers.map(t => {
          const namaGuru = t.name.toUpperCase();
          const posisiJabatan = t.position || 'Guru Mata Pelajaran';
          const posUpper = posisiJabatan.toUpperCase();
          const kelasWali = t.homeroom_class;
          
          let totalTunjangan = 0;

          // A. HITUNG TUNJANGAN STRUKTURAL UTAMA BERDASARKAN ATRIBUT JABATAN RESMI
          if (posUpper.includes('KEPALA SEKOLAH') && !posUpper.includes('WAKIL')) {
            totalTunjangan += 3500000; // Murni Kepala Sekolah Rp 3.500.000
          } else if (posUpper.includes('BENDAHARA')) {
            totalTunjangan += 2000000; // Bendahara Sekolah Rp 2.000.000
          } else if (posUpper.includes('TATA USAHA') || posUpper.includes('STAF TU')) {
            totalTunjangan += 500000; // Tata Usaha Rp 500.000
          } else if (posUpper.includes('KEBERSIHAN')) {
            totalTunjangan += 500000; // Kebersihan Rp 500.000
          } else if (posUpper.includes('KURIKULUM')) {
            totalTunjangan += 300000; // Wakasek Kurikulum Rp 300.000
          } else if (posUpper.includes('KESISWAAN')) {
            totalTunjangan += 400000; // Wakasek Kesiswaan Rp 400.000
          } else if (posUpper.includes('SARPRAS')) {
            totalTunjangan += 300000; // Wakasek Sarpras Rp 300.000
          } else if (posUpper.includes('HUMAS')) {
            totalTunjangan += 300000; // Wakasek Humas Rp 300.000
          } else if (posUpper.includes('OSIS') || namaGuru.includes('RESHTU')) {
            totalTunjangan += 650000;
          } else if (namaGuru.includes('YAYAN')) {
            totalTunjangan += 800000; 
          }

          // B. HITUNG TUNJANGAN TAMBAHAN WALI KELAS (STACKING)
          if (kelasWali && kelasWali !== 'Bukan Wali Kelas') {
            totalTunjangan += 100000; // Wali Kelas Rp 100.000
          }

          // C. PROTEKSI TRANSPORT HARIAN (HANYA UNTUK YANG HADIR SECARA FISIK)
          const logHadirValid = attendanceData?.filter(
            a => a.teacher_id === t.id && a.status === 'Hadir'
          ) || [];
          
          const totalPertemuan = logHadirValid.length;
          const totalTransport = totalPertemuan * 15000;

          // D. BEBAN MENGAJAR GURU (HONOR JP SEMAUNYA DENGAN SLOT JADWAL TERDAFTAR)
          const totalSlotJadwal = schedules?.filter(s => s.teacher_id === t.id).length || 0;
          const totalJP = totalSlotJadwal * 2 * 4; // Slot Terdaftar * 2 JP * 4 Minggu Efektif
          const totalHonorJP = totalJP * 6000;

          const grandTotal = totalTunjangan + totalTransport + totalHonorJP;

          let jabatanTeks = posisiJabatan;
          if (kelasWali && kelasWali !== 'Bukan Wali Kelas') {
            jabatanTeks = `${posisiJabatan} & Wali Kelas ${kelasWali}`;
          }

          return {
            id: t.id,
            name: t.name,
            jabatan: jabatanTeks,
            totalTunjangan,
            totalPertemuan,
            totalTransport,
            totalJP,
            totalHonorJP,
            totalGaji: grandTotal
          };
        });

        setRekap(kalkulasiFinal);
      }
    } catch (err: any) {
      console.error("Gagal melakukan sinkronisasi perhitungan gaji terintegrasi:", err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    hitungGajiOtomatis();
  }, [selectedMonth, selectedYear]);

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto bg-slate-50/60 min-h-screen text-slate-800 antialiased select-none font-normal print:p-0 print:bg-white text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
        
        @media print {
          body, main, div, table { background: #ffffff !important; color: #000000 !important; }
          .print\\:hidden { display: none !important; }
          .print-border-none { border: none !important; box-shadow: none !important; border-radius: 0 !important; }
        }
      `}} />

      {/* PANEL BAR KONTROL UTAMA */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200/60 pb-4 text-left print:hidden">
        <div className="space-y-0.5">
          <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
            <Coins className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Rekap Laporan Pembukuan Gaji Guru & Staff
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Sistem KBM Terpadu: Penarikan data absensi `staff_attendance` relasional berdasarkan index penugasan resmi.
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 font-normal">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 bg-white border border-slate-200 text-slate-700 rounded-lg px-2.5 text-xs font-normal focus:outline-none cursor-pointer outline-none shadow-3xs"
          >
            {daftarBulan.map(b => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="h-9 bg-white border border-slate-200 text-slate-700 rounded-lg px-2.5 text-xs font-normal focus:outline-none cursor-pointer outline-none shadow-3xs"
          >
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>

          <button 
            type="button"
            onClick={hitungGajiOtomatis}
            className="border border-slate-200 bg-white h-9 px-3 rounded-lg hover:bg-slate-50 transition text-slate-600 flex items-center gap-1.5 cursor-pointer text-xs font-normal shadow-3xs outline-none"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} /> <span>Refresh Log</span>
          </button>
          
          <button 
            type="button"
            onClick={() => window.print()}
            className="bg-slate-950 hover:bg-slate-800 text-white h-9 px-4 rounded-lg flex items-center gap-1.5 transition cursor-pointer text-xs font-normal shadow-3xs border-none outline-none"
          >
            <Printer size={13}/> <span>Cetak Laporan</span>
          </button>
        </div>
      </div>

      {/* NOTIFIKASI INFORMASI REGULASI GAJI & CUTOFF DANA */}
      <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl flex flex-col gap-1.5 text-xs text-slate-400 font-normal leading-relaxed text-left mt-4 print:mt-2">
        <div className="flex items-center gap-2">
          <AlertCircle size={15} className="text-slate-500 shrink-0" />
          <span className="text-slate-900 font-normal uppercase tracking-wide">Ketentuan Aturan Finansial Pembukuan</span>
        </div>
        <p className="m-0 leading-normal pl-5">
          1. 📅 <strong>Jadwal Penggajian:</strong> Pencairan dana payroll netto dilakukan secara serentak pada **Tanggal 05 awal bulan** berikutnya.<br />
          2. 🚗 <strong>Proteksi Transport Harian:</strong> Tunjangan transport bersih sebesar <span className="text-slate-900">Rp 15.000 / Hari</span> hanya dihitung dari presensi dengan status **[Hadir]**. Status Izin, Sakit, Cuti, atau Alpa otomatis hangus dari kalkulasi.
        </p>
      </div>

      {/* VIEW UTAMA TABEL REKAPITULASI DANA */}
      {loading ? (
        <div className="text-center py-20 text-slate-400 text-xs font-normal bg-white border border-slate-200/60 rounded-2xl shadow-3xs mt-5 animate-in fade-in">
          <RefreshCw size={15} className="animate-spin mx-auto mb-2 text-slate-400" />
          <p className="m-0">Menghitung realtime rekap absensi log pengajar dan hitungan jam honor mengajar...</p>
        </div>
      ) : (
        <div className="border border-slate-200/60 rounded-2xl overflow-hidden shadow-3xs bg-white mt-5 print-border-none">
          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left border-collapse min-w-[950px] font-normal">
              <thead className="bg-slate-50 border-b border-slate-200/60 text-slate-500 font-normal uppercase tracking-wide text-[10px]">
                <tr>
                  <th className="p-3.5 pl-5 font-normal">Nama Tenaga Pendidik / Staff</th>
                  <th className="p-3.5 font-normal">Jabatan Resmi</th>
                  <th className="p-3.5 text-right font-normal">Tunj. Struktural</th>
                  <th className="p-3.5 text-center font-normal">Hari Hadir</th>
                  <th className="p-3.5 text-right font-normal">Transport Bersih</th>
                  <th className="p-3.5 text-center font-normal">Beban Mengajar</th>
                  <th className="p-3.5 text-right font-normal">Honor Sesi JP</th>
                  <th className="p-3.5 text-right font-normal pr-5 text-slate-900">Total Gaji Netto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                {rekap.length === 0 ? (
                  <tr>
                    <td colSpan={8} className="text-center py-14 text-slate-400 italic font-normal bg-white">
                      Belum ditemukan rekam data guru/staf mengajar aktif untuk periode parameter ini.
                    </td>
                  </tr>
                ) : (
                  rekap.map((g) => (
                    <tr key={g.id} className="hover:bg-slate-50/30 transition-colors font-normal">
                      <td className="p-3.5 pl-5 text-slate-900 uppercase font-normal flex items-center gap-2">
                        <User size={12} className="text-slate-300" /> {g.name}
                      </td>
                      <td className="p-3.5 text-slate-400 font-normal">{g.jabatan}</td>
                      <td className="p-3.5 text-right font-normal">Rp {g.totalTunjangan.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 text-center font-normal text-emerald-700 font-mono">{g.totalPertemuan} Hari</td>
                      <td className="p-3.5 text-right font-normal">Rp {g.totalTransport.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 text-center font-normal text-slate-400 font-mono">{g.totalJP} JP</td>
                      <td className="p-3.5 text-right font-normal">Rp {g.totalHonorJP.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 text-right font-normal pr-5 font-mono text-slate-950 font-normal text-xs bg-slate-50/20">
                        Rp {g.totalGaji.toLocaleString('id-ID')}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}