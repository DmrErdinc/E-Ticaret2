import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import Image from "next/image";
import { Heart, Trash2 } from "lucide-react";
import { RemoveWishlistButton } from "./_components/remove-wishlist-button";
import { formatCurrency } from "@/lib/utils";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Favorilerim — HİERA" };

export default async function WishlistPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris?callbackUrl=/hesabim/favorilerim");

  const wishlistItems = await prisma.wishlist.findMany({
    where: { userId: session.user.id },
    include: {
      product: {
        include: {
          images: { where: { isCover: true }, take: 1 },
          category: { select: { name: true, slug: true } },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <Heart className="h-5 w-5 text-HİERA-500" />
        <h1 className="font-display text-2xl font-light">Favorilerim</h1>
        <span className="text-sm text-muted-foreground">({wishlistItems.length} ürün)</span>
      </div>

      {wishlistItems.length === 0 ? (
        <div className="text-center py-20">
          <Heart className="h-12 w-12 mx-auto mb-4 text-muted-foreground/20" />
          <p className="text-muted-foreground mb-4">Henüz favori ürününüz yok.</p>
          <Link href="/" className="text-HİERA-600 hover:underline text-sm">
            Ürünleri Keşfet →
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {wishlistItems.map(({ id, product }) => {
            const imageUrl = product.images[0]?.url ?? "/images/placeholder.jpg";
            const price = Number(product.price);
            const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
            return (
              <div key={id} className="group relative bg-white border border-border rounded-xl overflow-hidden hover:shadow-sm hover:border-HİERA-200 transition-all">
                <Link href={`/urun/${product.slug}`}>
                  <div className="aspect-[3/4] overflow-hidden bg-cream-50">
                    <Image
                      src={imageUrl}
                      alt={product.name}
                      width={300}
                      height={400}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  </div>
                  <div className="p-3">
                    {product.category && (
                      <p className="text-xs text-muted-foreground mb-0.5">{product.category.name}</p>
                    )}
                    <p className="text-sm font-medium line-clamp-2 mb-1">{product.name}</p>
                    <div className="flex items-center gap-2">
                      {discountPrice ? (
                        <>
                          <span className="text-sm font-semibold text-HİERA-700">{formatCurrency(discountPrice)}</span>
                          <span className="text-xs text-muted-foreground line-through">{formatCurrency(price)}</span>
                        </>
                      ) : (
                        <span className="text-sm font-semibold">{formatCurrency(price)}</span>
                      )}
                    </div>
                  </div>
                </Link>
                <RemoveWishlistButton wishlistId={id} />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
