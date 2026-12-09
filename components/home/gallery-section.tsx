'use client';

import Image from 'next/image';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { X, ZoomIn, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';

const galleryImages = [
  { id: 1, src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/gedung%20sekolah.png-dYtt6Sr0v9UGWbhjza1vLoFliOdal9.jpeg', alt: 'Gedung SMA Cendekia Nusantara', title: 'Gedung Utama', category: 'Fasilitas' },
  { id: 2, src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/lab%20sekolah-Qy6e17pPzQQGKMjb8fnYaCBQVjMrEe.jpeg', alt: 'Laboratorium Komputer', title: 'Lab Komputer', category: 'Fasilitas' },
  { id: 3, src: 'https://hebbkx1anhila5yf.public.blob.vercel-storage.com/upacara-BNwS7A8ao768xQGMsq3SN7yOw5BNBR.jpeg', alt: 'Upacara Bendera', title: 'Upacara Bendera', category: 'Kegiatan' },
];

export function GallerySection() {
  const [selectedImage, setSelectedImage] = useState<number | null>(null);

  const openLightbox = (index: number) => setSelectedImage(index);
  const closeLightbox = () => setSelectedImage(null);
  
  const goToPrevious = () => selectedImage !== null && setSelectedImage(selectedImage === 0 ? galleryImages.length - 1 : selectedImage - 1);
  const goToNext = () => selectedImage !== null && setSelectedImage(selectedImage === galleryImages.length - 1 ? 0 : selectedImage + 1);

  return (
    <section className="py-20 bg-white relative overflow-hidden">
      <div className="container mx-auto px-4 relative z-10">
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            Dokumentasi Kegiatan SMA Cendekia Nusantara
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Lihat berbagai momen dan fasilitas yang ada di SMA Cendekia Nusantara
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {galleryImages.map((image, index) => (
            <div
              key={image.id}
              className="group relative aspect-[4/3] rounded-2xl overflow-hidden cursor-pointer border border-gray-200 bg-gray-50"
              onClick={() => openLightbox(index)}
            >
              <Image
                src={image.src}
                alt={image.alt}
                fill
                className="object-cover transition-transform duration-500 group-hover:scale-105"
              />
              {/* Overlay cerah */}
              <div className="absolute inset-0 bg-blue-600/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
              
              <div className="absolute inset-0 flex flex-col justify-end p-6 bg-gradient-to-t from-black/60 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300">
                <span className="text-xs font-medium text-blue-200 mb-1">{image.category}</span>
                <h3 className="text-lg font-semibold text-white">{image.title}</h3>
              </div>
              
              <div className="absolute top-4 right-4 p-2 rounded-full bg-white/90 shadow-sm opacity-0 group-hover:opacity-100 transition-opacity">
                <ZoomIn className="w-5 h-5 text-gray-900" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Lightbox dengan background putih bersih */}
      {selectedImage !== null && (
        <div className="fixed inset-0 z-50 bg-white/95 flex items-center justify-center p-4">
          <Button variant="ghost" className="absolute top-4 right-4" onClick={closeLightbox}><X className="w-8 h-8 text-gray-900" /></Button>
          <Button variant="ghost" className="absolute left-4 top-1/2" onClick={(e) => { e.stopPropagation(); goToPrevious(); }}><ChevronLeft className="w-8 h-8 text-gray-900" /></Button>
          <Button variant="ghost" className="absolute right-4 top-1/2" onClick={(e) => { e.stopPropagation(); goToNext(); }}><ChevronRight className="w-8 h-8 text-gray-900" /></Button>

          <div className="relative w-full max-w-5xl aspect-video" onClick={(e) => e.stopPropagation()}>
            <Image src={galleryImages[selectedImage].src} alt={galleryImages[selectedImage].alt} fill className="object-contain rounded-lg" />
            <div className="mt-4 text-center">
              <h3 className="text-xl font-bold text-gray-900">{galleryImages[selectedImage].title}</h3>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}