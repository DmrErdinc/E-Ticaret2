import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductCard } from "@/components/shop/product-card";
import { PaginationBar } from "@/components/shop/pagination-bar";
import { ProductFilterBar } from "@/components/shop/product-filter-bar";

interface Props {
  params: { slug: string };
  searchParams: { sort?: string; min?: string; max?: string; page?: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const category = await prisma.category.findFirst({
    where: { slug: params.slug, isActive: true },
  });
  if (!category) return {};
  return {
    title: `${category.name} — HİERA`,
    description: category.description || `${category.name} koleksiyonunu keşfet`,
  };
}

const SORT_MAP: Record<string, object> = {
  newest: { createdAt: "desc" },
  "price-asc": { price: "asc" },
  "price-desc": { price: "desc" },
  bestseller: { isBestSeller: "desc" },
  discount: { discountPrice: "desc" },
};

export default async function CategoryPage({ params, searchParams }: Props) {
  const category = await prisma.category.findFirst({
    where: { slug: params.slug, isActive: true },
    include: {
      children: { where: { isActive: true }, orderBy: { sortOrder: "asc" } },
      parent: true,
    },
  });

  if (!category) notFound();

  const page = Math.max(1, Number(searchParams.page || 1));
  const pageSize = 24;
  const sort = searchParams.sort || "newest";
  const minPrice = searchParams.min ? Number(searchParams.min) : undefined;
  const maxPrice = searchParams.max ? Number(searchParams.max) : undefined;

  const categoryIds: string[] = [category.id];
  if (category.children.length > 0) {
    categoryIds.push(...category.children.map((c) => c.id));
  }

  const where = {
    isActive: true,
    categoryId: { in: categoryIds },
    ...(minPrice !== undefined && { price: { gte: minPrice } }),
    ...(maxPrice !== undefined && { price: { lte: maxPrice } }),
  };

  const orderBy = SORT_MAP[sort] || SORT_MAP.newest;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true } },
      },
      orderBy: orderBy as never,
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  const totalPages = Math.ceil(total / pageSize);

  const productsMapped = products.map((p) => ({
    id: p.id, name: p.name, slug: p.slug,
    price: Number(p.price), discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    isFeatured: p.isFeatured, isNew: p.isNew, isBestSeller: p.isBestSeller,
    stock: p.stock, hasVariants: p.hasVariants,
    images: p.images.map((img) => ({ url: img.url, thumbUrl: img.thumbUrl, isCover: img.isCover })),
    category: p.category, brand: p.brand,
  }));

  return (
    <div className="container mx-auto px-4 lg:px-8 py-8">
      <nav className="flex items-center gap-1.5 text-xs text-muted-foreground mb-6">
        <a href="/" className="hover:text-foreground transition-colors">Anasayfa</a>
        <span>/</span>
        {category.parent && (
          <>
            <a href={`/kategori/${category.parent.slug}`} className="hover:text-foreground transition-colors">
              {category.parent.name}
            </a>
            <span>/</span>
          </>
        )}
        <span className="text-foreground font-medium">{category.name}</span>
      </nav>

      <div className="mb-6">
        <h1 className="font-display text-3xl md:text-4xl font-light">{category.name}</h1>
        {category.description && (
          <p className="text-sm text-muted-foreground mt-1">{category.description}</p>
        )}
        {category.children.length > 0 && (
          <div className="flex flex-wrap gap-2 mt-4">
            <a
              href={`/kategori/${category.slug}`}
              className="px-4 py-1.5 rounded-full border bg-HİERA-600 text-white border-HİERA-600 text-xs font-medium"
            >
              Tümü
            </a>
            {category.children.map((child) => (
              <a
                key={child.id}
                href={`/kategori/${child.slug}`}
                className="px-4 py-1.5 rounded-full border border-border text-xs font-medium text-muted-foreground hover:border-HİERA-400 hover:text-HİERA-600 transition-colors"
              >
                {child.name}
              </a>
            ))}
          </div>
        )}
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

      {products.length > 0 ? (
        <>
          <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-4 mb-10">
            {productsMapped.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
          {totalPages > 1 && <PaginationBar currentPage={page} totalPages={totalPages} />}
        </>
      ) : (
        <div className="py-24 text-center">
          <p className="text-muted-foreground">Bu kategoride ürün bulunamadı.</p>
        </div>
      )}
    </div>
  );
}
