import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Package, ChevronRight } from "lucide-react";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Siparişlerim — HİERA" };

const STATUS_MAP: Record<string, { label: string; variant: string }> = {
  PENDING: { label: "Bekliyor", variant: "secondary" },
  PAYMENT_PENDING: { label: "Ödeme Bekleniyor", variant: "secondary" },
  PAYMENT_RECEIVED: { label: "Ödeme Alındı", variant: "default" },
  PROCESSING: { label: "Hazırlanıyor", variant: "default" },
  SHIPPED: { label: "Kargoda", variant: "HİERA" },
  DELIVERED: { label: "Teslim Edildi", variant: "success" },
  CANCELLED: { label: "İptal Edildi", variant: "destructive" },
  REFUNDED: { label: "İade Edildi", variant: "destructive" },
};

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris?callbackUrl=/hesabim/siparislerim");

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: {
      items: {
        take: 3,
        select: { productName: true, quantity: true, unitPrice: true, imageUrl: true },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-4xl">
      <div className="flex items-center gap-3 mb-8">
        <Package className="h-5 w-5 text-HİERA-500" />
        <h1 className="font-display text-2xl font-light">Siparişlerim</h1>
      </div>

      {orders.length === 0 ? (
        <div className="text-center py-20">
          <Package className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
          <p className="text-muted-foreground mb-4">Henüz siparişiniz bulunmuyor.</p>
          <Link href="/" className="text-HİERA-600 hover:underline text-sm">
            Alışverişe Başla →
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => {
            const status = STATUS_MAP[order.status] ?? { label: order.status, variant: "secondary" };
            return (
              <Link
                key={order.id}
                href={`/hesabim/siparislerim/${order.orderNumber}`}
                className="block bg-white border border-border rounded-xl p-5 hover:border-HİERA-200 hover:shadow-sm transition-all"
              >
                <div className="flex items-start justify-between flex-wrap gap-3 mb-3">
                  <div>
                    <p className="font-semibold text-sm">#{order.orderNumber}</p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString("tr-TR", {
                        day: "numeric", month: "long", year: "numeric"
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3">
                    <Badge variant={status.variant as "default"}>{status.label}</Badge>
                    <span className="font-semibold text-HİERA-700">{formatCurrency(Number(order.total))}</span>
                    <ChevronRight className="h-4 w-4 text-muted-foreground" />
                  </div>
                </div>
                <div className="flex gap-2 text-xs text-muted-foreground">
                  {order.items.slice(0, 3).map((item, i) => (
                    <span key={i} className="bg-gray-50 px-2 py-1 rounded">
                      {item.productName} ×{item.quantity}
                    </span>
                  ))}
                  {order.items.length > 3 && (
                    <span className="bg-gray-50 px-2 py-1 rounded">+{order.items.length - 3} daha</span>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
