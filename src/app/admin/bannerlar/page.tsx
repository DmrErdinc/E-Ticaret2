import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { BannerManager } from "./_components/banner-manager";

export const metadata: Metadata = { title: "Bannerlar — HİERA Admin" };

export default async function BannersPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const banners = await prisma.banner.findMany({
    orderBy: [{ position: "asc" }, { sortOrder: "asc" }],
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Bannerlar</h1>
        <p className="text-sm text-gray-500">{banners.length} banner</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <BannerManager initialBanners={banners} />
        </CardContent>
      </Card>
    </div>
  );
}
