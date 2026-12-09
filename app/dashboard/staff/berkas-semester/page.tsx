'use client';

import Link from 'next/link';
import { 
  Folder, Users, UserCheck, BookOpen, Target, 
  Award, ArrowRight, FileText, ChevronRight, Calculator
} from 'lucide-react';

interface FolderItem {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  icon: any;
  href: string;
  color: string;
  badge: string;
}

const FOLDERS: FolderItem[] = [
  {
    id: 'absen-siswa',
    title: 'Cetak Absen Siswa Manual',
    subtitle: 'Matriks Presensi Fisik Rombel Siswa A4 Landscape',
    category: 'Presensi Rombel',
    icon: Users,
    href: '/dashboard/staff/absen-manual',
    color: 'border-blue-200 bg-blue-50/30 text-blue-700',
    badge: 'Siap Cetak A4'
  },
  {
    id: 'absen-guru',
    title: 'Cetak Absen Guru Manual',
    subtitle: 'Matriks Presensi Fisik Guru & Staf Piket Harian',
    category: 'Presensi Guru',
    icon: UserCheck,
    href: '/dashboard/staff/berkas-semester/absen-guru',
    color: 'border-emerald-200 bg-emerald-50/30 text-emerald-700',
    badge: 'Autofill Data Induk'
  },
  {
    id: 'input-nilai',
    title: 'Input Nilai Semester',
    subtitle: 'Format Daftar Nilai Akademik & Kalkulasi Raport Siswa',
    category: 'Penilaian Akademik',
    icon: Calculator,
    href: '/dashboard/staff/berkas-semester/input-nilai',
    color: 'border-cyan-200 bg-cyan-50/30 text-cyan-700',
    badge: 'Hitung Raport Real-Time'
  },
  {
    id: 'jurnal-kbm',
    title: 'Jurnal Mengajar KBM',
    subtitle: 'Buku Agenda Catatan Pelaksanaan KBM Harian',
    category: 'Akademik KBM',
    icon: BookOpen,
    href: '/dashboard/staff/berkas-semester/jurnal-kbm',
    color: 'border-amber-200 bg-amber-50/30 text-amber-700',
    badge: 'Format Kedinasan'
  },
  {
    id: 'proker-kepsek',
    title: 'Proker Tahunan & Kepsek',
    subtitle: 'Matriks Visi Misi & Program Kerja Strategis Sekolah',
    category: 'Manajerial',
    icon: Target,
    href: '/dashboard/staff/proker',
    color: 'border-purple-200 bg-purple-50/30 text-purple-700',
    badge: 'Kop Gambar Resmi'
  },
  {
    id: 'sk-mengajar',
    title: 'SK Mengajar & Wali Kelas',
    subtitle: 'Surat Keputusan Pembagian Tugas Mengajar & Wali',
    category: 'Persuratan SK',
    icon: Award,
    href: '/dashboard/staff/persuratan/sk',
    color: 'border-rose-200 bg-rose-50/30 text-rose-700',
    badge: 'Konsideran SK'
  }
];

export default function BerkasSemesterHubPage() {
  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased select-none font-normal text-left">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      ` }} />

      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* HEADER MODUL HUB */}
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg text-slate-900 tracking-tight flex items-center gap-2 m-0 font-normal">
            <Folder className="text-amber-500 w-5 h-5 fill-amber-500/20 stroke-[1.75]" /> Direktori Berkas Administrasi Semester
          </h1>
          <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
            Pilih folder berkas di bawah untuk membuka modul pengelolaan & pencetakan dokumen PDF fisik secara terpisah.
          </p>
        </div>

        {/* GRID 6 FOLDER CARDS */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {FOLDERS.map((item) => {
            const IconComp = item.icon;
            return (
              <Link
                key={item.id}
                href={item.href}
                className="group bg-white hover:bg-slate-900 border border-slate-200/80 hover:border-slate-900 rounded-2xl p-5 shadow-3xs transition-all duration-200 flex flex-col justify-between space-y-4 cursor-pointer no-underline text-slate-800 hover:text-white"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className={`p-3 rounded-xl border ${item.color} group-hover:bg-slate-800 group-hover:border-slate-700 group-hover:text-amber-400 transition-colors`}>
                    <IconComp size={22} />
                  </div>
                  <span className="text-[10px] bg-slate-100 group-hover:bg-slate-800 group-hover:text-slate-300 text-slate-600 px-2.5 py-1 rounded-full font-mono">
                    {item.badge}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] uppercase tracking-wide text-slate-400 group-hover:text-slate-400 font-normal">
                    {item.category}
                  </span>
                  <h3 className="text-sm font-medium text-slate-900 group-hover:text-white m-0 flex items-center justify-between">
                    <span>{item.title}</span>
                    <ChevronRight size={16} className="text-slate-300 group-hover:text-amber-400 group-hover:translate-x-1 transition-transform" />
                  </h3>
                  <p className="text-xs text-slate-500 group-hover:text-slate-300 m-0 leading-relaxed font-normal">
                    {item.subtitle}
                  </p>
                </div>

                <div className="pt-2 border-t border-slate-100 group-hover:border-slate-800 flex items-center justify-between text-[11px] text-slate-400 group-hover:text-amber-400 font-normal">
                  <span className="flex items-center gap-1">
                    <FileText size={13} /> Buka Folder Dokumen
                  </span>
                  <ArrowRight size={13} className="group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>

      </div>
    </div>
  );
}