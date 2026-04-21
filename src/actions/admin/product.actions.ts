"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { ProductSchema } from "@/validations";
import { createSlug } from "@/lib/utils";
import { revalidatePath, revalidateTag } from "next/cache";
import { deleteFile } from "@/lib/upload";
import { UserRole } from "@prisma/client";
import type { ApiResponse } from "@/types";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
}

/** Boş string'i null'a çevirir — FK alanları için zorunlu */
const nullify = (val: string | null | undefined): string | null =>
  val && val.trim() !== "" ? val.trim() : null;

// =============================================
// ÜRÜN OLUŞTUR
// =============================================
export async function createProduct(data: unknown): Promise<ApiResponse<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  const parsed = ProductSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const { tagIds, variants, ...productData } = parsed.data;

  const slug = productData.slug || createSlug(productData.name);

  // Slug benzersizlik kontrolü
  const existing = await prisma.product.findUnique({ where: { slug } });
  if (existing) {
    const timestamp = Date.now();
    productData.slug = `${slug}-${timestamp}`;
  } else {
    productData.slug = slug;
  }

  const product = await prisma.product.create({
    data: {
      name: productData.name,
      slug: productData.slug!,
      shortDescription: productData.shortDescription || null,
      description: productData.description || null,
      technicalDetails: productData.technicalDetails || null,
      sku: productData.sku || null,
      barcode: productData.barcode || null,
      brandId: nullify(productData.brandId),
      categoryId: nullify(productData.categoryId),
      price: productData.price,
      discountPrice: productData.discountPrice ?? null,
      costPrice: productData.costPrice ?? null,
      stock: productData.stock ?? 0,
      lowStockLimit: productData.lowStockLimit ?? 5,
      isActive: productData.isActive ?? true,
      isFeatured: productData.isFeatured ?? false,
      isNew: productData.isNew ?? false,
      isBestSeller: productData.isBestSeller ?? false,
      hasVariants: productData.hasVariants ?? false,
      shippingNote: productData.shippingNote || null,
      estimatedDelivery: productData.estimatedDelivery || null,
      metaTitle: productData.metaTitle || null,
      metaDesc: productData.metaDesc || null,
      tags: {
        create: tagIds.map((tagId) => ({ tagId })),
      },
      variants: {
        create: variants.map((v) => ({
          name: v.name,
          sku: v.sku || null,
          size: v.size || null,
          color: v.color || null,
          colorHex: v.colorHex || null,
          number: v.number || null,
          priceDiff: v.priceDiff ?? 0,
          stock: v.stock ?? 0,
          isActive: v.isActive ?? true,
          imageId: v.imageId || null,
        })),
      },
    },
  });

  // Aktivite logu
  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: "CREATE",
      entity: "Product",
      entityId: product.id,
      newData: { name: product.name, sku: product.sku },
    },
  });

  revalidatePath("/admin/urunler");
  revalidatePath("/");

  return { success: true, data: { id: product.id } };
}

// =============================================
// ÜRÜN GÜNCELLE
// =============================================
export async function updateProduct(
  productId: string,
  data: unknown
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  const parsed = ProductSchema.safeParse(data);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const { tagIds, variants, ...productData } = parsed.data;

  const existing = await prisma.product.findUnique({
    where: { id: productId },
    include: { variants: true },
  });

  if (!existing) {
    return { success: false, error: "Ürün bulunamadı" };
  }

  await prisma.$transaction(async (tx) => {
    // Tagları sıfırla ve yeniden ekle
    await tx.productTag.deleteMany({ where: { productId } });
    await tx.productTag.createMany({
      data: tagIds.map((tagId) => ({ productId, tagId })),
    });

    // Varyantları güncelle
    const existingVariantIds = existing.variants.map((v) => v.id);
    const incomingVariantIds = variants.filter((v) => v.id).map((v) => v.id!);

    // Silinecek varyantlar
    const toDelete = existingVariantIds.filter(
      (id) => !incomingVariantIds.includes(id)
    );
    if (toDelete.length > 0) {
      await tx.productVariant.deleteMany({ where: { id: { in: toDelete } } });
    }

    // Güncelle veya oluştur
    for (const variant of variants) {
      if (variant.id) {
        await tx.productVariant.update({
          where: { id: variant.id },
          data: {
            name: variant.name,
            sku: variant.sku?.trim() || null,
            size: variant.size?.trim() || null,
            color: variant.color?.trim() || null,
            colorHex: variant.colorHex?.trim() || null,
            number: variant.number?.trim() || null,
            priceDiff: variant.priceDiff,
            stock: variant.stock,
            isActive: variant.isActive,
          },
        });
      } else {
        await tx.productVariant.create({
          data: {
            productId,
            name: variant.name,
            sku: variant.sku?.trim() || null,
            size: variant.size?.trim() || null,
            color: variant.color?.trim() || null,
            colorHex: variant.colorHex?.trim() || null,
            number: variant.number?.trim() || null,
            priceDiff: variant.priceDiff,
            stock: variant.stock,
            isActive: variant.isActive,
          },
        });
      }
    }

    // Ürünü güncelle
    await tx.product.update({
      where: { id: productId },
      data: {
        name: productData.name,
        slug: productData.slug!,
        shortDescription: productData.shortDescription || null,
        description: productData.description || null,
        technicalDetails: productData.technicalDetails || null,
        sku: productData.sku || null,
        barcode: productData.barcode || null,
        brandId: nullify(productData.brandId),
        categoryId: nullify(productData.categoryId),
        price: productData.price,
        discountPrice: productData.discountPrice ?? null,
        costPrice: productData.costPrice ?? null,
        stock: productData.stock ?? 0,
        lowStockLimit: productData.lowStockLimit ?? 5,
        isActive: productData.isActive ?? true,
        isFeatured: productData.isFeatured ?? false,
        isNew: productData.isNew ?? false,
        isBestSeller: productData.isBestSeller ?? false,
        hasVariants: productData.hasVariants ?? false,
        shippingNote: productData.shippingNote || null,
        estimatedDelivery: productData.estimatedDelivery || null,
        metaTitle: productData.metaTitle || null,
        metaDesc: productData.metaDesc || null,
      },
    });
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: "UPDATE",
      entity: "Product",
      entityId: productId,
    },
  });

  revalidatePath("/admin/urunler");
  revalidatePath(`/urun/${productData.slug}`);
  revalidatePath("/");

  return { success: true, message: "Ürün güncellendi" };
}

// =============================================
// ÜRÜN SİL
// =============================================
export async function deleteProduct(productId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: { images: true },
  });

  if (!product) {
    return { success: false, error: "Ürün bulunamadı" };
  }

  // Görselleri fiziksel sil
  for (const image of product.images) {
    await deleteFile(image.url);
    if (image.thumbUrl) await deleteFile(image.thumbUrl);
  }

  await prisma.product.delete({ where: { id: productId } });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: "DELETE",
      entity: "Product",
      entityId: productId,
      oldData: { name: product.name },
    },
  });

  revalidatePath("/admin/urunler");
  revalidatePath("/");

  return { success: true, message: "Ürün silindi" };
}

// =============================================
// ÜRÜN GÖRSELİ SİL
// =============================================
export async function deleteProductImage(imageId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  const image = await prisma.productImage.findUnique({
    where: { id: imageId },
  });

  if (!image) return { success: false, error: "Görsel bulunamadı" };

  await deleteFile(image.url);
  if (image.thumbUrl) await deleteFile(image.thumbUrl);

  await prisma.productImage.delete({ where: { id: imageId } });

  revalidatePath("/admin/urunler");

  return { success: true, message: "Görsel silindi" };
}

// =============================================
// KAPAK GÖRSELİ AYARLA
// =============================================
export async function setCoverImage(
  productId: string,
  imageId: string
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.$transaction([
    prisma.productImage.updateMany({
      where: { productId },
      data: { isCover: false },
    }),
    prisma.productImage.update({
      where: { id: imageId },
      data: { isCover: true },
    }),
    prisma.product.update({
      where: { id: productId },
      data: { coverImageId: imageId },
    }),
  ]);

  revalidatePath("/admin/urunler");
  return { success: true, message: "Kapak görseli güncellendi" };
}

// =============================================
// GÖRSEL SIRASINI GÜNCELLE
// =============================================
export async function updateImageOrder(
  images: { id: string; sortOrder: number }[]
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.$transaction(
    images.map((img) =>
      prisma.productImage.update({
        where: { id: img.id },
        data: { sortOrder: img.sortOrder },
      })
    )
  );

  return { success: true, message: "Görsel sırası güncellendi" };
}

// =============================================
// ÜRÜN LİSTESİ (Admin)
// =============================================
export async function getAdminProducts(params: {
  page?: number;
  pageSize?: number;
  search?: string;
  categoryId?: string;
  isActive?: boolean;
}) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) return null;

  const { page = 1, pageSize = 20, search, categoryId, isActive } = params;

  const where = {
    ...(search && {
      OR: [
        { name: { contains: search, mode: "insensitive" as const } },
        { sku: { contains: search, mode: "insensitive" as const } },
      ],
    }),
    ...(categoryId && { categoryId }),
    ...(isActive !== undefined && { isActive }),
  };

  const [products, total] = await prisma.$transaction([
    prisma.product.findMany({
      where,
      include: {
        category: true,
        brand: true,
        images: { where: { isCover: true }, take: 1 },
        variants: { select: { stock: true } },
        _count: { select: { orderItems: true } },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.product.count({ where }),
  ]);

  return { products, total, page, pageSize, totalPages: Math.ceil(total / pageSize) };
}

// =============================================
// ÜRÜNE URL İLE GÖRSEL EKLE
// =============================================
export async function addProductImageByUrl(
  productId: string,
  url: string,
  altText?: string
): Promise<ApiResponse<{ id: string; url: string }>> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }
  if (!url.trim()) return { success: false, error: "Görsel URL'si boş olamaz" };

  const existingCover = await prisma.productImage.findFirst({ where: { productId, isCover: true } });
  const maxOrder = await prisma.productImage.aggregate({ where: { productId }, _max: { sortOrder: true } });

  const image = await prisma.productImage.create({
    data: {
      productId,
      url: url.trim(),
      altText: altText || null,
      isCover: !existingCover,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath(`/admin/urunler`);
  return { success: true, data: { id: image.id, url: image.url } };
}

// =============================================
// ÜRÜNE LİNK EKLE
// =============================================
export async function addProductLink(productId: string, title: string, url: string): Promise<ApiResponse<{ id: string }>> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) return { success: false, error: "Yetkisiz erişim" };
  if (!title.trim() || !url.trim()) return { success: false, error: "Başlık ve URL zorunludur" };

  const maxOrder = await prisma.productLink.aggregate({ where: { productId }, _max: { sortOrder: true } });
  const link = await prisma.productLink.create({
    data: { productId, title: title.trim(), url: url.trim(), sortOrder: (maxOrder._max.sortOrder ?? -1) + 1 },
  });

  return { success: true, data: { id: link.id } };
}

// =============================================
// ÜRÜN LİNKİ SİL
// =============================================
export async function deleteProductLink(linkId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) return { success: false, error: "Yetkisiz erişim" };

  await prisma.productLink.delete({ where: { id: linkId } });
  return { success: true, message: "Link silindi" };
}

// =============================================
// MEDYA KÜTÜPHANESİNDEN ÜRÜNE GÖRSEL EKLE
// =============================================
export async function addProductImageFromMedia(
  productId: string,
  mediaId: string,
  altText?: string
): Promise<ApiResponse<{ id: string; url: string; thumbUrl: string | null; isCover: boolean; sortOrder: number }>> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  const media = await prisma.media.findUnique({ where: { id: mediaId } });
  if (!media) return { success: false, error: "Medya bulunamadı" };

  // Zaten bu ürüne bağlı mı?
  const alreadyLinked = await prisma.productImage.findFirst({
    where: { productId, mediaId },
  });
  if (alreadyLinked) return { success: false, error: "Bu görsel zaten ürüne ekli" };

  const existingCover = await prisma.productImage.findFirst({
    where: { productId, isCover: true },
  });
  const maxOrder = await prisma.productImage.aggregate({
    where: { productId },
    _max: { sortOrder: true },
  });

  const productImage = await prisma.productImage.create({
    data: {
      productId,
      mediaId,
      url: media.url,
      thumbUrl: media.thumbUrl,
      altText: altText || media.altText || null,
      isCover: !existingCover,
      sortOrder: (maxOrder._max.sortOrder ?? -1) + 1,
    },
  });

  revalidatePath("/admin/urunler");
  return {
    success: true,
    data: {
      id: productImage.id,
      url: productImage.url,
      thumbUrl: productImage.thumbUrl,
      isCover: productImage.isCover,
      sortOrder: productImage.sortOrder,
    },
  };
}


