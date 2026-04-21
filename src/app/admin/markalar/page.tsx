import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { BrandManager } from "./_components/brand-manager";

export const metadata: Metadata = { title: "Markalar — HİERA Admin" };

export default async function BrandsPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const brands = await prisma.brand.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Markalar</h1>
          <p className="text-sm text-gray-500">{brands.length} marka</p>
        </div>
      </div>
      <Card>
        <CardContent className="pt-6">
          <BrandManager initialBrands={brands} />
        </CardContent>
      </Card>
    </div>
  );
}
