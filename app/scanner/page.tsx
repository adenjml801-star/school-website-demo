'use client';

import { useEffect, useRef, useState } from 'react';
import { Html5Qrcode } from 'html5-qrcode';
import { Camera, QrCode, CheckCircle2, AlertTriangle, Loader2, User } from 'lucide-react';

export default function ScannerPage() {
  const [isScanning, setIsScanning] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [profile, setProfile] = useState<{ name: string; code: string; type: string; subText: string } | null>(null);

  const qrRef = useRef<Html5Qrcode | null>(null);
  const lockRef = useRef(false);

  useEffect(() => {
    return () => {
      if (qrRef.current?.isScanning) {
        qrRef.current.stop().catch(() => undefined);
      }
    };
  }, []);

  const handleScan = async (decodedText: string) => {
    if (lockRef.current) return;
    lockRef.current = true;
    setProcessing(true);
    setStatusMsg(null);

    try {
      const res = await fetch('/api/scan', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scannedCode: decodedText }),
      });
      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || `QR Code "${decodedText}" tidak terdaftar di sistem sekolah.`);
      }
      setProfile(json.profile);
      setStatusMsg({ type: 'success', text: json.message });

      if (typeof window !== 'undefined' && window.speechSynthesis && json.profile?.name) {
        window.speechSynthesis.cancel();
        const msg = new SpeechSynthesisUtterance(`${json.profile.name}, Hadir`);
        msg.lang = 'id-ID';
        window.speechSynthesis.speak(msg);
      }
    } catch (err: any) {
      setProfile(null);
      setStatusMsg({ type: 'error', text: err.message || 'Gagal memproses QR Code.' });
    } finally {
      setProcessing(false);
      setTimeout(() => {
        lockRef.current = false;
      }, 2500);
    }
  };

  const toggleScanner = async () => {
    if (isScanning) {
      if (qrRef.current?.isScanning) {
        await qrRef.current.stop().catch(() => undefined);
      }
      setIsScanning(false);
      return;
    }

    setStatusMsg(null);
    setIsScanning(true);

    setTimeout(async () => {
      try {
        if (!qrRef.current) {
          qrRef.current = new Html5Qrcode('reader');
        }
        await qrRef.current.start(
          { facingMode: 'environment' },
          { fps: 12, qrbox: { width: 250, height: 250 }, aspectRatio: 1.0 },
          async (decodedText) => {
            await handleScan(decodedText);
          },
          () => undefined
        );
      } catch (err: any) {
        setIsScanning(false);
        setStatusMsg({
          type: 'error',
          text: err?.message || 'Gagal membuka kamera. Pastikan izin kamera diizinkan.',
        });
      }
    }, 150);
  };

  return (
    <div className="p-6 md:p-8 max-w-md mx-auto bg-slate-50 min-h-screen space-y-4">
      <div>
        <h1 className="text-lg font-bold text-slate-900 flex items-center gap-2 m-0">
          <QrCode className="w-5 h-5 text-blue-700" /> Scanner Kehadiran Siswa & Guru
        </h1>
        <p className="text-xs text-slate-500 mt-1 m-0">
          Arahkan kamera ke QR Kartu Pelajar atau Kartu Identitas Guru untuk mencatat presensi otomatis.
        </p>
      </div>

      {statusMsg && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
            statusMsg.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-700'
          }`}
        >
          {statusMsg.type === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
          ) : (
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
          )}
          <span>{statusMsg.text}</span>
        </div>
      )}

      <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-4 shadow-xs">
        <div
          id="reader"
          className={`w-full overflow-hidden rounded-xl bg-slate-950 aspect-square ${isScanning ? 'block' : 'hidden'}`}
        />

        {!isScanning && (
          <div className="w-full aspect-square bg-slate-50 rounded-xl border border-slate-200 flex flex-col items-center justify-center p-6 text-center space-y-2">
            {processing ? (
              <Loader2 className="w-7 h-7 animate-spin text-blue-600" />
            ) : (
              <Camera className="w-7 h-7 text-slate-400" />
            )}
            <p className="text-xs font-medium text-slate-700 m-0">
              {processing ? 'Memverifikasi QR Code...' : 'Kamera Scanner Nonaktif'}
            </p>
            <p className="text-[11px] text-slate-400 m-0">
              Klik tombol di bawah untuk mengaktifkan pemindai QR otomatis.
            </p>
          </div>
        )}

        <button
          type="button"
          onClick={toggleScanner}
          className="w-full h-10 rounded-xl bg-slate-950 hover:bg-slate-800 text-white text-xs font-medium border-none cursor-pointer flex items-center justify-center gap-2"
        >
          <Camera className="w-4 h-4" />
          <span>{isScanning ? 'Matikan Kamera' : 'Aktifkan Scanner Kamera'}</span>
        </button>
      </div>

      {profile && (
        <div className="bg-white border border-slate-200 rounded-2xl p-4 space-y-1.5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[10px] uppercase tracking-wider text-slate-400 flex items-center gap-1">
              <User className="w-3.5 h-3.5" /> Terverifikasi
            </span>
            <span
              className={`text-[10px] px-2 py-0.5 rounded-full font-semibold uppercase ${
                profile.type === 'STUDENT' ? 'bg-blue-50 text-blue-700' : 'bg-amber-50 text-amber-800'
              }`}
            >
              {profile.type === 'STUDENT' ? 'SISWA' : 'GURU / STAFF'}
            </span>
          </div>
          <p className="text-sm font-bold text-slate-900 m-0">{profile.name}</p>
          <p className="text-xs text-slate-500 m-0">
            {profile.subText} • ID/NIP: <span className="font-mono">{profile.code}</span>
          </p>
        </div>
      )}
    </div>
  );
}
