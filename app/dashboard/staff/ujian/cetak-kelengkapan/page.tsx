import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import { useState, useEffect, Suspense, useCallback } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Printer, ArrowLeft, Loader2, Filter, RefreshCw, AlertCircle } from 'lucide-react';

interface ExamRoom {
  id: string;
  room_code: string;
  room_name: string;
}

interface StudentItem {
  id: string;
  participant_number: string;
  seat_number: number;
  student_name: string;
  student_class: string;
  room_id: string;
}

// Helper untuk menormalisasi properti ruangan dari Supabase
const normalizeRoom = (r: any, idx: number): ExamRoom => {
  const code =
    r.room_code ||
    r.code ||
    r.kode ||
    r.kode_ruangan ||
    `R-0${idx + 1}`;

  const name =
    r.room_name ||
    r.name ||
    r.nama ||
    r.nama_ruangan ||
    (code ? `Ruangan ${code}` : `Ruang Ujian ${idx + 1}`);

  return {
    id: String(r.id || `room-${idx + 1}`),
    room_code: String(code),
    room_name: String(name),
  };
};

function CetakKelengkapanContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sessionId = searchParams.get('session');
  const urlRoomId = searchParams.get('room');

  const [loading, setLoading] = useState(true);
  const [docType, setDocType] = useState<
    | 'papan-ruang'
    | 'tempel-pintu'
    | 'label-meja'
    | 'denah-ruang'
    | 'tata-tertib'
    | 'plang-tas'
    | 'plang-hening'
    | 'surat-izin'
  >('denah-ruang');

  const [rooms, setRooms] = useState<ExamRoom[]>([]);
  const [students, setStudents] = useState<StudentItem[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>('ALL');
  const [ketuaPelaksana, setKetuaPelaksana] = useState('Hendra Saputra, S.Kom.');

  // Menentukan apakah jenis dokumen saat ini berupa Plang (Landscape)
  const isLandscape = ['papan-ruang', 'plang-tas', 'plang-hening'].includes(docType);

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Ambil Data Kepala Sekolah / Ketua Pelaksana
      const { data: kepsekData } = await supabase
        .from('teacher')
        .select('*')
        .or('jabatan.ilike.%kepala%,role.ilike.%kepsek%,is_kepsek.eq.true')
        .limit(1);

      if (kepsekData && kepsekData.length > 0) {
        setKetuaPelaksana(kepsekData[0].name || kepsekData[0].nama || 'Hendra Saputra, S.Kom.');
      }

      // 2. Ambil Data Peserta Ujian
      let partQuery = supabase
        .from('exam_participants')
        .select(`
          id, participant_number, seat_number, room_id, session_id,
          student ( * ),
          exam_rooms ( * )
        `)
        .order('seat_number', { ascending: true });

      if (sessionId) {
        partQuery = partQuery.eq('session_id', sessionId);
      }

      const { data: partData, error: partErr } = await partQuery;
      if (partErr) console.error('Error fetching participants:', partErr);

      let formattedStudents: StudentItem[] = [];
      if (partData && partData.length > 0) {
        formattedStudents = partData.map((item: any) => {
          const st = Array.isArray(item.student) ? item.student[0] : (item.student || {});
          const rm = Array.isArray(item.exam_rooms) ? item.exam_rooms[0] : item.exam_rooms;
          return {
            id: String(item.id),
            participant_number: item.participant_number || '-',
            seat_number: Number(item.seat_number) || 0,
            student_name: String(st.name || st.full_name || st.nama || 'Siswa').toUpperCase().trim(),
            student_class: st.class_grade || st.class_name || st.class || st.kelas || '-',
            room_id: String(item.room_id || (rm ? rm.id : '')),
          };
        });
        formattedStudents.sort((a, b) => a.seat_number - b.seat_number);
        setStudents(formattedStudents);
      } else {
        setStudents([]);
      }

      // 3. Ambil Data Ruangan Ujian
      let roomList: ExamRoom[] = [];

      if (sessionId) {
        const { data: roomSessionData } = await supabase
          .from('exam_rooms')
          .select('*')
          .eq('session_id', sessionId);

        if (roomSessionData && roomSessionData.length > 0) {
          roomList = roomSessionData.map((r: any, i: number) => normalizeRoom(r, i));
        }
      }

      if (roomList.length === 0) {
        const { data: allRooms } = await supabase.from('exam_rooms').select('*');
        if (allRooms && allRooms.length > 0) {
          roomList = allRooms.map((r: any, i: number) => normalizeRoom(r, i));
        }
      }

      if (roomList.length === 0 && partData && partData.length > 0) {
        const roomMap = new Map<string, any>();
        partData.forEach((p: any) => {
          const rm = Array.isArray(p.exam_rooms) ? p.exam_rooms[0] : p.exam_rooms;
          if (rm && rm.id) {
            roomMap.set(String(rm.id), rm);
          } else if (p.room_id) {
            if (!roomMap.has(String(p.room_id))) {
              roomMap.set(String(p.room_id), {
                id: p.room_id,
                code: `R-0${roomMap.size + 1}`,
                name: `Ruang Ujian ${roomMap.size + 1}`,
              });
            }
          }
        });
        roomList = Array.from(roomMap.values()).map((r: any, i: number) => normalizeRoom(r, i));
      }

      roomList.sort((a, b) => a.room_code.localeCompare(b.room_code, undefined, { numeric: true }));
      setRooms(roomList);

      if (urlRoomId && urlRoomId !== 'all' && urlRoomId !== 'ALL') {
        const matched = roomList.find((r) => String(r.id) === String(urlRoomId));
        if (matched) {
          setSelectedRoomId(matched.id);
        }
      }
    } catch (err: any) {
      console.error('Gagal memuat data cetak:', err);
    } finally {
      setLoading(false);
    }
  }, [sessionId, urlRoomId]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleRoomSelectChange = (newRoomId: string) => {
    setSelectedRoomId(newRoomId);
    const url = new URL(window.location.href);
    if (newRoomId === 'ALL') {
      url.searchParams.set('room', 'all');
    } else {
      url.searchParams.set('room', newRoomId);
    }
    window.history.replaceState({}, '', url.toString());
  };

  const handleBack = () => {
    if (
      window.location.hostname === 'smacendekianusantara.sch.id' ||
      window.location.hostname.endsWith('.smacendekianusantara.sch.id')
    ) {
      window.location.href = 'https://smacendekianusantara.sch.id/dashboard/staff/ujian';
    } else {
      router.push('/dashboard/staff/ujian');
    }
  };

  const filteredRooms =
    selectedRoomId === 'ALL'
      ? rooms
      : rooms.filter((r) => String(r.id) === String(selectedRoomId));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-700 font-sans">
        <div className="flex items-center gap-3 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
          <Loader2 className="animate-spin text-blue-600" size={22} />
          <span className="text-sm font-semibold">Memuat data dokumen ujian...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-200 p-4 md:p-8 font-sans antialiased text-slate-900 text-left">
      {/* TOOLBAR KONTROL */}
      <div className="max-w-6xl mx-auto mb-6 bg-white p-4 rounded-xl border border-slate-300 shadow-sm flex flex-col md:flex-row items-center justify-between gap-4 print:hidden">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <button
            type="button"
            onClick={handleBack}
            className="px-3 py-2 text-slate-600 hover:bg-slate-100 rounded-lg flex items-center gap-2 text-xs font-semibold cursor-pointer border-none transition-colors"
          >
            <ArrowLeft size={16} /> Kembali
          </button>

          {/* DOKUMEN TYPE SELECTOR */}
          <select
            value={docType}
            onChange={(e) => setDocType(e.target.value as any)}
            className="h-9 px-3 bg-slate-50 border border-slate-300 rounded-lg text-xs font-bold outline-none cursor-pointer focus:ring-2 focus:ring-blue-500"
          >
            <option value="denah-ruang">4. Denah Tempat Duduk Ujian (Grid Ruangan)</option>
            <option value="papan-ruang">1. Plang Nama Ruangan (Landscape A4)</option>
            <option value="tempel-pintu">2. Daftar Peserta Tempel Pintu (Portrait A4)</option>
            <option value="label-meja">3. Stiker / Label Nomor Meja Peserta (Grid 3x4 A4)</option>
            <option value="tata-tertib">5. Poster Tata Tertib Ujian (Portrait A4)</option>
            <option value="plang-tas">6. Plang "TARO TAS & HP DISINI" (Landscape A4)</option>
            <option value="plang-hening">7. Plang "HARAP TENANG! SEDANG UJIAN" (Landscape A4)</option>
            <option value="surat-izin">8. Surat Izin Keluar / Telat Masuk (Mini Slip 4-in-1)</option>
          </select>

          {/* FILTER RUANGAN */}
          {['papan-ruang', 'tempel-pintu', 'label-meja', 'denah-ruang'].includes(docType) && (
            <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-lg border border-slate-200 text-xs">
              <Filter size={14} className="text-slate-500" />
              <select
                value={selectedRoomId}
                onChange={(e) => handleRoomSelectChange(e.target.value)}
                className="bg-transparent font-semibold text-slate-800 outline-none cursor-pointer"
              >
                <option value="ALL">-- Cetak Semua Ruangan ({rooms.length}) --</option>
                {rooms.map((rm) => (
                  <option key={rm.id} value={rm.id}>
                    {rm.room_name} ({rm.room_code})
                  </option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            type="button"
            onClick={fetchData}
            title="Refresh Data"
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg border-none cursor-pointer transition-colors"
          >
            <RefreshCw size={16} />
          </button>

          <button
            type="button"
            onClick={() => window.print()}
            disabled={
              rooms.length === 0 &&
              ['papan-ruang', 'tempel-pintu', 'label-meja', 'denah-ruang'].includes(docType)
            }
            className="w-full md:w-auto px-5 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-400 text-white rounded-lg flex items-center justify-center gap-2 text-xs font-bold cursor-pointer border-none shadow-md transition-all"
          >
            <Printer size={16} /> Cetak Dokumen ({isLandscape ? 'Landscape' : 'Portrait'})
          </button>
        </div>
      </div>

      {/* WARNING JIKA DATA KOSONG */}
      {rooms.length === 0 &&
        ['papan-ruang', 'tempel-pintu', 'label-meja', 'denah-ruang'].includes(docType) && (
          <div className="max-w-xl mx-auto my-12 p-8 bg-white rounded-2xl border border-slate-300 shadow-sm text-center space-y-4">
            <AlertCircle size={48} className="mx-auto text-amber-500" />
            <h3 className="text-lg font-bold text-slate-800 m-0">Data Ruangan / Peserta Tidak Ditemukan</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              Sistem tidak menemukan ruangan atau peserta yang terdaftar untuk Sesi Ujian ini. Pastikan Anda sudah membuat ruangan dan melakukan <b>Plotting Peserta Ujian</b>.
            </p>
            <div className="pt-2">
              <button
                type="button"
                onClick={fetchData}
                className="px-4 py-2 bg-slate-900 text-white text-xs font-bold rounded-lg hover:bg-slate-800 cursor-pointer border-none"
              >
                Coba Muat Ulang
              </button>
            </div>
          </div>
        )}

      {/* AREA CETAK DOKUMEN A4 */}
      <div
        id="print-area"
        className={`${isLandscape ? 'max-w-[297mm]' : 'max-w-[210mm]'} mx-auto space-y-8 print:space-y-0 print:m-0`}
      >
        {/* 1. PAPAN NAMA RUANGAN UJIAN (LANDSCAPE A4) */}
        {docType === 'papan-ruang' &&
          filteredRooms.map((room, idx) => (
            <div
              key={room.id}
              className={`bg-white w-[297mm] min-h-[210mm] p-[10mm] mx-auto border-4 border-slate-900 box-border flex flex-col justify-between text-center ${
                idx < filteredRooms.length - 1 ? 'page-break' : ''
              }`}
            >
              <img
                src={schoolCfg.kop_surat_url || "/logo/kop.png"}
                alt="Kop"
                className="w-full h-auto max-h-[32mm] object-contain block mx-auto"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />

              <div className="space-y-4 my-auto">
                <p className="text-xl font-bold uppercase tracking-widest text-slate-600 m-0">RUANG UJIAN</p>
                <h1 className="text-8xl font-black uppercase text-slate-950 m-0 tracking-tight leading-none">
                  {room.room_name}
                </h1>
                <p className="text-2xl font-semibold text-slate-700 m-0 uppercase font-mono bg-slate-100 py-2 border-y-2 border-slate-900 w-2/3 mx-auto">
                  KODE RUANG: {room.room_code}
                </p>
              </div>

              <div className="border-t-2 border-slate-900 pt-3 text-xs font-bold uppercase tracking-wider">
                PANITIA PELAKSANAAN UJIAN SATUAN PENDIDIKAN &bull; SMA CENDEKIA NUSANTARA
              </div>
            </div>
          ))}

        {/* 2. DAFTAR PESERTA TEMPEL PINTU RUANGAN (PORTRAIT A4) */}
        {docType === 'tempel-pintu' &&
          filteredRooms.map((room, idx) => {
            const roomStudents = students.filter((s) => String(s.room_id) === String(room.id));
            return (
              <div
                key={room.id}
                className={`bg-white w-[210mm] min-h-[297mm] p-[8mm] mx-auto border border-slate-300 box-border flex flex-col justify-between ${
                  idx < filteredRooms.length - 1 ? 'page-break' : ''
                }`}
              >
                <div>
                  <img
                    src={schoolCfg.kop_surat_url || "/logo/kop.png"}
                    alt="Kop"
                    className="w-full h-auto block mb-2"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                  <div className="border-y border-slate-900 py-1.5 text-center mb-3 bg-slate-50">
                    <h2 className="text-xs font-extrabold uppercase m-0">DAFTAR PESERTA UJIAN (TEMPEL PINTU)</h2>
                    <p className="text-[10px] font-bold text-slate-700 m-0 uppercase">
                      {room.room_name} ({room.room_code}) &bull; T.A 2026/2027
                    </p>
                  </div>

                  <table className="w-full text-[9px] border-collapse border border-slate-900">
                    <thead>
                      <tr className="bg-slate-200 border-b border-slate-900 font-bold uppercase text-center">
                        <th className="p-1.5 border border-slate-900 w-8">No</th>
                        <th className="p-1.5 border border-slate-900 w-16">No. Meja</th>
                        <th className="p-1.5 border border-slate-900 w-28">No. Peserta</th>
                        <th className="p-1.5 border border-slate-900 text-left pl-2">Nama Lengkap Siswa</th>
                        <th className="p-1.5 border border-slate-900 w-20">Kelas</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roomStudents.length > 0 ? (
                        roomStudents.map((st, i) => (
                          <tr key={st.id} className="border-b border-slate-400 text-center hover:bg-slate-50">
                            <td className="p-1 border border-slate-900 font-semibold">{i + 1}</td>
                            <td className="p-1 border border-slate-900 font-bold bg-slate-100">{st.seat_number}</td>
                            <td className="p-1 border border-slate-900 font-mono font-bold text-blue-900">
                              {st.participant_number}
                            </td>
                            <td className="p-1 border border-slate-900 text-left pl-2 uppercase font-semibold">
                              {st.student_name}
                            </td>
                            <td className="p-1 border border-slate-900 font-medium">{st.student_class}</td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="p-4 text-center text-slate-500 font-medium italic border border-slate-900">
                            Belum ada peserta di ruangan ini.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>

                <div className="flex justify-between items-end text-[9px] pt-4 border-t border-slate-300">
                  <div>
                    <p className="m-0 font-bold">Panitia Pelaksana Ujian</p>
                    <p className="m-0 text-slate-600">Kapasitas Terisi: {roomStudents.length} Siswa</p>
                  </div>
                  <div className="text-center">
                    <p className="m-0">
                      Bogor, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <p className="m-0 font-bold mb-8">Ketua Panitia / Kepsek,</p>
                    <p className="m-0 font-bold underline uppercase">( {ketuaPelaksana} )</p>
                  </div>
                </div>
              </div>
            );
          })}

        {/* 3. STIKER / LABEL NOMOR MEJA PESERTA */}
        {docType === 'label-meja' &&
          filteredRooms.map((room) => {
            const roomStudents = students.filter((s) => String(s.room_id) === String(room.id));
            const pageSize = 12;
            const pages = Array.from({ length: Math.ceil(roomStudents.length / pageSize) || 1 }, (_, i) =>
              roomStudents.slice(i * pageSize, i * pageSize + pageSize)
            );

            const roomNumDisplay = room.room_code.replace(/[^0-9]/g, '').padStart(2, '0') || room.room_code;

            return pages.map((pageStudents, pageIdx) => (
              <div
                key={`${room.id}-p${pageIdx}`}
                className={`bg-white w-[210mm] min-h-[297mm] p-[8mm] mx-auto border border-slate-300 box-border grid grid-cols-3 gap-2.5 auto-rows-max ${
                  pageIdx < pages.length - 1 ? 'page-break' : ''
                }`}
              >
                {pageStudents.map((st) => (
                  <div
                    key={st.id}
                    className="border border-slate-900 p-2.5 rounded-sm bg-white flex flex-col justify-between text-left h-[48mm] box-border shadow-xs"
                  >
                    <div className="text-center border-b border-slate-900 pb-1 mb-1">
                      <p className="text-[7px] font-bold uppercase tracking-wider text-slate-800 m-0 leading-none mb-0.5">
                        NOMOR TEMPEL DI MEJA PESERTA
                      </p>
                      <h4 className="text-[9.5px] font-black uppercase text-slate-900 m-0 leading-tight">
                        PENILAIAN TENGAH SEMESTER
                      </h4>
                      <p className="text-[7.5px] font-bold uppercase text-slate-800 m-0 leading-none mt-0.5">
                        SMA CENDEKIA NUSANTARA
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-1 my-auto">
                      <div className="space-y-1 text-[8.5px] font-semibold flex-1 min-w-0 pr-1">
                        <div className="flex items-start gap-1">
                          <span className="w-16 shrink-0 text-slate-700">Nama Peserta</span>
                          <span className="shrink-0">:</span>
                          <span className="font-extrabold text-slate-950 uppercase truncate leading-tight">
                            {st.student_name}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-16 shrink-0 text-slate-700">No. Peserta</span>
                          <span className="shrink-0">:</span>
                          <span className="font-bold text-slate-900 font-mono">
                            {st.participant_number}
                          </span>
                        </div>
                        <div className="flex items-center gap-1">
                          <span className="w-16 shrink-0 text-slate-700">Kelas</span>
                          <span className="shrink-0">:</span>
                          <span className="font-bold text-slate-900">
                            {st.student_class}
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col items-center gap-1 shrink-0">
                        <div className="border border-slate-900 rounded px-1.5 py-0.5 text-center min-w-[34px] bg-slate-50">
                          <span className="block text-[6px] font-bold uppercase text-slate-700 leading-none">
                            RUANG
                          </span>
                          <span className="block text-[11px] font-black font-mono text-slate-950 leading-tight">
                            {roomNumDisplay}
                          </span>
                        </div>
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(
                            st.participant_number
                          )}`}
                          alt="QR"
                          className="w-10 h-10 object-contain"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ));
          })}

        {/* 4. DENAH TEMPAT DUDUK (DINAMIS SESUAI JUMLAH KURSI / SISWA) */}
        {docType === 'denah-ruang' &&
          filteredRooms.map((room, idx) => {
            const roomStudents = students.filter((s) => String(s.room_id) === String(room.id));
            const maxSeatNum = roomStudents.reduce(
              (max, s) => (Number(s.seat_number) > max ? Number(s.seat_number) : max),
              0
            );
            const totalSeats = Math.max(16, roomStudents.length, maxSeatNum);

            return (
              <div
                key={room.id}
                className={`bg-white w-[210mm] min-h-[297mm] p-[10mm] mx-auto border border-slate-300 box-border flex flex-col justify-between ${
                  idx < filteredRooms.length - 1 ? 'page-break' : ''
                }`}
              >
                <div>
                  <img
                    src={schoolCfg.kop_surat_url || "/logo/kop.png"}
                    alt="Kop"
                    className="w-full h-auto block mb-2"
                    onError={(e) => (e.currentTarget.style.display = 'none')}
                  />
                  <div className="border-y border-slate-900 py-1.5 text-center mb-4 bg-slate-100">
                    <h2 className="text-xs font-black uppercase m-0">DENAH TEMPAT DUDUK PESERTA UJIAN</h2>
                    <p className="text-[10px] font-bold text-slate-700 m-0 uppercase">
                      {room.room_name} ({room.room_code}) &bull; TERISI: {roomStudents.length} SISWA ({totalSeats} BANGKU)
                    </p>
                  </div>

                  <div className="w-2/3 mx-auto mb-6 p-2 bg-slate-200 border-2 border-slate-900 text-center rounded text-[10px] font-bold uppercase tracking-wider">
                    &bull; PAPAN TULIS / MEJA PENGAWAS UJIAN &bull;
                  </div>

                  <div className="grid grid-cols-4 gap-3 my-4">
                    {Array.from({ length: totalSeats }).map((_, i) => {
                      const seatIdx = i + 1;
                      const st =
                        roomStudents.find((s) => Number(s.seat_number) === seatIdx) ||
                        roomStudents[i];

                      return (
                        <div
                          key={seatIdx}
                          className={`p-2 border-2 rounded-lg text-center h-[28mm] flex flex-col justify-between text-[8.5px] ${
                            st
                              ? 'border-slate-900 bg-white shadow-xs'
                              : 'border-dashed border-slate-300 bg-slate-50'
                          }`}
                        >
                          <div className="flex justify-between items-center border-b border-slate-200 pb-0.5">
                            <span className="font-bold text-slate-500">BANGKU</span>
                            <span className="font-extrabold font-mono text-slate-900 bg-slate-100 px-1 rounded">
                              {st?.seat_number || seatIdx}
                            </span>
                          </div>
                          {st ? (
                            <div className="my-auto">
                              <p className="font-extrabold text-[9px] uppercase line-clamp-2 leading-tight text-slate-950">
                                {st.student_name}
                              </p>
                              <p className="text-[8px] font-mono text-blue-900 font-bold m-0 mt-0.5">
                                {st.participant_number}
                              </p>
                            </div>
                          ) : (
                            <p className="my-auto text-slate-400 italic font-semibold">KOSONG</p>
                          )}
                          <span className="text-[7.5px] text-slate-500 font-medium">
                            {st ? st.student_class : '-'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="flex justify-between items-end text-[9px] border-t border-slate-900 pt-3">
                  <div className="space-y-1">
                    <p className="m-0 font-bold">Catatan Denah:</p>
                    <p className="m-0 text-slate-600">
                      &bull; Meja diisi urut nomor bangku 1 s.d. {roomStudents.length}.
                    </p>
                  </div>
                  <div className="text-center">
                    <p className="m-0">Mengetahui,</p>
                    <p className="m-0 font-bold mb-8">Ketua Panitia Ujian</p>
                    <p className="m-0 font-bold underline uppercase">( {ketuaPelaksana} )</p>
                  </div>
                </div>
              </div>
            );
          })}

        {/* 5. TATA TERTIB UJIAN */}
        {docType === 'tata-tertib' && (
          <div className="bg-white w-[210mm] min-h-[297mm] p-[10mm] mx-auto border-2 border-slate-900 box-border flex flex-col justify-between text-xs space-y-4">
            <div>
              <img
                src={schoolCfg.kop_surat_url || "/logo/kop.png"}
                alt="Kop"
                className="w-full h-auto block mb-2"
                onError={(e) => (e.currentTarget.style.display = 'none')}
              />
              <div className="border-y-2 border-slate-900 py-2 text-center mb-4">
                <h2 className="text-sm font-black uppercase m-0 tracking-wide">TATA TERTIB PESERTA UJIAN</h2>
                <p className="text-[10px] font-bold text-slate-700 m-0 uppercase">
                  SMA CENDEKIA NUSANTARA &bull; T.A. 2026/2027
                </p>
              </div>

              <ol className="list-decimal pl-5 space-y-2.5 text-[11px] leading-relaxed font-medium">
                <li>Peserta ujian wajib hadir 15 menit sebelum ujian dimulai.</li>
                <li>Peserta wajib membawa Kartu Peserta Ujian dan meletakkannya di atas meja ujian.</li>
                <li>Peserta wajib menggunakan seragam sekolah rapi dan lengkap sesuai ketentuan hari berjalan.</li>
                <li>Tas, buku, HP, dan alat komunikasi elektronik lainnya wajib ditaruh di depan kelas/tempat yang disediakan.</li>
                <li>Peserta hanya diperbolehkan membawa alat tulis (pulpen, pensil, penghapus, penggaris) ke atas meja.</li>
                <li>Dilarang keras bekerjasama, menyontek, atau memberi bantuan jawaban dalam bentuk apapun.</li>
                <li>Peserta yang terlambat hanya boleh masuk setelah mendapat izin tertulis dari Panitia Ujian.</li>
                <li>Selama ujian berlangsung, peserta dilarang meninggalkan ruangan tanpa izin Pengawas.</li>
                <li>Peserta yang telah selesai mengerjakan dapat meninggalkan ruangan setelah dipersilakan Pengawas.</li>
              </ol>
            </div>

            <div className="flex justify-between items-end border-t border-slate-900 pt-4 text-[10px]">
              <div>
                <p className="m-0 font-bold">Panitia Pelaksana Ujian</p>
                <p className="m-0 text-slate-500">Ditetapkan di Bogor</p>
              </div>
              <div className="text-center">
                <p className="m-0">Kepala Sekolah / Ketua Pelaksana,</p>
                <p className="m-0 font-bold mb-10 underline uppercase">( {ketuaPelaksana} )</p>
              </div>
            </div>
          </div>
        )}

        {/* 6. PLANG "TARO TAS DAN HP DISINI" (LANDSCAPE A4) */}
        {docType === 'plang-tas' && (
          <div className="bg-white w-[297mm] min-h-[210mm] p-[10mm] mx-auto border-8 border-dashed border-slate-950 box-border flex flex-col justify-between text-center">
            <div className="space-y-2">
              <p className="text-base font-bold uppercase text-slate-600 m-0 tracking-widest">
                --- PERHATIAN WAJIB PESERTA ---
              </p>
              <h1 className="text-7xl font-black uppercase text-slate-950 m-0 leading-tight">
                TARO TAS & HP DISINI!
              </h1>
            </div>

            <div className="my-auto py-6 bg-slate-100 border-2 border-slate-900 rounded-2xl w-5/6 mx-auto">
              <p className="text-3xl font-black uppercase text-slate-900 m-0">
                HP DALAM KEADAAN MATI / SILENT
              </p>
              <p className="text-base text-slate-700 m-0 mt-2 font-bold">
                Dilarang membawa perangkat elektronik ke atas meja ujian.
              </p>
            </div>

            <p className="text-xs font-bold uppercase text-slate-900 m-0 tracking-wider">
              PANITIA UJIAN SATUAN PENDIDIKAN &bull; SMA CENDEKIA NUSANTARA
            </p>
          </div>
        )}

        {/* 7. PLANG "HARAP TENANG! SEDANG UJIAN" (LANDSCAPE A4) */}
        {docType === 'plang-hening' && (
          <div className="bg-white w-[297mm] min-h-[210mm] p-[10mm] mx-auto border-8 border-slate-950 box-border flex flex-col justify-between text-center">
            <div className="space-y-2">
              <p className="text-xl font-black uppercase text-rose-700 m-0 tracking-widest">
                --- PERINGATAN AREA HENING ---
              </p>
              <h1 className="text-8xl font-black uppercase text-slate-950 m-0 leading-tight">
                HARAP TENANG!
              </h1>
              <h2 className="text-4xl font-extrabold uppercase text-slate-800 m-0">
                SEDANG BERLANGSUNG UJIAN
              </h2>
            </div>

            <div className="my-auto py-5 border-y-4 border-slate-900 bg-amber-50">
              <p className="text-2xl font-black uppercase text-slate-900 m-0">
                DILARANG GADUH / BERSUARA DI KORIDOR KELAS
              </p>
            </div>

            <p className="text-xs font-bold uppercase text-slate-900 m-0 tracking-wider">
              SMA CENDEKIA NUSANTARA &bull; TAHUN PELAJARAN 2026/2027
            </p>
          </div>
        )}

        {/* 8. SURAT IZIN KELUAR / TELAT MASUK (SLIP 4-IN-1) */}
        {docType === 'surat-izin' && (
          <div className="bg-white w-[210mm] min-h-[297mm] p-[8mm] mx-auto border border-slate-300 box-border grid grid-cols-2 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="border-2 border-slate-900 p-3 flex flex-col justify-between h-[135mm] text-[9px] box-border">
                <div>
                  <div className="border-b-2 border-slate-900 pb-1 mb-2 text-center">
                    <h3 className="text-[10px] font-bold uppercase m-0">SURAT IZIN KHUSUS UJIAN</h3>
                    <p className="text-[7.5px] text-slate-600 m-0">SMA CENDEKIA NUSANTARA &bull; NO: TU-IZIN-2026</p>
                  </div>

                  <div className="space-y-2 font-semibold">
                    <p className="m-0">Diberikan Izin Kepada:</p>
                    <div className="flex">
                      <span className="w-16">Nama</span>: .......................................................
                    </div>
                    <div className="flex">
                      <span className="w-16">Kelas</span>: .......................................................
                    </div>
                    <div className="flex">
                      <span className="w-16">No. Peserta</span>: .......................................................
                    </div>
                    <div className="flex">
                      <span className="w-16">Keperluan</span>: [ &nbsp; ] Izin Keterlambatan<br />
                      &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;[ &nbsp; ] Izin Meninggalkan Ruangan
                    </div>
                    <div className="flex">
                      <span className="w-16">Alasan</span>: .......................................................
                    </div>
                  </div>
                </div>

                <div className="flex justify-between items-end border-t border-slate-300 pt-2 text-[8px]">
                  <div className="text-center">
                    <p className="m-0">Pengawas Ruang,</p>
                    <p className="m-0 font-bold mt-6">( ............................ )</p>
                  </div>
                  <div className="text-center">
                    <p className="m-0">Ketua Panitia,</p>
                    <p className="m-0 font-bold mt-6 underline uppercase">( {ketuaPelaksana} )</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* STYLE KHUSUS PRINT */}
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
          .page-break {
            page-break-after: always;
            break-after: page;
          }
        }
      `}</style>
    </div>
  );
}

export default function CetakKelengkapanPage() {
  const schoolCfg = useSchoolSettings();
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-slate-100 text-slate-700 font-sans">
          <Loader2 className="animate-spin text-blue-600" size={24} />
        </div>
      }
    >
      <CetakKelengkapanContent />
    </Suspense>
  );
}