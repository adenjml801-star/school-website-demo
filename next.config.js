/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  images: {
    // 🎯 JURUS PAMUNGKAS: Loloskan semua jenis gambar dari luar (Supabase, Blob, dll) tanpa ribet!
    unoptimized: true,
  },
};

export default nextConfig; 
// Catatan: Kalau Vercel lu tadi pakainya module.exports, ganti baris atas jadi: module.exports = nextConfig;