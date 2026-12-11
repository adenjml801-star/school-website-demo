import type { Metadata } from 'next';
import { Poppins } from 'next/font/google';
import './globals.css';
import { WhiteLabelGlobalSync } from '@/components/white-label-sync';

const poppins = Poppins({
  subsets: ['latin'],
  weight: ['300', '400', '500', '600', '700'],
  variable: '--font-poppins',
});

// 🌐 SETTINGAN METADATA RESMI UNTUK TAB BROWSER SMA Cendekia Nusantara
export const metadata: Metadata = {
  title: 'SMA Cendekia Nusantara - Portal Akademik Terpadu',
  description: 'Sistem Informasi Manajemen Sekolah Terintegrasi Angkatan 2026/2027',
  manifest: '/manifest.json', // <-- TAMBAHKAN INI UNTUK PWA & APK
  icons: {
    icon: '/logo/logo.png',
    shortcut: '/logo/logo.png',
    apple: '/logo/logo.png',
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="id" className={`scroll-smooth ${poppins.variable}`}>
      <body 
        className="min-h-screen bg-slate-50 text-slate-800 antialiased"
        style={{ fontFamily: 'var(--font-poppins), Arial, Helvetica, sans-serif' }}
      >
        {/* 
          Tempat merender seluruh halaman utama, portal siswa, 
          guru, dan staff TU SMA Cendekia Nusantara secara realtime bray.
        */}
        <WhiteLabelGlobalSync />
        {children}
      </body>
    </html>
  );
}