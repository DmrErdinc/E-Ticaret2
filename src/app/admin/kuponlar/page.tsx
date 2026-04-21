import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Tag, Plus } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { DeleteCouponButton } from "./_components/delete-coupon-button";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Kuponlar — HİERA Admin" };

export default async function AdminCouponsPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const coupons = await prisma.coupon.findMany({
    include: { _count: { select: { usages: true } } },
    orderBy: { createdAt: "desc" },
  });

  const now = new Date();

  const DISCOUNT_LABELS: Record<string, string> = {
    PERCENTAGE: "Yüzde",
    FIXED: "Sabit",
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Tag className="h-6 w-6" /> Kuponlar
        </h1>
        <Link href="/admin/kuponlar/yeni">
          <Button variant="HİERA" size="sm" className="gap-2">
            <Plus className="h-4 w-4" /> Yeni Kupon
          </Button>
        </Link>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Kod", "Tür", "İndirim", "Min. Tutar", "Kullanım", "Bitiş", "Durum", "İşlem"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {coupons.map((c) => {
                  const isExpired = c.expiresAt && new Date(c.expiresAt) < now;
                  const isActive = c.isActive && !isExpired;
                  return (
                    <tr key={c.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-mono font-semibold text-HİERA-700">{c.code}</td>
                      <td className="px-4 py-3 text-gray-600">{DISCOUNT_LABELS[c.discountType] ?? c.discountType}</td>
                      <td className="px-4 py-3 font-semibold">
                        {c.discountType === "PERCENTAGE"
                          ? `%${Number(c.discountValue)}`
                          : formatCurrency(Number(c.discountValue))}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {c.minOrderAmount ? formatCurrency(Number(c.minOrderAmount)) : "—"}
                      </td>
                      <td className="px-4 py-3 text-gray-500">
                        {c.currentUsage}{c.maxUsage ? ` / ${c.maxUsage}` : " / ∞"}
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-400">
                        {c.expiresAt ? new Date(c.expiresAt).toLocaleDateString("tr-TR") : "∞"}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={isActive ? "success" : "secondary"}>
                          {isExpired ? "Süresi Doldu" : isActive ? "Aktif" : "Pasif"}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <DeleteCouponButton couponId={c.id} code={c.code} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {coupons.length === 0 && (
              <div className="py-10 text-center text-sm text-muted-foreground">
                Henüz kupon oluşturulmamış
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
