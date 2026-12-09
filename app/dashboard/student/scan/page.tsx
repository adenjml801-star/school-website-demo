'use client';

import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';
import { supabase } from '@/lib/supabase';
import { Camera, CheckCircle2, AlertCircle, RefreshCw, ArrowLeft, Loader2 } from 'lucide-react';
import Link from 'next/link';

export default function StudentScanPage() {
  const [scanResult, setScanResult] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Inisialisasi Scanner Kamera
    const scanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        aspectRatio: 1.0
      },
      /* verbose= */ false
    );

    scanner.render(onScanSuccess, onScanFailure);

    function onScanSuccess(decodedText: string) {
      scanner.clear(); // Hentikan kamera setelah berhasil scan
      setScanResult(decodedText);
      handleProcessAttendance(decodedText);
    }

    function onScanFailure(error: any) {
      // Mengabaikan error frame biasa saat belum menemukan QR
    }

    return () => {
      scanner.clear().catch(err => console.error(err));
    };
  }, []);

  // PROSES ABSENSI KE SUPABASE
  const handleProcessAttendance = async (qrData: string) => {
    setLoading(true);
    setStatusMessage(null);

    try {
      // 1. CARI ID SISWA AKTIF DARI SUPABASE AUTH ATAU LOCALSTORAGE
      let studentId: string | null = null;

      const { data: { user } } = await supabase.auth.getUser();
      if (user?.id) {
        studentId = user.id;
      } else {
        // Cek fallback data simpanan login di browser
        const savedStudent = localStorage.getItem('student') || localStorage.getItem('user');
        if (savedStudent) {
          try {
            const parsed = JSON.parse(savedStudent);
            studentId = parsed?.id || parsed?.student_id || null;
          } catch (e) {
            studentId = savedStudent;
          }
        } else {
          studentId = localStorage.getItem('student_id') || localStorage.getItem('user_id');
        }
      }

      // Validasi ketat jika sesi tidak terdeteksi
      if (!studentId || studentId === 'ID_SISWA_AKTIF') {
        throw new Error('Sesi akun siswa tidak terdeteksi. Silakan keluar dan login kembali!');
      }

      // 2. Simpan ke tabel presensi
      const { error } = await supabase
        .from('student_attendance')
        .insert([
          {
            student_id: studentId,
            qr_payload: qrData,
            status: 'HADIR',
            scanned_at: new Date().toISOString(),
          }
        ]);

      if (error) throw error;

      setStatusMessage({
        type: 'success',
        text: `Presensi Berhasil! Terdeteksi di lokasi: ${qrData}`
      });
    } catch (err: any) {
      setStatusMessage({
        type: 'error',
        text: `Gagal mencatat presensi: ${err.message || 'QR Code tidak valid!'}`
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 flex flex-col items-center justify-center font-sans">
      <div className="w-full max-w-md bg-slate-800 rounded-3xl p-6 border border-slate-700 shadow-2xl space-y-5">
        
        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-700 pb-4">
          <Link href="/dashboard/student" className="p-2 bg-slate-700 hover:bg-slate-600 rounded-xl text-slate-300">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-sm font-bold tracking-wide flex items-center gap-2 m-0">
            <Camera className="text-amber-400" size={18} /> SCAN ABSENSI KELAS
          </h1>
          <div className="w-8"></div>
        </div>

        {/* NOTIFIKASI STATUS */}
        {statusMessage && (
          <div className={`p-4 rounded-2xl text-xs font-medium flex items-center gap-3 ${
            statusMessage.type === 'success' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
          }`}>
            {statusMessage.type === 'success' ? <CheckCircle2 size={20} className="shrink-0" /> : <AlertCircle size={20} className="shrink-0" />}
            <span>{statusMessage.text}</span>
          </div>
        )}

        {/* INDIKATOR LOADING */}
        {loading && (
          <div className="py-6 flex items-center justify-center gap-2 text-xs text-amber-400">
            <Loader2 size={18} className="animate-spin" /> Memproses catatan presensi...
          </div>
        )}

        {/* AREA KAMERA SCANNER */}
        {!scanResult && (
          <div className="space-y-3 text-center">
            <div id="reader" className="overflow-hidden rounded-2xl border-2 border-slate-600 bg-black"></div>
            <p className="text-[11px] text-slate-400">Arahkan kamera HP kamu tepat ke QR Code yang ada di dinding kelas.</p>
          </div>
        )}

        {/* TOMBOL RESET SCAN */}
        {scanResult && (
          <button
            onClick={() => window.location.reload()}
            className="w-full h-11 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-2xl text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer border-none"
          >
            <RefreshCw size={16} /> Scan Ulang / Kelas Lain
          </button>
        )}

      </div>
    </div>
  );
}