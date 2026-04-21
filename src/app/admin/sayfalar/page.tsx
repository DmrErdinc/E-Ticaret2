import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { Pencil, FileText, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = { title: "Statik Sayfalar — HİERA Admin" };

const DEFAULT_PAGES = [
  { slug: "hakkimizda", title: "Hakkımızda" },
  { slug: "gizlilik-politikasi", title: "Gizlilik Politikası" },
  { slug: "kullanim-kosullari", title: "Kullanım Koşulları" },
  { slug: "iade-politikasi", title: "İade & Değişim" },
  { slug: "kargo-bilgileri", title: "Kargo Bilgileri" },
  { slug: "sss", title: "Sıkça Sorulan Sorular" },
];

export default async function StaticPagesPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const pages = await prisma.staticPage.findMany({
    orderBy: { slug: "asc" },
  });

  const pageMap = new Map(pages.map((p) => [p.slug, p]));

  // Merge DB pages with default list
  const allPages = [
    ...DEFAULT_PAGES.map((d) => ({
      slug: d.slug,
      title: pageMap.get(d.slug)?.title ?? d.title,
      isActive: pageMap.get(d.slug)?.isActive ?? false,
      inDb: pageMap.has(d.slug),
      updatedAt: pageMap.get(d.slug)?.updatedAt,
    })),
    // DB'de olan ama default listede olmayan sayfalar
    ...pages
      .filter((p) => !DEFAULT_PAGES.find((d) => d.slug === p.slug))
      .map((p) => ({
        slug: p.slug,
        title: p.title,
        isActive: p.isActive,
        inDb: true,
        updatedAt: p.updatedAt,
      })),
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Statik Sayfalar</h1>
          <p className="text-sm text-gray-500">Site içerik sayfaları</p>
        </div>
      </div>

      <Card>
        <CardContent className="p-0">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                {["Sayfa", "URL", "Durum", "Son Güncelleme", "İşlem"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-50">
              {allPages.map((p) => (
                <tr key={p.slug} className="hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <FileText className="h-4 w-4 text-gray-400" />
                      <span className="font-medium">{p.title}</span>
                    </div>
                  </td>
                  <td className="px-4 py-3 text-gray-400 font-mono text-xs">
                    /{p.slug}
                  </td>
                  <td className="px-4 py-3">
                    {p.inDb ? (
                      <Badge variant={p.isActive ? "success" : "secondary"} className="text-xs">
                        {p.isActive ? "Aktif" : "Pasif"}
                      </Badge>
                    ) : (
                      <Badge variant="outline" className="text-xs text-orange-500 border-orange-200">
                        İçerik Yok
                      </Badge>
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-400 text-xs">
                    {p.updatedAt
                      ? new Date(p.updatedAt).toLocaleDateString("tr-TR")
                      : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <Link href={`/admin/sayfalar/${p.slug}`}>
                      <Button size="sm" variant="outline" className="gap-1 text-xs">
                        <Pencil className="h-3 w-3" />
                        Düzenle
                      </Button>
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </CardContent>
      </Card>
    </div>
  );
}
