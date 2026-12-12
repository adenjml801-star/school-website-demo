'use client';
import Link from 'next/link';
import { useSchoolSettings } from '@/lib/use-school-settings';

import React, { useState, useEffect, useMemo } from 'react';
import { supabase } from '@/lib/supabase';
import { Printer, RefreshCw, UserCheck, BookOpen, Layers, Search, Loader2, ArrowLeft } from 'lucide-react';

interface StudentGrade {
  id: string;
  nisn: string;
  name: string;
  class_name: string;
  tugas: (number | '')[];
  uh: (number | '')[];
  uts: number | '';
  uas: number | '';
}

// MAPPING MATA PELAJARAN PER GURU PENGAJAR {schoolCfg.nama_sekolah}
const TEACHER_MAPEL_MAP: Record<string, string[]> = {
  'Siti Sobariah, S.Pd': ['Matematika (Wajib)', 'Matematika Peminatan', 'Biologi'],
  'M. Taufiq, S.Pd': ['Kimia', 'Fisika'],
  'M. Arya Zhilla, S.Pd, MM': ['Bahasa Indonesia', 'PPKn', 'Bimbingan Konseling (BK)'],
  'Asti Setyawati, S.Pd': ['PKWU'],
  'Sismanto, S.Pd.': ['Bahasa Inggris'],
  'Irsyadul Ibad, S.Pd': ['Bahasa Arab'],
  'Firman Waluya, S.Pd': ['Geografi'],
  'M. Syahrudin, S.Pd': ['Bahasa Sunda'],
  'Dewi Asriyani, S.Pd': ['TIK / Informatika'],
  'Drs. H. Ahmad Fauzan, M.Pd..': ['PAI / Agama'],
  'Andri Sunaryawansyah, S.Pd': ['PJOK / Olahraga'],
  'Susanto, S.Pd': ['Sejarah'],
};

const CLASS_ORDER: Record<string, number> = { 'X': 1, 'XI': 2, 'XII': 3 };

export default function InputNilaiPage() {
  const schoolCfg = useSchoolSettings();
  const [teacherMapelMap, setTeacherMapelMap] = useState<Record<string, string[]>>({
    'Guru Mata Pelajaran': ['Mata Pelajaran Wajib'],
  });
  const [selectedTeacher, setSelectedTeacher] = useState<string>('Guru Mata Pelajaran');
  const [selectedSubject, setSelectedSubject] = useState<string>('Mata Pelajaran Wajib');
  const [selectedClass, setSelectedClass] = useState<string>('X');
  const [semester] = useState<string>('1 (Ganjil)');
  const [academicYear] = useState<string>('2026/2027');
  
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [students, setStudents] = useState<StudentGrade[]>([]);

  useEffect(() => {
    fetch('/api/staff/teachers')
      .then((r) => r.json())
      .then((json) => {
        const list = Array.isArray(json.teachers) ? json.teachers : [];
        if (list.length > 0) {
          const map: Record<string, string[]> = {};
          list.forEach((t: any) => {
            const name = t.name || t.nama;
            if (!name) return;
            const subs = Array.isArray(t.teaching_subjects) && t.teaching_subjects.length > 0
              ? t.teaching_subjects
              : t.mapel
              ? [t.mapel]
              : ['Mata Pelajaran Wajib'];
            map[name] = subs;
          });
          const names = Object.keys(map);
          if (names.length > 0) {
            setTeacherMapelMap(map);
            setSelectedTeacher(names[0]);
            setSelectedSubject(map[names[0]][0]);
          }
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    const availableSubjects = teacherMapelMap[selectedTeacher] || ['Mata Pelajaran Wajib'];
    setSelectedSubject(availableSubjects[0]);
  }, [selectedTeacher, teacherMapelMap]);

  // TARIK DATA SISWA DARI TABEL 'student' SUPABASE
  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student')
        .select('*')
        .order('name', { ascending: true });

      if (error) {
        console.error('Error fetching student:', error.message);
        setStudents([]);
      } else if (data && data.length > 0) {
        const formatted: StudentGrade[] = data.map((s: any, idx: number) => ({
          id: String(s.id || idx + 1),
          nisn: s.nisn || s.password || s.student_id || `006123450${idx + 1}`,
          name: s.name || s.nama || 'Siswa Tanpa Nama',
          class_name: s.class || s.class_name || s.kelas || 'X',
          tugas: ['', '', '', '', '', ''],
          uh: ['', '', '', '', '', ''],
          uts: '',
          uas: ''
        }));
        setStudents(formatted);
      } else {
        setStudents([]);
      }
    } catch (err: any) {
      console.error('Error fetching student data:', err);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  // PENGELOMPOKAN SISWA PER ROMBEL & URUTAN NAMA A-Z
  const classGroups = useMemo(() => {
    // 1. Filter Alumni & Pencarian
    const validStudents = students.filter(s => {
      if (s.class_name.toUpperCase() === 'ALUMNI') return false;
      const matchesSearch = s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                            s.nisn.toLowerCase().includes(searchQuery.toLowerCase());
      return matchesSearch;
    });

    // 2. Filter Berdasarkan Kelas Pilihan (X, XI, XII, atau ALL)
    const filtered = validStudents.filter(s => {
      if (selectedClass === 'ALL') return true;
      return s.class_name.toUpperCase().trim() === selectedClass.toUpperCase().trim();
    });

    // 3. Kelompokkan per Rombel
    const groups: { [key: string]: StudentGrade[] } = {};
    filtered.forEach(s => {
      const cName = s.class_name.toUpperCase().trim();
      if (!groups[cName]) groups[cName] = [];
      groups[cName].push(s);
    });

    // 4. Urutkan Nama Siswa A-Z di Dalam Setiap Rombel
    Object.keys(groups).forEach(cName => {
      groups[cName].sort((a, b) => a.name.localeCompare(b.name));
    });

    // 5. Urutkan Rombel: Kelas X -> XI -> XII
    const sortedClassNames = Object.keys(groups).sort((a, b) => {
      const orderA = CLASS_ORDER[a] || 99;
      const orderB = CLASS_ORDER[b] || 99;
      if (orderA !== orderB) return orderA - orderB;
      return a.localeCompare(b);
    });

    return sortedClassNames.map(cName => ({
      className: cName,
      list: groups[cName]
    }));
  }, [students, searchQuery, selectedClass]);

  const totalFilteredStudents = useMemo(() => {
    return classGroups.reduce((acc, curr) => acc + curr.list.length, 0);
  }, [classGroups]);

  // PERHITUNGAN RATA-RATA & RAPORT
  const calculateAvg = (arr: (number | '')[]) => {
    const valid = arr.filter((val): val is number => typeof val === 'number' && !isNaN(val));
    if (valid.length === 0) return 0;
    const sum = valid.reduce((a, b) => a + b, 0);
    return Number((sum / valid.length).toFixed(1));
  };

  const calculateRaport = (avgTugas: number, avgUH: number, uts: number | '', uas: number | '') => {
    const numUTS = typeof uts === 'number' ? uts : 0;
    const numUAS = typeof uas === 'number' ? uas : 0;
    if (!avgTugas && !avgUH && !numUTS && !numUAS) return 0;
    const finalScore = (avgTugas * 0.3) + (avgUH * 0.3) + (numUTS * 0.2) + (numUAS * 0.2);
    return Number(finalScore.toFixed(1));
  };

  const handleInputChange = (studentId: string, field: 'tugas' | 'uh', subIndex: number, value: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      const updatedArr = [...s[field]];
      updatedArr[subIndex] = value === '' ? '' : parseFloat(value);
      return { ...s, [field]: updatedArr };
    }));
  };

  const handleSingleValueChange = (studentId: string, field: 'uts' | 'uas', value: string) => {
    setStudents(prev => prev.map(s => {
      if (s.id !== studentId) return s;
      return { ...s, [field]: value === '' ? '' : parseFloat(value) };
    }));
  };

  return (
    <div className="min-h-screen bg-slate-50/80 p-4 md:p-8 text-slate-900 font-sans antialiased select-none">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; }

        @media print {
          body * { visibility: hidden !important; }
          #print-area, #print-area * { visibility: visible !important; }
          #print-area {
            position: absolute !important; left: 0 !important; top: 0 !important;
            width: 100% !important; padding: 0 !important; margin: 0 !important;
            background: #ffffff !important; color: #000000 !important;
          }
          @page { size: A4 landscape; margin: 5mm 8mm; }
          input { border: none !important; background: transparent !important; text-align: center !important; }
          .rombel-page-break {
            page-break-after: always !important;
            break-after: page !important;
          }
        }
      ` }} />

      <div className="max-w-[1200px] mx-auto space-y-4">
        
        {/* CONTROL BAR UTAMA */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-3 print:hidden">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard/staff/berkas-semester"
              className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-xl transition-colors no-underline border border-slate-200/70"
              title="Kembali ke Berkas Semester"
            >
              <ArrowLeft size={16} />
            </Link>
            <div>
              <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2 m-0">
                Daftar Nilai Semester Siswa (Format Per Rombel Pas 1 Lembar)
            </h1>
            <p className="text-xs text-slate-400 m-0 mt-0.5">{schoolCfg.nama_sekolah} &bull; Tahun Ajaran {academicYear}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={fetchStudents}
              className="h-9 px-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer border border-slate-200"
            >
              <RefreshCw size={14} /> Sync Tabel Student
            </button>
            <button
              onClick={() => window.print()}
              className="h-9 px-4 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer border-none shadow-3xs"
            >
              <Printer size={15} /> Cetak Berkas (PDF)
            </button>
          </div>
        </div>

        {/* CONTROLS FILTER */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-3xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 print:hidden">
          
          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold block">GURU PENGAJAR</label>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 h-8.5">
              <UserCheck size={14} className="text-slate-400 shrink-0" />
              <select 
                value={selectedTeacher} 
                onChange={(e) => setSelectedTeacher(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer truncate"
              >
                {Object.keys(teacherMapelMap).map(t => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold block">MATA PELAJARAN</label>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 h-8.5">
              <BookOpen size={14} className="text-slate-400 shrink-0" />
              <select 
                value={selectedSubject} 
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer truncate"
              >
                {(teacherMapelMap[selectedTeacher] || []).map(m => (
                  <option key={m} value={m}>{m}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold block">KELAS ROMBEL</label>
            <div className="flex items-center gap-1.5 bg-slate-50 border border-slate-200 rounded-lg px-2 h-8.5">
              <Layers size={14} className="text-slate-400 shrink-0" />
              <select 
                value={selectedClass} 
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer"
              >
                <option value="X">Kelas X</option>
                <option value="XI">Kelas XI</option>
                <option value="XII">Kelas XII</option>
                <option value="ALL">Semua Kelas</option>
              </select>
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] text-slate-400 uppercase font-bold block">CARI SISWA</label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-slate-400" />
              <input 
                type="text" 
                placeholder="Ketik nama / NISN..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full h-8.5 bg-slate-50 border border-slate-200 rounded-lg pl-8 pr-3 text-xs font-medium focus:outline-none focus:border-slate-900"
              />
            </div>
          </div>

        </div>

        {/* DOKUMEN CETAK A4 LANDSCAPE (#print-area) */}
        <div id="print-area" className="space-y-6">
          
          {loading ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin mx-auto" />
            </div>
          ) : classGroups.length === 0 ? (
            <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center text-slate-400 text-xs">
              Tidak ada data siswa untuk kelas yang dipilih.
            </div>
          ) : (
            classGroups.map((group, groupIdx) => {
              const rombelStudents = group.list;
              const isLastGroup = groupIdx === classGroups.length - 1;

              return (
                <div 
                  key={group.className} 
                  className={`bg-white p-5 rounded-2xl border border-slate-200 shadow-sm text-black ${!isLastGroup ? 'rombel-page-break mb-6' : ''}`}
                >
                  {/* JUDUL HASIL PER ROMBEL */}
                  <div className="text-center mb-3">
                    <h1 className="text-sm font-bold uppercase tracking-wide m-0">FORMAT DAFTAR NILAI SISWA</h1>
                    <p className="text-xs font-medium m-0 mt-0.5">Semester {semester} • Tahun Pembelajaran {academicYear}</p>
                  </div>

                  {/* METADATA KELAS & STATISTIK */}
                  <div className="grid grid-cols-2 text-xs font-medium mb-2.5 leading-tight border-b border-slate-300 pb-1.5">
                    <div className="space-y-0.5">
                      <div className="flex"><span className="w-28 font-semibold">Kelas</span><span>: Kelas {group.className}</span></div>
                      <div className="flex"><span className="w-28 font-semibold">Mata Pelajaran</span><span>: {selectedSubject}</span></div>
                      <div className="flex"><span className="w-28 font-semibold">Pengajar</span><span>: {selectedTeacher}</span></div>
                    </div>

                    <div className="flex justify-end items-end text-xs">
                      <div>Jml Siswa : <span className="font-bold">{rombelStudents.length} orang</span></div>
                    </div>
                  </div>

                  {/* TABEL MONOKROM TIAP ROMBEL (17 BARIS UNTUK PAS 1 LEMBAR) */}
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse border-2 border-black text-[9.5px]">
                      <thead>
                        <tr className="bg-slate-100 border-b-2 border-black text-center font-bold">
                          <th className="border border-black p-0.5 w-6" rowSpan={2}>No.</th>
                          <th className="border border-black p-0.5 w-24" rowSpan={2}>No. NISN</th>
                          <th className="border border-black p-0.5 min-w-[160px] text-left pl-2" rowSpan={2}>Nama Siswa</th>
                          <th className="border border-black p-0.5 w-10" rowSpan={2}>Kelas</th>
                          <th className="border border-black p-0.5" colSpan={7}>FORMAT NILAI SISWA<br />TUGAS</th>
                          <th className="border border-black p-0.5" colSpan={7}>ULANGAN HARIAN</th>
                          <th className="border border-black p-0.5 w-9" rowSpan={2}>UTS</th>
                          <th className="border border-black p-0.5 w-9" rowSpan={2}>UAS</th>
                          <th className="border border-black p-0.5 w-11 bg-slate-200" rowSpan={2}>RAPORT</th>
                        </tr>

                        <tr className="bg-slate-50 border-b-2 border-black text-center font-bold">
                          <td className="border border-black p-0.5 w-6">1</td>
                          <td className="border border-black p-0.5 w-6">2</td>
                          <td className="border border-black p-0.5 w-6">3</td>
                          <td className="border border-black p-0.5 w-6">4</td>
                          <td className="border border-black p-0.5 w-6">5</td>
                          <td className="border border-black p-0.5 w-6">6</td>
                          <td className="border border-black p-0.5 bg-slate-100 w-9">Rata</td>

                          <td className="border border-black p-0.5 w-6">1</td>
                          <td className="border border-black p-0.5 w-6">2</td>
                          <td className="border border-black p-0.5 w-6">3</td>
                          <td className="border border-black p-0.5 w-6">4</td>
                          <td className="border border-black p-0.5 w-6">5</td>
                          <td className="border border-black p-0.5 w-6">6</td>
                          <td className="border border-black p-0.5 bg-slate-100 w-9">Rata</td>
                        </tr>
                      </thead>

                      <tbody>
                        {Array.from({ length: Math.max(17, rombelStudents.length) }).map((_, idx) => {
                          const student = rombelStudents[idx];
                          if (!student) {
                            return (
                              <tr key={`empty-${group.className}-${idx}`} className="h-5">
                                <td className="border border-black text-center font-medium text-slate-400">{idx + 1}</td>
                                <td className="border border-black"></td>
                                <td className="border border-black"></td>
                                <td className="border border-black"></td>
                                {Array.from({ length: 7 }).map((_, i) => (
                                  <td key={`t-emp-${i}`} className={`border border-black ${i === 6 ? 'bg-slate-50' : ''}`}></td>
                                ))}
                                {Array.from({ length: 7 }).map((_, i) => (
                                  <td key={`u-emp-${i}`} className={`border border-black ${i === 6 ? 'bg-slate-50' : ''}`}></td>
                                ))}
                                <td className="border border-black"></td>
                                <td className="border border-black"></td>
                                <td className="border border-black bg-slate-100"></td>
                              </tr>
                            );
                          }

                          const avgTugas = calculateAvg(student.tugas);
                          const avgUH = calculateAvg(student.uh);
                          const raportScore = calculateRaport(avgTugas, avgUH, student.uts, student.uas);

                          return (
                            <tr key={student.id} className="h-5 hover:bg-slate-50 transition-colors">
                              <td className="border border-black text-center font-semibold">{idx + 1}</td>
                              <td className="border border-black text-center font-mono text-[9px]">{student.nisn}</td>
                              <td className="border border-black px-1.5 font-medium">{student.name}</td>
                              <td className="border border-black text-center">{student.class_name}</td>

                              {/* INPUT TUGAS 1 - 6 */}
                              {student.tugas.map((val, subIdx) => (
                                <td key={`tugas-${subIdx}`} className="border border-black p-0 text-center">
                                  <input 
                                    type="number"
                                    step="0.1"
                                    value={val}
                                    onChange={(e) => handleInputChange(student.id, 'tugas', subIdx, e.target.value)}
                                    className="w-full h-full text-center outline-none bg-transparent font-mono"
                                  />
                                </td>
                              ))}
                              <td className="border border-black text-center font-bold bg-slate-50 font-mono">
                                {avgTugas || ''}
                              </td>

                              {/* INPUT ULANGAN HARIAN 1 - 6 */}
                              {student.uh.map((val, subIdx) => (
                                <td key={`uh-${subIdx}`} className="border border-black p-0 text-center">
                                  <input 
                                    type="number"
                                    step="0.1"
                                    value={val}
                                    onChange={(e) => handleInputChange(student.id, 'uh', subIdx, e.target.value)}
                                    className="w-full h-full text-center outline-none bg-transparent font-mono"
                                  />
                                </td>
                              ))}
                              <td className="border border-black text-center font-bold bg-slate-50 font-mono">
                                {avgUH || ''}
                              </td>

                              {/* UTS */}
                              <td className="border border-black p-0 text-center">
                                <input 
                                  type="number"
                                  step="0.1"
                                  value={student.uts}
                                  onChange={(e) => handleSingleValueChange(student.id, 'uts', e.target.value)}
                                  className="w-full h-full text-center outline-none bg-transparent font-mono font-medium"
                                />
                              </td>

                              {/* UAS */}
                              <td className="border border-black p-0 text-center">
                                <input 
                                  type="number"
                                  step="0.1"
                                  value={student.uas}
                                  onChange={(e) => handleSingleValueChange(student.id, 'uas', e.target.value)}
                                  className="w-full h-full text-center outline-none bg-transparent font-mono font-medium"
                                />
                              </td>

                              {/* RAPORT */}
                              <td className="border border-black text-center font-bold bg-slate-100 font-mono">
                                {raportScore || ''}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>

                  {/* FOOTER & TANDA TANGAN */}
                  <div className="flex justify-between items-end text-[11px] pt-3">
                    <div className="text-slate-500 text-[9.5px]">
                      <p className="m-0">* Berkas resmi penilaian akademik {schoolCfg.nama_sekolah}.</p>
                      <p className="m-0">* Bobot Nilai: Tugas 30%, UH 30%, UTS 20%, UAS 20%.</p>
                    </div>

                    <div className="text-center w-52">
                      <p className="m-0">Bogor, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                      <p className="font-semibold m-0 mt-0.5">Guru Pengajar,</p>
                      <div className="h-10"></div>
                      <p className="font-bold underline m-0">{selectedTeacher}</p>
                    </div>
                  </div>

                </div>
              );
            })
          )}

        </div>

      </div>
    </div>
  );
}