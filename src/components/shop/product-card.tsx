"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import Image from "next/image";
import { Heart, ShoppingBag, Eye } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { toggleWishlist } from "@/actions/wishlist.actions";
import { formatCurrency, calculateDiscountPercentage, getImageUrl } from "@/lib/utils";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import type { ProductCardData } from "@/types";

interface ProductCardProps {
  product: ProductCardData;
  isWishlisted?: boolean;
  className?: string;
}

export function ProductCard({ product, isWishlisted = false, className }: ProductCardProps) {
  const { data: session } = useSession();
  const router = useRouter();
  const [wishlisted, setWishlisted] = useState(isWishlisted);
  const [isPending, startTransition] = useTransition();
  const [imageLoaded, setImageLoaded] = useState(false);
  const [hovering, setHovering] = useState(false);

  const coverImage = product.images.find((i) => i.isCover) ?? product.images[0];
  const secondImage = product.images.find((i) => !i.isCover);
  const currentPrice = product.discountPrice ?? product.price;
  const discountPercent = product.discountPrice
    ? calculateDiscountPercentage(product.price, product.discountPrice)
    : 0;

  const handleWishlist = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();

    if (!session) {
      router.push("/giris");
      return;
    }

    startTransition(async () => {
      const result = await toggleWishlist(product.id);
      if (result.success) {
        setWishlisted(result.data?.isWishlisted ?? false);
        toast.success(result.message);
      } else {
        toast.error(result.error);
      }
    });
  };

  return (
    <div
      className={cn("product-card group relative bg-white", className)}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {/* Image Container */}
      <div className="relative aspect-[3/4] overflow-hidden bg-cream-100">
        <Link href={`/urun/${product.slug}`} aria-label={product.name}>
          {/* Main image */}
          <Image
            src={getImageUrl(coverImage?.url)}
            alt={product.name}
            fill
            className={cn(
              "object-cover transition-all duration-700",
              hovering && secondImage ? "opacity-0" : "opacity-100",
              imageLoaded ? "" : "blur-sm scale-105"
            )}
            onLoad={() => setImageLoaded(true)}
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          />
          {/* Hover image */}
          {secondImage && (
            <Image
              src={getImageUrl(secondImage.url)}
              alt={`${product.name} - alternatif`}
              fill
              className={cn(
                "object-cover transition-all duration-700",
                hovering ? "opacity-100" : "opacity-0"
              )}
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            />
          )}
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5 z-10">
          {product.isNew && (
            <span className="badge-new">Yeni</span>
          )}
          {product.isBestSeller && !product.isNew && (
            <span className="badge-bestseller">Çok Satan</span>
          )}
        </div>
        {discountPercent > 0 && (
          <span className="badge-sale">-%{discountPercent}</span>
        )}

        {/* Stock badge */}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-white/60 flex items-center justify-center z-10">
            <span className="text-sm font-medium text-muted-foreground bg-white/90 px-4 py-2 rounded-full">
              Tükendi
            </span>
          </div>
        )}

        {/* Quick actions */}
        <div className={cn(
          "absolute bottom-0 left-0 right-0 flex items-center gap-2 p-3 transition-all duration-300",
          hovering ? "opacity-100 translate-y-0" : "opacity-0 translate-y-4"
        )}>
          <Button
            asChild
            size="sm"
            variant="HİERA"
            className="flex-1 w-full text-xs tracking-wider uppercase py-2"
            disabled={product.stock === 0}
          >
            <Link href={`/urun/${product.slug}`}>
              <ShoppingBag className="h-3.5 w-3.5 mr-1.5" />
              {product.stock === 0 ? "Tükendi" : "Ürüne Git"}
            </Link>
          </Button>
          <Button asChild size="sm" variant="secondary" className="h-8 w-8 p-0" aria-label="Hızlı görüntüle">
            <Link href={`/urun/${product.slug}`}>
              <Eye className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        {/* Wishlist button */}
        <button
          onClick={handleWishlist}
          disabled={isPending}
          aria-label={wishlisted ? "Favorilerden çıkar" : "Favorilere ekle"}
          className={cn(
            "absolute top-3 right-3 z-20 flex h-8 w-8 items-center justify-center rounded-full bg-white shadow-md transition-all duration-200",
            wishlisted ? "text-red-500" : "text-muted-foreground hover:text-red-400",
            hovering || wishlisted ? "opacity-100 scale-100" : "opacity-0 scale-90"
          )}
        >
          <Heart className={cn("h-4 w-4", wishlisted && "fill-current")} />
        </button>
      </div>

      {/* Info */}
      <div className="p-3 pt-3">
        {product.category && (
          <Link
            href={`/kategori/${product.category.slug}`}
            className="text-[10px] font-medium tracking-[0.15em] uppercase text-muted-foreground hover:text-HİERA-600 transition-colors"
          >
            {product.category.name}
          </Link>
        )}
        <Link href={`/urun/${product.slug}`}>
          <h3 className="mt-0.5 text-sm font-medium text-foreground leading-snug line-clamp-2 hover:text-HİERA-600 transition-colors">
            {product.name}
          </h3>
        </Link>
        <div className="mt-2 flex items-center gap-2">
          <span className="price-current text-base">
            {formatCurrency(currentPrice)}
          </span>
          {product.discountPrice && (
            <span className="price-original text-xs">
              {formatCurrency(product.price)}
            </span>
          )}
        </div>
        {product.brand && (
          <p className="mt-1 text-[11px] text-muted-foreground">{product.brand.name}</p>
        )}
      </div>
    </div>
  );
}
