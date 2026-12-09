'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export function useSchoolSettings() {
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    async function fetchSettings() {
      try {
        const { data } = await supabase
          .from('school_settings')
          .select('*')
          .eq('id', 1)
          .maybeSingle();

        if (data) {
          setSettings(data);
        }
      } catch (error) {
        console.error('Gagal mengambil pengaturan sekolah:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchSettings();
  }, []);

  return { settings, loading };
}