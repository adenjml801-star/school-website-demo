'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight, Sparkles, GraduationCap, Users, Shield } from 'lucide-react';

export function HeroSection() {
  return (
    <section className="relative min-h-screen flex items-center overflow-hidden">

      {/* Background */}
      <div className="absolute inset-0">
        <Image
          src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gedung%20sekolah.png-dYtt6Sr0v9UGWbhjza1vLoFliOdal9.jpeg"
          alt="SMA Cendekia Nusantara"
          fill
          priority
          className="object-cover"
        />

        <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-blue-50/70" />
      </div>

      {/* Content */}
      <div className="container mx-auto px-4 relative z-10">
        <div className="max-w-4xl">

          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-100 text-blue-700 text-sm font-medium mb-6 border border-blue-200">
            <Sparkles className="w-4 h-4" />
            <span>SPMB Tahun Ajaran 2026/2027 Telah Dibuka</span>
          </div>

          {/* Title */}
          <h1 className="text-5xl md:text-6xl lg:text-7xl font-bold text-gray-900 leading-tight mb-6">
            Selamat Datang di
            <span className="block text-blue-600">
              SMA Cendekia Nusantara
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg md:text-xl text-gray-700 leading-relaxed max-w-2xl mb-10">
            Sekolah modern yang mengutamakan karakter, disiplin,
            prestasi akademik, dan penguasaan teknologi untuk
            mencetak generasi unggul yang siap menghadapi masa depan.
          </p>

          {/* Buttons */}
          <div className="flex flex-wrap gap-4 mb-12">

            <Link href="/portal/student">
              <Button
                size="lg"
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                Portal Student
              </Button>
            </Link>

            <Link href="/portal/teacher">
              <Button
                size="lg"
                variant="outline"
              >
                Portal teacher
              </Button>
            </Link>

            <Link href="/portal/staff">
              <Button
                size="lg"
                variant="outline"
              >
                Portal staff
              </Button>
            </Link>

            <Link href="/spmb">
              <Button
                size="lg"
                className="bg-green-600 hover:bg-green-700 text-white"
              >
                Daftar SPMB
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </Link>

          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border shadow-sm">
              <div className="text-3xl font-bold text-blue-600">
                1200+
              </div>
              <div className="text-sm text-gray-600">
                Siswa Aktif
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border shadow-sm">
              <div className="text-3xl font-bold text-blue-600">
                80+
              </div>
              <div className="text-sm text-gray-600">
                Guru Profesional
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border shadow-sm">
              <div className="text-3xl font-bold text-blue-600">
                25+
              </div>
              <div className="text-sm text-gray-600">
                Kelas Aktif
              </div>
            </div>

            <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-5 border shadow-sm">
              <div className="text-3xl font-bold text-blue-600">
                15+
              </div>
              <div className="text-sm text-gray-600">
                Tahun Berdiri
              </div>
            </div>

          </div>

        </div>
      </div>

      {/* Floating Cards */}
      <div className="hidden xl:block absolute right-10 top-1/2 -translate-y-1/2 z-10 space-y-4">

        <div className="bg-white rounded-2xl shadow-xl p-5 w-64 border">
          <div className="flex items-center gap-3">
            <GraduationCap className="w-10 h-10 text-blue-600" />
            <div>
              <h3 className="font-semibold">Portal Student</h3>
              <p className="text-sm text-gray-500">
                Absensi QR & Dashboard
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-5 w-64 border">
          <div className="flex items-center gap-3">
            <Users className="w-10 h-10 text-green-600" />
            <div>
              <h3 className="font-semibold">Portal Guru</h3>
              <p className="text-sm text-gray-500">
                Kelola Tugas & Nilai
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-xl p-5 w-64 border">
          <div className="flex items-center gap-3">
            <Shield className="w-10 h-10 text-red-600" />
            <div>
              <h3 className="font-semibold">Portal Admin</h3>
              <p className="text-sm text-gray-500">
                Scan QR Kehadiran
              </p>
            </div>
          </div>
        </div>

      </div>

    </section>
  );
}