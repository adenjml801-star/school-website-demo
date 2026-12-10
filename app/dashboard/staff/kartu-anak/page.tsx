'use client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  CreditCard, Search, Loader2, Download, Image as ImageIcon, X
} from 'lucide-react';
import StudentCard, { StudentRecord } from './components/studentcard';

// DUA-DALAM-SATU: Menggunakan html2canvas-pro yang support format warna OKLCH milik Tailwind v4
const loadHtml2Canvas = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && (window as any).html2canvas) {
      resolve((window as any).html2canvas);
      return;
    }
    const script = document.createElement('script');
    // Menggunakan CDN html2canvas-pro yang mendukung oklch()
    script.src = 'https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.8/dist/html2canvas-pro.min.js';
    script.onload = () => resolve((window as any).html2canvas);
    script.onerror = () => reject(new Error('Gagal memuat pustaka html2canvas-pro'));
    document.body.appendChild(script);
  });
};

export default function StaffStudentCardPrintPage() {
  const [students, setStudents] = useState<StudentRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFolder, setActiveFolder] = useState<string | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<StudentRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // State proses download PNG
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState({ current: 0, total: 0 });

  const modalCardRef = useRef<HTMLDivElement>(null);
  const staffPhotoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoStatus, setPhotoStatus] = useState('');
  const staffPhotoInputRef = useRef<HTMLInputElement>(null);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [photoStatus, setPhotoStatus] = useState('');
  const masterFolders = ['X', 'XI', 'XII'];

    const getStudentClass = (s: any): string => {
    return String(s?.class || s?.kelas || s?.rombel || '').trim();
  };

  const getGradeLevel = (s: any): string => {
    const val = getStudentClass(s).toUpperCase().replace(/[^A-Z0-9]/g, '');
    if (val.startsWith('ALUMNI') || val.startsWith('LULUS')) return 'ALUMNI';
    if (val.startsWith('XII') || val.startsWith('12')) return 'XII';
    if (val.startsWith('XI') || val.startsWith('11')) return 'XI';
    if (val.startsWith('X') || val.startsWith('10')) return 'X';
    return 'X';
  };

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('student')
        .select('*')
        .order('name', { ascending: true });

      if (error) throw error;
      if (data) setStudents(data);
    } catch (error) {
      console.error('Gagal memuat data siswa:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStudents();
  }, []);

  const filteredStudents = students.filter(siswa => 
    siswa.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    siswa.nisn?.includes(searchQuery)
  );

  // FUNGSI UTAMA: MENGUBAH ELEMEN KARTU MENJADI PNG DENGAN HTML2CANVAS-PRO
  const captureElementToPng = async (element: HTMLElement, filename: string) => {
    const html2canvas = await loadHtml2Canvas();
    const canvas = await html2canvas(element, {
      scale: 4, // Resolusi tinggi (300 DPI) agar tajam
      useCORS: true,
      allowTaint: true,
      backgroundColor: null,
      logging: false,
    });

    const dataUrl = canvas.toDataURL('image/png', 1.0);
    const link = document.createElement('a');
    link.href = dataUrl;
    const cleanFilename = filename.replace(/[^a-zA-Z0-9_-]/g, '_');
    link.download = `${cleanFilename}.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // 1. UNDUH TUNGGAL PER SISWA FROM MODAL
  const handleDownloadSinglePng = async () => {
    if (!selectedStudent || !modalCardRef.current) return;
    setIsDownloading(true);
    try {
      const cardElement = modalCardRef.current.querySelector('.student-card-root') as HTMLElement;
      if (cardElement) {
        await captureElementToPng(cardElement, `KARTU_${selectedStudent.name}_${selectedStudent.nisn || 'SISWA'}`);
      }
    } catch (err) {
      console.error('Gagal mengunduh kartu PNG:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  // 2. UNDUH MASSAL PER KELAS SEBAGAI PNG PER SISWA
  const handleDownloadMassPng = async (studentsToExport: StudentRecord[], folderName: string) => {
    if (studentsToExport.length === 0) return;
    setIsDownloading(true);
    setDownloadProgress({ current: 0, total: studentsToExport.length });

    try {
      const html2canvas = await loadHtml2Canvas();
      
      for (let i = 0; i < studentsToExport.length; i++) {
        const student = studentsToExport[i];
        setDownloadProgress({ current: i + 1, total: studentsToExport.length });

        const targetEl = document.getElementById(`hidden-card-${student.id}`);
        if (targetEl) {
          const cardElement = targetEl.querySelector('.student-card-root') as HTMLElement || targetEl;
          const canvas = await html2canvas(cardElement, {
            scale: 4,
            useCORS: true,
            allowTaint: true,
            backgroundColor: null,
            logging: false,
          });

          const dataUrl = canvas.toDataURL('image/png', 1.0);
          const link = document.createElement('a');
          link.href = dataUrl;
          const cleanFilename = `KARTU_KELAS_${folderName}_${student.name}_${student.nisn || 'SISWA'}`.replace(/[^a-zA-Z0-9_-]/g, '_');
          link.download = `${cleanFilename}.png`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);

          // Jeda singkat antar pemicu unduhan agar browser tidak memblokir batch download
          await new Promise((resolve) => setTimeout(resolve, 350));
        }
      }
    } catch (err) {
      console.error('Gagal memproses unduhan massal PNG:', err);
    } finally {
      setIsDownloading(false);
      setDownloadProgress({ current: 0, total: 0 });
    }
  };

  // UNGGAH & SINKRONISASI PASFOTO SISWA DARI PORTAL STAFF
  const handleStaffStudentPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileObj = e.target.files?.[0];
    if (!fileObj || !selectedStudent?.id) return;

    setUploadingPhoto(true);
    setPhotoStatus('');

    try {
      const processedBlob: Blob = await new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        reader.onload = (ev) => { img.src = ev.target?.result as string; };
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 300;
          canvas.height = 400;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas error'));

          ctx.fillStyle = '#0052CC';
          ctx.fillRect(0, 0, 300, 400);

          const scale = Math.max(300 / img.width, 400 / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          ctx.drawImage(img, (300 - drawW) / 2, (400 - drawH) / 2, drawW, drawH);

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Gagal memproses gambar'));
          }, 'image/jpeg', 0.92);
        };
        img.onerror = () => reject(new Error('File gambar tidak valid'));
        reader.readAsDataURL(fileObj);
      });

      let finalUrl = '';
      const filePath = `profiles/siswa-${selectedStudent.id}-${Date.now()}.jpg`;

      const { error: uploadErr } = await supabase.storage
        .from('student-photos')
        .upload(filePath, processedBlob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: true
        });

      if (!uploadErr) {
        const { data: pub } = supabase.storage.from('student-photos').getPublicUrl(filePath);
        finalUrl = pub.publicUrl;
      } else {
        finalUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result as string);
          r.readAsDataURL(processedBlob);
        });
      }

      const { error: dbErr } = await supabase
        .from('student')
        .update({
          photo_url: finalUrl,
          foto_url: finalUrl
        })
        .eq('id', selectedStudent.id);

      if (dbErr) throw dbErr;

      const updatedStudent = { ...selectedStudent, photo_url: finalUrl, foto_url: finalUrl };
      setSelectedStudent(updatedStudent);
      setStudents(prev => prev.map(item => item.id === updatedStudent.id ? updatedStudent : item));
      setPhotoStatus('Pasfoto tersimpan & sinkron ke kartu pelajar serta akun siswa!');
      setTimeout(() => setPhotoStatus(''), 4000);
    } catch (err: any) {
      setPhotoStatus('Gagal: ' + (err?.message || 'Error upload'));
    } finally {
      setUploadingPhoto(false);
      if (staffPhotoInputRef.current) staffPhotoInputRef.current.value = '';
    }
  };

  // UNGGAH & SINKRONISASI PASFOTO SISWA DARI PORTAL STAFF
  const handleStaffStudentPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileObj = e.target.files?.[0];
    if (!fileObj || !selectedStudent?.id) return;

    setUploadingPhoto(true);
    setPhotoStatus('');

    try {
      const processedBlob: Blob = await new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        reader.onload = (ev) => { img.src = ev.target?.result as string; };
        img.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = 300;
          canvas.height = 400;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas error'));

          ctx.fillStyle = '#0052CC';
          ctx.fillRect(0, 0, 300, 400);

          const scale = Math.max(300 / img.width, 400 / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          ctx.drawImage(img, (300 - drawW) / 2, (400 - drawH) / 2, drawW, drawH);

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Gagal memproses gambar'));
          }, 'image/jpeg', 0.92);
        };
        img.onerror = () => reject(new Error('File gambar tidak valid'));
        reader.readAsDataURL(fileObj);
      });

      let finalUrl = '';
      const filePath = `profiles/siswa-${selectedStudent.id}-${Date.now()}.jpg`;

      const { error: uploadErr } = await supabase.storage
        .from('student-photos')
        .upload(filePath, processedBlob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: true
        });

      if (!uploadErr) {
        const { data: pub } = supabase.storage.from('student-photos').getPublicUrl(filePath);
        finalUrl = pub.publicUrl;
      } else {
        finalUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result as string);
          r.readAsDataURL(processedBlob);
        });
      }

      const { error: dbErr } = await supabase
        .from('student')
        .update({
          photo_url: finalUrl,
          foto_url: finalUrl
        })
        .eq('id', selectedStudent.id);

      if (dbErr) throw dbErr;

      const updatedStudent = { ...selectedStudent, photo_url: finalUrl, foto_url: finalUrl };
      setSelectedStudent(updatedStudent);
      setStudents(prev => prev.map(item => item.id === updatedStudent.id ? updatedStudent : item));
      setPhotoStatus('Pasfoto tersimpan & sinkron ke kartu pelajar serta akun siswa!');
      setTimeout(() => setPhotoStatus(''), 4000);
    } catch (err: any) {
      setPhotoStatus('Gagal: ' + (err?.message || 'Error upload'));
    } finally {
      setUploadingPhoto(false);
      if (staffPhotoInputRef.current) staffPhotoInputRef.current.value = '';
    }
  };

  const handleSinglePrintClick = (studentObj: StudentRecord) => {
    setSelectedStudent(studentObj);
    setIsModalOpen(true);
  };

  const studentsInActiveFolder = filteredStudents.filter(s => getGradeLevel(s.class) === activeFolder);

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal">
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />
      
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
            <CreditCard className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Panel Pencetakan & Unduh Kartu Pelajar PNG (High-Res)
          </h1>
          <p className="text-xs text-slate-400 font-normal mt-0.5 m-0">
            Ekspor resmi kartu pelajar dalam format PNG permanen resolusi tinggi siap cetak tanpa risiko pergeseran layout.
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs space-y-1.5 text-left">
          <div className="relative max-w-md flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              placeholder="Masukkan nama siswa atau nomor NISN..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-9 pr-4 text-xs focus:outline-none focus:border-slate-950 text-slate-800"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/60 shadow-3xs">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-400 m-0">Menyinkronkan data murid...</p>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {masterFolders.map((tingkat) => (
                <button
                  key={tingkat}
                  type="button"
                  onClick={() => setActiveFolder(activeFolder === tingkat ? null : tingkat)}
                  className={`p-4 rounded-xl border text-left transition-all relative overflow-hidden group cursor-pointer border-solid ${
                    activeFolder === tingkat ? 'bg-[#023c59] text-white shadow-3xs' : 'bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <p className="text-sm font-semibold m-0">Kelas {tingkat}</p>
                  <p className={`text-[11px] m-0 mt-0.5 ${activeFolder === tingkat ? 'text-slate-200' : 'text-slate-400'}`}>
                    {students.filter(s => getGradeLevel(s.class) === tingkat).length} Murid Terdaftar
                  </p>
                </button>
              ))}
            </div>

            {activeFolder && (
              <div className="bg-white border border-slate-200/60 rounded-2xl p-5 shadow-3xs space-y-4 text-left">
                <div className="flex justify-between items-center border-b border-slate-100 pb-3">
                  <span className="text-xs font-bold text-slate-900">Daftar Murid Kelas {activeFolder} ({studentsInActiveFolder.length})</span>
                  
                  <button
                    type="button"
                    disabled={isDownloading || studentsInActiveFolder.length === 0}
                    onClick={() => handleDownloadMassPng(studentsInActiveFolder, activeFolder)}
                    className="bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white text-[11px] px-4 h-8 rounded-lg shadow-3xs cursor-pointer border-none font-medium flex items-center gap-1.5 transition-colors"
                  >
                    {isDownloading && downloadProgress.total > 0 ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Mengekspor ({downloadProgress.current}/{downloadProgress.total})...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-3.5 h-3.5" />
                        <span>Unduh Massal PNG (.png)</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                  {studentsInActiveFolder.map((siswa) => (
                    <button
                      key={siswa.id}
                      type="button"
                      onClick={() => handleSinglePrintClick(siswa)}
                      className="p-3 bg-slate-50 border border-slate-200/80 rounded-xl text-left cursor-pointer hover:bg-slate-100/80 hover:border-slate-300 transition-colors group"
                    >
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-medium text-slate-800 truncate uppercase m-0 group-hover:text-blue-900">{siswa.name}</p>
                        <ImageIcon className="w-3.5 h-3.5 text-slate-400 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity" />
                      </div>
                      <p className="text-[10px] text-slate-400 m-0 font-mono mt-0.5">{siswa.nisn || '-'} • {getStudentClass(siswa) || 'Aktif'}</p>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* RENDER TERSEMBUNYI UNTUK PROSES EKSPOR MASSAL PNG */}
      <div className="fixed top-[-9999px] left-[-9999px] pointer-events-none opacity-0">
        {studentsInActiveFolder.map((siswa) => (
          <div key={siswa.id} id={`hidden-card-${siswa.id}`}>
            <StudentCard student={siswa} />
          </div>
        ))}
      </div>

      {/* MODAL PRATINJAU & UNDUH TUNGGAL PNG */}
      {isModalOpen && selectedStudent && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-[999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 max-w-md w-full shadow-2xl space-y-4 text-left">
            <div className="flex justify-between items-center border-b border-slate-100 pb-2.5">
              <span className="text-xs font-bold uppercase text-slate-800">Pratinjau Kartu Pelajar (8,56 × 5,4 cm)</span>
              <button 
                onClick={() => setIsModalOpen(false)} 
                className="bg-transparent border-none cursor-pointer text-slate-400 hover:text-slate-900 p-1 rounded-md"
              >
                <X size={16} />
              </button>
            </div>

            <div ref={modalCardRef} className="flex justify-center bg-slate-100/70 border border-slate-200 rounded-xl p-4 overflow-x-auto">
              <StudentCard student={selectedStudent} />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button 
                type="button" 
                onClick={() => setIsModalOpen(false)} 
                className="h-9 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-lg text-xs border-none cursor-pointer font-medium transition-colors"
              >
                Tutup
              </button>

              <button
                type="button"
                disabled={isDownloading}
                onClick={handleDownloadSinglePng}
                className="h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs cursor-pointer border-none font-medium transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {isDownloading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Memproses...</span>
                  </>
                ) : (
                  <>
                    <Download className="w-3.5 h-3.5" />
                    <span>Unduh Gambar PNG (.png)</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}