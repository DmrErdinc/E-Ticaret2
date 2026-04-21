import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getCategories } from "@/actions/admin/category.actions";
import { CategoryManager } from "./_components/category-manager";
import { Tag } from "lucide-react";

export const metadata: Metadata = { title: "Kategoriler — HİERA Admin" };

export default async function KategorilerPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  const categories = await getCategories();

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div>
        <div className="flex items-center gap-2 mb-1">
          <Tag className="h-5 w-5 text-HİERA-600" />
          <h1 className="text-2xl font-bold text-gray-900">Kategoriler</h1>
        </div>
        <p className="text-sm text-gray-500">
          Ürün kategori hiyerarşisini yönetin. Üst-alt kategori yapısı desteklenir.
        </p>
      </div>

      <CategoryManager initialCategories={categories} />
    </div>
  );
}
