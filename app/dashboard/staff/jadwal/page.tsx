'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  CalendarPlus, Trash2, Clock, BookOpen, Pencil, XCircle,
  User, Loader2, Calendar, SlidersHorizontal
} from 'lucide-react';

interface Teacher {
  id: string;
  name: string;
}

interface Schedule {
  id: string;
  teacher_id: string;
  day: string;
  class_target: string;
  subject_name: string;
  start_time: string;
  end_time: string;
  teachers?: {
    name: string;
  };
}

export default function StaffScheduleManagement() {
  const [schedules, setSchedules] = useState<Schedule[]>([]);
  const [teachers, setTeachers] = useState<Teacher[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [filterClass, setFilterClass] = useState('SEMUA');
  const [message, setMessage] = useState({ text: '', isError: false });

  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    teacher_id: '',
    day: 'SENIN',
    class_target: 'X', 
    subject_name: '',
    start_time: '07:30',
    end_time: '09:00'
  });

  const daysOrder = ['SENIN', 'SELASA', 'RABU', 'KAMIS', 'JUMAT', 'SABTU'];

  const fetchData = async () => {
    setLoading(true);
    try {
      const { data: teacherData } = await supabase
        .from('teachers')
        .select('id, name')
        .order('name', { ascending: true });

      if (teacherData) {
        setTeachers(teacherData);
        if (teacherData.length > 0 && !formData.teacher_id) {
          setFormData(prev => ({ ...prev, teacher_id: teacherData[0].id }));
        }
      }

      const { data: scheduleData } = await supabase
        .from('teacher_schedules')
        .select('*, teachers:teacher_id(name)')
        .order('day', { ascending: true })
        .order('start_time', { ascending: true });

      if (scheduleData) {
        setSchedules(scheduleData);
      }
    } catch (err: any) {
      console.error('Gagal memuat sinkronisasi data jadwal:', err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleEditClick = (slot: Schedule) => {
    setIsEditing(true);
    setEditingId(slot.id);
    setFormData({
      teacher_id: slot.teacher_id,
      day: slot.day.toUpperCase(),
      class_target: slot.class_target,
      subject_name: slot.subject_name,
      start_time: slot.start_time?.slice(0, 5) || '07:30',
      end_time: slot.end_time?.slice(0, 5) || '09:00'
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({
      teacher_id: teachers.length > 0 ? teachers[0].id : '',
      day: 'SENIN',
      class_target: 'X',
      subject_name: '',
      start_time: '07:30',
      end_time: '09:00'
    });
  };

  const handleSubmitForm = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitLoading(true);
    setMessage({ text: '', isError: false });

    const cleanDay = formData.day.toUpperCase().trim();
    
    // Konformitas jam masuk database format HH:MM:SS 24 Jam murni
    const formattedStart = formData.start_time.split(':').length === 2 ? `${formData.start_time}:00` : formData.start_time;
    const formattedEnd = formData.end_time.split(':').length === 2 ? `${formData.end_time}:00` : formData.end_time;

    try {
      if (isEditing && editingId) {
        const { error } = await supabase
          .from('teacher_schedules')
          .update({
            teacher_id: formData.teacher_id,
            day: cleanDay,
            class_target: formData.class_target,
            subject_name: formData.subject_name.trim(),
            start_time: formattedStart,
            end_time: formattedEnd
          })
          .eq('id', editingId);

        if (error) throw error;
        setMessage({ text: `Sukses: Jadwal kelas ${formData.class_target} berhasil diperbarui bray!`, isError: false });
      } else {
        const { error } = await supabase
          .from('teacher_schedules')
          .insert([
            {
              teacher_id: formData.teacher_id,
              day: cleanDay,
              class_target: formData.class_target,
              subject_name: formData.subject_name.trim(),
              start_time: formattedStart,
              end_time: formattedEnd
            }
          ]);

        if (error) throw error;
        setMessage({ text: `Jadwal mata pelajaran berhasil diplot untuk tingkat Kelas ${formData.class_target}.`, isError: false });
      }

      handleCancelEdit();
      fetchData();
    } catch (err: any) {
      setMessage({ text: `Gagal memproses susunan jadwal: ${err.message}`, isError: true });
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteSchedule = async (id: string, subject: string, day: string) => {
    if (!confirm(`Apakah Anda yakin ingin menghapus jadwal ${subject} pada hari ${day}?`)) return;
    setMessage({ text: '', isError: false });

    try {
      const { error } = await supabase
        .from('teacher_schedules')
        .delete()
        .eq('id', id);

      if (error) throw error;

      setMessage({ text: 'Jadwal pelajaran berhasil dihapus dari sistem database terintegrasi.', isError: false });
      fetchData();
    } catch (err: any) {
      setMessage({ text: `Gagal menghapus rekaman jadwal: ${err.message}`, isError: true });
    }
  };

  const filteredSchedules = filterClass === 'SEMUAL' || filterClass === 'SEMUA'
    ? schedules 
    : schedules.filter(s => s.class_target === filterClass);

  return (
    <div className="min-h-screen bg-slate-50/60 p-4 md:p-8 antialiased text-slate-800 select-none font-normal text-left">
      
      <style dangerouslySetInnerHTML={{__html: `
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');
        * { font-family: 'Poppins', sans-serif !important; letter-spacing: -0.01em; font-weight: 400 !important; }
      `}} />

      <div className="max-w-7xl mx-auto space-y-5">
        
        <div className="border-b border-slate-200/60 pb-4 text-left">
          <h1 className="text-lg text-slate-900 flex items-center gap-2 m-0 tracking-tight font-normal">
            <CalendarPlus className="text-slate-700 w-4 h-4 stroke-[1.5]" /> Manajemen Alokasi Jadwal Pelajaran Utama
          </h1>
          <p className="text-xs text-slate-400 font-normal m-0 mt-0.5">
            Menu Administrasi Staf: Sinkronisasi pemetaan jam mengajar akademik guru dan kelas rombongan belajar siswa.
          </p>
        </div>

        {message.text && (
          <div className={`p-3.5 rounded-xl text-xs font-normal flex items-start gap-2 border text-left animate-in fade-in duration-150 ${
            message.isError ? 'bg-rose-50 border-rose-100 text-rose-800' : 'bg-emerald-50 border-emerald-100 text-emerald-800'
          }`}>
            <span>{message.text}</span>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          
          {/* PANEL KIRI FORM ENTRI DUAL FUNGSI */}
          <div className={`lg:col-span-4 bg-white p-5 rounded-2xl border shadow-3xs space-y-4 text-left transition-all ${isEditing ? 'border-amber-300 ring-2 ring-amber-400/5' : 'border-slate-200/60'}`}>
            <div className="border-b border-slate-100 pb-2.5 flex justify-between items-center">
              <h2 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-slate-400" /> 
                {isEditing ? 'Modifikasi Jadwal Aktif' : 'Plot Slot Jadwal Baru'}
              </h2>
              {isEditing && (
                <button 
                  type="button" 
                  onClick={handleCancelEdit} 
                  className="text-rose-600 hover:text-rose-700 text-[10px] uppercase tracking-wide flex items-center gap-0.5 cursor-pointer bg-transparent border-none outline-none font-normal"
                >
                  <XCircle size={12} /> Batal
                </button>
              )}
            </div>

            <form onSubmit={handleSubmitForm} className="space-y-3.5 font-normal">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Guru Pengajar Resmi</label>
                <select
                  value={formData.teacher_id}
                  onChange={(e) => setFormData({ ...formData, teacher_id: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-2 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-colors cursor-pointer outline-none font-normal"
                  required
                >
                  {teachers.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Nama Mata Pelajaran</label>
                <input
                  type="text"
                  placeholder="Contoh: Matematika Wajib"
                  value={formData.subject_name}
                  onChange={(e) => setFormData({ ...formData, subject_name: e.target.value })}
                  className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs text-slate-800 focus:outline-none focus:border-slate-950 transition-colors outline-none font-normal"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Hari Operasional</label>
                  <select
                    value={formData.day}
                    onChange={(e) => setFormData({ ...formData, day: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 text-slate-800 rounded-lg px-2 text-xs focus:outline-none focus:border-slate-950 cursor-pointer outline-none transition-colors font-normal"
                  >
                    {daysOrder.map(d => (
                      <option key={d} value={d}>{d}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 uppercase block pl-0.5">Kelas Target</label>
                  <select
                    value={formData.class_target}
                    onChange={(e) => setFormData({ ...formData, class_target: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 text-slate-800 rounded-lg px-2 text-xs focus:outline-none focus:border-slate-950 cursor-pointer outline-none transition-colors font-normal"
                  >
                    <option value="X">Kelas X</option>
                    <option value="XI">Kelas XI</option>
                    <option value="XII">Kelas XII</option>
                  </select>
                </div>
              </div>

              {/* JAM INPUT FORMAT 24 JAM TANPA FORMAT RODA AM/PM */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Jam Mulai KBM</label>
                  <input
                    type="time"
                    step="60"
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs font-mono text-slate-800 cursor-pointer outline-none focus:border-slate-950 transition-colors font-normal"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 block pl-0.5 font-normal">Jam Selesai KBM</label>
                  <input
                    type="time"
                    step="60"
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full h-9 bg-slate-50/50 border border-slate-200 rounded-lg px-3 text-xs font-mono text-slate-800 cursor-pointer outline-none focus:border-slate-950 transition-colors font-normal"
                    required
                  />
                </div>
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={submitLoading || teachers.length === 0}
                  className={`w-full h-9 text-white rounded-lg text-xs font-normal shadow-3xs cursor-pointer border-none transition-colors flex items-center justify-center gap-1.5 disabled:opacity-40 uppercase ${
                    isEditing ? 'bg-amber-500 hover:bg-amber-600' : 'bg-slate-950 hover:bg-slate-800'
                  }`}
                >
                  {submitLoading ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : isEditing ? (
                    <span>Perbarui Jadwal</span>
                  ) : (
                    <span>Siar Jadwal Pelajaran</span>
                  )}
                </button>
              </div>
            </form>
          </div>

          {/* PANEL KANAN DISPLAY MATRIX */}
          <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200/60 shadow-3xs space-y-4 text-left">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-100 pb-3">
              <h2 className="text-xs text-slate-900 uppercase tracking-wide m-0 font-normal flex items-center gap-1.5">
                <BookOpen className="w-4 h-4 text-slate-400" /> Agenda Pelajaran Terplot Aktif
              </h2>
              
              <div className="flex items-center gap-2">
                <SlidersHorizontal className="w-3.5 h-3.5 text-slate-300" />
                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="h-8 bg-slate-50 border border-slate-200 rounded-lg px-3 text-xs text-slate-600 focus:outline-none cursor-pointer outline-none transition-colors font-normal"
                >
                  <option value="SEMUA">Semua Rombel Kelas</option>
                  <option value="X">Kelas X</option>
                  <option value="XI">Kelas XI</option>
                  <option value="XII">Kelas XII</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="text-center py-20 bg-white rounded-2xl">
                <Loader2 className="w-5 h-5 text-slate-700 animate-spin mx-auto mb-2" />
                <p className="text-xs font-normal text-slate-400 m-0 uppercase tracking-wide">Menyinkronkan log linear jadwal...</p>
              </div>
            ) : filteredSchedules.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs italic font-normal bg-white rounded-2xl border border-slate-100/40 shadow-3xs">
                Belum ada rekor alokasi jadwal pelajaran yang diplot pada parameter ini.
              </div>
            ) : (
              <div className="space-y-5 max-h-[520px] overflow-y-auto pr-1 custom-scrollbar">
                {daysOrder.map(dayName => {
                  const daySlots = filteredSchedules.filter(s => s.day?.toUpperCase().trim() === dayName);
                  if (daySlots.length === 0) return null;

                  return (
                    <div key={dayName} className="space-y-2.5 text-left">
                      <div className="text-[9px] bg-slate-50 border border-slate-200 text-slate-600 px-2.5 py-0.5 rounded font-normal inline-block tracking-wide uppercase">
                        Hari {dayName.toLowerCase()}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                        {daySlots.map((slot) => (
                          <div key={slot.id} className="bg-white border border-slate-200/60 rounded-xl p-4 text-xs flex justify-between items-center group shadow-3xs hover:border-slate-300 transition-colors min-h-[90px] font-normal">
                            <div className="space-y-1.5 min-w-0 flex-1">
                              <div className="flex items-center gap-2 flex-wrap font-normal">
                                <span className="bg-slate-50 border border-slate-200 text-slate-700 text-[8px] px-1.5 py-0.5 rounded uppercase tracking-wide font-normal">
                                  Kelas {slot.class_target}
                                </span>
                                <span className="text-slate-900 font-normal text-xs truncate uppercase">
                                  {slot.subject_name}
                                </span>
                              </div>
                              
                              <div className="space-y-0.5 text-[11px] text-slate-400 font-normal">
                                <div className="flex items-center gap-1.5 truncate">
                                  <User size={12} className="text-slate-300 shrink-0" />
                                  <span className="truncate">Guru: {slot.teachers?.name || 'Belum Terplot'}</span>
                                </div>
                                <div className="flex items-center gap-1.5 font-mono text-[10px] text-slate-500 pt-0.5">
                                  <Clock size={12} className="text-slate-300 shrink-0" />
                                  <span>{slot.start_time?.slice(0, 5)} - {slot.end_time?.slice(0, 5)} WIB</span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-0.5 shrink-0 ml-2">
                              <button
                                type="button"
                                onClick={() => handleEditClick(slot)}
                                className="p-1.5 text-slate-400 hover:text-amber-600 hover:bg-amber-50 rounded-lg transition-colors cursor-pointer border-none bg-transparent outline-none"
                                title="Edit Jadwal"
                              >
                                <Pencil className="w-3.5 h-3.5 stroke-[1.5]" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteSchedule(slot.id, slot.subject_name, slot.day)}
                                className="p-1.5 text-slate-300 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer border-none bg-transparent outline-none"
                                title="Hapus Jadwal"
                              >
                                <Trash2 className="w-3.5 h-3.5 stroke-[1.5]" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}