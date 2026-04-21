import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Card, CardContent } from "@/components/ui/card";
import { TagManager } from "./_components/tag-manager";

export const metadata: Metadata = { title: "Etiketler — HİERA Admin" };

export default async function TagsPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  const tags = await prisma.tag.findMany({
    orderBy: { name: "asc" },
    include: {
      _count: { select: { products: true } },
    },
  });

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Etiketler</h1>
        <p className="text-sm text-gray-500">{tags.length} etiket</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <TagManager initialTags={tags} />
        </CardContent>
      </Card>
    </div>
  );
}
