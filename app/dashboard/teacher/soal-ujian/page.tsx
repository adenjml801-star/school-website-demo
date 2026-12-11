import { useSchoolSettings } from '@/lib/use-school-settings';
'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { 
  FileText, FileDown, Upload, Loader2, Eye 
} from 'lucide-react';
import ExamTemplate, { ExamHeaderData } from './components/examtemplate';

interface SubmissionRecord {
  id: string;
  subject: string;
  class_grade: string;
  exam_type: string;
  file_url: string;
  status: string;
  rejection_reason?: string;
  created_at: string;
}

export default function TeacherExamSubmissionPage() {
  const schoolCfg = useSchoolSettings();
  const [submissions, setSubmissions] = useState<SubmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [teacherName, setTeacherName] = useState('');
  const [teacherId, setTeacherId] = useState('');

  const [formData, setFormData] = useState<ExamHeaderData>({
    subject: '',
    class_grade: 'X',
    exam_type: 'UTS',
    teacher_name: ''
  });
  
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const fetchTeacherDataAndSubmissions = async () => {
    setLoading(true);
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) setTeacherId(user.id);

      const localData = localStorage.getItem('teacher');
      let currentName = 'Guru Pendidik';
      
      if (localData) {
        const parsedTeacher = JSON.parse(localData);
        currentName = parsedTeacher.name || 'Guru Pendidik';
      }
      
      setTeacherName(currentName);
      setFormData((prev: ExamHeaderData) => ({ ...prev, teacher_name: currentName }));

      if (user) {
        const { data, error } = await supabase
          .from('exam_submissions')
          .select('*')
          .eq('teacher_id', user.id)
          .order('created_at', { ascending: false });

        if (error) throw error;
        if (data) setSubmissions(data);
      }

    } catch (err) {
      console.error('Error fetching teacher dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeacherDataAndSubmissions();
  }, []);

  // DOWNLOAD GENERATOR TEMPLATE WORD
  const handleDownloadTemplateDoc = () => {
    if (!formData.subject) {
      alert('Mohon isi kolom Mata Pelajaran terlebih dahulu!');
      return;
    }

    const absoluteKopUrl = typeof window !== 'undefined' 
      ? (schoolCfg.kop_surat_url?.startsWith("http") ? schoolCfg.kop_surat_url : `${window.location.origin}${schoolCfg.kop_surat_url || "/logo/kop.png"}`) 
      : '';

    const htmlContent = `
      <html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'>
      <head>
        <!--[if gte mso 9]>
        <xml>
          <w:WordDocument>
            <w:View>Print</w:View>
            <w:Zoom>100</w:Zoom>
            <w:DoNotOptimizeForBrowser/>
          </w:WordDocument>
        </xml>
        <![endif]-->
        <meta charset="utf-8">
        <style>
          @page WordSection1 {
            size: 21.0cm 29.7cm;
            margin: 0.8cm 2.0cm 2.0cm 2.0cm;
            mso-header-margin: 36.0pt;
            mso-footer-margin: 36.0pt;
            mso-paper-source: 0;
          }
          div.WordSection1 {
            page: WordSection1;
          }
          body {
            font-family: Arial, sans-serif;
            font-size: 11pt;
            color: #000000;
            line-height: 1.3;
          }
          table {
            border-collapse: collapse;
            mso-table-lspace: 0pt;
            mso-table-rspace: 0pt;
          }
          td {
            font-family: Arial, sans-serif;
          }
        </style>
      </head>
      <body>
        <div class="WordSection1">
          
          <!-- 1. KOP SURAT BANNER -->
          <div style="text-align: center; margin-bottom: 8pt;">
            <img src="${absoluteKopUrl}" style="width: 100%; max-width: 100%; height: auto; display: block;" width="650" alt="Kop Surat" />
          </div>

          <!-- 2. JUDUL UTAMA -->
          <div style="text-align: center; font-size: 12pt; font-weight: bold; text-transform: uppercase; margin-bottom: 10pt;">
            LEMBAR SOAL ${formData.exam_type} SEMESTER<br />
            TAHUN AJARAN 2026/2027
          </div>

          <!-- 3. TABEL IDENTITAS (RAPAT) -->
          <table width="100%" border="0" cellSpacing="0" cellPadding="2" style="width: 100%; border-collapse: collapse; font-size: 10pt; margin-bottom: 12pt;">
            <tbody>
              <tr>
                <td width="18%" style="font-weight: bold; padding: 2pt 4pt;">Mata Pelajaran</td>
                <td width="32%" style="padding: 2pt 4pt;">: ${formData.subject}</td>
                <td width="18%" style="font-weight: bold; padding: 2pt 4pt;">Kelas / Rombel</td>
                <td width="32%" style="padding: 2pt 4pt;">: Kelas ${formData.class_grade}</td>
              </tr>
              <tr>
                <td style="font-weight: bold; padding: 2pt 4pt;">Guru Pengampu</td>
                <td style="padding: 2pt 4pt;">: ${formData.teacher_name}</td>
                <td style="font-weight: bold; padding: 2pt 4pt;">Nama Siswa</td>
                <td style="padding: 2pt 4pt; color: #94a3b8; font-style: italic;">: ..........................................</td>
              </tr>
            </tbody>
          </table>

          <!-- 4. PETUNJUK UMUM -->
          <div style="border: 1pt dashed #000000; padding: 8pt; margin-bottom: 14pt; background-color: #fafafa; font-size: 9.5pt;">
            <strong>PETUNJUK UMUM:</strong>
            <ol style="margin: 3pt 0 0 15pt; padding: 0;">
              <li>Awali ujian dengan berdoa kepada Tuhan Yang Maha Esa.</li>
              <li>Tuliskan nama dan nomor peserta Anda pada kolom identitas yang disediakan di atas.</li>
              <li>Periksa dan bacalah soal-soal dengan teliti sebelum Anda menjawabnya.</li>
              <li>Dilarang bekerja sama atau menggunakan gawai (HP) selama ujian berlangsung.</li>
            </ol>
          </div>

          <!-- 5. AREA SOAL (NOMOR 1 KOSONG DENGAN TITIK) -->
          <div style="font-size: 10.5pt; font-weight: bold; text-transform: uppercase; margin-bottom: 10pt; border-bottom: 1pt solid #000000; padding-bottom: 3pt;">
            I. Pilihlah salah satu jawaban yang paling tepat dengan memberi tanda silang (X)!
          </div>

          <table width="100%" border="0" cellSpacing="0" cellPadding="2" style="width: 100%; font-size: 10pt; margin-bottom: 15pt;">
            <tbody>
              <tr>
                <td width="20" valign="top" align="left" style="font-weight: bold;">1.</td>
                <td valign="top">&nbsp;</td>
              </tr>
            </tbody>
          </table>

        </div>
      </body>
      </html>
    `;

    const blob = new Blob(['\ufeff' + htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `SOAL_${formData.exam_type}_${formData.subject.toUpperCase().replace(/\s+/g, '_')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleUploadAndSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedFile || !formData.subject) return;

    setUploading(true);
    try {
      const fileExt = selectedFile.name.split('.').pop();
      const filename = `${teacherId || 'anon'}/${Date.now()}_soal.${fileExt}`;

      const { error: uploadError } = await supabase.storage
        .from('exam-files')
        .upload(filename, selectedFile, { cacheControl: '3600', upsert: true });

      if (uploadError) throw uploadError;

      const { data: { publicUrl } } = supabase.storage
        .from('exam-files')
        .getPublicUrl(filename);

      await supabase.from('exam_submissions').insert({
        teacher_id: teacherId,
        teacher_name: teacherName,
        subject: formData.subject,
        class_grade: formData.class_grade,
        exam_type: formData.exam_type,
        file_url: publicUrl,
        status: 'Pending'
      });

      alert('Berhasil mengirim berkas soal!');
      setSelectedFile(null);
      setFormData((prev: ExamHeaderData) => ({ ...prev, subject: '' }));
      fetchTeacherDataAndSubmissions();
    } catch (err) {
      alert('Gagal mengunggah berkas.');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 text-slate-800 antialiased text-left font-sans">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="border-b border-slate-200 pb-4">
          <h1 className="text-xl font-bold text-slate-900 flex items-center gap-2 m-0 tracking-tight">
            <FileText className="text-blue-600 w-5 h-5" /> Portal Distribusi Lembar Ujian Guru
          </h1>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-white rounded-xl border border-slate-200">
            <Loader2 className="w-6 h-6 text-slate-600 animate-spin mx-auto mb-2" />
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 bg-white p-5 rounded-xl border border-slate-200 shadow-xs space-y-4">
              <form onSubmit={handleUploadAndSubmit} className="space-y-3.5 text-xs">
                <div>
                  <label className="font-semibold block mb-1">Nama Guru Pengampu</label>
                  <input type="text" value={formData.teacher_name} disabled className="w-full h-9 px-3 bg-slate-100 border border-slate-200 rounded-lg text-slate-500 font-medium" />
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-semibold block mb-1">Tingkatan Kelas</label>
                    <select value={formData.class_grade} onChange={(e) => setFormData((prev: ExamHeaderData) => ({ ...prev, class_grade: e.target.value }))} className="w-full h-9 px-2 bg-white border border-slate-200 rounded-lg">
                      <option value="X">Kelas X</option>
                      <option value="XI">Kelas XI</option>
                      <option value="XII">Kelas XII</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold block mb-1">Jenis Ujian</label>
                    <input 
                      type="text" 
                      placeholder="Contoh: UTS / UAS / UH" 
                      value={formData.exam_type} 
                      onChange={(e) => setFormData((prev: ExamHeaderData) => ({ ...prev, exam_type: e.target.value }))} 
                      className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg"
                      required 
                    />
                  </div>
                </div>

                <div>
                  <label className="font-semibold block mb-1">Mata Pelajaran</label>
                  <input type="text" placeholder="Contoh: Biologi" value={formData.subject} onChange={(e) => setFormData((prev: ExamHeaderData) => ({ ...prev, subject: e.target.value }))} className="w-full h-9 px-3 bg-white border border-slate-200 rounded-lg" required />
                </div>
                
                <div className="flex gap-2">
                  <button type="button" onClick={handleDownloadTemplateDoc} className="flex-1 h-8 bg-amber-500 text-white rounded-lg flex items-center justify-center gap-1.5 font-medium border-none cursor-pointer hover:bg-amber-600 transition-colors">
                    <FileDown size={14} /> Template Word
                  </button>
                  <button type="button" onClick={() => setIsPreviewOpen(true)} className="h-8 px-3 bg-slate-700 text-white rounded-lg flex items-center justify-center gap-1 border-none cursor-pointer hover:bg-slate-800 transition-colors">
                    <Eye size={13} /> Live A4
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="border border-dashed border-slate-300 rounded-xl p-4 bg-slate-50 text-center relative">
                    <input type="file" accept=".doc,.docx" onChange={(e) => { if (e.target.files?.[0]) setSelectedFile(e.target.files[0]); }} className="absolute inset-0 opacity-0 cursor-pointer w-full h-full" />
                    <Upload className="w-5 h-5 text-slate-400 mx-auto mb-1" />
                    <p className="m-0 text-[11px] truncate">{selectedFile ? selectedFile.name : 'Pilih Berkas Soal'}</p>
                  </div>
                </div>

                <button type="submit" disabled={uploading} className="w-full h-9 bg-blue-600 text-white font-semibold rounded-lg flex items-center justify-center border-none cursor-pointer disabled:bg-slate-300">
                  {uploading ? <Loader2 size={14} className="animate-spin" /> : 'Kirim Berkas'}
                </button>
              </form>
            </div>

            <div className="lg:col-span-7 bg-white p-5 rounded-xl border border-slate-200 shadow-xs">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-50 border-b">
                      <th className="p-2.5">Mata Pelajaran</th>
                      <th className="p-2.5">Status Portal TU</th>
                      <th className="p-2.5">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {submissions.map((item) => (
                      <tr key={item.id} className="border-b">
                        <td className="p-2.5 font-semibold uppercase">{item.subject} ({item.exam_type} - Kelas {item.class_grade})</td>
                        <td className="p-2.5">
                          {item.status === 'Pending' && <span className="text-amber-600">🕒 Diperiksa</span>}
                          {item.status === 'Disetujui' && <span className="text-green-600">✅ Siap Cetak</span>}
                          {item.status === 'Ditolak' && <span className="text-red-600">❌ Revisi</span>}
                        </td>
                        <td className="p-2.5"><a href={item.file_url} target="_blank" rel="noreferrer" className="text-blue-600">Unduh</a></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </div>

      {isPreviewOpen && (
        <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs z-[999] flex items-center justify-center p-4">
          <div className="bg-slate-800 rounded-2xl p-5 max-w-4xl w-full shadow-2xl space-y-4 max-h-[95vh] flex flex-col">
            <div className="flex justify-between items-center text-white border-b pb-2">
              <span className="text-xs font-bold uppercase">Live A4 View</span>
              <button onClick={() => setIsPreviewOpen(false)} className="w-6 h-6 bg-slate-700 text-white rounded-full flex items-center justify-center cursor-pointer border-none">✕</button>
            </div>
            <div className="flex-1 overflow-y-auto bg-slate-900 p-4 rounded-xl flex items-start justify-center">
              <div className="shadow-2xl scale-90 origin-top">
                <ExamTemplate data={formData} />
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}