import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Image from "next/image";
import { getImageUrl, formatCurrency, calculateDiscountPercentage } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ProductCard } from "@/components/shop/product-card";
import { AddToCartSection } from "./_components/add-to-cart-section";
import { ProductImageGallery } from "./_components/product-image-gallery";
import { ProductReviews } from "./_components/product-reviews";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Truck, RefreshCw, Shield, Package } from "lucide-react";
import { auth } from "@/lib/auth";

interface Props {
  params: { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const product = await prisma.product.findFirst({
    where: { slug: params.slug, isActive: true },
    select: { name: true, metaTitle: true, metaDesc: true, shortDescription: true, images: { take: 1 } },
  });
  if (!product) return {};
  return {
    title: product.metaTitle || `${product.name} — HİERA`,
    description: product.metaDesc || product.shortDescription || undefined,
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const product = await prisma.product.findFirst({
    where: { slug: params.slug, isActive: true },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      variants: { where: { isActive: true }, orderBy: { name: "asc" } },
      category: { select: { name: true, slug: true } },
      brand: { select: { name: true, slug: true } },
      tags: { include: { tag: true } },
      links: { orderBy: { sortOrder: "asc" } },
    },
  });

  if (!product) notFound();

  const price = Number(product.price);
  const discountPrice = product.discountPrice ? Number(product.discountPrice) : null;
  const discountPct = discountPrice ? calculateDiscountPercentage(price, discountPrice) : 0;

  // İlgili ürünler
  const relatedProducts = await prisma.product.findMany({
    where: {
      isActive: true,
      categoryId: product.categoryId,
      id: { not: product.id },
    },
    include: {
      images: { orderBy: { sortOrder: "asc" } },
      category: { select: { name: true, slug: true } },
      brand: { select: { name: true } },
    },
    take: 4,
    orderBy: { createdAt: "desc" },
  });

  const relatedMapped = relatedProducts.map((p) => ({
    id: p.id, name: p.name, slug: p.slug,
    price: Number(p.price), discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    isFeatured: p.isFeatured, isNew: p.isNew, isBestSeller: p.isBestSeller,
    stock: p.stock, hasVariants: p.hasVariants,
    images: p.images.map((img) => ({ url: img.url, thumbUrl: img.thumbUrl, isCover: img.isCover })),
    category: p.category, brand: p.brand,
  }));

  const coverImage = product.images.find((img) => img.isCover) || product.images[0];
  const productForCart = {
    id: product.id, name: product.name, slug: product.slug,
    price: discountPrice ?? price,
    stock: product.stock, hasVariants: product.hasVariants,
    variants: product.variants.map((v) => ({
      id: v.id, name: v.name, sku: v.sku, stock: v.stock,
      priceDiff: Number(v.priceDiff),
      size: v.size, color: v.color, colorHex: v.colorHex,
    })),
    imageUrl: coverImage?.url,
    sku: product.sku,
  };

  // Favori durumu (sadece giriş yapmış kullanıcılar için)
  const session = await auth();
  let isWishlisted = false;
  if (session?.user?.id) {
    const wl = await prisma.wishlist.findUnique({
      where: { userId_productId: { userId: session.user.id, productId: product.id } },
    });
    isWishlisted = !!wl;
  }

  return (
    <div className="container mx-auto px-4 lg:px-8 py-8">
      {/* Breadcrumb */}
      <nav className="flex items-center gap-2 text-xs text-muted-foreground mb-8">
        <a href="/" className="hover:text-foreground">Anasayfa</a>
        {product.category && (
          <>
            <span>/</span>
            <a href={`/kategori/${product.category.slug}`} className="hover:text-foreground">
              {product.category.name}
            </a>
          </>
        )}
        <span>/</span>
        <span className="text-foreground line-clamp-1">{product.name}</span>
      </nav>

      <div className="flex flex-col lg:flex-row gap-12">
        {/* Image Gallery */}
        <div className="lg:w-[55%] shrink-0">
          <ProductImageGallery images={product.images.map((img) => ({ url: img.url, altText: img.altText }))} productName={product.name} />
        </div>

        {/* Product Info */}
        <div className="flex-1">
          {/* Brand */}
          {product.brand && (
            <p className="text-xs font-medium tracking-[0.15em] uppercase text-HİERA-500 mb-2">
              {product.brand.name}
            </p>
          )}

          <h1 className="font-display text-3xl lg:text-4xl font-light text-foreground leading-snug mb-4">
            {product.name}
          </h1>

          {/* Badges */}
          <div className="flex flex-wrap gap-1.5 mb-4">
            {product.isNew && <Badge variant="HİERA">Yeni</Badge>}
            {product.isBestSeller && <Badge variant="gold">Çok Satan</Badge>}
            {discountPct > 0 && <Badge variant="destructive">%{discountPct} İndirim</Badge>}
          </div>

          {/* Price */}
          <div className="flex items-end gap-3 mb-6">
            <span className="text-3xl font-semibold text-HİERA-700">
              {formatCurrency(discountPrice ?? price)}
            </span>
            {discountPrice && (
              <span className="text-lg text-muted-foreground line-through mb-0.5">
                {formatCurrency(price)}
              </span>
            )}
          </div>

          {/* Short description */}
          {product.shortDescription && (
            <p className="text-sm text-muted-foreground leading-relaxed mb-6">
              {product.shortDescription}
            </p>
          )}

          <Separator className="mb-6" />

          {/* Add to Cart */}
          <AddToCartSection product={productForCart} isWishlisted={isWishlisted} />

          {/* Trust badges */}
          <div className="mt-8 grid grid-cols-2 gap-3">
            {[
              { icon: Truck, text: "500 TL üzeri ücretsiz kargo" },
              { icon: RefreshCw, text: "14 gün iade garantisi" },
              { icon: Shield, text: "Güvenli ödeme" },
              { icon: Package, text: "Özenle paketlenir" },
            ].map(({ icon: Icon, text }) => (
              <div key={text} className="flex items-center gap-2.5 text-xs text-muted-foreground">
                <Icon className="h-4 w-4 text-HİERA-500 shrink-0" />
                <span>{text}</span>
              </div>
            ))}
          </div>

          {/* Product details accordion */}
          <div className="mt-8">
            <Accordion type="single" collapsible className="w-full">
              {product.description && (
                <AccordionItem value="description">
                  <AccordionTrigger className="text-sm font-medium">Ürün Açıklaması</AccordionTrigger>
                  <AccordionContent>
                    <div
                      className="prose prose-sm max-w-none text-muted-foreground"
                      dangerouslySetInnerHTML={{ __html: product.description }}
                    />
                  </AccordionContent>
                </AccordionItem>
              )}
              {product.technicalDetails && (
                <AccordionItem value="technical">
                  <AccordionTrigger className="text-sm font-medium">Teknik Detaylar</AccordionTrigger>
                  <AccordionContent>
                    <div
                      className="prose prose-sm max-w-none text-muted-foreground"
                      dangerouslySetInnerHTML={{ __html: product.technicalDetails }}
                    />
                  </AccordionContent>
                </AccordionItem>
              )}
              {/* Linkler */}
              {product.links.length > 0 && (
                <AccordionItem value="links">
                  <AccordionTrigger className="text-sm font-medium">Bağlantılar & Kaynaklar</AccordionTrigger>
                  <AccordionContent className="space-y-2">
                    {product.links.map((link) => (
                      <a
                        key={link.id}
                        href={link.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 text-sm text-HİERA-600 hover:text-HİERA-800 hover:underline transition-colors"
                      >
                        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" />
                        </svg>
                        {link.title}
                      </a>
                    ))}
                  </AccordionContent>
                </AccordionItem>
              )}
              <AccordionItem value="shipping">
                <AccordionTrigger className="text-sm font-medium">Kargo & Teslimat</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground space-y-1">
                  <p>{product.shippingNote || "500 TL ve üzeri siparişlerinizde kargo ücretsizdir."}</p>
                  <p>Tahmini teslimat: {product.estimatedDelivery || "1-3 iş günü"}</p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="returns">
                <AccordionTrigger className="text-sm font-medium">İade Politikası</AccordionTrigger>
                <AccordionContent className="text-sm text-muted-foreground">
                  <p>Ürünü teslim aldıktan sonra 14 gün içinde, orijinal ambalajında ve kullanılmamış olarak iade edebilirsiniz.</p>
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>
      </div>

      {/* Reviews */}
      <div className="mt-16">
        <ProductReviews productId={product.id} productName={product.name} />
      </div>

      {/* Related Products */}
      {relatedMapped.length > 0 && (
        <section className="mt-16">
          <h2 className="font-display text-2xl font-light text-center mb-8">İlgili Ürünler</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {relatedMapped.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
