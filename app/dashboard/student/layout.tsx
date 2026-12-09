'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import StudentSidebar from '@/components/dashboard/student-sidebar';
import { 
  Menu, X, LayoutDashboard, User, QrCode, 
  ClipboardCheck, BookOpen, Calendar, Award, Bell, Key, LogOut 
} from 'lucide-react';

export default function StudentDashboardLayout({ children }: { children: React.ReactNode }) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [student, setStudent] = useState<any>(null);
  const pathname = usePathname();

  useEffect(() => {
    // Memuat data sesi aktif siswa dari penyimpanan lokal
    const data = localStorage.getItem('student');
    if (data) setStudent(JSON.parse(data));
  }, []);

  const isAlumni = student?.class === 'ALUMNI';

  // Opsi menu dinamis berdasarkan status aktif atau alumni
  const menuItems = isAlumni
    ? [
        { href: '/dashboard/student', label: 'Dashboard Alumni', icon: LayoutDashboard },
        { href: '/dashboard/student/profil', label: 'Profil Saya', icon: User },
        { href: '/dashboard/student/keamanan', label: 'Keamanan Akun', icon: Key },
      ]
    : [
        { href: '/dashboard/student', label: 'Dashboard', icon: LayoutDashboard },
        { href: '/dashboard/student/profil', label: 'Profil', icon: User },
        { href: '/dashboard/student/qr', label: 'QR Siswa', icon: QrCode },
        { href: '/dashboard/student/absensi', label: 'Absensi', icon: ClipboardCheck },
        { href: '/dashboard/student/tugas', label: 'Tugas', icon: BookOpen },
        { href: '/dashboard/student/jadwal', label: 'Jadwal Pelajaran', icon: Calendar },
        { href: '/dashboard/student/nilai', label: 'Nilai Akademik', icon: Award },
        { href: '/dashboard/student/rapor', label: 'Rapor', icon: Bell }, 
        { href: '/dashboard/student/keamanan', label: 'Keamanan Akun', icon: Key },
      ];

  const handleMobileLogout = (e: React.MouseEvent) => {
    e.preventDefault();
    if (!confirm("Apakah Anda yakin ingin keluar dari Portal Siswa?")) return;
    setIsMobileMenuOpen(false);
    localStorage.removeItem('student');
    window.location.replace('/portal/student');
  };

  return (
    <div className="bg-slate-50/60 min-h-screen flex flex-col md:flex-row antialiased text-slate-800">
      
      {/* INJEKSI FONT POPPINS PREMIUM DESIGN SYSTEM */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />

      {/* COMPONENT SIDEBAR UTAMA DESKTOP */}
      <StudentSidebar />

      {/* HEADER NAVIGASI KHUSUS MOBILE (OTOMATIS TERSEMBUNYI DI LAPTOP) */}
      <div className="md:hidden bg-white border-b border-slate-200/60 px-4 py-3 flex items-center justify-between sticky top-0 z-40 shadow-3xs text-left">
        <div className="flex items-center gap-2">
          <div className="w-7 h-7 bg-slate-950 rounded-lg flex items-center justify-center text-white font-medium text-xs">
            H
          </div>
          <span className="font-medium text-slate-900 text-xs tracking-wide">SMA Cendekia Nusantara</span>
        </div>
        <button 
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} 
          className="p-1.5 text-slate-500 hover:bg-slate-50 rounded-lg border-none bg-transparent cursor-pointer transition-colors"
        >
          {isMobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
        </button>
      </div>

      {/* DRAWER MENU INTERAKTIF MOBILE LAYOUT */}
      {isMobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 flex text-left">
          {/* Lapisan Blur Latar Belakang */}
          <div 
            className="fixed inset-0 bg-slate-950/20 backdrop-blur-xs transition-opacity" 
            onClick={() => setIsMobileMenuOpen(false)} 
          />
          
          {/* Kotak Kontainer Menu Konten */}
          <div className="relative w-64 max-w-xs bg-white h-full p-5 flex flex-col justify-between shadow-md border-r border-slate-200/40 animate-in slide-in-from-left duration-200">
            <div>
              {/* Bagian Identitas Atas */}
              <div className="flex items-center justify-between mb-5 pb-4 border-b border-slate-100">
                <div className="space-y-0.5">
                  <h2 className="text-sm font-semibold text-slate-900 tracking-tight m-0">SMA Cendekia Nusantara</h2>
                  <p className="text-[10px] text-slate-400 font-normal m-0">
                    {isAlumni ? 'Portal Alumni' : 'Portal Siswa'}
                  </p>
                </div>
                <button 
                  onClick={() => setIsMobileMenuOpen(false)} 
                  className="text-slate-400 hover:text-slate-600 border-none bg-transparent cursor-pointer transition-colors"
                >
                  <X size={16} />
                </button>
              </div>

              {/* Daftar Link Pilihan Navigasi */}
              <nav className="space-y-1">
                {menuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = pathname === item.href;
                  return (
                    <Link 
                      key={item.href} 
                      href={item.href} 
                      onClick={() => setIsMobileMenuOpen(false)} 
                      className={`flex items-center gap-3 px-3 py-2 rounded-xl text-xs font-medium transition-colors ${
                        isActive 
                          ? 'bg-slate-950 text-white shadow-3xs' 
                          : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900'
                      }`}
                    >
                      <Icon size={14} className={isActive ? 'text-white' : 'text-slate-400'} /> 
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </div>

            {/* Bagian Bawah: Tombol Keluar Sesi */}
            <div className="border-t border-slate-100 pt-4">
              <button 
                type="button" 
                onClick={handleMobileLogout} 
                className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium text-rose-600 hover:bg-rose-50/50 border-none bg-transparent cursor-pointer transition-colors"
              >
                <LogOut size={14} className="text-rose-500" /> 
                <span>Keluar Aplikasi</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* KONTEN UTAMA HALAMAN INTERNAL PORTAL */}
      <main className="flex-1 md:ml-64 p-4 md:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}