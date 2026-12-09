'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Button } from '@/components/ui/button';
import { Menu, X, Users, Home, FileText, GraduationCap, ShieldCheck } from 'lucide-react';

const navLinks = [
  { href: '/', label: 'Beranda', icon: Home },
  { href: '/spmb', label: 'SPMB 2026', icon: FileText },
];

export function PublicNavbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [school, setSchool] = useState<{ nama_sekolah?: string; logo_url?: string } | null>(null);

  useEffect(() => {
    async function loadSchoolBranding() {
      try {
        const { data } = await supabase
          .from('school_settings')
          .select('nama_sekolah, logo_url')
          .eq('id', 1)
          .maybeSingle();

        if (data) setSchool(data);
      } catch (err) {
        console.error('Error load navbar branding:', err);
      }
    }
    loadSchoolBranding();
  }, []);

  const logoSrc = school?.logo_url || '/logo/logo.png';
  const namaSekolah = school?.nama_sekolah || 'SMA CENDEKIA NUSANTARA';

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-slate-100 shadow-sm" style={{ fontFamily: 'Arial, sans-serif' }}>
      <div className="container mx-auto px-4 max-w-6xl">
        <div className="flex items-center justify-between h-16 lg:h-20">
          
          {/* Logo Branding Dinamis */}
          <Link href="/" className="flex items-center gap-3 group no-underline">
            <div className="relative flex items-center justify-center w-11 h-11 bg-white rounded-xl shadow-xs border border-slate-100 overflow-hidden transition-all duration-300">
              <Image
                src={logoSrc}
                alt={namaSekolah}
                width={36}
                height={36}
                className="object-contain group-hover:scale-105 transition-transform"
                unoptimized
              />
            </div>
            <div>
              <h1 className="text-sm font-black tracking-tight text-slate-800 leading-none m-0 uppercase">{namaSekolah}</h1>
              <p className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mt-1 m-0">Management Portal</p>
            </div>
          </Link>

          {/* Desktop Links */}
          <nav className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="px-4 py-2 text-xs font-normal uppercase tracking-wider text-slate-500 hover:text-slate-800 rounded-lg transition-colors hover:bg-slate-50 no-underline"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          {/* Tombol Akses Portal */}
          <div className="hidden md:flex items-center gap-2">
            <Link href="/portal/student">
              <Button variant="outline" size="sm" className="gap-1.5 font-bold text-xs rounded-xl border-slate-200 h-9 px-3 hover:bg-slate-50 text-slate-600 cursor-pointer">
                <Users className="w-3.5 h-3.5 text-slate-400" />
                Portal Murid
              </Button>
            </Link>
            
            <Link href="/portal/teacher">
              <Button variant="outline" size="sm" className="gap-1.5 font-bold text-xs rounded-xl border-slate-200 h-9 px-3 hover:bg-slate-50 text-slate-600 cursor-pointer">
                <GraduationCap className="w-3.5 h-3.5 text-slate-400" />
                Portal Guru
              </Button>
            </Link>

            <Link href="/portal/staff">
              <Button variant="outline" size="sm" className="gap-1.5 font-bold text-xs rounded-xl border-slate-200 h-9 px-3 hover:bg-slate-50 text-slate-600 cursor-pointer">
                <ShieldCheck className="w-3.5 h-3.5 text-slate-400" />
                Portal Staff
              </Button>
            </Link>
          </div>

          {/* Mobile Collapse Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden border-none text-slate-600 bg-transparent cursor-pointer"
            onClick={() => setIsOpen(!isOpen)}
          >
            {isOpen ? <X size={20} /> : <Menu size={20} />}
          </Button>
        </div>

        {/* Mobile Menu Dropdown */}
        {isOpen && (
          <div className="md:hidden py-3 border-t border-slate-100">
            <nav className="flex flex-col gap-0.5">
              {navLinks.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-normal text-slate-600 hover:text-slate-900 hover:bg-slate-50 rounded-lg no-underline"
                  onClick={() => setIsOpen(false)}
                >
                  <link.icon className="w-4 h-4 text-slate-400" />
                  {link.label}
                </Link>
              ))}
              
              <div className="flex flex-col gap-2 mt-2 pt-3 border-t border-slate-100 px-4">
                <Link href="/portal/student" onClick={() => setIsOpen(false)} className="no-underline">
                  <Button variant="outline" className="w-full font-bold text-xs rounded-xl h-10">
                    Portal Murid
                  </Button>
                </Link>
                <Link href="/portal/teacher" onClick={() => setIsOpen(false)} className="no-underline">
                  <Button variant="outline" className="w-full font-bold text-xs rounded-xl h-10">
                    Portal Guru
                  </Button>
                </Link>
                <Link href="/portal/staff" onClick={() => setIsOpen(false)} className="no-underline">
                  <Button variant="outline" className="w-full font-bold text-xs rounded-xl h-10">
                    Portal Staff
                  </Button>
                </Link>
              </div>
            </nav>
          </div>
        )}
      </div>
    </header>
  );
}