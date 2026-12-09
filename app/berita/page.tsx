'use client'; // Pastikan ini tetap ada
import { useState } from 'react'; // Tambahan untuk fungsi search
import Link from 'next/link';
import { PublicNavbar } from '@/components/public-navbar';
import { PublicFooter } from '@/components/public-footer';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ArrowRight, Calendar, Search } from 'lucide-react';
import { news } from '@/lib/data';

export default function BeritaPage() {
  // Tambahan logika state untuk search
  const [searchQuery, setSearchQuery] = useState('');

  // Logika filter berita berdasarkan judul
  const filteredNews = news.filter((item) =>
    item.title.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen flex flex-col">
      <PublicNavbar />
      <main className="flex-1 pt-20">
        {/* Hero */}
        <section className="py-16 bg-gradient-to-br from-primary/5 via-background to-accent/5">
          <div className="container mx-auto px-4">
            <div className="max-w-3xl mx-auto text-center">
              <h1 className="text-4xl lg:text-5xl font-bold text-foreground mb-6">
                Berita & Informasi
              </h1>
              <p className="text-lg text-muted-foreground mb-8">
                Ikuti berita terbaru dan informasi kegiatan dari SMA Cendekia Nusantara
              </p>
              <div className="relative max-w-md mx-auto">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                <Input 
                  placeholder="Cari berita..." 
                  className="pl-12 h-12"
                  value={searchQuery} // Bind ke state
                  onChange={(e) => setSearchQuery(e.target.value)} // Update state
                />
              </div>
            </div>
          </div>
        </section>

        {/* News Grid */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredNews.map((item) => ( // Ganti news.map jadi filteredNews.map
                <Card 
                  key={item.id}
                  className="group overflow-hidden border-border hover:border-primary/50 hover:shadow-xl transition-all duration-300"
                >
                  <div className="aspect-video bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center">
                    <span className="text-6xl font-bold text-primary/20">
                      {item.category.charAt(0)}
                    </span>
                  </div>

                  <CardContent className="p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-medium">
                        {item.category}
                      </span>
                      <span className="flex items-center gap-1 text-xs text-muted-foreground">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleDateString('id-ID', {
                          day: 'numeric',
                          month: 'long',
                          year: 'numeric'
                        })}
                      </span>
                    </div>

                    <h3 className="text-xl font-semibold text-foreground mb-3 line-clamp-2 group-hover:text-primary transition-colors">
                      {item.title}
                    </h3>

                    <p className="text-muted-foreground line-clamp-3 mb-4">
                      {item.excerpt}
                    </p>

                    <p className="text-sm text-muted-foreground mb-4">
                      Oleh: {item.author}
                    </p>

                    <Link href={`/berita/${item.id}`}>
                      <Button variant="outline" className="w-full gap-2">
                        Baca Selengkapnya
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>
      </main>
      <PublicFooter />
    </div>
  );
}