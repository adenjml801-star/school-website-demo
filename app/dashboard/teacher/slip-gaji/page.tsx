import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Printer, RefreshCw, Coins, 
  CheckCircle2, Loader2, Award, Bus, BookOpen, AlertCircle
} from 'lucide-react';

interface PersonalPayrollDetail {
  id: string | number;
  name: string;
  jabatan: string;
  position: string;
  homeroom_class?: string;
  totalTunjangan: number;
  totalPertemuan: number;
  totalTransport: number;
  totalJP: number;
  totalHonorJP: number;
  totalGaji: number;
  attendanceLogs: { date: string; status: string }[];
}

export default function PersonalSlipGajiGuruPage() {
  const schoolCfg = useSchoolSettings();
  const [payroll, setPayroll] = useState<PersonalPayrollDetail | null>(null);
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

  async function hitungGajiPersonal() {
    setLoading(true);
    try {
      // 1. Ambil identitas sesi login dari localStorage
      const sessionData = localStorage.getItem('teacher') || localStorage.getItem('user') || localStorage.getItem('admin');
      const activeUser = sessionData ? JSON.parse(sessionData) : null;

      if (!activeUser) {
        setLoading(false);
        return;
      }

      // 2. Query master data pengajar/staf dari tabel 'users' secara aman tanpa terkendala koma pada gelar
      let userQuery = supabase
        .from('users')
        .select('id, name, position, homeroom_class, role');

      if (activeUser.id) {
        userQuery = userQuery.eq('id', activeUser.id);
      } else if (activeUser.name) {
        userQuery = userQuery.ilike('name', `%${activeUser.name}%`);
      }

      const { data: userData, error: uErr } = await userQuery.maybeSingle();

      if (uErr) throw uErr;

      const currentTeacher = userData || activeUser;
      const teacherId = currentTeacher.id;

      // 3. Mengambil log data alokasi beban mengajar guru (teacher_schedules)
      const { data: schedules, error: sErr } = await supabase
        .from('teacher_schedules')
        .select('teacher_id')
        .eq('teacher_id', teacherId);
        
      if (sErr) throw sErr;

      // 4. Perhitungan range tanggal 1 bulan penuh
      const yearNum = parseInt(selectedYear);
      const monthNum = parseInt(selectedMonth);
      const lastDayInMonth = new Date(yearNum, monthNum, 0).getDate();

      const startDay = `${selectedYear}-${selectedMonth}-01`;
      const endDay = `${selectedYear}-${selectedMonth}-${String(lastDayInMonth).padStart(2, '0')}`;

      // 5. Tarik log presensi realtime dari staff_attendance
      const { data: attendanceData, error: aErr } = await supabase
        .from('staff_attendance')
        .select('teacher_id, status, date')
        .eq('teacher_id', teacherId)
        .gte('date', startDay)
        .lte('date', endDay);

      if (aErr) throw aErr;

      // 6. HITUNG KALKULASI FINANSIAL DENGAN LOGIKA TERBARU
      const namaGuru = String(currentTeacher.name || '').toUpperCase();
      const posisiJabatan = currentTeacher.position || 'Guru Mata Pelajaran';
      const posUpper = posisiJabatan.toUpperCase();
      const kelasWali = currentTeacher.homeroom_class;
      
      let totalTunjangan = 0;

      // A. TUNJANGAN STRUKTURAL UTAMA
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

      // B. TUNJANGAN WALI KELAS (STACKABLE)
      if (kelasWali && kelasWali !== 'Bukan Wali Kelas') {
        totalTunjangan += 100000; // Wali Kelas Rp 100.000
      }

      // C. TRANSPORT HARIAN (Rp 15.000 / Hari Hadir)
      const logHadirValid = attendanceData?.filter(a => a.status === 'Hadir') || [];
      const totalPertemuan = logHadirValid.length;
      const totalTransport = totalPertemuan * 15000;

      // D. HONOR JP (Slot * 2 JP * 4 Minggu * Rp 6.000)
      const totalSlotJadwal = schedules?.length || 0;
      const totalJP = totalSlotJadwal * 2 * 4;
      const totalHonorJP = totalJP * 6000;

      const grandTotal = totalTunjangan + totalTransport + totalHonorJP;

      let jabatanTeks = posisiJabatan;
      if (kelasWali && kelasWali !== 'Bukan Wali Kelas') {
        jabatanTeks = `${posisiJabatan} & Wali Kelas ${kelasWali}`;
      }

      setPayroll({
        id: teacherId,
        name: currentTeacher.name,
        position: posisiJabatan,
        homeroom_class: kelasWali,
        jabatan: jabatanTeks,
        totalTunjangan,
        totalPertemuan,
        totalTransport,
        totalJP,
        totalHonorJP,
        totalGaji: grandTotal,
        attendanceLogs: logHadirValid
      });

    } catch (err: any) {
      console.error("Gagal memuat slip gaji personal:", err.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    hitungGajiPersonal();
  }, [selectedMonth, selectedYear]);

  const namaBulanTeks = daftarBulan.find(b => b.value === selectedMonth)?.label || 'Bulan';

  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto bg-slate-50/60 min-h-screen text-slate-800 antialiased select-none font-normal print:p-0 print:bg-white text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
        
        @media print {
          body, main, div, table { background: #ffffff !important; color: #000000 !important; }
          .print\\:hidden { display: none !important; }
          .print-area { border: none !important; box-shadow: none !important; padding: 0 !important; margin: 0 !important; width: 100% !important; }
          @page { size: A4 portrait; margin: 10mm; }
        }
      `}} />

      {/* BILAH KONTROL */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-slate-200/60 pb-4 text-left print:hidden">
        <div className="space-y-0.5">
          <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
            <Coins className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Slip Gaji Personal Saya
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Rincian Realtime Berdasarkan Absensi & Beban Mengajar Terdaftar
          </p>
        </div>
        
        <div className="flex flex-wrap items-center gap-2 font-normal">
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="h-9 bg-white border border-slate-200 text-slate-700 rounded-lg px-2.5 text-xs font-normal focus:outline-none cursor-pointer shadow-3xs outline-none"
          >
            {daftarBulan.map(b => (
              <option key={b.value} value={b.value}>{b.label}</option>
            ))}
          </select>

          <select
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="h-9 bg-white border border-slate-200 text-slate-700 rounded-lg px-2.5 text-xs font-normal focus:outline-none cursor-pointer shadow-3xs outline-none"
          >
            <option value="2025">2025</option>
            <option value="2026">2026</option>
            <option value="2027">2027</option>
          </select>

          <button 
            type="button"
            onClick={hitungGajiPersonal}
            className="border border-slate-200 bg-white h-9 px-3 rounded-lg hover:bg-slate-50 transition text-slate-600 flex items-center gap-1.5 cursor-pointer text-xs font-normal shadow-3xs outline-none"
          >
            <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
            <span>Segarkan</span>
          </button>
          
          <button 
            type="button"
            onClick={() => window.print()}
            className="bg-slate-950 hover:bg-slate-800 text-white h-9 px-4 rounded-lg flex items-center gap-1.5 transition cursor-pointer text-xs font-normal shadow-3xs border-none outline-none"
          >
            <Printer size={13}/>
            <span>Cetak Slip</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="text-center py-20 text-slate-400 text-xs font-normal bg-white border border-slate-200/60 rounded-2xl shadow-3xs mt-5">
          <Loader2 size={18} className="animate-spin mx-auto mb-2 text-slate-500" />
          <p className="m-0">Mengomputasi data slip gaji personal Anda...</p>
        </div>
      ) : payroll ? (
        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs p-6 md:p-10 space-y-6 mt-5 print-area">
          
          {/* KOP SURAT */}
          <div className="border-b-2 border-slate-900 pb-2 text-center">
            <img 
              src={schoolCfg.kop_surat_url || "/logo/kop.png"} 
              alt="Kop Surat Resmi SMA Cendekia Nusantara" 
              className="w-full max-h-28 object-contain mx-auto"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <div className="mt-2">
              <h2 className="text-sm font-black uppercase tracking-widest text-slate-900 m-0">
                SLIP GAJI & HONORARIUM PEGAWAI / TENAGA PENDIDIK
              </h2>
              <p className="text-xs font-bold text-slate-600 uppercase m-0 mt-0.5">
                PERIODE: {namaBulanTeks} {selectedYear}
              </p>
            </div>
          </div>

          {/* BIODATA */}
          <div className="grid grid-cols-2 gap-4 text-xs bg-slate-50 p-4 rounded-xl border border-slate-200">
            <div className="space-y-1.5">
              <div className="flex">
                <span className="w-28 text-slate-500 font-normal">Nama Pegawai</span>
                <span className="font-normal text-slate-900">: {payroll.name}</span>
              </div>
              <div className="flex">
                <span className="w-28 text-slate-500 font-normal">Status/Role</span>
                <span className="font-normal text-slate-700">: Tenaga Pendidik / Staff</span>
              </div>
            </div>
            <div className="space-y-1.5">
              <div className="flex">
                <span className="w-28 text-slate-500 font-normal">Jabatan Resmi</span>
                <span className="font-normal text-slate-900">: {payroll.jabatan}</span>
              </div>
              <div className="flex">
                <span className="w-28 text-slate-500 font-normal">Jadwal Terdaftar</span>
                <span className="font-normal text-slate-700">: {payroll.totalJP / 8} Slot Sesi Mengajar</span>
              </div>
            </div>
          </div>

          {/* TABEL PERHITUNGAN */}
          <div className="space-y-3">
            <h3 className="text-xs font-normal uppercase tracking-wider text-slate-800 m-0 flex items-center gap-2 border-b border-slate-200 pb-2">
              <CheckCircle2 size={14} className="text-slate-700" /> Rincian Komponen Penerimaan
            </h3>

            <table className="w-full text-xs text-left border-collapse font-normal">
              <thead>
                <tr className="bg-slate-50 text-slate-500 border-b border-slate-200 font-normal uppercase text-[10px]">
                  <th className="p-3">Rincian Komponen</th>
                  <th className="p-3 text-center">Volume / Beban</th>
                  <th className="p-3 text-right">Tarif Satuan</th>
                  <th className="p-3 text-right pr-4">Subtotal</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                
                {/* 1. TUNJANGAN STRUKTURAL */}
                <tr>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <Award size={13} className="text-slate-400" />
                      <span>Tunjangan Struktural & Tugas Tambahan</span>
                    </div>
                  </td>
                  <td className="p-3 text-center font-mono">1 Sesi</td>
                  <td className="p-3 text-right font-mono">Rp {payroll.totalTunjangan.toLocaleString('id-ID')}</td>
                  <td className="p-3 text-right font-mono pr-4">Rp {payroll.totalTunjangan.toLocaleString('id-ID')}</td>
                </tr>

                {/* 2. TRANSPORT HARIAN */}
                <tr>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <Bus size={13} className="text-slate-400" />
                      <span>Transport Harian (Presensi Status Hadir)</span>
                    </div>
                  </td>
                  <td className="p-3 text-center font-mono">{payroll.totalPertemuan} Hari</td>
                  <td className="p-3 text-right font-mono">Rp 15.000</td>
                  <td className="p-3 text-right font-mono pr-4">Rp {payroll.totalTransport.toLocaleString('id-ID')}</td>
                </tr>

                {/* 3. HONOR JP */}
                <tr>
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <BookOpen size={13} className="text-slate-400" />
                      <span>Honor Sesi Mengajar JP (4 Minggu Efektif)</span>
                    </div>
                  </td>
                  <td className="p-3 text-center font-mono">{payroll.totalJP} JP</td>
                  <td className="p-3 text-right font-mono">Rp 6.000</td>
                  <td className="p-3 text-right font-mono pr-4">Rp {payroll.totalHonorJP.toLocaleString('id-ID')}</td>
                </tr>

              </tbody>
            </table>
          </div>

          {/* TOTAL TAKEN HOME PAY */}
          <div className="bg-slate-950 text-white p-5 rounded-xl flex items-center justify-between">
            <div>
              <span className="text-[10px] font-normal uppercase text-slate-400 tracking-wider block">
                Total Gaji Netto Diterima
              </span>
              <span className="text-[10px] text-slate-300 font-normal block mt-0.5">
                Transfer Serentak Tanggal 05 {daftarBulan.find(b => b.value === String((parseInt(selectedMonth) % 12) + 1).padStart(2, '0'))?.label}
              </span>
            </div>
            <div className="text-xl font-mono text-white">
              Rp {payroll.totalGaji.toLocaleString('id-ID')}
            </div>
          </div>

          {/* LOG LAMPIRAN TANGGAL HADIR */}
          <div className="pt-2">
            <p className="text-[10px] font-normal text-slate-400 uppercase tracking-wider mb-2">
              Lampiran Log Kehadiran Fisik ({payroll.totalPertemuan} Hari Hadir):
            </p>
            <div className="flex flex-wrap gap-1.5">
              {payroll.attendanceLogs.length === 0 ? (
                <span className="text-xs text-slate-400 italic font-normal">Tidak ada catatan kehadiran fisik berstatus [Hadir] pada bulan ini.</span>
              ) : (
                payroll.attendanceLogs.map((r, i) => (
                  <span 
                    key={i} 
                    className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-700 text-[10px] rounded font-mono"
                  >
                    {r.date}
                  </span>
                ))
              )}
            </div>
          </div>

          {/* SIGNATURE */}
          <div className="pt-8 grid grid-cols-2 text-center text-xs text-slate-700 font-normal">
            <div>
              <p className="m-0 font-normal">Penerima,</p>
              <div className="h-16"></div>
              <p className="font-normal text-slate-900 underline m-0">{payroll.name}</p>
            </div>
            <div>
              <p className="m-0 font-normal">Bendahara Sekolah,</p>
              <div className="h-16"></div>
              <p className="font-normal text-slate-900 underline m-0">Luthfina, S.E</p>
            </div>
          </div>

        </div>
      ) : (
        <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 text-slate-400 text-xs mt-5">
          <AlertCircle className="mx-auto mb-2 text-slate-400" size={20} />
          Sesi akun pengguna tidak ditemukan. Silakan login kembali.
        </div>
      )}

    </div>
  );
}