"use client"

import { useRouter } from 'next/navigation'

export default function LogoutButton() {
  const router = useRouter()

  const handleLogout = () => {
    // 1. Bersihkan session login custom lu
    // Silakan hapus tanda komentar (//) di bawah ini sesuai cara lu nyimpen session pas login kemarin:
    
    // localStorage.removeItem('user') 
    // sessionStorage.clear()
    // document.cookie = "session=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/;"

    // 2. Tendang user balik ke website utama (Landing Page)
    router.push('/')
    router.refresh()
  }

  return (
    <button
      onClick={handleLogout}
      className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-red-600 hover:bg-red-700 rounded-lg shadow-sm transition-colors"
    >
      <svg 
        xmlns="http://www.w3.org/2000/svg" 
        fill="none" 
        viewBox="0 0 24 24" 
        strokeWidth={2} 
        stroke="currentColor" 
        className="w-4 h-4"
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" />
      </svg>
      Keluar ke Website
    </button>
  )
}