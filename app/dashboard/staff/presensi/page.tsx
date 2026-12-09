'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Loader2, Users, Search, AlertTriangle, 
  QrCode
} from 'lucide-react';

const monthsList = [
  { value: '01', label: 'Januari' }, { value: '02', label: 'Februari' },
  { value: '03', label: 'Maret' }, { value: '04', label: 'April' },
  { value: '05', label: 'Mei' }, { value: '06', label: 'Juni' },
  { value: '07', label: 'Juli' }, { value: '08', label: 'Agustus' },
  { value: '09', label: 'September' }, { value: '10', label: 'Oktober' },
  { value: '11', label: 'November' }, { value: '12', label: 'Desember' },
];

const yearsList = ['2025', '2026', '2027'];

interface RekapRow {
  name: string;
  nisn: string;
  class: string;
  hadir: number;
  sakit: number;
  izin: number;
  alpa: number;
  datesList: string[];
}

interface DailyRow {
  name: string;
  nisn: string;
  class: string;
  status: string;
  notes: string;
}

export default function StaffRekapAbsenSiswa() {
  const [loading, setLoading] = useState(true);
  const [mode, setMode] = useState<'SISWA' | 'GURU'>('SISWA');
  const [viewType, setViewType] = useState<'HARIAN' | 'BULANAN'>('HARIAN');
  
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedMonth, setSelectedMonth] = useState('07');
  const [selectedYear, setSelectedYear] = useState('2026');
  const [selectedClass, setSelectedClass] = useState('ALL');
  const [classesList, setClassesList] = useState<string[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  
  const [rekapData, setRekapData] = useState<RekapRow[]>([]);
  const [dailyData, setDailyData] = useState<DailyRow[]>([]);
  
  const [barcodeInput, setBarcodeInput] = useState('');
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  useEffect(() => {
    async function initClassList() {
      const { data: classData } = await supabase
        .from('student')
        .select('class')
        .neq('class', 'ALUMNI');
        
      if (classData) {
        const uniqueClasses = Array.from(new Set(classData.map((s: any) => s.class).filter(Boolean)));
        setClassesList(uniqueClasses.sort() as string[]);
      }
    }
    initClassList();
  }, []);

  const fetchAndCalculateRekap = async () => {
    try {
      setLoading(true);
      const y = parseInt(selectedYear);
      const m = parseInt(selectedMonth);
      const lastDayInMonth = new Date(y, m, 0).getDate();

      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      const currentDay = now.getDate();

      let masterList: any[] = [];
      if (mode === 'SISWA') {
        const { data } = await supabase
          .from('student')
          .select('name, nisn, class')
          .neq('class', 'ALUMNI')
          .order('name', { ascending: true });
        masterList = data || [];
      } else {
        const { data } = await supabase
          .from('teachers')
          .select('name, id, jabatan')
          .order('name', { ascending: true });
        masterList = (data || []).map(t => ({ name: t.name, nisn: t.id, class: t.jabatan }));
      }

      let startDayNum = 1;
      if (y === 2026 && m === 7) {
        startDayNum = 13;
      }

      let endDayNum = lastDayInMonth;
      if (y > currentYear || (y === currentYear && m > currentMonth)) {
        endDayNum = 0;
      } else if (y === currentYear && m === currentMonth) {
        endDayNum = Math.min(currentDay, lastDayInMonth);
      }

      const activeSchoolDays: string[] = [];
      for (let d = startDayNum; d <= endDayNum; d++) {
        const dateObj = new Date(y, m - 1, d);
        const dayOfWeek = dateObj.getDay();
        if (dayOfWeek !== 0 && dayOfWeek !== 6) {
          const dateStr = `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
          activeSchoolDays.push(dateStr);
        }
      }

      const startDayStr = `${selectedYear}-${selectedMonth}-01`;
      const endDayStr = `${selectedYear}-${selectedMonth}-${String(lastDayInMonth).padStart(2, '0')}`;
      const roleQuery = mode === 'SISWA' ? 'student' : 'teacher';

      const { data: attData, error } = await supabase
        .from('attendance')
        .select('*')
        .eq('peran', roleQuery)
        .gte('date', startDayStr)
        .lte('date', endDayStr);

      if (error) throw error;

      const userAttendanceMap: { [nisn: string]: { [date: string]: string } } = {};

      (attData || []).forEach((row: any) => {
        const nisnKey = String(row.nisn || row.user_id || '').trim();
        if (!nisnKey) return;
        if (!userAttendanceMap[nisnKey]) {
          userAttendanceMap[nisnKey] = {};
        }
        if (row.date) {
          userAttendanceMap[nisnKey][row.date] = (row.status || '').toLowerCase();
        }
      });

      const calculatedRekap: RekapRow[] = masterList.map((m) => {
        const nisnKey = String(m.nisn).trim();
        const userLogs = userAttendanceMap[nisnKey] || {};

        let hadir = 0;
        let sakit = 0;
        let izin = 0;
        let alpa = 0;
        const datesList: string[] = [];

        activeSchoolDays.forEach((dateStr) => {
          const status = userLogs[dateStr];
          if (status) {
            if (status.includes('hadir')) {
              hadir++;
              datesList.push(dateStr);
            } else if (status.includes('sakit')) {
              sakit++;
            } else if (status.includes('izin')) {
              izin++;
            } else if (status.includes('alpa')) {
              alpa++;
            } else {
              alpa++;
            }
          } else {
            alpa++;
          }
        });

        Object.keys(userLogs).forEach((dateStr) => {
          if (!activeSchoolDays.includes(dateStr)) {
            const status = userLogs[dateStr];
            if (status.includes('hadir')) {
              hadir++;
              datesList.push(dateStr);
            } else if (status.includes('sakit')) {
              sakit++;
            } else if (status.includes('izin')) {
              izin++;
            } else if (status.includes('alpa')) {
              alpa++;
            }
          }
        });

        return {
          name: m.name,
          nisn: m.nisn,
          class: m.class || 'Reguler',
          hadir,
          sakit,
          izin,
          alpa,
          datesList: datesList.sort()
        };
      });

      setRekapData(calculatedRekap);
    } catch (err) {
      console.warn(err);
      setRekapData([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchDailyLogs = async () => {
    try {
      setLoading(true);
      let masterData: any[] = [];
      if (mode === 'SISWA') {
        const { data } = await supabase
          .from('student')
          .select('name, nisn, class')
          .neq('class', 'ALUMNI');
        masterData = data || [];
      } else {
        const { data } = await supabase.from('teachers').select('name, id, jabatan');
        masterData = (data || []).map(t => ({ name: t.name, nisn: t.id, class: t.jabatan }));
      }

      const roleQuery = mode === 'SISWA' ? 'student' : 'teacher';
      const { data: attToday } = await supabase
        .from('attendance')
        .select('*')
        .eq('date', selectedDate)
        .eq('peran', roleQuery);

      const combined: DailyRow[] = masterData.map((m) => {
        const matchingLog = (attToday || []).find(
          (a: any) => String(a.nisn).trim() === String(m.nisn).trim()
        );

        return {
          name: m.name,
          nisn: m.nisn,
          class: m.class,
          status: matchingLog ? matchingLog.status : 'Alpa',
          notes: matchingLog ? (matchingLog.notes || 'SISTEM') : 'BELUM_TERPANDU'
        };
      });

      setDailyData(combined);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (viewType === 'HARIAN') {
      fetchDailyLogs();
    } else {
      fetchAndCalculateRekap();
    }
  }, [selectedMonth, selectedYear, selectedDate, mode, viewType]);

  const handleUbahStatusManual = async (nisn: string, nama: string, kelas: string, statusBaru: string) => {
    setActionLoading(nisn);
    try {
      const roleQuery = mode === 'SISWA' ? 'student' : 'teacher';
      const { data: eksis } = await supabase
        .from('attendance')
        .select('id')
        .eq('nisn', nisn)
        .eq('date', selectedDate)
        .maybeSingle();

      if (eksis) {
        const { error } = await supabase
          .from('attendance')
          .update({ 
            status: statusBaru, 
            notes: 'DIVERIFIKASI_MANUAL_OLEH_STAFF_ADMIN' 
          })
          .eq('id', eksis.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('attendance')
          .insert([{
            student_name: nama,
            nisn: nisn,
            class: kelas,
            date: selectedDate,
            status: statusBaru,
            peran: roleQuery,
            notes: 'DIVERIFIKASI_MANUAL_OLEH_STAFF_ADMIN'
          }]);
        if (error) throw error;
      }
      await fetchDailyLogs();
    } catch (err: any) {
      alert(`Gagal merubah status: ${err.message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleBarcodeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput.trim()) return;

    const targetNisn = barcodeInput.trim();
    setBarcodeInput('');

    const targetStudent = dailyData.find(s => s.nisn === targetNisn);
    if (!targetStudent) {
      alert('Nomor Induk / NISN tidak terdaftar dalam sistem akademik sekolah.');
      return;
    }

    try {
      const roleQuery = mode === 'SISWA' ? 'student' : 'teacher';
      const { data: cekEksis } = await supabase
        .from('attendance')
        .select('id')
        .eq('nisn', targetNisn)
        .eq('date', selectedDate)
        .maybeSingle();

      if (cekEksis) {
        const { error } = await supabase
          .from('attendance')
          .update({ status: 'Hadir', notes: 'SCAN_KARTU_PELAJAR_TU' })
          .eq('id', cekEksis.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('attendance')
          .insert([{
            student_name: targetStudent.name,
            nisn: targetNisn,
            class: targetStudent.class,
            date: selectedDate,
            status: 'Hadir',
            peran: roleQuery,
            notes: 'SCAN_KARTU_PELAJAR_TU'
          }]);
        if (error) throw error;
      }
      
      if (window.speechSynthesis) {
        const utterance = new SpeechSynthesisUtterance(`${targetStudent.name} Hadir`);
        utterance.lang = 'id-ID';
        window.speechSynthesis.speak(utterance);
      }

      await fetchDailyLogs();
    } catch (err: any) {
      alert(`Gagal memproses barcode: ${err.message}`);
    }
  };

  const filteredDaily = dailyData.filter((item) => {
    const matchClass = selectedClass === 'ALL' || String(item.class).toUpperCase() === selectedClass.toUpperCase();
    const matchSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase()) || item.nisn.includes(searchQuery);
    return matchClass && matchSearch;
  });

  const filteredRekap = rekapData.filter((item) => {
    const matchClass = mode === 'GURU' || selectedClass === 'ALL' || String(item.class).toUpperCase() === selectedClass.toUpperCase();
    const matchSearch = item.name?.toLowerCase().includes(searchQuery.toLowerCase()) || item.nisn.includes(searchQuery);
    return matchClass && matchSearch;
  });

  const dapatkanBadgeSumber = (notes: string, status?: string) => {
    const txt = (notes || '').toUpperCase();
    
    if (txt.includes('SCAN_QR') || txt.includes('QR_KELAS') || txt.includes('QR')) {
      return <span className="px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-medium">📷 QR Kelas & GPS</span>;
    }
    if (txt.includes('MANDIRI_GPS') || txt.includes('WEB_HP') || txt.includes('MANDIRI')) {
      return <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 text-[10px] font-medium">📱 HP Mandiri</span>;
    }
    if (txt.includes('SCAN_KARTU') || txt.includes('BARCODE')) {
      return <span className="px-2 py-0.5 rounded bg-purple-50 text-purple-700 border border-purple-200 text-[10px] font-medium">💳 Barcode TU</span>;
    }
    if (txt.includes('MANUAL_OLEH_STAFF') || txt.includes('ADMIN')) {
      return <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-medium">⚙️ Manual Admin</span>;
    }

    if (status && status !== 'Alpa') {
      return <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200 text-[10px] font-medium">Tercatat Sistem</span>;
    }

    return <span className="px-2 py-0.5 rounded bg-slate-100 text-slate-400 text-[10px]">➖ Belum Absen</span>;
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
        @media print {
          body { background-color: #ffffff; color: #000000; }
          .no-print { display: none !important; }
          .print-card { border: none !important; box-shadow: none !important; padding: 0 !important; }
        }
      `}} />

      <div className="max-w-6xl mx-auto space-y-5">
        <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4 text-left print-card">
          <div className="space-y-0.5">
            <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
              <Users className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Konsol Kendali & Rekap Absensi Terpadu
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
              Pusat monitoring, pemindai kartu gerbang, dan pembaruan data kehadiran sivitas akademika.
            </p>
          </div>
          
          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto no-print">
            <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200/40">
              <button 
                onClick={() => setMode('SISWA')} 
                className={`px-4 h-8 rounded-lg text-xs font-normal border-none transition-all cursor-pointer ${mode === 'SISWA' ? 'bg-white text-slate-950 shadow-3xs' : 'text-slate-500 hover:text-slate-950'}`}
              >
                Peserta Didik
              </button>
              <button 
                onClick={() => setMode('GURU')} 
                className={`px-4 h-8 rounded-lg text-xs font-normal border-none transition-all cursor-pointer ${mode === 'GURU' ? 'bg-white text-slate-950 shadow-3xs' : 'text-slate-500 hover:text-slate-950'}`}
              >
                Tenaga Pendidik
              </button>
            </div>
            <button onClick={() => window.print()} className="inline-flex items-center justify-center gap-1.5 h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs font-normal px-4 rounded-xl border-none transition-colors cursor-pointer shadow-3xs">
              <span>Cetak Rekap</span>
            </button>
          </div>
        </div>

        <div className="flex items-center gap-2 no-print border-b border-slate-200 pb-1">
          <button
            onClick={() => setViewType('HARIAN')}
            className={`pb-2.5 px-4 text-xs font-medium border-0 border-b-2 border-solid bg-transparent cursor-pointer transition-all ${
              viewType === 'HARIAN' ? 'border-slate-950 text-slate-950' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Kontrol Live Harian & Scan Barcode
          </button>
          <button
            onClick={() => setViewType('BULANAN')}
            className={`pb-2.5 px-4 text-xs font-medium border-0 border-b-2 border-solid bg-transparent cursor-pointer transition-all ${
              viewType === 'BULANAN' ? 'border-slate-950 text-slate-950' : 'border-transparent text-slate-400 hover:text-slate-600'
            }`}
          >
            Arsip Rekapitulasi Bulanan
          </button>
        </div>

        {viewType === 'HARIAN' && (
          <form onSubmit={handleBarcodeSubmit} className="bg-slate-950 text-white p-4 rounded-2xl shadow-3xs flex flex-col sm:flex-row items-center gap-3 no-print">
            <div className="flex items-center gap-2 text-left w-full sm:w-auto shrink-0">
              <QrCode size={18} className="text-slate-400" />
              <div className="text-xs">
                <p className="m-0 font-medium text-slate-200">Mode Siap Pindai Barcode Gerbang</p>
                <p className="m-0 text-[10px] text-slate-400">Arahkan fokus kursor scan ke input kolom kanan:</p>
              </div>
            </div>
            <input 
              type="text"
              value={barcodeInput}
              onChange={(e) => setBarcodeInput(e.target.value)}
              placeholder="Klik disini sebelum memindai barcode kartu fisik anak..."
              className="w-full h-10 bg-white/10 text-white placeholder-slate-500 border border-white/10 rounded-xl px-4 text-xs font-mono focus:outline-none focus:border-white focus:bg-white/15 transition-all"
            />
            <button type="submit" className="w-full sm:w-auto h-10 px-5 bg-white text-slate-950 rounded-xl text-xs font-medium border-none cursor-pointer hover:bg-slate-100 transition-colors shrink-0">
              Absenkan
            </button>
          </form>
        )}

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex flex-col sm:flex-row flex-wrap items-center gap-4 text-left no-print">
          <div className="w-full sm:w-auto sm:flex-1 min-w-[200px] relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Cari nama atau nomor induk..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-colors font-normal"
            />
          </div>

          <div className="grid grid-cols-2 sm:flex items-center gap-3 w-full sm:w-auto">
            {viewType === 'HARIAN' ? (
              <input 
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="h-9 bg-slate-50/50 border border-slate-200 text-slate-700 font-mono rounded-lg px-2.5 text-xs cursor-pointer focus:outline-none focus:border-slate-950 transition-colors"
              />
            ) : (
              <>
                <select
                  value={selectedMonth}
                  onChange={(e) => setSelectedMonth(e.target.value)}
                  className="h-9 bg-slate-50/50 border border-slate-200 text-slate-700 font-normal rounded-lg px-2.5 text-xs cursor-pointer focus:outline-none focus:border-slate-950 outline-none transition-colors"
                >
                  {monthsList.map(m => <option key={m.value} value={m.value}>{m.label}</option>)}
                </select>

                <select
                  value={selectedYear}
                  onChange={(e) => setSelectedYear(e.target.value)}
                  className="h-9 bg-slate-50/50 border border-slate-200 text-slate-700 font-normal rounded-lg px-2.5 text-xs cursor-pointer focus:outline-none focus:border-slate-950 outline-none transition-colors"
                >
                  {yearsList.map(y => <option key={y} value={y}>Tahun {y}</option>)}
                </select>
              </>
            )}

            {mode === 'SISWA' && (
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="h-9 bg-slate-50/50 border border-slate-200 text-slate-700 font-normal rounded-lg px-2.5 text-xs cursor-pointer focus:outline-none focus:border-slate-950 outline-none transition-colors"
              >
                <option value="ALL">Semua Kelas</option>
                {classesList.map(c => <option key={c} value={c}>Kelas {c}</option>)}
              </select>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs overflow-hidden">
          {loading ? (
             <div className="p-16 text-center text-xs font-normal text-slate-400 bg-white shadow-3xs">
               <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" /> 
               <span>Menghubungkan lembar rekapitulasi basis data cloud...</span>
             </div>
          ) : (viewType === 'HARIAN' ? filteredDaily.length === 0 : filteredRekap.length === 0) ? (
            <div className="p-16 text-center text-xs text-slate-400 font-normal bg-white shadow-3xs flex flex-col items-center justify-center gap-1.5">
              <AlertTriangle size={16} className="text-slate-300" /> 
              <span>Data log kehadiran tidak ditemukan untuk kriteria periodisasi ini.</span>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-2xl">
              {viewType === 'HARIAN' ? (
                <table className="w-full text-left border-collapse text-xs min-w-[850px] font-normal">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-normal border-b border-slate-200/60">
                      <th className="p-3.5 text-left font-normal pl-5 w-3/12">Nama Lengkap Anggota</th>
                      <th className="p-3.5 text-left font-normal w-2/12">Nomor Induk / ID</th>
                      <th className="p-3.5 text-center font-normal w-1/12">{mode === 'SISWA' ? 'Kelas' : 'Jabatan'}</th>
                      <th className="p-3.5 text-left font-normal w-2/12">Metode / Perangkat</th>
                      <th className="p-3.5 text-center font-normal w-40">Ubah Kehadiran Manual</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                    {filteredDaily.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50/30 transition-colors font-normal">
                        <td className="p-3.5 font-normal text-slate-900 pl-5 uppercase font-medium">{r.name}</td>
                        <td className="p-3.5 font-mono text-slate-500 font-normal">{r.nisn}</td>
                        <td className="p-3.5 text-center font-normal text-slate-500">{r.class}</td>
                        <td className="p-3.5 font-normal text-left">{dapatkanBadgeSumber(r.notes, r.status)}</td>
                        <td className="p-2 text-center no-print">
                          {actionLoading === r.nisn ? (
                            <Loader2 size={14} className="animate-spin mx-auto text-slate-600" />
                          ) : (
                            <select
                              value={r.status}
                              onChange={(e) => handleUbahStatusManual(r.nisn, r.name, r.class, e.target.value)}
                              className={`h-7 w-full max-w-[130px] rounded-md text-[11px] font-medium border border-solid focus:outline-none outline-none cursor-pointer transition-all ${
                                r.status === 'Hadir' ? 'bg-emerald-50 text-emerald-800 border-emerald-300' :
                                r.status === 'Sakit' ? 'bg-amber-50 text-amber-800 border-amber-300' :
                                r.status === 'Izin' ? 'bg-blue-50 text-blue-800 border-blue-300' :
                                'bg-rose-50 text-rose-800 border-rose-300'
                              }`}
                            >
                              <option value="Hadir">🟢 Hadir</option>
                              <option value="Sakit">🟡 Sakit</option>
                              <option value="Izin">🔵 Izin</option>
                              <option value="Alpa">🔴 Alpa</option>
                            </select>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : (
                <table className="w-full text-left border-collapse text-xs min-w-[850px] font-normal">
                  <thead>
                    <tr className="bg-slate-50 text-slate-500 font-normal border-b border-slate-200/60">
                      <th className="p-3.5 text-left font-normal pl-5 w-3/12">Nama Lengkap Anggota</th>
                      <th className="p-3.5 text-left font-normal w-2/12">Nomor Induk / ID</th>
                      {mode === 'SISWA' && <th className="p-3.5 text-center font-normal w-1/12">Kelas</th>}
                      <th className="p-3.5 text-left font-normal w-3/12">Daftar Tanggal Hadir</th>
                      <th className="p-3.5 text-center font-normal text-emerald-700 w-16">Hadir</th>
                      <th className="p-3.5 text-center font-normal text-amber-600 w-16">Sakit</th>
                      <th className="p-3.5 text-center font-normal text-blue-600 w-16">Izin</th>
                      <th className="p-3.5 text-center font-normal text-rose-600 w-16">Alpa</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 text-slate-700 font-normal">
                    {filteredRekap.map((r, i) => (
                      <tr key={i} className="hover:bg-slate-50/30 transition-colors font-normal">
                        <td className="p-3.5 font-normal text-slate-900 pl-5 uppercase">{r.name}</td>
                        <td className="p-3.5 font-mono text-slate-500 font-normal">{r.nisn}</td>
                        {mode === 'SISWA' && <td className="p-3.5 text-center font-normal text-slate-500">{r.class}</td>}
                        <td className="p-3.5 font-normal">
                          {r.datesList.length === 0 ? (
                            <span className="text-slate-400 italic text-[11px]">Belum ada tanggal hadir</span>
                          ) : (
                            <div className="flex flex-wrap gap-1 max-w-xs">
                              {r.datesList.map((dt, idx) => (
                                <span key={idx} className="inline-flex items-center px-1.5 py-0.5 bg-slate-100 text-slate-800 border border-slate-200 text-[10px] font-mono rounded">
                                  {dt.split('-')[2]}
                                </span>
                              ))}
                            </div>
                          )}
                        </td>
                        <td className="p-3.5 text-center font-mono font-normal text-emerald-600 bg-emerald-50/5">{r.hadir}</td>
                        <td className="p-3.5 text-center font-mono font-normal text-amber-600 bg-amber-50/5">{r.sakit}</td>
                        <td className="p-3.5 text-center font-mono font-normal text-blue-600 bg-blue-50/5">{r.izin}</td>
                        <td className="p-3.5 text-center font-mono font-normal text-rose-600 bg-rose-50/5">{r.alpa}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}