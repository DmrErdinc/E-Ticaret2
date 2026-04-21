import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  TrendingUp, ShoppingCart, Users, Package,
  BarChart3, ArrowUpRight, ArrowDownRight, Minus,
  CreditCard, Truck,
} from "lucide-react";
import { ExportButton } from "@/components/admin/export-button";

export const metadata: Metadata = { title: "Raporlar — HİERA Admin" };

// ödeme alındı sayılan statüler
const PAID_STATUSES = ["PAID"] as const;
// gelir sayılacak sipariş statüleri
const REVENUE_ORDER_STATUSES = [
  "PAYMENT_RECEIVED",
  "PREPARING",
  "SHIPPED",
  "DELIVERED",
] as const;

export default async function ReportsPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const startOfLastMonth = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const endOfLastMonth = new Date(now.getFullYear(), now.getMonth(), 0, 23, 59, 59, 999);
  const startOf30DaysAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

  // Tüm sorgular paralel
  const [
    // Bu ay geliri — ödeme alınan siparişler (PAID paymentStatus VEYA gelir statüsündeki siparişler)
    thisMonthRevenuePaid,
    thisMonthRevenueByStatus,
    // Geçen ay
    lastMonthRevenuePaid,
    lastMonthRevenueByStatus,
    // Sipariş sayıları
    thisMonthOrders,
    lastMonthOrders,
    totalOrders,
    // Müşteriler
    totalCustomers,
    newCustomersThisMonth,
    // Günlük gelir (son 30 gün) — her iki yolla
    dailyRevenuePaid,
    dailyRevenueByStatus,
    // Ürünler
    topProducts,
    // Tüm zamanlar toplam gelir
    allTimeRevenuePaid,
    allTimeRevenueByStatus,
  ] = await Promise.all([
    // Bu ay PAID
    prisma.order.aggregate({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: startOfMonth },
      },
      _sum: { total: true },
    }),
    // Bu ay statüsüne göre (PAYMENT_RECEIVED, PREPARING, SHIPPED, DELIVERED)
    prisma.order.aggregate({
      where: {
        status: { in: REVENUE_ORDER_STATUSES as unknown as never[] },
        createdAt: { gte: startOfMonth },
      },
      _sum: { total: true },
    }),
    // Geçen ay PAID
    prisma.order.aggregate({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
      _sum: { total: true },
    }),
    // Geçen ay statüsüne göre
    prisma.order.aggregate({
      where: {
        status: { in: REVENUE_ORDER_STATUSES as unknown as never[] },
        createdAt: { gte: startOfLastMonth, lte: endOfLastMonth },
      },
      _sum: { total: true },
    }),
    // Sipariş sayıları
    prisma.order.count({ where: { createdAt: { gte: startOfMonth } } }),
    prisma.order.count({ where: { createdAt: { gte: startOfLastMonth, lte: endOfLastMonth } } }),
    prisma.order.count(),
    // Müşteriler
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.user.count({ where: { role: "CUSTOMER", createdAt: { gte: startOfMonth } } }),
    // Günlük gelir PAID
    prisma.order.findMany({
      where: {
        paymentStatus: "PAID",
        createdAt: { gte: startOf30DaysAgo },
      },
      select: { total: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    // Günlük gelir statüsüne göre
    prisma.order.findMany({
      where: {
        status: { in: REVENUE_ORDER_STATUSES as unknown as never[] },
        createdAt: { gte: startOf30DaysAgo },
      },
      select: { total: true, createdAt: true },
      orderBy: { createdAt: "asc" },
    }),
    // Top 10 ürün
    prisma.orderItem.groupBy({
      by: ["productId", "productName"],
      _sum: { quantity: true, totalPrice: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 10,
    }),
    // Tüm zamanlar PAID
    prisma.order.aggregate({
      where: { paymentStatus: "PAID" },
      _sum: { total: true },
    }),
    // Tüm zamanlar statüsüne göre
    prisma.order.aggregate({
      where: { status: { in: REVENUE_ORDER_STATUSES as unknown as never[] } },
      _sum: { total: true },
    }),
  ]);

  // Sipariş durum dağılımı (ayrı sorgu — groupBy $transaction'la çakışabilir)
  const ordersByStatus = await prisma.order.groupBy({
    by: ["status"],
    _count: { _all: true },
    orderBy: { _count: { status: "desc" } },
  });

  // Ödeme yöntemi dağılımı
  const ordersByPayment = await prisma.order.groupBy({
    by: ["paymentMethod"],
    _count: { _all: true },
    _sum: { total: true },
  });

  // En iyi gelir değerini kullan: PAID veya statüsüne göre (hangisi büyükse)
  const thisMonthRev = Math.max(
    Number(thisMonthRevenuePaid._sum.total ?? 0),
    Number(thisMonthRevenueByStatus._sum.total ?? 0)
  );
  const lastMonthRev = Math.max(
    Number(lastMonthRevenuePaid._sum.total ?? 0),
    Number(lastMonthRevenueByStatus._sum.total ?? 0)
  );
  const allTimeRev = Math.max(
    Number(allTimeRevenuePaid._sum.total ?? 0),
    Number(allTimeRevenueByStatus._sum.total ?? 0)
  );

  // Büyüme oranı
  const revenueGrowth =
    lastMonthRev > 0
      ? (((thisMonthRev - lastMonthRev) / lastMonthRev) * 100).toFixed(1)
      : thisMonthRev > 0
      ? "∞"
      : null;

  const orderGrowth =
    lastMonthOrders > 0
      ? (((thisMonthOrders - lastMonthOrders) / lastMonthOrders) * 100).toFixed(1)
      : null;

  const STATUS_LABELS: Record<string, string> = {
    PENDING: "Bekliyor",
    PAYMENT_PENDING: "Ödeme Bekleniyor",
    PAYMENT_RECEIVED: "Ödeme Alındı",
    PREPARING: "Hazırlanıyor",
    SHIPPED: "Kargoda",
    DELIVERED: "Teslim Edildi",
    CANCELLED: "İptal",
    RETURN_REQUESTED: "İade Talebi",
    RETURNED: "İade",
  };

  const STATUS_COLORS: Record<string, string> = {
    PENDING: "bg-gray-400",
    PAYMENT_PENDING: "bg-amber-400",
    PAYMENT_RECEIVED: "bg-blue-500",
    PREPARING: "bg-indigo-500",
    SHIPPED: "bg-purple-500",
    DELIVERED: "bg-green-500",
    CANCELLED: "bg-red-400",
    RETURN_REQUESTED: "bg-orange-400",
    RETURNED: "bg-rose-400",
  };

  const PAYMENT_LABELS: Record<string, string> = {
    CREDIT_CARD: "Kredi Kartı",
    BANK_TRANSFER: "Havale/EFT",
    CASH_ON_DELIVERY: "Kapıda Ödeme",
    SHOPIER: "Shopier",
  };

  // Günlük gelir — her iki kaynaktan birleştir
  const dailyMap: Record<string, number> = {};
  for (const o of [...dailyRevenuePaid, ...dailyRevenueByStatus]) {
    const day = o.createdAt.toISOString().slice(0, 10);
    // Aynı sipariş iki listede de olabilir, MAX al
    const val = Number(o.total);
    if (!dailyMap[day] || dailyMap[day] < val) {
      dailyMap[day] = (dailyMap[day] ?? 0) + val;
    }
  }
  // Tekrar sayılmayı önle: sadece en büyük veri setini kullan
  const dailyMapFinal: Record<string, number> = {};
  const paidDays = new Set<string>();
  for (const o of dailyRevenuePaid) {
    const day = o.createdAt.toISOString().slice(0, 10);
    dailyMapFinal[day] = (dailyMapFinal[day] ?? 0) + Number(o.total);
    paidDays.add(day);
  }
  for (const o of dailyRevenueByStatus) {
    const day = o.createdAt.toISOString().slice(0, 10);
    if (!paidDays.has(day)) {
      dailyMapFinal[day] = (dailyMapFinal[day] ?? 0) + Number(o.total);
    } else {
      // PAID ile statüs aynı gün çakışıyorsa önceki de ekle (hem PAID hem statüs)
      // aslında aynı sipariş; duplicate sayılmaması için max al
      const prev = dailyMapFinal[day] ?? 0;
      const inc = Number(o.total);
      if (inc > prev) dailyMapFinal[day] = inc;
    }
  }

  const dailyData = Object.entries(dailyMapFinal)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-14);

  const maxDaily = Math.max(...dailyData.map(([, v]) => v), 1);
  const totalOrdersInStatus = ordersByStatus.reduce((a, b) => a + b._count._all, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Raporlar</h1>
          <p className="text-sm text-gray-500">
            {now.toLocaleString("tr-TR", { month: "long", year: "numeric" })} dönemi &bull; Veriler gerçek zamanlı
          </p>
        </div>
        <div className="flex items-center gap-2">
          <ExportButton
            href="/api/admin/export/reports?type=overview"
            label="Özet Rapor"
            filename={`rapor_${now.toISOString().slice(0, 7)}.csv`}
          />
          <ExportButton
            href="/api/admin/export/reports?type=products"
            label="En Çok Satanlar"
            filename={`en_cok_satanlar_${now.toISOString().slice(0, 10)}.csv`}
          />
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Bu Ay Gelir */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bu Ay Gelir</p>
                <p className="mt-1 text-2xl font-bold">
                  {thisMonthRev > 0 ? formatCurrency(thisMonthRev) : "—"}
                </p>
                {revenueGrowth !== null && revenueGrowth !== "∞" ? (
                  <p className={`text-xs mt-1 flex items-center gap-1 ${Number(revenueGrowth) >= 0 ? "text-green-600" : "text-red-500"}`}>
                    {Number(revenueGrowth) > 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : Number(revenueGrowth) < 0 ? (
                      <ArrowDownRight className="h-3 w-3" />
                    ) : (
                      <Minus className="h-3 w-3" />
                    )}
                    {Math.abs(Number(revenueGrowth))}% geçen aya göre
                  </p>
                ) : revenueGrowth === "∞" ? (
                  <p className="text-xs mt-1 text-green-600">İlk satışlar!</p>
                ) : (
                  <p className="text-xs mt-1 text-gray-400">Geçen ay veri yok</p>
                )}
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-HİERA-600">
                <TrendingUp className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Bu Ay Sipariş */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Bu Ay Sipariş</p>
                <p className="mt-1 text-2xl font-bold">{thisMonthOrders}</p>
                {orderGrowth !== null ? (
                  <p className={`text-xs mt-1 flex items-center gap-1 ${Number(orderGrowth) >= 0 ? "text-green-600" : "text-red-500"}`}>
                    {Number(orderGrowth) > 0 ? (
                      <ArrowUpRight className="h-3 w-3" />
                    ) : (
                      <ArrowDownRight className="h-3 w-3" />
                    )}
                    {Math.abs(Number(orderGrowth))}% geçen aya göre
                  </p>
                ) : (
                  <p className="text-xs mt-1 text-gray-400">Geçen ay veri yok</p>
                )}
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500">
                <ShoppingCart className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Toplam Müşteri */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Toplam Müşteri</p>
                <p className="mt-1 text-2xl font-bold">{totalCustomers}</p>
                <p className="text-xs text-muted-foreground mt-1">
                  +{newCustomersThisMonth} bu ay
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-violet-500">
                <Users className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tüm Zamanlar Gelir */}
        <Card>
          <CardContent className="pt-6">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-muted-foreground">Toplam Gelir</p>
                <p className="mt-1 text-2xl font-bold">
                  {allTimeRev > 0 ? formatCurrency(allTimeRev) : "—"}
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {totalOrders} toplam sipariş
                </p>
              </div>
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-emerald-500">
                <BarChart3 className="h-5 w-5 text-white" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Son 14 Gün Gelir Grafiği */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Son 14 Gün Gelir</CardTitle>
          </CardHeader>
          <CardContent>
            {dailyData.length === 0 ? (
              <div className="py-8 text-center">
                <TrendingUp className="h-8 w-8 mx-auto mb-2 text-gray-200" />
                <p className="text-sm text-muted-foreground">Henüz ödeme yapılmış sipariş yok</p>
                <p className="text-xs text-gray-400 mt-1">Siparişlerde ödeme onaylandıkça burada görünür</p>
              </div>
            ) : (
              <div className="space-y-2">
                <div className="flex items-end gap-1 h-36">
                  {dailyData.map(([day, val]) => (
                    <div key={day} className="flex-1 flex flex-col items-center gap-1">
                      <div
                        className="w-full bg-HİERA-500 rounded-t-sm hover:bg-HİERA-600 transition-colors cursor-default"
                        style={{ height: `${Math.max((val / maxDaily) * 100, 4)}%` }}
                        title={`${day}: ${formatCurrency(val)}`}
                      />
                      <span className="text-[9px] text-gray-400 rotate-45 origin-left whitespace-nowrap">
                        {day.slice(5)}
                      </span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-gray-400 text-right">
                  Toplam: {formatCurrency(dailyData.reduce((s, [, v]) => s + v, 0))}
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Sipariş Durum Dağılımı */}
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Sipariş Durumları</CardTitle>
          </CardHeader>
          <CardContent>
            {ordersByStatus.length === 0 ? (
              <p className="text-sm text-muted-foreground py-8 text-center">Veri yok</p>
            ) : (
              <div className="space-y-3">
                {ordersByStatus.map((s) => (
                  <div key={s.status} className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2 min-w-0">
                      <span className={`h-2.5 w-2.5 rounded-full shrink-0 ${STATUS_COLORS[s.status] ?? "bg-gray-300"}`} />
                      <span className="text-sm text-gray-600 truncate">
                        {STATUS_LABELS[s.status] ?? s.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <div className="w-28 h-2 bg-gray-100 rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${STATUS_COLORS[s.status] ?? "bg-gray-400"}`}
                          style={{
                            width: `${((s._count._all / (totalOrdersInStatus || 1)) * 100)}%`,
                          }}
                        />
                      </div>
                      <span className="text-sm font-medium w-8 text-right">{s._count._all}</span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Ödeme Yöntemi Dağılımı */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {ordersByPayment.map((p) => {
          const paidLabel = PAYMENT_LABELS[p.paymentMethod] ?? p.paymentMethod;
          return (
            <Card key={p.paymentMethod}>
              <CardContent className="pt-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100 shrink-0">
                    <CreditCard className="h-4 w-4 text-gray-500" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium">{paidLabel}</p>
                    <p className="text-xs text-gray-400">{p._count._all} sipariş</p>
                  </div>
                  <p className="ml-auto text-sm font-semibold shrink-0">
                    {formatCurrency(Number(p._sum?.total ?? 0))}
                  </p>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* En Çok Satan Ürünler */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Package className="h-4 w-4" />
            En Çok Satan Ürünler (Top 10)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">#</th>
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Ürün</th>
                  <th className="pb-3 text-right text-xs font-medium text-gray-500">Adet</th>
                  <th className="pb-3 text-right text-xs font-medium text-gray-500">Ciro</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-8 text-center text-muted-foreground text-sm">
                      Henüz satış verisi yok
                    </td>
                  </tr>
                ) : (
                  topProducts.map((p, i) => (
                    <tr key={p.productId} className="border-b border-gray-50">
                      <td className="py-3 text-gray-400 text-xs">{i + 1}</td>
                      <td className="py-3 font-medium">{p.productName}</td>
                      <td className="py-3 text-right">{p._sum?.quantity ?? 0}</td>
                      <td className="py-3 text-right font-medium">
                        {formatCurrency(Number(p._sum?.totalPrice ?? 0))}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Geçen Ay Karşılaştırma */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Card className="border-dashed">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                <Truck className="h-4 w-4 text-gray-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Geçen Ay Gelir</p>
                <p className="text-lg font-bold">{lastMonthRev > 0 ? formatCurrency(lastMonthRev) : "—"}</p>
              </div>
            </div>
          </CardContent>
        </Card>
        <Card className="border-dashed">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-gray-100">
                <ShoppingCart className="h-4 w-4 text-gray-500" />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Geçen Ay Sipariş</p>
                <p className="text-lg font-bold">{lastMonthOrders}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
