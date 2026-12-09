export default function DashboardPage() {
  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm text-center max-w-sm w-full">
        <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center mx-auto mb-4 text-xl font-black">
          H
        </div>
        <h1 className="text-sm font-black text-slate-800 uppercase tracking-wider">Dashboard Utama</h1>
        <p className="text-xs text-slate-400 mt-1 font-medium">
          Sistem Manajemen Akademik Terpadu SMA Cendekia Nusantara. Silakan akses portal resmi sesuai hak akses Anda.
        </p>
      </div>
    </div>
  );
}