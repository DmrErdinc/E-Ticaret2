import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { BlogManager } from "./_components/blog-manager";
import { BookOpen } from "lucide-react";

export const metadata: Metadata = { title: "Blog Yönetimi — HİERA Admin" };

export default async function AdminBlogPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  const [posts, categories] = await Promise.all([
    prisma.blogPost.findMany({
      include: { category: { select: { id: true, name: true } } },
      orderBy: { createdAt: "desc" },
    }),
    prisma.blogCategory.findMany({ orderBy: { name: "asc" } }),
  ]);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2 mb-1">
          <BookOpen className="h-5 w-5 text-HİERA-600" />
          <h1 className="text-2xl font-bold text-gray-900">Blog Yönetimi</h1>
        </div>
        <p className="text-sm text-gray-500">
          Blog yazılarını ve kategorilerini buradan yönetin.
        </p>
      </div>

      <BlogManager initialPosts={posts} categories={categories} />
    </div>
  );
}
