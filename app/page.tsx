'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { PublicNavbar } from '@/components/public-navbar';
import { PublicFooter } from '@/components/public-footer';
import { Button } from '@/components/ui/button';
import {
  ArrowRight,
  Award,
  BookOpen,
  Building2,
  Calendar,
  Camera,
  CheckCircle2,
  Clock,
  Compass,
  Cpu,
  Flame,
  FlaskConical,
  Globe,
  GraduationCap,
  HeartHandshake,
  Laptop,
  MapPin,
  Megaphone,
  MessageCircle,
  Music,
  Quote,
  ShieldCheck,
  Sparkles,
  Trophy,
  Users,
} from 'lucide-react';

const DOKUMENTASI_DEFAULT = [
  {
    title: 'Gedung Kampus Utama',
    desc: 'Lingkungan belajar modern, asri, dan dilengkapi fasilitas kelas nyaman serta Wi-Fi kampus.',
    image: '/logo/logo.png',
  },
  {
    title: 'Laboratorium Sains & Komputer',
    desc: 'Fasilitas praktikum teknologi informasi dan riset ilmiah berstandar pendidikan modern.',
    image: '/images/lab-sekolah.jpg',
  },
  {
    title: 'Ekstrakurikuler Pramuka',
    desc: 'Pembentukan karakter disiplin, kemandirian, dan kepemimpinan melalui kegiatan kepanduan.',
    image: '/images/pramuka.jpg',
  },
  {
    title: 'Upacara Bendera & Kebangsaan',
    desc: 'Penanaman jiwa nasionalisme, ketertiban, dan kedisiplinan setiap hari Senin pagi.',
    image: '/images/upacara.jpg',
  },
  {
    title: 'Pembinaan Kerohanian & Masjid',
    desc: 'Sarana ibadah yang representatif untuk pembiasaan shalat berjamaah dan kajian rutin.',
    image: '/images/mushola.jpg',
  },
  {
    title: 'Program Jumat Berkah & Sosial',
    desc: 'Gerakan kepedulian sosial siswa dan OSIS dalam berbagi kepada masyarakat sekitar.',
    image: '/images/jumat-berkah.jpg',
  },
];

const PROGRAM_UNGGULAN = [
  {
    badge: 'PEMINATAN SAINS & TEKNOLOGI',
    title: 'Kelas Unggulan MIPA & Riset Digital',
    desc: 'Kurikulum terintegrasi penguatan sains, olimpiade akademik, pemrograman dasar, dan persiapan masuk PTN favorit.',
    icon: FlaskConical,
    accent: 'from-blue-600 to-indigo-700',
    highlights: ['Bimbingan Intensif UTBK-SNBT', 'Praktikum Lab Terjadwal', 'Klub Karya Ilmiah Remaja'],
  },
  {
    badge: 'PEMINATAN SOSIAL & HUMANIORA',
    title: 'Kelas IPS, Ekonomi & Kepemimpinan',
    desc: 'Mengasah kemampuan komunikasi publik, literasi bisnis digital, kewirausahaan siswa, dan wawasan global.',
    icon: Globe,
    accent: 'from-emerald-600 to-teal-700',
    highlights: ['Simulasi Kewirausahaan Siswa', 'Debat Bahasa Inggris & Indonesia', 'Studi Wawasan Kebangsaan'],
  },
  {
    badge: 'PROGRAM KARAKTER & LITERASI',
    title: 'Bina Akhlak, Tahfidz & Literasi Digital',
    desc: 'Pembiasaan ibadah harian, tadarus pagi sebelum KBM, serta penguasaan aplikasi perkantoran dan etika digital.',
    icon: Sparkles,
    accent: 'from-amber-500 to-orange-600',
    highlights: ['Tadarus & Shalat Berjamaah', 'Sertifikasi Literasi Digital', 'Pendampingan Wali Kelas'],
  },
];

const EKSKUL_LIST = [
  { name: 'Pramuka & Kepanduan', category: 'Wajib & Kepemimpinan', icon: Compass },
  { name: 'Paskibra Sekolah', category: 'Kedisiplinan & Nasionalisme', icon: ShieldCheck },
  { name: 'Karya Ilmiah & Coding', category: 'Sains & Teknologi', icon: Cpu },
  { name: 'ROHIS & Hadroh', category: 'Keagamaan & Karakter', icon: HeartHandshake },
  { name: 'Futsal, Basket & Voli', category: 'Olahraga & Prestasi', icon: Trophy },
  { name: 'PMR & Kesehatan Remaja', category: 'Kemanusiaan', icon: Flame },
  { name: 'English Conversation Club', category: 'Bahasa & Internasional', icon: BookOpen },
  { name: 'Seni Musik & Paduan Suara', category: 'Seni & Kreativitas', icon: Music },
];

export default function HomePage() {
  const [school, setSchool] = useState<any>(null);
  const [homeAnnouncements, setHomeAnnouncements] = useState<any[]>([]);
  const [homeAgendas, setHomeAgendas] = useState<any[]>([]);
  const [gallery, setGallery] = useState<any[]>([]);

  useEffect(() => {
    async function loadLandingData() {
      try {
        const [{ data: setRes }, { data: galRes }] = await Promise.all([
          supabase.from('school_settings').select('*').eq('id', 1).maybeSingle(),
          supabase.from('school_gallery').select('*').order('created_at', { ascending: false }),
        ]);

        if (setRes) setSchool(setRes);
        if (galRes && galRes.length > 0) {
          setGallery(
            galRes.map((item: any) => ({
              title: item.title || 'Dokumentasi Kegiatan',
              desc: item.desc_text || item.description || 'Dokumentasi kegiatan akademik dan kesiswaan sekolah.',
              image: item.image_url || '/logo/logo.png',
            }))
          );
        }
      } catch (err) {
        console.error('Gagal memuat data beranda:', err);
      }
    }
    loadLandingData();
  }, []);

  const namaSekolah = school?.nama_sekolah || 'SMA CENDEKIA NUSANTARA';
  const heroTitle = school?.hero_title || 'MEMBENTUK GENERASI CERDAS, UNGGUL & BERAKHLAK MULIA';
  const heroSubtitle =
    school?.hero_subtitle ||
    'Lingkungan pendidikan menengah atas modern yang memadukan keunggulan akademik, penguasaan teknologi digital, dan pembinaan karakter berintegritas tinggi.';
  const heroBg = school?.hero_bg_url || '/logo/logo.png';
  const namaKepsek = school?.nama_kepsek || 'Drs. H. Ahmad Fauzan, S.Pd., M.Pd.';
  const fotoKepsek = school?.foto_kepsek_url || '/images/kepsek.jpg';
  const sambutanKepsek =
    school?.sambutan_kepsek ||
    'Assalamu’alaikum Wr. Wb. Selamat datang di portal resmi SMA Cendekia Nusantara. Website dan sistem informasi akademik ini kami hadirkan sebagai wujud komitmen transparansi layanan pendidikan, kemudahan komunikasi antara sekolah dengan orang tua, serta modernisasi tata kelola pembelajaran di era digital.';
  const tickerText =
    school?.pengumuman_ticker ||
    `Selamat Datang di Portal Resmi ${namaSekolah} • Penerimaan Murid Baru (SPMB) Tahun Ajaran 2026/2027 Gelombang 1 Telah Dibuka Online • Segera Daftarkan Putra-Putri Anda!`;
  const npsn = school?.npsn || '20298765';
  const alamat = school?.alamat_sekolah || 'Jl. Cendekia Raya No. 88, Kec. Bogor Tengah, Kota Bogor, Jawa Barat';
  const telepon = school?.telepon || '(0251) 8345-990';
  const galleryItems = gallery.length > 0 ? gallery : DOKUMENTASI_DEFAULT;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-blue-900 selection:text-white font-sans">
      <PublicNavbar />

      {/* FLOATING WHATSAPP SPMB */}
      <a
        href={`https://wa.me/${telepon.replace(/[^0-9]/g, '') || '6281299008877'}?text=Halo%20Panitia%20SPMB%20${encodeURIComponent(namaSekolah)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-3.5 rounded-full shadow-xl shadow-emerald-950/25 transition-all duration-300 hover:scale-105 flex items-center gap-2.5 font-bold text-xs tracking-wide border border-emerald-500/40 no-underline"
      >
        <MessageCircle size={18} className="shrink-0" />
        <span>Tanya Info SPMB</span>
      </a>

      <main className="flex-1 pt-16 lg:pt-20">
        {/* ================= 1. TOP ANNOUNCEMENT BAR ================= */}
        <div className="bg-slate-950 text-white border-b border-slate-800">
          <div className="container mx-auto max-w-7xl px-4 py-2.5 flex items-center gap-3 overflow-hidden">
            <span className="inline-flex items-center gap-1.5 bg-amber-500 text-slate-950 px-2.5 py-1 rounded-md text-[10px] font-extrabold uppercase tracking-wider shrink-0">
              <Megaphone size={12} /> Info Terkini
            </span>
            <p className="text-xs text-slate-200 font-medium truncate m-0">{tickerText}</p>
            <Link
              href="/spmb"
              className="hidden sm:inline-flex items-center gap-1 text-[11px] font-bold text-amber-400 hover:text-amber-300 shrink-0 ml-auto no-underline"
            >
              Daftar Online <ArrowRight size={13} />
            </Link>
          </div>
        </div>

        {/* ================= 2. MODERN HERO SECTION ================= */}
        <section className="relative overflow-hidden bg-slate-950 text-white">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 transition-transform duration-700"
            style={{ backgroundImage: `url('${heroBg}')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-r from-slate-950/95 via-slate-950/80 to-blue-950/70" />

          <div className="container mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 relative z-10 py-20 lg:py-32">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-8 space-y-6 text-center lg:text-left">
                <div className="inline-flex flex-wrap items-center justify-center lg:justify-start gap-2 bg-white/10 backdrop-blur-md border border-white/15 px-3.5 py-1.5 rounded-full">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="text-[11px] font-bold tracking-wider uppercase text-blue-100">
                    Terakreditasi A (Unggul) • NPSN {npsn}
                  </span>
                </div>

                <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.12] uppercase">
                  {heroTitle}
                </h1>

                <p className="text-sm sm:text-base text-slate-200/90 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-normal">
                  {heroSubtitle}
                </p>

                <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3.5 pt-2">
                  <Link href="/spmb" className="w-full sm:w-auto no-underline">
                    <Button
                      size="lg"
                      className="w-full sm:w-auto gap-2 font-extrabold text-xs tracking-wider bg-amber-500 hover:bg-amber-400 text-slate-950 h-12 rounded-xl px-7 shadow-lg shadow-amber-500/20 uppercase cursor-pointer"
                    >
                      Pendaftaran Siswa Baru (SPMB) <ArrowRight className="w-4 h-4" />
                    </Button>
                  </Link>
                  <a href="#akses-sistem" className="w-full sm:w-auto no-underline">
                    <Button
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto gap-2 font-bold text-xs tracking-wider h-12 rounded-xl border-white/25 bg-white/10 hover:bg-white/20 text-white px-7 uppercase cursor-pointer"
                    >
                      Login SIAKAD & Portal
                    </Button>
                  </a>
                </div>

                <div className="pt-4 flex flex-wrap items-center justify-center lg:justify-start gap-x-6 gap-y-2 text-xs text-slate-300">
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-400" /> Kurikulum Merdeka Berbasis IT
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-400" /> E-Rapor & Presensi Digital
                  </span>
                  <span className="flex items-center gap-1.5">
                    <CheckCircle2 size={15} className="text-emerald-400" /> Pembinaan Karakter & Prestasi
                  </span>
                </div>
              </div>

              {/* HERO HIGHLIGHT CARD */}
              <div className="lg:col-span-4 hidden lg:block">
                <div className="bg-white/10 backdrop-blur-md border border-white/15 rounded-3xl p-6 space-y-5 shadow-2xl">
                  <div className="flex items-center justify-between border-b border-white/15 pb-4">
                    <div>
                      <p className="text-[10px] font-bold uppercase tracking-widest text-amber-400">Tahun Ajaran 2026/2027</p>
                      <h3 className="text-lg font-extrabold text-white mt-0.5">Informasi Akademik</h3>
                    </div>
                    <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/30 flex items-center justify-center text-amber-300">
                      <Award size={20} />
                    </div>
                  </div>
                  <div className="space-y-3 text-xs">
                    <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-white/10">
                      <p className="text-slate-400 text-[11px]">Gelombang Pendaftaran</p>
                      <p className="font-bold text-white mt-0.5">Gelombang 1 — Jalur Prestasi & Reguler</p>
                    </div>
                    <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-white/10">
                      <p className="text-slate-400 text-[11px]">Lokasi Kampus</p>
                      <p className="font-semibold text-white mt-0.5 line-clamp-2">{alamat}</p>
                    </div>
                    <div className="bg-slate-900/60 p-3.5 rounded-2xl border border-white/10">
                      <p className="text-slate-400 text-[11px]">Layanan Sekretariat</p>
                      <p className="font-bold text-emerald-400 mt-0.5">Senin – Sabtu • 07.00 – 15.00 WIB</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. STATISTIK UTAMA SEKOLAH ================= */}
        <section className="relative z-20 -mt-10 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="bg-white rounded-3xl shadow-xl shadow-slate-900/5 border border-slate-200/80 p-6 sm:p-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-900 flex items-center justify-center shrink-0">
                  <Users size={24} />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">640+</p>
                  <p className="text-xs text-slate-500 font-semibold mt-1">Siswa Aktif</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                  <GraduationCap size={24} />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">48</p>
                  <p className="text-xs text-slate-500 font-semibold mt-1">Guru & Tenaga Pendidik</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                  <Award size={24} />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">A</p>
                  <p className="text-xs text-slate-500 font-semibold mt-1">Akreditasi Unggul</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 flex items-center justify-center shrink-0">
                  <Trophy size={24} />
                </div>
                <div>
                  <p className="text-2xl sm:text-3xl font-black text-slate-900 leading-none">94%</p>
                  <p className="text-xs text-slate-500 font-semibold mt-1">Lulusan Diterima PTN/PTS</p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4. SAMBUTAN KEPALA SEKOLAH ================= */}
        <section id="sambutan" className="py-20 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-4 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 p-8 flex flex-col items-center justify-center text-center text-white">
                <div className="relative w-52 h-64 rounded-2xl overflow-hidden border-4 border-white/20 shadow-2xl bg-slate-800">
                  <Image src={fotoKepsek} alt={namaKepsek} fill className="object-cover" sizes="(max-width: 1024px) 220px, 260px" />
                </div>
                <div className="mt-5 space-y-1">
                  <h3 className="font-extrabold text-base text-white tracking-tight">{namaKepsek}</h3>
                  <p className="text-[11px] font-bold uppercase tracking-widest text-amber-400">
                    Kepala Sekolah {namaSekolah}
                  </p>
                </div>
              </div>

              <div className="lg:col-span-8 p-8 sm:p-12 flex flex-col justify-center space-y-5">
                <div className="inline-flex items-center gap-2 text-blue-900 font-extrabold text-xs uppercase tracking-widest">
                  <Quote size={16} /> Sambutan Kepala Sekolah
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-snug">
                  Mewujudkan Pendidikan Berkualitas yang Adaptif terhadap Perkembangan Zaman
                </h2>
                <p className="text-sm sm:text-base text-slate-600 leading-relaxed text-justify">
                  “{sambutanKepsek}”
                </p>
                <div className="pt-2 flex flex-wrap items-center gap-4 border-t border-slate-100">
                  <Link href="/profil" className="no-underline">
                    <Button variant="outline" className="rounded-xl text-xs font-bold gap-2 cursor-pointer">
                      Profil & Visi Misi Sekolah <ArrowRight size={14} />
                    </Button>
                  </Link>
                  <span className="text-xs text-slate-400 font-medium flex items-center gap-1.5">
                    <ShieldCheck size={15} className="text-blue-900" /> Terdaftar Resmi Kemendikdasmen (NPSN: {npsn})
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 5. PROGRAM UNGGULAN & PEMINATAN ================= */}
        <section id="kurikulum" className="py-20 px-4 bg-white border-y border-slate-200/70">
          <div className="container mx-auto max-w-6xl space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-extrabold text-blue-900 uppercase tracking-widest">Akademik & Kurikulum</span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Program Peminatan & Keunggulan Belajar
              </h2>
              <p className="text-sm text-slate-500">
                Dirancang untuk mengoptimalkan potensi akademik, keterampilan digital, serta karakter setiap peserta didik.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-7">
              {PROGRAM_UNGGULAN.map((prog, idx) => {
                const IconComp = prog.icon;
                return (
                  <div
                    key={idx}
                    className="rounded-3xl border border-slate-200 bg-slate-50/50 hover:bg-white hover:shadow-xl hover:border-blue-200 transition-all duration-300 p-7 flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-4">
                      <div className={`w-12 h-12 rounded-2xl bg-gradient-to-br ${prog.accent} text-white flex items-center justify-center shadow-md`}>
                        <IconComp size={24} />
                      </div>
                      <span className="inline-block text-[10px] font-extrabold tracking-widest uppercase text-blue-900 bg-blue-50 px-2.5 py-1 rounded-md">
                        {prog.badge}
                      </span>
                      <h3 className="text-lg font-extrabold text-slate-900 leading-snug">{prog.title}</h3>
                      <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">{prog.desc}</p>
                    </div>

                    <ul className="space-y-2 pt-4 border-t border-slate-200/70 m-0 p-0 list-none">
                      {prog.highlights.map((item, i) => (
                        <li key={i} className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <CheckCircle2 size={14} className="text-emerald-600 shrink-0" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 6. EKSTRAKURIKULER SISWA ================= */}
        <section id="ekskul" className="py-20 px-4 bg-slate-50">
          <div className="container mx-auto max-w-6xl space-y-12">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-blue-900 uppercase tracking-widest">Pengembangan Bakat & Minat</span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Ekstrakurikuler & Organisasi Siswa
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md">
                Wadah penyaluran kreativitas, kepemimpinan, olahraga, dan prestasi non-akademik siswa di tingkat kota hingga nasional.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {EKSKUL_LIST.map((eks, idx) => {
                const IconComp = eks.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-slate-200/90 p-5 hover:border-blue-900 hover:shadow-md transition-all flex items-start gap-4"
                  >
                    <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center shrink-0">
                      <IconComp size={20} />
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">{eks.name}</h4>
                      <p className="text-[11px] text-slate-500 font-medium mt-1">{eks.category}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 7. GALERI FASILITAS & AKTIVITAS ================= */}
        <section id="fasilitas" className="py-20 px-4 bg-white border-y border-slate-200/70">
          <div className="container mx-auto max-w-6xl space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-2">
                <span className="text-xs font-extrabold text-blue-900 uppercase tracking-widest flex items-center gap-1.5">
                  <Camera size={14} /> Galeri Sekolah
                </span>
                <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                  Fasilitas & Dokumentasi Kegiatan
                </h2>
              </div>
              <p className="text-xs text-slate-500 font-medium">
                Suasana pembelajaran dan kegiatan kesiswaan di {namaSekolah}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {galleryItems.map((item, idx) => (
                <div
                  key={idx}
                  className="group rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xs hover:shadow-xl transition-all duration-300 flex flex-col"
                >
                  <div className="relative h-56 w-full bg-slate-100 overflow-hidden">
                    <Image
                      src={item.image}
                      alt={item.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-500"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-6 space-y-2 flex-1">
                    <h3 className="font-extrabold text-base text-slate-900 group-hover:text-blue-900 transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed line-clamp-3">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ================= 8. PORTAL SISTEM INFORMASI TERPADU ================= */}
        <section id="akses-sistem" className="py-20 px-4 bg-slate-900 text-white">
          <div className="container mx-auto max-w-6xl space-y-12">
            <div className="text-center max-w-2xl mx-auto space-y-3">
              <span className="text-xs font-extrabold text-amber-400 uppercase tracking-widest">Digitalisasi Sekolah</span>
              <h2 className="text-2xl sm:text-4xl font-black tracking-tight">
                Portal Sistem Informasi Akademik (SIAKAD)
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Terintegrasi penuh untuk memudahkan layanan administrasi, pembelajaran, presensi, dan ujian berbasis digital.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-white/5 border border-white/10 rounded-3xl p-7 flex flex-col justify-between space-y-6 hover:border-amber-400/50 transition-all">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-blue-500/20 text-blue-300 flex items-center justify-center">
                    <GraduationCap size={22} />
                  </div>
                  <h3 className="text-lg font-extrabold text-white">Portal Siswa</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Cek kartu ujian QR Code, jadwal pelajaran, status administrasi keuangan, dan profil akademik siswa secara mandiri.
                  </p>
                </div>
                <Link href="/portal/student" className="no-underline">
                  <Button className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs h-11 rounded-xl cursor-pointer">
                    Masuk Portal Siswa
                  </Button>
                </Link>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-7 flex flex-col justify-between space-y-6 hover:border-amber-400/50 transition-all">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center">
                    <Laptop size={22} />
                  </div>
                  <h3 className="text-lg font-extrabold text-white">Portal Guru & Wali Kelas</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Input jurnal mengajar, presensi kehadiran siswa per mata pelajaran, rekap nilai, dan monitoring perwalian kelas.
                  </p>
                </div>
                <Link href="/portal/teacher" className="no-underline">
                  <Button className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs h-11 rounded-xl cursor-pointer">
                    Masuk Portal Guru
                  </Button>
                </Link>
              </div>

              <div className="bg-white/5 border border-white/10 rounded-3xl p-7 flex flex-col justify-between space-y-6 hover:border-amber-400/50 transition-all">
                <div className="space-y-3">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                    <Building2 size={22} />
                  </div>
                  <h3 className="text-lg font-extrabold text-white">Portal Tata Usaha & Kepsek</h3>
                  <p className="text-xs text-slate-300 leading-relaxed">
                    Manajemen data induk siswa & guru, otomasi ruang & kartu ujian, persuratan resmi, keuangan SPP, dan CMS website.
                  </p>
                </div>
                <Link href="/portal/staff" className="no-underline">
                  <Button className="w-full bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs h-11 rounded-xl cursor-pointer">
                    Masuk Portal Admin / Staff
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 9. BERITA & AGENDA SEKOLAH ================= */}
        <section id="berita" className="py-20 px-4 bg-slate-50">
          <div className="container mx-auto max-w-6xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-7 space-y-6">
                <div className="flex items-center justify-between border-b border-slate-200 pb-4">
                  <div>
                    <span className="text-[11px] font-extrabold text-blue-900 uppercase tracking-widest">Warta Terkini</span>
                    <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">Berita & Pengumuman Sekolah</h2>
                  </div>
                  <Link href="/berita" className="text-xs font-bold text-blue-900 hover:underline no-underline">
                    Semua Berita →
                  </Link>
                </div>

                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-900 transition-colors space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold bg-blue-50 text-blue-900 px-2.5 py-0.5 rounded-full uppercase">
                        SPMB 2026/2027
                      </span>
                      <span className="text-[11px] text-slate-400">Sekretariat Penerimaan Siswa</span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900">
                      {homeAnnouncements[0]?.title || 'PEMBUKAAN PENERIMAAN PESERTA DIDIK BARU (SPMB) TAHUN AJARAN 2026/2027'}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {homeAnnouncements[0]?.content || 'Pendaftaran gelombang pertama telah dibuka secara daring melalui menu SPMB di halaman utama website.'}
                    </p>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-5 hover:border-blue-900 transition-colors space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-extrabold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded-full uppercase">
                        Akademik
                      </span>
                      <span className="text-[11px] text-slate-400">Wakil Kepala Bidang Kurikulum</span>
                    </div>
                    <h3 className="font-extrabold text-base text-slate-900">
                      {homeAnnouncements[1]?.title || 'SELAMAT DATANG DI PORTAL AKADEMIK SMA CENDEKIA NUSANTARA'}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {homeAnnouncements[1]?.content || 'Seluruh siswa, guru, dan tenaga kependidikan dapat mengakses presensi digital, jadwal pelajaran, e-rapor, serta layanan administrasi melalui portal terpadu ini.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6">
                <div className="border-b border-slate-200 pb-4">
                  <span className="text-[11px] font-extrabold text-blue-900 uppercase tracking-widest">Kalender Akademik</span>
                  <h2 className="text-xl sm:text-2xl font-black text-slate-900 mt-0.5">Agenda Kegiatan Mendatang</h2>
                </div>

                <div className="space-y-4">
                  <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-blue-900 text-white flex flex-col items-center justify-center shrink-0">
                      <span className="text-base font-black leading-none">15</span>
                      <span className="text-[10px] font-bold uppercase mt-1">JAN</span>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">Sosialisasi Program Sekolah & Wali Murid</h4>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                        <MapPin size={12} className="text-blue-900" /> Aula Utama {namaSekolah}
                      </p>
                    </div>
                  </div>

                  <div className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-4">
                    <div className="w-14 h-14 rounded-2xl bg-blue-900 text-white flex flex-col items-center justify-center shrink-0">
                      <span className="text-base font-black leading-none">02</span>
                      <span className="text-[10px] font-bold uppercase mt-1">FEB</span>
                    </div>
                    <div>
                      <h4 className="font-extrabold text-sm text-slate-900">Gelombang 1 Seleksi & Wawancara SPMB</h4>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                        <Clock size={12} className="text-blue-900" /> 08.00 – 13.00 WIB • Kampus Utama
                      </p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-r from-blue-900 to-indigo-900 rounded-2xl p-6 text-white space-y-3">
                    <h4 className="font-extrabold text-base">Ingin Berkunjung atau Konsultasi?</h4>
                    <p className="text-xs text-blue-100 leading-relaxed">
                      Tim informasi kami siap melayani kunjungan survei sekolah dan konsultasi pendaftaran setiap hari kerja.
                    </p>
                    <Link href="/kontak" className="inline-block no-underline">
                      <Button size="sm" className="bg-white text-blue-950 hover:bg-blue-50 font-extrabold text-xs rounded-xl cursor-pointer">
                        Hubungi & Lokasi Sekolah
                      </Button>
                    </Link>
                  </div>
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
