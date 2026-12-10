'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { 
  LayoutDashboard, User, QrCode, ClipboardList, BookOpen, 
  CalendarDays, GraduationCap, FileSpreadsheet, Lock, LogOut,
  Menu, X, CreditCard // 🔥 Tambah import ikon CreditCard untuk menu pembayaran
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function StudentSidebar() {
  const [student, setStudent] = useState<any>(null);
  const [isOpen, setIsOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    setMounted(true);
    const syncStudent = () => {
      const data = localStorage.getItem('student');
      if (data) {
        setStudent(JSON.parse(data));
      }
    };
    syncStudent();
    window.addEventListener('student-profile-updated', syncStudent);
    window.addEventListener('storage', syncStudent);
    return () => {
      window.removeEventListener('student-profile-updated', syncStudent);
      window.removeEventListener('storage', syncStudent);
    };
  }, []);

  const handleLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm("Apakah Anda yakin ingin keluar dari sistem Portal Siswa?")) return;
    localStorage.removeItem('student');
    window.location.replace('/portal/student');
  };

  if (!mounted) return null;

  const isAlumni = student?.class === 'ALUMNI';

  // FILTER ARSITEKTUR MENU: Otomatis sembunyikan tugas/absen jika statusnya sudah lulus/alumni
  const menuItems = isAlumni 
    ? [
        { href: '/dashboard/student', label: 'Dashboard Alumni', icon: LayoutDashboard },
        { href: '/dashboard/student/profil', label: 'Profil Saya', icon: User },
        { href: '/dashboard/student/keamanan', label: 'Keamanan Akun', icon: Lock },
      ]
    : [
        { href: '/dashboard/student', label: 'Dashboard Base', icon: LayoutDashboard },
        { href: '/dashboard/student/profil', label: 'Profil Siswa', icon: User },
        { href: '/dashboard/student/qr', label: 'ID Kartu & QR', icon: QrCode },
        { href: '/dashboard/student/absensi', label: 'Rekap Presensi', icon: ClipboardList },
        { href: '/dashboard/student/tugas', label: 'Lembar Tugas', icon: BookOpen },
        { href: '/dashboard/student/jadwal', label: 'Jadwal Pelajaran', icon: CalendarDays },
        { href: '/dashboard/student/nilai', label: 'Capaian Nilai', icon: GraduationCap },
        { href: '/dashboard/student/rapor', label: 'Rapor Digital', icon: FileSpreadsheet },
        { href: '/dashboard/student/pembayaran', label: 'Pembayaran & Ujian', icon: CreditCard }, // 🔥 FITUR BARU: Hubungkan ke Portal SPP & Ujian
        { href: '/dashboard/student/keamanan', label: 'Keamanan Akun', icon: Lock },
      ];

  // SMART DETEKSI SILUET SISWA BERDASARKAN UNIKNYA NAMA
  const isFemaleStudent = student?.name && /siti|ayu|putri|melani|amanda|dewi|lestari|fitri/i.test(student.name);

  return (
    <>
      {/* ================= 1. MOBILE HEADER BANNER (SINKRON KE MD:HIDDEN) ================= */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-100 z-[100] flex items-center justify-between px-4 shadow-3xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white p-1 rounded-lg flex items-center justify-center border border-slate-200 shadow-3xs relative">
            <Image
              src="/logo/logo.png"
              alt="Logo Resmi SMA Cendekia Nusantara"
              width={22}
              height={22}
              priority
              className="object-contain"
            />
          </div>
          <div>
            <span className="font-black text-slate-900 text-xs block tracking-tight uppercase">SMA Cendekia Nusantara</span>
            <span className="text-[9px] font-black text-blue-600 uppercase tracking-wider block -mt-0.5">
              {isAlumni ? 'Portal Alumni' : 'Portal Peserta Didik'}
            </span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
          {isOpen ? <X className="w-5 h-5 text-slate-700" /> : <Menu className="w-5 h-5 text-slate-700" />}
        </Button>
      </header>

      {/* Mobile Dark Backdrop Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-3xs z-[90]" onClick={() => setIsOpen(false)} />
      )}

      {/* ================= 2. CORE SIDEBAR FRAME CONTAINER (SINKRON KE MD:TRANSLATE-X-0) ================= */}
      <aside className={`
        fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-100 z-[95] flex flex-col justify-between transition-transform duration-300 ease-in-out select-none
        md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
        
        <div>
          {/* LOGO CORPORATE IDENTITY BANNER */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 bg-slate-50/40">
            <div className="w-9 h-9 bg-white p-1.5 rounded-xl flex items-center justify-center border border-slate-200 shadow-3xs relative">
              <Image
                src="/logo/logo.png"
                alt="Logo Resmi SMA Cendekia Nusantara"
                width={26}
                height={26}
                priority
                className="object-contain"
              />
            </div>
            <div>
              <p className="font-black text-slate-900 text-xs tracking-tight uppercase">SMA Cendekia Nusantara</p>
              <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mt-0.5">
                {isAlumni ? 'Ikatan Alumni' : 'Sistem Siswa'}
              </p>
            </div>
          </div>

          {/* WELCOMING USER PROFILE CARD (SMART SILUET COMPONENT) */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/10">
            <div className="flex items-center gap-3 bg-white p-3 rounded-xl border border-slate-200 shadow-3xs">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center overflow-hidden shrink-0 bg-gradient-to-b from-slate-100 to-slate-200 border border-slate-200">
                {(student?.photo_url || student?.foto_url) ? (
                  <img
                    src={student.photo_url || student.foto_url}
                    alt={student?.name || 'Pasfoto Siswa'}
                    className="w-full h-full object-cover object-top"
                  />
                ) : isFemaleStudent ? (
                  /* Siluet Siswi Perempuan */
                  <svg className="w-7 h-7 text-slate-400 mt-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 11c1.933 0 3.5-1.567 3.5-3.5S13.933 4 12 4 8.5 5.567 8.5 7.5 10.067 11 12 11zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                ) : (
                  /* Siluet Siswa Laki-Laki */
                  <svg className="w-7 h-7 text-slate-400 mt-1" fill="currentColor" viewBox="0 0 24 24">
                    <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
                  </svg>
                )}
              </div>
              <div className="overflow-hidden min-w-0 flex-1">
                <p className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Siswa Aktif</p>
                <p className="font-extrabold text-slate-800 text-xs truncate mt-0.5">{student?.name || 'Pelajar'}</p>
              </div>
            </div>
          </div>

          {/* INTERACTIVE NAVIGATION LINKS */}
          <nav className="px-4 py-3 space-y-1 max-h-[calc(100vh-14rem)] overflow-y-auto custom-scrollbar flex flex-col">
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link 
                  key={item.href} 
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={`
                    flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-200 border border-transparent group cursor-pointer
                    ${isActive 
                      ? 'bg-blue-600 text-white shadow-md shadow-blue-600/10 font-black border-blue-600' 
                      : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'}
                  `}
                >
                  <item.icon size={15} className={`
                    transition-colors shrink-0
                    ${isActive ? 'text-white' : 'text-slate-400 group-hover:text-slate-600'}
                  `} />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* SECURE SYSTEMS LOGOUT BUTTON */}
        <div className="p-4 border-t border-slate-100 bg-white">
          <button 
            type="button" 
            onClick={handleLogout} 
            className="w-full flex items-center gap-3 px-4 py-3 text-xs font-black text-red-500 hover:bg-red-50 rounded-xl transition-all duration-200 cursor-pointer border-none bg-transparent text-left uppercase tracking-wider text-[11px]"
          >
            <LogOut size={15} className="text-red-500 shrink-0" />
            <span>Keluar Sesi</span>
          </button>
        </div>

      </aside>
    </>
  );
}