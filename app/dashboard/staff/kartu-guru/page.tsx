'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useState, useEffect, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  CreditCard, Search, Loader2, Download, Image as ImageIcon, 
  X, Upload, Trash2, Camera, CheckCircle, FolderDown, Save
} from 'lucide-react';
import { TeacherCard, TeacherRecord } from './components/teachercard';

const loadHtml2Canvas = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && (window as any).html2canvas) {
      resolve((window as any).html2canvas);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdn.jsdelivr.net/npm/html2canvas-pro@1.5.8/dist/html2canvas-pro.min.js';
    script.onload = () => resolve((window as any).html2canvas);
    script.onerror = () => reject(new Error('Gagal memuat html2canvas-pro'));
    document.body.appendChild(script);
  });
};

const loadJSZip = (): Promise<any> => {
  return new Promise((resolve, reject) => {
    if (typeof window !== 'undefined' && (window as any).JSZip) {
      resolve((window as any).JSZip);
      return;
    }
    const script = document.createElement('script');
    script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';
    script.onload = () => resolve((window as any).JSZip);
    script.onerror = () => reject(new Error('Gagal memuat JSZip'));
    document.body.appendChild(script);
  });
};

export default function StaffTeacherCardPrintPage() {
  const [teachers, setTeachers] = useState<TeacherRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState<TeacherRecord | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const frontCardRef = useRef<HTMLDivElement>(null);
  const backCardRef = useRef<HTMLDivElement>(null);

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const { data, error } = await queryUsersApi({ action: 'select', filters: { eq: { role: 'teacher' } }, order: { column: 'name', ascending: true } });

      if (error) throw error;
      if (data) setTeachers(data);
    } catch (error) {
      console.error('Gagal memuat data guru:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const filteredTeachers = teachers.filter(t => 
    t.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
    t.nip?.includes(searchQuery)
  );

  const updateTeacherPhotoInDB = async (teacherId: string | number, photoUrl: string | null) => {
    const { error: err1 } = await queryUsersApi({ action: 'update', payload: { photo_url: photoUrl }, filters: { eq: { id: teacherId } } });

    if (err1) {
      await queryUsersApi({ action: 'update', payload: { foto_url: photoUrl }, filters: { eq: { id: teacherId } } });

      await queryUsersApi({ action: 'update', payload: { avatar_url: photoUrl }, filters: { eq: { id: teacherId } } });
    }
  };

  const handleAdminPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !selectedTeacher?.id) return;

    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file terlalu besar. Maksimal 5MB.');
      return;
    }

    setUploadingPhoto(true);
    setSuccessMessage(null);

    try {
      let finalPhotoUrl = '';

      const fileName = `guru-${selectedTeacher.id}-${Date.now()}.png`;
      const filePath = `profiles/${fileName}`;

      const { error: uploadError } = await supabase.storage
        .from('student-photos')
        .upload(filePath, file, { 
          contentType: file.type,
          cacheControl: '3600', 
          upsert: true 
        });

      if (!uploadError) {
        const { data: publicUrlData } = supabase.storage
          .from('student-photos')
          .getPublicUrl(filePath);
        finalPhotoUrl = publicUrlData.publicUrl;
      } else {
        console.warn('Storage upload error, fallback to DataURL:', uploadError.message);
        finalPhotoUrl = await new Promise<string>((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(file);
        });
      }

      await updateTeacherPhotoInDB(selectedTeacher.id, finalPhotoUrl);

      const updatedTeacher: TeacherRecord = {
        ...selectedTeacher,
        photo_url: finalPhotoUrl,
        foto_url: finalPhotoUrl,
        avatar_url: finalPhotoUrl
      };

      setSelectedTeacher(updatedTeacher);
      setTeachers(prev => prev.map(t => t.id === selectedTeacher.id ? updatedTeacher : t));
      setSuccessMessage('Pasfoto berhasil tersimpan!');
    } catch (err: any) {
      console.error('Gagal unggah foto guru:', err);
      alert(`Gagal menyimpan foto: ${err.message || 'Terjadi kesalahan'}`);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleRemovePhoto = async () => {
    if (!selectedTeacher?.id) return;
    if (!confirm(`Apakah Anda yakin ingin menghapus pasfoto ${selectedTeacher.name}?`)) return;

    setUploadingPhoto(true);
    setSuccessMessage(null);

    try {
      await updateTeacherPhotoInDB(selectedTeacher.id, null);

      const updatedTeacher: TeacherRecord = {
        ...selectedTeacher,
        photo_url: '',
        foto_url: '',
        avatar_url: ''
      };

      setSelectedTeacher(updatedTeacher);
      setTeachers(prev => prev.map(t => t.id === selectedTeacher.id ? updatedTeacher : t));
      setSuccessMessage('Pasfoto berhasil dihapus.');
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch (err: any) {
      alert(`Gagal menghapus foto: ${err.message}`);
    } finally {
      setUploadingPhoto(false);
    }
  };

  const handleSaveAndClose = async () => {
    if (!selectedTeacher?.id) return;
    setIsSaving(true);

    try {
      const currentPhoto = selectedTeacher.photo_url || selectedTeacher.foto_url || selectedTeacher.avatar_url || null;
      await updateTeacherPhotoInDB(selectedTeacher.id, currentPhoto);
      await fetchTeachers();

      setIsSaving(false);
      setIsModalOpen(false);
      setSuccessMessage(null);
    } catch (err: any) {
      alert(`Gagal menyimpan perubahan: ${err.message}`);
      setIsSaving(false);
    }
  };

  const getCardCanvas = async (ref: React.RefObject<HTMLDivElement | null>) => {
    if (!ref.current) return null;
    const html2canvas = await loadHtml2Canvas();
    const cardElement = ref.current.firstElementChild as HTMLElement;

    if (!cardElement) return null;
    await new Promise((resolve) => setTimeout(resolve, 200));

    return await html2canvas(cardElement, { 
      scale: 5, 
      useCORS: true, 
      allowTaint: true, 
      backgroundColor: null,
      logging: false,
      imageTimeout: 0
    });
  };

  const downloadCardSide = async (ref: React.RefObject<HTMLDivElement | null>, suffix: string) => {
    if (!selectedTeacher) return;
    setIsDownloading(true);
    try {
      const canvas = await getCardCanvas(ref);
      if (canvas) {
        const dataUrl = canvas.toDataURL('image/png', 1.0);
        const link = document.createElement('a');
        link.href = dataUrl;
        const cleanName = selectedTeacher.name.replace(/[^a-zA-Z0-9_-]/g, '_');
        link.download = `KARTU_GURU_${suffix}_${cleanName}.png`;
        link.click();
      }
    } catch (err) {
      console.error(`Gagal unduh ${suffix}:`, err);
    } finally {
      setIsDownloading(false);
    }
  };

  const downloadZipFolder = async () => {
    if (!selectedTeacher) return;
    setIsDownloading(true);

    try {
      const JSZipCtor = await loadJSZip();
      const zip = new JSZipCtor();

      const cleanName = selectedTeacher.name.replace(/[^a-zA-Z0-9_-]/g, '_');
      const teacherFolder = zip.folder(cleanName);

      const frontCanvas = await getCardCanvas(frontCardRef);
      const backCanvas = await getCardCanvas(backCardRef);

      if (frontCanvas && backCanvas && teacherFolder) {
        const frontBase64 = frontCanvas.toDataURL('image/png', 1.0).split(',')[1];
        const backBase64 = backCanvas.toDataURL('image/png', 1.0).split(',')[1];

        teacherFolder.file(`KARTU_DEPAN_${cleanName}.png`, frontBase64, { base64: true });
        teacherFolder.file(`KARTU_BELAKANG_${cleanName}.png`, backBase64, { base64: true });

        const zipBlob = await zip.generateAsync({ type: 'blob' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(zipBlob);
        link.download = `KARTU_GURU_${cleanName}.zip`;
        link.click();
        URL.revokeObjectURL(link.href);
      }
    } catch (err) {
      console.error('Gagal membuat folder zip:', err);
      alert('Gagal mengunduh folder zip kartu guru.');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 text-slate-800 font-normal text-left">
      <div className="max-w-7xl mx-auto space-y-5">
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg font-medium text-slate-900 flex items-center gap-2 m-0">
            <CreditCard className="w-4 h-4 text-slate-700" /> Panel Cetak Kartu Identitas Guru (Portrait 2 Sisi)
          </h1>
          <p className="text-xs text-slate-400 mt-1 m-0">
            Unggah pasfoto resmi guru dan ekspor format PNG resolusi tinggi untuk tampak depan & tampak belakang kartu identitas.
          </p>
        </div>

        <div className="bg-white p-4 rounded-xl border border-slate-200/60 shadow-3xs">
          <div className="relative max-w-md">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-3 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nama guru atau NIP..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-9 bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-4 text-xs focus:outline-none"
            />
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-white rounded-2xl border border-slate-200/60">
            <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
            <p className="text-xs text-slate-400">Memuat data pengajar...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {filteredTeachers.map((guru) => (
              <button
                key={guru.id}
                type="button"
                onClick={() => { setSelectedTeacher(guru); setIsModalOpen(true); setSuccessMessage(null); }}
                className="p-3 bg-white border border-slate-200/80 rounded-xl text-left cursor-pointer hover:bg-slate-50 transition-colors flex justify-between items-center group"
              >
                <div>
                  <p className="text-xs font-medium text-slate-900 uppercase truncate m-0 group-hover:text-blue-900">{guru.name}</p>
                  <p className="text-[10px] text-slate-400 font-mono m-0 mt-0.5">{guru.nip || 'NIP Belum Set'}</p>
                </div>
                <ImageIcon className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            ))}
          </div>
        )}
      </div>

      {isModalOpen && selectedTeacher && (
        <div className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs z-[999] flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl border border-slate-200 p-5 max-w-2xl w-full shadow-2xl space-y-4 text-left max-h-[92vh] overflow-y-auto">
            
            <div className="flex justify-between items-center border-b pb-2.5">
              <span className="text-xs font-bold text-slate-800 uppercase">Pratinjau Kartu Guru (Depan & Belakang)</span>
              
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveAndClose}
                  disabled={isSaving}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white px-3 h-7 rounded-lg text-xs font-semibold flex items-center gap-1.5 border-none cursor-pointer transition-colors shadow-xs"
                >
                  {isSaving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                  <span>{isSaving ? 'Menyimpan...' : 'Simpan & Selesai'}</span>
                </button>

                <button 
                  onClick={() => { fetchTeachers(); setIsModalOpen(false); }} 
                  className="text-slate-400 hover:text-slate-900 border-none bg-transparent cursor-pointer p-1"
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200/70 p-3 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-slate-800 m-0 uppercase flex items-center gap-1.5">
                  <Camera size={14} className="text-slate-600" />
                  <span>Pasfoto ({selectedTeacher.name})</span>
                </p>
                <p className="text-[10px] text-slate-400 m-0 mt-0.5">Format file disarankan pasfoto portrait formal (JPG / PNG max 5MB).</p>
              </div>

              <div className="flex items-center gap-2">
                <label className="bg-blue-600 hover:bg-blue-700 text-white px-3 h-8 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer shrink-0 transition-colors shadow-3xs">
                  {uploadingPhoto ? <Loader2 className="w-3.5 h-3.5 animate-spin text-white" /> : <Upload className="w-3.5 h-3.5" />}
                  <span>{uploadingPhoto ? 'Mengunggah...' : 'Ganti Foto'}</span>
                  <input type="file" accept="image/*" onChange={handleAdminPhotoUpload} disabled={uploadingPhoto} className="hidden" />
                </label>

                {(selectedTeacher.photo_url || selectedTeacher.foto_url || selectedTeacher.avatar_url) && (
                  <button
                    type="button"
                    onClick={handleRemovePhoto}
                    disabled={uploadingPhoto}
                    className="bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 px-2.5 h-8 rounded-lg text-xs font-medium flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Trash2 size={13} />
                    <span>Hapus</span>
                  </button>
                )}
              </div>
            </div>

            {successMessage && (
              <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs rounded-lg flex items-center gap-2">
                <CheckCircle size={14} className="text-emerald-600 shrink-0" />
                <span>{successMessage}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-100 p-4 rounded-xl justify-items-center">
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase text-center mb-2">Tampak Depan</p>
                <div ref={frontCardRef}>
                  <TeacherCard teacher={selectedTeacher} side="front" />
                </div>
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-500 uppercase text-center mb-2">Tampak Belakang</p>
                <div ref={backCardRef}>
                  <TeacherCard teacher={selectedTeacher} side="back" />
                </div>
              </div>
            </div>

            <div className="space-y-2 pt-1">
              <button
                type="button"
                onClick={downloadZipFolder}
                disabled={isDownloading}
                className="w-full h-10 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold border-none cursor-pointer flex items-center justify-center gap-2 transition-colors shadow-md disabled:opacity-50"
              >
                {isDownloading ? <Loader2 className="w-4 h-4 animate-spin" /> : <FolderDown className="w-4 h-4" />}
                <span>Unduh Folder Kartu Guru (.zip)</span>
              </button>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => downloadCardSide(frontCardRef, 'DEPAN')}
                  disabled={isDownloading}
                  className="h-9 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium border-none cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
                >
                  {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span>Unduh Sisi Depan (.png)</span>
                </button>

                <button
                  type="button"
                  onClick={() => downloadCardSide(backCardRef, 'BELAKANG')}
                  disabled={isDownloading}
                  className="h-9 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-medium border-none cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50 transition-colors"
                >
                  {isDownloading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Download className="w-3.5 h-3.5" />}
                  <span>Unduh Sisi Belakang (.png)</span>
                </button>
              </div>

              <div className="pt-2">
                <button
                  type="button"
                  onClick={handleSaveAndClose}
                  disabled={isSaving}
                  className="w-full h-10 bg-slate-900 hover:bg-slate-950 text-white rounded-xl text-xs font-semibold border-none cursor-pointer flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
                >
                  {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4 text-emerald-400" />}
                  <span>Simpan Perubahan & Selesai</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}