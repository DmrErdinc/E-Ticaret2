"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import type { ApiResponse } from "@/types";

function isAdmin(role?: string | null) {
  return role && ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
    .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const CategorySchema = z.object({
  name: z.string().min(2, "İsim en az 2 karakter olmalı"),
  slug: z.string().optional(),
  description: z.string().optional(),
  image: z.string().optional(),
  imageAlt: z.string().optional(),
  parentId: z.string().optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  metaTitle: z.string().optional(),
  metaDesc: z.string().optional(),
});

// =============================================
// KATEGORİ LİSTELE
// =============================================
export async function getCategories() {
  return prisma.category.findMany({
    include: {
      parent: { select: { id: true, name: true } },
      _count: { select: { products: true, children: true } },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
  });
}

// =============================================
// KATEGORİ OLUŞTUR
// =============================================
export async function createCategory(
  data: z.infer<typeof CategorySchema>
): Promise<ApiResponse<{ id: string; slug: string }>> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  const parsed = CategorySchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  const slug = parsed.data.slug || slugify(parsed.data.name);

  // Slug benzersizliği
  const existing = await prisma.category.findFirst({ where: { slug } });
  if (existing) return { success: false, error: "Bu slug zaten kullanılıyor" };

  const category = await prisma.category.create({
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
      image: parsed.data.image || null,
      imageAlt: parsed.data.imageAlt || null,
      parentId: parsed.data.parentId || null,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      metaTitle: parsed.data.metaTitle || null,
      metaDesc: parsed.data.metaDesc || null,
    },
  });

  revalidatePath("/admin/kategoriler");
  // Shop tarafı — layout + tüm sayfalar
  revalidatePath("/", "layout");
  return { success: true, data: { id: category.id, slug: category.slug } };
}

// =============================================
// KATEGORİ GÜNCELLE
// =============================================
export async function updateCategory(
  id: string,
  data: z.infer<typeof CategorySchema>
): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  const parsed = CategorySchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  const slug = parsed.data.slug || slugify(parsed.data.name);

  // Slug çakışması (başka kategoride)
  const existing = await prisma.category.findFirst({ where: { slug, id: { not: id } } });
  if (existing) return { success: false, error: "Bu slug başka kategoride kullanılıyor" };

  // Kendini parent yapma koruması
  if (parsed.data.parentId === id) return { success: false, error: "Kategori kendi üst kategorisi olamaz" };

  await prisma.category.update({
    where: { id },
    data: {
      name: parsed.data.name,
      slug,
      description: parsed.data.description || null,
      image: parsed.data.image || null,
      imageAlt: parsed.data.imageAlt || null,
      parentId: parsed.data.parentId || null,
      isActive: parsed.data.isActive,
      sortOrder: parsed.data.sortOrder,
      metaTitle: parsed.data.metaTitle || null,
      metaDesc: parsed.data.metaDesc || null,
    },
  });

  revalidatePath("/admin/kategoriler");
  // Shop tarafı — layout (header dahil) + tüm sayfalar
  revalidatePath("/", "layout");
  revalidatePath(`/kategori/${slug}`, "page");
  return { success: true, message: "Kategori güncellendi" };
}

// =============================================
// KATEGORİ SİL
// =============================================
export async function deleteCategory(id: string): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  // Alt kategori kontrolü
  const children = await prisma.category.count({ where: { parentId: id } });
  if (children > 0) {
    return { success: false, error: "Önce alt kategorileri silin veya taşıyın" };
  }

  // Ürün bağlantısı kontrolü
  const productCount = await prisma.product.count({ where: { categoryId: id } });
  if (productCount > 0) {
    return {
      success: false,
      error: `Bu kategoriye bağlı ${productCount} ürün var. Ürünleri önce başka kategoriye taşıyın.`,
    };
  }

  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/kategoriler");
  // Shop tarafı — layout (header dahil) + tüm sayfalar
  revalidatePath("/", "layout");
  return { success: true, message: "Kategori silindi" };
}

// =============================================
// KATEGORİ DURUM TOGGLE
// =============================================
export async function toggleCategoryStatus(id: string): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  const cat = await prisma.category.findUnique({ where: { id }, select: { isActive: true } });
  if (!cat) return { success: false, error: "Kategori bulunamadı" };

  const newStatus = !cat.isActive;
  await prisma.category.update({ where: { id }, data: { isActive: newStatus } });

  revalidatePath("/admin/kategoriler");
  // Shop tarafı — layout (header dahil) + tüm sayfalar
  revalidatePath("/", "layout");

  return {
    success: true,
    message: newStatus ? "Kategori aktif edildi" : "Kategori pasif yapıldı",
  };
}
