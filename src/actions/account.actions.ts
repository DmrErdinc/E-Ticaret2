"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import type { ApiResponse } from "@/types";

// =============================================
// PROFİL GÜNCELLE
// =============================================
export async function updateProfile(formData: FormData): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Oturum bulunamadı" };

  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim().toLowerCase();
  const phone = String(formData.get("phone") || "").trim() || null;

  if (!name || !email) return { success: false, error: "Ad ve e-posta zorunludur" };
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { success: false, error: "Geçerli bir e-posta girin" };

  // Check email uniqueness
  const existing = await prisma.user.findFirst({
    where: { email, NOT: { id: session.user.id } },
  });
  if (existing) return { success: false, error: "Bu e-posta adresi başka bir hesapta kullanılıyor" };

  await prisma.user.update({
    where: { id: session.user.id },
    data: { name, email, phone },
  });

  revalidatePath("/hesabim");
  revalidatePath("/hesabim/ayarlar");
  return { success: true, message: "Profil güncellendi" };
}

// =============================================
// ŞİFRE DEĞİŞTİR
// =============================================
export async function updatePassword(formData: FormData): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) return { success: false, error: "Oturum bulunamadı" };

  const currentPassword = String(formData.get("currentPassword") || "");
  const newPassword = String(formData.get("newPassword") || "");

  if (!currentPassword || !newPassword) return { success: false, error: "Tüm alanlar zorunludur" };
  if (newPassword.length < 8) return { success: false, error: "Yeni şifre en az 8 karakter olmalıdır" };

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { password: true },
  });

  if (!user?.password) return { success: false, error: "Bu hesap sosyal giriş ile oluşturulmuş, şifre değiştirilemez" };

  const isValid = await bcrypt.compare(currentPassword, user.password);
  if (!isValid) return { success: false, error: "Mevcut şifre hatalı" };

  const hashedPassword = await bcrypt.hash(newPassword, 12);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashedPassword },
  });

  return { success: true, message: "Şifre başarıyla güncellendi" };
}
