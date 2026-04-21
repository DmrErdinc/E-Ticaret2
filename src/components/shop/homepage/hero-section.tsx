"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { getImageUrl } from "@/lib/utils";

interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  imageUrl: string;
  mobileImageUrl: string | null;
  linkUrl: string | null;
  buttonText: string | null;
}

interface HeroSectionProps {
  banners: Banner[];
  sectionData?: { title?: string | null; subtitle?: string | null; content?: unknown } | null;
  settings: Record<string, string>;
}

export function HeroSection({ banners, sectionData, settings }: HeroSectionProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  // Fallback hero if no banners
  const slides = banners.length > 0
    ? banners
    : [{
        id: "default",
        title: "Yeni Sezon Koleksiyonu",
        subtitle: "Premium & Zarif",
        description: "2024 koleksiyonumuz ile doğanın tazeliğini gardırobunuza taşıyın.",
        imageUrl: "",
        mobileImageUrl: null,
        linkUrl: "/kategori/giyim",
        buttonText: "Koleksiyonu Keşfet",
      }];

  const goTo = useCallback((index: number) => {
    if (isAnimating) return;
    setIsAnimating(true);
    setCurrentIndex(index);
    setTimeout(() => setIsAnimating(false), 600);
  }, [isAnimating]);

  const prev = useCallback(() => {
    goTo((currentIndex - 1 + slides.length) % slides.length);
  }, [currentIndex, slides.length, goTo]);

  const next = useCallback(() => {
    goTo((currentIndex + 1) % slides.length);
  }, [currentIndex, slides.length, goTo]);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(next, 6000);
    return () => clearInterval(timer);
  }, [next, slides.length]);

  const slide = slides[currentIndex];
  const siteName = settings.site_name || "HİERA";

  return (
    <section className="relative h-[70vh] min-h-[500px] md:h-[85vh] overflow-hidden">
      {/* Background */}
      {slide.imageUrl ? (
        <Image
          src={getImageUrl(slide.imageUrl)}
          alt={slide.title || siteName}
          fill
          priority
          className={cn(
            "object-cover transition-all duration-1000",
            isAnimating ? "scale-105 opacity-80" : "scale-100 opacity-100"
          )}
          sizes="100vw"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-HİERA-900 via-HİERA-700 to-HİERA-950" />
      )}

      {/* Overlay */}
      <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/20 to-transparent" />

      {/* Content */}
      <div className="absolute inset-0 flex items-center">
        <div className="container mx-auto px-4 lg:px-8">
          <div
            className={cn(
              "max-w-xl transition-all duration-700",
              isAnimating ? "opacity-0 translate-y-4" : "opacity-100 translate-y-0"
            )}
          >
            {slide.subtitle && (
              <p className="mb-3 text-xs font-medium tracking-[0.3em] uppercase text-cream-200/90">
                {slide.subtitle}
              </p>
            )}
            {slide.title && (
              <h1 className="font-display text-4xl md:text-5xl lg:text-6xl font-light text-white leading-tight mb-5">
                {slide.title}
              </h1>
            )}
            {slide.description && (
              <p className="text-base text-cream-100/80 leading-relaxed mb-8 max-w-sm">
                {slide.description}
              </p>
            )}
            {slide.linkUrl && (
              <div className="flex flex-wrap gap-3">
                <Link href={slide.linkUrl}>
                  <Button
                    size="xl"
                    className="btn-HİERA tracking-[0.15em] text-xs uppercase border border-white/20"
                  >
                    {slide.buttonText || "Alışverişe Başla"}
                  </Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation arrows */}
      {slides.length > 1 && (
        <>
          <button
            onClick={prev}
            className="absolute left-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur text-white hover:bg-white/40 transition-all"
            aria-label="Önceki"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            onClick={next}
            className="absolute right-4 top-1/2 -translate-y-1/2 flex h-10 w-10 items-center justify-center rounded-full bg-white/20 backdrop-blur text-white hover:bg-white/40 transition-all"
            aria-label="Sonraki"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          {/* Dots */}
          <div className="absolute bottom-8 left-1/2 -translate-x-1/2 flex gap-2">
            {slides.map((_, i) => (
              <button
                key={i}
                onClick={() => goTo(i)}
                className={cn(
                  "h-1.5 rounded-full transition-all duration-300",
                  i === currentIndex ? "w-8 bg-white" : "w-1.5 bg-white/40 hover:bg-white/70"
                )}
                aria-label={`Slayt ${i + 1}`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
