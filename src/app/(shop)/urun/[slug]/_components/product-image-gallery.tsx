"use client";

import { useState } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { ChevronLeft, ChevronRight, ZoomIn } from "lucide-react";

interface ProductImageGalleryProps {
  images: { url: string; altText?: string | null }[];
  productName: string;
}

export function ProductImageGallery({ images, productName }: ProductImageGalleryProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  const fallback = "/images/placeholder.jpg";
  const displayImages = images.length > 0 ? images : [{ url: fallback }];
  const activeImage = displayImages[activeIndex];

  const prev = () => setActiveIndex((i) => (i === 0 ? displayImages.length - 1 : i - 1));
  const next = () => setActiveIndex((i) => (i === displayImages.length - 1 ? 0 : i + 1));

  return (
    <div className="flex flex-col gap-4">
      {/* Main image */}
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-xl bg-cream-50 group cursor-zoom-in"
        onClick={() => setZoomed(!zoomed)}
      >
        <Image
          src={getImageUrl(activeImage.url)}
          alt={activeImage.altText || productName}
          fill
          className={cn(
            "object-cover transition-transform duration-500",
            zoomed ? "scale-150" : "scale-100 group-hover:scale-105"
          )}
          sizes="(max-width: 1024px) 100vw, 55vw"
          priority
        />

        {/* Nav arrows */}
        {displayImages.length > 1 && (
          <>
            <button
              onClick={(e) => { e.stopPropagation(); prev(); }}
              className="absolute left-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Önceki"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={(e) => { e.stopPropagation(); next(); }}
              className="absolute right-3 top-1/2 -translate-y-1/2 flex h-9 w-9 items-center justify-center rounded-full bg-white/80 shadow-md opacity-0 group-hover:opacity-100 transition-opacity"
              aria-label="Sonraki"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </>
        )}

        {/* Zoom hint */}
        <div className="absolute bottom-3 right-3 bg-black/40 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
          <ZoomIn className="h-3.5 w-3.5" />
        </div>
      </div>

      {/* Thumbnails */}
      {displayImages.length > 1 && (
        <div className="flex gap-2 overflow-x-auto pb-1">
          {displayImages.map((img, i) => (
            <button
              key={i}
              onClick={() => setActiveIndex(i)}
              className={cn(
                "relative h-20 w-16 shrink-0 overflow-hidden rounded-lg border-2 transition-all",
                i === activeIndex
                  ? "border-HİERA-600 shadow-md"
                  : "border-transparent hover:border-HİERA-300"
              )}
              aria-label={`Görsel ${i + 1}`}
            >
              <Image
                src={getImageUrl(img.url)}
                alt={img.altText || `${productName} ${i + 1}`}
                fill
                className="object-cover"
                sizes="64px"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
