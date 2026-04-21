"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { ApiResponse } from "@/types";

// =============================================
// FAVORİLERE EKLE / ÇIKAR
// =============================================
export async function toggleWishlist(
  productId: string
): Promise<ApiResponse<{ isWishlisted: boolean }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Favorilere eklemek için giriş yapın" };
  }

  const existing = await prisma.wishlist.findUnique({
    where: {
      userId_productId: {
        userId: session.user.id,
        productId,
      },
    },
  });

  if (existing) {
    await prisma.wishlist.delete({ where: { id: existing.id } });
    revalidatePath("/hesabim/favorilerim");
    return {
      success: true,
      data: { isWishlisted: false },
      message: "Favorilerden çıkarıldı",
    };
  } else {
    await prisma.wishlist.create({
      data: { userId: session.user.id, productId },
    });
    revalidatePath("/hesabim/favorilerim");
    return {
      success: true,
      data: { isWishlisted: true },
      message: "Favorilere eklendi",
    };
  }
}

// =============================================
// FAVORİ DURUMU KONTROL
// =============================================
export async function getWishlistStatus(
  productIds: string[]
): Promise<Record<string, boolean>> {
  const session = await auth();
  if (!session?.user?.id) return {};

  const wishlistItems = await prisma.wishlist.findMany({
    where: {
      userId: session.user.id,
      productId: { in: productIds },
    },
    select: { productId: true },
  });

  return wishlistItems.reduce(
    (acc, item) => {
      acc[item.productId] = true;
      return acc;
    },
    {} as Record<string, boolean>
  );
}

// =============================================
// FAVORİ LİSTESİ
// =============================================
export async function getUserWishlist(page = 1, pageSize = 12) {
  const session = await auth();
  if (!session?.user?.id) return { items: [], total: 0 };

  const [items, total] = await prisma.$transaction([
    prisma.wishlist.findMany({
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
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.wishlist.count({ where: { userId: session.user.id } }),
  ]);

  return { items, total };
}

// =============================================
// ID İLE FAVORİDEN ÇIKAR
// =============================================
export async function removeFromWishlist(wishlistId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  await prisma.wishlist.deleteMany({
    where: { id: wishlistId, userId: session.user.id },
  });

  revalidatePath("/hesabim/favorilerim");
  return { success: true, message: "Favorilerden kaldırıldı" };
}
