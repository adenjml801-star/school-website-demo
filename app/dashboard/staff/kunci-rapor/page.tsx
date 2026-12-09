'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Lock, Unlock, ShieldAlert, CheckCircle2, Loader2, KeyRound } from 'lucide-react';

export default function StaffRaporLockControlPage() {
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);
  const [saving, setSaving] = useState<boolean>(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const fetchLockStatus = async () => {
    setLoading(true);
    try {
      const { data } = await supabase
        .from('system_settings')
        .select('value')
        .eq('key', 'is_rapor_locked')
        .maybeSingle();

      if (data && data.value === 'true') {
        setIsLocked(true);
      } else {
        setIsLocked(false);
      }
    } catch (err) {
      console.error('Gagal memuat status penguncian:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLockStatus();
  }, []);

  const handleToggleLock = async (targetState: boolean) => {
    setSaving(true);
    setToastMessage(null);

    try {
      const { error } = await supabase
        .from('system_settings')
        .upsert(
          { key: 'is_rapor_locked', value: targetState ? 'true' : 'false' },
          { onConflict: 'key' }
        );

      if (error) throw error;

      setIsLocked(targetState);
      setToastMessage(
        targetState
          ? 'Portal Input Nilai Rapor Guru BERHASIL DIKUNCI.'
          : 'Portal Input Nilai Rapor Guru BERHASIL DIBUKA.'
      );
      setTimeout(() => setToastMessage(null), 4000);
    } catch (err: any) {
      alert(`Gagal memperbarui status kunci: ${err.message}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 font-sans text-slate-800 text-left">
      <div className="max-w-xl mx-auto space-y-5">
        
        <div className="border-b border-slate-200/60 pb-3">
          <h1 className="text-lg font-semibold text-slate-900 flex items-center gap-2 m-0">
            <KeyRound className="w-5 h-5 text-slate-700" /> Kontrol Akses Input Rapor Guru
          </h1>
          <p className="text-xs text-slate-400 mt-1 m-0">
            Sakelar pengunci portal pengisian e-rapor untuk mencegah perubahan nilai guru saat periode ujian atau pengolahan data.
          </p>
        </div>

        {loading ? (
          <div className="bg-white p-8 rounded-2xl border border-slate-200 text-center">
            <Loader2 className="w-6 h-6 animate-spin mx-auto text-slate-600 mb-2" />
            <p className="text-xs text-slate-400 m-0">Memuat konfigurasi keamanan...</p>
          </div>
        ) : (
          <div className="bg-white rounded-2xl border border-slate-200/80 p-6 shadow-sm space-y-6">
            
            <div className={`p-4 rounded-xl border flex items-center justify-between gap-4 ${
              isLocked ? 'bg-rose-50 border-rose-200 text-rose-900' : 'bg-emerald-50 border-emerald-200 text-emerald-900'
            }`}>
              <div className="flex items-center gap-3">
                {isLocked ? (
                  <div className="w-10 h-10 rounded-lg bg-rose-600 text-white flex items-center justify-center shrink-0">
                    <Lock size={20} />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Unlock size={20} />
                  </div>
                )}
                <div>
                  <p className="text-xs font-bold uppercase tracking-wide m-0">
                    Status Akses: {isLocked ? 'TERKUNCI (LOCKED)' : 'TERBUKA (OPEN)'}
                  </p>
                  <p className="text-[11px] opacity-80 m-0 mt-0.5">
                    {isLocked 
                      ? 'Seluruh guru tidak dapat menambah atau mengubah nilai di halaman e-rapor.' 
                      : 'Guru dapat dengan bebas melakukan pembaruan nilai e-rapor.'}
                  </p>
                </div>
              </div>
            </div>

            {toastMessage && (
              <div className="p-3 bg-slate-900 text-white text-xs rounded-xl flex items-center gap-2">
                <CheckCircle2 size={15} className="text-emerald-400 shrink-0" />
                <span>{toastMessage}</span>
              </div>
            )}

            <div className="space-y-3">
              <p className="text-xs font-medium text-slate-600 m-0">Ubah Status Penguncian Akses:</p>
              
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  disabled={saving || isLocked}
                  onClick={() => handleToggleLock(true)}
                  className="h-11 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border-none cursor-pointer transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Lock size={15} />}
                  <span>Kunci Input Rapor</span>
                </button>

                <button
                  type="button"
                  disabled={saving || !isLocked}
                  onClick={() => handleToggleLock(false)}
                  className="h-11 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-semibold flex items-center justify-center gap-2 border-none cursor-pointer transition-colors disabled:opacity-50"
                >
                  {saving ? <Loader2 size={14} className="animate-spin" /> : <Unlock size={15} />}
                  <span>Buka Akses Rapor</span>
                </button>
              </div>
            </div>

            <div className="bg-slate-50 p-3 rounded-xl border border-slate-200 text-[11px] text-slate-500 leading-relaxed">
              <p className="font-semibold text-slate-700 m-0 mb-1 flex items-center gap-1">
                <ShieldAlert size={13} className="text-amber-500" /> Catatan Staf Akademik:
              </p>
              Gunakan tombol <strong>Kunci Input Rapor</strong> pada saat pelaksanaan Ujian Akhir Semester (PAS/SAS), pencetakan lembar fisik rapor, atau penutupan batas akhir penyerahan nilai oleh guru.
            </div>

          </div>
        )}

      </div>
    </div>
  );
}