'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Save, Loader2, ClipboardList, Users, CheckCircle2, AlertCircle, Lock, Unlock, ArrowLeft, ShieldAlert } from 'lucide-react';
import Link from 'next/link';

interface StudentMetaRecord {
  id: string | number;
  name: string;
  nisn: string;
  sakit: number;
  izin: number;
  alfa: number;
  catatan_wali: string;
  ekstrakurikuler: string;
  is_rapor_unlocked: boolean;
}

export default function WaliKelasRaporInput() {
  const [teacherProfile, setTeacherProfile] = useState<any>(null);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [assignedClass, setAssignedClass] = useState<string>('');
  
  const [students, setStudents] = useState<StudentMetaRecord[]>([]);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState({ text: '', isError: false });

  // Memuat profil guru & rombel binaannya secara otomatis
  const initWaliKelasSession = async () => {
    setLoadingProfile(true);
    try {
      const storedTeacher = localStorage.getItem('teacher');
      let teacherId = '';

      if (storedTeacher) {
        const parsed = JSON.parse(storedTeacher);
        teacherId = parsed.id;
      }

      if (teacherId) {
        // Sinkronisasi mutakhir ke Supabase tabel users
        const { data, error } = await queryUsersApi({ action: 'select', filters: { eq: { id: teacherId } }, maybeSingle: true });

        if (!error && data) {
          setTeacherProfile(data);
          const rClass = data.homeroom_class || '';
          setAssignedClass(rClass);
          if (rClass) {
            fetchStudentsAndMetadata(rClass);
          }
        }
      }
    } catch (err: any) {
      console.error('Gagal memuat sesi wali kelas:', err.message);
    } finally {
      setLoadingProfile(false);
    }
  };

  // Memuat data peserta didik binaan berdasarkan rombel wali kelas
  const fetchStudentsAndMetadata = async (targetClass: string) => {
    if (!targetClass) return;
    setLoadingStudents(true);
    setStatusMessage({ text: '', isError: false });

    try {
      // 1. Mengambil data peserta didik aktif pada kelas binaan terkait
      const { data: studentData, error: studentError } = await supabase
        .from('student')
        .select('*')
        .eq('class', targetClass)
        .neq('class', 'ALUMNI')
        .order('name', { ascending: true });

      if (studentError) throw studentError;

      // 2. Mengambil kumpulan metadata absensi dan catatan perkembangan wali kelas
      const { data: metaData, error: metaError } = await supabase
        .from('student_rapor_metadata')
        .select('*')
        .eq('class', targetClass);

      if (metaError) throw metaError;

      // 3. Sinkronisasi pemetaan struktur data gabungan ke dalam state
      const mappedStudents = (studentData || []).map((siswa: any) => {
        const savedMeta = (metaData || []).find((m: any) => m.student_id === siswa.id);
        return {
          id: siswa.id,
          name: siswa.name,
          nisn: siswa.nisn || '-',
          sakit: savedMeta?.sakit ?? 0,
          izin: savedMeta?.izin ?? 0,
          alfa: savedMeta?.alfa ?? 0,
          catatan_wali: savedMeta?.catatan_wali || '',
          ekstrakurikuler: savedMeta?.ekstrakurikuler || '',
          is_rapor_unlocked: savedMeta?.is_rapor_unlocked ?? false,
        };
      });

      setStudents(mappedStudents);
    } catch (err: any) {
      setStatusMessage({ text: `Gagal memuat berkas administrasi kelas: ${err.message}`, isError: true });
    } finally {
      setLoadingStudents(false);
    }
  };

  useEffect(() => {
    initWaliKelasSession();
  }, []);

  // Mengubah entri isian komponen data tabel secara reaktif
  const handleMetaChange = (index: number, field: keyof StudentMetaRecord, value: any) => {
    const updated = [...students];
    if (field === 'catatan_wali' || field === 'ekstrakurikuler' || field === 'is_rapor_unlocked') {
      (updated[index] as any)[field] = value;
    } else {
      (updated[index] as any)[field] = Math.max(0, parseInt(value) || 0);
    }
    setStudents(updated);
  };

  // Menyimpan seluruh metadata akumulatif e-rapor wali kelas secara massal
  const handleSaveAllMetadata = async () => {
    if (students.length === 0 || !assignedClass) return;
    setSubmitLoading(true);
    setStatusMessage({ text: '', isError: false });

    try {
      const metaRows = students.map((siswa) => ({
        student_id: siswa.id,
        class: assignedClass,
        sakit: siswa.sakit,
        izin: siswa.izin,
        alfa: siswa.alfa,
        catatan_wali: siswa.catatan_wali,
        ekstrakurikuler: siswa.ekstrakurikuler,
        is_rapor_unlocked: siswa.is_rapor_unlocked,
      }));

      const { error } = await supabase
        .from('student_rapor_metadata')
        .upsert(metaRows, { onConflict: 'student_id,class' });

      if (error) throw error;
      setStatusMessage({ text: `Rekam data absensi, kegiatan ekskul, dan catatan wali kelas ${assignedClass} berhasil diarsipkan.`, isError: false });
      fetchStudentsAndMetadata(assignedClass);
    } catch (err: any) {
      setStatusMessage({ text: `Gagal mengunci dan menyimpan berkas rapor: ${err.message}`, isError: true });
    } finally {
      setSubmitLoading(false);
    }
  };

  if (loadingProfile) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50/60">
        <Loader2 className="w-6 h-6 text-slate-700 animate-spin" />
      </div>
    );
  }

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
              <ClipboardList className="text-slate-700 w-4 h-4 stroke-[2]" /> Kelengkapan Rapor Administrasi Wali Kelas
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
              Panel Kendali Wali Kelas: Input absensi akumulatif semester, pencatatan ekstrakurikuler, catatan perkembangan, dan otoritas akses publikasi rapor.
            </p>
          </div>
        </div>

        {/* JIKA BUKAN WALI KELAS */}
        {!assignedClass ? (
          <div className="bg-amber-50 border border-amber-200 p-8 rounded-2xl text-amber-900 text-center space-y-3 py-14 shadow-3xs">
            <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-2xl flex items-center justify-center mx-auto border border-amber-200">
              <ShieldAlert size={26} />
            </div>
            <div className="space-y-1">
              <h3 className="text-base font-semibold m-0">Akses Terbatas: Non-Wali Kelas</h3>
              <p className="text-xs text-slate-600 font-normal max-w-md mx-auto m-0 leading-relaxed">
                Akun Anda terdeteksi sebagai <strong>{teacherProfile?.name || 'Tenaga Pendidik'}</strong> ({teacherProfile?.position || 'Guru Mata Pelajaran'}). Modul ini khusus diperuntukkan bagi Guru yang memegang mandat sebagai Wali Kelas binaan.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* INFORMASI KELAS BINAAN TERKUNCI OTOMATIS */}
            <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs flex items-center justify-between gap-4 text-left">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm shrink-0">
                  <Users size={18} />
                </div>
                <div>
                  <p className="text-xs font-semibold text-slate-900 m-0">
                    Rombongan Belajar Binaan: <span className="text-indigo-600">Kelas {assignedClass}</span>
                  </p>
                  <p className="text-[11px] text-slate-400 m-0 mt-0.5">
                    Wali Kelas Resmi: <strong>{teacherProfile?.name || 'Guru'}</strong>
                  </p>
                </div>
              </div>
              <div className="bg-emerald-50 border border-emerald-200 text-emerald-800 px-3 py-1 rounded-lg text-[10px] font-semibold uppercase tracking-wider">
                Terotentikasi Khusus
              </div>
            </div>

            {/* BANNER NOTIFIKASI STATUS OPERASI */}
            {statusMessage.text && (
              <div className={`p-3.5 rounded-xl text-xs font-medium flex items-center gap-2 border text-left ${
                statusMessage.isError ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
              }`}>
                {statusMessage.isError ? <AlertCircle size={15} className="text-rose-500" /> : <CheckCircle2 size={15} className="text-emerald-600" />}
                <span>{statusMessage.text}</span>
              </div>
            )}

            {/* LOGIKAL MATRIKS KONTEN UTAMA */}
            {loadingStudents ? (
              <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
                <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
                <p className="text-xs font-normal text-slate-400 m-0">Menyinkronkan database rombongan belajar Kelas {assignedClass}...</p>
              </div>
            ) : students.length === 0 ? (
              <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl text-slate-400 text-xs font-normal shadow-3xs">
                Tidak ditemukan daftar peserta didik aktif pada tingkatan Kelas {assignedClass}.
              </div>
            ) : (
              <div className="bg-white rounded-2xl border border-slate-200/60 shadow-3xs overflow-hidden p-5 space-y-4">
                
                <div className="flex items-center justify-between border-b border-slate-100 pb-3 flex-wrap gap-3 text-left">
                  <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wide m-0">
                    Pengelolaan Hasil Belajar: Kelas {assignedClass} <span className="text-slate-300 font-normal pl-1">({students.length} Siswa terdaftar)</span>
                  </h3>
                  <button
                    type="button"
                    onClick={handleSaveAllMetadata}
                    disabled={submitLoading}
                    className="w-full sm:w-auto px-4 h-9 bg-slate-950 hover:bg-slate-800 text-white rounded-lg text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer border-none transition-colors shadow-3xs"
                  >
                    {submitLoading ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                    <span>Simpan Berkas Kelas</span>
                  </button>
                </div>

                {/* STRUKTUR TABEL GRID RESPONSIVITAS MATRIX NILAI */}
                <div className="overflow-x-auto rounded-xl border border-slate-200/50 shadow-3xs">
                  <table className="w-full text-left border-collapse text-xs min-w-[1000px]">
                    <thead>
                      <tr className="bg-slate-50/80 text-slate-500 font-medium border-b border-slate-200/60 text-center">
                        <th className="p-3 text-left w-1/5 font-medium">Nama Peserta Didik / NISN</th>
                        <th className="p-3 w-16 font-medium">Sakit</th>
                        <th className="p-3 w-16 font-medium">Izin</th>
                        <th className="p-3 w-16 font-medium">Alfa</th>
                        <th className="p-3 w-1/4 font-medium">Kegiatan Ekstrakurikuler</th>
                        <th className="p-3 w-1/4 font-medium">Catatan Perkembangan Wali Kelas</th>
                        <th className="p-3 w-28 font-medium">Akses Rapor</th>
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
                            <input type="number" min="0" value={siswa.sakit || ''} placeholder="0" onChange={(e) => handleMetaChange(idx, 'sakit', e.target.value)} className="w-12 h-8 bg-slate-50 border border-slate-200 text-center rounded-lg focus:outline-none focus:border-slate-950 focus:bg-white font-mono text-xs transition-colors" />
                          </td>
                          <td className="p-2 text-center">
                            <input type="number" min="0" value={siswa.izin || ''} placeholder="0" onChange={(e) => handleMetaChange(idx, 'izin', e.target.value)} className="w-12 h-8 bg-slate-50 border border-slate-200 text-center rounded-lg focus:outline-none focus:border-slate-950 focus:bg-white font-mono text-xs transition-colors" />
                          </td>
                          <td className="p-2 text-center">
                            <input type="number" min="0" value={siswa.alfa || ''} placeholder="0" onChange={(e) => handleMetaChange(idx, 'alfa', e.target.value)} className="w-12 h-8 bg-slate-50 border border-slate-200 text-center rounded-lg focus:outline-none focus:border-slate-950 focus:bg-white font-mono text-xs transition-colors" />
                          </td>
                          <td className="p-2">
                            <input type="text" placeholder="Contoh: Pramuka (A), Paskibra (B)" value={siswa.ekstrakurikuler} onChange={(e) => handleMetaChange(idx, 'ekstrakurikuler', e.target.value)} className="w-full h-8 bg-slate-50 border border-slate-200 rounded-lg px-2.5 text-[11px] font-normal focus:outline-none focus:bg-white focus:border-slate-950 transition-colors" />
                          </td>
                          <td className="p-2">
                            <textarea rows={1} placeholder="Tulis narasi deskripsi ulasan perkembangan murid..." value={siswa.catatan_wali} onChange={(e) => handleMetaChange(idx, 'catatan_wali', e.target.value)} className="w-full bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 font-normal text-[11px] focus:outline-none focus:bg-white focus:border-slate-950 resize-y min-h-[32px] transition-colors" />
                          </td>
                          <td className="p-2 text-center">
                            <button
                              type="button"
                              onClick={() => handleMetaChange(idx, 'is_rapor_unlocked', !siswa.is_rapor_unlocked)}
                              className={`w-full h-8 rounded-lg text-[10px] font-medium border cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                                siswa.is_rapor_unlocked 
                                  ? 'bg-emerald-50 border-emerald-300/60 text-emerald-700 shadow-3xs' 
                                  : 'bg-rose-50 border-rose-300/60 text-rose-700 shadow-3xs'
                              }`}
                            >
                              {siswa.is_rapor_unlocked ? <Unlock size={11} className="text-emerald-600" /> : <Lock size={11} className="text-rose-500" />}
                              <span>{siswa.is_rapor_unlocked ? 'Terbuka' : 'Terkunci'}</span>
                            </button>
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