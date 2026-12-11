'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import logoCendekia from '@/public/logo/logo.png';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Users, 
  CalendarDays, 
  FileSpreadsheet, 
  Wallet, 
  Settings, 
  ChevronDown, 
  ChevronRight, 
  Menu, 
  X, 
  LogOut,
  Target,
  FileText
} from 'lucide-react';

interface MenuItem {
  title: string;
  href: string;
  badge?: string;
}

interface MenuGroup {
  id: string;
  title: string;
  icon: React.ElementType;
  items: MenuItem[];
}

function CendekiaLogo() {
  return (
    <Image 
      src={logoCendekia} 
      alt="Logo SMA Cendekia Nusantara" 
      width={32}
      height={32}
      className="w-8 h-8 object-contain shrink-0"
      priority
    />
  );
}

export default function StaffLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const menuGroups: MenuGroup[] = [
    {
      id: 'kesiswaan',
      title: 'Kesiswaan & SPMB',
      icon: GraduationCap,
      items: [
        { title: 'Data Induk Siswa', href: '/dashboard/staff/student' },
        { title: 'Pangkalan Data SPMB', href: '/dashboard/staff/pendaftar' },
        { title: 'Manajemen Kelulusan', href: '/dashboard/staff/kelulusan' },
        { title: 'Cetak Kartu Pelajar', href: '/dashboard/staff/kartu-anak' },
      ],
    },
    {
      id: 'persuratan',
      title: 'Layanan Persuratan',
      icon: FileText,
      items: [
        { title: 'Pembuatan Surat Resmi', href: '/dashboard/staff/persuratan/surat' },
        { title: 'Pusat Arsip Surat', href: '/dashboard/staff/persuratan/arsip', badge: 'Arsip' },
      ],
    },
    {
      id: 'administrasi_semester',
      title: 'Administrasi & Proker',
      icon: Target,
      items: [
        { title: 'Visi, Misi & Proker', href: '/dashboard/staff/proker', badge: 'Baru' },
        { title: 'Cetak Berkas Semester & SK', href: '/dashboard/staff/berkas-semester', badge: 'PDF' },
      ],
    },
    {
      id: 'kepegawaian',
      title: 'Kepegawaian & SDM',
      icon: Users,
      items: [
        { title: 'Data Induk Guru', href: '/dashboard/staff/teacher' },
        { title: 'Cetak Kartu Guru', href: '/dashboard/staff/kartu-guru' },
      ],
    },
    {
      id: 'akademik',
      title: 'KBM & Kehadiran',
      icon: CalendarDays,
      items: [
        { title: 'Plotting Jadwal Kelas', href: '/dashboard/staff/jadwal' },
        { title: 'Rekap Kehadiran Murid', href: '/dashboard/staff/presensi' },
        { title: 'Cetak QR Code Kelas', href: '/dashboard/staff/presensi/qr-kelas', badge: 'QR' },
        { title: 'Rekap Kehadiran Guru', href: '/dashboard/staff/presensi-guru' },
        { title: 'Cetak Absen Manual', href: '/dashboard/staff/absen-manual' },
        { title: 'Kamera QR Scanner', href: '/dashboard/staff/scanner' },
      ],
    },
    {
      id: 'ujian_rapor',
      title: 'Ujian & Penilaian',
      icon: FileSpreadsheet,
      items: [
        { title: 'Operasional Ujian', href: '/dashboard/staff/ujian' },
        { title: 'Kelola Soal Ujian', href: '/dashboard/staff/kelola-soal' },
        { title: 'Kontrol Kunci Rapor', href: '/dashboard/staff/kunci-rapor' },
      ],
    },
    {
      id: 'keuangan',
      title: 'Keuangan & Gaji',
      icon: Wallet,
      items: [
        { title: 'Administrasi Keuangan', href: '/dashboard/staff/keuangan' },
        { title: 'Cetak Kartu SPP', href: '/dashboard/staff/keuangan/kartu-spp', badge: 'Cetak' },
        { title: 'Sistem Laporan Gaji', href: '/dashboard/staff/laporan' },
      ],
    },
    {
      id: 'sistem',
      title: 'Pengaturan & Akun',
      icon: Settings,
      items: [
        { title: 'Pengaturan Identitas Kop', href: '/dashboard/staff/pengaturan/identitas', badge: 'Kop' },
        { title: 'Pengaturan Sistem', href: '/dashboard/staff/pengaturan' },
        { title: 'Papan Pengumuman', href: '/dashboard/staff/pengumuman' },
        { title: 'Profil Saya', href: '/dashboard/staff/profil' },
      ],
    },
  ];

  const [openGroups, setOpenGroups] = useState<Record<string, boolean>>(() => {
    const initialState: Record<string, boolean> = {};
    menuGroups.forEach((group) => {
      const hasActiveChild = group.items.some((item) => pathname === item.href);
      if (hasActiveChild) {
        initialState[group.id] = true;
      }
    });
    return initialState;
  });

  const toggleGroup = (groupId: string) => {
    setOpenGroups((prev) => ({
      ...prev,
      [groupId]: !prev[groupId],
    }));
  };

  const handleMenuClick = () => {
    setIsSidebarOpen(false);
  };

  return (
    <div className="min-h-screen bg-slate-50/70 flex flex-col antialiased select-none font-normal text-left">
      
      {/* TOPBAR APPS PERMANEN */}
      <header className="bg-slate-950 text-white px-4 py-2.5 flex items-center justify-between border-b border-slate-900 sticky top-0 z-40 shadow-sm">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-1.5 text-slate-300 hover:text-white rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800/80 cursor-pointer transition-all outline-none"
            title="Buka Navigasi Menu"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-2.5">
            <CendekiaLogo />
            <div>
              <p className="text-xs font-semibold text-white tracking-wide leading-none m-0 uppercase">SMA CENDEKIA NUSANTARA</p>
              <p className="text-[10px] text-slate-400 leading-none m-0 mt-1">Portal Staff Administrasi Integrated</p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 bg-slate-900/90 px-3 py-1.5 rounded-xl border border-slate-800 text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            <span className="text-slate-300 text-[11px]">Sistem Online</span>
          </div>
        </div>
      </header>

      {/* BACKDROP GELAP */}
      {isSidebarOpen && (
        <div 
          onClick={() => setIsSidebarOpen(false)} 
          className="fixed inset-0 bg-slate-950/60 backdrop-blur-xs z-40 transition-opacity"
        />
      )}

      {/* SIDEBAR DRAWER OVERLAY */}
      <aside className={`
        fixed top-[49px] bottom-0 left-0 z-50
        w-72 bg-slate-950 text-slate-300 flex flex-col justify-between
        transform transition-transform duration-200 ease-in-out
        ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}
        border-r border-slate-900 shadow-2xl shrink-0
      `}>
        
        <div className="flex-1 overflow-y-auto custom-scrollbar p-3 space-y-1">
          
          {/* DASHBOARD CONTROL */}
          <Link
            href="/dashboard/staff"
            onClick={handleMenuClick}
            className={`
              flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs transition-colors font-normal mb-2
              ${pathname === '/dashboard/staff' 
                ? 'bg-slate-800 text-white font-medium border border-slate-700/50' 
                : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}
            `}
          >
            <LayoutDashboard size={16} className="text-amber-500 shrink-0" />
            <span>Dashboard Analytics & Statistik</span>
          </Link>

          <div className="pt-1 pb-1">
            <p className="px-3 text-[9px] font-semibold text-slate-500 uppercase tracking-wider">Modul Administrasi</p>
          </div>

          {/* ACCORDION GROUPS MENU */}
          {menuGroups.map((group) => {
            const IconComponent = group.icon;
            const isOpen = openGroups[group.id];
            const isGroupActive = group.items.some((item) => pathname === item.href);

            return (
              <div key={group.id} className="space-y-0.5">
                <button
                  type="button"
                  onClick={() => toggleGroup(group.id)}
                  className={`
                    w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs font-normal
                    transition-colors cursor-pointer border-none bg-transparent text-left outline-none
                    ${isGroupActive ? 'text-white font-medium' : 'text-slate-400 hover:bg-slate-900 hover:text-slate-200'}
                  `}
                >
                  <div className="flex items-center gap-2.5">
                    <IconComponent size={16} className={isGroupActive ? 'text-amber-400' : 'text-slate-400'} />
                    <span className="truncate">{group.title}</span>
                  </div>
                  {isOpen ? <ChevronDown size={14} className="text-slate-500" /> : <ChevronRight size={14} className="text-slate-500" />}
                </button>

                {isOpen && (
                  <div className="pl-8 pr-1 space-y-0.5 animate-in slide-in-from-top-1 duration-150">
                    {group.items.map((item) => {
                      const isChildActive = pathname === item.href;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={handleMenuClick}
                          className={`
                            flex items-center justify-between px-2.5 py-1.5 rounded-lg text-[11px] transition-all font-normal
                            ${isChildActive 
                              ? 'bg-amber-500/10 text-amber-400 font-medium border-l-2 border-amber-500 pl-2' 
                              : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900'}
                          `}
                        >
                          <span className="truncate">{item.title}</span>
                          {item.badge && (
                            <span className="bg-amber-500/20 text-amber-300 text-[8px] px-1.5 py-0.2 rounded font-mono uppercase">
                              {item.badge}
                            </span>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })}

        </div>

        {/* USER PROFILE FOOTER */}
        <div className="p-3 border-t border-slate-900/80 bg-slate-950">
          <div className="flex items-center justify-between bg-slate-900/80 p-2.5 rounded-xl border border-slate-800/60">
            <div className="flex items-center gap-2.5 overflow-hidden">
              <div className="w-7 h-7 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-xs font-bold text-slate-300 shrink-0">
                TU
              </div>
              <div className="truncate">
                <p className="text-[11px] font-medium text-white m-0 truncate leading-none">Hendra Saputra, S.Kom.</p>
                <p className="text-[9px] text-slate-400 m-0 leading-none mt-1">Staf Administrasi</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                localStorage.removeItem('staff');
                localStorage.removeItem('admin');
                localStorage.removeItem('user');
                window.location.replace('/');
              }}
              className="text-slate-400 hover:text-rose-400 p-1.5 transition-colors rounded-lg hover:bg-rose-950/30 border-none bg-transparent cursor-pointer"
              title="Keluar Sesi ke Beranda"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>

      </aside>

      {/* BODY MAIN CONTENT */}
      <main className="flex-1 overflow-x-hidden min-h-[calc(100vh-49px)]">
        {children}
      </main>

    </div>
  );
}