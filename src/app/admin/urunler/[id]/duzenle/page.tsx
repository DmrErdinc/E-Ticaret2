import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "../../_components/product-form";
import type { Metadata } from "next";

interface Props { params: { id: string } }

export const metadata: Metadata = { title: "Ürün Düzenle — HİERA Admin" };

export default async function EditProductPage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  const [product, categories, tags] = await Promise.all([
    prisma.product.findUnique({
      where: { id: params.id },
      include: {
        tags: { select: { tagId: true } },
        variants: true,
        images: { orderBy: { sortOrder: "asc" } },
        links: { orderBy: { sortOrder: "asc" } },
      },
    }),
    prisma.category.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.tag.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
  ]);

  if (!product) notFound();

  const defaultValues = {
    id: product.id,
    name: product.name,
    slug: product.slug,
    shortDescription: product.shortDescription ?? "",
    description: product.description ?? "",
    sku: product.sku ?? "",
    barcode: product.barcode ?? "",
    brandId: product.brandId ?? undefined,
    categoryId: product.categoryId ?? undefined,
    price: Number(product.price),
    discountPrice: product.discountPrice ? Number(product.discountPrice) : undefined,
    costPrice: product.costPrice ? Number(product.costPrice) : undefined,
    stock: product.stock,
    lowStockLimit: product.lowStockLimit ?? 5,
    isActive: product.isActive,
    isFeatured: product.isFeatured,
    isNew: product.isNew,
    isBestSeller: product.isBestSeller,
    hasVariants: product.hasVariants,
    shippingNote: product.shippingNote ?? "",
    estimatedDelivery: product.estimatedDelivery ?? "",
    metaTitle: product.metaTitle ?? "",
    metaDesc: product.metaDesc ?? "",
    tagIds: product.tags.map((t) => t.tagId),
    variants: product.variants.map((v) => ({
      id: v.id,
      name: v.name,
      sku: v.sku ?? "",
      size: v.size ?? undefined,
      color: v.color ?? undefined,
      colorHex: v.colorHex ?? undefined,
      priceDiff: Number(v.priceDiff ?? 0),
      stock: v.stock,
      isActive: v.isActive,
    })),
    existingImages: product.images.map((img) => ({
      id: img.id,
      url: img.url,
      thumbUrl: img.thumbUrl ?? null,
      altText: img.altText,
      isCover: img.isCover,
      sortOrder: img.sortOrder,
    })),

    existingLinks: product.links.map((l) => ({
      id: l.id,
      title: l.title,
      url: l.url,
      sortOrder: l.sortOrder,
    })),
  };

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Ürün Düzenle</h1>
      <ProductForm
        categories={categories}
        tags={tags}
        defaultValues={defaultValues}
      />
    </div>
  );
}
