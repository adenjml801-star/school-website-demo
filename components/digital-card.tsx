'use client';

// @ts-nocheck
import { QRCodeSVG } from 'qrcode.react';
import { Student, Teacher } from '@/lib/types';

interface QrCardProps {
  data: Student | Teacher;
  type: 'student' | 'teacher';
}

export function QrCard({ data, type }: QrCardProps) {
  // 🎯 Logika Cadangan: Kalau NIP guru kosong, pakai ID sebagai identitas QR
  const teacherIdentifier = (data as any).nip || `ID-${data.id}`;

  const qrValue = type === 'student' 
    ? `STU:${(data as Student).nisn}:${data.id}`
    : `TCH:${teacherIdentifier}:${data.id}`;

  return (
    <div className="p-6 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-800 to-slate-950 border border-white/10 shadow-2xl flex flex-col items-center justify-center text-center space-y-4 max-w-xs mx-auto">
      {/* Header */}
      <div>
        <span className="text-[10px] bg-blue-500/20 text-blue-400 font-semibold px-2.5 py-1 rounded-full border border-blue-500/30 uppercase tracking-wider">
          Format Resmi Absensi {type === 'student' ? 'Siswa' : 'Guru'}
        </span>
      </div>

      {/* QR Code Section */}
      <div className="p-4 rounded-xl bg-white shadow-xl ring-4 ring-blue-500/20">
        <QRCodeSVG
          value={qrValue}
          size={160}
          level="H"
          includeMargin={false}
        />
      </div>

      {/* Profile Info Section */}
      <div className="space-y-1 w-full">
        <h4 className="font-bold text-lg text-white truncate">{data.name}</h4>
        <p className="opacity-80 text-sm text-slate-300">
          {type === 'student' ? (data as Student).class : (data as any).subject}
        </p>
        <p className="opacity-60 mt-1 font-mono text-xs text-slate-400">
          {/* 🎯 Jika NIP tidak ada, tampilkan info alternatif yang rapi */}
          {type === 'student' 
            ? `NISN: ${(data as Student).nisn}` 
            : `NIP: ${(data as any).nip || 'Belum Memiliki NIP'}`}
        </p>
      </div>

      {/* Footer Card */}
      <div className="w-full pt-3 border-t border-white/5 text-[10px] text-slate-500 font-mono truncate">
        {qrValue}
      </div>
    </div>
  );
}