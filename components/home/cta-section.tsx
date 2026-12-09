'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { ArrowRight } from 'lucide-react';

export function CTASection() {
  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="container mx-auto px-4">
        <div className="relative overflow-hidden rounded-3xl p-8 lg:p-16 border border-gray-200 bg-blue-600">
          <div className="relative z-10 max-w-3xl mx-auto text-center">
            <div className="flex justify-center mb-6">
              <div className="relative w-20 h-20 rounded-2xl bg-white/20 flex items-center justify-center overflow-hidden">
                <Image
                  src="https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png"
                  alt="Logo SMA Cendekia Nusantara"
                  width={64}
                  height={64}
                  className="object-contain"
                />
              </div>
            </div>

            <h2 className="text-3xl lg:text-4xl font-bold mb-4 text-white">
              Bergabunglah Bersama SMA Cendekia Nusantara
            </h2>
            <p className="text-lg mb-8 max-w-xl mx-auto text-blue-50">
              Wujudkan masa depan cerah bersama kami. Pendaftaran siswa baru tahun ajaran 2026/2027 telah dibuka.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link href="/spmb">
                <Button size="lg" className="gap-2 h-12 px-8 bg-white text-blue-600 hover:bg-gray-100">
                  Daftar SPMB
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}