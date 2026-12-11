'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

export interface SchoolSettingsData {
  nama_sekolah: string;
  npsn: string;
  sk_pendirian: string;
  tgl_pendirian: string;
  alamat_sekolah: string;
  telepon: string;
  email: string;
  nama_kepsek: string;
  nip_kepsek: string;
  sambutan_kepsek: string;
  hero_title: string;
  hero_subtitle: string;
  pengumuman_ticker: string;
  logo_url: string;
  foto_kepsek_url: string;
  stempel_url: string;
  ttd_kepsek_url: string;
  kop_surat_url: string;
  hero_bg_url: string;
}

export const DEFAULT_SCHOOL_SETTINGS: SchoolSettingsData = {
  nama_sekolah: 'SMA CENDEKIA NUSANTARA',
  npsn: '20298765',
  sk_pendirian: 'SK Pendirian No: 732/102.5.9/PR/2000',
  tgl_pendirian: '8 Agustus 2000',
  alamat_sekolah: 'Jl. Cendekia Raya No. 88, Kec. Bogor Tengah, Kota Bogor, Jawa Barat 16121',
  telepon: '0812-9900-8877',
  email: 'info@smacendekianusantara.sch.id',
  nama_kepsek: 'Drs. H. Ahmad Fauzan, M.Pd.',
  nip_kepsek: '197204151998021001',
  sambutan_kepsek: '',
  hero_title: 'MEMBENTUK GENERASI CERDAS, UNGGUL & BERAKHLAK MULIA',
  hero_subtitle: '',
  pengumuman_ticker: '',
  logo_url: '/logo/logo.png',
  foto_kepsek_url: '/images/kepsek.jpg',
  stempel_url: '/logo/stempel.png',
  ttd_kepsek_url: '/logo/tandatangan.png',
  kop_surat_url: '/logo/kop.png',
  hero_bg_url: '/logo/logo.png',
};

let cachedSettings: SchoolSettingsData | null = null;
let fetchPromise: Promise<SchoolSettingsData> | null = null;

export async function fetchGlobalSchoolSettings(force = false): Promise<SchoolSettingsData> {
  if (cachedSettings && !force) return cachedSettings;
  if (fetchPromise && !force) return fetchPromise;

  fetchPromise = (async () => {
    try {
      const { data } = await supabase.from('school_settings').select('*').eq('id', 1).maybeSingle();
      if (data) {
        cachedSettings = {
          nama_sekolah: data.nama_sekolah || DEFAULT_SCHOOL_SETTINGS.nama_sekolah,
          npsn: data.npsn || DEFAULT_SCHOOL_SETTINGS.npsn,
          sk_pendirian: data.sk_pendirian || DEFAULT_SCHOOL_SETTINGS.sk_pendirian,
          tgl_pendirian: data.tgl_pendirian || DEFAULT_SCHOOL_SETTINGS.tgl_pendirian,
          alamat_sekolah: data.alamat_sekolah || DEFAULT_SCHOOL_SETTINGS.alamat_sekolah,
          telepon: data.telepon || DEFAULT_SCHOOL_SETTINGS.telepon,
          email: data.email || DEFAULT_SCHOOL_SETTINGS.email,
          nama_kepsek: data.nama_kepsek || DEFAULT_SCHOOL_SETTINGS.nama_kepsek,
          nip_kepsek: data.nip_kepsek || DEFAULT_SCHOOL_SETTINGS.nip_kepsek,
          sambutan_kepsek: data.sambutan_kepsek || '',
          hero_title: data.hero_title || DEFAULT_SCHOOL_SETTINGS.hero_title,
          hero_subtitle: data.hero_subtitle || '',
          pengumuman_ticker: data.pengumuman_ticker || '',
          logo_url: data.logo_url || DEFAULT_SCHOOL_SETTINGS.logo_url,
          foto_kepsek_url: data.foto_kepsek_url || DEFAULT_SCHOOL_SETTINGS.foto_kepsek_url,
          stempel_url: data.stempel_url || DEFAULT_SCHOOL_SETTINGS.stempel_url,
          ttd_kepsek_url: data.ttd_kepsek_url || DEFAULT_SCHOOL_SETTINGS.ttd_kepsek_url,
          kop_surat_url: data.kop_surat_url || DEFAULT_SCHOOL_SETTINGS.kop_surat_url,
          hero_bg_url: data.hero_bg_url || DEFAULT_SCHOOL_SETTINGS.hero_bg_url,
        };
        return cachedSettings;
      }
    } catch (e) {
      console.error('fetchGlobalSchoolSettings error:', e);
    } finally {
      fetchPromise = null;
    }
    return DEFAULT_SCHOOL_SETTINGS;
  })();

  return fetchPromise;
}

export function useSchoolSettings() {
  const [settings, setSettings] = useState<SchoolSettingsData>(cachedSettings || DEFAULT_SCHOOL_SETTINGS);

  useEffect(() => {
    let mounted = true;
    fetchGlobalSchoolSettings().then((res) => {
      if (mounted) setSettings(res);
    });
    return () => { mounted = false; };
  }, []);

  return settings;
}
