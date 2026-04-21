import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MediaLibrary } from "./_components/media-library";
import { HardDrive, Image as ImageIcon, Upload } from "lucide-react";

export const metadata: Metadata = { title: "Medya Kütüphanesi — HİERA Admin" };

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default async function MediaPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  // Gerçek Media tablosundan çek
  const [mediaItems, stats] = await Promise.all([
    prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      take: 96,
      include: {
        productImages: {
          select: {
            product: { select: { id: true, name: true } },
          },
          take: 1,
        },
      },
    }),
    prisma.media.aggregate({
      _count: { id: true },
      _sum: { size: true },
    }),
  ]);

  const totalCount = stats._count.id;
  const totalSize = stats._sum.size ?? 0;

  return (
    <div className="space-y-6">
      {/* Başlık */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medya Kütüphanesi</h1>
          <p className="text-sm text-gray-500 mt-0.5">
            Sisteme yüklenmiş tüm dosyaları yönetin
          </p>
        </div>
      </div>

      {/* İstatistik kartları */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
        <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-blue-700 flex items-center gap-1.5">
              <ImageIcon className="h-3.5 w-3.5" /> Toplam Dosya
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <p className="text-2xl font-bold text-blue-900">{totalCount}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-purple-700 flex items-center gap-1.5">
              <HardDrive className="h-3.5 w-3.5" /> Toplam Boyut
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <p className="text-2xl font-bold text-purple-900">{formatBytes(totalSize)}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
          <CardHeader className="pb-2 pt-4 px-4">
            <CardTitle className="text-xs font-medium text-green-700 flex items-center gap-1.5">
              <Upload className="h-3.5 w-3.5" /> Ortalama Boyut
            </CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4">
            <p className="text-2xl font-bold text-green-900">
              {totalCount > 0 ? formatBytes(totalSize / totalCount) : "—"}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Kütüphane */}
      <Card>
        <CardContent className="pt-6">
          <MediaLibrary initialItems={mediaItems} initialTotal={totalCount} />
        </CardContent>
      </Card>
    </div>
  );
}
