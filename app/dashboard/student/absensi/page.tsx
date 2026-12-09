'use client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { Html5Qrcode } from 'html5-qrcode';
import { 
  MapPin, CheckCircle2, ShieldAlert, Loader2, 
  CalendarDays, Clock, Camera, RefreshCw, X, AlertTriangle 
} from 'lucide-react';

// ACUAN TITIK KOORDINAT GEOGRAFIS RESMI SMA CENDEKIA NUSANTARA
const TITIK_LATITUDE_SEKOLAH = -6.565640;   
const TITIK_LONGITUDE_SEKOLAH = 106.711831;  
const BATAS_RADIUS_METER = 100;              

export default function StudentAbsensiPage() {
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [sudahAbsen, setSudahAbsen] = useState<boolean>(false);
  const [labelStatusKehadiran, setLabelStatusKehadiran] = useState<string>('Belum terdata hari ini');
  const [mounted, setMounted] = useState(false);
  const [riwayatBulanan, setRiwayatBulanan] = useState<any[]>([]);
  const [showScanner, setShowScanner] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const html5QrCodeRef = useRef<Html5Qrcode | null>(null);

  // FORMULA HAVERSINE: Menghitung jarak dua titik koordinat
  function hitungJarakMeter(lat1: number, lon1: number, lat2: number, lon2: number) {
    const RADIUS_BUMI = 6371000; 
    const dLat = ((lat2 - lat1) * Math.PI) / 180;
    const dLon = ((lon2 - lon1) * Math.PI) / 180;

    const a = 
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * 
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return RADIUS_BUMI * c; 
  }

  const periksaKehadiranDanMuatRiwayat = async (currentStudentNisn: string) => {
    if (!currentStudentNisn) return;

    try {
      const tanggalHariIni = new Date().toISOString().split('T')[0];

      const { data: logPresensi, error: fetchError } = await supabase
        .from('attendance')
        .select('*')
        .eq('nisn', currentStudentNisn)
        .eq('date', tanggalHariIni)
        .maybeSingle();

      if (!fetchError && logPresensi) {
        setSudahAbsen(true);
        if (logPresensi.notes?.includes('SCAN_KARTU_PELAJAR_TU')) {
          setLabelStatusKehadiran('Hadir (Terverifikasi oleh Staff Tata Usaha di gerbang)');
        } else if (logPresensi.notes?.includes('SCAN_QR_KELAS')) {
          setLabelStatusKehadiran('Hadir (Terverifikasi QR Code Kelas & Radar GPS)');
        } else {
          setLabelStatusKehadiran('Hadir (Terverifikasi secara mandiri via aplikasi seluler)');
        }
      } else {
        setSudahAbsen(false);
        setLabelStatusKehadiran('Belum terdata hari ini');
      }

      const { data: logRiwayat } = await supabase
        .from('attendance')
        .select('*')
        .eq('nisn', currentStudentNisn)
        .order('date', { ascending: false })
        .limit(30);

      if (logRiwayat) {
        setRiwayatBulanan(logRiwayat);
      }
    } catch (err) {
      console.error('Gagal memvalidasi status presensi harian:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setMounted(true);
    
    const data = localStorage.getItem('student');
    const studentData = data ? JSON.parse(data) : null;
    if (studentData) {
      setStudent(studentData);
      periksaKehadiranDanMuatRiwayat(studentData.nisn);
    } else {
      setLoading(false);
    }
  }, []);

  // START KAMERA SEPERTI APLIKASI NATIVE
  useEffect(() => {
    let html5QrCode: Html5Qrcode | null = null;

    if (showScanner && !sudahAbsen) {
      setCameraError(null);
      const targetId = "reader-canvas";
      html5QrCode = new Html5Qrcode(targetId);
      html5QrCodeRef.current = html5QrCode;

      html5QrCode.start(
        { facingMode: "environment" }, // Pakai kamera belakang HP
        {
          fps: 10,
          qrbox: { width: 220, height: 220 },
        },
        async (decodedText) => {
          // Berhasil Scan
          if (html5QrCodeRef.current) {
            try {
              await html5QrCodeRef.current.stop();
            } catch (e) {}
          }
          setShowScanner(false);
          await eksekusiAbsensiDenganQr(decodedText);
        },
        () => {} // Ignored scanning frames
      ).catch((err) => {
        console.error("Gagal membuka kamera:", err);
        setCameraError(
          "Izin kamera ditolak atau browser memblokir kamera. Pastikan situs diakses dengan HTTPS atau beri izin kamera di browser HP Anda."
        );
      });
    }

    return () => {
      if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
        html5QrCodeRef.current.stop().catch((e) => console.error(e));
      }
    };
  }, [showScanner, sudahAbsen]);

  const stopCameraAndClose = async () => {
    if (html5QrCodeRef.current && html5QrCodeRef.current.isScanning) {
      try {
        await html5QrCodeRef.current.stop();
      } catch (e) {}
    }
    setShowScanner(false);
  };

  // PROSES ABSENSI: SCAN QR + VERIFIKASI GEOLOCATION GPS
  const eksekusiAbsensiDenganQr = (payloadQr: string) => {
    if (!navigator.geolocation) {
      alert("Perangkat Anda tidak mendukung fitur pemancar lokasi GPS.");
      return;
    }
    setSubmitting(true);

    navigator.geolocation.getCurrentPosition(
      async (posisi) => {
        const latitudeUser = posisi.coords.latitude;
        const longitudeUser = posisi.coords.longitude;

        const jarakHasilKalkulasi = hitungJarakMeter(
          latitudeUser, 
          longitudeUser, 
          TITIK_LATITUDE_SEKOLAH, 
          TITIK_LONGITUDE_SEKOLAH
        );

        if (jarakHasilKalkulasi > BATAS_RADIUS_METER) {
          alert(
            `Presensi Ditolak!\n\nPosisi Anda berjarak ${jarakHasilKalkulasi.toFixed(1)} meter di luar area operasional sekolah. Batas maksimal toleransi sistem adalah ${BATAS_RADIUS_METER} meter dari SMA Cendekia Nusantara.`
          );
          setSubmitting(false);
          return;
        }

        const tanggalHariIni = new Date().toISOString().split('T')[0];

        const { error } = await supabase
          .from('attendance')
          .insert([{
            student_name: student.name,
            nisn: student.nisn,
            class: student.class,
            date: tanggalHariIni,
            status: 'Hadir',
            notes: `SCAN_QR_KELAS_${payloadQr.toUpperCase()}_GPS_VALID`,
            peran: 'student'
          }]);

        if (!error) {
          alert(`Presensi Berhasil!\n\nQR Code [${payloadQr}] terkonfirmasi & lokasi Anda tervalidasi di SMA Cendekia Nusantara (${jarakHasilKalkulasi.toFixed(1)} meter).`);
          await periksaKehadiranDanMuatRiwayat(student.nisn);
        } else {
          alert(`Gagal mengirimkan data kehadiran: ${error.message}`);
        }
        setSubmitting(false);
      },
      () => {
        setSubmitting(false);
        alert("Akses lokasi ditolak. Mohon aktifkan izin GPS / Lokasi pada browser HP Anda!");
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  if (!mounted) return null;

  if (loading) {
    return (
      <div className="flex h-[70vh] items-center justify-center bg-transparent antialiased">
        <div className="flex flex-col items-center gap-2">
          <Loader2 className="animate-spin text-slate-700" size={24} />
          <p className="text-xs font-normal text-slate-400">Sinkronisasi radar lokasi sekolah...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 max-w-2xl mx-auto space-y-5 antialiased text-slate-800 select-none text-left font-normal">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      {/* HEADER PAGE */}
      <div className="bg-white rounded-2xl p-5 border border-slate-200/60 shadow-3xs flex items-center justify-between text-left font-normal">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-slate-50 text-slate-700 rounded-xl border border-slate-200/50 shrink-0 font-normal">
            <MapPin size={20} className="stroke-[2]" />
          </div>
          <div className="space-y-0.5 font-normal">
            <h1 className="text-lg text-slate-900 m-0 font-normal">Presensi QR Kelas & GPS</h1>
            <p className="text-xs text-slate-400 font-normal m-0">Sistem verifikasi kamera & geofence SMA Cendekia Nusantara.</p>
          </div>
        </div>
      </div>

      {/* KARTU UTAMA ABSENSI */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-5 space-y-5 shadow-3xs text-left font-normal">
        
        {/* STATUS KEHADIRAN */}
        <div className={`p-4 rounded-xl border flex flex-col gap-1 transition-colors font-normal ${
          sudahAbsen 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200/50' 
            : 'bg-slate-50 text-slate-700 border-slate-200/60'
        }`}>
          <span className="text-[10px] font-normal text-slate-400 uppercase tracking-wider">Status Kehadiran Hari Ini</span>
          <span className="text-xs font-normal text-slate-800 mt-0.5 flex items-center gap-1.5">
            {sudahAbsen ? <CheckCircle2 size={13} className="text-emerald-600" /> : <Clock size={13} className="text-slate-400" />}
            {labelStatusKehadiran}
          </span>
        </div>

        {sudahAbsen ? (
          <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-xl text-xs font-normal text-emerald-700 flex items-center justify-center gap-2 shadow-3xs">
            <CheckCircle2 size={15} /> Perimeter Aman • Validasi Kehadiran Hari Ini Selesai
          </div>
        ) : (
          <div className="space-y-4 font-normal">
            
            {/* INSTRUKSI */}
            <div className="p-4 bg-amber-50/70 border border-amber-100 rounded-xl text-xs text-slate-500 leading-relaxed flex items-start gap-3 font-normal">
              <ShieldAlert size={15} className="shrink-0 text-amber-500 mt-0.5" />
              <div className="space-y-0.5 font-normal">
                <p className="font-normal text-amber-950 m-0">Instruksi Presensi Kamera Kelas</p>
                <p className="font-normal text-slate-500 m-0 mt-0.5">
                  1. Buka Kamera Scanner lalu arahkan ke **QR Code Kelas**.<br />
                  2. Pastikan GPS HP aktif & berada dalam jangkauan <span className="text-slate-900 font-normal">{BATAS_RADIUS_METER} meter</span> dari SMA Cendekia Nusantara.
                </p>
              </div>
            </div>

            {/* KAMERA SCANNER CONTAINER (MODERN CLEAN OVERLAY) */}
            {showScanner && (
              <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800 space-y-3 text-center">
                <div className="flex items-center justify-between text-white pb-2 border-b border-slate-800">
                  <span className="text-xs flex items-center gap-1.5"><Camera size={14} className="text-amber-400" /> Scanner Otomatis Kamera Belakang</span>
                  <button 
                    onClick={stopCameraAndClose}
                    className="p-1 text-slate-400 hover:text-white rounded-lg bg-slate-800 border-none cursor-pointer"
                  >
                    <X size={16} />
                  </button>
                </div>

                {cameraError ? (
                  <div className="p-4 bg-rose-500/20 border border-rose-500/30 rounded-xl text-rose-300 text-xs flex items-center gap-2 text-left">
                    <AlertTriangle size={18} className="shrink-0 text-rose-400" />
                    <span>{cameraError}</span>
                  </div>
                ) : (
                  <div className="relative overflow-hidden rounded-xl bg-black border border-slate-800 min-h-[260px] flex items-center justify-center">
                    <div id="reader-canvas" className="w-full"></div>
                  </div>
                )}

                <p className="text-[10px] text-slate-400 m-0">Arahkan kamera ke QR Code di dinding kelas.</p>
              </div>
            )}

            {/* TOMBOL BUKA SCANNER */}
            {!showScanner && (
              <button
                type="button"
                onClick={() => setShowScanner(true)}
                disabled={submitting}
                className="w-full h-11 bg-slate-950 hover:bg-slate-800 disabled:opacity-50 text-white font-normal text-xs rounded-xl flex items-center justify-center gap-2 border-none cursor-pointer transition-all active:scale-[0.98] shadow-3xs outline-none uppercase tracking-wide"
              >
                {submitting ? (
                  <>
                    <Loader2 size={13} className="animate-spin" />
                    <span>Memverifikasi GPS & QR Code...</span>
                  </>
                ) : (
                  <>
                    <Camera size={15} />
                    <span>Buka Kamera Scan QR Kelas</span>
                  </>
                )}
              </button>
            )}

          </div>
        )}
      </div>

      {/* RIWAYAT PRESENSI BULAN INI */}
      <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-3xs space-y-4 text-left font-normal">
        <div className="flex items-center justify-between border-b border-slate-100 pb-3 font-normal">
          <div className="flex items-center gap-2">
            <CalendarDays size={14} className="text-slate-700 stroke-[2]" />
            <h2 className="text-xs font-normal uppercase text-slate-400 tracking-wider m-0">Riwayat Kehadiran Bulan Ini</h2>
          </div>
          <button 
            onClick={() => periksaKehadiranDanMuatRiwayat(student?.nisn)} 
            className="text-[11px] text-slate-500 hover:text-slate-900 flex items-center gap-1 bg-slate-50 p-1.5 rounded-lg border border-slate-200 cursor-pointer"
          >
            <RefreshCw size={11} /> Sync
          </button>
        </div>
        
        {riwayatBulanan.length === 0 ? (
          <p className="text-center py-6 text-xs font-normal text-slate-400 italic m-0">Belum ada rekapitulasi data presensi bulan ini.</p>
        ) : (
          <div className="divide-y divide-slate-100 max-h-64 overflow-y-auto pr-1 font-normal">
            {riwayatBulanan.map((log, index) => (
              <div key={log.id || index} className="py-3 flex justify-between items-center text-xs text-slate-600 transition-colors font-normal">
                <div className="space-y-0.5 text-left font-normal">
                  <p className="font-mono text-slate-900 font-normal m-0">{log.date}</p>
                  <p className="text-[10px] text-slate-400 font-normal tracking-wide truncate max-w-[180px] sm:max-w-md m-0">
                    {log.notes || 'Pencatatan Sistem'}
                  </p>
                </div>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-normal bg-emerald-50 text-emerald-700 border border-emerald-100/60 shadow-3xs">
                  {log.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
}