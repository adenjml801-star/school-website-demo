'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Calendar, Search, UserCheck, ArrowLeft, Loader2, RefreshCw, X } from 'lucide-react';
import Link from 'next/link';

interface AttendanceRecord {
  id?: string | number;
  date: string;
  teacher_id?: string | null;
  teacher_name: string;
  clock_in?: string | null;
  clock_out?: string | null;
  notes?: string | null;
  status: string;
  jabatan?: string;
}

interface TeacherRecord {
  id?: string;
  name: string;
  jabatan?: string;
  position?: string;
}

export default function RekapPresensiGuruPage() {
  const [attendanceList, setAttendanceList] = useState<AttendanceRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDate, setFilterDate] = useState('');
  const [submittingId, setSubmittingId] = useState<string | null>(null);

  const fetchTeacherAttendance = async () => {
    setLoading(true);
    try {
      // 1. Ambil log absensi dari tabel staff_attendance
      const { data: attendanceData, error: attendanceError } = await supabase
        .from('staff_attendance')
        .select('*')
        .order('date', { ascending: false });

      if (attendanceError) throw attendanceError;

      // 2. Ambil data guru dari tabel 'teachers' atau 'users'
      let teachersData: TeacherRecord[] = [];
      const { data: teachersTbl } = await supabase.from('teachers').select('id, name, jabatan');
      if (teachersTbl && teachersTbl.length > 0) {
        teachersData = teachersTbl;
      } else {
        const { data: usersTbl } = await queryUsersApi({ action: 'select', filters: { eq: { role: 'teacher' } } });
        if (usersTbl) {
          teachersData = usersTbl.map((u: any) => ({
            id: u.id,
            name: u.name,
            jabatan: u.position || 'Guru Akademik'
          }));
        }
      }

      const todayStr = new Date().toISOString().split('T')[0];
      let rawAttendance = attendanceData ? [...attendanceData] : [];

      // Generasi otomatis status "Belum Hadir" untuk guru yang belum scan/absen hari ini
      if (teachersData.length > 0) {
        teachersData.forEach((t: TeacherRecord) => {
          const sudahAbsenHariIni = rawAttendance.some((a: any) => {
            const isSameDate = a.date === todayStr;
            const matchName = a.teacher_name && String(a.teacher_name).toLowerCase().trim() === String(t.name).toLowerCase().trim();
            const matchId = a.teacher_id && String(a.teacher_id) === String(t.id);
            return isSameDate && (matchName || matchId);
          });
          
          if (!sudahAbsenHariIni) {
            rawAttendance.push({
              teacher_id: t.id || null,
              teacher_name: t.name,
              date: todayStr,
              status: 'Belum Hadir',
              clock_in: null,
              clock_out: null,
              notes: 'Belum melakukan konfirmasi kehadiran kerja harian'
            });
          }
        });
      }

      // Gabungkan data presensi & profil jabatan
      const mappedData = rawAttendance.map((absen: any) => {
        const cocokGuru = teachersData.find((t: TeacherRecord) => 
          (absen.teacher_id && String(t.id) === String(absen.teacher_id)) ||
          (absen.teacher_name && String(t.name).toLowerCase().trim() === String(absen.teacher_name).toLowerCase().trim())
        );

        return {
          ...absen,
          teacher_id: absen.teacher_id || cocokGuru?.id || null,
          teacher_name: absen.teacher_name || cocokGuru?.name || 'Tenaga Pendidik',
          jabatan: cocokGuru?.jabatan || cocokGuru?.position || 'Guru Akademik'
        };
      });

      setAttendanceList(mappedData);
    } catch (err: any) {
      console.log('Log validasi internal sistem presensi:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherAttendance();
  }, []);

  const handleAbsenkanManual = async (absenItem: AttendanceRecord) => {
    const identitasKunci = `${absenItem.date}-${absenItem.teacher_name}`;
    setSubmittingId(identitasKunci);
    try {
      const currentClockTime = new Date().toTimeString().split(' ')[0];
      const todayStr = new Date().toISOString().split('T')[0];

      const { error } = await supabase
        .from('staff_attendance')
        .insert([{
          teacher_id: absenItem.teacher_id || null,
          teacher_name: absenItem.teacher_name,
          date: todayStr,
          clock_in: currentClockTime,
          status: 'Hadir',
          notes: 'DIVERIFIKASI_MANUAL_OLEH_STAFF_ADMIN'
        }]);

      if (error) throw error;
      await fetchTeacherAttendance();
    } catch (err: any) {
      console.error('Gagal memproses absensi manual admin:', err.message);
      alert(`Gagal memproses absensi manual: ${err.message}`);
    } finally {
      setSubmittingId(null);
    }
  };

  const dataTerfilter = attendanceList.filter((absen) => {
    const nameGuru = absen.teacher_name || '';
    const tanggalAbsen = absen.date || '';
    
    const cocokPencarian = nameGuru.toLowerCase().includes(searchQuery.toLowerCase());
    const cocokTanggal = filterDate === '' || tanggalAbsen === filterDate;
    
    return cocokPencarian && cocokTanggal;
  });

  const seenData = new Set();
  const dataTanpaDuplikat = dataTerfilter.filter((absen) => {
    const tanggalLog = absen.date || '';
    const namaGuru = absen.teacher_name || '';
    const kunciUnik = `${tanggalLog}-${namaGuru}`;
    
    if (seenData.has(kunciUnik)) {
      return false; 
    }
    
    seenData.add(kunciUnik);
    return true;
  });

  dataTanpaDuplikat.sort((a, b) => (a.teacher_name || '').localeCompare(b.teacher_name || ''));

  const dataDikelompokkan = dataTanpaDuplikat.reduce((acc: any, curr) => {
    const tanggal = curr.date || 'Tanpa Tanggal';
    if (!acc[tanggal]) {
      acc[tanggal] = [];
    }
    acc[tanggal].push(curr);
    return acc;
  }, {});

  const urutanTanggal = Object.keys(dataDikelompokkan).sort(
    (a, b) => new Date(b).getTime() - new Date(a).getTime()
  );

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 text-left select-none font-normal">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-6xl mx-auto space-y-5">
        <div className="flex justify-between items-center">
          <Link href="/dashboard/staff" className="inline-flex items-center gap-1.5 text-xs font-normal text-slate-600 hover:text-slate-950 transition-colors bg-white border border-slate-200/60 px-4 h-8 rounded-lg shadow-3xs text-decoration-none cursor-pointer">
            <ArrowLeft size={13} />
            <span>Kembali ke Dashboard</span>
          </Link>
          <button type="button" onClick={fetchTeacherAttendance} className="inline-flex items-center gap-1.5 text-xs font-normal text-slate-600 hover:text-slate-950 transition-colors bg-white border border-slate-200/60 px-4 h-8 rounded-lg shadow-3xs cursor-pointer">
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span>Segarkan Data</span>
          </button>
        </div>

        <div className="border-b border-slate-200/60 pb-4">
          <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
            <UserCheck className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Kronologi Log Kehadiran Guru
          </h1>
          <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
            Halaman Monitoring Tenaga Pendidik: Hasil klaim riwayat kehadiran guru terintegrasi bypass manual kasir admin.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
          <div className="relative w-full flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Cari nama pendidik..." 
              value={searchQuery} 
              onChange={(e) => setSearchQuery(e.target.value)} 
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-4 h-9 text-xs focus:outline-none focus:border-slate-950 font-normal text-slate-700 shadow-3xs outline-none" 
            />
          </div>

          <div className="relative w-full flex items-center">
            <Calendar className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none z-10" />
            <input 
              type="date" 
              value={filterDate} 
              onChange={(e) => setFilterDate(e.target.value)} 
              className="w-full bg-white border border-slate-200 rounded-lg pl-9 pr-9 h-9 text-xs focus:outline-none focus:border-slate-950 font-normal text-slate-700 shadow-3xs cursor-pointer outline-none" 
            />
            {filterDate && (
              <button type="button" onClick={() => setFilterDate('')} className="absolute right-3 text-slate-400 hover:text-slate-600 border-none bg-transparent cursor-pointer p-0 flex items-center">
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs font-normal text-slate-400 m-0">Menghubungkan riwayat log kehadiran guru...</p>
          </div>
        ) : urutanTanggal.length === 0 ? (
          <div className="text-center py-20 bg-white border border-slate-200/60 rounded-2xl text-slate-400 text-xs italic font-normal shadow-3xs">
            Tidak ada catatan log kehadiran pendidik pada parameter pencarian ini.
          </div>
        ) : (
          <div className="space-y-6">
            {urutanTanggal.map((tanggalKey) => {
              const listGuruPerTanggal = dataDikelompokkan[tanggalKey];
              return (
                <div key={tanggalKey} className="space-y-2.5 text-left">
                  <div className="inline-flex items-center gap-2 bg-slate-950 text-white px-3 h-7 rounded-lg shadow-3xs select-none">
                    <Calendar size={12} />
                    <span className="text-[10px] tracking-wide uppercase font-normal">Tanggal: {tanggalKey}</span>
                    <span className="bg-white/10 text-[9px] font-mono px-1.5 py-0.5 rounded text-slate-300 font-normal">{listGuruPerTanggal.length} Pendidik</span>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse text-xs font-normal min-w-[700px]">
                        <thead>
                          <tr className="bg-slate-50 text-slate-500 border-b border-slate-200/60 uppercase tracking-wide text-[10px] font-normal">
                            <th className="p-3 w-16 text-center font-normal">No</th>
                            <th className="p-3 font-normal w-4/12">Nama Lengkap Pendidik</th>
                            <th className="p-3 font-normal">Jam Masuk</th>
                            <th className="p-3 font-normal">Jam Keluar</th>
                            <th className="p-3 font-normal w-3/12">Keterangan Tugas / Resi</th>
                            <th className="p-3 text-center font-normal w-44">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 font-normal text-slate-700">
                          {listGuruPerTanggal.map((absen: AttendanceRecord, idx: number) => {
                            const identitasItem = `${absen.date}-${absen.teacher_name}`;
                            return (
                              <tr key={absen.id || idx} className="hover:bg-slate-50/30 transition-colors font-normal">
                                <td className="p-3 text-center font-mono text-slate-400 font-normal">{String(idx + 1).padStart(2, '0')}</td>
                                <td className="p-3 text-slate-900 uppercase font-normal">
                                  <p className="m-0 font-normal">{absen.teacher_name}</p>
                                  <span className="text-[10px] text-slate-400 lowercase italic font-normal">{absen.jabatan}</span>
                                </td>
                                <td className="p-3 font-mono text-emerald-700 font-normal">{absen.clock_in ? `${absen.clock_in.slice(0, 5)} WIB` : '-'}</td>
                                <td className="p-3 font-mono text-rose-700 font-normal">{absen.clock_out ? `${absen.clock_out.slice(0, 5)} WIB` : '-'}</td>
                                <td className="p-3 max-w-xs truncate text-slate-400 font-normal">{absen.notes || '-'}</td>
                                
                                <td className="p-3 font-normal">
                                  <div className="flex items-center justify-center font-normal">
                                    {absen.status === 'Belum Hadir' ? (
                                      <button
                                        type="button"
                                        onClick={() => handleAbsenkanManual(absen)}
                                        disabled={submittingId !== null}
                                        className="w-full h-7.5 bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white border-none rounded-lg text-[10px] uppercase font-normal tracking-wide transition-all shadow-3xs cursor-pointer outline-none flex items-center justify-center gap-1"
                                      >
                                        {submittingId === identitasItem ? (
                                          <Loader2 size={10} className="animate-spin" />
                                        ) : (
                                          <span>Absenkan Hadir</span>
                                        )}
                                      </button>
                                    ) : (
                                      <span 
                                        className="text-[9px] px-2 py-0.5 rounded border border-solid uppercase tracking-wide font-normal block text-center w-full max-w-[110px] shadow-3xs"
                                        style={{
                                          backgroundColor: (absen.status === 'Hadir' || absen.status === 'Sudah Hadir') ? '#ecfdf5' : '#fff1f2',
                                          borderColor: (absen.status === 'Hadir' || absen.status === 'Sudah Hadir') ? '#a7f3d0' : '#fecdd3',
                                          color: (absen.status === 'Hadir' || absen.status === 'Sudah Hadir') ? '#065f46' : '#9f1239'
                                        }}
                                      >
                                        {absen.status === 'Hadir' ? 'Sudah Hadir' : absen.status}
                                      </span>
                                    )}
                                  </div>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}