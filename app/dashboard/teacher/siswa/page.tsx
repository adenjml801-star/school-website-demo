'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { 
  Search, Users, ArrowLeft, Calendar, User, Phone, MapPin, Loader2, Award, RefreshCw 
} from 'lucide-react';

export default function TeacherStudentDirectory() {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('Semua Kelas');
  const [refreshKey, setRefreshKey] = useState(0);

  // Mengambil data induk siswa aktif secara langsung dari database
  const fetchActiveStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student')
        .select('*')
        .neq('class', 'ALUMNI')
        .order('name', { ascending: true });

      if (error) throw error;
      if (data) setStudents(data);
    } catch (err: any) {
      console.error('Gagal mengambil direktori siswa:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActiveStudents();
  }, [refreshKey]);

  // Menyaring daftar murid secara reaktif berdasarkan nama/NISN dan parameter kelas
  const filteredStudents = students.filter((siswa: any) => {
    const kelasSiswa = String(siswa.class || '').toUpperCase().trim();
    if (kelasSiswa === 'ALUMNI') {
      return false;
    }

    const matchesSearch = 
      siswa.name?.toLowerCase().includes(searchQuery.toLowerCase()) || 
      siswa.nisn?.includes(searchQuery);
    
    const matchesClass = 
      selectedClass === 'Semua Kelas' || 
      kelasSiswa === selectedClass.toUpperCase().trim();

    return matchesSearch && matchesClass;
  });

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />

      <div className="max-w-6xl mx-auto space-y-5">
        
        {/* BARIS NAVIGATION DAN ACTION CONTROL */}
        <div className="flex justify-between items-center text-left">
          <Link 
            href="/dashboard/teacher" 
            className="inline-flex items-center justify-center gap-1.5 h-8 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 rounded-lg border border-slate-200 shadow-3xs text-decoration-none transition-colors"
          >
            <ArrowLeft size={13} />
            <span>Kembali ke Dasbor</span>
          </Link>

          <button
            type="button"
            onClick={() => setRefreshKey(prev => prev + 1)}
            className="inline-flex items-center justify-center gap-1.5 h-8 bg-white hover:bg-slate-50 text-slate-600 hover:text-slate-950 border border-slate-200 rounded-lg text-xs font-medium transition-colors shadow-3xs cursor-pointer px-3"
            title="Segarkan data dari server"
          >
            <RefreshCw size={12} className={loading ? 'animate-spin' : ''} />
            <span>Segarkan Data</span>
          </button>
        </div>

        {/* HEADER MODUL */}
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg font-semibold text-slate-900 flex items-center gap-2 m-0 tracking-tight">
            <Users className="text-slate-700 w-4 h-4 stroke-[2]" /> Direktori Data Induk Siswa
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Hak Akses Pendidik: Informasi profil biodata resmi pangkalan data siswa aktif SMA Cendekia Nusantara.
          </p>
        </div>

        {/* CONTROLLER SEARCH BAR PENCARIAN & FILTER DROPDOWN KELAS */}
        <div className="flex flex-col sm:flex-row gap-3 items-center text-left">
          <div className="relative flex-1 w-full flex items-center">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 pointer-events-none" />
            <input 
              type="text" 
              placeholder="Cari nama lengkap atau NISN peserta didik..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-white border border-slate-200 rounded-xl pl-9 pr-4 text-xs focus:outline-none focus:border-slate-950 font-normal text-slate-800 shadow-3xs transition-colors"
            />
          </div>

          <div className="w-full sm:w-48">
            <select
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full h-10 bg-white border border-slate-200 text-slate-700 font-medium rounded-xl px-3 text-xs cursor-pointer focus:outline-none focus:border-slate-950 shadow-3xs transition-colors outline-none"
            >
              <option value="Semua Kelas">Semua Rombel Kelas</option>
              <option value="X">Tingkat Kelas X</option>
              <option value="XI">Tingkat Kelas XI</option>
              <option value="XII">Tingkat Kelas XII</option>
            </select>
          </div>
        </div>

        {/* CONTAINER LOOPING DATA UTAMA */}
        {loading ? (
          <div className="text-center py-20 bg-white border border-slate-200/60 rounded-2xl shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs font-normal text-slate-400 m-0">Membuka berkas arsip siswa aktif...</p>
          </div>
        ) : filteredStudents.length === 0 ? (
          <div className="text-center py-16 bg-white border border-slate-200/60 rounded-2xl text-slate-400 text-xs italic font-normal shadow-3xs">
            Tidak ditemukan data siswa aktif yang cocok dengan kriteria pencarian Anda.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left animate-in fade-in duration-200">
            {filteredStudents.map((siswa: any, idx: number) => {
              const displayIndex = String(idx + 1).padStart(2, '0');

              return (
                <div 
                  key={siswa.id} 
                  className="bg-white rounded-xl border border-slate-200/60 p-4 shadow-3xs relative overflow-hidden flex flex-col justify-between group hover:border-slate-300 transition-all min-h-[160px]"
                >
                  {/* PENCATATAN BADGE KELAS POJOK KANAN ATAS */}
                  <div className="absolute top-0 right-0">
                    <span className="bg-slate-950 text-white font-medium text-[9px] tracking-wide px-2.5 py-1 rounded-bl-lg uppercase shadow-3xs">
                      Kelas {siswa.class}
                    </span>
                  </div>

                  <div className="flex gap-4 items-start w-full">
                    {/* INDIKATOR NOMOR INDEKS MINIMALIS */}
                    <div className="w-8 h-8 bg-slate-50 text-slate-500 font-mono rounded-lg flex items-center justify-center text-xs shrink-0 border border-slate-200/40 shadow-3xs group-hover:bg-slate-950 group-hover:text-white group-hover:border-slate-950 transition-colors">
                      {displayIndex}
                    </div>

                    {/* BLOK BIODATA UTAMA */}
                    <div className="space-y-2.5 min-w-0 flex-1 pt-0.5">
                      <div className="space-y-0.5">
                        <div className="flex items-center gap-1.5 flex-wrap pr-14">
                          <h3 className="font-medium text-slate-900 text-xs m-0 truncate">
                            {siswa.name}
                          </h3>
                          {siswa.is_beasiswa && (
                            <span className="bg-amber-50 border border-amber-200/50 text-amber-800 text-[8px] px-1.5 py-0.5 rounded font-medium uppercase tracking-wide flex items-center gap-0.5 shadow-3xs shrink-0">
                              <Award size={9} className="text-amber-600" /> Beasiswa
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-slate-400 font-mono m-0">
                          NISN: {siswa.nisn || '-'}
                        </p>
                      </div>

                      {/* DATA RINCIAN STRUKTUR AKUN SISWA */}
                      <div className="space-y-1.5 text-[11px] text-slate-500 font-normal pt-2.5 border-t border-slate-100 w-full">
                        <div className="flex items-center gap-2 truncate">
                          <Calendar size={12} className="text-slate-300 shrink-0" />
                          <span className="truncate">
                            {siswa.tempat_lahir || 'Bogor'}, {siswa.tanggal_lahir || '-'}
                          </span>
                        </div>
                        <div className="flex items-center gap-2 truncate">
                          <User size={12} className="text-slate-300 shrink-0" />
                          <span className="truncate">
                            Wali: <span className="text-slate-700 font-medium">{siswa.nama_orang_tua || '-'}</span>
                          </span>
                        </div>
                        <div className="flex items-center gap-2 truncate">
                          <Phone size={12} className="text-slate-300 shrink-0" />
                          <span className="font-mono text-slate-600">{siswa.nomor_telepon || '-'}</span>
                        </div>
                        <div className="flex items-start gap-2 pt-0.5 leading-relaxed text-slate-400">
                          <MapPin size={12} className="text-slate-300 shrink-0 mt-0.5" />
                          <span className="text-slate-500 truncate" title={siswa.alamat}>
                            {siswa.alamat || 'Alamat tinggal belum dilengkapi'}
                          </span>
                        </div>
                      </div>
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