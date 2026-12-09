'use client';

import React, { useState } from 'react';
import { Printer, QrCode, Layers, ShieldAlert } from 'lucide-react';

const CLASS_LIST = [
  { code: 'KELAS_X', label: 'Kelas X (Sepuluh)', room: 'Ruang Teori 01' },
  { code: 'KELAS_XI', label: 'Kelas XI (Sebelas)', room: 'Ruang Teori 02' },
  { code: 'KELAS_XII', label: 'Kelas XII (Dua Belas)', room: 'Ruang Teori 03' },
];

export default function GenerateQRKelasPage() {
  const [selectedClassCode, setSelectedClassCode] = useState<string>('KELAS_X');

  const selectedClass = CLASS_LIST.find(c => c.code === selectedClassCode) || CLASS_LIST[0];

  // URL API Generator QR Code SVG
  const qrImageUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${selectedClass.code}&color=0f172a`;

  return (
    <div className="min-h-screen bg-slate-50/80 p-4 md:p-8 text-slate-900 font-sans antialiased select-none">
      <style dangerouslySetInnerHTML={{ __html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; }

        @media print {
          body * { visibility: hidden !important; }
          #print-qr-area, #print-qr-area * { visibility: visible !important; }
          #print-qr-area {
            position: absolute !important; left: 0 !important; top: 0 !important;
            width: 100% !important; padding: 0 !important; margin: 0 !important;
            background: #ffffff !important; color: #000000 !important;
          }
          @page { size: A4 portrait; margin: 15mm; }
        }
      ` }} />

      <div className="max-w-4xl mx-auto space-y-6">
        
        {/* CONTROL BAR UTAMA */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-3 print:hidden">
          <div>
            <h1 className="text-sm font-bold text-slate-900 flex items-center gap-2 m-0">
              <QrCode className="w-5 h-5 text-amber-500" /> Cetak QR Code Presensi Kelas
            </h1>
            <p className="text-xs text-slate-400 m-0 mt-0.5">SMA CENDEKIA NUSANTARA • Siap Di-laminating & Ditempel di Kelas</p>
          </div>

          <button
            onClick={() => window.print()}
            className="h-10 px-5 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-semibold flex items-center gap-2 transition-colors cursor-pointer border-none shadow-3xs"
          >
            <Printer size={16} /> Cetak Stiker/Poster QR (PDF)
          </button>
        </div>

        {/* PILIH KELAS */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-3xs space-y-2 print:hidden">
          <label className="text-[10px] text-slate-400 uppercase font-bold block">PILIH KELAS ROMBEL</label>
          <div className="flex items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 h-10">
            <Layers size={16} className="text-slate-400 shrink-0" />
            <select 
              value={selectedClassCode}
              onChange={(e) => setSelectedClassCode(e.target.value)}
              className="w-full bg-transparent text-xs font-semibold text-slate-800 outline-none cursor-pointer"
            >
              {CLASS_LIST.map(c => (
                <option key={c.code} value={c.code}>{c.label} — {c.room}</option>
              ))}
            </select>
          </div>
        </div>

        {/* TEMPLATE DOKUMEN CETAK A4 (#print-qr-area) */}
        <div id="print-qr-area" className="bg-white p-8 rounded-3xl border-2 border-slate-900 shadow-md text-center max-w-lg mx-auto space-y-6">
          
          {/* HEADER TEMPELAN */}
          <div className="border-b-2 border-slate-900 pb-4">
            <h2 className="text-xl font-bold tracking-wider text-slate-900 uppercase m-0">SMA CENDEKIA NUSANTARA</h2>
            <p className="text-xs text-slate-500 font-medium m-0 mt-1">SISTEM PRESENSI GEOGRAPHIC & SCANNER KELAS</p>
          </div>

          {/* INFORMASI KELAS */}
          <div className="space-y-1">
            <span className="px-3 py-1 bg-amber-100 text-amber-900 rounded-full text-xs font-bold font-mono inline-block">
              POSTER PRESENSI RESMI
            </span>
            <h1 className="text-3xl font-extrabold text-slate-900 m-0 uppercase tracking-tight pt-2">
              {selectedClass.label}
            </h1>
            <p className="text-sm font-semibold text-slate-500 m-0">{selectedClass.room}</p>
          </div>

          {/* BOX BARCODE QR */}
          <div className="p-6 bg-slate-50 rounded-2xl border-2 border-dashed border-slate-400 inline-block my-2">
            <img 
              src={qrImageUrl} 
              alt={`QR Code ${selectedClass.label}`} 
              className="w-64 h-64 mx-auto block"
            />
            <p className="text-xs font-mono font-bold text-slate-600 mt-3 m-0 tracking-widest">
              CODE: {selectedClass.code}
            </p>
          </div>

          {/* PETUNJUK SISWA */}
          <div className="p-4 bg-slate-100 rounded-xl text-left text-xs space-y-1 text-slate-700">
            <p className="font-bold text-slate-900 flex items-center gap-1.5 m-0">
              <ShieldAlert size={14} className="text-amber-600" /> PETUNJUK SISWA:
            </p>
            <ol className="m-0 pl-4 space-y-0.5 text-[11px] font-medium">
              <li>Buka portal siswa di HP: <strong>smacendekianusantara.sch.id/dashboard/student/absensi</strong></li>
              <li>Klik tombol <strong>"Buka Kamera Scan QR Kelas"</strong>.</li>
              <li>Arahkan kamera HP ke QR Code di atas (Pastikan GPS HP aktif).</li>
            </ol>
          </div>

          <div className="text-[10px] text-slate-400 pt-2 font-mono">
            * Dilarang mencoret, memfoto ulang, atau memindahkan QR Code ini dari kelas.
          </div>

        </div>

      </div>
    </div>
  );
}