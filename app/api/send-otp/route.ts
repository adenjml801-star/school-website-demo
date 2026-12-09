import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    
    if (!body) {
      return NextResponse.json({ success: false, error: 'Format data JSON tidak valid.' }, { status: 400 });
    }

    const { mode, target } = body;

    if (!target || !target.trim()) {
      return NextResponse.json({ success: false, error: 'Target alamat email tidak boleh kosong.' }, { status: 400 });
    }

    // Pembuatan 6 digit angka OTP acak sistem
    const generatedOtp = Math.floor(100000 + Math.random() * 900000).toString();

    // HANYA MEMPROSES GMAIL SECARA RIIL
    if (mode === 'GMAIL') {
      const emailTransporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: 'noreply@smacendekianusantara.sch.id', 
          pass: 'pdogqfiixomsghzj',          
        },
      });

      const mailOptions = {
        from: '"Sistem Otoritas SMA Cendekia Nusantara" <noreply@smacendekianusantara.sch.id>',
        to: target.trim(),
        subject: `[KODE OTP] Otentikasi Akses Portal - ${generatedOtp}`,
        html: `
          <div style="font-family: sans-serif; padding: 25px; background-color: #f8fafc; border-radius: 20px; color: #1e293b; max-width: 500px; margin: auto; border: 1px solid #e2e8f0;">
            <h2 style="color: #0f172a; margin-bottom: 5px;">Verifikasi Keamanan Akun</h2>
            <p style="font-size: 13px; color: #64748b;">Halo, Anda sedang melakukan verifikasi identitas resmi di jaringan sistem informasi SMA Cendekia Nusantara.</p>
            <div style="margin: 20px 0; padding: 15px; background-color: #ffffff; border: 1px solid #cbd5e1; border-radius: 12px; text-align: center;">
              <span style="font-size: 10px; font-weight: 800; color: #94a3b8; tracking-width: 1px; display: block; margin-bottom: 5px; text-transform: uppercase;">KODE OTP KEAMANAN</span>
              <h1 style="font-size: 32px; font-family: monospace; font-weight: 900; color: #2563eb; letter-spacing: 6px; margin: 0;">${generatedOtp}</h1>
            </div>
            <p style="font-size: 11px; color: #94a3b8; line-height: 1.5;">*Demi keamanan akun portal Anda, mohon jangan pernah memberikan kode OTP ini kepada siapa pun.</p>
          </div>
        `,
      };
      
      await emailTransporter.sendMail(mailOptions);
      return NextResponse.json({ success: true, validOtp: generatedOtp });
    } 

    return NextResponse.json({ success: false, error: 'Mode verifikasi tidak didukung.' }, { status: 400 });

  } catch (error: any) {
    console.error("🔴 CRASH BACKEND API SYSTEM:", error.message);
    return NextResponse.json({ success: false, error: error.message || 'Terjadi kesalahan internal.' }, { status: 500 });
  }
}