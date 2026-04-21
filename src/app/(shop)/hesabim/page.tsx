import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { User, Package, MapPin, Heart, Settings, ChevronRight } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Hesabım — HİERA",
};

const ORDER_STATUS_MAP: Record<string, { label: string; variant: "default" | "secondary" | "destructive" | "HİERA" | "gold" }> = {
  PENDING: { label: "Bekliyor", variant: "secondary" },
  PAYMENT_PENDING: { label: "Ödeme Bekleniyor", variant: "secondary" },
  PAYMENT_RECEIVED: { label: "Ödeme Alındı", variant: "default" },
  PROCESSING: { label: "Hazırlanıyor", variant: "default" },
  SHIPPED: { label: "Kargoda", variant: "HİERA" },
  DELIVERED: { label: "Teslim Edildi", variant: "HİERA" },
  CANCELLED: { label: "İptal Edildi", variant: "destructive" },
  REFUNDED: { label: "İade Edildi", variant: "destructive" },
};

export default async function AccountPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris?callbackUrl=/hesabim");

  const [recentOrders, addressCount, wishlistCount] = await Promise.all([
    prisma.order.findMany({
      where: { userId: session.user.id },
      include: { items: { take: 2 } },
      orderBy: { createdAt: "desc" },
      take: 3,
    }),
    prisma.address.count({ where: { userId: session.user.id } }),
    prisma.wishlist.count({ where: { userId: session.user.id } }),
  ]);

  const menuItems = [
    { href: "/hesabim/siparislerim", icon: Package, label: "Siparişlerim", description: `${recentOrders.length > 0 ? "Sipariş geçmişiniz" : "Henüz sipariş yok"}` },
    { href: "/hesabim/adreslerim", icon: MapPin, label: "Adreslerim", description: `${addressCount} kayıtlı adres` },
    { href: "/hesabim/favorilerim", icon: Heart, label: "Favorilerim", description: `${wishlistCount} ürün` },
    { href: "/hesabim/ayarlar", icon: Settings, label: "Hesap Ayarları", description: "Profil ve şifre güncelle" },
  ];

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-5xl">
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="flex h-16 w-16 items-center justify-center rounded-full bg-HİERA-100 text-HİERA-700">
          <User className="h-8 w-8" />
        </div>
        <div>
          <h1 className="font-display text-2xl font-light">Hoş geldiniz, {session.user.name?.split(" ")[0]}</h1>
          <p className="text-muted-foreground text-sm">{session.user.email}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-10">
        {menuItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex items-center gap-4 p-5 bg-white border border-border rounded-xl hover:border-HİERA-300 hover:shadow-sm transition-all group"
          >
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg bg-HİERA-50 group-hover:bg-HİERA-100 transition-colors">
              <item.icon className="h-5 w-5 text-HİERA-600" />
            </div>
            <div className="flex-1">
              <p className="font-medium text-sm">{item.label}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{item.description}</p>
            </div>
            <ChevronRight className="h-4 w-4 text-muted-foreground group-hover:text-HİERA-500 transition-colors" />
          </Link>
        ))}
      </div>

      {/* Recent orders */}
      {recentOrders.length > 0 && (
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display text-xl font-light">Son Siparişler</h2>
            <Link href="/hesabim/siparislerim" className="text-sm text-HİERA-600 hover:underline">
              Tümünü gör →
            </Link>
          </div>
          <div className="space-y-3">
            {recentOrders.map((order) => {
              const status = ORDER_STATUS_MAP[order.status] ?? { label: order.status, variant: "secondary" as const };
              return (
                <Link
                  key={order.id}
                  href={`/hesabim/siparislerim/${order.orderNumber}`}
                  className="flex items-center justify-between p-4 bg-white border border-border rounded-lg hover:border-HİERA-200 hover:shadow-sm transition-all"
                >
                  <div className="flex flex-col gap-1">
                    <span className="text-sm font-medium">#{order.orderNumber}</span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(order.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
                    </span>
                    <span className="text-xs text-muted-foreground">{order.items.length} ürün</span>
                  </div>
                  <div className="flex flex-col items-end gap-1.5">
                    <Badge variant={status.variant as never}>{status.label}</Badge>
                    <span className="text-sm font-semibold text-HİERA-700">{formatCurrency(Number(order.total))}</span>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
