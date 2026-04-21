import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { type OrderStatus } from "@prisma/client";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { ShoppingCart, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { OrderStatusUpdater } from "./_components/order-status-updater";
import { ExportButton } from "@/components/admin/export-button";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Siparişler — HİERA Admin" };

const STATUS_MAP: Record<string, { label: string; variant: string }> = {
  PENDING: { label: "Bekliyor", variant: "warning" },
  PAYMENT_PENDING: { label: "Ödeme Bekleniyor", variant: "warning" },
  PAYMENT_RECEIVED: { label: "Ödeme Alındı", variant: "info" },
  PREPARING: { label: "Hazırlanıyor", variant: "info" },
  SHIPPED: { label: "Kargoda", variant: "HİERA" },
  DELIVERED: { label: "Teslim Edildi", variant: "success" },
  CANCELLED: { label: "İptal Edildi", variant: "destructive" },
  RETURN_REQUESTED: { label: "İade Talebi", variant: "warning" },
  RETURNED: { label: "İade Edildi", variant: "secondary" },
};

const PAYMENT_LABELS: Record<string, string> = {
  CREDIT_CARD: "Kredi Kartı",
  BANK_TRANSFER: "Havale/EFT",
  CASH_ON_DELIVERY: "Kapıda Ödeme",
  SHOPIER: "Shopier",
};

interface Props { searchParams: { status?: string; sayfa?: string } }

const PAGE_SIZE = 20;

export default async function AdminOrdersPage({ searchParams }: Props) {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  const page = Number(searchParams.sayfa) || 1;
  const statusFilter = searchParams.status;

  const where = statusFilter ? { status: statusFilter as OrderStatus } : {};

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where,
      select: {
        id: true,
        orderNumber: true,
        status: true,
        paymentMethod: true,
        total: true,
        createdAt: true,
        user: { select: { name: true, email: true } },
        items: { select: { productName: true, quantity: true }, take: 2 },
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.order.count({ where }),
  ]);

  const statuses = Object.entries(STATUS_MAP);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Siparişler</h1>
          <p className="text-sm text-gray-500">{total} sipariş</p>
        </div>
        <ExportButton
          href={`/api/admin/export/orders${statusFilter ? `?status=${statusFilter}` : ""}`}
          label="CSV İndir"
          filename={`siparisler_${new Date().toISOString().slice(0, 10)}.csv`}
        />
      </div>

      {/* Status filter */}
      <div className="flex flex-wrap gap-2">
        <Link href="/admin/siparisler">
          <Badge variant={!statusFilter ? "HİERA" : "outline"} className="cursor-pointer">
            Tümü ({total})
          </Badge>
        </Link>
        {statuses.map(([key, { label }]) => (
          <Link key={key} href={`/admin/siparisler?status=${key}`}>
            <Badge variant={statusFilter === key ? "HİERA" : "outline"} className="cursor-pointer">
              {label}
            </Badge>
          </Link>
        ))}
      </div>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["Sipariş No", "Müşteri", "Ürünler", "Durum", "Ödeme Yöntemi", "Tutar", "Tarih", "İşlem"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {orders.map((order) => {
                  const s = STATUS_MAP[order.status] ?? { label: order.status, variant: "secondary" };
                  return (
                    <tr key={order.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3">
                        <Link href={`/admin/siparisler/${order.id}`} className="font-medium text-HİERA-600 hover:underline">
                          #{order.orderNumber}
                        </Link>
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-medium text-gray-900 text-xs">{order.user?.name ?? "Misafir"}</p>
                        <p className="text-gray-400 text-xs">{order.user?.email ?? ""}</p>
                      </td>
                      <td className="px-4 py-3 text-gray-500 text-xs">
                        {order.items.map((i: { productName: string; quantity: number }) => `${i.productName} ×${i.quantity}`).join(", ")}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant={s.variant as "default"}>{s.label}</Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-gray-500">
                        {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
                      </td>
                      <td className="px-4 py-3 font-semibold">{formatCurrency(Number(order.total))}</td>
                      <td className="px-4 py-3 text-gray-400 text-xs">
                        {new Date(order.createdAt).toLocaleDateString("tr-TR")}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <Link href={`/admin/siparisler/${order.id}`}
                            className="inline-flex items-center justify-center h-8 w-8 rounded-md border border-border hover:bg-gray-50 transition-colors"
                          >
                            <Eye className="h-4 w-4 text-gray-500" />
                          </Link>
                          <OrderStatusUpdater orderId={order.id} currentStatus={order.status} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {orders.length === 0 && (
              <div className="py-12 text-center">
                <ShoppingCart className="h-10 w-10 mx-auto mb-3 text-gray-200" />
                <p className="text-sm text-gray-400">Sipariş bulunamadı</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
