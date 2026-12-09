'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import { Mail, Phone, MapPin } from 'lucide-react';

export function PublicFooter() {
  const [school, setSchool] = useState<any>(null);

  useEffect(() => {
    async function loadFooterData() {
      try {
        const { data } = await supabase
          .from('school_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();

        if (data) setSchool(data);
      } catch (err) {
        console.error('Error load footer data:', err);
      }
    }
    loadFooterData();
  }, []);

  const logoSrc = school?.logo_url || '/logo/logo.png';
  const namaSekolah = school?.nama_sekolah || 'SMA CENDEKIA NUSANTARA';
  const alamat = school?.alamat_sekolah || 'Jl. Cendekia Raya No. 88, Kota Bogor, Jawa Barat 16121';
  const telepon = school?.telepon || '0812-9900-8877';
  const email = school?.email || 'info@smacendekianusantara.sch.id';
  const cleanPhone = telepon.replace(/[^0-9]/g, '');

  return (
    <footer className="bg-blue-950 text-slate-200 border-t border-blue-900 font-sans">
      <div className="container mx-auto px-4 py-12 lg:py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-12">
          
          {/* Info Sekolah Dinamis */}
          <div className="lg:col-span-1 text-left">
            <Link href="/" className="flex items-center gap-3 mb-4 group no-underline">
              <div className="relative flex items-center justify-center w-14 h-14 rounded-lg overflow-hidden bg-white p-1">
                <Image
                  src={logoSrc}
                  alt={namaSekolah}
                  width={56}
                  height={56}
                  className="object-contain"
                  unoptimized
                />
              </div>
              <div>
                <h3 className="font-bold text-base text-white m-0 uppercase tracking-tight">{namaSekolah}</h3>
                <p className="text-xs text-slate-400 m-0">Sistem Manajemen Sekolah</p>
              </div>
            </Link>
            <p className="text-xs text-slate-400 leading-relaxed m-0">
              Sekolah Islami di Bogor yang fokus pada pembentukan karakter, disiplin, dan prestasi akademik. Mencetak generasi unggul yang siap menghadapi tantangan masa depan.
            </p>
          </div>

          {/* Tautan Cepat */}
          <div className="text-left">
            <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-white">Tautan Cepat</h4>
            <ul className="space-y-3 list-none p-0 m-0">
              {[
                { href: '/profil', label: 'Profil Sekolah' },
                { href: '/spmb', label: 'SPMB 2026' },
                { href: '/#fasilitas', label: 'Galeri & Fasilitas' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-xs text-slate-400 hover:text-white transition-colors no-underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Portal Akses */}
          <div className="text-left">
            <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-white">Portal Aplikasi</h4>
            <ul className="space-y-3 list-none p-0 m-0">
              {[
                { href: '/portal/student', label: 'Portal Siswa Mandiri' },
                { href: '/portal/teacher', label: 'Portal E-Rapor Guru' },
                { href: '/portal/staff', label: 'Portal Staff Operator TU' },
              ].map((link) => (
                <li key={link.href}>
                  <Link href={link.href} className="text-xs text-slate-400 hover:text-white transition-colors no-underline">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Kontak & Alamat Real */}
          <div className="text-left">
            <h4 className="text-xs font-bold uppercase tracking-wider mb-4 text-white">Kontak Resmi</h4>
            <ul className="space-y-3 list-none p-0 m-0 text-xs">
              <li className="flex items-start gap-3">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0 text-amber-400" />
                <span className="text-slate-400 leading-relaxed">{alamat}</span>
              </li>
              <li className="flex items-center gap-3">
                <Phone className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="text-slate-400 font-mono">{telepon}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4 shrink-0 text-amber-400" />
                <span className="text-slate-400">{email}</span>
              </li>
            </ul>

            {/* Social Media Links Dinamis */}
            <div className="flex items-center gap-3 mt-6">
              <a
                href={`https://wa.me/${cleanPhone}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-900 hover:bg-amber-500 hover:text-slate-950 text-white transition-colors"
                aria-label="WhatsApp"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
                </svg>
              </a>
              <a
                href="https://instagram.com/smacendekianusantara.id"
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-900 hover:bg-amber-500 hover:text-slate-950 text-white transition-colors"
                aria-label="Instagram"
              >
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z"/>
                </svg>
              </a>
            </div>
          </div>

        </div>

        {/* Bottom */}
        <div className="border-t border-blue-900 mt-12 pt-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-xs text-slate-400 m-0">
              &copy; {new Date().getFullYear()} {namaSekolah}. Hak Cipta Dilindungi.
            </p>
            <div className="flex items-center gap-6">
              <Link href="#" className="text-xs text-slate-400 hover:text-white transition-colors no-underline">
                Kebijakan Privasi
              </Link>
              <Link href="#" className="text-xs text-slate-400 hover:text-white transition-colors no-underline">
                Syarat & Ketentuan
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}