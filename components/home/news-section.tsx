'use client';

import Link from 'next/link';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ArrowRight, Calendar } from 'lucide-react';
import { news } from '@/lib/data';

export function NewsSection() {
  const latestNews = news.slice(0, 3);

  return (
    <section className="py-20 lg:py-28 bg-white">
      <div className="container mx-auto px-4">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-12">
          <div>
            <h2 className="text-3xl lg:text-4xl font-bold text-gray-900 mb-2">
              Berita Terkini
            </h2>
            <p className="text-gray-600">
              Informasi dan kegiatan terbaru dari SMA Cendekia Nusantara
            </p>
          </div>
          <Link href="/berita">
            <Button variant="outline" className="gap-2 border-gray-200 hover:bg-gray-50">
              Lihat Semua
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
        </div>

        {/* News Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {latestNews.map((item) => (
            <Card 
              key={item.id}
              className="group overflow-hidden border-gray-200 bg-white hover:border-blue-500 hover:shadow-lg transition-all duration-300"
            >
              {/* Image Placeholder */}
              <div className="aspect-video bg-blue-50 flex items-center justify-center">
                <span className="text-4xl font-bold text-blue-200">
                  {item.category.charAt(0)}
                </span>
              </div>

              <CardContent className="p-6">
                {/* Category & Date */}
                <div className="flex items-center gap-3 mb-3">
                  <span className="px-3 py-1 rounded-full bg-blue-50 text-blue-600 text-xs font-medium">
                    {item.category}
                  </span>
                  <span className="flex items-center gap-1 text-xs text-gray-500">
                    <Calendar className="w-3 h-3" />
                    {new Date(item.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric'
                    })}
                  </span>
                </div>

                {/* Title */}
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-blue-600 transition-colors">
                  {item.title}
                </h3>

                {/* Excerpt */}
                <p className="text-sm text-gray-600 line-clamp-2 mb-4">
                  {item.excerpt}
                </p>

                {/* Read More */}
                <Link 
                  href={`/berita/${item.id}`}
                  className="inline-flex items-center gap-1 text-sm font-medium text-blue-600 hover:gap-2 transition-all"
                >
                  Baca Selengkapnya
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}