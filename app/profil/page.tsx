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
  Camera,
  CheckCircle2,
  Compass,
  Cpu,
  FlaskConical,
  GraduationCap,
  HeartHandshake,
  History,
  Landmark,
  Laptop,
  Library,
  MapPin,
  ShieldCheck,
  Sparkles,
  Target,
  Search,
  Users,
  BadgeCheck,
} from 'lucide-react';

export default function ProfilPage() {
  const [school, setSchool] = useState<any>(null);
  const [galleryItems, setGalleryItems] = useState<any[]>([]);
  const [teachersList, setTeachersList] = useState<any[]>([]);
  const [teacherSearch, setTeacherSearch] = useState('');
  const [teacherFilter, setTeacherFilter] = useState('ALL');

  useEffect(() => {
    async function loadSchool() {
      try {
        const { data } = await supabase
          .from('school_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();
        if (data) setSchool(data);
      } catch (err) {
        console.error('Gagal memuat profil sekolah:', err);
      }
    }
    async function loadTeachers() {
      try {
        const { data } = await supabase
          .from('users')
          .select('id, name, position, homeroom_class, teaching_subjects, pendidikan_terakhir, photo_url, foto_url, avatar_url')
          .eq('role', 'teacher')
          .order('name', { ascending: true });
        if (data) setTeachersList(data);
      } catch (err) {
        console.error('Gagal memuat direktori guru:', err);
      }
    }
    async function loadGallery() {
      try {
        const { data } = await supabase
          .from('school_gallery')
          .select('*')
          .order('created_at', { ascending: false });
        if (data && data.length > 0) setGalleryItems(data);
      } catch (err) {
        console.error('Gagal memuat galeri profil:', err);
      }
    }
    loadSchool();
    loadGallery();
    loadTeachers();
  }, []);

  const namaSekolah = school?.nama_sekolah || 'SMA CENDEKIA NUSANTARA';
  const npsn = school?.npsn || '20298765';
  const skPendirian = school?.sk_pendirian || 'SK Pendirian No: 732/102.5.9/PR/2000';
  const alamat = school?.alamat_sekolah || 'Jl. Cendekia Raya No. 88, Kec. Bogor Tengah, Kota Bogor, Jawa Barat 16121';
  const namaKepsek = school?.nama_kepsek || 'Drs. H. Ahmad Fauzan, S.Pd., M.Pd.';
  const heroBg = school?.hero_bg_url || '/logo/logo.png';
  const logoUrl = school?.logo_url || '/logo/logo.png';

  const identitasList = [
    { label: 'Nama Satuan Pendidikan', value: namaSekolah },
    { label: 'NPSN', value: npsn },
    { label: 'Status Sekolah', value: 'Swasta (Terakreditasi A — Unggul)' },
    { label: 'Yayasan Penyelenggara', value: 'Yayasan Pendidikan Cendekia Nusantara' },
    { label: 'Bentuk Pendidikan', value: 'Sekolah Menengah Atas (SMA)' },
    { label: 'Kurikulum', value: 'Kurikulum Merdeka Terintegrasi Digital' },
    { label: 'SK Pendirian Sekolah', value: skPendirian },
    { label: 'Kepala Sekolah', value: namaKepsek },
    { label: 'Alamat Lengkap', value: alamat },
  ];

  const misiList = [
    'Menyelenggarakan pembelajaran aktif, kreatif, dan berbasis teknologi digital.',
    'Membentuk karakter peserta didik yang beriman, bertakwa, jujur, dan berakhlak mulia.',
    'Mengembangkan potensi akademik dan non-akademik siswa agar mampu bersaing di tingkat nasional.',
    'Menumbuhkan budaya literasi, riset ilmiah, serta kepedulian sosial dan lingkungan.',
    'Mewujudkan tata kelola administrasi sekolah yang transparan, modern, dan akuntabel.',
  ];

  const sarprasList = [
    {
      title: 'Ruang Kelas Digital',
      desc: 'Ruang belajar nyaman dengan pencahayaan optimal, LCD proyektor, dan akses Wi-Fi kampus.',
      icon: Building2,
    },
    {
      title: 'Laboratorium Komputer',
      desc: 'Perangkat komputer modern terkoneksi internet kecepatan tinggi untuk praktikum IT & ANBK.',
      icon: Laptop,
    },
    {
      title: 'Laboratorium Sains Terpadu',
      desc: 'Sarana praktikum Fisika, Kimia, dan Biologi lengkap untuk menunjang eksperimen siswa.',
      icon: FlaskConical,
    },
    {
      title: 'Perpustakaan & E-Library',
      desc: 'Koleksi buku pelajaran, referensi ilmiah, literatur umum, serta ruang baca yang tenang.',
      icon: Library,
    },
    {
      title: 'Masjid & Sarana Ibadah',
      desc: 'Tempat ibadah luas dan bersih untuk kegiatan shalat berjamaah serta pembinaan rohani.',
      icon: Landmark,
    },
    {
      title: 'Lapangan Olahraga & Upacara',
      desc: 'Area terbuka multifungsi untuk upacara bendera, pramuka, basket, futsal, dan voli.',
      icon: Compass,
    },
  ];

  const galeriProfil = galleryItems.length > 0
    ? galleryItems.map((g: any) => ({
        title: g.title || 'Dokumentasi Sekolah',
        desc: g.desc_text || g.description || g.desc || 'Dokumentasi kegiatan dan fasilitas SMA Cendekia Nusantara.',
        image: g.image_url || g.image || heroBg,
      }))
    : [
        {
          title: 'Gedung Kampus Utama',
          desc: 'Tampak depan gedung utama SMA Cendekia Nusantara.',
          image: heroBg,
        },
        {
          title: 'Kegiatan Kepramukaan & Lapangan',
          desc: 'Pembinaan kedisiplinan dan kepemimpinan siswa di area kampus.',
          image: '/images/pramuka.jpg',
        },
        {
          title: 'Praktikum Laboratorium Sains & IT',
          desc: 'Suasana pembelajaran berbasis praktik dan riset di laboratorium.',
          image: '/images/lab-sekolah.jpg',
        },
      ];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased selection:bg-blue-900 selection:text-white font-sans">
      <PublicNavbar />

      <main className="flex-1 pt-16 lg:pt-20">
        {/* ================= 1. HERO PROFIL SEKOLAH ================= */}
        <section className="relative overflow-hidden bg-slate-950 text-white py-20 lg:py-28">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{ backgroundImage: `url('${heroBg}')` }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-slate-950/90 via-blue-950/85 to-slate-950/95" />

          <div className="container mx-auto max-w-5xl px-4 relative z-10 text-center space-y-5">
            <div className="w-20 h-20 mx-auto rounded-2xl bg-white/10 backdrop-blur-md border border-white/20 p-2.5 shadow-xl flex items-center justify-center">
              <img src={logoUrl} alt={`Logo ${namaSekolah}`} className="w-full h-full object-contain" />
            </div>

            <div className="inline-flex items-center gap-2 bg-amber-500 text-slate-950 px-4 py-1 rounded-full text-[11px] font-black uppercase tracking-wider shadow-md">
              <Award size={14} /> Profil Resmi Satuan Pendidikan • NPSN {npsn}
            </div>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight uppercase">
              Profil {namaSekolah}
            </h1>

            <p className="text-xs sm:text-base text-slate-200 max-w-3xl mx-auto leading-relaxed">
              Lembaga pendidikan menengah atas yang berkomitmen mencetak generasi unggul dalam prestasi akademik, cakap teknologi digital, serta berkarakter mulia.
            </p>
          </div>
        </section>

        {/* ================= 2. LEMBAR IDENTITAS SATUAN PENDIDIKAN ================= */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-5xl space-y-8">
            <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs overflow-hidden">
              <div className="bg-slate-900 text-white px-6 sm:px-8 py-5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <ShieldCheck size={20} />
                  </div>
                  <div>
                    <h2 className="text-base sm:text-lg font-extrabold tracking-tight m-0">
                      Lembar Identitas Satuan Pendidikan
                    </h2>
                    <p className="text-[11px] text-slate-400 m-0">Data pokok kelembagaan resmi</p>
                  </div>
                </div>
                <span className="hidden sm:inline-block text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/30 px-3 py-1 rounded-full">
                  Terverifikasi
                </span>
              </div>

              <div className="divide-y divide-slate-100">
                {identitasList.map((row, idx) => (
                  <div
                    key={idx}
                    className="px-6 sm:px-8 py-4 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 hover:bg-slate-50/70 transition-colors"
                  >
                    <span className="sm:col-span-4 text-xs font-bold text-slate-500 uppercase tracking-wide">
                      {row.label}
                    </span>
                    <span className="sm:col-span-8 text-xs sm:text-sm font-extrabold text-slate-900">
                      {row.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. SEJARAH SINGKAT SEKOLAH ================= */}
        <section className="py-16 px-4 bg-white border-y border-slate-200/70">
          <div className="container mx-auto max-w-5xl space-y-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
              <div className="lg:col-span-7 space-y-4">
                <div className="inline-flex items-center gap-2 text-blue-900 font-extrabold text-xs uppercase tracking-widest">
                  <History size={16} /> Sejarah Singkat Lembaga
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                  Perjalanan Membangun Generasi Cendekia
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-justify">
                  {namaSekolah} didirikan sebagai wujud kepedulian terhadap pentingnya akses pendidikan menengah atas yang bermutu, modern, dan terjangkau bagi masyarakat. Berbekal komitmen kuat dalam memadukan kurikulum nasional dengan pembinaan karakter serta literasi teknologi, sekolah ini terus berkembang menjadi salah satu institusi pendidikan pilihan.
                </p>
                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed text-justify">
                  Seiring perkembangan era digital, {namaSekolah} telah mengintegrasikan Sistem Informasi Akademik (SIAKAD) terpadu yang mencakup layanan E-Rapor, presensi digital, manajemen ujian berbasis komputer, serta keterbukaan informasi bagi orang tua siswa.
                </p>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl overflow-hidden border border-slate-200 shadow-lg bg-slate-100">
                  <div className="relative h-64 w-full">
                    <Image
                      src={heroBg}
                      alt={`Gedung ${namaSekolah}`}
                      fill
                      className="object-cover"
                      sizes="(max-width: 1024px) 100vw, 40vw"
                    />
                  </div>
                  <div className="p-4 bg-slate-900 text-white text-center">
                    <p className="text-xs font-bold m-0">Kampus Utama {namaSekolah}</p>
                    <p className="text-[11px] text-slate-400 mt-0.5 m-0">Lingkungan belajar kondusif & modern</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-amber-50/80 border border-amber-200 rounded-2xl p-5 flex items-start gap-3.5">
              <ShieldCheck size={20} className="text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <h4 className="text-xs font-extrabold text-amber-900 uppercase tracking-wider m-0">
                  Komitmen Independensi & Mutu Pendidikan
                </h4>
                <p className="text-xs text-amber-900/80 leading-relaxed m-0">
                  {namaSekolah} berdiri secara profesional di bawah naungan Yayasan Pendidikan Cendekia Nusantara, berorientasi penuh pada peningkatan kualitas akademik, karakter kebangsaan, serta kesiapan lulusan menuju perguruan tinggi maupun dunia kerja.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 4. VISI & MISI ================= */}
        <section className="py-20 px-4 bg-slate-50">
          <div className="container mx-auto max-w-5xl space-y-10">
            <div className="text-center space-y-2">
              <span className="text-xs font-extrabold text-blue-900 uppercase tracking-widest">Arah & Tujuan</span>
              <h2 className="text-2xl sm:text-4xl font-black text-slate-900 tracking-tight">
                Visi dan Misi {namaSekolah}
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-7">
              <div className="md:col-span-5 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white rounded-3xl p-8 flex flex-col justify-between space-y-6 shadow-lg">
                <div className="space-y-4">
                  <div className="w-11 h-11 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
                    <Target size={22} />
                  </div>
                  <span className="text-[11px] font-extrabold uppercase tracking-widest text-amber-400 block">
                    Visi Utama
                  </span>
                  <p className="text-base sm:text-lg font-extrabold leading-relaxed">
                    “Terwujudnya peserta didik yang cerdas, unggul dalam prestasi akademik dan teknologi, berkarakter mulia, serta berwawasan global.”
                  </p>
                </div>
                <div className="pt-4 border-t border-white/15 text-[11px] text-blue-200 font-medium">
                  Cerdas • Berkarakter • Adaptif Teknologi
                </div>
              </div>

              <div className="md:col-span-7 bg-white rounded-3xl border border-slate-200 p-8 space-y-5 shadow-xs">
                <div className="flex items-center gap-2.5 text-blue-900 font-extrabold text-xs uppercase tracking-widest">
                  <Sparkles size={16} /> Misi Operasional Sekolah
                </div>
                <ul className="space-y-3.5 m-0 p-0 list-none">
                  {misiList.map((misi, idx) => (
                    <li key={idx} className="flex items-start gap-3 text-xs sm:text-sm text-slate-700 leading-relaxed">
                      <CheckCircle2 size={17} className="text-emerald-600 shrink-0 mt-0.5" />
                      <span>{misi}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 5. KEUNGGULAN PENDIDIKAN ================= */}
        <section className="py-16 px-4 bg-white border-y border-slate-200/70">
          <div className="container mx-auto max-w-5xl space-y-10">
            <div className="text-center space-y-2">
              <span className="text-xs font-extrabold text-blue-900 uppercase tracking-widest">Pilar Mutu</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Keunggulan Pendidikan Kami</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-blue-900 text-white flex items-center justify-center">
                  <BookOpen size={20} />
                </div>
                <h3 className="font-extrabold text-sm text-slate-900 uppercase">Kurikulum Terpadu</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pendalaman mata pelajaran inti, bimbingan persiapan seleksi perguruan tinggi, serta evaluasi belajar berkala.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-700 text-white flex items-center justify-center">
                  <HeartHandshake size={20} />
                </div>
                <h3 className="font-extrabold text-sm text-slate-900 uppercase">Pembinaan Karakter</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Pembiasaan disiplin, tadarus pagi, ibadah berjamaah, serta penanaman etika pergaulan dan kepemimpinan.
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 space-y-3">
                <div className="w-10 h-10 rounded-xl bg-amber-600 text-white flex items-center justify-center">
                  <Cpu size={20} />
                </div>
                <h3 className="font-extrabold text-sm text-slate-900 uppercase">Ekosistem Digital</h3>
                <p className="text-xs text-slate-600 leading-relaxed">
                  Didukung portal SIAKAD, kartu ujian QR Code, E-Rapor, dan pembelajaran berbasis teknologi informasi.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 6. SARANA PRASARANA ================= */}
        <section className="py-20 px-4 bg-slate-50">
          <div className="container mx-auto max-w-5xl space-y-10">
            <div className="text-center space-y-2">
              <span className="text-xs font-extrabold text-blue-900 uppercase tracking-widest">Fasilitas Kampus</span>
              <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Sarana & Prasarana Pokok</h2>
              <p className="text-xs sm:text-sm text-slate-500 max-w-xl mx-auto">
                Fasilitas penunjang kegiatan belajar mengajar yang representatif untuk kenyamanan siswa dan tenaga pendidik.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {sarprasList.map((item, idx) => {
                const IconComp = item.icon;
                return (
                  <div
                    key={idx}
                    className="bg-white rounded-2xl border border-slate-200 p-6 space-y-3 hover:border-blue-900 hover:shadow-md transition-all"
                  >
                    <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-900 flex items-center justify-center">
                      <IconComp size={20} />
                    </div>
                    <h3 className="font-extrabold text-sm text-slate-900">{item.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{item.desc}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>

        {/* ================= 7. GALERI DOKUMENTASI ================= */}
        <section className="py-20 px-4 bg-white border-t border-slate-200/70">
          <div className="container mx-auto max-w-5xl space-y-10">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-xs font-extrabold text-blue-900 uppercase tracking-widest flex items-center gap-1.5">
                  <Camera size={14} /> Dokumentasi Kampus
                </span>
                <h2 className="text-2xl sm:text-3xl font-black text-slate-900">Galeri Lingkungan & Fasilitas</h2>
              </div>
              <Link href="/spmb" className="no-underline">
                <Button className="bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-xl gap-2 cursor-pointer">
                  Daftar SPMB Online <ArrowRight size={14} />
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {galeriProfil.map((foto, idx) => (
                <div
                  key={idx}
                  className="rounded-3xl overflow-hidden border border-slate-200 bg-white shadow-xs hover:shadow-lg transition-all"
                >
                  <div className="relative h-52 w-full bg-slate-100">
                    <Image
                      src={foto.image}
                      alt={foto.title}
                      fill
                      className="object-cover"
                      sizes="(max-width: 768px) 100vw, 33vw"
                    />
                  </div>
                  <div className="p-5 space-y-1">
                    <h3 className="font-extrabold text-sm text-slate-900">{foto.title}</h3>
                    <p className="text-xs text-slate-500 leading-relaxed">{foto.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      
        {/* DIREKTORI GURU & TENAGA KEPENDIDIKAN (TERINTEGRASI DATABASE) */}
        <section id="direktori-guru" className="py-16 px-4 bg-white border-t border-slate-200">
          <div className="container mx-auto max-w-6xl space-y-8">
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div className="space-y-1.5">
                <span className="text-[10px] bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-md font-bold uppercase tracking-widest inline-flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Direktori Pendidik
                </span>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
                  Guru & Tenaga Kependidikan
                </h2>
                <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
                  Tenaga pendidik profesional dan tersertifikasi yang membimbing peserta didik SMA Cendekia Nusantara.
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5 w-full md:w-auto">
                <div className="relative flex-1 sm:w-64">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={teacherSearch}
                    onChange={(e) => setTeacherSearch(e.target.value)}
                    placeholder="Cari nama guru atau mapel..."
                    className="w-full h-10 pl-9 pr-3 rounded-xl border border-slate-200 bg-slate-50 text-xs focus:outline-none focus:border-blue-600 focus:bg-white"
                  />
                </div>
                <select
                  value={teacherFilter}
                  onChange={(e) => setTeacherFilter(e.target.value)}
                  className="h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-xs font-medium text-slate-700 focus:outline-none focus:border-blue-600"
                >
                  <option value="ALL">Semua Pendidik</option>
                  <option value="KEPSEK">Kepala Sekolah</option>
                  <option value="WALAS">Wali Kelas</option>
                  <option value="MAPEL">Guru Mata Pelajaran</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
              {teachersList
                .filter((t) => {
                  const q = teacherSearch.toLowerCase();
                  const subjects = Array.isArray(t.teaching_subjects) ? t.teaching_subjects.join(' ') : String(t.teaching_subjects || '');
                  const matchQuery = !q || t.name?.toLowerCase().includes(q) || t.position?.toLowerCase().includes(q) || subjects.toLowerCase().includes(q);
                  if (!matchQuery) return false;
                  if (teacherFilter === 'KEPSEK') return t.position?.toLowerCase().includes('kepala sekolah');
                  if (teacherFilter === 'WALAS') return Boolean(t.homeroom_class);
                  if (teacherFilter === 'MAPEL') return !t.position?.toLowerCase().includes('kepala sekolah');
                  return true;
                })
                .map((guru) => {
                  const foto = guru.photo_url || guru.foto_url || guru.avatar_url;
                  const mapelList = Array.isArray(guru.teaching_subjects) ? guru.teaching_subjects : [];
                  return (
                    <div key={guru.id} className="bg-slate-50/70 hover:bg-white border border-slate-200/80 hover:border-blue-400 rounded-2xl p-4 flex items-center gap-4 transition-all shadow-3xs">
                      <div className="w-16 h-20 rounded-xl bg-blue-900 overflow-hidden shrink-0 border border-slate-200 flex items-center justify-center text-white font-bold text-lg">
                        {foto ? (
                          <img src={foto} alt={guru.name} className="w-full h-full object-cover" />
                        ) : (
                          <span>{guru.name?.charAt(0) || 'G'}</span>
                        )}
                      </div>
                      <div className="min-w-0 flex-1 space-y-1">
                        <div className="flex items-center gap-1">
                          <h3 className="text-xs font-extrabold text-slate-900 truncate">{guru.name}</h3>
                          <BadgeCheck className="w-3.5 h-3.5 text-blue-600 shrink-0" />
                        </div>
                        <p className="text-[11px] font-semibold text-blue-700 truncate">{guru.position || 'Guru Akademik'}</p>
                        {guru.homeroom_class && (
                          <span className="inline-block text-[10px] bg-amber-50 text-amber-800 border border-amber-200 px-2 py-0.5 rounded-md font-bold">
                            Wali Kelas {guru.homeroom_class}
                          </span>
                        )}
                        {mapelList.length > 0 && (
                          <p className="text-[10px] text-slate-500 truncate">Mapel: {mapelList.join(', ')}</p>
                        )}
                        {guru.pendidikan_terakhir && (
                          <p className="text-[10px] text-slate-400 truncate">{guru.pendidikan_terakhir}</p>
                        )}
                      </div>
                    </div>
                  );
                })}
            </div>
          </div>
        </section>
      <PublicFooter />
    </div>
  );
}
