import type { Metadata } from 'next';

// ==========================================
// METADATA RESMI SMA CENDEKIA NUSANTARA (AMAN)
// ==========================================
export const metadata: Metadata = {
  title: 'SMA Cendekia Nusantara - Portal Academic & Kartu Pelajar Digital',
  description: 'Selamat datang di Portal Resmi SMA Cendekia Nusantara. Akses ruang belajar siswa, transkrip nilai, agenda pelajaran, dan cetak Kartu Pelajar Digital secara mandiri.',
  keywords: ['SMA Cendekia Nusantara', 'SMA Cendekia Nusantara', 'Portal Siswa SMA Cendekia Nusantara', 'Kartu Pelajar Digital', 'Cendekia Nusantara'],
  authors: [{ name: 'Drs. H. Ahmad Fauzan, M.Pd.' }],
  icons: {
    icon: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png', 
  },
  openGraph: {
    title: 'SMA Cendekia Nusantara - Portal Academic Resmi',
    description: 'Sistem Informasi Manajemen Sekolah dan Presensi QR Code SMA Cendekia Nusantara.',
    url: 'https://smacendekianusantara.sch.id',
    siteName: 'SMA Cendekia Nusantara',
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