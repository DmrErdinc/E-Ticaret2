"use client";

import { useState, useTransition } from "react";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { updateHomepageSection } from "@/actions/admin/admin.actions";
import { GripVertical } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Eye } from "lucide-react";

interface Section {
  id: string;
  type: string;
  title: string | null;
  subtitle: string | null;
  isActive: boolean;
  sortOrder: number;
}

interface Banner {
  id: string;
  title: string | null;
  imageUrl: string;
  isActive: boolean;
}

const SECTION_LABELS: Record<string, string> = {
  ANNOUNCEMENT_BAR: "Duyuru Çubuğu",
  HERO_SLIDER: "Hero Slider",
  FEATURED_CATEGORIES: "Öne Çıkan Kategoriler",
  NEW_ARRIVALS: "Yeni Gelenler",
  BEST_SELLERS: "Çok Satanlar",
  DISCOUNTED_PRODUCTS: "İndirimli Ürünler",
  CAMPAIGN_BANNERS: "Kampanya Bannerleri",
  LOOKBOOK: "Lookbook",
  ABOUT_SNIPPET: "Hakkımızda Kısmı",
  TESTIMONIALS: "Müşteri Yorumları",
  INSTAGRAM_GALLERY: "Instagram Galerisi",
  NEWSLETTER: "E-Bülten",
};

export function HomepageSectionManager({
  initialSections,
  heroBanners,
}: {
  initialSections: Section[];
  heroBanners: Banner[];
}) {
  const [sections, setSections] = useState(initialSections);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleToggle = (id: string, isActive: boolean) => {
    startTransition(async () => {
      const res = await updateHomepageSection(id, { isActive });
      if (res.success) {
        setSections((prev) =>
          prev.map((s) => (s.id === id ? { ...s, isActive } : s))
        );
        toast.success("Bölüm güncellendi");
        router.refresh();
      } else {
        toast.error(res.error || "Hata oluştu");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Sections list */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">Ana Sayfa Bölümleri</h3>
        <div className="divide-y divide-gray-100 rounded-lg border border-gray-100">
          {sections.length === 0 && (
            <p className="py-8 text-center text-sm text-muted-foreground">
              Bölüm bulunamadı. Seed çalıştırın.
            </p>
          )}
          {sections.map((section) => (
            <div key={section.id} className="flex items-center gap-4 px-4 py-3">
              <GripVertical className="h-4 w-4 text-gray-300 shrink-0" />
              <div className="flex-1">
                <p className="font-medium text-sm">
                  {SECTION_LABELS[section.type] ?? section.type}
                </p>
                {section.title && (
                  <p className="text-xs text-gray-400">{section.title}</p>
                )}
              </div>
              <Badge
                variant={section.isActive ? "success" : "secondary"}
                className="text-xs"
              >
                {section.isActive ? "Görünür" : "Gizli"}
              </Badge>
              <Switch
                checked={section.isActive}
                onCheckedChange={(v) => handleToggle(section.id, v)}
                disabled={isPending}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Hero banners */}
      {heroBanners.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-3">
            <h3 className="text-sm font-semibold text-gray-700">Hero Bannerlar</h3>
            <Link href="/admin/bannerlar">
              <Button variant="outline" size="sm" className="gap-1.5 text-xs">
                <Eye className="h-3 w-3" />
                Tümünü Yönet
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {heroBanners.map((banner) => (
              <div
                key={banner.id}
                className="relative h-20 rounded-lg overflow-hidden border border-gray-100"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={banner.imageUrl}
                  alt={banner.title ?? "Banner"}
                  className="h-full w-full object-cover"
                />
                {!banner.isActive && (
                  <div className="absolute inset-0 bg-black/40 flex items-center justify-center">
                    <Badge variant="secondary" className="text-xs">Pasif</Badge>
                  </div>
                )}
                {banner.title && (
                  <div className="absolute bottom-0 left-0 right-0 bg-black/50 px-2 py-1">
                    <p className="text-white text-xs truncate">{banner.title}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
