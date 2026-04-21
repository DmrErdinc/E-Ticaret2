import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/product-card";
import { PaginationBar } from "@/components/shop/pagination-bar";
import { ProductFilterBar } from "@/components/shop/product-filter-bar";
import { Search } from "lucide-react";
import Link from "next/link";

interface Props {
  searchParams: {
    q?: string;
    page?: string;
    sort?: string;
    min?: string;
    max?: string;
  };
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = searchParams.q || "";
  return {
    title: q ? `"${q}" arama sonuçları — HİERA` : "Arama — HİERA",
    description: `HİERA'da "${q}" araması`,
  };
}

const PAGE_SIZE = 24;

const SORT_MAP: Record<string, object> = {
  newest: { createdAt: "desc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
  bestseller: { isBestSeller: "desc" },
};

export default async function SearchPage({ searchParams }: Props) {
  const q = searchParams.q?.trim() || "";
  const page = Math.max(1, Number(searchParams.page) || 1);
  const sort = searchParams.sort || "newest";
  const minPrice = searchParams.min ? Number(searchParams.min) : undefined;
  const maxPrice = searchParams.max ? Number(searchParams.max) : undefined;

  if (!q) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <Search className="h-16 w-16 mx-auto mb-6 text-muted-foreground/30" />
        <h1 className="font-display text-4xl font-light mb-3">Ürün Ara</h1>
        <p className="text-muted-foreground mb-8">
          Aramak istediğiniz ürün veya kategori adını yazın.
        </p>
        <div className="max-w-md mx-auto">
          <ProductFilterBar hideSearch={false} currentSort="newest" />
        </div>
      </div>
    );
  }

  const where = {
    isActive: true,
    OR: [
      { name: { contains: q, mode: "insensitive" as const } },
      { shortDescription: { contains: q, mode: "insensitive" as const } },
      { sku: { contains: q, mode: "insensitive" as const } },
      { brand: { name: { contains: q, mode: "insensitive" as const } } },
      { category: { name: { contains: q, mode: "insensitive" as const } } },
      { tags: { some: { tag: { name: { contains: q, mode: "insensitive" as const } } } } },
    ],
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
      orderBy: (SORT_MAP[sort] || SORT_MAP.newest) as never,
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
    <div className="container mx-auto px-4 lg:px-8 py-8">
      <div className="mb-6">
        <p className="text-xs text-muted-foreground uppercase tracking-wider mb-1 flex items-center gap-1.5">
          <Search className="h-3.5 w-3.5" /> Arama sonuçları
        </p>
        <h1 className="font-display text-3xl md:text-4xl font-light">
          &quot;{q}&quot;
        </h1>
        <p className="text-sm text-muted-foreground mt-1">{total} ürün bulundu</p>
      </div>

      <div className="mb-6">
        <ProductFilterBar
          currentSort={sort}
          currentMin={searchParams.min}
          currentMax={searchParams.max}
          currentSearch={q}
          total={total}
          hideSearch={false}
        />
      </div>

      {total === 0 ? (
        <div className="text-center py-20">
          <p className="text-muted-foreground mb-4">
            &quot;{q}&quot; için ürün bulunamadı.
          </p>
          <p className="text-sm text-muted-foreground mb-6">Farklı anahtar kelimeler deneyebilirsiniz.</p>
          <Link href="/" className="text-sm text-HİERA-600 hover:underline">
            Ana Sayfaya Dön
          </Link>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-10">
            {mappedProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {totalPages > 1 && (
            <PaginationBar currentPage={page} totalPages={totalPages} />
          )}
        </>
      )}
    </div>
  );
}
