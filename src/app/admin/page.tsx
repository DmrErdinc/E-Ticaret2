import type { Metadata } from "next";
import { getDashboardStats } from "@/actions/admin/admin.actions";
import { formatCurrency } from "@/lib/utils";
import {
  TrendingUp, ShoppingCart, Users, Package,
  Clock, CheckCircle, AlertTriangle, ArrowUpRight, ArrowDownRight
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { notFound } from "next/navigation";
import Link from "next/link";

export const metadata: Metadata = { title: "Dashboard — Admin" };

function StatCard({
  title, value, subtitle, icon: Icon, trend, trendValue, color
}: {
  title: string;
  value: string;
  subtitle?: string;
  icon: React.ComponentType<{ className?: string }>;
  trend?: "up" | "down" | "neutral";
  trendValue?: string;
  color: string;
}) {
  return (
    <Card>
      <CardContent className="pt-6">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-sm text-muted-foreground">{title}</p>
            <p className="mt-1 text-2xl font-bold">{value}</p>
            {subtitle && <p className="mt-0.5 text-xs text-muted-foreground">{subtitle}</p>}
          </div>
          <div className={`flex h-10 w-10 items-center justify-center rounded-lg ${color}`}>
            <Icon className="h-5 w-5 text-white" />
          </div>
        </div>
        {trendValue && (
          <div className="mt-3 flex items-center gap-1 text-xs">
            {trend === "up" ? (
              <ArrowUpRight className="h-3.5 w-3.5 text-green-500" />
            ) : trend === "down" ? (
              <ArrowDownRight className="h-3.5 w-3.5 text-red-400" />
            ) : null}
            <span className={trend === "up" ? "text-green-500" : trend === "down" ? "text-red-400" : "text-muted-foreground"}>
              {trendValue}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

const ORDER_STATUS_LABELS: Record<string, { label: string; badge: "default" | "warning" | "success" | "destructive" | "info" }> = {
  PENDING: { label: "Bekliyor", badge: "warning" },
  PAYMENT_PENDING: { label: "Ödeme Bekleniyor", badge: "warning" },
  PAYMENT_RECEIVED: { label: "Ödeme Alındı", badge: "info" },
  PREPARING: { label: "Hazırlanıyor", badge: "info" },
  SHIPPED: { label: "Kargoda", badge: "info" },
  DELIVERED: { label: "Teslim Edildi", badge: "success" },
  CANCELLED: { label: "İptal Edildi", badge: "destructive" },
  RETURN_REQUESTED: { label: "İade Talebi", badge: "warning" },
  RETURNED: { label: "İade Edildi", badge: "secondary" as never },
};

export default async function AdminDashboardPage() {
  const stats = await getDashboardStats();
  if (!stats) notFound();

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-sm text-gray-500">HİERA yönetim paneline hoş geldiniz</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Toplam Gelir"
          value={formatCurrency(stats.totalRevenue)}
          subtitle="Teslim edilen siparişler"
          icon={TrendingUp}
          color="bg-HİERA-600"
        />
        <StatCard
          title="Toplam Sipariş"
          value={stats.totalOrders.toString()}
          subtitle={`Bugün: ${stats.todayOrders}`}
          icon={ShoppingCart}
          color="bg-blue-500"
        />
        <StatCard
          title="Müşteriler"
          value={stats.totalCustomers.toString()}
          icon={Users}
          color="bg-violet-500"
        />
        <StatCard
          title="Aktif Ürünler"
          value={stats.totalProducts.toString()}
          subtitle={stats.lowStockProducts > 0 ? `${stats.lowStockProducts} düşük stok` : undefined}
          icon={Package}
          color="bg-emerald-500"
        />
      </div>

      {/* Alert cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Card className="border-yellow-200 bg-yellow-50">
          <CardContent className="flex items-center gap-3 pt-4 pb-4">
            <Clock className="h-5 w-5 text-yellow-600" />
            <div>
              <p className="text-sm font-medium text-yellow-800">{stats.pendingOrders} Bekleyen Sipariş</p>
              <Link href="/admin/siparisler?status=PENDING" className="text-xs text-yellow-600 hover:underline">
                Görüntüle →
              </Link>
            </div>
          </CardContent>
        </Card>
        <Card className="border-red-200 bg-red-50">
          <CardContent className="flex items-center gap-3 pt-4 pb-4">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <div>
              <p className="text-sm font-medium text-red-800">{stats.lowStockProducts} Düşük Stok</p>
              <Link href="/admin/urunler?lowStock=true" className="text-xs text-red-500 hover:underline">
                Stokları Düzenle →
              </Link>
            </div>
          </CardContent>
        </Card>
        <Card className="border-green-200 bg-green-50">
          <CardContent className="flex items-center gap-3 pt-4 pb-4">
            <CheckCircle className="h-5 w-5 text-green-600" />
            <div>
              <p className="text-sm font-medium text-green-800">Bugün {stats.todayOrders} Sipariş</p>
              <Link href="/admin/siparisler" className="text-xs text-green-600 hover:underline">
                Siparişlere Git →
              </Link>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent orders */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between pb-4">
          <CardTitle className="text-base font-semibold">Son Siparişler</CardTitle>
          <Link href="/admin/siparisler" className="text-xs text-HİERA-600 hover:underline">
            Tümünü gör →
          </Link>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Sipariş No</th>
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Müşteri</th>
                  <th className="pb-3 text-left text-xs font-medium text-gray-500">Durum</th>
                  <th className="pb-3 text-right text-xs font-medium text-gray-500">Tutar</th>
                </tr>
              </thead>
              <tbody>
                {stats.recentOrders.map((order) => {
                  const statusInfo = ORDER_STATUS_LABELS[order.status] ?? { label: order.status, badge: "default" };
                  return (
                    <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <td className="py-3">
                        <Link href={`/admin/siparisler/${order.id}`} className="font-medium text-HİERA-600 hover:underline">
                          #{order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 text-gray-700">
                        {order.user?.name ?? "Misafir"}
                      </td>
                      <td className="py-3">
                        <Badge variant={statusInfo.badge as never} className="text-xs">
                          {statusInfo.label}
                        </Badge>
                      </td>
                      <td className="py-3 text-right font-medium">
                        {formatCurrency(Number(order.total))}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {stats.recentOrders.length === 0 && (
              <p className="py-8 text-center text-sm text-muted-foreground">Henüz sipariş yok</p>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
