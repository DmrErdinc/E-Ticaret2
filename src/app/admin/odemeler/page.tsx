import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { CreditCard } from "lucide-react";
import { ExportButton } from "@/components/admin/export-button";

export const metadata: Metadata = { title: "Ödemeler — HİERA Admin" };

const PAYMENT_METHOD_LABELS: Record<string, string> = {
  CREDIT_CARD: "Kredi Kartı",
  BANK_TRANSFER: "Havale/EFT",
  CASH_ON_DELIVERY: "Kapıda Ödeme",
  SHOPIER: "Shopier",
};

const PAYMENT_STATUS_LABELS: Record<string, { label: string; variant: "default" | "success" | "warning" | "destructive" | "secondary" }> = {
  PENDING: { label: "Bekliyor", variant: "warning" },
  PAID: { label: "Ödendi", variant: "success" },
  FAILED: { label: "Başarısız", variant: "destructive" },
  REFUNDED: { label: "İade", variant: "secondary" },
};

const PAGE_SIZE = 30;

interface Props {
  searchParams: { sayfa?: string; status?: string };
}

export default async function PaymentsPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const page = Number(searchParams.sayfa) || 1;
  const statusFilter = searchParams.status;

  const where = statusFilter ? { status: statusFilter as never } : {};

  const [payments, total] = await prisma.$transaction([
    prisma.payment.findMany({
      where,
      include: {
        order: {
          select: {
            orderNumber: true,
            user: { select: { name: true, email: true } },
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.payment.count({ where }),
  ]);

  const totalRevenue = await prisma.payment.aggregate({
    where: { status: "PAID" },
    _sum: { amount: true },
  });

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ödemeler</h1>
          <p className="text-sm text-gray-500">
            Toplam tahsilat: {formatCurrency(Number(totalRevenue._sum.amount ?? 0))}
          </p>
        </div>
        <ExportButton
          href={`/api/admin/export/payments${statusFilter ? `?status=${statusFilter}` : ""}`}
          label="CSV İndir"
          filename={`odemeler_${new Date().toISOString().slice(0, 10)}.csv`}
        />
      </div>

      {/* Status filters */}
      <div className="flex flex-wrap gap-2">
        {[
          { key: "", label: `Tümü (${total})` },
          { key: "PAID", label: "Ödendi" },
          { key: "PENDING", label: "Bekliyor" },
          { key: "FAILED", label: "Başarısız" },
          { key: "REFUNDED", label: "İade" },
        ].map((f) => (
          <Link key={f.key} href={f.key ? `/admin/odemeler?status=${f.key}` : "/admin/odemeler"}>
            <Badge
              variant={statusFilter === f.key || (!statusFilter && !f.key) ? "default" : "outline"}
              className="cursor-pointer"
            >
              {f.label}
            </Badge>
          </Link>
        ))}
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Sipariş", "Müşteri", "Yöntem", "Tutar", "Durum", "Tarih"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {payments.map((payment) => {
                  const s = PAYMENT_STATUS_LABELS[payment.status] ?? { label: payment.status, variant: "default" as const };
                  return (
                    <tr key={payment.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/siparisler/${payment.orderId}`}
                          className="font-medium text-HİERA-600 hover:underline"
                        >
                          #{payment.order?.orderNumber ?? payment.orderId.slice(0, 8)}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="text-xs font-medium">{payment.order?.user?.name ?? "—"}</p>
                        <p className="text-xs text-gray-400">{payment.order?.user?.email ?? ""}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-600 text-xs">
                        <div className="flex items-center gap-1.5">
                          <CreditCard className="h-3 w-3 text-gray-400" />
                          {PAYMENT_METHOD_LABELS[payment.method] ?? payment.method}
                        </div>
                      </td>
                      <td className="px-4 py-3 font-semibold">
                        {formatCurrency(Number(payment.amount))}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={s.variant} className="text-xs">
                          {s.label}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        {new Date(payment.createdAt).toLocaleDateString("tr-TR")}
                      </td>
                    </tr>
                  );
                })}
                {payments.length === 0 && (
                  <tr>
                    <td colSpan={6} className="py-12 text-center text-muted-foreground">
                      Ödeme kaydı bulunamadı
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
