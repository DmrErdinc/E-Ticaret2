import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/product-card";
import { PaginationBar } from "@/components/shop/pagination-bar";
import { ProductFilterBar } from "@/components/shop/product-filter-bar";
import { TrendingUp } from "lucide-react";

export const metadata: Metadata = {
  title: "Çok Satanlar — HİERA",
  description: "HİERA'nın en çok satan ve beğenilen ürünleri.",
};

const PAGE_SIZE = 24;

const SORT_MAP: Record<string, object> = {
  newest: { createdAt: "desc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
  bestseller: { isBestSeller: "desc" },
};

interface Props {
  searchParams: { sort?: string; min?: string; max?: string; page?: string };
}

export default async function CokSatanlarPage({ searchParams }: Props) {
  const page = Math.max(1, Number(searchParams.page) || 1);
  const sort = searchParams.sort || "bestseller";
  const minPrice = searchParams.min ? Number(searchParams.min) : undefined;
  const maxPrice = searchParams.max ? Number(searchParams.max) : undefined;

  const where = {
    isActive: true,
    isBestSeller: true,
    ...(minPrice !== undefined && { price: { gte: minPrice } }),
    ...(maxPrice !== undefined && { price: { lte: maxPrice } }),
  };

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { sortOrder: "asc" }, take: 2 },
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true } },
      },
      orderBy: (SORT_MAP[sort] || SORT_MAP.bestseller) as never,
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.product.count({ where }),
  ]);

  const mappedProducts = products.map((p) => ({
    id: p.id, name: p.name, slug: p.slug,
    price: Number(p.price), discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    isFeatured: p.isFeatured, isNew: p.isNew, isBestSeller: p.isBestSeller,
    stock: p.stock, hasVariants: p.hasVariants,
    images: p.images.map((img) => ({ url: img.url, thumbUrl: img.thumbUrl, isCover: img.isCover })),
    category: p.category, brand: p.brand,
  }));

  const totalPages = Math.ceil(total / PAGE_SIZE);

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10">
      <div className="mb-8">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-HİERA-500 mb-3">
          <TrendingUp className="h-4 w-4" />
          En Popüler Seçimler
        </div>
        <h1 className="font-display text-4xl md:text-5xl font-light">Çok Satanlar</h1>
      </div>
      <div className="mb-6">
        <ProductFilterBar
          currentSort={sort}
          currentMin={searchParams.min}
          currentMax={searchParams.max}
          total={total}
          hideSearch
        />
      </div>
      {mappedProducts.length === 0 ? (
        <div className="text-center py-20 text-muted-foreground">
          <TrendingUp className="h-10 w-10 mx-auto mb-3 opacity-30" />
          <p>Henüz çok satan ürün eklenmemiş.</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
            {mappedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {totalPages > 1 && <PaginationBar currentPage={page} totalPages={totalPages} />}
        </>
      )}
    </div>
  );
}
