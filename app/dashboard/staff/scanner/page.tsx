'use client';
import { queryUsersApi } from '@/lib/users-client';
﻿

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  ArrowLeft, Camera, QrCode, AlertTriangle, CheckCircle, 
  Loader2, User, GraduationCap, Briefcase 
} from 'lucide-react';

interface ScannedProfile {
  id: string | number;
  name: string;
  code: string;
  type: 'STUDENT' | 'TEACHER';
  subText: string;
}

export default function StaffScannerPage() {
  const router = useRouter();
  const [isScanning, setIsScanning] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [scannedProfile, setScannedProfile] = useState<ScannedProfile | null>(null);
  const [processingScan, setProcessingScan] = useState(false);
  
  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);
  const scannerId = 'reader-container';

  useEffect(() => {
    return () => {
      if (html5QrCodeRef.current?.isScanning) {
        html5QrCodeRef.current.stop().catch(() => undefined);
      }
    };
  }, []);

  const startScanning = async () => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setScannedProfile(null);

    setIsScanning(true);

    setTimeout(async () => {
      try {
        if (!html5QrCodeRef.current) {
          html5QrCodeRef.current = new Html5Qrcode(scannerId);
        }

        const config = {
          fps: 10,
          qrbox: { width: 250, height: 250 },
          aspectRatio: 1.0,
        };

        await html5QrCodeRef.current.start(
          { facingMode: 'environment' },
          config,
          async (decodedText: string) => {
            if (html5QrCodeRef.current?.isScanning) {
              await html5QrCodeRef.current.stop().catch(() => undefined);
            }
            setIsScanning(false);
            await handleProcessScanResult(decodedText);
          },
          () => undefined
        );
      } catch (err: any) {
        setIsScanning(false);
        if (typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost') {
          setErrorMessage('Kamera HP memerlukan koneksi HTTPS.');
        } else {
          setErrorMessage(err.message || 'Gagal mengaktifkan kamera. Pastikan izin kamera sudah diberikan di browser.');
        }
      }
    }, 150);
  };

  const stopScanning = async () => {
    if (html5QrCodeRef.current?.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (err) {
        console.error(err);
      }
    }
    setIsScanning(false);
  };

  const handleProcessScanResult = async (scannedCode: string) => {
    setErrorMessage(null);
    setSuccessMessage(null);
    setProcessingScan(true);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scannedCode }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `QR Code "${scannedCode}" tidak terdaftar di sistem sekolah.`);
      }

      if (typeof window !== 'undefined' && window.speechSynthesis && json.profile?.name) {
        window.speechSynthesis.cancel();
        const msg = new SpeechSynthesisUtterance(`${json.profile.name}, Hadir`);
        msg.lang = 'id-ID';
        msg.rate = 1.0;
        window.speechSynthesis.speak(msg);
      }

      setScannedProfile(json.profile);
      setSuccessMessage(json.message);
    } catch (err: any) {
      setErrorMessage(err.message || 'Gagal memproses QR Code.');
    } finally {
      setProcessingScan(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal text-left">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      ` }} />

      <div className="max-w-md mx-auto space-y-4">
        <div className="space-y-1 text-left">
          <Link
            href="/dashboard/staff"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-slate-950 transition-colors mb-3 bg-white border border-slate-200/60 h-8 px-4 rounded-lg shadow-3xs text-decoration-none"
          >
            <ArrowLeft className="w-3 h-3" />
            <span>Kembali ke Dashboard</span>
          </Link>
          <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
            <QrCode className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Scanner Terpadu (Siswa & Guru)
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Arahkan kamera ke QR Kartu Pelajar atau Kartu Guru. Presensi harian akan langsung tercatat otomatis.
          </p>
        </div>

        {typeof window !== 'undefined' && window.location.protocol !== 'https:' && window.location.hostname !== 'localhost' && (
          <div className="p-3.5 bg-amber-50 border border-amber-100 rounded-xl flex items-start gap-2.5 text-xs text-amber-800 font-normal text-left shadow-3xs">
            <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
            <div>
              <p className="m-0 text-amber-900 font-medium">Peringatan Akses Kamera</p>
              <p className="m-0 leading-relaxed text-slate-500">Akses kamera browser HP memerlukan protokol terenkripsi HTTPS.</p>
            </div>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-rose-50 border border-rose-100 text-rose-700 text-xs rounded-xl text-center shadow-3xs">
            {errorMessage}
          </div>
        )}

        {successMessage && (
          <div className="p-3 bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs rounded-xl text-center shadow-3xs flex items-center justify-center gap-2">
            <CheckCircle className="w-4 h-4 shrink-0 text-emerald-600" />
            <span>{successMessage}</span>
          </div>
        )}

        <div className="bg-white border border-slate-200/60 rounded-2xl overflow-hidden shadow-3xs p-4 space-y-4">
          <div
            id={scannerId}
            className={`w-full overflow-hidden rounded-xl bg-slate-950 aspect-square border border-slate-900 ${isScanning ? 'block' : 'hidden'}`}
          />

          {!isScanning && (
            <div className="w-full aspect-square bg-slate-50/50 rounded-xl flex flex-col items-center justify-center text-slate-400 p-6 text-center space-y-2.5 border border-slate-200/60">
              <div className="p-3 bg-white rounded-xl border border-slate-200/60 text-slate-400 shadow-3xs">
                {processingScan ? <Loader2 className="w-6 h-6 animate-spin text-blue-600" /> : <Camera className="w-6 h-6 stroke-[1.5]" />}
              </div>
              <p className="text-xs text-slate-700 m-0 font-medium">
                {processingScan ? 'Memproses Hasil Scan...' : 'Kamera Scanner Nonaktif'}
              </p>
              <p className="text-[11px] text-slate-400 leading-relaxed m-0 max-w-[260px]">
                Klik tombol di bawah untuk mulai memindai QR Kartu Pelajar atau Kartu Identitas Guru.
              </p>
            </div>
          )}

          <button
            type="button"
            onClick={isScanning ? stopScanning : startScanning}
            disabled={processingScan}
            className={`w-full h-10 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 border-none cursor-pointer shadow-3xs transition-colors ${
              isScanning ? 'bg-slate-800 hover:bg-slate-900 text-white' : 'bg-slate-950 hover:bg-slate-800 text-white'
            }`}
          >
            {isScanning ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Matikan Kamera</span>
              </>
            ) : (
              <>
                <Camera className="w-3.5 h-3.5" />
                <span>Aktifkan Scanner Kamera</span>
              </>
            )}
          </button>
        </div>

        {scannedProfile && (
          <div className="bg-white border border-slate-200/60 rounded-2xl p-4 shadow-3xs space-y-2 text-left animate-in fade-in">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2">
              <h3 className="text-[10px] text-slate-400 uppercase tracking-wide flex items-center gap-1.5 m-0 font-medium">
                <User className="w-3.5 h-3.5 text-slate-400" /> Data Terbaca
              </h3>
              <span className={`text-[9px] px-2 py-0.5 rounded-full font-medium flex items-center gap-1 uppercase ${
                scannedProfile.type === 'STUDENT' ? 'bg-blue-50 text-blue-700 border border-blue-200/60' : 'bg-amber-50 text-amber-800 border border-amber-200/60'
              }`}>
                {scannedProfile.type === 'STUDENT' ? <GraduationCap size={11} /> : <Briefcase size={11} />}
                {scannedProfile.type === 'STUDENT' ? 'Siswa' : 'Guru / Staf'}
              </span>
            </div>
            
            <div className="text-xs space-y-1 text-slate-600">
              <p className="m-0 font-bold text-slate-900 uppercase text-sm">{scannedProfile.name}</p>
              <p className="m-0 text-slate-500 font-medium">{scannedProfile.subText}</p>
              <p className="m-0 font-mono text-[11px] text-slate-400 mt-1">ID/NIP/NISN: {scannedProfile.code}</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}