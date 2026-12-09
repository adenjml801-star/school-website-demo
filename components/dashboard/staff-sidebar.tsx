'use client';

import { 
  Users, LayoutDashboard, QrCode, Calendar, 
  LogOut, Menu, X, User, Megaphone, Wallet, GraduationCap,
  FileSpreadsheet, CreditCard, CalendarPlus, Inbox
} from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { useState, useEffect } from 'react';

// Navigasi lengkap portal staff terintegrasi live production
const staffNavItems = [
  { href: '/dashboard/staff', label: 'Dashboard Control', icon: LayoutDashboard },
  { href: '/dashboard/staff/profil', label: 'Profil Saya', icon: User },
  { href: '/dashboard/staff/ujian', label: 'Operasional Ujian', icon: FileSpreadsheet }, // 🎯 MENU UTAMA UJIAN
  { href: '/dashboard/staff/kelola-soal', label: 'Kelola Soal Ujian', icon: Inbox },
  { href: '/dashboard/staff/student', label: 'Kelola Data Siswa', icon: Users },
  { href: '/dashboard/staff/kartu-anak', label: 'Cetak Kartu Pelajar', icon: CreditCard }, 
  { href: '/dashboard/staff/kartu-guru', label: 'Cetak Kartu Guru', icon: CreditCard }, // 💳 FITUR KARTU GURU DUA SISI
  { href: '/dashboard/staff/kelulusan', label: 'Kelulusan & Alumni', icon: GraduationCap },
  { href: '/dashboard/staff/teacher', label: 'Kelola Data Guru', icon: User },
  { href: '/dashboard/staff/jadwal', label: 'Plotting Jadwal KBM', icon: CalendarPlus }, 
  { href: '/dashboard/staff/scanner', label: 'Scanner QR Presensi', icon: QrCode },
  { href: '/dashboard/staff/kehadiran', label: 'Log Jurnal Kehadiran', icon: Calendar },
  { href: '/dashboard/staff/absen-siswa', label: 'Rekap Jurnal Excel', icon: FileSpreadsheet },
  { href: '/dashboard/staff/pengumuman', label: 'Kelola Warta & Info', icon: Megaphone },
  { href: '/dashboard/staff/laporan', label: 'Sistem Laporan Gaji', icon: Wallet },
  { href: '/dashboard/staff/keuangan', label: 'Kelola Keuangan', icon: CreditCard },
  { href: '/dashboard/staff/pendaftar', label: 'Pangkalan Data SPMB', icon: Users },
];

export function StaffSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState<any>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const data = localStorage.getItem('admin');
    if (data) setUser(JSON.parse(data));
  }, []);

  if (!mounted || !user) return null;

  return (
    <>
      {/* ================= 1. MOBILE HEADER BANNER ================= */}
      <header className="md:hidden fixed top-0 left-0 right-0 h-16 bg-white border-b border-slate-100 z-[100] flex items-center justify-between px-4 shadow-3xs">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 bg-white p-1 rounded-lg flex items-center justify-center border border-slate-200 shadow-3xs relative">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png"
              alt="Logo Resmi SMA Cendekia Nusantara"
              width={22}
              height={22}
              priority
              className="object-contain"
            />
          </div>
          <div>
            <span className="font-black text-slate-900 text-xs block tracking-tight uppercase">SMA Cendekia Nusantara</span>
            <span className="text-[9px] font-black text-blue-600 uppercase tracking-wider block -mt-0.5">Sistem Administrasi</span>
          </div>
        </div>
        <Button variant="ghost" size="icon" onClick={() => setIsOpen(!isOpen)} className="cursor-pointer">
          {isOpen ? <X className="w-5 h-5 text-slate-700" /> : <Menu className="w-5 h-5 text-slate-700" />}
        </Button>
      </header>

      {/* Mobile Backdrop Overlay */}
      {isOpen && (
        <div className="md:hidden fixed inset-0 bg-slate-900/40 backdrop-blur-3xs z-[90]" onClick={() => setIsOpen(false)} />
      )}

      {/* ================= 2. CORE SIDEBAR FRAME ================= */}
      <aside className={cn(
        "fixed top-0 left-0 h-full w-64 bg-white border-r border-slate-100 z-[95] flex flex-col justify-between transition-transform duration-300 ease-in-out select-none",
        "md:translate-x-0",
        isOpen ? "translate-x-0" : "-translate-x-full"
      )}>

        <div>
          {/* LOGO CORPORATE DESKTOP BRANDING */}
          <div className="h-16 flex items-center gap-3 px-6 border-b border-slate-100 bg-slate-50/40">
            <div className="w-9 h-9 bg-white p-1.5 rounded-xl flex items-center justify-center border border-slate-200 shadow-3xs relative">
              <Image
                src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png"
                alt="Logo Resmi SMA Cendekia Nusantara"
                width={26}
                height={26}
                priority
                className="object-contain"
              />
            </div>
            <div>
              <p className="font-black text-slate-900 text-xs tracking-tight uppercase">SMA Cendekia Nusantara</p>
              <p className="text-[9px] font-black text-blue-600 uppercase tracking-widest mt-0.5">Pusat Operasional</p>
            </div>
          </div>

          {/* SECURE ADMINISTRATOR BADGE PROFILE CARD */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/10">
            <div className="bg-slate-950 rounded-xl p-3 flex items-center gap-3 text-white shadow-md relative overflow-hidden border border-slate-900">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-600/10 to-transparent pointer-events-none" />
              <div className="w-8 h-8 bg-white/10 rounded-lg flex items-center justify-center border border-white/5 shrink-0">
                <User size={15} className="text-blue-400" />
              </div>
              <div className="overflow-hidden min-w-0 flex-1">
                <p className="font-extrabold text-xs truncate leading-tight">{user.name}</p>
                <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest mt-0.5">{user.role || 'Super Admin'}</p>
              </div>
            </div>
          </div>

          {/* INTERACTIVE NAVIGATION LINKS */}
          <nav className="px-4 py-3 space-y-1 max-h-[calc(100vh-14rem)] overflow-y-auto custom-scrollbar flex flex-col">
            {staffNavItems.map((item) => {
              const active = pathname === item.href || (item.href !== '/dashboard/staff' && pathname.startsWith(item.href));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setIsOpen(false)}
                  className={cn(
                    "flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-bold tracking-wide transition-all duration-200 border border-transparent group cursor-pointer",
                    active
                      ? "bg-blue-600 text-white shadow-md shadow-blue-600/10 font-black border-blue-600"
                      : "text-slate-500 hover:bg-slate-50 hover:text-slate-900"
                  )}
                >
                  <item.icon size={15} className={cn(
                    "transition-colors shrink-0",
                    active ? "text-white" : "text-slate-400 group-hover:text-blue-600"
                  )} />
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
            onClick={() => { localStorage.removeItem('admin'); window.location.replace('/portal/staff'); }}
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