'use client';
import { useEffect } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

export default function ScannerPage() {
  useEffect(() => {
   // Tambahin 'false' di argumen ke-3
const scanner = new Html5QrcodeScanner('reader', { fps: 10, qrbox: 250 }, false);
    scanner.render((result) => {
      console.log("Hasil Scan:", result);
      alert("Siswa Terdeteksi: " + result);
    }, (err) => console.error(err));
  }, []);

  return (
    <div className="p-8 max-w-lg mx-auto bg-white min-h-screen">
      <h1 className="text-xl font-bold mb-4">Scanner Kehadiran</h1>
      <div id="reader" className="border-2 border-gray-100 rounded-lg overflow-hidden"></div>
    </div>
  );
}