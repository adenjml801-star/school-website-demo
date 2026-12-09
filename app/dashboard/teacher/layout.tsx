'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { TeacherSidebar } from '@/components/dashboard/teacher-sidebar';
import { Loader2 } from 'lucide-react';

export default function TeacherDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [authorized, setAuthorized] = useState<boolean>(false);

  useEffect(() => {
    // Memverifikasi keberadaan kredensial sesi guru pada penyimpanan lokal
    const storedTeacher = localStorage.getItem('teacher');
    
    if (!storedTeacher) {
      // Mengalihkan paksa pengguna ilegal menuju halaman gerbang masuk utama
      router.push('/portal/teacher');
    } else {
      // Mengizinkan perwujudan komponen dashboard jika otentikasi valid
      setAuthorized(true);
    }
  }, [router]);

  // Menampilkan layar pemuatan steril selama proses verifikasi hak akses berlangsung
  if (!authorized) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50/60 antialiased">
        <Loader2 className="w-6 h-6 text-slate-700 animate-spin" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 antialiased text-slate-800 select-none">
      
      {/* INJEKSI FONT POPPINS UNTUK KESELARASAN SELURUH DASHBOARD GURU */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />

      {/* Komponen Navigasi Bilah Sisi Utama Tenaga Pendidik */}
      <TeacherSidebar />
      
      {/* Main Area Konten Kanan:
        - lg:ml-64: Memberikan margin kiri konstan pada resolusi desktop agar tidak tertutup bilah navigasi.
        - pt-16 lg:pt-0: Memberikan jarak aman pada bagian atas saat diakses melalui perangkat seluler.
      */}
      <main className="lg:ml-64 pt-16 lg:pt-0 min-h-screen transition-all duration-300 ease-in-out">
        <div className="p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}