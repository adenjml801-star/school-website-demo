import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { Printer, ArrowLeft, Loader2, RefreshCw } from 'lucide-react';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const DASHBOARD_UJIAN_URL = 'https://smacendekianusantara.sch.id/dashboard/staff/ujian';

interface StudentData {
  id: string;
  participant_number: string;
  seat_number: number;
  student_name: string;
  student_class: string;
}

interface RoomGroup {
  room_id: string;
  room_code: string;
  room_name: string;
  students: StudentData[];
}

const parseParticipantSeq = (val: string): number => {
  const match = String(val || '').match(/(\d+)$/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const parsed = parseInt(match[1], 10);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

const sortStudentsInRoom = (a: StudentData, b: StudentData): number => {
  const seatA = Number(a.seat_number) || Number.MAX_SAFE_INTEGER;
  const seatB = Number(b.seat_number) || Number.MAX_SAFE_INTEGER;
  if (seatA !== seatB) return seatA - seatB;

  const seqA = parseParticipantSeq(a.participant_number);
  const seqB = parseParticipantSeq(b.participant_number);
  if (seqA !== seqB) return seqA - seqB;

  return String(a.student_name || '').localeCompare(String(b.student_name || ''), 'id');
};

export default function CetakBAPPage() {
  const schoolCfg = useSchoolSettings();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [roomGroups, setRoomGroups] = useState<RoomGroup[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('ALL');

  const fetchBAPData = useCallback(async () => {
    setLoading(true);
    try {
      const urlParams = new URLSearchParams(window.location.search);
      const sessionId = urlParams.get('session');
      const roomIdParam = urlParams.get('room');

      // 1. Ambil data master ruangan
      const { data: roomsData, error: roomsError } = await supabase
        .from('exam_rooms')
        .select('*');

      if (roomsError) console.warn('Peringatan exam_rooms:', roomsError);

      const roomMap: { [key: string]: { code: string; name: string } } = {};
      if (roomsData) {
        roomsData.forEach((r: any) => {
          roomMap[String(r.id)] = {
            code: r.room_code || r.code || r.name || 'R-00',
            name: r.name || r.room_name || `Ruang ${r.id}`,
          };
        });
      }

      // 2. Ambil data master siswa ('student')
      const { data: studentsData, error: studentErr } = await supabase
        .from('student')
        .select('*');

      if (studentErr) console.warn('Peringatan fetch student:', studentErr);

      const studentMap: { [key: string]: any } = {};
      if (studentsData) {
        studentsData.forEach((s: any) => {
          studentMap[String(s.id)] = s;
        });
      }

      // 3. Query seluruh peserta di sesi terpilih agar bisa pindah filter ruangan tanpa reload
      let query = supabase
        .from('exam_participants')
        .select(`
          *,
          student:student_id (*),
          room:room_id (*)
        `);

      if (sessionId) {
        query = query.eq('session_id', sessionId);
      }

      const { data: participants, error: partError } = await query;
      if (partError) throw partError;

      const groupsMap: { [key: string]: RoomGroup } = {};

      // Pastikan semua ruangan master tetap muncul meski kosong (bila diperlukan)
      Object.entries(roomMap).forEach(([rId, info]) => {
        groupsMap[rId] = {
          room_id: rId,
          room_code: info.code,
          room_name: info.name,
          students: [],
        };
      });

      if (participants && participants.length > 0) {
        participants.forEach((item: any) => {
          const roomObj = Array.isArray(item.room) ? item.room[0] : item.room;
          const stObj = Array.isArray(item.student) ? item.student[0] : item.student;
          const roomId = String(item.room_id || roomObj?.id || 'unassigned');

          const roomCode =
            roomObj?.room_code ||
            roomObj?.code ||
            roomObj?.name ||
            roomMap[roomId]?.code ||
            'R-00';
          const roomName =
            roomObj?.name ||
            roomObj?.room_name ||
            roomMap[roomId]?.name ||
            (roomId === 'unassigned' ? 'Tanpa Ruangan' : `Ruangan ${roomId}`);

          const st = stObj || studentMap[String(item.student_id)] || {};

          if (!groupsMap[roomId]) {
            groupsMap[roomId] = {
              room_id: roomId,
              room_code: roomCode,
              room_name: roomName,
              students: [],
            };
          }

          const rawName =
            st.name || st.nama || st.full_name || item.student_name || 'NAMA TIDAK TERDAFTAR';
          const rawClass =
            st.kelas || st.class || st.class_name || st.class_grade || item.student_class || '-';

          groupsMap[roomId].students.push({
            id: String(item.id),
            participant_number: item.participant_number || '-',
            seat_number: Number(item.seat_number) || 0,
            student_name: String(rawName).toUpperCase().trim(),
            student_class: String(rawClass).toUpperCase().trim(),
          });
        });

        const sortedGroups = Object.values(groupsMap)
          .filter((g) => g.students.length > 0 || roomIdParam === g.room_id)
          .map((g) => ({
            ...g,
            students: [...g.students].sort(sortStudentsInRoom),
          }))
          .sort((a, b) =>
            String(a.room_name).localeCompare(String(b.room_name), 'id', { numeric: true })
          );

        setRoomGroups(sortedGroups);

        if (roomIdParam && roomIdParam !== 'all' && roomIdParam !== 'ALL' && groupsMap[roomIdParam]) {
          setSelectedRoomId(String(roomIdParam));
        } else {
          setSelectedRoomId('ALL');
        }
      } else {
        setRoomGroups([]);
      }
    } catch (err: any) {
      console.error('Error loading BAP data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBAPData();
  }, [fetchBAPData]);

  const handleRoomChange = (newRoomId: string) => {
    setSelectedRoomId(newRoomId);
    const url = new URL(window.location.href);
    url.searchParams.set('room', newRoomId === 'ALL' ? 'all' : newRoomId);
    window.history.replaceState({}, '', url.toString());
  };

  const handleBackToUjian = () => {
    if (
      typeof window !== 'undefined' &&
      (window.location.hostname === 'smacendekianusantara.sch.id' ||
        window.location.hostname.endsWith('.smacendekianusantara.sch.id'))
    ) {
      window.location.href = DASHBOARD_UJIAN_URL;
    } else {
      router.push('/dashboard/staff/ujian');
    }
  };

  const displayedGroups =
    selectedRoomId === 'ALL'
      ? roomGroups
      : roomGroups.filter((g) => String(g.room_id) === String(selectedRoomId));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-700 font-sans">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Loader2 className="animate-spin text-slate-800" size={20} /> Memuat lembar DHPU & BAP...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-200 p-4 md:p-8 font-sans antialiased text-slate-900">
      {/* TOOLBAR NAVIGASI */}
      <div className="max-w-4xl mx-auto mb-6 bg-white p-4 rounded-xl border border-slate-300 shadow-xs flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={handleBackToUjian}
            className="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-2 text-xs font-semibold cursor-pointer border-none transition-colors"
          >
            <ArrowLeft size={16} /> Kembali ke Ujian
          </button>

          <button
            type="button"
            onClick={fetchBAPData}
            title="Muat Ulang Data"
            className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg cursor-pointer border border-slate-300"
          >
            <RefreshCw size={15} />
          </button>

          <select
            value={selectedRoomId}
            onChange={(e) => handleRoomChange(e.target.value)}
            className="h-9 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold outline-none cursor-pointer"
          >
            <option value="ALL">Cetak Semua Ruangan ({roomGroups.length} Ruang)</option>
            {roomGroups.map((rg) => (
              <option key={rg.room_id} value={String(rg.room_id)}>
                {rg.room_name} ({rg.students.length} Siswa)
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={displayedGroups.length === 0}
          className="w-full md:w-auto px-5 py-2 bg-slate-900 hover:bg-black disabled:bg-slate-300 text-white rounded-lg flex items-center justify-center gap-2 text-xs font-bold cursor-pointer border-none shadow-md transition-all"
        >
          <Printer size={16} /> Cetak DHPU & BAP (A4)
        </button>
      </div>

      {/* AREA DOKUMEN CETAK A4 */}
      <div id="print-area" className="max-w-[210mm] mx-auto space-y-8 print:space-y-0 print:m-0">
        {displayedGroups.length === 0 ? (
          <div className="bg-white p-12 text-center text-xs text-slate-500 rounded-xl border border-slate-300">
            Tidak ada data peserta/ruangan yang tersimpan di sesi ujian ini. Silakan tambah siswa susulan atau lakukan <strong>Auto-Plotting Siswa</strong> terlebih dahulu di menu utama.
          </div>
        ) : (
          displayedGroups.map((group, pageIdx) => (
            <div
              key={group.room_id}
              className={`bg-white w-[210mm] min-h-[297mm] p-[8mm] mx-auto shadow-xl print:shadow-none print:m-0 print:p-0 page-break border border-slate-300 print:border-none box-border flex flex-col justify-between space-y-4 ${
                pageIdx < displayedGroups.length - 1 ? 'page-break' : ''
              }`}
            >
              <div className="space-y-3">
                <div className="w-full mb-1">
                  <img
                    src={schoolCfg.kop_surat_url || "/logo/kop.png"}
                    alt="Kop Surat"
                    className="w-full h-auto block m-0 p-0"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                </div>

                <div className="border-y border-slate-900 py-1.5 text-center">
                  <h2 className="text-xs font-extrabold uppercase tracking-wider text-slate-900 m-0">
                    BERITA ACARA & DAFTAR HADIR PESERTA UJIAN (ASAS)
                  </h2>
                  <p className="text-[9px] text-slate-700 m-0 uppercase font-semibold">
                    TAHUN PELAJARAN 2026/2027 • SMA CENDEKIA NUSANTARA
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] p-2.5 rounded border border-slate-900 bg-white">
                  <div>
                    <span className="text-slate-700 block font-medium">Ruang Ujian:</span>
                    <span className="font-bold text-slate-900 text-xs">{group.room_name}</span>
                  </div>
                  <div>
                    <span className="text-slate-700 block font-medium">Mata Pelajaran:</span>
                    <span className="font-bold text-slate-900">......................................................</span>
                  </div>
                  <div>
                    <span className="text-slate-700 block font-medium">Hari / Tanggal:</span>
                    <span className="font-bold text-slate-900">......................................................</span>
                  </div>
                  <div>
                    <span className="text-slate-700 block font-medium">Waktu Pelaksanaan:</span>
                    <span className="font-bold text-slate-900">........ : ........ s/d ........ : ........ WIB</span>
                  </div>
                </div>

                <div className="space-y-1">
                  <h3 className="text-[10px] font-bold uppercase text-slate-900 m-0">
                    Daftar Hadir Peserta ({group.students.length} Siswa)
                  </h3>
                  <table className="w-full text-[9px] border-collapse border border-slate-900">
                    <thead>
                      <tr className="bg-white border-b-2 border-slate-900 text-slate-900 font-black uppercase text-center">
                        <th className="p-1 border border-slate-900 w-7">No</th>
                        <th className="p-1 border border-slate-900 w-24">No. Peserta</th>
                        <th className="p-1 border border-slate-900 text-left pl-2">Nama Siswa</th>
                        <th className="p-1 border border-slate-900 w-14">Kelas</th>
                        <th className="p-1 border border-slate-900 w-28" colSpan={2}>
                          Tanda Tangan
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {group.students.map((student, idx) => (
                        <tr key={student.id || idx} className="border-b border-slate-900">
                          <td className="p-0.5 border border-slate-900 text-center font-semibold">
                            {idx + 1}
                          </td>
                          <td className="p-0.5 border border-slate-900 text-center font-mono font-bold text-slate-900">
                            {student.participant_number}
                          </td>
                          <td className="p-0.5 border border-slate-900 font-semibold text-slate-900 uppercase pl-2">
                            {student.student_name}
                          </td>
                          <td className="p-0.5 border border-slate-900 text-center font-semibold">
                            {student.student_class}
                          </td>
                          <td className="p-0.5 border border-slate-900 text-[8px] text-slate-500 font-semibold w-14">
                            {idx % 2 === 0 ? `${idx + 1}. .........` : ''}
                          </td>
                          <td className="p-0.5 border border-slate-900 text-[8px] text-slate-500 font-semibold w-14">
                            {idx % 2 !== 0 ? `${idx + 1}. .........` : ''}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="border border-slate-900 p-2.5 rounded text-[9px] space-y-1.5 bg-white">
                  <h4 className="font-bold text-slate-900 uppercase border-b border-slate-900 pb-0.5 m-0">
                    Catatan & Berita Acara Pengawas
                  </h4>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      Jumlah Peserta Seharusnya: <strong>{group.students.length} orang</strong>
                    </div>
                    <div>
                      Jumlah Peserta Hadir: <strong>.......... orang</strong>
                    </div>
                    <div>
                      Jumlah Tidak Hadir: <strong>.......... orang</strong>
                    </div>
                  </div>
                  <div>
                    <span className="block text-slate-700 font-medium">
                      Catatan Kejadian Khusus / Pelanggaran (jika ada):
                    </span>
                    <div className="border-b border-dashed border-slate-900 h-4 mt-1"></div>
                  </div>
                </div>
              </div>

              <div className="pt-2 grid grid-cols-2 text-center text-[9px]">
                <div className="space-y-10">
                  <p className="m-0 font-medium">Pengawas I,</p>
                  <div>
                    <p className="font-bold underline m-0">
                      ( .................................................... )
                    </p>
                    <p className="text-[8px] text-slate-700 m-0">
                      NIP / NIPY. ....................................
                    </p>
                  </div>
                </div>
                <div className="space-y-10">
                  <p className="m-0 font-medium">Pengawas II,</p>
                  <div>
                    <p className="font-bold underline m-0">
                      ( .................................................... )
                    </p>
                    <p className="text-[8px] text-slate-700 m-0">
                      NIP / NIPY. ....................................
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #print-area,
          #print-area * {
            visibility: visible !important;
          }
          #print-area {
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
          }
          @page {
            size: A4 portrait;
            margin: 0mm 8mm 6mm 8mm;
          }
          .page-break {
            page-break-after: always;
            break-after: page;
          }
        }
      `}</style>
    </div>
  );
}