'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Printer, ArrowLeft, Loader2 } from 'lucide-react';

interface ParticipantSticker {
  id: string;
  participant_number: string;
  seat_number: number;
  room_id: string;
  room_name: string;
  student_name: string;
  student_class: string;
  nisn: string;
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

const parseParticipantSeq = (val: string): number => {
  const match = String(val || '').match(/(\d+)$/);
  if (!match) return Number.MAX_SAFE_INTEGER;
  const parsed = parseInt(match[1], 10);
  return Number.isNaN(parsed) ? Number.MAX_SAFE_INTEGER : parsed;
};

const sortStickersSynchronized = (a: ParticipantSticker, b: ParticipantSticker): number => {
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

  return String(a.student_name || '').localeCompare(String(b.student_name || ''), 'id');
};

export default function CetakStikerPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [rooms, setRooms] = useState<RoomData[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('all');
  const [allParticipants, setAllParticipants] = useState<ParticipantSticker[]>([]);

  const fetchSavedStickers = useCallback(async () => {
    setLoading(true);
    try {
      const searchParams = new URLSearchParams(window.location.search);
      let activeSessionId = searchParams.get('session');
      const urlRoomId = searchParams.get('room') || 'all';
      setSelectedRoomId(urlRoomId);

      // Kunci ke 1 sesi saja agar tidak menggabungkan beberapa sesi saat ?session= kosong
      if (!activeSessionId) {
        const { data: latestSession, error: sessErr } = await supabase
          .from('exam_sessions')
          .select('id')
          .order('created_at', { ascending: false })
          .limit(1)
          .maybeSingle();

        if (sessErr) {
          console.warn('Peringatan ambil sesi terakhir:', sessErr.message || sessErr);
        }
        activeSessionId = latestSession?.id ? String(latestSession.id) : null;
      }

      if (!activeSessionId) {
        setAllParticipants([]);
        return;
      }

      // 1. Ambil Master Ruangan Ujian
      let roomsList: RoomData[] = [];
      const { data: roomRes, error: roomErr } = await supabase
        .from('exam_rooms')
        .select('*')
        .order('created_at', { ascending: true });

      if (roomErr) {
        console.warn('Peringatan ambil exam_rooms:', roomErr.message || roomErr);
      } else if (roomRes && roomRes.length > 0) {
        roomsList = roomRes.map((r: any) => ({
          id: String(r.id),
          name: r.name || r.room_name || r.nama_ruangan || 'Ruangan',
          capacity: Number(r.capacity || r.kapasitas || r.quota || 20),
        }));
      }
      setRooms(roomsList);

      // 2. Ambil data peserta tersimpan + relasi student (sama seperti cetak-kartu)
      const { data: participantData, error } = await supabase
        .from('exam_participants')
        .select(`
          id,
          seat_number,
          participant_number,
          room_id,
          student:student_id (*)
        `)
        .eq('session_id', activeSessionId);

      if (error) {
        throw new Error(error.message || error.details || JSON.stringify(error));
      }

      if (!participantData || participantData.length === 0) {
        setAllParticipants([]);
        return;
      }

      const activePart = participantData.filter((item: any) => {
        const st = Array.isArray(item.student) ? item.student[0] : item.student;
        return st && !isAlumniStudent(st);
      });

      const roomMap = new Map<string, RoomData>();
      roomsList.forEach((r) => roomMap.set(String(r.id), r));

      const formatted: ParticipantSticker[] = activePart.map((item: any, idx: number) => {
        const st = Array.isArray(item.student) ? item.student[0] : item.student || {};
        const resolvedRoomId = String(item.room_id || '');
        const matchedRoom = roomMap.get(resolvedRoomId);
        const roomName = matchedRoom?.name || item.room_name || 'Ruangan';

        return {
          id: String(item.id || idx),
          participant_number: item.participant_number || '-',
          seat_number: Number(item.seat_number) || 0,
          room_id: resolvedRoomId,
          room_name: roomName,
          student_name: String(st.name || st.full_name || st.nama || 'Siswa')
            .toUpperCase()
            .trim(),
          student_class: st.class_name || st.class_grade || st.class || st.kelas || '-',
          nisn: st.nisn || st.nis || '-',
        };
      });

      formatted.sort(sortStickersSynchronized);
      setAllParticipants(formatted);
    } catch (err: any) {
      console.error('Error loading sticker data:', err?.message || err);
      setAllParticipants([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchSavedStickers();
  }, [fetchSavedStickers]);

  const handleRoomChange = (newRoomId: string) => {
    setSelectedRoomId(newRoomId);
    const url = new URL(window.location.href);
    if (newRoomId === 'all') {
      url.searchParams.delete('room');
    } else {
      url.searchParams.set('room', newRoomId);
    }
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

  const displayedParticipants =
    selectedRoomId === 'all'
      ? allParticipants
      : allParticipants.filter((p) => String(p.room_id) === String(selectedRoomId));

  const selectedRoomObj = rooms.find((r) => String(r.id) === String(selectedRoomId));
  const filterRoomInfo =
    selectedRoomId === 'all'
      ? 'Semua Ruangan'
      : selectedRoomObj?.name || displayedParticipants[0]?.room_name || 'Ruangan Terpilih';

  const chunkArray = (array: ParticipantSticker[], chunkSize: number) => {
    const chunks = [];
    for (let i = 0; i < array.length; i += chunkSize) {
      chunks.push(array.slice(i, i + chunkSize));
    }
    return chunks;
  };

  const pages = chunkArray(displayedParticipants, 12);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-700 font-sans">
        <div className="flex items-center gap-2 text-sm font-semibold">
          <Loader2 className="animate-spin text-amber-600" size={20} /> Memuat label meja tersimpan...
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
            <label htmlFor="room-print-select" className="text-[11px] font-bold text-slate-600 uppercase">
              Ruangan:
            </label>
            <select
              id="room-print-select"
              value={selectedRoomId}
              onChange={(e) => handleRoomChange(e.target.value)}
              className="bg-transparent font-bold text-xs text-slate-900 focus:outline-none cursor-pointer"
            >
              <option value="all">Semua Ruangan ({allParticipants.length})</option>
              {rooms.map((r) => {
                const count = allParticipants.filter((p) => String(p.room_id) === String(r.id)).length;
                return (
                  <option key={r.id} value={String(r.id)}>
                    {r.name} ({count} Meja)
                  </option>
                );
              })}
            </select>
          </div>

          <span className="bg-blue-50 text-blue-700 px-2.5 py-1 rounded border border-blue-200 font-bold">
            📍 {filterRoomInfo}
          </span>
          <span>
            Tampil: <strong>{displayedParticipants.length} Label Meja</strong> (12 per A4)
          </span>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          disabled={displayedParticipants.length === 0}
          className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 disabled:bg-slate-300 text-slate-950 rounded-lg flex items-center gap-2 text-xs font-bold cursor-pointer border-none shadow-md transition-all"
        >
          <Printer size={16} /> Cetak Label Meja (A4)
        </button>
      </div>

      <div id="print-area" className="max-w-[210mm] mx-auto space-y-8 print:space-y-0 print:m-0">
        {pages.length === 0 ? (
          <div className="bg-white p-12 rounded-xl border border-slate-300 text-center text-slate-500 text-sm">
            Belum ada data plotting tersimpan untuk <strong>{filterRoomInfo}</strong>. Silakan lakukan plotting atau tambah siswa susulan di halaman utama ujian terlebih dahulu.
          </div>
        ) : (
          pages.map((pageStickers, pageIdx) => (
            <div
              key={pageIdx}
              className={`bg-white w-[210mm] min-h-[297mm] p-[8mm] mx-auto shadow-xl print:shadow-none print:m-0 print:p-0 border border-slate-300 print:border-none box-border flex flex-col justify-center ${
                pageIdx < pages.length - 1 ? 'page-break' : ''
              }`}
            >
              <div className="grid grid-cols-3 gap-3.5 justify-items-center content-center w-full">
                {pageStickers.map((stiker) => (
                  <div
                    key={stiker.id}
                    className="kartu-meja-box bg-white border-2 border-slate-900 text-slate-900 font-sans box-border p-2 flex flex-col justify-between relative shadow-xs print:shadow-none print:break-inside-avoid rounded-xs"
                    style={{ width: '6.3cm', height: '5.6cm' }}
                  >
                    <div className="text-center border-b-2 border-slate-900 pb-1">
                      <p className="text-[7px] font-bold uppercase m-0 leading-none text-slate-700">
                        Nomor Tempel di Meja Peserta
                      </p>
                      <h3 className="text-[9px] font-black uppercase m-0 leading-tight tracking-wide mt-0.5">
                        ASESMEN SUMATIF AKHIR SEMESTER
                      </h3>
                      <h4 className="text-[8px] font-bold uppercase m-0 leading-none text-blue-950 mt-0.5">
                        SMA CENDEKIA NUSANTARA
                      </h4>
                    </div>

                    <div className="flex justify-between items-center my-auto pt-1.5 gap-1.5">
                      <table className="text-[8.5px] font-bold leading-relaxed flex-1 min-w-0">
                        <tbody>
                          <tr>
                            <td className="w-16 py-0.5 text-slate-700 align-top">Nama Peserta</td>
                            <td className="w-2 py-0.5 align-top">:</td>
                            <td className="py-0.5 uppercase font-black text-slate-950 break-words leading-tight">
                              {stiker.student_name}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-700">No. Peserta</td>
                            <td className="w-2 py-0.5">:</td>
                            <td className="py-0.5 font-mono font-black text-blue-950">
                              {stiker.participant_number}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-700">No. Meja</td>
                            <td className="w-2 py-0.5">:</td>
                            <td className="py-0.5 font-mono font-black text-slate-900">
                              #{String(stiker.seat_number).padStart(2, '0')}
                            </td>
                          </tr>
                          <tr>
                            <td className="py-0.5 text-slate-700">Kelas</td>
                            <td className="w-2 py-0.5">:</td>
                            <td className="py-0.5 font-black">{stiker.student_class}</td>
                          </tr>
                        </tbody>
                      </table>

                      <div className="flex flex-col items-center gap-1.5 shrink-0">
                        <div className="border-2 border-slate-900 bg-white text-center w-10 shrink-0 shadow-2xs">
                          <div className="text-[6px] font-bold border-b border-slate-900 bg-slate-100 py-0.5 uppercase">
                            Ruang
                          </div>
                          <div className="text-[12px] font-black py-0.5 leading-none text-slate-950 font-mono">
                            {stiker.room_name.replace(/[^0-9]/g, '') || '01'}
                          </div>
                        </div>

                        <div className="bg-white p-0.5 border border-slate-900 rounded-2xs flex items-center justify-center">
                          <img
                            src={`https://api.qrserver.com/v1/create-qr-code/?size=120x120&data=${encodeURIComponent(
                              stiker.nisn
                            )}`}
                            alt={`QR ${stiker.nisn}`}
                            className="w-11 h-11 object-contain"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="border-t border-slate-300 pt-0.5 flex justify-between items-center text-[6px] font-semibold text-slate-500">
                      <span>NISN: {stiker.nisn}</span>
                      <span>smacendekianusantara.sch.id</span>
                    </div>
                  </div>
                ))}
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
          .kartu-meja-box {
            width: 6.3cm !important;
            height: 5.6cm !important;
            page-break-inside: avoid !important;
            break-inside: avoid !important;
            background-color: #ffffff !important;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          @page {
            size: A4 portrait;
            margin: 6mm;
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