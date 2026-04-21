"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import type { ApiResponse } from "@/types";

function isAdmin(role?: string | null) {
  return role && ["SUPER_ADMIN", "ADMIN"].includes(role);
}

export async function markMessageRead(id: string): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz" };

  await prisma.contactMessage.update({ where: { id }, data: { isRead: true } });
  revalidatePath("/admin/mesajlar");
  return { success: true };
}

export async function deleteMessage(id: string): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz" };

  await prisma.contactMessage.delete({ where: { id } });
  revalidatePath("/admin/mesajlar");
  return { success: true, message: "Mesaj silindi" };
}

export async function deleteAllReadMessages(): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz" };

  const result = await prisma.contactMessage.deleteMany({ where: { isRead: true } });
  revalidatePath("/admin/mesajlar");
  return { success: true, message: `${result.count} okunmuş mesaj silindi` };
}
