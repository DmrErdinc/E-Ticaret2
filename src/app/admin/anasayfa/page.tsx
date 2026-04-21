import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { HomepageSectionManager } from "./_components/homepage-section-manager";

export const metadata: Metadata = { title: "Ana Sayfa Yönetimi — HİERA Admin" };

export default async function HomepagePage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const sections = await prisma.homepageSection.findMany({
    orderBy: { sortOrder: "asc" },
  });

  const banners = await prisma.banner.findMany({
    where: { position: "HOMEPAGE_HERO" },
    orderBy: { sortOrder: "asc" },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Ana Sayfa Yönetimi</h1>
        <p className="text-sm text-gray-500">Ana sayfa bölümleri ve sıralamalar</p>
      </div>

      <Card>
        <CardContent className="pt-6">
          <HomepageSectionManager initialSections={sections} heroBanners={banners} />
        </CardContent>
      </Card>
    </div>
  );
}
