'use client';

import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { fetchGlobalSchoolSettings } from '@/lib/use-school-settings';

export function WhiteLabelGlobalSync() {
  const pathname = usePathname();

  useEffect(() => {
    if (pathname?.startsWith('/owner-master-setup')) return;

    let observer: MutationObserver | null = null;
    let active = true;

    fetchGlobalSchoolSettings(true).then((cfg) => {
      if (!active || !cfg) return;

      if (cfg.nama_sekolah && document.title.includes('SMA Cendekia Nusantara')) {
        document.title = document.title.replace(/SMA Cendekia Nusantara/gi, cfg.nama_sekolah);
      }

      const applySync = () => {
        if (pathname?.startsWith('/owner-master-setup')) return;

        // 1. Sinkronisasi Aset Gambar (Logo, Kop Surat, Stempel, TTD Kepsek)
        const imgs = document.querySelectorAll('img');
        imgs.forEach((img) => {
          const srcAttr = img.getAttribute('src') || '';
          const fullSrc = img.src || '';

          if ((srcAttr.includes('/logo/logo.png') || fullSrc.endsWith('/logo/logo.png')) && cfg.logo_url && cfg.logo_url !== '/logo/logo.png') {
            img.src = cfg.logo_url;
            img.removeAttribute('srcset');
          } else if ((srcAttr.includes('/logo/kop.png') || fullSrc.endsWith('/logo/kop.png')) && cfg.kop_surat_url && cfg.kop_surat_url !== '/logo/kop.png') {
            img.src = cfg.kop_surat_url;
            img.removeAttribute('srcset');
          } else if ((srcAttr.includes('/logo/stempel.png') || fullSrc.endsWith('/logo/stempel.png')) && cfg.stempel_url && cfg.stempel_url !== '/logo/stempel.png') {
            img.src = cfg.stempel_url;
            img.removeAttribute('srcset');
          } else if ((srcAttr.includes('/logo/tandatangan.png') || fullSrc.endsWith('/logo/tandatangan.png')) && cfg.ttd_kepsek_url && cfg.ttd_kepsek_url !== '/logo/tandatangan.png') {
            img.src = cfg.ttd_kepsek_url;
            img.removeAttribute('srcset');
          }
        });

        // 2. Sinkronisasi Teks Identitas Sekolah, NPSN & Kepala Sekolah di Seluruh Portal & Dokumen Cetak
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
        let node: Node | null;
        while ((node = walker.nextNode())) {
          const val = node.nodeValue;
          if (!val) continue;
          let next = val;

          if (cfg.nama_sekolah && cfg.nama_sekolah !== 'SMA CENDEKIA NUSANTARA') {
            next = next
              .replace(/SEKOLAH MENENGAH ATAS \(SMA\) CENDEKIA NUSANTARA/gi, cfg.nama_sekolah.toUpperCase())
              .replace(/SMA CENDEKIA NUSANTARA/g, cfg.nama_sekolah.toUpperCase())
              .replace(/SMA Cendekia Nusantara/gi, cfg.nama_sekolah);
          }

          if (cfg.npsn && cfg.npsn !== '20298765') {
            next = next.replace(/20298765/g, cfg.npsn);
          }

          if (cfg.nama_kepsek && cfg.nama_kepsek !== 'Drs. H. Ahmad Fauzan, M.Pd.') {
            next = next
              .replace(/Drs\.\s*H\.\s*Ahmad Fauzan,\s*S\.Pd\.,\s*M\.Pd\./gi, cfg.nama_kepsek)
              .replace(/Drs\.\s*H\.\s*Ahmad Fauzan,\s*M\.Pd\.?/gi, cfg.nama_kepsek);
          }

          if (next !== val) {
            node.nodeValue = next;
          }
        }
      };

      applySync();
      observer = new MutationObserver(() => applySync());
      observer.observe(document.body, { childList: true, subtree: true });
    });

    return () => {
      active = false;
      if (observer) observer.disconnect();
    };
  }, [pathname]);

  return null;
}
