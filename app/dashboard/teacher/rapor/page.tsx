'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Save, Loader2, FileSpreadsheet, CheckCircle2, AlertCircle, ArrowLeft, Lock, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

interface StudentGradeRecord {
  id: string | number;
  name: string;
  nisn: string;
  nilai_formatif: number;
  nilai_sumatif: number;
  nilai_pas: number;
  nilai_akhir: number;
  deskripsi_capaian: string;
}

export default function TeacherRaporInput() {
  const [selectedClass, setSelectedClass] = useState<string>('');
  const [selectedSubject, setSelectedSubject] = useState<string>('');
  const [students, setStudents] = useState<StudentGradeRecord[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });
  const [isLockedByStaff, setIsLockedByStaff] = useState<boolean>(false);
  const [checkingLock, setCheckingLock] = useState<boolean>(true);

  const classesList = ['X', 'XI', 'XII'];
  const subjectsList = [
    'Matematika', 'Bahasa Indonesia', 'Bahasa Inggris', 
    'Fisika', 'Kimia', 'Biologi', 'Sejarah', 'Ekonomi', 'Agama'
  ];

  // Mengecek status penguncian input rapor dari Staf/Admin
  const checkRaporLockStatus = async () => {
    try {
      const { data } = await supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'is_rapor_locked')
        .maybeSingle();

      if (data && data.value === 'true') {
        setIsLockedByStaff(true);
      } else {
        setIsLockedByStaff(false);
      }
    } catch (err) {
      console.error('Gagal mengecek status kunci rapor:', err);
    } finally {
      setCheckingLock(false);
    }
  };

  const fetchStudentsAndGrades = async () => {
    if (!selectedClass || !selectedSubject || isLockedByStaff) return;
    setLoadingStudents(true);
    setStatusMessage({ text: '', isError: false });

    try {
      const { data: studentData, error: studentError } = await supabase
        .from('student')
        .select('*')
        .eq('class', selectedClass)
        .neq('class', 'ALUMNI')
        .order('name', { ascending: true });

      if (studentError) throw studentError;

      const { data: gradeData, error: gradeError } = await supabase
        .from('student_grade')
        .select('*')
        .eq('class', selectedClass)
        .eq('subject', selectedSubject);

      if (gradeError) throw gradeError;

      const mappedStudents = (studentData || []).map((siswa: any) => {
        const savedGrade = (gradeData || []).find((g: any) => g.student_id === siswa.id);
        return {
          id: siswa.id,
          name: siswa.name,
          nisn: siswa.nisn || '-',
          nilai_formatif: savedGrade?.nilai_formatif ?? 0,
          nilai_sumatif: savedGrade?.nilai_sumatif ?? 0,
          nilai_pas: savedGrade?.nilai_pas ?? 0,
          nilai_akhir: savedGrade?.nilai_akhir ?? 0,
          deskripsi_capaian: savedGrade?.deskripsi_capaian || '',
        };
      });

      setStudents(mappedStudents);
    } catch (err: any) {
      setStatusMessage({ text: `Gagal memuat data kompetensi: ${err.message}`, isError: true });
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    checkRaporLockStatus();
  }, []);

  useEffect(() => {
    fetchStudentsAndGrades();
  }, [selectedClass, selectedSubject, isLockedByStaff]);

  const handleGradeChange = (index: number, field: keyof StudentGradeRecord, value: string | number) => {
    if (isLockedByStaff) return;
    const updated = [...students];
    
    if (field === 'deskripsi_capaian') {
      updated[index][field] = value as string;
    } else {
      let numValue = Math.min(100, Math.max(0, parseInt(value as string) || 0));
      (updated[index] as any)[field] = numValue;

      const f = updated[index].nilai_formatif;
      const s = updated[index].nilai_sumatif;
      const p = updated[index].nilai_pas;
      updated[index].nilai_akhir = Math.round((f + s + p) / 3);
    }

    setStudents(updated);
  };

  const handleSaveAllGrades = async () => {
    if (students.length === 0 || isLockedByStaff) return;
    setSubmitLoading(true);
    setStatusMessage({ text: '', isError: false });

    try {
      const gradeRows = students.map((siswa) => ({
        student_id: siswa.id,
        subject: selectedSubject,
        class: selectedClass,
        nilai_formatif: siswa.nilai_formatif,
        nilai_sumatif: siswa.nilai_sumatif,
        nilai_pas: siswa.nilai_pas,
        nilai_akhir: siswa.nilai_akhir,
        deskripsi_capaian: siswa.deskripsi_capaian,
      }));

      const { error } = await supabase
        .from('student_grade')
        .upsert(gradeRows, { onConflict: 'student_id,subject,class' });

      if (error) throw error;
      setStatusMessage({ text: `Seluruh nilai E-Rapor Mata Pelajaran ${selectedSubject} Kelas ${selectedClass} berhasil diarsipkan.`, isError: false });
      fetchStudentsAndGrades();
    } catch (err: any) {
      setStatusMessage({ text: `Gagal mengunci berkas nilai: ${err.message}`, isError: true });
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

      <div className="max-w-7xl mx-auto space-y-5">
        
        {/* HEADER MODUL UTAMA */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200/60 pb-4 text-left">
          <div className="space-y-0.5">
            <Link 
              href="/dashboard/teacher" 
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-950 transition-colors mb-2 group cursor-pointer text-decoration-none"
            >
              <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
              <span>Kembali ke Dashboard</span>
            </Link>
            <h1 className="text-lg font-semibold text-slate-900 flex items-center gap-2 m-0 tracking-tight">
              <FileSpreadsheet className="text-slate-700 w-4 h-4 stroke-[2]" /> Lembar Penilaian E-Rapor Kurikulum Merdeka
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
              Portal input nilai berkala: Formatif, Sumatif, Penilaian Akhir Semester (PAS/SAS), serta deskripsi capaian kompetensi siswa.
            </p>
          </div>
        </div>

        {checkingLock ? (
          <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs font-normal text-slate-400 m-0">Memeriksa hak akses portal e-rapor...</p>
          </div>
        ) : isLockedByStaff ? (
          /* TAMPILAN JIKA TERKUNCI (SEMUA SELEKTOR & TABEL DISEMBUNYIKAN) */
          <div className="bg-rose-50 border border-rose-200/80 p-8 rounded-2xl text-rose-800 shadow-3xs text-center space-y-3 py-14">
            <div className="w-12 h-12 bg-rose-100 text-rose-600 rounded-2xl flex items-center justify-center mx-auto border border-rose-200">
              <ShieldAlert size={26} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold text-rose-950 m-0">Akses Input Nilai Rapor Sedang Dikunci</h3>
              <p className="text-xs text-slate-600 font-normal max-w-md mx-auto m-0 leading-relaxed">
                Portal pengisian nilai sedang ditutup sementara oleh Tim Kurikulum / Staf Akademik (misalnya selama periode ujian atau rekapitulasi nilai).
              </p>
            </div>
          </div>
        ) : (
          /* TAMPILAN JIKA AKSES DIBUKA */
          <>
            {/* CONTROLLER SELEKSI SELEKTOR */}
            <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs grid grid-cols-1 sm:grid-cols-2 gap-4 text-left">
              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1.5">
                  Rombongan Belajar / Kelas
                </label>
                <select 
                  value={selectedClass} 
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="w-full h-10 bg-slate-50/50 border border-slate-200 text-slate-800 font-normal rounded-xl px-3 text-xs cursor-pointer focus:outline-none focus:border-slate-950 transition-colors"
                >
                  <option value="">-- Pilih Rombel Kelas Target --</option>
                  {classesList.map(c => <option key={c} value={c}>Tingkat Kelas {c}</option>)}
                </select>
              </div>
              <div>
                <label className="text-[11px] font-medium text-slate-400 block mb-1.5">
                  Alokasi Mata Pelajaran Diampu
                </label>
                <select 
                  value={selectedSubject} 
                  onChange={(e) => setSelectedSubject(e.target.value)}
                  className="w-full h-10 bg-slate-50/50 border border-slate-200 text-slate-800 font-normal rounded-xl px-3 text-xs cursor-pointer focus:outline-none focus:border-slate-950 transition-colors"
                >
                  <option value="">-- Pilih Bidang Studi --</option>
                  {subjectsList.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            </div>

            {/* STATUS NOTIFIKASI */}
            {statusMessage.text && (
              <div className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border text-left ${
                statusMessage.isError ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
              }`}>
                {statusMessage.isError ? <AlertCircle size={15} className="text-rose-500" /> : <CheckCircle2 size={15} className="text-emerald-600" />}
                <span>{statusMessage.text}</span>
              </div>
            )}

            {/* GRID UTAMA PENILAIAN */}
            {!selectedClass || !selectedSubject ? (
              <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl text-slate-400 text-xs italic font-normal shadow-3xs">
                Silakan tentukan parameter Kelas dan Mata Pelajaran di atas untuk membuka dokumen lembar penilaian e-rapor.
              </div>
            ) : loadingStudents ? (
              <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
                <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
                <p className="text-xs font-normal text-slate-400 m-0">Menyinkronkan lembar rekam kompetensi nilai siswa...</p>
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl text-slate-400 text-xs font-normal shadow-3xs">
                Tidak ditemukan database peserta didik aktif pada tingkatan Kelas {selectedClass}.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs overflow-hidden p-5 space-y-4">
                
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-3 text-left">
                  <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wide m-0">
                    Matriks Penilaian Kolektif: Kelas {selectedClass} — {selectedSubject} <span className="text-slate-300 font-normal pl-1">({students.length} Siswa)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleSaveAllGrades}
                    disabled={submitLoading}
                    className="w-full sm:w-auto px-4 h-9 bg-slate-950 hover:bg-slate-800 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border-none transition-colors shadow-3xs"
                  >
                    {submitLoading ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                    <span>Simpan Permanen Nilai</span>
                  </button>
                </div>

                {/* TABEL MATRIX NILAI */}
                <div className="overflow-x-auto rounded-xl border border-slate-200/50 shadow-3xs">
                  <table className="w-full text-left border-collapse text-xs min-w-[800px]">
                    <thead>
                      <tr className="bg-slate-50/80 text-slate-500 font-medium border-b border-slate-200/60 text-center">
                        <th className="p-3 text-left w-1/4 font-medium">Nama Lengkap Siswa / NISN</th>
                        <th className="p-3 w-20 font-medium">Formatif</th>
                        <th className="p-3 w-20 font-medium">Sumatif</th>
                        <th className="p-3 w-20 font-medium">PAS / SAS</th>
                        <th className="p-3 w-24 bg-indigo-50/50 text-indigo-900 font-medium">Nilai Akhir</th>
                        <th className="p-3 w-1/3 font-medium">Deskripsi Capaian Kompetensi (Kurikulum Merdeka)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-slate-700">
                      {students.map((siswa, idx) => (
                        <tr key={siswa.id} className="hover:bg-slate-50/30 transition-colors">
                          <td className="p-3 text-left">
                            <p className="font-medium text-slate-800 text-xs m-0">{siswa.name}</p>
                            <p className="font-mono text-[10px] text-slate-400 m-0">NISN: {siswa.nisn}</p>
                          </td>
                          <td className="p-2 text-center">
                            <input 
                              type="number" 
                              min="0" 
                              max="100" 
                              value={siswa.nilai_formatif || ''} 
                              placeholder="0" 
                              onChange={(e) => handleGradeChange(idx, 'nilai_formatif', e.target.value)} 
                              className="w-16 h-8 bg-slate-50 border border-slate-200 text-center rounded-lg focus:outline-none focus:border-slate-950 font-mono text-xs transition-colors" 
                            />
                          </td>
                          <td className="p-2 text-center">
                            <input 
                              type="number" 
                              min="0" 
                              max="100" 
                              value={siswa.nilai_sumatif || ''} 
                              placeholder="0" 
                              onChange={(e) => handleGradeChange(idx, 'nilai_sumatif', e.target.value)} 
                              className="w-16 h-8 bg-slate-50 border border-slate-200 text-center rounded-lg focus:outline-none focus:border-slate-950 font-mono text-xs transition-colors" 
                            />
                          </td>
                          <td className="p-2 text-center">
                            <input 
                              type="number" 
                              min="0" 
                              max="100" 
                              value={siswa.nilai_pas || ''} 
                              placeholder="0" 
                              onChange={(e) => handleGradeChange(idx, 'nilai_pas', e.target.value)} 
                              className="w-16 h-8 bg-slate-50 border border-slate-200 text-center rounded-lg focus:outline-none focus:border-slate-950 font-mono text-xs transition-colors" 
                            />
                          </td>
                          <td className="p-2 text-center bg-indigo-50/20 text-indigo-700 font-mono text-xs font-medium">
                            {siswa.nilai_akhir}
                          </td>
                          <td className="p-2">
                            <textarea 
                              rows={1}
                              placeholder="Masukkan uraian narasi capaian..."
                              value={siswa.deskripsi_capaian} 
                              onChange={(e) => handleGradeChange(idx, 'deskripsi_capaian', e.target.value)}
                              className="w-full bg-slate-50/50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-normal text-[11px] focus:outline-none focus:bg-white focus:border-slate-950 resize-y min-h-[32px] transition-colors"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>
            )}
          </>
        )}

      </div>
    </div>
  );
}