'use client';

import React, { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  Archive, Search, Trash2, Edit3, RefreshCw, Loader2, X, Save, FileText, Filter, CheckCircle2, AlertCircle, Eye, Calendar
} from 'lucide-react';

export default function ArsipPersuratanPage() {
  // DATA ARSIP
  const [archives, setArchives] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

  // MODAL EDIT STATE
  const [editingItem, setEditingItem] = useState<any | null>(null);
  const [saving, setSaving] = useState<boolean>(false);
  const [editForm, setEditForm] = useState({
    nomor_surat_lengkap: '',
    nama_penerima: '',
    target_subjek: 'SISWA',
    jenis_surat: 'SK',
    keperluan: ''
  });

  // NOTIFIKASI
  const [notif, setNotif] = useState<{ type: 'success' | 'error'; msg: string } | null>(null);

  // FETCH ALL ARSIP DARI SUPABASE
  const fetchArchives = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('school_mail')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      if (data) setArchives(data);
    } catch (err: any) {
      console.error('Error load archives:', err);
      showNotif('error', 'Gagal memuat data arsip surat.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArchives();
  }, []);

  const showNotif = (type: 'success' | 'error', msg: string) => {
    setNotif({ type, msg });
    setTimeout(() => setNotif(null), 4000);
  };

  // FILTER & SEARCH LOGIC
  const filteredArchives = archives.filter((item) => {
    const matchesSearch = 
      String(item.nomor_surat_lengkap || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(item.nama_penerima || '').toLowerCase().includes(searchQuery.toLowerCase()) ||
      String(item.keperluan || '').toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter = 
      filterCategory === 'ALL' || item.target_subjek === filterCategory;

    return matchesSearch && matchesFilter;
  });

  // PROSES HAPUS ARSIP
  const handleDelete = async (id: number) => {
    if (!confirm('Apakah Anda yakin ingin menghapus data arsip surat ini?')) return;
    try {
      const { error } = await supabase.from('school_mail').delete().eq('id', id);
      if (error) throw error;
      
      showNotif('success', 'Arsip surat berhasil dihapus.');
      setArchives(prev => prev.filter(a => a.id !== id));
    } catch (err: any) {
      showNotif('error', 'Gagal menghapus arsip: ' + err.message);
    }
  };

  // BUKA MODAL EDIT
  const handleOpenEdit = (item: any) => {
    setEditingItem(item);
    setEditForm({
      nomor_surat_lengkap: item.nomor_surat_lengkap || '',
      nama_penerima: item.nama_penerima || '',
      target_subjek: item.target_subjek || 'SISWA',
      jenis_surat: item.jenis_surat || 'SK',
      keperluan: item.keperluan || ''
    });
  };

  // PROSES SIMPAN EDIT AN SURAT
  const handleSaveEdit = async () => {
    if (!editingItem) return;
    setSaving(true);
    try {
      const { error } = await supabase
        .from('school_mail')
        .update({
          nomor_surat_lengkap: editForm.nomor_surat_lengkap,
          nama_penerima: editForm.nama_penerima,
          target_subjek: editForm.target_subjek,
          jenis_surat: editForm.jenis_surat,
          keperluan: editForm.keperluan,
          updated_at: new Date().toISOString()
        })
        .eq('id', editingItem.id);

      if (error) throw error;

      showNotif('success', 'Data arsip surat berhasil diperbarui!');
      setEditingItem(null);
      await fetchArchives();
    } catch (err: any) {
      showNotif('error', 'Gagal memperbarui arsip: ' + err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100 p-4 md:p-8 font-sans text-slate-900 select-none">
      
      <div className="max-w-[210mm] mx-auto space-y-6">
        
        {/* HEADER PAGE */}
        <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-3xs flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h1 className="text-lg font-bold text-slate-900 m-0 flex items-center gap-2">
              <Archive className="w-6 h-6 text-blue-900" /> Pusat Arsip Surat Resmi Sekolah
            </h1>
            <p className="text-xs text-slate-400 m-0 mt-1">Kelola, edit perbaikan data, dan pantau seluruh riwayat surat yang telah diterbitkan.</p>
          </div>

          <button
            onClick={fetchArchives}
            disabled={loading}
            className="h-10 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold flex items-center gap-2 border-none cursor-pointer transition-colors"
          >
            <RefreshCw size={15} className={loading ? 'animate-spin' : ''} /> Segarkan Data
          </button>
        </div>

        {/* NOTIFIKASI */}
        {notif && (
          <div className={`p-4 rounded-xl text-xs font-semibold flex items-center gap-2 shadow-xs ${
            notif.type === 'success' ? 'bg-emerald-50 text-emerald-800 border border-emerald-200' : 'bg-rose-50 text-rose-800 border border-rose-200'
          }`}>
            {notif.type === 'success' ? <CheckCircle2 size={16} /> : <AlertCircle size={16} />}
            <span>{notif.msg}</span>
          </div>
        )}

        {/* BAR PENCARIAN & FILTER */}
        <div className="bg-white p-4 rounded-2xl border border-slate-200/80 shadow-3xs flex flex-col sm:flex-row gap-3">
          
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400 pointer-events-none" />
            <input
              type="text"
              placeholder="Cari nomor surat, nama penerima, atau perihal..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full h-10 bg-slate-50 border border-slate-200 rounded-xl pl-10 pr-3 text-xs outline-none focus:border-blue-900 font-medium"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter size={15} className="text-slate-400" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="h-10 bg-slate-50 border border-slate-200 rounded-xl px-3 text-xs font-bold text-slate-800 outline-none focus:border-blue-900 cursor-pointer"
            >
              <option value="ALL">Semua Kategori (Siswa, Guru, Kelas)</option>
              <option value="SISWA">🎓 Surat Siswa Individual</option>
              <option value="GURU">💼 Surat Guru / Tendik</option>
              <option value="KELAS">👥 Surat Edaran Per Kelas</option>
            </select>
          </div>

        </div>

        {/* TABEL DATA ARSIP SURAT */}
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-3xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                  <th className="p-4">No. Surat</th>
                  <th className="p-4">Subjek Target</th>
                  <th className="p-4">Penerima / Sasaran</th>
                  <th className="p-4">Perihal & Keperluan</th>
                  <th className="p-4">Tanggal Diterbitkan</th>
                  <th className="p-4 text-center">Aksi / Edit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {loading ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      <Loader2 className="w-5 h-5 animate-spin inline mr-2 text-blue-900" /> Memuat daftar arsip surat...
                    </td>
                  </tr>
                ) : filteredArchives.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="p-8 text-center text-slate-400 italic">
                      Tidak ada arsip surat yang ditemukan...
                    </td>
                  </tr>
                ) : (
                  filteredArchives.map((mail) => (
                    <tr key={mail.id} className="hover:bg-blue-50/40 transition-colors">
                      <td className="p-4 font-mono font-bold text-blue-900">{mail.nomor_surat_lengkap || '-'}</td>
                      <td className="p-4">
                        <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold ${
                          mail.target_subjek === 'KELAS' ? 'bg-amber-100 text-amber-800' :
                          mail.target_subjek === 'GURU' ? 'bg-emerald-100 text-emerald-800' : 'bg-blue-100 text-blue-800'
                        }`}>
                          {mail.target_subjek === 'KELAS' ? 'EDARAN KELAS' : mail.target_subjek === 'GURU' ? 'GURU / STAF' : 'SISWA'}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-slate-900">{mail.nama_penerima || '-'}</td>
                      <td className="p-4 max-w-xs truncate" title={mail.keperluan || ''}>{mail.keperluan || '-'}</td>
                      <td className="p-4 text-slate-500 font-medium">
                        {new Date(mail.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </td>
                      <td className="p-4 text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleOpenEdit(mail)}
                            className="p-1.5 text-blue-700 hover:bg-blue-100 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                            title="Edit / Perbaiki Surat"
                          >
                            <Edit3 size={15} />
                          </button>
                          <button
                            onClick={() => handleDelete(mail.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-100 rounded-lg transition-colors border-none bg-transparent cursor-pointer"
                            title="Hapus Arsip"
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

      </div>

      {/* MODAL EDIT DATA SURAT */}
      {editingItem && (
        <div className="fixed inset-0 z-50 bg-slate-900/40 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            
            <div className="flex justify-between items-center border-b pb-3 border-slate-100">
              <h3 className="text-sm font-bold text-slate-900 m-0 flex items-center gap-2">
                <Edit3 className="w-4 h-4 text-blue-900" /> Edit / Koreksi Arsip Surat
              </h3>
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="text-slate-400 hover:text-slate-600 bg-transparent border-none cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Nomor Surat Resmi</label>
                <input
                  type="text"
                  value={editForm.nomor_surat_lengkap}
                  onChange={(e) => setEditForm({ ...editForm, nomor_surat_lengkap: e.target.value })}
                  className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-mono font-bold text-slate-800 outline-none focus:border-blue-900 text-xs"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Nama Penerima / Sasaran Surat</label>
                <input
                  type="text"
                  value={editForm.nama_penerima}
                  onChange={(e) => setEditForm({ ...editForm, nama_penerima: e.target.value })}
                  className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-bold text-slate-800 outline-none focus:border-blue-900 text-xs"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Kategori Target</label>
                  <select
                    value={editForm.target_subjek}
                    onChange={(e) => setEditForm({ ...editForm, target_subjek: e.target.value })}
                    className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-2 font-bold text-slate-800 outline-none cursor-pointer text-xs"
                  >
                    <option value="SISWA">SISWA</option>
                    <option value="GURU">GURU / TENDIK</option>
                    <option value="KELAS">EDARAN KELAS</option>
                  </select>
                </div>

                <div>
                  <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Kode Jenis</label>
                  <input
                    type="text"
                    value={editForm.jenis_surat}
                    onChange={(e) => setEditForm({ ...editForm, jenis_surat: e.target.value })}
                    className="w-full h-9 bg-slate-50 border border-slate-200 rounded-xl px-3 font-bold text-slate-800 outline-none focus:border-blue-900 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-bold uppercase block mb-1">Isi Perihal / Keperluan Surat</label>
                <textarea
                  rows={4}
                  value={editForm.keperluan}
                  onChange={(e) => setEditForm({ ...editForm, keperluan: e.target.value })}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 outline-none focus:border-blue-900 resize-y"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-slate-100">
              <button
                type="button"
                onClick={() => setEditingItem(null)}
                className="h-9 px-4 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold border-none cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={handleSaveEdit}
                disabled={saving}
                className="h-9 px-4 bg-blue-900 hover:bg-blue-950 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 border-none cursor-pointer shadow-xs"
              >
                {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />} Simpan Perubahan
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}