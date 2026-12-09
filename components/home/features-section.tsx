'use client';

import { Card, CardContent } from '@/components/ui/card';
import { QrCode, Calendar, FileText, BarChart3, Shield, Clock } from 'lucide-react';

const features = [
  { icon: QrCode, title: 'Absensi QR Code', description: 'Sistem absensi modern menggunakan QR code untuk siswa dan guru yang cepat dan akurat.' },
  { icon: Calendar, title: 'Jadwal Digital', description: 'Akses jadwal pelajaran dan kegiatan sekolah secara real-time melalui dashboard.' },
  { icon: FileText, title: 'Tugas Online', description: 'Guru dapat memberikan dan mengelola tugas secara online dengan mudah.' },
  { icon: BarChart3, title: 'Analitik Lengkap', description: 'Dashboard analitik untuk memantau performa siswa dan statistik kehadiran.' },
  { icon: Shield, title: 'Keamanan Data', description: 'Sistem keamanan terpercaya untuk melindungi data siswa dan sekolah.' },
  { icon: Clock, title: 'Akses 24/7', description: 'Akses portal kapan saja dan di mana saja melalui perangkat apapun.' }
];

export function FeaturesSection() {
  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="max-w-2xl mx-auto text-center mb-16">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            Fitur Unggulan Sistem Manajemen
          </h2>
          <p className="text-lg text-gray-600">
            Platform digital terintegrasi untuk mendukung kegiatan belajar mengajar yang efektif dan efisien.
          </p>
        </div>

        {/* Features Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, index) => (
            <Card 
              key={index}
              className="group border-gray-200 bg-white hover:border-blue-500 hover:shadow-lg transition-all duration-300"
            >
              <CardContent className="p-6">
                {/* Icon dengan background biru muda */}
                <div className="flex items-center justify-center w-12 h-12 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors mb-4">
                  <feature.icon className="w-6 h-6" />
                </div>

                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {feature.title}
                </h3>
                <p className="text-gray-600 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}