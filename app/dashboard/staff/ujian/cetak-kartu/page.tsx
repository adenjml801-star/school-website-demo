import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Printer, ArrowLeft, Loader2 } from 'lucide-react';

interface StudentData {
  id: string;
  name: string;
  nis: string;
  nisn: string;
  class_name: string;
  pob: string;
  dob: string;
  participant_number: string;
  room_id: string;
  room_name: string;
  seat_number: number;
}

interface RoomData {
  id: string;
  name: string;
  capacity: number;
}

const DASHBOARD_UJIAN_URL = 'https://smacendekianusantara.sch.id/dashboard/staff/ujian';

const isAlumniStudent = (st: any): boolean => {
  if (!st) return false;
  const status = String(st.status || st.student_status || st.status_siswa || '').toLowerCase();
  const className = String(st.class_name || st.class_grade || st.class || st.kelas || '').toLowerCase();

  return (
    status.includes('alumni') ||
    status.includes('lulus') ||
    className.includes('alumni') ||
    className.includes('lulus') ||
    st.is_alumni === true ||
    st.is_active === false
  );
};

const extractRoomObj = (item: any) => {
  const room = item?.room || item?.exam_rooms || item?.exam_room || item?.ruangan;
  if (Array.isArray(room)) return room[0] || null;
  return room || null;
};

const extractStudentObj = (item: any) => {
  const st = item?.student || item?.students || item?.siswa;
  if (Array.isArray(st)) return st[0] || null;
  return st || null;
};

const parseParticipantSeq = (val: string): number => {
  const match = String(val || '').match(/(\d+)$/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const parsed = parseInt(match[1], 10);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

const sortCardsSynchronized = (a: StudentData, b: StudentData): number => {
  const roomCmp = String(a.room_name || '').localeCompare(String(b.room_name || ''), 'id', {
    numeric: true,
  });
  if (roomCmp !== 0) return roomCmp;

  const seatA = Number(a.seat_number) || Number.MAX_SAFE_INTEGER;
  const seatB = Number(b.seat_number) || Number.MAX_SAFE_INTEGER;
  if (seatA !== seatB) return seatA - seatB;

  const seqA = parseParticipantSeq(a.participant_number);
  const seqB = parseParticipantSeq(b.participant_number);
  if (seqA !== seqB) return seqA - seqB;

  return String(a.name || '').localeCompare(String(b.name || ''), 'id');
};

export default function CetakKartuPage() {
  const schoolCfg = useSchoolSettings();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [allStudents, setAllStudents] = useState<StudentData[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('all');

  const kepsekName = schoolCfg.nama_kepsek;

  const loadSavedParticipants = useCallback(async () => {
    setLoading(true);
    try {
      const searchParams = new URLSearchParams(window.location.search);
      let activeSessionId = searchParams.get('session');
      const urlRoomId = searchParams.get('room') || 'all';
      setSelectedRoomId(urlRoomId);

      // Kunci ke 1 sesi saja agar tidak mencampur sesi berbeda saat ?session= kosong
      if (!activeSessionId) {
        const { data: latestSession } = await supabase
          .from('exam_sessions')
          .select('id')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        activeSessionId = latestSession?.id ? String(latestSession.id) : null;
      }

      if (!activeSessionId) {
        setAllStudents([]);
        return;
      }

      let roomsList: RoomData[] = [];
      const { data: roomRes } = await supabase
        .from('exam_rooms')
        .select('*')
        .order('created_at', { ascending: true });

      if (roomRes && roomRes.length > 0) {
        roomsList = roomRes.map((r: any) => ({
          id: String(r.id),
          name: r.name || r.room_name || r.nama_ruangan || 'Ruangan',
          capacity: Number(r.capacity || r.kapasitas || r.quota || 20),
        }));
      }
      setRooms(roomsList);

      const { data: participantData, error } = await supabase
        .from('exam_participants')
        .select(`
          id,
          seat_number,
          participant_number,
          room_id,
          student:student_id (*),
          room:room_id (*)
        `)
        .eq('session_id', activeSessionId);

      if (error) throw error;

      if (!participantData || participantData.length === 0) {
        setAllStudents([]);
        return;
      }

      const activePart = participantData.filter((item: any) => {
        const st = extractStudentObj(item);
        return st && !isAlumniStudent(st);
      });

      const formatted: StudentData[] = activePart.map((item: any, idx: number) => {
        const st = extractStudentObj(item) || {};
        const roomObj = extractRoomObj(item);
        const resolvedRoomId = String(item.room_id || roomObj?.id || '');
        const matchedRoom = roomsList.find((r) => String(r.id) === resolvedRoomId);
        const roomName =
          roomObj?.name ||
          roomObj?.room_name ||
          roomObj?.nama_ruangan ||
          matchedRoom?.name ||
          'Ruangan';

        return {
          id: String(item.id || idx),
          name: String(st.name || st.full_name || st.nama || 'SISWA').toUpperCase().trim(),
          nis: st.nis || '-',
          nisn: st.nisn || '-',
          class_name: st.class_name || st.class || st.kelas || 'XII',
          pob: st.pob || st.tempat_lahir || 'Bogor',
          dob: st.dob || st.tanggal_lahir || '-',
          participant_number: item.participant_number || '-',
          room_id: resolvedRoomId,
          room_name: roomName,
          seat_number: Number(item.seat_number) || 0,
        };
      });

      formatted.sort(sortCardsSynchronized);
      setAllStudents(formatted);
    } catch (err) {
      console.error('Error memuat data kartu ujian:', err);
      setAllStudents([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSavedParticipants();
  }, [loadSavedParticipants]);

  const handleRoomChange = (newRoomId: string) => {
    setSelectedRoomId(newRoomId);
    const url = new URL(window.location.href);
    url.searchParams.set('room', newRoomId || 'all');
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

  const displayedStudents =
    selectedRoomId === 'all'
      ? allStudents
      : allStudents.filter((st) => String(st.room_id) === String(selectedRoomId));

  const selectedRoomObj = rooms.find((r) => String(r.id) === String(selectedRoomId));
  const filterRoomInfo =
    selectedRoomId === 'all'
      ? 'Semua Ruangan'
      : selectedRoomObj?.name || displayedStudents[0]?.room_name || 'Ruangan Terpilih';

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-700 font-sans">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Loader2 className="animate-spin text-slate-800" size={20} /> Memuat data kartu peserta tersimpan...
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-200 p-4 md:p-8 font-sans antialiased text-slate-900">
      <div className="max-w-5xl mx-auto mb-6 bg-white p-4 rounded-xl border border-slate-300 shadow-xs flex flex-wrap items-center justify-between gap-4 print:hidden">
        <button
          type="button"
          onClick={handleBackToUjian}
          className="px-3.5 py-2 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg flex items-center gap-2 text-xs font-semibold cursor-pointer border-none transition-colors"
        >
          <ArrowLeft size={16} /> Kembali ke Ujian
        </button>

        <div className="flex flex-wrap items-center gap-2.5 text-xs text-slate-700 font-medium">
          <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-300 rounded-lg px-2.5 py-1.5">
            <label htmlFor="room-card-select" className="text-[11px] font-bold text-slate-600 uppercase">
              Ruangan:
            </label>
            <select
              id="room-card-select"
              value={selectedRoomId}
              onChange={(e) => handleRoomChange(e.target.value)}
              className="bg-transparent font-bold text-xs text-slate-900 focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Ruangan ({allStudents.length})</option>
              {rooms.map((r) => {
                const count = allStudents.filter((st) => String(st.room_id) === String(r.id)).length;
                return (
                  <option key={r.id} value={String(r.id)}>
                    {r.name} ({count} Kartu)
                  </option>
                );
              })}
            </select>
          </div>

          <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded border border-blue-200 font-bold">
            📍 {filterRoomInfo}
          </span>
          <span>
            Total: <strong>{displayedStudents.length} Kartu Peserta</strong>
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={displayedStudents.length === 0}
          className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white rounded-lg flex items-center gap-2 text-xs font-bold cursor-pointer shadow-md border-none transition-all"
        >
          <Printer size={16} /> Simpan / Cetak PDF (A4)
        </button>
      </div>

      <div className="max-w-5xl mx-auto mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-xs text-blue-900 print:hidden flex items-center justify-between">
        <span>
          💡 <strong>Petunjuk PDF:</strong> Pilih opsi printer <strong>&ldquo;Save as PDF&rdquo; / &ldquo;Simpan sebagai PDF&rdquo;</strong>.
        </span>
      </div>

      <div id="print-area" className="max-w-[21cm] mx-auto grid grid-cols-1 md:grid-cols-2 gap-4">
        {displayedStudents.length === 0 ? (
          <div className="md:col-span-2 bg-white p-12 rounded-xl border border-slate-300 text-center text-xs text-slate-500">
            Belum ada data plotting tersimpan untuk <strong>{filterRoomInfo}</strong>. Silakan lakukan plotting atau tambah siswa susulan di halaman utama ujian terlebih dahulu.
          </div>
        ) : (
          displayedStudents.map((st) => (
            <div
              key={st.id}
              className="kartu-box bg-white border-2 border-slate-900 p-3.5 font-sans text-slate-900 flex flex-col justify-between relative print:break-inside-avoid shadow-xs"
              style={{ width: '100%', minHeight: '9.3cm' }}
            >
              <div className="border-b-2 border-slate-900 pb-1.5 flex items-center gap-3">
                <div className="w-11 h-11 shrink-0 flex items-center justify-center">
                  <img
                    src={schoolCfg.logo_url || "/logo/logo.png"}
                    alt="Logo SMA Cendekia Nusantara"
                    className="w-full h-full object-contain"
                  />
                </div>

                <div className="text-center flex-1 pr-4">
                  <h2 className="text-[11px] font-black uppercase text-slate-900 leading-tight m-0 tracking-wide">
                    KARTU PESERTA
                  </h2>
                  <h3 className="text-[10px] font-bold uppercase text-slate-800 leading-tight m-0">
                    Asesmen Sumatif Akhir Semester
                  </h3>
                  <p className="text-[9.5px] font-black uppercase text-slate-900 m-0 mt-0.5">
                    SMA CENDEKIA NUSANTARA
                  </p>
                </div>
              </div>

              <table className="w-full text-[10px] font-medium border-collapse leading-relaxed my-2 text-slate-900">
                <tbody>
                  <tr>
                    <td className="w-24 font-bold py-0.5">No. Peserta</td>
                    <td className="w-3 text-center font-bold">:</td>
                    <td className="font-mono font-bold text-[11px] text-blue-900">{st.participant_number}</td>
                  </tr>
                  <tr>
                    <td className="font-bold py-0.5">Nama</td>
                    <td className="text-center font-bold">:</td>
                    <td className="font-bold uppercase truncate max-w-42.5">{st.name}</td>
                  </tr>
                  <tr>
                    <td className="font-bold py-0.5">NIS / NISN</td>
                    <td className="text-center font-bold">:</td>
                    <td>
                      {st.nis} / {st.nisn}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold py-0.5">TTL / Kelas</td>
                    <td className="text-center font-bold">:</td>
                    <td>
                      {st.pob}, {st.dob} ({st.class_name})
                    </td>
                  </tr>
                  <tr className="bg-slate-100/80">
                    <td className="font-bold py-0.5 text-slate-900">Ruangan / Meja</td>
                    <td className="text-center font-bold">:</td>
                    <td className="font-bold text-indigo-900">
                      {st.room_name} — Meja #{st.seat_number}
                    </td>
                  </tr>
                  <tr>
                    <td className="font-bold py-0.5">Sekolah Asal</td>
                    <td className="text-center font-bold">:</td>
                    <td className="font-semibold">SMA Cendekia Nusantara</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex items-end justify-between relative mt-1 pt-1 min-h-21.25">
                <div className="flex flex-col items-center justify-end pl-1 pb-0.5 z-10">
                  <div className="p-1 bg-white border border-slate-900 rounded-sm shadow-2xs flex items-center justify-center">
                    <img
                      src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(
                        st.nisn
                      )}`}
                      alt={`QR Code ${st.nisn}`}
                      className="w-14 h-14 object-contain"
                    />
                  </div>
                  <span className="text-[8px] font-mono font-bold text-slate-900 tracking-wider mt-1">
                    NISN: {st.nisn}
                  </span>
                </div>

                <img
                  src={schoolCfg.stempel_url || "/logo/stempel.png"}
                  alt="Stempel"
                  className="absolute right-20 bottom-1 w-20 h-20 object-contain pointer-events-none opacity-90 z-20"
                />

                <div className="text-center text-[9px] leading-tight z-10 relative pr-2">
                  <p className="m-0 font-medium">Bogor, 03 Desember 2026</p>
                  <p className="m-0 font-bold mb-1">Kepala Sekolah,</p>

                  <div className="h-10 flex items-center justify-center my-0.5">
                    <img
                      src={schoolCfg.ttd_kepsek_url || "/logo/tandatangan.png"}
                      alt="Tanda Tangan"
                      className="h-10 object-contain"
                    />
                  </div>

                  <p className="m-0 font-black underline uppercase text-slate-950 text-[9.5px]">
                    {kepsekName}
                  </p>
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
            display: grid !important;
            grid-template-columns: repeat(2, 1fr) !important;
            gap: 12px !important;
            background: white !important;
          }
          .kartu-box {
            border: 2px solid #000 !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            box-shadow: none !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 10mm;
          }
        }
      `}</style>
    </div>
  );
}