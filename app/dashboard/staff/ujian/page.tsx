'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || '';
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || '';
const supabase = createClient(supabaseUrl, supabaseAnonKey);

const DASHBOARD_UJIAN_URL = 'https://smacendekianusantara.sch.id/dashboard/staff/ujian';

const getSessionLabel = (s: any): string => {
  return (
    s?.title ||
    s?.name ||
    s?.session_name ||
    s?.nama_sesi ||
    'Sesi Tanpa Nama'
  );
};

const getStudentName = (st: any): string => {
  return String(st?.name || st?.full_name || st?.nama || '').trim();
};

const getStudentClass = (st: any): string => {
  return String(st?.kelas || st?.class || st?.class_name || st?.class_grade || '-').trim();
};

const extractRoomObj = (item: any) => {
  const r = item?.room || item?.exam_rooms || item?.exam_room || item?.ruangan;
  if (Array.isArray(r)) return r[0] || null;
  return r || null;
};

const extractStudentObj = (item: any) => {
  const st = item?.student || item?.students || item?.siswa;
  if (Array.isArray(st)) return st[0] || null;
  return st || null;
};

export default function UjianPage() {
  const [activeTab, setActiveTab] = useState<'cetak' | 'plotting' | 'berkas' | 'ruangan'>('plotting');

  // State Data
  const [sessions, setSessions] = useState<any[]>([]);
  const [selectedSessionId, setSelectedSessionId] = useState<string>('');
  const [rooms, setRooms] = useState<any[]>([]);
  const [students, setStudents] = useState<any[]>([]);
  const [participants, setParticipants] = useState<any[]>([]);

  // Loading & Filter
  const [loading, setLoading] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRoomFilter, setSelectedRoomFilter] = useState<string>('all');

  // Form Inputs - Tambah Siswa Susulan ke Ruangan Tertentu
  const [selectedStudentToAdd, setSelectedStudentToAdd] = useState<string>('');
  const [targetRoomIdForAdd, setTargetRoomIdForAdd] = useState<string>('');
  const [studentSearchInAdd, setStudentSearchInAdd] = useState<string>('');
  const [searchResultsFromDb, setSearchResultsFromDb] = useState<any[]>([]);
  const [searchingStudentDb, setSearchingStudentDb] = useState<boolean>(false);
  const [addingSingleStudent, setAddingSingleStudent] = useState<boolean>(false);

  // Form Inputs - Tambah Data
  const [newSessionName, setNewSessionName] = useState<string>('');
  const [newRoomName, setNewRoomName] = useState<string>('');
  const [newRoomCapacity, setNewRoomCapacity] = useState<number>(20);

  // Form Inputs - Edit Ruangan
  const [editingRoomId, setEditingRoomId] = useState<string | null>(null);
  const [editRoomName, setEditRoomName] = useState<string>('');
  const [editRoomCapacity, setEditRoomCapacity] = useState<number>(20);

  // Helper: Filter hanya siswa aktif (Bukan Alumni)
  const filterHanyaSiswaAktif = (listSiswa: any[]) => {
    return listSiswa.filter((s) => {
      if (s.is_alumni === true || s.is_active === false) return false;
      const status = String(s.status || s.student_status || s.status_siswa || '').toLowerCase();
      if (['alumni', 'lulus', 'non-aktif', 'keluar', 'drop out'].includes(status)) return false;
      const kelas = getStudentClass(s).toLowerCase();
      if (kelas.includes('alumni') || kelas.includes('lulus')) return false;
      return true;
    });
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (selectedSessionId) {
      fetchParticipants(selectedSessionId);
    } else {
      setParticipants([]);
    }
  }, [selectedSessionId]);

  useEffect(() => {
    if (rooms.length > 0 && !targetRoomIdForAdd) {
      setTargetRoomIdForAdd(String(rooms[0].id));
    }
  }, [rooms, targetRoomIdForAdd]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const { data: sessionData } = await supabase
        .from('exam_sessions')
        .select('*')
        .order('created_at', { ascending: false });

      if (sessionData && sessionData.length > 0) {
        setSessions(sessionData);
        setSelectedSessionId((prev) => prev || String(sessionData[0].id));
      }

      const { data: roomData } = await supabase
        .from('exam_rooms')
        .select('*')
        .order('created_at', { ascending: true });

      if (roomData) {
        setRooms(roomData);
        if (roomData.length > 0) {
          setTargetRoomIdForAdd((prev) => prev || String(roomData[0].id));
        }
      }

      const { data: studentData } = await supabase.from('student').select('*');
      if (studentData) {
        const activeOnly = filterHanyaSiswaAktif(studentData).sort((a, b) =>
          getStudentName(a).localeCompare(getStudentName(b), 'id')
        );
        setStudents(activeOnly);
      }
    } catch (err: any) {
      console.error('Gagal memuat data awal:', err.message);
    } finally {
      setLoading(false);
    }
  };

  const fetchParticipants = async (sessionId: string) => {
    try {
      const { data, error } = await supabase
        .from('exam_participants')
        .select(`
          id,
          seat_number,
          participant_number,
          student_id,
          room_id,
          session_id,
          student:student_id (*),
          room:room_id (*)
        `)
        .eq('session_id', sessionId);

      if (error) {
        console.error('Error fetching participants:', error.message || error);
      } else if (data) {
        const sorted = [...data].sort((a: any, b: any) => {
          const roomA = String(extractRoomObj(a)?.name || '');
          const roomB = String(extractRoomObj(b)?.name || '');
          const byRoom = roomA.localeCompare(roomB, 'id', { numeric: true });
          if (byRoom !== 0) return byRoom;

          const seatA = Number(a.seat_number) || Number.MAX_SAFE_INTEGER;
          const seatB = Number(b.seat_number) || Number.MAX_SAFE_INTEGER;
          if (seatA !== seatB) return seatA - seatB;

          const numA = parseInt(String(a.participant_number || '').replace(/\D+/g, ''), 10) || 0;
          const numB = parseInt(String(b.participant_number || '').replace(/\D+/g, ''), 10) || 0;
          return numA - numB;
        });
        setParticipants(sorted);
      }
    } catch (err: any) {
      console.error('Fetch participants error:', err.message);
    }
  };

  // ID siswa yang sudah masuk sesi terpilih
  const plottedStudentIds = new Set(
    participants.map((p) => String(p.student_id || extractStudentObj(p)?.id || ''))
  );

  // Pencarian langsung ke tabel `student` (contoh: "muhamad erik")
  useEffect(() => {
    let active = true;
    const runSearch = async () => {
      const q = studentSearchInAdd.trim();
      if (!q) {
        const fallback = students
          .filter((s) => !plottedStudentIds.has(String(s.id)))
          .slice(0, 25);
        if (active) setSearchResultsFromDb(fallback);
        return;
      }

      setSearchingStudentDb(true);
      try {
        const { data, error } = await supabase
          .from('student')
          .select('*')
          .or(`name.ilike.%${q}%,full_name.ilike.%${q}%,nama.ilike.%${q}%,nisn.ilike.%${q}%`)
          .limit(30);

        if (error) throw error;

        const filtered = filterHanyaSiswaAktif(data || [])
          .filter((s) => !plottedStudentIds.has(String(s.id)))
          .sort((a, b) => getStudentName(a).localeCompare(getStudentName(b), 'id'));

        if (active) setSearchResultsFromDb(filtered);
      } catch (err) {
        console.error('Gagal mencari siswa di tabel student:', err);
      } finally {
        if (active) setSearchingStudentDb(false);
      }
    };

    const timer = setTimeout(runSearch, 200);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [studentSearchInAdd, students, participants]);

  // Hitung nomor peserta lanjut dari nilai terakhir yang ada (misal 050 -> 051)
  const getNextParticipantCode = async (sessionId: string): Promise<string> => {
    const { data, error } = await supabase
      .from('exam_participants')
      .select('participant_number')
      .eq('session_id', sessionId);

    if (error) throw error;

    let maxNum = 0;
    for (const row of data || []) {
      const match = String(row.participant_number || '').match(/(\d+)$/);
      if (match) {
        const parsed = parseInt(match[1], 10);
        if (!Number.isNaN(parsed) && parsed > maxNum) {
          maxNum = parsed;
        }
      }
    }

    return String(maxNum + 1).padStart(3, '0');
  };

  // Tambah 1 siswa susulan ke ruangan spesifik tanpa mengubah peserta lain
  const handleAddStudentToSpecificRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSessionId) return alert('Silakan pilih Sesi Ujian terlebih dahulu!');
    if (!selectedStudentToAdd) return alert('Silakan pilih siswa yang mau ditambahkan!');
    if (!targetRoomIdForAdd) return alert('Silakan pilih ruangan tujuan!');

    const targetRoom = rooms.find((r) => String(r.id) === String(targetRoomIdForAdd));
    if (!targetRoom) return alert('Ruangan tidak ditemukan!');

    const alreadyInSession = participants.some(
      (p) => String(p.student_id || extractStudentObj(p)?.id) === String(selectedStudentToAdd)
    );
    if (alreadyInSession) {
      return alert('Siswa tersebut sudah terdaftar di sesi ujian ini!');
    }

    const roomParticipants = participants.filter(
      (p) => String(p.room_id || extractRoomObj(p)?.id) === String(targetRoom.id)
    );

    const maxSeatInRoom = roomParticipants.reduce((max, item) => {
      const seatNum = Number(item.seat_number || 0);
      return seatNum > max ? seatNum : max;
    }, 0);

    const nextSeat = maxSeatInRoom + 1;
    const capacityNum = Number(targetRoom.capacity || 0);

    if (capacityNum > 0 && roomParticipants.length >= capacityNum) {
      const lanjut = window.confirm(
        `Jumlah peserta di ${targetRoom.name} (${roomParticipants.length}) sudah mencapai kapasitas (${capacityNum} meja). Tetap tambahkan sebagai Meja #${nextSeat}?`
      );
      if (!lanjut) return;
    }

    const chosenStudent =
      searchResultsFromDb.find((s) => String(s.id) === String(selectedStudentToAdd)) ||
      students.find((s) => String(s.id) === String(selectedStudentToAdd));

    setAddingSingleStudent(true);
    try {
      const nextParticipantNumber = await getNextParticipantCode(selectedSessionId);

      const { error } = await supabase.from('exam_participants').insert([
        {
          session_id: selectedSessionId,
          student_id: selectedStudentToAdd,
          room_id: targetRoom.id,
          seat_number: nextSeat,
          participant_number: nextParticipantNumber,
        },
      ]);

      if (error) throw error;

      alert(
        `Berhasil menambahkan ${getStudentName(chosenStudent) || 'Siswa'} ke ${targetRoom.name} (Meja #${nextSeat}, No: ${nextParticipantNumber}). Peserta lama tetap aman!`
      );
      setSelectedStudentToAdd('');
      setStudentSearchInAdd('');
      await fetchParticipants(selectedSessionId);
    } catch (err: any) {
      alert('Gagal menambahkan siswa ke ruangan: ' + err.message);
    } finally {
      setAddingSingleStudent(false);
    }
  };

  // Navigasi Buka Halaman Cetak Spesifik
  const openCetakPage = (folderName: string, roomId: string = 'all') => {
    const querySession = selectedSessionId ? `session=${selectedSessionId}&` : '';
    const url = `/dashboard/staff/ujian/${folderName}?${querySession}room=${roomId}`;
    window.open(url, '_blank');
  };

  // Tambah Sesi Ujian Baru
  const handleAddSession = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanName = newSessionName.trim();
    if (!cleanName) return alert('Nama Sesi tidak boleh kosong');

    try {
      const today = new Date().toISOString().split('T')[0];
      const { data, error } = await supabase
        .from('exam_sessions')
        .insert([
          {
            title: cleanName,
            name: cleanName,
            academic_year: '2026/2027',
            start_date: today,
            end_date: today,
          },
        ])
        .select();

      if (error) throw error;
      if (data && data[0]?.id) {
        setSelectedSessionId(String(data[0].id));
      }

      alert('Sesi Ujian berhasil dibuat!');
      setNewSessionName('');
      fetchInitialData();
    } catch (err: any) {
      alert('Gagal menambah sesi: ' + err.message);
    }
  };

  // Tambah Ruangan Ujian Baru
  const handleAddRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newRoomName.trim()) return alert('Nama Ruangan tidak boleh kosong');
    try {
      const { data, error } = await supabase
        .from('exam_rooms')
        .insert([{ name: newRoomName.trim(), capacity: Number(newRoomCapacity) }])
        .select();

      if (error) throw error;
      alert('Ruangan berhasil ditambahkan!');
      setNewRoomName('');
      setNewRoomCapacity(20);

      const { data: roomData } = await supabase
        .from('exam_rooms')
        .select('*')
        .order('created_at', { ascending: true });

      if (roomData) {
        setRooms(roomData);
        if (data && data[0]?.id) {
          setTargetRoomIdForAdd(String(data[0].id));
        }
      }
    } catch (err: any) {
      alert('Gagal menambah ruangan: ' + err.message);
    }
  };

  const startEditRoom = (room: any) => {
    setEditingRoomId(String(room.id));
    setEditRoomName(room.name);
    setEditRoomCapacity(Number(room.capacity) || 20);
  };

  const cancelEditRoom = () => {
    setEditingRoomId(null);
    setEditRoomName('');
    setEditRoomCapacity(20);
  };

  const handleUpdateRoom = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRoomId) return;
    if (!editRoomName.trim()) return alert('Nama Ruangan tidak boleh kosong');

    try {
      const { error } = await supabase
        .from('exam_rooms')
        .update({
          name: editRoomName.trim(),
          capacity: Number(editRoomCapacity),
        })
        .eq('id', editingRoomId);

      if (error) throw error;

      alert('Data ruangan berhasil diperbarui!');
      cancelEditRoom();

      const { data: roomData } = await supabase
        .from('exam_rooms')
        .select('*')
        .order('created_at', { ascending: true });

      if (roomData) setRooms(roomData);
    } catch (err: any) {
      alert('Gagal memperbarui ruangan: ' + err.message);
    }
  };

  const handleDeleteRoom = async (room: any) => {
    const yakin = window.confirm(
      `Yakin ingin menghapus ruangan "${room.name}"? Pastikan ruangan ini sudah tidak dipakai atau siap di-plotting ulang.`
    );
    if (!yakin) return;

    try {
      const { error } = await supabase.from('exam_rooms').delete().eq('id', room.id);
      if (error) throw error;

      if (editingRoomId === String(room.id)) cancelEditRoom();
      if (selectedRoomFilter === String(room.id)) setSelectedRoomFilter('all');
      if (targetRoomIdForAdd === String(room.id)) setTargetRoomIdForAdd('');

      alert('Ruangan berhasil dihapus!');
      const { data: roomData } = await supabase
        .from('exam_rooms')
        .select('*')
        .order('created_at', { ascending: true });

      if (roomData) setRooms(roomData);
      if (selectedSessionId) fetchParticipants(selectedSessionId);
    } catch (err: any) {
      alert('Gagal menghapus ruangan: ' + err.message);
    }
  };

  // Auto-Plotting Massal (hanya dipicu eksplisit oleh tombol Auto-Plotting Ulang)
  const handleAutoPlotting = async () => {
    if (!selectedSessionId) return alert('Silakan buat/pilih Sesi Ujian terlebih dahulu!');
    if (rooms.length === 0) {
      return alert("Belum ada ruangan terdaftar! Silakan tambah ruangan di tab 'Data Ruangan & Sesi'.");
    }

    const ulangSemua = window.confirm(
      'PERHATIAN: Auto-Plotting ulang akan mereset & menyusun ulang nomor meja semua peserta di sesi ini (ruangan yang sudah diprint bisa berubah). Lanjutkan?'
    );
    if (!ulangSemua) return;

    const { data: rawSiswa, error: errSiswa } = await supabase.from('student').select('*');
    if (errSiswa || !rawSiswa || rawSiswa.length === 0) {
      return alert('Data siswa tidak ditemukan di database!');
    }

    const dataSiswa = filterHanyaSiswaAktif(rawSiswa).sort((a, b) =>
      getStudentName(a).localeCompare(getStudentName(b), 'id')
    );

    if (dataSiswa.length === 0) {
      return alert('Tidak ada siswa aktif yang ditemukan (semua terdeteksi sebagai alumni).');
    }

    setLoading(true);
    try {
      await supabase.from('exam_participants').delete().eq('session_id', selectedSessionId);

      const newParticipants: any[] = [];
      let currentRoomIndex = 0;
      let currentSeat = 1;

      for (let i = 0; i < dataSiswa.length; i++) {
        const student = dataSiswa[i];
        const currentRoom = rooms[currentRoomIndex];

        if (!currentRoom) {
          alert(`Kapasitas ruangan tidak cukup untuk ${dataSiswa.length} siswa. Silakan tambah ruangan baru!`);
          break;
        }

        const noPeserta = String(i + 1).padStart(3, '0');

        newParticipants.push({
          session_id: selectedSessionId,
          student_id: student.id,
          room_id: currentRoom.id,
          seat_number: currentSeat,
          participant_number: noPeserta,
        });

        currentSeat++;
        if (currentSeat > Number(currentRoom.capacity || 20)) {
          currentRoomIndex++;
          currentSeat = 1;
        }
      }

      const { error: insertErr } = await supabase.from('exam_participants').insert(newParticipants);
      if (insertErr) throw insertErr;

      alert(`Berhasil Auto-Plotting ${newParticipants.length} siswa aktif!`);
      fetchParticipants(selectedSessionId);
    } catch (err: any) {
      alert('Gagal melakukan auto-plotting: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const filteredParticipants = participants.filter((p) => {
    const roomObj = extractRoomObj(p);
    const stObj = extractStudentObj(p);
    const rId = String(p.room_id || roomObj?.id || '');
    const matchRoom = selectedRoomFilter === 'all' || rId === String(selectedRoomFilter);
    const studentName = getStudentName(stObj);
    const studentNisn = String(stObj?.nisn || stObj?.nis || '');
    const noPeserta = String(p.participant_number || '');

    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      studentName.toLowerCase().includes(q) ||
      studentNisn.toLowerCase().includes(q) ||
      noPeserta.toLowerCase().includes(q);

    return matchRoom && matchSearch;
  });

  const availableUnplottedCount = Math.max(0, students.length - plottedStudentIds.size);

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      {/* Header & Pilihan Sesi Ujian */}
      <div className="bg-white p-6 rounded-xl border shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div className="space-y-2">
          <a
            href={DASHBOARD_UJIAN_URL}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-slate-900 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg transition"
          >
            ← Kembali ke Dashboard Ujian
          </a>
          <h1 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
            🏛️ Operasional & Cetak Kartu Ujian
          </h1>
          <p className="text-sm text-gray-500">
            SMA Cendekia Nusantara — Tambah Susulan Per Ruangan, Nomor Lanjut Otomatis & Sinkronisasi Cetak
          </p>
        </div>

        <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-lg border">
          <label className="text-xs font-bold text-gray-600 uppercase">SESI UJIAN:</label>
          <select
            value={selectedSessionId}
            onChange={(e) => setSelectedSessionId(e.target.value)}
            className="bg-white border rounded px-3 py-1 font-semibold text-sm focus:outline-none"
          >
            {sessions.length === 0 && <option value="">(Belum Ada Sesi)</option>}
            {sessions.map((s) => (
              <option key={s.id} value={String(s.id)}>
                {getSessionLabel(s)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Menu Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b pb-2">
        <button
          onClick={() => setActiveTab('cetak')}
          className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition ${
            activeTab === 'cetak' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border hover:bg-gray-50'
          }`}
        >
          🖨️ Pusat Cetak Berkas
        </button>
        <button
          onClick={() => setActiveTab('plotting')}
          className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition ${
            activeTab === 'plotting' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border hover:bg-gray-50'
          }`}
        >
          👥 Auto-Plotting & Susulan Ruangan
        </button>
        <button
          onClick={() => setActiveTab('berkas')}
          className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition ${
            activeTab === 'berkas' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border hover:bg-gray-50'
          }`}
        >
          📄 Daftar Berkas & Ruangan
        </button>
        <button
          onClick={() => setActiveTab('ruangan')}
          className={`px-4 py-2 rounded-lg font-medium text-sm flex items-center gap-2 transition ${
            activeTab === 'ruangan' ? 'bg-blue-600 text-white shadow' : 'bg-white text-gray-600 border hover:bg-gray-50'
          }`}
        >
          📚 Data Ruangan & Sesi
        </button>
      </div>

      {/* Tab 1: Pusat Cetak Berkas */}
      {activeTab === 'cetak' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={() => openCetakPage('cetak-kartu', selectedRoomFilter)}
              className="p-5 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl shadow font-bold text-left flex flex-col justify-between h-32 transition transform hover:-translate-y-1"
            >
              <div className="text-2xl">🎴</div>
              <div>
                <p className="text-base">Cetak Kartu Ujian</p>
                <p className="text-xs text-blue-100 font-normal">Buka format Kartu Peserta Ujian →</p>
              </div>
            </button>

            <button
              onClick={() => openCetakPage('cetak-stiker', selectedRoomFilter)}
              className="p-5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-700 hover:to-teal-700 text-white rounded-xl shadow font-bold text-left flex flex-col justify-between h-32 transition transform hover:-translate-y-1"
            >
              <div className="text-2xl">🏷️</div>
              <div>
                <p className="text-base">Cetak Stiker Meja</p>
                <p className="text-xs text-emerald-100 font-normal">Buka label / nomor meja siswa →</p>
              </div>
            </button>

            <button
              onClick={() => openCetakPage('cetak-bap', selectedRoomFilter)}
              className="p-5 bg-gradient-to-r from-purple-600 to-violet-600 hover:from-purple-700 hover:to-violet-700 text-white rounded-xl shadow font-bold text-left flex flex-col justify-between h-32 transition transform hover:-translate-y-1"
            >
              <div className="text-2xl">📄</div>
              <div>
                <p className="text-base">Cetak BAP & Absensi</p>
                <p className="text-xs text-purple-100 font-normal">Berita acara & daftar hadir →</p>
              </div>
            </button>

            <button
              onClick={() => openCetakPage('cetak-kelengkapan', selectedRoomFilter)}
              className="p-5 bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white rounded-xl shadow font-bold text-left flex flex-col justify-between h-32 transition transform hover:-translate-y-1"
            >
              <div className="text-2xl">📋</div>
              <div>
                <p className="text-base">Cetak Kelengkapan</p>
                <p className="text-xs text-amber-100 font-normal">Dokumen pengawas & tata tertib →</p>
              </div>
            </button>
          </div>

          {/* Filter Bar */}
          <div className="bg-white p-4 rounded-xl border flex flex-wrap gap-3 items-center justify-between">
            <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
              <input
                type="text"
                placeholder="🔍 Cari Nama / NISN / No Peserta..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="border px-4 py-2 rounded-lg text-sm w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <select
                value={selectedRoomFilter}
                onChange={(e) => setSelectedRoomFilter(e.target.value)}
                className="border px-4 py-2 rounded-lg text-sm bg-white focus:outline-none"
              >
                <option value="all">Semua Ruangan ({participants.length} Siswa)</option>
                {rooms.map((r) => {
                  const count = participants.filter(
                    (p) => String(p.room_id || extractRoomObj(p)?.id) === String(r.id)
                  ).length;
                  return (
                    <option key={r.id} value={String(r.id)}>
                      {r.name} ({count} Siswa)
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          {filteredParticipants.length === 0 ? (
            <div className="bg-white p-12 text-center rounded-xl border text-gray-400">
              Belum ada data siswa ter-plot. Silakan tambah siswa susulan atau jalankan <b>Auto-Plotting Siswa</b>.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredParticipants.map((p) => {
                const stObj = extractStudentObj(p);
                const rObj = extractRoomObj(p);
                const roomLabel = rObj?.name || rooms.find((r) => String(r.id) === String(p.room_id))?.name || 'Ruang ?';
                return (
                  <div
                    key={p.id}
                    className="bg-white border-2 border-gray-200 p-4 rounded-xl shadow-sm hover:border-blue-500 transition"
                  >
                    <div className="border-b pb-2 mb-2 flex justify-between items-center">
                      <span className="font-bold text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                        {roomLabel} — Meja #{p.seat_number}
                      </span>
                      <span className="text-xs font-mono text-gray-500">{p.participant_number}</span>
                    </div>
                    <h3 className="font-bold text-gray-800 text-base uppercase">{getStudentName(stObj) || 'Nama Tidak Ada'}</h3>
                    <p className="text-xs text-gray-500">NISN: {stObj?.nisn || stObj?.nis || '-'}</p>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Auto-Plotting & Tambah Siswa Susulan Per Ruangan */}
      {activeTab === 'plotting' && (
        <div className="space-y-6">
          <div className="bg-white p-6 rounded-xl border border-emerald-200 space-y-4">
            <div>
              <h2 className="text-lg font-bold text-gray-800 flex items-center gap-2">
                ➕ Tambah Siswa Susulan ke Ruangan Tertentu
              </h2>
              <p className="text-sm text-gray-500">
                Cari langsung dari tabel <b>student</b> (contoh: &ldquo;muhamad erik&rdquo;), pilih ruangan tujuan, dan nomor peserta akan melanjutkan otomatis tanpa mengacak ulang data lama.
              </p>
            </div>

            <form onSubmit={handleAddStudentToSpecificRoom} className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
              <div className="md:col-span-4">
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Cari Siswa (Nama / NISN) {searchingStudentDb ? '— Mencari...' : ''}
                </label>
                <input
                  type="text"
                  placeholder="Ketik nama / NISN (misal: muhamad erik)..."
                  value={studentSearchInAdd}
                  onChange={(e) => {
                    setStudentSearchInAdd(e.target.value);
                    setSelectedStudentToAdd('');
                  }}
                  className="w-full border p-2.5 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
                />
              </div>

              <div className="md:col-span-4">
                <label className="block text-xs font-bold text-gray-700 mb-1">
                  Hasil Pencarian ({searchResultsFromDb.length} siswa)
                </label>
                <select
                  value={selectedStudentToAdd}
                  onChange={(e) => setSelectedStudentToAdd(e.target.value)}
                  className="w-full border p-2.5 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  <option value="">-- Pilih Siswa Susulan --</option>
                  {searchResultsFromDb.map((s) => (
                    <option key={s.id} value={String(s.id)}>
                      {getStudentName(s)} {s.nisn ? `(NISN: ${s.nisn})` : ''} — {getStudentClass(s)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-bold text-gray-700 mb-1">Masuk ke Ruangan</label>
                <select
                  value={targetRoomIdForAdd}
                  onChange={(e) => setTargetRoomIdForAdd(e.target.value)}
                  className="w-full border p-2.5 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  required
                >
                  {rooms.length === 0 && <option value="">(Belum Ada Ruangan)</option>}
                  {rooms.map((r) => {
                    const count = participants.filter(
                      (p) => String(p.room_id || extractRoomObj(p)?.id) === String(r.id)
                    ).length;
                    return (
                      <option key={r.id} value={String(r.id)}>
                        {r.name} ({count}/{r.capacity})
                      </option>
                    );
                  })}
                </select>
              </div>

              <div className="md:col-span-2">
                <button
                  type="submit"
                  disabled={addingSingleStudent || !selectedStudentToAdd}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 disabled:bg-gray-400 text-white font-bold px-4 py-2.5 rounded-lg text-sm shadow transition"
                >
                  {addingSingleStudent ? 'Menyimpan...' : '+ Masukkan'}
                </button>
              </div>
            </form>

            {/* Daftar cepat hasil pencarian agar langsung bisa diklik */}
            {studentSearchInAdd.trim().length > 0 && (
              <div className="border rounded-lg bg-emerald-50/40 p-3 space-y-2">
                <p className="text-xs font-bold text-emerald-900">
                  Klik langsung nama siswa untuk memilih:
                </p>
                {searchResultsFromDb.length === 0 ? (
                  <p className="text-xs text-gray-500">Tidak ada siswa cocok atau sudah ter-plot.</p>
                ) : (
                  <div className="flex flex-wrap gap-2">
                    {searchResultsFromDb.slice(0, 8).map((s) => {
                      const isPicked = String(selectedStudentToAdd) === String(s.id);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          onClick={() => setSelectedStudentToAdd(String(s.id))}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition ${
                            isPicked
                              ? 'bg-emerald-600 text-white border-emerald-700'
                              : 'bg-white text-gray-800 border-gray-300 hover:border-emerald-500'
                          }`}
                        >
                          {getStudentName(s)} {s.nisn ? `(${s.nisn})` : ''}
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Card Auto-Plotting Massal */}
          <div className="bg-white p-6 rounded-xl border space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-800">Auto-Plotting Ujian Siswa (Reset Semua)</h2>
                <p className="text-sm text-gray-500">
                  Membagi ulang <b>seluruh siswa aktif</b> dari awal ke ruangan ujian (Alumni diabaikan).
                </p>
              </div>

              <button
                onClick={handleAutoPlotting}
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-bold px-6 py-3 rounded-lg text-sm shadow transition"
              >
                {loading ? 'Memproses Plotting...' : '⚡ Jalankan Auto-Plotting Ulang'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
              <div className="bg-gray-50 p-4 rounded-lg border">
                <p className="text-xs font-bold text-gray-500 uppercase">TOTAL SISWA TER-PLOT</p>
                <p className="text-2xl font-black text-gray-800">{participants.length} Siswa</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border">
                <p className="text-xs font-bold text-gray-500 uppercase">JUMLAH RUANGAN</p>
                <p className="text-2xl font-black text-blue-600">{rooms.length} Ruangan</p>
              </div>
              <div className="bg-gray-50 p-4 rounded-lg border">
                <p className="text-xs font-bold text-gray-500 uppercase">SISWA AKTIF BELUM TER-PLOT</p>
                <p className="text-sm font-semibold text-amber-700 mt-2">
                  {availableUnplottedCount} Siswa Belum Ter-plot (Total Aktif: {students.length})
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-xl border overflow-hidden">
            <table className="w-full text-left text-sm">
              <thead className="bg-gray-50 border-b text-gray-600 font-bold uppercase text-xs">
                <tr>
                  <th className="p-3">NO. MEJA</th>
                  <th className="p-3">NO. PESERTA</th>
                  <th className="p-3">NAMA SISWA</th>
                  <th className="p-3">NISN</th>
                  <th className="p-3">RUANGAN</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {participants.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-gray-400">
                      Belum ada data hasil plotting.
                    </td>
                  </tr>
                ) : (
                  participants.map((p) => {
                    const stObj = extractStudentObj(p);
                    const rObj = extractRoomObj(p);
                    const roomLabel = rObj?.name || rooms.find((r) => String(r.id) === String(p.room_id))?.name || '-';
                    return (
                      <tr key={p.id} className="hover:bg-gray-50">
                        <td className="p-3 font-bold text-blue-600">Meja #{p.seat_number}</td>
                        <td className="p-3 font-mono text-xs">{p.participant_number}</td>
                        <td className="p-3 font-semibold text-gray-800 uppercase">{getStudentName(stObj) || '-'}</td>
                        <td className="p-3 text-gray-500">{stObj?.nisn || stObj?.nis || '-'}</td>
                        <td className="p-3 font-medium text-emerald-700">{roomLabel}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Tab 3: Daftar Berkas & Ruangan */}
      {activeTab === 'berkas' && (
        <div className="bg-white p-6 rounded-xl border space-y-4">
          <h2 className="text-lg font-bold text-gray-800">Cetak Berkas Per Ruangan</h2>
          <p className="text-sm text-gray-500">
            Pilih ruangan spesifik yang baru ketambahan siswa untuk langsung buka halaman cetak.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
            {rooms.map((r) => {
              const count = participants.filter(
                (p) => String(p.room_id || extractRoomObj(p)?.id) === String(r.id)
              ).length;
              return (
                <div key={r.id} className="p-4 border rounded-xl flex flex-wrap justify-between items-center gap-3 bg-gray-50">
                  <div>
                    <h3 className="font-bold text-gray-800">{r.name}</h3>
                    <p className="text-xs text-gray-500">
                      Terisi: <b>{count}</b> / {r.capacity} Kursi
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={() => openCetakPage('cetak-kartu', String(r.id))}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-bold"
                    >
                      Kartu
                    </button>
                    <button
                      onClick={() => openCetakPage('cetak-stiker', String(r.id))}
                      className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-bold"
                    >
                      Stiker
                    </button>
                    <button
                      onClick={() => openCetakPage('cetak-bap', String(r.id))}
                      className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-bold"
                    >
                      Absen / BAP
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Tab 4: Data Ruangan & Sesi */}
      {activeTab === 'ruangan' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-xl border space-y-4">
            <h2 className="text-lg font-bold text-gray-800">Tambah Sesi Ujian Baru</h2>
            <form onSubmit={handleAddSession} className="flex gap-2">
              <input
                type="text"
                placeholder="Contoh: ASAS Ganjil 2026/2027"
                value={newSessionName}
                onChange={(e) => setNewSessionName(e.target.value)}
                className="flex-1 border px-3 py-2 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white font-bold px-4 py-2 rounded-lg text-sm"
              >
                + Simpan Sesi
              </button>
            </form>
          </div>

          <div className="bg-white p-6 rounded-xl border space-y-4">
            <h2 className="text-lg font-bold text-gray-800">Tambah Ruangan Ujian</h2>
            <form onSubmit={handleAddRoom} className="flex flex-wrap gap-2">
              <input
                type="text"
                placeholder="Nama Ruangan (misal: Ruangan 03)"
                value={newRoomName}
                onChange={(e) => setNewRoomName(e.target.value)}
                className="flex-1 min-w-44 border px-3 py-2 rounded-lg text-sm"
              />
              <input
                type="number"
                min={1}
                value={newRoomCapacity}
                onChange={(e) => setNewRoomCapacity(Number(e.target.value))}
                className="w-24 border px-3 py-2 rounded-lg text-sm"
              />
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-4 py-2 rounded-lg text-sm"
              >
                + Tambah Ruang
              </button>
            </form>

            <div className="divide-y border rounded-lg">
              {rooms.map((r) => (
                <div key={r.id} className="p-3 flex items-center justify-between gap-2 text-sm">
                  {editingRoomId === String(r.id) ? (
                    <form onSubmit={handleUpdateRoom} className="flex flex-1 flex-wrap gap-2 items-center">
                      <input
                        type="text"
                        value={editRoomName}
                        onChange={(e) => setEditRoomName(e.target.value)}
                        className="flex-1 border px-2 py-1 rounded text-sm"
                      />
                      <input
                        type="number"
                        min={1}
                        value={editRoomCapacity}
                        onChange={(e) => setEditRoomCapacity(Number(e.target.value))}
                        className="w-20 border px-2 py-1 rounded text-sm"
                      />
                      <button type="submit" className="px-2.5 py-1 bg-blue-600 text-white rounded text-xs font-bold">
                        Simpan
                      </button>
                      <button type="button" onClick={cancelEditRoom} className="px-2.5 py-1 bg-gray-200 rounded text-xs font-bold">
                        Batal
                      </button>
                    </form>
                  ) : (
                    <>
                      <div>
                        <span className="font-bold text-gray-800">{r.name}</span>
                        <span className="text-xs text-gray-500 ml-2">({r.capacity} kursi)</span>
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => startEditRoom(r)}
                          className="px-2.5 py-1 bg-amber-100 text-amber-800 rounded text-xs font-bold"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRoom(r)}
                          className="px-2.5 py-1 bg-rose-100 text-rose-800 rounded text-xs font-bold"
                        >
                          Hapus
                        </button>
                      </div>
                    </>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}