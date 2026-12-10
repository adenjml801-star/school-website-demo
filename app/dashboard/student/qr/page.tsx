'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, Printer, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import { useSchoolSettings } from '@/hooks/use-school-settings';

export default function StudentDigitalCardPage() {
  const router = useRouter();
  const { settings } = useSchoolSettings(); // HOOK CMS DARI DATABASE SUPABASE
  const [student, setStudent] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  const fetchLatestStudentData = async (studentId: string) => {
    try {
      const { data, error } = await supabase
        .from('student')
        .select('*')
        .eq('id', studentId);

      if (!error && data && data.length > 0) {
        const liveData = data[0];
        const photoUrl = liveData.photo_url || liveData.foto_url || '';
        const fullStudent = { ...liveData, photo_url: photoUrl, foto_url: photoUrl };
        setStudent(fullStudent);
        localStorage.setItem('student', JSON.stringify(fullStudent));
      }
    } catch (err) {
      console.error('Gagal menyegarkan kartu digital:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const savedStudent = localStorage.getItem('student');
    if (savedStudent) {
      const parsed = JSON.parse(savedStudent);
      setStudent(parsed);
      fetchLatestStudentData(parsed.id);
    } else {
      router.push('/portal/student');
      setLoading(false);
    }
  }, [router]);

  const handlePrintCard = () => {
    if (typeof window !== 'undefined') {
      window.print();
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50/60 flex flex-col items-center justify-center p-4 font-sans">
        <Loader2 className="animate-spin text-slate-700 w-6 h-6 mb-2" />
        <p className="text-xs font-normal text-slate-400 m-0">Memuat kartu pelajar digital...</p>
      </div>
    );
  }

  // ASET MEDIA & DATA RESMI DINAMIS DARI CMS
  const logoUrl = settings?.logo_url || "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/Logo-NVXRh0ocif0U5FJmkSdn3V93lmPJCT.png";
  const stempelUrl = settings?.stempel_url || '/logo/stempel.png';
  const ttdUrl = settings?.ttd_kepsek_url || '/logo/tandatangan.png';
  const namaSekolah = settings?.nama_sekolah || 'SMA Cendekia Nusantara';
  const namaKepsek = settings?.nama_kepsek || 'Drs. H. Ahmad Fauzan, S.Pd., M.Pd.';
  const alamatSekolah = settings?.alamat_sekolah || 'Jl. Cendekia Raya No. 88, Kota Bogor';

  const nisnVal = student?.nisn || '0000000000';
  const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(nisnVal)}`;
  const studentPhoto = student?.photo_url || student?.foto_url || '';

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none">
      
      {/* INJEKSI FONT POPPINS */}
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />

      <div className="max-w-xl mx-auto space-y-5">
        
        {/* HEADER NAVIGASI */}
        <div className="space-y-1 print:hidden text-left">
          <Link 
            href="/dashboard/student" 
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 hover:text-slate-950 transition-colors mb-2 group cursor-pointer no-underline"
          >
            <ArrowLeft className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Kembali ke Dashboard</span>
          </Link>
          <h1 className="text-lg font-semibold text-slate-900 m-0">Kartu Pelajar Digital</h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Identitas resmi siswa terverifikasi {namaSekolah}.
          </p>
        </div>

        {/* CONTROLLER CETAK */}
        {student && (
          <div className="flex justify-end print:hidden">
            <button
              type="button"
              onClick={handlePrintCard}
              className="w-full sm:w-auto h-9 bg-slate-950 hover:bg-slate-800 text-white font-medium text-xs px-4 rounded-xl shadow-3xs transition-colors flex items-center justify-center gap-2 cursor-pointer border-none"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Cetak Kartu Resmi</span>
            </button>
          </div>
        )}

        {/* DESAIN KARTU PELAJAR RESMI (8.56 x 5.4 CM / 340 x 214 PX) */}
        {student ? (
          <div className="flex justify-center items-center w-full print:absolute print:top-0 print:left-0 print:w-full print:bg-white print:p-0">
            
            <div className="w-[340px] h-[214px] border-2 border-[#023c59] bg-slate-50 rounded-md overflow-hidden shadow-md font-sans text-left flex flex-col justify-between select-none shrink-0 print:shadow-none">
              
              {/* HEADER KARTU DINAMIS */}
              <div className="bg-[#023c59] px-2 py-1 flex items-center justify-between text-white shrink-0 gap-1">
                <img src={logoUrl} width={24} height={24} alt="Logo" className="w-6 h-6 object-contain shrink-0" />
                <div className="text-center space-y-0 min-w-0 flex-1">
                  <div className="text-[6.5px] font-bold text-slate-300 uppercase tracking-tight leading-tight truncate">Yayasan Pendidikan Cendekia Nusantara</div>
                  <div className="text-[11px] font-bold tracking-wide leading-tight uppercase truncate">{namaSekolah}</div>
                  <div className="text-[5px] text-slate-300 leading-tight truncate">{alamatSekolah}</div>
                </div>
                <img src={logoUrl} width={24} height={24} alt="Logo" className="w-6 h-6 object-contain shrink-0" />
              </div>

              {/* ISI KARTU */}
              <div className="px-2 py-1.5 flex gap-2 bg-slate-50 flex-1 items-start">
                
                {/* FOTO & QR CODE */}
                <div className="w-[68px] shrink-0 space-y-1">
                  <div className="w-[68px] h-[75px] border border-slate-300 bg-slate-200 rounded overflow-hidden flex items-center justify-center">
                    {studentPhoto ? (
                      <img src={studentPhoto} alt={student.name} className="w-full h-full object-cover" />
                    ) : (
                      <span className="text-2xl text-slate-400">👤</span>
                    )}
                  </div>

                  <div className="w-[68px] border border-slate-300 bg-white p-0.5 rounded flex items-center justify-center">
                    <img src={qrUrl} alt="QR NISN" className="w-[52px] h-[52px] object-contain" />
                  </div>
                </div>

                {/* DETAIL BIODATA SISWA */}
                <div className="flex-1 space-y-1 pl-0.5 flex flex-col justify-between h-full">
                  <div>
                    <div className="text-[9px] font-bold text-[#023c59] uppercase tracking-wider border-b border-slate-200 pb-0.5 mb-1">KARTU PELAJAR SISWA</div>

                    <table className="w-full text-[7.5px] text-slate-900 font-bold border-collapse">
                      <tbody>
                        <tr>
                          <td className="w-12 text-[#023c59] py-0.2 align-top">Nama</td>
                          <td className="w-1 text-center py-0.2 align-top">:</td>
                          <td className="text-[#023c59] uppercase py-0.2 align-top truncate max-w-[115px]">{student.name || '-'}</td>
                        </tr>
                        <tr>
                          <td className="text-[#023c59] py-0.2 align-top">NISN</td>
                          <td className="text-center py-0.2 align-top">:</td>
                          <td className="font-mono py-0.2 align-top">{student.nisn || '-'}</td>
                        </tr>
                        <tr>
                          <td className="text-[#023c59] py-0.2 align-top">T.T.L</td>
                          <td className="text-center py-0.2 align-top">:</td>
                          <td className="uppercase py-0.2 align-top text-[7px]">{`${student.tempat_lahir || '-'}, ${student.tanggal_lahir || '-'}`}</td>
                        </tr>
                        <tr>
                          <td className="text-[#023c59] py-0.2 align-top">Kelas</td>
                          <td className="text-center py-0.2 align-top">:</td>
                          <td className="uppercase py-0.2 align-top">{student.class || '-'}</td>
                        </tr>
                        <tr>
                          <td className="text-[#023c59] py-0.2 align-top">Alamat</td>
                          <td className="text-center py-0.2 align-top">:</td>
                          <td className="font-normal text-slate-700 text-[6.5px] leading-tight py-0.2 align-top line-clamp-2">{student.alamat || 'Alamat belum dilengkapi.'}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  {/* STEMPEL & TTD DINAMIS DARI CMS */}
                  <div className="w-[115px] ml-auto text-center space-y-0 pt-2 pr-2">
                    <div className="text-[6px] text-slate-600 leading-none">Bogor, {new Date().toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</div>
                    <div className="text-[6px] font-bold text-[#023c59] leading-none">Kepala Sekolah</div>
                    <div className="h-6 flex items-center justify-center gap-1 my-0.5 -ml-3">
                      <img src={stempelUrl} width={28} height={28} alt="Stempel" className="w-7 h-7 object-contain shrink-0" />
                      <img src={ttdUrl} width={40} height={22} alt="TTD" className="w-10 h-5.5 object-contain shrink-0" />
                    </div>
                    <div className="text-[6.5px] font-bold text-[#023c59] uppercase underline leading-none truncate">{namaKepsek}</div>
                  </div>
                </div>
              </div>

              {/* FOOTER STRIP */}
              <div className="flex h-2.5 text-[6.5px] font-bold shrink-0">
                <div className="bg-[#ffcc00] text-[#023c59] px-2 flex items-center">www.smacendekianusantara.sch.id</div>
                <div className="bg-[#023c59] flex-1"></div>
              </div>

            </div>

          </div>
        ) : (
          <div className="text-center py-12 text-slate-400 text-xs italic font-normal bg-white border rounded-2xl shadow-3xs">
            Profil identitas siswa tidak teridentifikasi.
          </div>
        )}
      </div>
    </div>
  );
}