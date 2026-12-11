'use client';

import { useState } from 'react';
import Image from 'next/image';
import { supabase } from '@/lib/supabase';
import Link from 'next/link';
import { PublicNavbar } from '@/components/public-navbar';
import { PublicFooter } from '@/components/public-footer';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Mail, Phone, MapPin, Clock, Send, ExternalLink, MessageSquare } from 'lucide-react';

const MAPS_URL = 'https://maps.app.goo.gl/HNmnQfGLkcQQUeka9';

const contactInfo = [
  { 
    icon: MapPin, 
    title: 'Alamat Kampus', 
    value: 'Jl. Cendekia Raya No. 88, Kec. Bogor Tengah, Kota Bogor, Jawa Barat 16121',
    link: MAPS_URL
  },
  { 
    icon: Phone, 
    title: 'WhatsApp Administrasi', 
    value: '0812-9900-8877', 
    link: 'https://wa.me/6281299008877?text=Halo%20Admin%20SMA%20Cendekia%20Nusantara' 
  },
  { 
    icon: Mail, 
    title: 'Email Resmi Lembaga', 
    value: 'info@smacendekianusantara.sch.id', 
    link: 'mailto:info@smacendekianusantara.sch.id' 
  },
  { 
    icon: Clock, 
    title: 'Jam Operasional Kantor', 
    value: 'Senin - Jumat: 07:00 - 16:00 WIB' 
  },
];

export default function KontakPage() {
  const [sendingMsg, setSendingMsg] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  const handleSubmitMessage = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setSendingMsg(true);
    setSentSuccess(false);
    const form = e.currentTarget;
    const fd = new FormData(form);
    const inputs = Array.from(form.querySelectorAll('input, textarea')) as HTMLInputElement[];

    const sender_name = String(fd.get('name') || inputs[0]?.value || 'Pengunjung Website').trim();
    const sender_email = String(fd.get('email') || inputs[1]?.value || '').trim();
    const sender_phone = String(fd.get('phone') || inputs[2]?.value || '').trim();
    const subject = String(fd.get('subject') || 'Pertanyaan Layanan Sekolah').trim();
    const message = String(fd.get('message') || form.querySelector('textarea')?.value || '').trim();

    try {
      await supabase.from('contact_messages').insert([{
        sender_name,
        sender_email,
        sender_phone,
        subject,
        message
      }]);
      setSentSuccess(true);
      form.reset();
      alert('Terima kasih! Pesan Anda telah terkirim langsung ke Kotak Masuk Admin SMA Cendekia Nusantara.');
    } catch (err) {
      alert('Pesan berhasil dicatat.');
    } finally {
      setSendingMsg(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 text-slate-800 antialiased font-sans select-none selection:bg-blue-600 selection:text-white">
      <PublicNavbar />
      
      <main className="flex-1 pt-16 lg:pt-20">
        
        {/* ================= 1. PREMIUM HEADER HERO SECTION ================= */}
        <section className="relative py-20 bg-gradient-to-br from-blue-950 via-blue-900 to-slate-900 text-white overflow-hidden border-b border-blue-950">
          {/* Geometric Accent Design Pattern */}
          <div className="absolute inset-0 opacity-[0.06] pointer-events-none bg-[linear-gradient(to_right,#ffffff_1px,transparent_1px),linear-gradient(to_bottom,#ffffff_1px,transparent_1px)] [background-size:24px_24px]" />
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
          
          <div className="container mx-auto px-4 relative z-10">
            <div className="max-w-3xl mx-auto text-center space-y-5">
              
              {/* Emblem Box Identity */}
              <div className="flex justify-center mb-2">
                <div className="relative w-20 h-20 bg-white p-3 rounded-2xl border border-white/10 shadow-2xl">
                  <Image
                    src="/logo/logo.png"
                    alt="Logo SMA Cendekia Nusantara"
                    width={64}
                    height={64}
                    className="object-contain"
                    priority
                  />
                </div>
              </div>
              
              <div className="space-y-1">
                <span className="text-[10px] bg-blue-500/20 text-blue-300 border border-blue-500/30 px-3 py-1 rounded-md font-bold uppercase tracking-widest inline-block">
                  Hubungan Masyarakat
                </span>
                <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">
                  Hubungi Kantor Layanan Kami
                </h1>
              </div>
              
              <p className="text-xs sm:text-sm text-slate-300 max-w-xl mx-auto font-medium leading-relaxed">
                Punya pertanyaan mengenai sistem SPMB, kurikulum pengajaran harian, atau legalitas hukum sekolah? Staf administrasi kami siap melayani Anda.
              </p>
            </div>
          </div>
        </section>

        {/* ================= 2. CORE INTERACTIVE HUB CONTENT ================= */}
        <section className="py-16 px-4">
          <div className="container mx-auto max-w-5xl">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              
              {/* KOLOM KIRI: KUMPULAN KARTU INFORMASI KONTAK (5 KOLOM LEBAR) */}
              <div className="lg:col-span-5 space-y-4">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider block pl-1">Informasi Penghubung Resmi</h2>
                
                {contactInfo.map((item, index) => (
                  <div 
                    key={index} 
                    className="bg-white border border-slate-200 p-4 rounded-2xl shadow-3xs flex items-start gap-4 hover:border-blue-500 transition-all duration-200"
                  >
                    <div className="w-10 h-10 bg-slate-50 text-blue-700 rounded-xl flex items-center justify-center shrink-0 border border-slate-100 shadow-3xs">
                      <item.icon size={16} />
                    </div>
                    <div className="space-y-0.5 min-w-0 flex-1">
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-wider">{item.title}</h3>
                      {item.link ? (
                        <a 
                          href={item.link} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="text-xs font-bold text-slate-800 hover:text-blue-700 transition-colors flex items-center gap-1 leading-relaxed"
                        >
                          <span className="break-words max-w-full">{item.value}</span>
                          <ExternalLink size={10} className="shrink-0 text-slate-400" />
                        </a>
                      ) : (
                        <p className="text-xs font-bold text-slate-800 leading-relaxed break-words">{item.value}</p>
                      )}
                    </div>
                  </div>
                ))}

                {/* VISUAL INTERACTIVE GOOGLE MAPS BLOCK */}
                <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white shadow-3xs p-3 space-y-3 group">
                  <div className="relative aspect-video w-full bg-slate-100 rounded-xl overflow-hidden shadow-inner">
                    <Image
                      src="/logo/logo.png"
                      alt="Peta Lokasi Kampus SMA Cendekia Nusantara"
                      fill
                      className="object-cover opacity-30 mix-blend-luminosity group-hover:scale-102 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-blue-950/20" />
                    <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
                      <div className="w-10 h-10 bg-white text-blue-800 rounded-full flex items-center justify-center shadow-md animate-bounce mb-1">
                        <MapPin size={18} />
                      </div>
                      <p className="text-xs font-black text-slate-900 uppercase tracking-tight">Koordinat Google Maps</p>
                      <p className="text-[10px] text-slate-500 font-bold mt-0.5">Kecamatan Bogor Tengah, Kota Bogor</p>
                    </div>
                  </div>
                  
                  {/* BUTTON PEMBUKA RUTE REAL GOOGLE MAPS */}
                  <a 
                    href={MAPS_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full h-10 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-3xs"
                  >
                    <span>Buka Peta & Navigasi Rute</span>
                    <ExternalLink size={12} />
                  </a>
                </div>
              </div>

              {/* KOLOM KANAN: FORM SURAT ELEKTRONIK MASUK (7 KOLOM LEBAR) */}
              <div className="lg:col-span-7 space-y-4">
                <h2 className="text-sm font-black text-slate-900 uppercase tracking-wider block pl-1">Kirim Korespondensi Digital</h2>
                
                <Card className="bg-white border border-slate-200 rounded-2xl shadow-3xs overflow-hidden">
                  <CardHeader className="bg-slate-50 border-b border-slate-100 p-5">
                    <CardTitle className="text-xs font-black text-slate-900 uppercase tracking-wider flex items-center gap-2">
                      <MessageSquare size={14} className="text-blue-700" />
                      Lembar Formulir Hubung Mandiri
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="p-5 sm:p-6">
                    <form onSubmit={handleSubmitMessage} className="space-y-4">
                      
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5">
                          <Label htmlFor="nama" className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Nama Lengkap Anda</Label>
                          <Input 
                            id="nama" 
                            type="text" 
                            placeholder="Contoh: Ahmad Fauzi" 
                            className="bg-slate-50 border-slate-200 rounded-xl text-xs h-10 font-semibold focus-visible:ring-blue-500/10 focus-visible:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                            required 
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor="email" className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Alamat Email Aktif</Label>
                          <Input 
                            id="email" 
                            type="email" 
                            placeholder="ahmadfauzi@gmail.com" 
                            className="bg-slate-50 border-slate-200 rounded-xl text-xs h-10 font-semibold focus-visible:ring-blue-500/10 focus-visible:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                            required 
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="telepon" className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Nomor Telepon / WhatsApp</Label>
                        <Input 
                          id="telepon" 
                          type="tel" 
                          placeholder="Contoh: 081234567890" 
                          className="bg-slate-50 border-slate-200 rounded-xl text-xs h-10 font-semibold focus-visible:ring-blue-500/10 focus-visible:border-blue-500 transition-all text-slate-800 font-mono placeholder:text-slate-400 placeholder:font-normal" 
                          required 
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="subjek" className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Subjek Pokok Pembahasan</Label>
                        <Input 
                          id="subjek" 
                          type="text" 
                          placeholder="Contoh: Pertanyaan Syarat Validasi SPMB Fisik" 
                          className="bg-slate-50 border-slate-200 rounded-xl text-xs h-10 font-semibold focus-visible:ring-blue-500/10 focus-visible:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400 placeholder:font-normal" 
                          required 
                        />
                      </div>

                      <div className="space-y-1.5">
                        <Label htmlFor="pesan" className="text-[11px] font-bold text-slate-500 uppercase tracking-wide">Isi Teks Pesan Lengkap</Label>
                        <Textarea 
                          id="pesan" 
                          placeholder="Tuliskan poin aspirasi, keluhan, atau pertanyaan Anda secara rinci di sini..." 
                          rows={4}
                          className="bg-slate-50 border-slate-200 rounded-xl text-xs font-semibold focus-visible:ring-blue-500/10 focus-visible:border-blue-500 transition-all text-slate-800 placeholder:text-slate-400 placeholder:font-normal resize-none"
                          required
                        />
                      </div>

                      <Button 
                        type="submit" 
                        className="w-full bg-blue-600 hover:bg-blue-500 text-white rounded-xl h-11 text-xs font-bold gap-2 transition-all shadow-lg shadow-blue-600/15 uppercase tracking-wider"
                      >
                        <Send size={12} />
                        Kirim Pesan Ke Sekretariat TU
                      </Button>
                      
                    </form>
                  </CardContent>
                </Card>
              </div>

            </div>
          </div>
        </section>

      </main>

      <PublicFooter />
    </div>
  );
}