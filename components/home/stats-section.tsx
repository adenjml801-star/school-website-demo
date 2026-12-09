'use client';

import { useEffect, useState, useRef } from 'react';
import { Users, Building2, Monitor, FlaskConical, GraduationCap } from 'lucide-react';

const stats = [
  { icon: Users, value: 100, suffix: '+', label: 'Siswa Aktif', description: 'Siswa yang terdaftar aktif' },
  { icon: GraduationCap, value: 20, suffix: '+', label: 'Guru Profesional', description: 'Tenaga pengajar berkualitas' },
  { icon: Building2, value: 2, suffix: '', label: 'Gedung Sekolah', description: 'Fasilitas gedung modern' },
  { icon: Monitor, value: 30, suffix: ' Unit', label: 'Lab Komputer', description: 'Komputer untuk pembelajaran' },
  { icon: FlaskConical, value: 1, suffix: ' Ruang', label: 'Lab IPA', description: 'Laboratorium lengkap' },
];

function AnimatedCounter({ value, suffix, isVisible }: { value: number; suffix: string; isVisible: boolean }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    if (!isVisible) return;
    const duration = 2000;
    const steps = 60;
    const increment = value / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= value) {
        setCount(value);
        clearInterval(timer);
      } else {
        setCount(Math.floor(current));
      }
    }, duration / steps);
    return () => clearInterval(timer);
  }, [value, isVisible]);

  return (
    <span className="text-4xl lg:text-5xl font-bold text-gray-900">
      {count.toLocaleString()}{suffix}
    </span>
  );
}

export function StatsSection() {
  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setIsVisible(true); observer.disconnect(); } },
      { threshold: 0.2 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);
    return () => observer.disconnect();
  }, []);

  return (
    <section ref={sectionRef} className="py-20 bg-white">
      <div className="container mx-auto px-4">
        <div className="text-center mb-12">
          <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-4">
            SMA Cendekia Nusantara dalam Angka
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Komitmen kami dalam menyediakan pendidikan berkualitas tercermin dalam berbagai aspek sekolah
          </p>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-5 gap-6">
          {stats.map((stat, index) => (
            <div 
              key={index}
              className="flex flex-col items-center text-center p-6 rounded-2xl border border-gray-100 bg-gray-50 hover:border-blue-200 transition-all duration-300"
            >
              <div className="flex items-center justify-center w-14 h-14 rounded-xl bg-blue-50 text-blue-600 mb-4">
                <stat.icon className="w-7 h-7" />
              </div>
              
              <AnimatedCounter value={stat.value} suffix={stat.suffix} isVisible={isVisible} />
              
              <p className="font-semibold text-gray-900 mt-2">{stat.label}</p>
              <p className="text-xs text-gray-500 mt-1">{stat.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}