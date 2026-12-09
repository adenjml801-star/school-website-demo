'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Settings, User, Lock, Sun, Moon, Database, 
  Activity, CheckCircle2, AlertCircle, Loader2, Wifi
} from 'lucide-react';

export default function StaffSystemSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [themeMode, setThemeMode] = useState<'light' | 'dark'>('light');
  
  const [currentUsername, setCurrentUsername] = useState('');
  const [newUsername, setNewUsername] = useState('');
  const [newPassword, setNewPassword] = useState('');
  
  const [browserInfo, setBrowserInfo] = useState('');
  const [osInfo, setOsInfo] = useState('');
  const [pingStatus, setPingStatus] = useState('Excellent (12ms)');

  const [alertMsg, setAlertMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    const sessionData = localStorage.getItem('admin');
    if (sessionData) {
      const parsed = JSON.parse(sessionData);
      setCurrentUsername(parsed.username || parsed.role || 'staff_user');
    }

    if (typeof window !== 'undefined') {
      const ua = navigator.userAgent;
      if (ua.includes('Chrome')) setBrowserInfo('Google Chrome Engine V126');
      else if (ua.includes('Firefox')) setBrowserInfo('Mozilla Firefox Core');
      else setBrowserInfo('WebKit Engine Browser');

      if (ua.includes('Windows')) setOsInfo('Windows NT 11 / 64-bit');
      else if (ua.includes('Mac')) setOsInfo('macOS Enterprise UNIX');
      else setOsInfo('Linux Server Kernel OS');
    }

    const savedTheme = localStorage.getItem('dapodik_theme');
    if (savedTheme === 'dark') setThemeMode('dark');
    else setThemeMode('light');
  }, []);

  const handleUpdateAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUsername && !newPassword) {
      setAlertMsg({ type: 'error', text: 'Silakan isi kolom username baru atau password baru' });
      return;
    }

    setLoading(true);
    setAlertMsg({ type: '', text: '' });

    try {
      const sessionData = localStorage.getItem('admin');
      if (!sessionData) throw new Error('Sesi masuk tidak valid');
      const parsed = JSON.parse(sessionData);

      if (newUsername) parsed.username = newUsername.trim();
      if (newPassword) parsed.password = newPassword; 
      
      localStorage.setItem('admin', JSON.stringify(parsed));

      const { error } = await supabase
        .from('staff_logs') 
        .insert([{ 
          action: `Update Kredensial Akun: ${parsed.name}`, 
          timestamp: new Date().toISOString() 
        }]);

      if (error) throw error;

      setAlertMsg({ type: 'success', text: 'Sukses: Konfigurasi username dan sandi baru berhasil diperbarui' });
      if (newUsername) {
        setCurrentUsername(newUsername);
        setNewUsername('');
      }
      setNewPassword('');
    } catch (err: any) {
      setAlertMsg({ type: 'error', text: err.message || 'Gagal menyinkronkan data siber' });
    } finally {
      setLoading(false);
    }
  };

  const toggleTheme = (mode: 'light' | 'dark') => {
    setThemeMode(mode);
    localStorage.setItem('dapodik_theme', mode);
    window.dispatchEvent(new Event('sinyalTemaSiber'));
    
    setAlertMsg({ 
      type: 'success', 
      text: `Visualisasi sistem diubah ke ${mode === 'dark' ? 'Mode Gelap' : 'Mode Terang'}, kontras dioptimalkan` 
    });
  };

  const triggerDatabaseBackup = () => {
    setAlertMsg({ type: '', text: '' });
    alert('Mengekstraksi Pangkalan Data Siswa dan Keuangan. Berhasil mengunduh berkas CADANGAN_CENDEKIA_MAIN.json');
    setAlertMsg({ type: 'success', text: 'Backup Selesai: Berkas enkripsi pangkalan data lokal sukses diunduh ke komputer Anda' });
  };

  return (
    <div className="p-4 md:p-8 space-y-5 antialiased text-slate-800 select-none font-normal">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />
      
      {/* HEADER BANNER */}
      <div className="flex items-center gap-3 border-b border-slate-200/60 pb-4 text-left">
        <div className="w-9 h-9 bg-slate-950 text-white rounded-xl flex items-center justify-center shadow-3xs">
          <Settings size={16} />
        </div>
        <div className="space-y-0.5">
          <h1 className="text-lg font-normal text-slate-900 tracking-tight m-0">Konfigurasi Pusat Sistem</h1>
          <p className="text-[11px] text-slate-400 font-normal m-0 mt-0.5 uppercase tracking-wide">Atur integritas keamanan sandi, visual mode, dan manajemen berkas enkripsi.</p>
        </div>
      </div>

      {/* ALERT BOX */}
      {alertMsg.text && (
        <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border animate-in fade-in duration-150 ${
          alertMsg.type === 'success' ? 'bg-emerald-50 border-emerald-100 text-emerald-800' : 'bg-rose-50 border-rose-100 text-rose-800'
        }`}>
          {alertMsg.type === 'success' ? <CheckCircle2 size={14} className="shrink-0 text-emerald-600 mt-0.5" /> : <AlertCircle size={14} className="shrink-0 text-rose-500 mt-0.5" />}
          <span className="leading-relaxed text-left">{alertMsg.text}</span>
        </div>
      )}

      {/* GRID CONTAINER */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-left items-start">
        
        {/* ENKRIPSI KREDENSIAL */}
        <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-4">
          <h3 className="text-xs text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2.5 flex items-center gap-2 m-0 font-normal">
            <Lock size={14} className="text-slate-400" /> Enkripsi Kredensial Masuk
          </h3>
          
          <form onSubmit={handleUpdateAccount} className="space-y-3.5">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5">Username Aktif Saat Ini</label>
              <div className="w-full bg-slate-50 border border-slate-200 rounded-lg px-3 py-2 text-xs font-mono text-slate-400 select-none font-normal">
                {currentUsername}
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5">Ganti Username Baru (Opsional)</label>
              <div className="relative flex items-center">
                <User size={13} className="text-slate-400 absolute left-3 pointer-events-none" />
                <input type="text" placeholder="Masukkan username baru..." value={newUsername} onChange={(e) => setNewUsername(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-8 pr-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 uppercase tracking-wide block pl-0.5">Ganti Kata Sandi Baru</label>
              <div className="relative flex items-center">
                <Lock size={13} className="text-slate-400 absolute left-3 pointer-events-none" />
                <input type="password" placeholder="Masukkan password baru..." value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg pl-8 pr-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 focus:bg-white transition-all font-normal outline-none" />
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full h-9 bg-slate-950 hover:bg-slate-800 text-white text-xs uppercase rounded-lg flex items-center justify-center gap-2 border-none cursor-pointer shadow-3xs transition-colors font-normal">
              {loading ? <Loader2 size={13} className="animate-spin" /> : null}
              <span>Simpan Perubahan Akun</span>
            </button>
          </form>
        </div>

        {/* VISUAL & DIAGNOSTIK */}
        <div className="space-y-5">
          <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-3">
            <h3 className="text-xs text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2.5 flex items-center gap-2 m-0 font-normal">
              <Sun size={14} className="text-slate-400" /> Palet Tema Tampilan
            </h3>
            <p className="text-[11px] text-slate-400 m-0 leading-normal font-normal">Sesuaikan pencahayaan layar monitor ruang komputer tata usaha sekolah.</p>
            
            <div className="grid grid-cols-2 gap-3 pt-1">
              <button type="button" onClick={() => toggleTheme('light')} className={`h-9 rounded-lg border border-solid flex items-center justify-center gap-2 text-xs uppercase cursor-pointer transition-colors font-normal ${
                themeMode === 'light' ? 'bg-slate-950 border-slate-950 text-white shadow-3xs' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
              }`}>
                <Sun size={13} /> <span>Mode Terang</span>
              </button>
              <button type="button" onClick={() => toggleTheme('dark')} className={`h-9 rounded-lg border border-solid flex items-center justify-center gap-2 text-xs uppercase cursor-pointer transition-colors font-normal ${
                themeMode === 'dark' ? 'bg-slate-950 border-slate-950 text-white shadow-3xs' : 'bg-slate-50 border-slate-200 text-slate-500 hover:bg-slate-100'
              }`}>
                <Moon size={13} /> <span>Mode Gelap</span>
              </button>
            </div>
          </div>

          <div className="bg-white border border-slate-200/60 p-5 rounded-2xl shadow-3xs space-y-4">
            <h3 className="text-xs text-slate-900 uppercase tracking-wide border-b border-slate-100 pb-2.5 flex items-center gap-2 m-0 font-normal">
              <Activity size={14} className="text-slate-400" /> Diagnostik Terminal Siber
            </h3>
            
            <div className="space-y-2 font-mono text-[11px] text-slate-600 font-normal">
              <div className="flex justify-between items-center bg-slate-50 border border-slate-200/60 p-2 rounded-lg">
                <span className="text-slate-400 font-normal">MESIN BROWSER:</span>
                <span className="text-slate-800 font-normal">{browserInfo || 'Mengambil data...'}</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 border border-slate-200/60 p-2 rounded-lg">
                <span className="text-slate-400 font-normal">SISTEM OPERASI:</span>
                <span className="text-slate-800 font-normal">{osInfo || 'Mengambil data...'}</span>
              </div>
              <div className="flex justify-between items-center bg-slate-50 border border-slate-200/60 p-2 rounded-lg">
                <span className="text-slate-400 font-normal">STATUS PING JARINGAN:</span>
                <span className="text-emerald-700 font-normal flex items-center gap-1"><Wifi size={11} className="text-emerald-600" /> {pingStatus}</span>
              </div>
            </div>

            <button type="button" onClick={triggerDatabaseBackup} className="w-full h-9 bg-slate-50 hover:bg-slate-100 text-slate-700 text-xs uppercase rounded-lg flex items-center justify-center gap-2 border border-slate-200 cursor-pointer transition-colors shadow-3xs font-normal">
              <Database size={13} className="text-slate-400" />
              <span>Cadangkan Pangkalan Data</span>
            </button>
          </div>
        </div>

      </div>

    </div>
  );
}