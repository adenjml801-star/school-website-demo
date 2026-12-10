'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { PublicNavbar } from '@/components/public-navbar';
import { PublicFooter } from '@/components/public-footer';
import { Button } from '@/components/ui/button';
import { 
  ArrowRight, BookOpen, GraduationCap, 
  Laptop, ShieldCheck, Calendar, Camera, 
  MessageCircle, Clock, MapPin, Megaphone, Users 
} from 'lucide-react';

const TeksBerjalan = 'marquee' as any;

const DOKUMENTASI_DEFAULT = [
  {
    title: 'Upacara Bendera',
    desc: 'Pembentukan karakter disiplin dan cinta tanah air setiap Senin pagi di lapangan sekolah.',
    image: '/images/upacara.jpg'
  },
  {
    title: 'Kegiatan Pramuka',
    desc: 'Latihan kepanduan berkala guna melatih kemandirian, kerja sama, dan jiwa kepemimpinan siswa.',
    image: '/images/pramuka.jpg'
  },
  {
    title: 'Fasilitas Mushola',
    desc: 'Sarana ibadah harian yang kondusif untuk mendukung pembiasaan shalat berjamaah.',
    image: '/images/mushola.jpg'
  },
  {
    title: 'Jumat Berkah (Ngaji Bersama)',
    desc: 'Kegiatan keagamaan rutin setiap Jumat pagi, di mana seluruh siswa membaca Al-Quran bersama.',
    image: '/images/jumat-berkah.jpg'
  },
  {
    title: 'Laboratorium Komputer',
    desc: 'Ruang praktek teknologi informasi dengan 20 unit perangkat komputer standar operasional.',
    image: '/images/lab-sekolah.jpg'
  }
];

export default function HomePage() {
  const [school, setSchool] = useState<any>(null);

  // TARIK DATA IDENTITAS & CMS LANDING PAGE DARI SUPABASE
  useEffect(() => {
    async function loadSchoolSettings() {
      try {
        const { data } = await supabase
          .from('school_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();

        if (data) {
          setSchool(data);
        }
      } catch (err) {
        console.error('Gagal memuat data landing page:', err);
      }
    }
    loadSchoolSettings();
  }, []);

  // VARIABLE DINAMIS DENGAN FALLBACK BAWAAN
  const namaSekolah = school?.nama_sekolah || 'SMA CENDEKIA NUSANTARA';
  const heroTitle = school?.hero_title || 'MEMBENTUK GENERASI CERDAS, UNGGUL & BERAKHLAK MULIA';
  const heroSubtitle = school?.hero_subtitle || 'Selamat datang di SMA Cendekia Nusantara. Kami berkomitmen menyediakan lingkungan belajar sekolah menengah yang adaptif teknologi, berdisiplin tinggi, serta kokoh dalam pengkondisian karakter spiritual anak didik.';
  const heroBg = school?.hero_bg_url || '/images/foto-sekolah.jpg';
  const namaKepsek = school?.nama_kepsek || 'Drs. H. Ahmad Fauzan, S.Pd., M.Pd.';
  const fotoKepsek = school?.foto_kepsek_url || '/images/kepsek.jpg';
  const sambutanKepsek = school?.sambutan_kepsek || 'Assalamu’alaikum Wr. Wb. Selamat datang di portal sistem informasi akademik SMA Cendekia Nusantara. Situs ini dikembangkan secara resmi sebagai instrumen transparansi tata kelola data pendidikan, efisiensi manajemen internal harian lembaga, sekaligus jembatan integrasi bagi seluruh pemangku kepentingan.';
  const npsn = school?.npsn || '20298765';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800 antialiased select-none selection:bg-blue-900 selection:text-white" style={{ fontFamily: 'Arial, Helvetica, sans-serif' }}>
      <PublicNavbar />
      
      {/* FLOATING CHAT SPMB */}
      <a 
        href={`https://wa.me/${(school?.telepon || '6281299008877').replace(/[^0-9]/g, '')}?text=Halo%20Sekretariat%20SPMB%20${encodeURIComponent(namaSekolah)}`}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-6 right-6 z-50 bg-blue-900 hover:bg-blue-950 text-white px-6 py-3.5 rounded-xl shadow-xl transition-all duration-300 hover:scale-105 flex items-center gap-2.5 font-bold text-xs uppercase tracking-wider border border-blue-800 no-underline"
      >
        <MessageCircle size={16} className="animate-pulse text-slate-200" />
        <span>Layanan Informasi SPMB</span>
      </a>

      <main className="flex-1 pt-16 lg:pt-20">
        
        {/* ================= 1. DYNAMIC INFORMATION TICKER ================= */}
        <div className="bg-blue-950 text-white h-11 flex items-center overflow-hidden border-b border-blue-900 text-xs font-semibold shadow-xs">
          <div className="bg-blue-900 text-white h-full px-5 flex items-center gap-2 font-black uppercase tracking-widest shrink-0 z-10 shadow-lg border-r border-blue-800">
            <Megaphone size={14} />
            <span>PENGUMUMAN</span>
          </div>
          <div className="w-full relative flex items-center whitespace-nowrap overflow-hidden">
            <TeksBerjalan className="text-blue-100 tracking-wide font-medium" scrollamount="4">
              Selamat Datang di Portal Resmi {namaSekolah} (NPSN: {npsn}) • Sistem Penerimaan Murid Baru (SPMB) Tahun Ajaran 2026/2027 Gelombang 1 Telah Resmi Dibuka Online • Segera Daftarkan Putra-Putri Anda, Kuota Terbatas Tiap Peminatan!
            </TeksBerjalan>
          </div>
        </div>

        {/* ================= 2. HERO SECTION ================= */}
        <section 
          className="relative bg-cover bg-center bg-no-repeat pt-28 pb-44 lg:pt-40 lg:pb-60 text-white overflow-hidden transition-all duration-500"
          style={{ backgroundImage: `url('${heroBg}')` }}
        >
          <div className="absolute inset-0 bg-slate-950/75 backdrop-blur-[0.5px]" />
          <div className="container mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
            <div className="max-w-4xl space-y-6 text-center lg:text-left mx-auto lg:mx-0">
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-tight uppercase">
                {heroTitle}
              </h1>
              <p className="text-xs sm:text-base text-slate-300 leading-relaxed max-w-2xl mx-auto lg:mx-0 font-medium opacity-90">
                {heroSubtitle}
              </p>
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
                <a href="#akses-sistem" className="w-full sm:w-auto">
                  <Button size="lg" className="w-full gap-2 font-black text-xs tracking-wider bg-blue-900 hover:bg-blue-950 text-white h-12 rounded-xl px-8 shadow-xl shadow-blue-950/40 uppercase transition-all border border-blue-800 cursor-pointer">
                    Akses Sistem Informasi <ArrowRight className="w-4 h-4" />
                  </Button>
                </a>
                <a href="#sambutan" className="w-full sm:w-auto">
                  <Button size="lg" variant="outline" className="w-full font-bold text-xs h-12 rounded-xl border-white/20 bg-white/5 backdrop-blur-xs hover:bg-white/10 text-white px-8">
                    Sambutan Kepala Sekolah
                  </Button>
                </a>
              </div>
            </div>
          </div>
        </section>

        {/* ================= 3. QUICK LINK NAVIGATION ================= */}
        <section className="relative z-20 -mt-20 px-4">
          <div className="container mx-auto max-w-6xl">
            <div className="bg-white border border-slate-200/80 p-4 sm:p-6 rounded-3xl shadow-xl grid grid-cols-2 md:grid-cols-4 gap-4">
              
              <a href="#akses-sistem" className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:border-blue-900 hover:bg-blue-50/10 transition-all duration-300 group flex flex-col justify-between h-28 no-underline">
                <div className="w-8 h-8 bg-blue-900 text-white rounded-lg flex items-center justify-center shadow-xs"><GraduationCap size={16} /></div>
                <div>
                  <h4 style={{ fontFamily: 'Times New Roman, Times, serif' }} className="font-bold text-sm text-slate-950 group-hover:text-blue-900 transition-colors tracking-tight m-0">
                    Portal Academic
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 m-0">Akses masuk layanan internal</p>
                </div>
              </a>

              <a href="#kurikulum" className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:border-blue-900 hover:bg-blue-50/10 transition-all duration-300 group flex flex-col justify-between h-28 no-underline">
                <div className="w-8 h-8 bg-blue-900 text-white rounded-lg flex items-center justify-center shadow-xs"><BookOpen size={16} /></div>
                <div>
                  <h4 style={{ fontFamily: 'Times New Roman, Times, serif' }} className="font-bold text-sm text-slate-950 group-hover:text-blue-900 transition-colors tracking-tight m-0">
                    Sistem Kurikulum
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 m-0">Sains & Pembiasaan Karakter</p>
                </div>
              </a>

              <a href="#fasilitas" className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:border-blue-900 hover:bg-blue-50/10 transition-all duration-300 group flex flex-col justify-between h-28 no-underline">
                <div className="w-8 h-8 bg-blue-900 text-white rounded-lg flex items-center justify-center shadow-xs"><Laptop size={16} /></div>
                <div>
                  <h4 style={{ fontFamily: 'Times New Roman, Times, serif' }} className="font-bold text-sm text-slate-950 group-hover:text-blue-900 transition-colors tracking-tight m-0">
                    Fasilitas Pokok
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 m-0">Sarana prasarana operasional</p>
                </div>
              </a>

              <a href="#berita" className="p-4 rounded-2xl bg-slate-50/50 border border-slate-100 hover:border-blue-900 hover:bg-blue-50/10 transition-all duration-300 group flex flex-col justify-between h-28 no-underline">
                <div className="w-8 h-8 bg-blue-900 text-white rounded-lg flex items-center justify-center shadow-xs"><Calendar size={16} /></div>
                <div>
                  <h4 style={{ fontFamily: 'Times New Roman, Times, serif' }} className="font-bold text-sm text-slate-950 group-hover:text-blue-900 transition-colors tracking-tight m-0">
                    Warta & Berita
                  </h4>
                  <p className="text-[10px] text-slate-400 font-medium mt-0.5 m-0">Informasi dan agenda berkala</p>
                </div>
              </a>

            </div>
          </div>
        </section>

        {/* ================= 4. PINTU GERBANG PORTAL ================= */}
        <section id="akses-sistem" className="max-w-6xl mx-auto px-4 pt-16 pb-4 space-y-6">
          <div className="text-center space-y-1">
            <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest block">Sistem Manajemen Terpadu</span>
            <h2 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tight">Pintu Gerbang Akses Aplikasi</h2>
            <p className="text-xs text-slate-400 max-w-md mx-auto font-medium">Silakan pilih modul otorisasi di bawah ini untuk masuk ke halaman login otentikasi sistem.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between space-y-4 hover:border-blue-900 transition-colors shadow-2xs">
              <div className="space-y-2">
                <div className="w-9 h-9 bg-slate-50 text-blue-900 rounded-lg flex items-center justify-center"><GraduationCap size={18} /></div>
                <h3 className="font-black text-xs text-slate-900 uppercase tracking-wider">Portal Siswa Mandiri</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed font-medium">Akses peninjauan rekapitulasi pembayaran iuran berkala, tagihan kumulatif lintas tahun, dan kartu ujian digital.</p>
              </div>
              <Link href="/portal/student" className="w-full h-10 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-xl no-underline flex items-center justify-center border-none cursor-pointer transition-colors">
                Masuk Portal Siswa
              </Link>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between space-y-4 hover:border-blue-900 transition-colors shadow-2xs">
              <div className="space-y-2">
                <div className="w-9 h-9 bg-slate-50 text-blue-900 rounded-lg flex items-center justify-center"><BookOpen size={16} /></div>
                <h3 className="font-black text-xs text-slate-900 uppercase tracking-wider">E-Rapor & Presensi Guru</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed font-medium">Panel khusus tenaga pendidik untuk melakukan pengisian presensi kelas waktu-nyata serta rekapitulasi penilaian capaian kurikulum.</p>
              </div>
              <Link href="/portal/teacher" className="w-full h-10 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-xl no-underline flex items-center justify-center border-none cursor-pointer transition-colors">
                Masuk Portal Guru
              </Link>
            </div>

            <div className="bg-white border border-slate-200 p-6 rounded-2xl flex flex-col justify-between space-y-4 hover:border-blue-900 transition-colors shadow-2xs">
              <div className="space-y-2">
                <div className="w-9 h-9 bg-slate-50 text-blue-900 rounded-lg flex items-center justify-center"><Users size={16} /></div>
                <h3 className="font-black text-xs text-slate-900 uppercase tracking-wider">Buku Kas & Operator TU</h3>
                <p className="text-[11px] text-slate-400 leading-relaxed font-medium">Pusat kontrol validasi iuran operasional, manajemen berkas induk dapodik, rilis master ujian, dan otorisasi siber beasiswa.</p>
              </div>
              <Link href="/portal/staff" className="w-full h-10 bg-blue-900 hover:bg-blue-950 text-white font-bold text-xs rounded-xl no-underline flex items-center justify-center border-none cursor-pointer transition-colors">
                Masuk Portal Staff
              </Link>
            </div>
          </div>
        </section>

        {/* ================= 5. WATERMARK GEDUNG & SAMBUTAN ================= */}
        <div className="relative bg-slate-50/30 overflow-hidden mt-4">
          <div 
            className="absolute inset-0 opacity-[0.05] bg-cover bg-center bg-no-repeat pointer-events-none mix-blend-overlay z-0"
            style={{ backgroundImage: "url('https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gedung%20sekolah.png-dYtt6Sr0v9UGWbhjza1vLoFliOdal9.jpeg')" }} 
          />

          <div className="relative z-10">
            {/* SAMBUTAN KEPALA SEKOLAH DINAMIS */}
            <section id="sambutan" className="py-16 bg-transparent">
              <div className="container mx-auto px-4 max-w-5xl space-y-12">
                <div className="grid grid-cols-1 md:grid-cols-12 gap-10 items-center bg-white/80 backdrop-blur-md p-6 md:p-8 rounded-3xl border border-slate-200/60 shadow-3xs">
                  <div className="md:col-span-4 flex justify-center">
                    <div className="relative w-52 h-64 rounded-2xl overflow-hidden shadow-md border-4 border-slate-100 bg-slate-200 shrink-0">
                      <Image src={fotoKepsek} alt={namaKepsek} fill className="object-cover" sizes="(max-width: 768px) 100vw, 33vw" />
                      <div className="absolute inset-x-0 bottom-0 bg-blue-950/90 p-3 text-center text-white border-t border-white/10">
                        <p className="font-bold text-[11px] tracking-wide truncate">{namaKepsek}</p>
                        <p className="text-[8px] font-black text-blue-400 uppercase tracking-widest mt-0.5">Kepala Sekolah</p>
                      </div>
                    </div>
                  </div>
                  <div className="md:col-span-8 space-y-4">
                    <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest block">Pengantar Satuan Pendidikan</span>
                    <h2 className="text-2xl font-black text-slate-950 tracking-tight uppercase">Sambutan Resmi Kepala Sekolah</h2>
                    <p className="text-xs md:text-sm text-slate-600 leading-relaxed text-justify font-medium italic">
                      "{sambutanKepsek}"
                    </p>
                    <div>
                      <p className="text-xs font-black text-slate-900 leading-none">{namaKepsek}</p>
                      <p className="text-[9px] text-slate-400 font-bold uppercase mt-1">Kepala Sekolah {namaSekolah}</p>
                    </div>
                  </div>
                </div>

                {/* LEGALITAS SEKOLAH */}
                <div className="p-6 bg-white/90 backdrop-blur-md border border-slate-200 rounded-2xl space-y-2.5 max-w-4xl mx-auto shadow-3xs">
                  <div className="flex items-center gap-1.5 text-slate-900 font-black uppercase tracking-wider text-[10px]">
                    <ShieldCheck className="w-4 h-4 text-blue-900" />
                    <span>Legitimasi Hukum & Independensi Satuan Lembaga</span>
                  </div>
                  <p className="text-[11px] md:text-xs leading-relaxed text-justify text-slate-500 font-medium">
                    {namaSekolah} terdaftar resmi di Kementerian Pendidikan Dasar dan Menengah dengan Nomor Pokok Sekolah Nasional <strong>NPSN: {npsn}</strong>. Sebagai lembaga formal penyelenggara layanan pendidikan tingkat menengah atas, sekolah ini berdiri tegak di atas asas independensi mandiri serta tidak memiliki keterikatan politik praktis apa pun dengan organisasi kemasyarakatan atau partai politik mana pun.
                  </p>
                </div>
              </div>
            </section>

            {/* METODE PENDIDIKAN */}
            <section id="kurikulum" className="py-16 bg-slate-100/40 border-t border-b border-slate-200/60 backdrop-blur-xs">
              <div className="container mx-auto px-4 max-w-5xl">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                  <div className="lg:col-span-4 space-y-3 sticky top-24 text-center lg:text-left">
                    <span className="text-[10px] font-black text-blue-900 uppercase tracking-widest block">Metode Pendidikan</span>
                    <h2 className="text-2xl font-extrabold text-slate-950 tracking-tight leading-tight">Fokus Penjaminan Mutu Karakter Siswa</h2>
                    <p className="text-xs text-slate-400 font-medium leading-relaxed">Tiga pilar pembiasaan fundamental harian yang kami terapkan untuk mencetak lulusan berdaya saing tinggi.</p>
                  </div>
                  <div className="lg:col-span-8 space-y-5">
                    <div className="bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-slate-200 flex gap-4 shadow-3xs">
                      <div className="w-7 h-7 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold text-xs shrink-0">01</div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-950 text-xs uppercase tracking-tight">Kurikulum Sains & Kompetensi Akademik</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed text-justify font-medium">Pendalaman komprehensif materi ujian akademik guna memaksimalkan kesiapan anak didik menembus target perguruan tinggi pilihan.</p>
                      </div>
                    </div>
                    <div className="bg-white p-5 rounded-2xl border-l-4 border-l-blue-900 border-y-border border-r-border flex gap-4 shadow-sm ring-4 ring-blue-900/5">
                      <div className="w-7 h-7 bg-blue-900 text-white rounded-lg flex items-center justify-center font-bold text-xs shrink-0">02</div>
                      <div className="space-y-1">
                        <h4 className="font-black text-blue-900 text-xs uppercase tracking-tight flex items-center gap-1.5">
                          <span>Pembiasaan Akhlak Islami Harian</span>
                          <span className="text-[8px] bg-blue-100 text-blue-900 px-1.5 py-0.5 rounded-full font-black font-mono">WAJIB</span>
                        </h4>
                        <p className="text-[11px] text-slate-900 leading-relaxed text-justify font-bold">
                          Mewajibkan seluruh siswa setiap hari membaca Al-Quran sebelum Kegiatan Belajar Mengajar (KBM) dimulai, ditunjang pembiasaan ibadah shalat berjamaah harian.
                        </p>
                      </div>
                    </div>
                    <div className="bg-white/90 backdrop-blur-xs p-5 rounded-2xl border border-slate-200 flex gap-4 shadow-3xs">
                      <div className="w-7 h-7 bg-blue-50 text-blue-900 rounded-lg flex items-center justify-center font-bold text-xs shrink-0">03</div>
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-950 text-xs uppercase tracking-tight">Kompetensi Kecakapan Digital</h4>
                        <p className="text-[11px] text-slate-500 leading-relaxed text-justify font-medium">Pelatihan dasar penguasaan software operasional serta pengenalan etika komunikasi siber guna menunjang produktivitas pengerjaan tugas sekolah.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* DOKUMENTASI & GALERI */}
            <section id="fasilitas" className="py-16 bg-transparent">
              <div className="container mx-auto px-4 max-w-6xl space-y-10">
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b pb-4 border-slate-200/60">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <span className="text-[10px] font-bold text-blue-900 uppercase tracking-widest block">Dokumentasi Instansi</span>
                    <h2 className="text-xl font-bold text-slate-950 tracking-tight flex items-center justify-center sm:justify-start gap-2">
                      <Camera size={20} className="text-blue-900" /> Galeri Aktivitas Keseharian Siswa
                    </h2>
                  </div>
                  <span className="text-xs text-slate-400 font-semibold italic">Potret dokumentasi lingkungan belajar {namaSekolah}</span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4.5">
                  {DOKUMENTASI_DEFAULT.map((item, index) => (
                    <div key={index} className="border border-slate-200 rounded-xl overflow-hidden bg-white/90 backdrop-blur-xs flex flex-col justify-between h-72 shadow-3xl hover:border-blue-500 hover:shadow-md transition-all duration-300">
                      <div className="relative w-full flex-1 bg-slate-50 overflow-hidden">
                        <Image src={item.image} alt={item.title} fill className="object-cover" sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 20vw" />
                      </div>
                      <div className="p-3.5 bg-white border-t border-slate-50 space-y-1">
                        <h4 className="font-bold text-[11px] text-slate-950 tracking-tight truncate">{item.title}</h4>
                        <p className="text-[10px] text-slate-400 font-medium leading-relaxed text-justify line-clamp-3">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </section>

            {/* WARTA & AGENDA */}
            <section id="berita" className="py-16 bg-slate-50/40 border-t border-slate-200/60 backdrop-blur-xs">
              <div className="container mx-auto px-4 max-w-5xl space-y-10">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
                  <div className="lg:col-span-7 space-y-5">
                    <div className="border-b border-slate-200 pb-3 flex items-center justify-between">
                      <h3 className="font-bold text-sm sm:text-base text-slate-950 flex items-center gap-2 uppercase tracking-tight">
                        <Calendar size={16} className="text-blue-900" /> Kabar Informasi Sekolah Terbaru
                      </h3>
                      <button className="text-[11px] font-bold text-blue-900 hover:underline bg-transparent border-none cursor-pointer">Lihat Arsip</button>
                    </div>
                    <div className="space-y-4">
                      <div className="bg-white/90 backdrop-blur-xs border border-slate-200 rounded-xl p-4.5 flex gap-4 items-start shadow-3xs group cursor-pointer hover:border-blue-500 transition-colors">
                        <div className="space-y-1 flex-1 min-w-0">
                          <span className="text-[8px] font-black text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded uppercase tracking-wider">AKADEMIK</span>
                          <h4 className="font-bold text-slate-950 text-xs sm:text-sm leading-tight truncate group-hover:text-blue-900 transition-colors">Persiapan Ujian Akhir Semester TA 2026/2027</h4>
                          <p className="text-[11px] text-slate-400 line-clamp-2 font-medium leading-relaxed text-justify">Himbauan kepada seluruh siswa untuk segera meninjau kesesuaian akumulasi rekam data absensi kehadiran...</p>
                        </div>
                      </div>
                      <div className="bg-white/90 backdrop-blur-xs border border-slate-200 rounded-xl p-4.5 flex gap-4 items-start shadow-3xs group cursor-pointer hover:border-blue-500 transition-colors">
                        <div className="space-y-1 flex-1 min-w-0">
                          <span className="text-[8px] font-black text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded uppercase tracking-wider">SPMB ONLINE</span>
                          <h4 className="font-bold text-slate-950 text-xs sm:text-sm leading-tight truncate group-hover:text-blue-900 transition-colors">Penerimaan Siswa Baru Jalur Online Gelombang Akhir Telah Dibuka</h4>
                          <p className="text-[11px] text-slate-400 line-clamp-2 font-medium leading-relaxed text-justify">Guna melengkapi sisa kuota ketersediaan kapasitas bangku pendaftaran reguler gelombang akhir ini...</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="lg:col-span-5 space-y-5">
                    <div className="border-b border-slate-200 pb-3">
                      <h3 className="font-bold text-sm sm:text-base text-slate-950 flex items-center gap-2 uppercase tracking-tight">
                        <Clock size={16} className="text-blue-900" /> Agenda & Kalender Kegiatan Harian
                      </h3>
                    </div>
                    <div className="space-y-3.5">
                      <div className="flex gap-4 items-center bg-white/90 backdrop-blur-xs p-3 rounded-xl border border-slate-200 shadow-3xs">
                        <div className="w-11 h-11 bg-blue-900 text-white rounded-lg flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-black leading-none">23</span>
                          <span className="text-[8px] font-bold uppercase tracking-wider mt-0.5">AUG</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className="text-xs font-bold text-slate-900 truncate">Rapat Pleno Wali Murid Semester Ganjil</h5>
                          <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1"><MapPin size={10} /> Aula Utama Lt. 2</p>
                        </div>
                      </div>
                      <div className="flex gap-4 items-center bg-white/90 backdrop-blur-xs p-3 rounded-xl border border-slate-200 shadow-3xs">
                        <div className="w-11 h-11 bg-blue-900 text-white rounded-lg flex flex-col items-center justify-center shrink-0">
                          <span className="text-xs font-black leading-none">05</span>
                          <span className="text-[8px] font-bold uppercase tracking-wider mt-0.5">SEP</span>
                        </div>
                        <div className="min-w-0 flex-1">
                          <h5 className="text-xs font-bold text-slate-900 truncate">Batas Akhir Penyerahan Berkas SPMB Fisik</h5>
                          <p className="text-[10px] text-slate-400 mt-0.5 flex items-center gap-1"><MapPin size={10} /> Loket Sekretariat TU</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          </div>
        </div>

      </main>

      <PublicFooter />
    </div>
  );
}