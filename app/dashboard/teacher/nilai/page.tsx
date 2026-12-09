'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Award, Save, Loader2, ArrowLeft, BookOpen, User, AlertCircle, CheckCircle2 } from 'lucide-react';
import Link from 'next/link';

export default function TeacherStudentGrades() {
  const [allStudents, setAllStudents] = useState<any[]>([]);
  const [filteredStudents, setFilteredStudents] = useState<any[]>([]);
  const [classes, setClasses] = useState<string[]>([]);
  const [selectedClass, setSelectedClass] = useState('');
  const [subjects, setSubjects] = useState<string[]>([]);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [gradesData, setGradesData] = useState<{ [key: string]: { tugas: number; uts: number; uas: number } }>({});
  
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [message, setMessage] = useState({ text: '', isError: false });

  // Memuat master data siswa dan alokasi jadwal kurikulum dari database
  const fetchInitialData = async () => {
    setLoading(true);
    
    const { data: studentData } = await supabase.from('student').select('*').order('name', { ascending: true });
    const { data: scheduleData } = await supabase.from('teacher_schedules').select('subject_name, class_target');

    if (studentData) {
      setAllStudents(studentData);
      const uniqueClasses = Array.from(new Set(studentData.map((s: any) => s.class))).filter(Boolean) as string[];
      setClasses(uniqueClasses);
      if (uniqueClasses.length > 0) setSelectedClass(uniqueClasses[0]);
    }

    if (scheduleData) {
      const uniqueSubjects = Array.from(new Set(scheduleData.map((s: any) => s.subject_name)));
      setSubjects(uniqueSubjects);
      if (uniqueSubjects.length > 0) setSelectedSubject(uniqueSubjects[0]);
    }

    setLoading(false);
  };

  // Menyaring daftar siswa aktif berdasarkan filter kelas terpilih
  useEffect(() => {
    if (!selectedClass) return;
    const targetStudents = allStudents.filter(s => s.class === selectedClass);
    setFilteredStudents(targetStudents);
  }, [selectedClass, allStudents]);

  // Menarik data nilai yang telah tersimpan untuk kombinasi kelas dan mata pelajaran terkait
  const fetchExistingGrades = async () => {
    if (!selectedSubject || !selectedClass) return;
    
    const { data } = await supabase
      .from('student_grades')
      .select('*')
      .eq('subject_name', selectedSubject)
      .eq('class_target', selectedClass);

    const newGradesState: { [key: string]: { tugas: number; uts: number; uas: number } } = {};
    
    filteredStudents.forEach(siswa => {
      newGradesState[siswa.id] = { tugas: 0, uts: 0, uas: 0 };
    });

    if (data && data.length > 0) {
      data.forEach((row: any) => {
        newGradesState[row.student_id] = {
          tugas: Number(row.nilai_tugas) || 0,
          uts: Number(row.nilai_uts) || 0,
          uas: Number(row.nilai_uas) || 0
        };
      });
    }
    setGradesData(newGradesState);
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  useEffect(() => {
    if (filteredStudents.length > 0) {
      fetchExistingGrades();
    }
  }, [selectedSubject, selectedClass, filteredStudents]);

  const handleGradeChange = (studentId: string, field: 'tugas' | 'uts' | 'uas', value: string) => {
    let numValue = Math.min(100, Math.max(0, Number(value) || 0));
    setGradesData(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], [field]: numValue }
    }));
  };

  // Kalkulasi persentase pembobotan nilai akhir (Tugas 40%, UTS 30%, UAS 30%)
  const calculateFinalScore = (tugas: number, uts: number, uas: number) => {
    const score = (tugas * 0.4) + (uts * 0.3) + (uas * 0.3);
    return Math.round(score * 100) / 100;
  };

  // Menyimpan data akumulasi ledger nilai secara massal ke database sekolah
  const handleSaveGrades = async () => {
    if (!selectedClass || !selectedSubject) return;
    setSubmitLoading(true);
    setMessage({ text: '', isError: false });

    try {
      const gradeRows = filteredStudents.map(siswa => {
        const current = gradesData[siswa.id] || { tugas: 0, uts: 0, uas: 0 };
        return {
          student_id: siswa.id,
          student_name: siswa.name,
          class_target: selectedClass,
          subject_name: selectedSubject,
          nilai_tugas: current.tugas,
          nilai_uts: current.uts,
          nilai_uas: current.uas,
          nilai_akhir: calculateFinalScore(current.tugas, current.uts, current.uas)
        };
      });

      const { error } = await supabase
        .from('student_grades')
        .upsert(gradeRows, { onConflict: 'student_id,subject_name' });

      if (error) throw error;
      setMessage({ text: `Berhasil mengunggah lembar nilai rapor Mata Pelajaran ${selectedSubject} Kelas ${selectedClass}.`, isError: false });
    } catch (err: any) {
      setMessage({ text: `Gagal menyimpan ledger nilai: ${err.message}`, isError: true });
    } finally {
      setSubmitLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />

      <div className="max-w-4xl mx-auto space-y-5">
        
        {/* HEADER MODUL DENGAN FILTERS DUA KOLOM */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 border-b border-slate-200/60 pb-4 text-left">
          <div className="space-y-0.5">
            <Link 
              href="/dashboard/teacher" 
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-950 transition-colors mb-2 group cursor-pointer text-decoration-none"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Kembali ke Dashboard</span>
            </Link>
            <h1 className="text-lg font-semibold text-slate-900 flex items-center gap-2 m-0 tracking-tight">
              <Award className="text-slate-700 w-4 h-4 stroke-[2]" /> Pengisian Ledger Nilai Rapor Siswa
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
              Manajemen input nilai kompetensi akademik semester terintegrasi dengan portal utama rapor siswa.
            </p>
          </div>

          {/* KONTROL DROPDOWN FILTER KELAS DAN MATAPELAJARAN */}
          <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
            <div className="bg-white h-9 px-3 rounded-lg border border-slate-200/60 shadow-3xs flex items-center w-full sm:w-auto">
              <select
                value={selectedClass}
                onChange={(e) => setSelectedClass(e.target.value)}
                className="w-full text-xs font-medium text-slate-700 focus:outline-none cursor-pointer bg-transparent border-none outline-none pr-2"
              >
                {classes.map(c => <option key={c} value={c}>Kelas {c}</option>)}
              </select>
            </div>

            <div className="bg-white h-9 px-3 rounded-lg border border-slate-200/60 shadow-3xs flex items-center gap-2 w-full sm:w-auto">
              <BookOpen size={13} className="text-slate-400 shrink-0" />
              <select
                value={selectedSubject}
                onChange={(e) => setSelectedSubject(e.target.value)}
                className="w-full text-xs font-medium text-slate-700 focus:outline-none cursor-pointer bg-transparent border-none outline-none pr-2"
                disabled={subjects.length === 0}
              >
                {subjects.map(sub => <option key={sub} value={sub}>{sub}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* BANNER NOTIFIKASI RESPONSIVITAS */}
        {message.text && (
          <div className={`p-3.5 rounded-xl text-xs font-medium flex items-start gap-2 border text-left animate-in fade-in duration-150 ${
            message.isError ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
          }`}>
            {message.isError ? <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-500" /> : <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600" />}
            <span className="leading-relaxed">{message.text}</span>
          </div>
        )}

        {/* LOGIKAL TAMPILAN AREA UTAMA */}
        {loading ? (
          <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs font-normal text-slate-400 m-0">Menyinkronkan lembar rekam kompetensi nilai siswa...</p>
          </div>
        ) : subjects.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-12 text-center shadow-3xs space-y-2">
            <BookOpen className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-medium text-slate-700 m-0">Master Mata Pelajaran Kosong</p>
            <p className="text-[11px] text-slate-400 m-0 max-w-xs mx-auto">Data pemetaan mata pelajaran kurikulum belum diunggah ke server database pusat oleh staf.</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-12 text-center shadow-3xs space-y-2">
            <User className="w-10 h-10 text-slate-300 mx-auto" />
            <p className="text-xs font-medium text-slate-700 m-0">Tidak Ada Murid Terdaftar</p>
            <p className="text-[11px] text-slate-400 m-0 max-w-xs mx-auto">Sistem tidak mendeteksi adanya database siswa aktif yang ditempatkan pada tingkatan Kelas {selectedClass}.</p>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs overflow-hidden text-left">
              
              {/* HEADER BARIS KHUSUS DESKTOP */}
              <div className="p-4 bg-slate-50/80 border-b border-slate-200/50 hidden sm:grid sm:grid-cols-5 gap-4 text-center text-[10px] font-medium text-slate-400 uppercase tracking-wide">
                <div className="text-left pl-2 col-span-2">Nama Lengkap Anggota Kelas</div>
                <div>Nilai Tugas (40%)</div>
                <div>Nilai UTS (30%)</div>
                <div>Nilai UAS (30%)</div>
              </div>

              {/* LIST RESPONSIVITAS INPUT NILAI DATA SISWA */}
              <div className="divide-y divide-slate-100 max-h-[500px] overflow-y-auto pr-1">
                {filteredStudents.map((siswa) => {
                  const currentScores = gradesData[siswa.id] || { tugas: 0, uts: 0, uas: 0 };
                  const finalScore = calculateFinalScore(currentScores.tugas, currentScores.uts, currentScores.uas);

                  return (
                    <div key={siswa.id} className="p-4 grid grid-cols-1 sm:grid-cols-5 gap-4 items-center hover:bg-slate-50/40 transition-colors text-xs">
                      
                      {/* INFORMASI IDENTITAS SISWA DAN BOBOT AKHIR */}
                      <div className="col-span-1 sm:col-span-2 flex items-center justify-between pr-2 gap-3">
                        <div className="space-y-0.5 min-w-0">
                          <h3 className="font-medium text-slate-800 text-xs m-0 truncate">{siswa.name}</h3>
                          <p className="font-mono text-[10px] text-slate-400 m-0">NISN: {siswa.nisn || '-'}</p>
                        </div>
                        
                        <div className="px-2.5 h-6 bg-slate-900 text-white rounded-md flex items-center gap-1 font-mono text-[10px] shrink-0">
                          <span className="text-[8px] font-sans text-slate-400 font-normal">AKHIR:</span>
                          <span className={finalScore >= 75 ? 'text-emerald-400 font-medium' : 'text-amber-400 font-medium'}>
                            {finalScore}
                          </span>
                        </div>
                      </div>

                      {/* AREA INPUT GRID NILAI COMPILER */}
                      <div className="grid grid-cols-3 gap-3 col-span-1 sm:col-span-3">
                        <div className="space-y-1">
                          <label className="text-[9px] font-normal text-slate-400 sm:hidden block text-center">Tugas (40%)</label>
                          <input
                            type="number"
                            value={currentScores.tugas || ''}
                            placeholder="0"
                            onChange={(e) => handleGradeChange(siswa.id, 'tugas', e.target.value)}
                            className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg text-center font-mono font-medium text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-colors"
                          />
                        </div>
                        
                        <div className="space-y-1">
                          <label className="text-[9px] font-normal text-slate-400 sm:hidden block text-center">UTS (30%)</label>
                          <input
                            type="number"
                            value={currentScores.uts || ''}
                            placeholder="0"
                            onChange={(e) => handleGradeChange(siswa.id, 'uts', e.target.value)}
                            className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg text-center font-mono font-medium text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-colors"
                          />
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-normal text-slate-400 sm:hidden block text-center">UAS (30%)</label>
                          <input
                            type="number"
                            value={currentScores.uas || ''}
                            placeholder="0"
                            onChange={(e) => handleGradeChange(siswa.id, 'uas', e.target.value)}
                            className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg text-center font-mono font-medium text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-colors"
                          />
                        </div>
                      </div>

                    </div>
                  );
                })}
              </div>
            </div>

            {/* ACTION TOMBOL SUBMIT KUNCI */}
            <div className="flex justify-end pt-2">
              <button
                type="button"
                onClick={handleSaveGrades}
                disabled={submitLoading}
                className="w-full sm:w-auto h-10 bg-slate-950 hover:bg-slate-800 text-white font-medium text-xs px-5 rounded-xl shadow-3xs flex items-center justify-center gap-1.5 cursor-pointer border-none transition-colors disabled:opacity-50"
              >
                {submitLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin text-white" /> : <Save className="w-3.5 h-3.5" />}
                <span>Kunci & Unggah Ledger Nilai Rapor</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}