import type { Metadata } from 'next';

// ==========================================
// METADATA RESMI SMA HANURA BOGOR (AMAN)
// ==========================================
export const metadata: Metadata = {
  title: 'SMA Hanura Bogor - Portal Academic & Kartu Pelajar Digital',
  description: 'Selamat datang di Portal Resmi SMA Hanura Bogor. Akses ruang belajar siswa, transkrip nilai, agenda pelajaran, dan cetak Kartu Pelajar Digital secara mandiri.',
  keywords: ['SMA Hanura', 'SMA Hanura Bogor', 'Portal Siswa SMA Hanura', 'Kartu Pelajar Digital', 'Hanura Bogor'],
  authors: [{ name: 'M. Aden Jamalulael, S.Pd' }],
  icons: {
    icon: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png', 
  },
  openGraph: {
    title: 'SMA Hanura Bogor - Portal Academic Resmi',
    description: 'Sistem Informasi Manajemen Sekolah dan Presensi QR Code SMA Hanura Bogor.',
    url: 'https://smahanura.com',
    siteName: 'SMA Hanura',
    images: [
      {
        url: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png',
        width: 800,
        height: 600,
      },
    ],
    locale: 'id_ID',
    type: 'website',
  },
};

export default function DashboardGlobalLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // FIX: Mengeliminasi 'import ./globals.css' karena sudah di-handle oleh root layout utama.
  return <>{children}</>;
}