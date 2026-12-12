'use client';
import { queryUsersApi } from '@/lib/users-client';

import { useEffect, useState, useRef } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  User, Mail, Phone, MapPin, Award, Calendar,
  Briefcase, GraduationCap, Loader2, ShieldCheck, FileText,
  AlertCircle, Save, CheckCircle2, ArrowLeft,
  Home, Hash, Edit3, Lock, Unlock, XCircle, Camera, Upload
} from 'lucide-react';
import Link from 'next/link';

export default function TeacherProfilePage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  
  // State Kontrol Edit Form (Lock / Unlock)
  const [isEditingMode, setIsEditingMode] = useState(false);
  
  // State Form Inputs
  const [nipInput, setNipInput] = useState('');
  const [alamatInput, setAlamatInput] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [phoneInput, setPhoneInput] = useState('');
  const [tempatLahirInput, setTempatLahirInput] = useState('');
  const [tanggalLahirInput, setTanggalLahirInput] = useState('');
  
  const [saving, setSaving] = useState(false);
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const photoInputRef = useRef<HTMLInputElement>(null);
  const [actionMessage, setActionMessage] = useState({ type: '', text: '' });

  // Sinkronisasi data mutakhir langsung dari database tabel users
  const fetchFreshProfile = async (teacherId: string) => {
    try {
      const { data, error } = await queryUsersApi({ action: 'select', filters: { eq: { id: teacherId } } });

      if (error) throw error;
      if (data && data.length > 0) {
        const freshData = data[0];
        setProfile(freshData);
        setNipInput(freshData.nip || '');
        setAlamatInput(freshData.alamat || '');
        setEmailInput(freshData.email || '');
        setPhoneInput(freshData.nomor_telepon || '');
        setTempatLahirInput(freshData.tempat_lahir || '');
        setTanggalLahirInput(freshData.tanggal_lahir || '');
        
        // Kunci otomatis form jika data esensial sudah terisi
        const isDataComplete = !!freshData.nip && !!freshData.alamat && !!freshData.tempat_lahir;
        setIsEditingMode(!isDataComplete);
        
        localStorage.setItem('teacher', JSON.stringify(freshData));
        window.dispatchEvent(new Event('teacher-profile-updated'));
      }
    } catch (err: any) {
      console.error('Gagal sinkronisasi profil:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const storedTeacher = localStorage.getItem('teacher');
    if (storedTeacher) {
      const parsedTeacher = JSON.parse(storedTeacher);
      setProfile(parsedTeacher); 
      setNipInput(parsedTeacher.nip || '');
      setAlamatInput(parsedTeacher.alamat || '');
      setEmailInput(parsedTeacher.email || '');
      setPhoneInput(parsedTeacher.nomor_telepon || '');
      setTempatLahirInput(parsedTeacher.tempat_lahir || '');
      setTanggalLahirInput(parsedTeacher.tanggal_lahir || '');
      
      fetchFreshProfile(parsedTeacher.id); 
    } else {
      setLoading(false);
    }
  }, []);

  // Upload & Sinkronisasi Foto Profil Guru ke Database, Dashboard Guru & Kartu Guru Staff
  const handleTeacherPhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !profile?.id) return;

    if (file.size > 5 * 1024 * 1024) {
      setActionMessage({ type: 'error', text: 'Ukuran foto maksimal 5MB.' });
      return;
    }

    setUploadingPhoto(true);
    setActionMessage({ type: '', text: '' });

    try {
      // Kompres & standarisasi ukuran pasfoto 400x480 agar ringan dan tajam di kartu cetak
      const resizedBlob: Blob = await new Promise((resolve, reject) => {
        const img = new Image();
        const reader = new FileReader();
        reader.onload = (ev) => { img.src = ev.target?.result as string; };
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const targetW = 400;
          const targetH = 480;
          canvas.width = targetW;
          canvas.height = targetH;
          const ctx = canvas.getContext('2d');
          if (!ctx) return reject(new Error('Canvas tidak tersedia'));

          const scale = Math.max(targetW / img.width, targetH / img.height);
          const drawW = img.width * scale;
          const drawH = img.height * scale;
          const offsetX = (targetW - drawW) / 2;
          const offsetY = (targetH - drawH) / 2;

          ctx.fillStyle = '#0f294a';
          ctx.fillRect(0, 0, targetW, targetH);
          ctx.drawImage(img, offsetX, offsetY, drawW, drawH);

          canvas.toBlob((blob) => {
            if (blob) resolve(blob);
            else reject(new Error('Gagal memproses gambar'));
          }, 'image/jpeg', 0.9);
        };
        img.onerror = () => reject(new Error('File gambar tidak valid'));
        reader.readAsDataURL(file);
      });

      let finalPhotoUrl = '';
      const filePath = `profiles/guru-${profile.id}-${Date.now()}.jpg`;

      const { error: uploadError } = await supabase.storage
        .from('student-photos')
        .upload(filePath, resizedBlob, {
          contentType: 'image/jpeg',
          cacheControl: '3600',
          upsert: true
        });

      if (!uploadError) {
        const { data: pub } = supabase.storage
          .from('student-photos')
          .getPublicUrl(filePath);
        finalPhotoUrl = pub.publicUrl;
      } else {
        finalPhotoUrl = await new Promise<string>((resolve) => {
          const r = new FileReader();
          r.onloadend = () => resolve(r.result as string);
          r.readAsDataURL(resizedBlob);
        });
      }

      const { error: updateErr } = await queryUsersApi({ action: 'update', payload: {
          photo_url: finalPhotoUrl,
          foto_url: finalPhotoUrl,
          avatar_url: finalPhotoUrl
        }, filters: { eq: { id: profile.id } } });

      if (updateErr) throw updateErr;

      const updatedProfile = {
        ...profile,
        photo_url: finalPhotoUrl,
        foto_url: finalPhotoUrl,
        avatar_url: finalPhotoUrl
      };

      setProfile(updatedProfile);
      localStorage.setItem('teacher', JSON.stringify(updatedProfile));
      window.dispatchEvent(new Event('teacher-profile-updated'));

      setActionMessage({
        type: 'success',
        text: 'Foto profil berhasil diperbarui dan otomatis disinkronkan ke Dashboard Guru & Kartu Identitas Staff!'
      });
      setTimeout(() => setActionMessage({ type: '', text: '' }), 5000);
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Gagal mengganti foto profil.' });
    } finally {
      setUploadingPhoto(false);
      if (photoInputRef.current) photoInputRef.current.value = '';
    }
  };

  // Menyimpan pembaruan elemen biodata mandiri kependidikan
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setActionMessage({ type: '', text: '' });

    try {
      const { error } = await queryUsersApi({ action: 'update', payload: {
          nip: nipInput.trim(),
          alamat: alamatInput.trim(),
          email: emailInput.trim(),
          nomor_telepon: phoneInput.trim(),
          tempat_lahir: tempatLahirInput.trim(),
          tanggal_lahir: tanggalLahirInput.trim()
        }, filters: { eq: { id: profile.id } } });

      if (error) throw error;

      // Update juga ke tabel teachers agar terhubung penuh
      await supabase
        .from('teachers')
        .upsert({
          id: profile.id,
          name: profile.name,
          nip: nipInput.trim(),
          jabatan: profile.position
        });

      await fetchFreshProfile(profile.id);
      
      setIsEditingMode(false); // Kunci form setelah berhasil simpan
      setActionMessage({ type: 'success', text: 'Profil data induk kependidikan Anda berhasil diperbarui dan dikunci.' });
      
      setTimeout(() => setActionMessage({ type: '', text: '' }), 5000);
    } catch (err: any) {
      setActionMessage({ type: 'error', text: err.message || 'Gagal menyimpan perubahan data.' });
    } finally {
      setSaving(false);
    }
  };

  const handleCancelEdit = () => {
    setIsEditingMode(false);
    setActionMessage({ type: '', text: '' });
    if (profile) {
      setNipInput(profile.nip || '');
      setAlamatInput(profile.alamat || '');
      setEmailInput(profile.email || '');
      setPhoneInput(profile.nomor_telepon || '');
      setTempatLahirInput(profile.tempat_lahir || '');
      setTanggalLahirInput(profile.tanggal_lahir || '');
    }
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-slate-50/60"><Loader2 className="w-6 h-6 text-slate-700 animate-spin" /></div>;
  if (!profile) return <div className="min-h-screen bg-slate-50 p-8 text-center text-xs font-normal text-slate-400">Sesi otentikasi mengajar Anda tidak terdeteksi.</div>;

  const isWarningActive = !profile.nip || !profile.email || !profile.nomor_telepon || !profile.tempat_lahir || !profile.tanggal_lahir;
  const isFemaleTeacher = profile.name && /siti|asti|dewi|sobariah|asriyani/i.test(profile.name);

  const displayPhoto = profile?.photo_url || profile?.foto_url || profile?.avatar_url || '';

  return (
    <div className="min-h-screen bg-slate-50/60 text-slate-800 antialiased select-none flex flex-col justify-between p-4 md:p-8">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; }
      `}} />
      
      <div className="max-w-4xl w-full mx-auto space-y-5">
        
        {/* HEADER MODUL ATAS */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-200/60 pb-4 text-left">
          <div className="space-y-0.5">
            <h1 className="text-lg font-semibold text-slate-900 flex items-center gap-2 m-0 tracking-tight">
              <User className="text-slate-700 w-4 h-4 stroke-[2]" /> Biodata & Profil Tenaga Pendidik
            </h1>
            <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">Manajemen pembukuan data induk kepegawaian internal civitas akademik SMA Cendekia Nusantara.</p>
          </div>
          <Link href="/dashboard/teacher" className="inline-flex items-center justify-center gap-1.5 h-8 bg-white hover:bg-slate-50 text-slate-700 text-xs font-medium px-3.5 rounded-lg border border-slate-200 shadow-3xs text-decoration-none transition-colors">
            <ArrowLeft size={13} /> <span>Kembali ke Dasbor</span>
          </Link>
        </div>

        {/* NOTIFIKASI INDIKATOR KELENGKAPAN BERKAS */}
        {isWarningActive && (
          <div className="bg-amber-50/70 border border-amber-200/60 p-4 rounded-xl text-slate-700 text-xs flex items-start gap-3 shadow-3xs text-left animate-in fade-in duration-200">
            <AlertCircle size={15} className="shrink-0 text-amber-500 mt-0.5" />
            <div className="space-y-0.5">
              <p className="font-medium text-amber-900 m-0">Pemberitahuan Kelengkapan Data Induk</p>
              <p className="leading-relaxed text-slate-500 font-normal m-0">
                Akun pendidik Anda dideteksi belum melengkapi data pokok esensial (NIP/NIK/NUPTK/Gmail/WhatsApp/TTL). Harap lengkapi isian formulir di bawah.
              </p>
            </div>
          </div>
        )}

        {/* HERO CARD PANEL IDENTITAS */}
        <div className="bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 rounded-2xl p-6 text-white shadow-3xs flex flex-col sm:flex-row items-center gap-5 relative overflow-hidden border border-slate-800 text-left">
          <div className="flex flex-col items-center gap-2 shrink-0 relative z-10">
            <div
              onClick={() => !uploadingPhoto && photoInputRef.current?.click()}
              title="Klik untuk mengganti pasfoto resmi"
              className="w-20 h-24 bg-slate-800 rounded-xl flex items-center justify-center shadow-md overflow-hidden border-2 border-indigo-400/50 hover:border-amber-400 transition-all cursor-pointer group relative"
            >
              {displayPhoto ? (
                <img 
                  src={displayPhoto} 
                  alt={profile.name || 'Pasfoto Guru'} 
                  crossOrigin="anonymous" 
                  className="w-full h-full object-cover object-top" 
                />
              ) : isFemaleTeacher ? (
                <svg className="w-14 h-14 text-slate-400 mt-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 11c1.933 0 3.5-1.567 3.5-3.5S13.933 4 12 4 8.5 5.567 8.5 7.5 10.067 11 12 11zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
              ) : (
                <svg className="w-14 h-14 text-slate-400 mt-2" fill="currentColor" viewBox="0 0 24 24"><path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
              )}
              <div className="absolute inset-0 bg-slate-950/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[9px] font-medium gap-1">
                {uploadingPhoto ? <Loader2 size={14} className="animate-spin" /> : <Camera size={14} />}
                <span>{uploadingPhoto ? 'Proses...' : 'Ubah Foto'}</span>
              </div>
            </div>
            <input
              ref={photoInputRef}
              type="file"
              accept="image/*"
              onChange={handleTeacherPhotoUpload}
              disabled={uploadingPhoto}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => photoInputRef.current?.click()}
              disabled={uploadingPhoto}
              className="bg-indigo-600 hover:bg-indigo-500 text-white text-[10px] font-medium px-2.5 py-1 rounded-lg border border-indigo-400/40 flex items-center gap-1 cursor-pointer transition-colors shadow-xs disabled:opacity-50"
            >
              {uploadingPhoto ? <Loader2 size={11} className="animate-spin" /> : <Upload size={11} />}
              <span>{uploadingPhoto ? 'Mengunggah...' : 'Ganti Foto'}</span>
            </button>
          </div>

          <div className="space-y-1 text-center sm:text-left min-w-0 flex-1 z-10">
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
              <h2 className="text-base font-semibold tracking-tight m-0 truncate">{profile.name}</h2>
              <span className="bg-indigo-900/50 text-indigo-200 border border-indigo-700/50 px-2 py-0.5 rounded text-[9px] font-medium tracking-wide uppercase">{profile.status || 'Aktif'}</span>
            </div>
            <p className="font-mono text-[11px] text-slate-400 m-0">
              NIP/NIK: {profile.nip || 'Belum Diatur'} • ID: @{profile.username}
            </p>
            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-1 text-[11px] text-slate-300 font-normal">
              <div className="flex items-center gap-1.5"><Briefcase size={12} className="text-indigo-400" /><span>{profile.position || 'Guru Mata Pelajaran'}</span></div>
              <div className="flex items-center gap-1.5"><GraduationCap size={13} className="text-indigo-400" /><span>{profile.homeroom_class ? `Wali Rombel Kelas ${profile.homeroom_class}` : 'Tenaga Pendidik Non-Wali'}</span></div>
            </div>
          </div>
        </div>

        {/* TWO BLOCK LAYOUT DETAILS FORMS */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left">
          
          {/* PANEL KIRI: EDIT BIODATA MANDIRI DENGAN FITUR LOCK */}
          <div className={`bg-white p-5 rounded-2xl border shadow-3xs space-y-4 transition-all duration-300 ${isEditingMode ? 'border-amber-200 ring-2 ring-amber-100' : 'border-slate-200/60'}`}>
            <div className="border-b border-slate-100 pb-2.5 flex items-center justify-between">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide flex items-center gap-2 m-0">
                {isEditingMode ? <Unlock size={14} className="text-amber-500" /> : <Lock size={14} className="text-slate-400" />}
                Biodata Mandiri
              </h3>
              
              {!isEditingMode && (
                <button 
                  type="button" 
                  onClick={() => setIsEditingMode(true)} 
                  className="text-[10px] bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded-md border-none font-medium flex items-center gap-1 cursor-pointer transition-colors"
                >
                  <Edit3 size={11} /> Edit Data
                </button>
              )}
            </div>

            {actionMessage.text && (
              <div className={`p-3 rounded-xl text-xs font-medium flex items-start gap-2 border ${actionMessage.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'}`}>
                {actionMessage.type === 'success' ? <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600" /> : <AlertCircle size={15} className="shrink-0 mt-0.5 text-rose-500" />}
                <span className="leading-relaxed">{actionMessage.text}</span>
              </div>
            )}
            
            <form onSubmit={handleSaveProfile} className="space-y-3.5">
              
              {/* NIP / NIK / NUPTK */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-slate-400 block pl-0.5">NIP / NIK / NUPTK</label>
                <div className="relative flex items-center">
                  <Hash size={13} className="text-slate-400 absolute left-3" />
                  <input type="text" placeholder="Masukkan NIP / NIK / NUPTK..." value={nipInput} onChange={(e) => setNipInput(e.target.value)} disabled={!isEditingMode} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 h-10 text-xs font-mono text-slate-800 focus:outline-none focus:border-slate-950 transition-colors disabled:bg-slate-100/70 disabled:text-slate-500 disabled:cursor-not-allowed" />
                </div>
              </div>

              {/* ALAMAT LENGKAP */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-slate-400 block pl-0.5">Alamat Lengkap Tempat Tinggal</label>
                <div className="relative flex items-center">
                  <Home size={13} className="text-slate-400 absolute left-3" />
                  <input type="text" placeholder="Jl. Cendekia Raya No. 88..." value={alamatInput} onChange={(e) => setAlamatInput(e.target.value)} disabled={!isEditingMode} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 h-10 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-colors disabled:bg-slate-100/70 disabled:text-slate-500 disabled:cursor-not-allowed" />
                </div>
              </div>

              {/* EMAIL GMAIL */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-slate-400 block pl-0.5">Alamat Surat Elektronik Resmi (Gmail)</label>
                <div className="relative flex items-center">
                  <Mail size={13} className="text-slate-400 absolute left-3" />
                  <input type="email" placeholder="contoh@gmail.com" value={emailInput} onChange={(e) => setEmailInput(e.target.value)} disabled={!isEditingMode} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 h-10 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-colors required disabled:bg-slate-100/70 disabled:text-slate-500 disabled:cursor-not-allowed" />
                </div>
              </div>

              {/* KONTAK WHATSAPP */}
              <div className="space-y-1.5">
                <label className="text-[11px] font-medium text-slate-400 block pl-0.5">Nomor Saluran WhatsApp Aktif</label>
                <div className="relative flex items-center">
                  <Phone size={13} className="text-slate-400 absolute left-3" />
                  <input type="tel" placeholder="Contoh: 0812XXXXXXXX" value={phoneInput} onChange={(e) => setPhoneInput(e.target.value)} disabled={!isEditingMode} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 h-10 text-xs font-mono text-slate-800 focus:outline-none focus:border-slate-950 transition-colors required disabled:bg-slate-100/70 disabled:text-slate-500 disabled:cursor-not-allowed" />
                </div>
              </div>

              {/* TTL DOCK INPUTS */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-slate-400 block pl-0.5">Tempat Lahir</label>
                  <div className="relative flex items-center">
                    <MapPin size={13} className="text-slate-400 absolute left-3" />
                    <input type="text" value={tempatLahirInput} onChange={(e) => setTempatLahirInput(e.target.value)} disabled={!isEditingMode} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 h-10 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-colors required disabled:bg-slate-100/70 disabled:text-slate-500 disabled:cursor-not-allowed" />
                  </div>
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-medium text-slate-400 block pl-0.5">Tanggal Lahir</label>
                  <div className="relative flex items-center">
                    <Calendar size={13} className="text-slate-400 absolute left-3" />
                    <input type="date" value={tanggalLahirInput} onChange={(e) => setTanggalLahirInput(e.target.value)} disabled={!isEditingMode} className="w-full bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 h-10 text-xs text-slate-800 focus:outline-none focus:border-slate-950 font-mono transition-colors required disabled:bg-slate-100/70 disabled:text-slate-500 disabled:cursor-not-allowed" />
                  </div>
                </div>
              </div>

              {/* ACTION BUTTONS */}
              {isEditingMode && (
                <div className="grid grid-cols-2 gap-3 mt-4 pt-2">
                  <button type="button" onClick={handleCancelEdit} disabled={saving} className="h-10 bg-rose-50 hover:bg-rose-100 text-rose-600 rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors border border-rose-200 disabled:opacity-50 cursor-pointer">
                    <XCircle size={14} /> Batal Edit
                  </button>
                  <button type="submit" disabled={saving} className="h-10 bg-slate-950 hover:bg-slate-800 text-white rounded-xl text-xs font-medium flex items-center justify-center gap-1.5 transition-colors shadow-3xs border-none disabled:opacity-50 cursor-pointer">
                    {saving ? <Loader2 size={13} className="animate-spin" /> : <Save size={13} />}
                    <span>Simpan Data</span>
                  </button>
                </div>
              )}
            </form>
          </div>

          {/* PANEL KANAN: RIWAYAT KUALIFIKASI NEGARA */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4">
            <div className="border-b border-slate-100 pb-2.5">
              <h3 className="text-xs font-medium text-slate-400 uppercase tracking-wide flex items-center gap-2 m-0"><Award size={14} className="text-slate-500" /> Sertifikasi Kualifikasi Kepegawaian</h3>
            </div>
            
            <div className="space-y-4">
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-400 block pl-0.5">Jenjang Pendidikan Terakhir</label>
                <div className="text-xs font-medium text-slate-800 bg-slate-50 border border-slate-200/60 px-3 py-2.5 rounded-xl">
                  Lulusan Akademik Strata {profile.pendidikan_terakhir || 'S1'}
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-[11px] font-medium text-slate-400 block pl-0.5">Nomor SK Pengangkatan Instansi / No. Ijazah Induk</label>
                <div className="text-xs font-mono text-slate-600 bg-slate-50 border border-slate-200/60 px-3 py-2.5 rounded-xl flex items-center gap-1.5">
                  <FileText size={13} className="text-slate-400 shrink-0" />
                  <span>{profile.no_ijazah || '(Menunggu Verifikasi Penomoran Staf TU)'}</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </div>

      {/* FOOTER BAWAH SYSTEM */}
      <footer className="text-center py-3 border-t border-slate-200/60 bg-white text-[10px] text-slate-400 font-normal tracking-wide w-full mt-8">
        Sistem Informasi Akademik Terintegrasi © {new Date().getFullYear()} SMA Cendekia Nusantara. Hak Cipta Dilindungi Undang-Undang.
      </footer>
    </div>
  );
}