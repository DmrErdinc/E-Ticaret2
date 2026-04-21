import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { ProductForm } from "../_components/product-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Yeni Ürün — HİERA Admin" };

export default async function NewProductPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  const [categories, tags] = await Promise.all([
    prisma.category.findMany({ where: { isActive: true }, orderBy: { name: "asc" }, select: { id: true, name: true } }),
    prisma.tag.findMany({ orderBy: { name: "asc" }, select: { id: true, name: true, slug: true } }),
  ]);

  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Yeni Ürün Ekle</h1>
      <ProductForm categories={categories} tags={tags} />
    </div>
  );
}
