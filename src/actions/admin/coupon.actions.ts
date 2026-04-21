"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { ApiResponse } from "@/types";
import { type DiscountType } from "@prisma/client";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

export async function deleteCoupon(couponId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.role || !isAdmin(session.user.role))
    return { success: false, error: "Yetkisiz erişim" };

  await prisma.coupon.delete({ where: { id: couponId } });
  revalidatePath("/admin/kuponlar");
  return { success: true };
}

export async function createCoupon(data: {
  code: string;
  discountType: DiscountType;
  discountValue: number;
  minOrderAmount?: number;
  maxUsage?: number;
  expiresAt?: string;
  isActive: boolean;
  description?: string;
}): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.role || !isAdmin(session.user.role))
    return { success: false, error: "Yetkisiz erişim" };

  const existing = await prisma.coupon.findUnique({ where: { code: data.code.toUpperCase() } });
  if (existing) return { success: false, error: "Bu kod zaten kullanılıyor" };

  await prisma.coupon.create({
    data: {
      code: data.code.toUpperCase(),
      discountType: data.discountType,
      discountValue: data.discountValue,
      minOrderAmount: data.minOrderAmount,
      maxUsage: data.maxUsage,
      expiresAt: data.expiresAt ? new Date(data.expiresAt) : null,
      isActive: data.isActive,
      description: data.description,
    },
  });

  revalidatePath("/admin/kuponlar");
  return { success: true, message: "Kupon oluşturuldu" };
}
