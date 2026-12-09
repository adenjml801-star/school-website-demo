'use client';

import { QRCodeSVG } from 'qrcode.react';
import { Card } from '@/components/ui/card';
import { GraduationCap, User } from 'lucide-react';
import { Student, Teacher } from '@/lib/types';

interface QRCardProps {
  type: 'student' | 'teacher';
  data: Student | Teacher;
}

export function QRCard({ type, data }: QRCardProps) {
  const qrValue = type === 'student' 
    ? `STU:${(data as Student).nisn}:${data.id}`
    : `TCH:${(data as Teacher).nip}:${data.id}`;

  return (
    <Card className="relative overflow-hidden bg-gradient-to-br from-primary via-primary/90 to-accent p-6 text-primary-foreground">
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-10">
        <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-white blur-3xl" />
        <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-white blur-2xl" />
      </div>

      <div className="relative">
        {/* Header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="flex items-center justify-center w-10 h-10 rounded-xl bg-white/20 backdrop-blur">
            <GraduationCap className="w-6 h-6" />
          </div>
          <div>
            <h3 className="font-bold text-lg">SMA Cendekia Nusantara</h3>
            <p className="text-xs opacity-80">Kartu Identitas {type === 'student' ? 'Siswa' : 'Guru'}</p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row gap-6">
          {/* Profile Section */}
          <div className="flex items-start gap-4 flex-1">
            <div className="flex items-center justify-center w-16 h-16 rounded-xl bg-white/20 backdrop-blur">
              <User className="w-8 h-8" />
            </div>
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-lg truncate">{data.name}</h4>
              <p className="text-sm opacity-80">
                {type === 'student' ? (data as Student).class : (data as Teacher).subject}
              </p>
              <p className="text-xs opacity-60 mt-1 font-mono">
                {type === 'student' ? `NISN: ${(data as Student).nisn}` : `NIP: ${(data as Teacher).nip}`}
              </p>
            </div>
          </div>

          {/* QR Code */}
          <div className="flex-shrink-0">
            <div className="p-3 bg-white rounded-xl">
              <QRCodeSVG
                value={qrValue}
                size={100}
                level="H"
                includeMargin={false}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-6 pt-4 border-t border-white/20">
          <p className="text-xs opacity-60 text-center">
            Scan QR untuk verifikasi kehadiran di SMA Cendekia Nusantara
          </p>
        </div>
      </div>
    </Card>
  );
}
