'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  LayoutDashboard, User, Users, CalendarDays, 
  ClipboardList, Megaphone, LogOut, Menu, X, UserCheck, KeyRound,
  FileSpreadsheet, FileUp, Wallet
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

// Master Navigasi Utama Portal Guru
const teacherNavItems = [
  { href: '/dashboard/teacher', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/dashboard/teacher/jadwal', label: 'Jadwal Mengajar', icon: CalendarDays },
  { href: '/dashboard/teacher/absen-diri', label: 'Absen Mandiri', icon: UserCheck }, 
  { href: '/dashboard/teacher/absen-siswa', label: 'Absen Siswa', icon: ClipboardList }, 
  
  // 📄 UPLOAD SOAL UJIAN
  { href: '/dashboard/teacher/soal-ujian', label: 'Upload Soal Ujian', icon: FileUp },

  // 💰 MENU SLIP GAJI PERSONAL GURU
  

  { href: '/dashboard/teacher/profil', label: 'Profil Guru', icon: User },
  { href: '/dashboard/teacher/siswa', label: 'Data Siswa', icon: Users },
  { href: '/dashboard/teacher/rapor', label: 'E-Rapor Merdeka', icon: FileSpreadsheet },
  
  // 🔒 MENU KUNCIAN WALI KELAS
  { href: '/dashboard/teacher/wali-kelas', label: 'Input Wali Kelas', icon: ClipboardList },
  
  { href: '/dashboard/teacher/pengumuman', label: 'Pengumuman', icon: Megaphone },
  { href: '/dashboard/teacher/ganti-password', label: 'Keamanan & Sandi', icon: KeyRound },
];

export function TeacherSidebar() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [teacher, setTeacher] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const syncTeacher = () => {
      const data = localStorage.getItem('teacher');
      if (data) {
        setTeacher(JSON.parse(data));
      }
    };
    syncTeacher();
    window.addEventListener('teacher-profile-updated', syncTeacher);
    window.addEventListener('storage', syncTeacher);
    return () => {
      window.removeEventListener('teacher-profile-updated', syncTeacher);
      window.removeEventListener('storage', syncTeacher);
    };
  }, []);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    localStorage.removeItem('teacher');
    window.location.replace('/portal/teacher');
  };

  if (!mounted) return null;

  // Filter hak akses wali kelas secara realtime
  const filteredNavItems = teacherNavItems.filter((item) => {
    if (item.href === '/dashboard/teacher/wali-kelas') {
      return !!teacher?.homeroom_class;
    }
    return true;
  });

  const isFemaleTeacher = teacher?.name && /siti|asti|dewi|sobariah|asriyani/i.test(teacher.name);

  return (
    <>
      {/* MOBILE STICKY HEADER */}
      <header className="lg:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-100 z-[100] flex items-center justify-between px-4 shadow-xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white p-1 rounded-lg flex items-center justify-center border border-slate-200 shadow-3xs relative">
            <Image
              src="/images/foto-sekolah.jpg"
              alt="Logo Resmi SMA Cendekia Nusantara"
              width={22}
              height={22}
              priority
              className="object-contain"
            />
          </div>
          <div>
            <span className="font-black text-slate-900 text-xs block tracking-tight uppercase">SMA Cendekia Nusantara</span>
            <span className="text-[9px] font-bold text-blue-600 uppercase tracking-wider block -mt-0.5">Sistem Pendidik</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
          {isOpen ? <X className="w-5 h-5 text-slate-700" /> : <Menu className="w-5 h-5 text-slate-700" />}
        </Button>
      </header>

      {/* Mobile Overlay */}
      {isOpen && (
        <div className="lg:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[90]" onClick={() => setIsOpen(false)} />
      )}

      {/* Sidebar Base Container */}
      <aside className={cn(
        "fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-100 z-[95] flex flex-col transition-transform duration-300 ease-in-out select-none",
        "lg:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>
        
        {/* DESKTOP LOGO BRANDING */}
        <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 bg-slate-50/40">
          <div className="w-9 h-9 bg-white p-1.5 rounded-xl flex items-center justify-center border border-slate-200 shadow-3xs relative">
            <Image
              src="/images/foto-sekolah.jpg"
              alt="Logo Resmi SMA Cendekia Nusantara"
              width={26}
              height={26}
              priority
              className="object-contain"
            />
          </div>
          <div>
            <p className="font-black text-slate-900 text-xs tracking-tight uppercase">SMA Cendekia Nusantara</p>
            <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mt-0.5">Portal Guru</p>
          </div>
        </div>

        {/* PROFIL SINGKAT GURU */}
        <div className="p-4 border-b border-slate-100 bg-slate-50/20">
          <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-3xs">
            <div className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden shrink-0 bg-gradient-to-b from-slate-100 to-slate-200 border border-slate-200">
              {(teacher?.photo_url || teacher?.foto_url || teacher?.avatar_url) ? (
                <img
                  src={teacher.photo_url || teacher.foto_url || teacher.avatar_url}
                  alt={teacher?.name || 'Foto Guru'}
                  className="w-full h-full object-cover object-top"
                />
              ) : isFemaleTeacher ? (
                <svg className="w-7 h-7 text-slate-400 mt-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 11c1.933 0 3.5-1.567 3.5-3.5S13.933 4 12 4 8.5 5.567 8.5 7.5 10.067 11 12 11zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              ) : (
                <svg className="w-7 h-7 text-slate-400 mt-1" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                </svg>
              )}
            </div>
            <div className="overflow-hidden min-w-0 flex-1">
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Pendidik Aktif</p>
              <p className="font-extrabold text-slate-800 text-xs truncate mt-0.5">{teacher?.name || 'Guru Pengajar'}</p>
            </div>
          </div>
        </div>

        {/* MENU NAVIGASI LINK AKTIF */}
        <nav className="flex-1 px-4 py-3 space-y-1 overflow-y-auto custom-scrollbar">
          {filteredNavItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsOpen(false)}
                className={cn(
                  "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-200 cursor-pointer group border border-transparent",
                  active
                    ? "bg-blue-600 text-white shadow-md shadow-blue-600/10 font-black border-blue-600"
                    : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                <item.icon size={15} className={cn(
                  "transition-colors shrink-0",
                  active ? "text-white" : "text-slate-400 group-hover:text-slate-600"
                )} />
                <span>{item.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* TOMBOL LOGOUT */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <button
            type="button"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 cursor-pointer border-none bg-transparent text-left"
          >
            <LogOut size={15} className="text-red-500 shrink-0" />
            <span className="uppercase tracking-wider text-[11px]">Keluar Portal</span>
          </button>
        </div>

      </aside>
    </>
  );
}