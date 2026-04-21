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
    .toLowerCase().trim()
    .replace(/ğ/g, "g").replace(/ü/g, "u").replace(/ş/g, "s")
    .replace(/ı/g, "i").replace(/ö/g, "o").replace(/ç/g, "c")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

const PostSchema = z.object({
  title: z.string().min(3, "Başlık en az 3 karakter olmalı"),
  slug: z.string().optional(),
  excerpt: z.string().optional(),
  content: z.string().min(1, "İçerik boş olamaz"),
  coverImage: z.string().optional(),
  categoryId: z.string().optional(),
  isPublished: z.boolean().default(false),
  metaTitle: z.string().optional(),
  metaDesc: z.string().optional(),
});

// =============================================
// BLOG YAZISI OLUŞTUR
// =============================================
export async function createBlogPost(
  data: z.infer<typeof PostSchema>
): Promise<ApiResponse<{ id: string; slug: string }>> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  const parsed = PostSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  const slug = parsed.data.slug || slugify(parsed.data.title);
  const existing = await prisma.blogPost.findFirst({ where: { slug } });
  if (existing) return { success: false, error: "Bu slug zaten kullanılıyor" };

  const post = await prisma.blogPost.create({
    data: {
      title: parsed.data.title,
      slug,
      excerpt: parsed.data.excerpt || null,
      content: parsed.data.content,
      coverImage: parsed.data.coverImage || null,
      categoryId: parsed.data.categoryId || null,
      isPublished: parsed.data.isPublished,
      publishedAt: parsed.data.isPublished ? new Date() : null,
      metaTitle: parsed.data.metaTitle || null,
      metaDesc: parsed.data.metaDesc || null,
    },
  });

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true, data: { id: post.id, slug: post.slug } };
}

// =============================================
// BLOG YAZISI GÜNCELLE
// =============================================
export async function updateBlogPost(
  id: string,
  data: z.infer<typeof PostSchema>
): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  const parsed = PostSchema.safeParse(data);
  if (!parsed.success) return { success: false, error: parsed.error.errors[0]?.message };

  const slug = parsed.data.slug || slugify(parsed.data.title);
  const existing = await prisma.blogPost.findFirst({ where: { slug, id: { not: id } } });
  if (existing) return { success: false, error: "Bu slug başka yazıda kullanılıyor" };

  const current = await prisma.blogPost.findUnique({ where: { id }, select: { isPublished: true, publishedAt: true } });
  const publishedAt = !current?.isPublished && parsed.data.isPublished
    ? new Date()
    : current?.publishedAt ?? null;

  await prisma.blogPost.update({
    where: { id },
    data: {
      title: parsed.data.title,
      slug,
      excerpt: parsed.data.excerpt || null,
      content: parsed.data.content,
      coverImage: parsed.data.coverImage || null,
      categoryId: parsed.data.categoryId || null,
      isPublished: parsed.data.isPublished,
      publishedAt,
      metaTitle: parsed.data.metaTitle || null,
      metaDesc: parsed.data.metaDesc || null,
    },
  });

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true, message: "Blog yazısı güncellendi" };
}

// =============================================
// BLOG YAZISI SİL
// =============================================
export async function deleteBlogPost(id: string): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  await prisma.blogPost.delete({ where: { id } });
  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true, message: "Blog yazısı silindi" };
}

// =============================================
// BLOG YAZISI YAYINLA / TASLAĞA ÇEK
// =============================================
export async function toggleBlogPostPublish(id: string): Promise<ApiResponse> {
  const session = await auth();
  if (!isAdmin(session?.user?.role)) return { success: false, error: "Yetkisiz erişim" };

  const post = await prisma.blogPost.findUnique({ where: { id }, select: { isPublished: true } });
  if (!post) return { success: false, error: "Yazı bulunamadı" };

  await prisma.blogPost.update({
    where: { id },
    data: {
      isPublished: !post.isPublished,
      publishedAt: !post.isPublished ? new Date() : null,
    },
  });

  revalidatePath("/admin/blog");
  revalidatePath("/blog");
  return { success: true, message: post.isPublished ? "Taslağa alındı" : "Yayınlandı" };
}
