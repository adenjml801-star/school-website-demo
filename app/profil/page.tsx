'use client';

import Image from 'next/image';
import { PublicNavbar } from '@/components/public-navbar';
import { PublicFooter } from '@/components/public-footer';
import { Card, CardContent } from '@/components/ui/card';
import { 
  Target, Eye, BookOpen, Users, GraduationCap, 
  Building2, Monitor, Heart, Star, Award, ShieldCheck, FileText, MapPin 
} from 'lucide-react';

// DATA VISI RESMI REVISI PAK KEPSEK
const visiSekolah = [
  'Terwujudnya pengembangan kurikulum yang adaptif dan proaktif.',
  'Terwujudnya proses pembelajaran yang efektif dan efisien.',
  'Unggul dalam prestasi akademis dan non-akademis.',
  'Terwujudnya suasana sekolah yang agamis.',
  'Terwujudnya pengembangan bakat dan minat siswa.'
];

// DATA MISI RESMI REVISI PAK KEPSEK
const misiSekolah = [
  'Melaksanakan perangkat kurikulum yang berstandar untuk semua mata pelajaran.',
  'Melaksanakan pembelajaran secara efektif dan inovatif.',
  'Melaksanakan pengembangan kompetensi kelulusan.',
  'Melaksanakan pengembangan kualifikasi tenaga pendidik dan tenaga kependidikan.',
  'Melaksanakan program pengembangan diri.',
  'Melaksanakan pengembangan kegiatan bidang keagamaan.',
  'Melaksanakan pengembangan fasilitas sarana prasarana pendidikan.',
  'Melaksanakan pengembangan pengelolaan manajemen sekolah.'
];

const dataIdentitas = [
  { label: 'Nama Sekolah', value: 'SMA Hanura' },
  { label: 'NPSN', value: '20232337' },
  { label: 'Status Sekolah', value: 'Swasta' },
  { label: 'Lembaga Naungan', value: 'Yayasan Pendidikan Islam Darussalam' },
  { label: 'Tahun Berdiri', value: '2000 (SK Pendirian)' },
  { label: 'Izin Operasional', value: '2002 (SK Operasional)' },
  { label: 'Status Terakreditasi', value: 'Terakreditasi B' },
  { label: 'Luas Lahan Kampus', value: '± 17.360 m²' },
  { label: 'Alamat Lengkap', value: 'Jl. Babakan Kemang, Desa Cihideung Udik, Kecamatan Ciampea, Kabupaten Bogor, Jawa Barat' },
];

const facilities = [
  { icon: Building2, name: 'Ruang Kelas Nyaman', description: 'Ruangan kondusif dengan tata sirkulasi udara baik harian.' },
  { icon: BookOpen, name: 'Perpustakaan Sekolah', description: 'Koleksi buku paket mata pelajaran dan referensi studi lengkap.' },
  { icon: Monitor, name: 'Laboratorium Komputer', description: 'Ruang khusus dengan unit komputer standar operasional praktikum IT.' },
  { icon: Heart, name: 'Laboratorium IPA', description: 'Ruang penunjang praktikum sains dan eksperimen biologi/kimia dasar.' },
  { icon: Award, name: 'Lapangan Olahraga', description: 'Sarana aktivitas jasmani, upacara bendera, dan ekstrakurikuler siswa.' },
  { icon: Star, name: 'Mushola Sekolah', description: 'Sarana ibadah harian yang memadai untuk pembiasaan shalat berjamaah.' },
];

const coreValues = [
  { icon: GraduationCap, title: 'Akademik Teruji', description: 'Penyelenggaraan studi inovatif demi mempersiapkan kelulusan ke jenjang perguruan tinggi.' },
  { icon: Heart, title: 'Pembentukan Karakter', description: 'Menyeimbangkan kecerdasan intelektual dengan fondasi nilai moral keagamaan.' },
  { icon: Users, title: 'Lingkungan Disiplin', description: 'Membentuk suasana belajar yang tertib, aman, kondusif, dan produktif bagi siswa.' },
];

export default function ProfilPage() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased font-sans select-none selection:bg-blue-600 selection:text-white">
      <PublicNavbar />
      
      <main className="flex-1 pt-16 lg:pt-20">
        
        {/* ================= 1. INSTALMENT HERO PROFIL (SANGAT SERIUS) ================= */}
        <section className="relative py-20 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white overflow-hidden border-b border-blue-950">
          <div className="absolute inset-0 opacity-[0.12] pointer-events-none">
            <Image
              src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gedung%20sekolah.png-dYtt6Sr0v9UGWbhjza1vLoFliOdal9.jpeg"
              alt="Gedung SMA Hanura Backdrop"
              fill
              className="object-cover object-center"
              priority
            />
          </div>
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-4xl mx-auto text-center space-y-6">
              
              {/* Logo Resmi Sekolah */}
              <div className="flex justify-center mb-4">
                <div className="relative w-24 h-24 bg-white/5 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 shadow-xl">
                  <Image
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png"
                    alt="Logo Resmi SMA Hanura"
                    width={80}
                    height={80}
                    className="object-contain"
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-md font-bold uppercase tracking-widest inline-block">
                  Informasi Lembaga
                </span>
                <h1 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">
                  Profil Resmi SMA Hanura
                </h1>
              </div>

              {/* MOTTO UTAMA REVISI SAKTI */}
              <div className="max-w-2xl mx-auto bg-amber-500 text-slate-950 py-3 px-5 rounded-xl font-bold text-xs sm:text-sm tracking-wide shadow-md uppercase border border-amber-400">
                Motto: "Cerdas Itu Penting, Tapi Kepribadian Jauh Lebih Penting"
              </div>

              <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed max-w-3xl mx-auto font-medium text-pretty">
                SMA Hanura hadir sebagai satuan lembaga pendidikan swasta menengah atas yang berfokus penuh pada pembentukan generasi peserta didik yang berakhlak mulia, berprestasi unggul, disiplin tinggi, serta cakap beradaptasi dengan laju perkembangan teknologi siber.
              </p>
            </div>
          </div>
        </section>

        {/* ================= 2. TABEL DATA IDENTITAS RESMI SEKOLAH ================= */}
        <section className="py-16 bg-white border-b border-slate-200/60">
          <div className="container mx-auto px-4 max-w-4xl space-y-8">
            <div className="space-y-1.5 text-center md:text-left">
              <h2 className="text-xl font-extrabold text-slate-950 tracking-tight flex items-center justify-center md:justify-start gap-2">
                <FileText size={20} className="text-blue-800" /> Lembar Identitas Satuan Pendidikan
              </h2>
              <p className="text-xs text-slate-400 font-medium">Data pokok registrasi kelembagaan sekolah yang tercatat pada kementerian terkait.</p>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden shadow-3xs">
              <div className="divide-y divide-slate-200 text-xs sm:text-sm font-medium">
                {dataIdentitas.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 sm:grid-cols-12 p-4 items-start gap-2 sm:gap-4 bg-white even:bg-slate-50/50">
                    <div className="sm:col-span-4 text-slate-400 font-bold uppercase tracking-wider text-[10px] pt-0.5">
                      {item.label}
                    </div>
                    <div className="sm:col-span-8 text-slate-900 font-semibold leading-relaxed">
                      {item.value}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. SEJARAH SINGKAT & DISCLAIMER AFFILIASI POLITIK ================= */}
        <section className="py-16 bg-white border-b border-slate-200/60">
          <div className="container mx-auto px-4 max-w-4xl space-y-10">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
              
              {/* Narasi Sejarah */}
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-xl font-extrabold text-slate-950 tracking-tight">Sejarah Singkat Sekolah</h2>
                <div className="text-xs md:text-sm text-slate-600 leading-relaxed text-justify space-y-4 font-medium">
                  <p>
                    SMA Hanura merupakan sekolah menengah atas swasta yang berlokasi resmi di kawasan Desa Cihideung Udik, Kecamatan Ciampea, Kabupaten Bogor, Provinsi Jawa Barat. Lembaga operasional pendidikan ini berada seutuhnya di bawah naungan resmi badan hukum Yayasan Pendidikan Islam Darussalam.
                  </p>
                  <p>
                    Sekolah ini didirikan secara sah didasarkan pada ketetapan dokumen yuridis negara yakni <strong>SK Pendirian Nomor: 732/102.5.9/PR/2000 tertanggal 8 Agustus 2000</strong>. Selanjutnya, jalannya operasional teknis layanan pembelajaran harian resmi dikukuhkan melalui terbitnya <strong>SK Operasional Nomor: 420/249/Kpts/Huk/2002 tertanggal 8 Agustus 2002</strong>.
                  </p>
                  <p>
                    Sejak masa awal berdirinya, SMA Hanura memegang teguh komitmen luhur untuk menyelenggarakan program pengajaran formal yang menyeimbangkan antara pembentukan integritas karakter, penanaman nilai-nilai keagamaan madani, pencapaian prestasi akademik, serta pembekalan kecakapan praktis siswa guna menyongsong tantangan perkembangan zaman. Hingga periode saat ini, SMA Hanura konsisten berkembang melayani kebutuhan edukasi masyarakat wilayah Ciampea dan sekitarnya.
                  </p>
                </div>
              </div>
              
              {/* Media Gambar Sejarah Tradisional */}
              <div className="lg:col-span-5 space-y-4">
                <div className="relative aspect-video rounded-xl overflow-hidden border border-slate-200 bg-slate-100 shadow-3xs">
                  <Image
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/upacara-BNwS7A8ao768xQGMsq3SN7yOw5BNBR.jpeg"
                    alt="Kegiatan Upacara Penegakan Karakter Karakter Disiplin SMA Hanura"
                    fill
                    className="object-cover"
                  />
                </div>
                <span className="text-[10px] text-slate-400 font-medium block text-center italic">Dokumentasi Arsip: Kegiatan Upacara Rutin Lapangan Utama</span>
              </div>
            </div>

            {/* KOTAK DISCLAIMER HUKUM WAJIB TAMPIL (AMPLIFIED SERIOUSNESS) */}
            <div className="p-5 bg-amber-50/60 border border-amber-200 rounded-xl space-y-2 text-[11px] text-slate-600 font-medium shadow-3xs max-w-3xl mx-auto">
              <div className="flex items-center gap-1.5 text-amber-900 font-bold uppercase tracking-wider text-[10px]">
                <ShieldCheck className="w-4 h-4 text-amber-700" />
                <span>Pernyataan Resmi Independensi Identitas Lembaga</span>
              </div>
              <p className="leading-relaxed text-justify">
                Manajemen SMA Hanura menegaskan secara terbuka bahwa lembaga satuan pendidikan ini <strong>TIDAK MEMILIKI hubungan, keterikatan struktural, afiliasi organisatoris, maupun kepentingan politik praktis apa pun dengan Partai Hati Nurani Rakyat (Partai HANURA)</strong>. Penggunaan nama "Hanura" murni merupakan identitas legal independen satuan lembaga pendidikan yang bernaung di bawah Yayasan Pendidikan Islam Darussalam, dan nomenklatur tersebut telah digunakan secara resmi sejak dokumen pendirian sekolah diterbitkan pada tahun 2000 (jauh sebelum entitas politik tersebut dibentuk di tanah air).
              </p>
            </div>
          </div>
        </section>

        {/* ================= 4. AKADEMIK DUO COMPARTMENT: VISI & MISI RESMI ================= */}
        <section className="py-20 bg-slate-100 border-b border-slate-200/60">
          <div className="container mx-auto px-4 max-w-5xl space-y-12">
            
            <div className="text-center space-y-1.5 max-w-md mx-auto">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-widest block">Prinsip Haluan Kelembagaan</span>
              <h2 className="text-xl md:text-2xl font-bold text-slate-950 tracking-tight">Visi Dan Misi SMA Hanura</h2>
              <div className="h-0.5 w-10 bg-blue-700 mx-auto mt-2" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
              
              {/* Kompartemen Visi */}
              <Card className="md:col-span-5 bg-white border border-slate-200 rounded-2xl shadow-xs">
                <CardContent className="p-6 space-y-4">
                  <div className="w-9 h-9 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
                    <Target size={18} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wider border-b pb-2">Visi Utama</h3>
                  <ul className="space-y-3 text-xs text-slate-600 font-medium leading-relaxed list-none">
                    {visiSekolah.map((item, idx) => (
                      <li key={idx} className="flex gap-2 items-start">
                        <span className="w-1.5 h-1.5 rounded-full bg-blue-600 shrink-0 mt-1.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

              {/* Kompartemen Misi */}
              <Card className="md:col-span-7 bg-white border border-slate-200 rounded-2xl shadow-xs">
                <CardContent className="p-6 space-y-4">
                  <div className="w-9 h-9 bg-blue-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0">
                    <Eye size={18} />
                  </div>
                  <h3 className="text-sm font-bold text-slate-950 uppercase tracking-wider border-b pb-2">Misi Operasional</h3>
                  <ul className="space-y-3.5 text-xs text-slate-600 font-medium leading-relaxed list-none">
                    {misiSekolah.map((item, idx) => (
                      <li key={idx} className="flex gap-3 items-start">
                        <span className="flex items-center justify-center w-5 h-5 rounded bg-blue-50 text-blue-700 text-[10px] font-bold shrink-0">
                          {idx + 1}
                        </span>
                        <span className="pt-0.5">{item}</span>
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>

            </div>
          </div>
        </section>

        {/* ================= 5. KEUNGGULAN STRUKTUR PENDIDIKAN ================= */}
        <section className="py-16 bg-white border-b border-slate-200/60">
          <div className="container mx-auto px-4 max-w-5xl space-y-10">
            <h2 className="text-xl font-bold text-slate-950 text-center uppercase tracking-tight">Kelebihan Pengajaran Kami</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {coreValues.map((item, index) => (
                <div key={index} className="border border-slate-200 rounded-2xl p-6 bg-slate-50/50 space-y-3.5 shadow-3xs">
                  <div className="w-9 h-9 bg-blue-900 text-white rounded-lg flex items-center justify-center shadow-sm">
                    <item.icon size={16} />
                  </div>
                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm tracking-tight uppercase">{item.title}</h3>
                  <p className="text-xs text-slate-500 leading-relaxed font-medium text-justify">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 6. INVENTARIS FASILITAS SEKOLAH ================= */}
        <section className="py-16 bg-white border-b border-slate-200/60">
          <div className="container mx-auto px-4 max-w-5xl space-y-12">
            <div className="text-center space-y-1 max-w-xl mx-auto">
              <h2 className="text-xl font-bold text-slate-950 tracking-tight">Sarana Prasarana Pokok</h2>
              <p className="text-xs font-medium text-slate-400 leading-relaxed">SMA Hanura menyediakan berbagai fasilitas pokok penunjang operasional pembelajaran harian murid.</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-3 gap-5">
              {facilities.map((item, index) => (
                <div key={index} className="border border-slate-100 rounded-xl p-5 bg-slate-50 shadow-3xs space-y-3">
                  <div className="w-8 h-8 bg-blue-50 text-blue-700 rounded-lg flex items-center justify-center">
                    <item.icon size={16} />
                  </div>
                  <h3 className="font-bold text-slate-900 text-xs sm:text-sm tracking-tight">{item.name}</h3>
                  <p className="text-[11px] text-slate-400 font-medium leading-relaxed text-justify">{item.description}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 7. MATRIKS GALERI FOTO LINGKUNGAN CAMPUS ================= */}
        <section className="py-16 bg-white">
          <div className="container mx-auto px-4 max-w-5xl space-y-10">
            <h2 className="text-xl font-bold text-slate-950 text-center uppercase tracking-tight">Galeri Dokumentasi</h2>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              
              {/* Gambar 1 */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-3xs group">
                <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                  <Image
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gedung%20sekolah.png-dYtt6Sr0v9UGWbhjza1vLoFliOdal9.jpeg"
                    alt="Gedung Utama SMA Hanura"
                    fill
                    className="object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <div className="p-3 bg-white border-t border-slate-50">
                  <p className="text-[11px] font-bold text-slate-800 leading-none">Gedung Utama Pembelajaran</p>
                </div>
              </div>

              {/* Gambar 2 */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-3xs group">
                <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                  <Image
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/upacara-BNwS7A8ao768xQGMsq3SN7yOw5BNBR.jpeg"
                    alt="Kegiatan Upacara Bendera SMA Hanura"
                    fill
                    className="object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <div className="p-3 bg-white border-t border-slate-50">
                  <p className="text-[11px] font-bold text-slate-800 leading-none">Pelaksanaan Upacara Bendera</p>
                </div>
              </div>

              {/* Gambar 3 */}
              <div className="border border-slate-200 rounded-xl overflow-hidden bg-white shadow-3xs group">
                <div className="relative aspect-video w-full bg-slate-100 overflow-hidden">
                  <Image
                    src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lab%20sekolah-Qy6e17pPzQQGKMjb8fnYaCBQVjMrEe.jpeg"
                    alt="Laboratorium Komputer SMA Hanura"
                    fill
                    className="object-cover group-hover:scale-103 transition-transform duration-300"
                  />
                </div>
                <div className="p-3 bg-white border-t border-slate-50">
                  <p className="text-[11px] font-bold text-slate-800 leading-none">Laboratorium Komputer Siswa</p>
                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
}