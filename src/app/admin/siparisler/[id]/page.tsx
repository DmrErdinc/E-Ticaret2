import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Package, MapPin, User, CreditCard, Truck, CheckCircle2, ExternalLink } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import { OrderStatusUpdater } from "../_components/order-status-updater";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { Metadata } from "next";

interface Props { params: { id: string } }
export const metadata: Metadata = { title: "Sipariş Detay — HİERA Admin" };

const STATUS_MAP: Record<string, { label: string; variant: string }> = {
  PENDING: { label: "Bekliyor", variant: "secondary" },
  PAYMENT_PENDING: { label: "Ödeme Bekleniyor", variant: "warning" },
  PAYMENT_RECEIVED: { label: "Ödeme Alındı", variant: "info" },
  PREPARING: { label: "Hazırlanıyor", variant: "info" },
  SHIPPED: { label: "Kargoda", variant: "default" },
  DELIVERED: { label: "Teslim Edildi", variant: "success" },
  CANCELLED: { label: "İptal Edildi", variant: "destructive" },
  RETURN_REQUESTED: { label: "İade Talebi", variant: "warning" },
  RETURNED: { label: "İade Edildi", variant: "secondary" },
};

export default async function AdminOrderDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(session.user.role))
    redirect("/admin");

  const order = await prisma.order.findUnique({
    where: { id: params.id },
    include: {
      user: { select: { name: true, email: true, phone: true } },
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
      payments: { orderBy: { createdAt: "desc" } },
      shipments: { orderBy: { createdAt: "desc" } },
    },
  });

  if (!order) notFound();

  const status = STATUS_MAP[order.status] ?? { label: order.status, variant: "secondary" };
  const addressJson = order.shippingAddressJson as Record<string, unknown> | null;
  const PAYMENT_LABELS: Record<string, string> = {
    CREDIT_CARD: "Kredi Kartı", BANK_TRANSFER: "Havale/EFT", CASH_ON_DELIVERY: "Kapıda Ödeme",
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Link href="/admin/siparisler"
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-border hover:bg-gray-50"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-gray-900">Sipariş #{order.orderNumber}</h1>
            <p className="text-xs text-gray-500">
              {new Date(order.createdAt).toLocaleString("tr-TR")}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant={status.variant as "default"} className="text-sm px-3 py-1">{status.label}</Badge>
          <OrderStatusUpdater
            orderId={order.id}
            currentStatus={order.status}
            paymentMethod={order.paymentMethod}
            paymentStatus={order.paymentStatus}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader><CardTitle className="text-sm">Ürünler ({order.items.length})</CardTitle></CardHeader>
            <CardContent className="p-0">
              <div className="divide-y divide-gray-50">
                {order.items.map((item) => (
                  <div key={item.id} className="flex gap-4 p-4">
                    <div className="h-16 w-12 shrink-0 rounded-md bg-gray-50 overflow-hidden flex items-center justify-center">
                      {item.imageUrl ? (
                        <Image src={item.imageUrl} alt={item.productName} width={48} height={64} className="object-cover h-full w-full" />
                      ) : (
                        <Package className="h-5 w-5 text-gray-300" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium">{item.productName}</p>
                      {item.variantName && <p className="text-xs text-gray-400">{item.variantName}</p>}
                      {item.sku && <p className="text-xs text-gray-400">SKU: {item.sku}</p>}
                      <p className="text-sm text-gray-500 mt-1">
                        {formatCurrency(Number(item.unitPrice))} × {item.quantity}
                      </p>
                    </div>
                    <p className="font-semibold text-sm shrink-0">{formatCurrency(Number(item.totalPrice))}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Status History */}
          {order.statusHistory.length > 0 && (
            <Card>
              <CardHeader><CardTitle className="text-sm">Sipariş Geçmişi</CardTitle></CardHeader>
              <CardContent className="space-y-3">
                {order.statusHistory.map((h) => (
                  <div key={h.id} className="flex items-start gap-3 text-sm">
                    <div className="h-2 w-2 rounded-full bg-HİERA-400 mt-2 shrink-0" />
                    <div>
                      <p className="font-medium">{STATUS_MAP[h.status]?.label ?? h.status}</p>
                      {h.note && <p className="text-gray-400 text-xs">{h.note}</p>}
                      <p className="text-gray-400 text-xs">{new Date(h.createdAt).toLocaleString("tr-TR")}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}
        </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Customer */}
          <Card>
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><User className="h-4 w-4" /> Müşteri</CardTitle></CardHeader>
            <CardContent className="text-sm text-gray-600 space-y-1">
              <p className="font-medium">{order.user?.name ?? "Misafir"}</p>
              {order.user?.email && <p>{order.user.email}</p>}
              {order.user?.phone && <p>{order.user.phone}</p>}
            </CardContent>
          </Card>

          {/* Address */}
          {addressJson && (
            <Card>
              <CardHeader><CardTitle className="text-sm flex items-center gap-2"><MapPin className="h-4 w-4" /> Teslimat</CardTitle></CardHeader>
              <CardContent className="text-sm text-gray-600 space-y-0.5">
                <p className="font-medium">{String(addressJson.firstName ?? "")} {String(addressJson.lastName ?? "")}</p>
                <p>{String(addressJson.street ?? "")} No:{String(addressJson.buildingNo ?? "")}</p>
                <p>{String((addressJson.district as Record<string,string>)?.name ?? "")} / {String((addressJson.province as Record<string,string>)?.name ?? "")}</p>
              </CardContent>
            </Card>
          )}

          {/* Kargo Bilgisi */}
          {order.shipments.length > 0 && (
            <Card className="border-blue-100 bg-blue-50/30">
              <CardHeader><CardTitle className="text-sm flex items-center gap-2"><Truck className="h-4 w-4 text-blue-600" /> Kargo</CardTitle></CardHeader>
              <CardContent className="text-sm space-y-2">
                {order.shipments.map((shipment) => (
                  <div key={shipment.id} className="space-y-1">
                    {shipment.carrier && (
                      <p className="font-medium text-gray-700">{shipment.carrier}</p>
                    )}
                    {shipment.trackingNumber && (
                      <div className="flex items-center gap-2">
                        <code className="text-xs bg-white border border-blue-100 rounded px-2 py-0.5 font-mono">
                          {shipment.trackingNumber}
                        </code>
                      </div>
                    )}
                    {shipment.trackingUrl && (
                      <a
                        href={shipment.trackingUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-xs text-blue-600 hover:underline"
                      >
                        <ExternalLink className="h-3 w-3" /> Kargoyu Takip Et
                      </a>
                    )}
                    {shipment.shippedAt && (
                      <p className="text-xs text-gray-400">
                        Gönderildi: {new Date(shipment.shippedAt).toLocaleString("tr-TR")}
                      </p>
                    )}
                    {shipment.deliveredAt && (
                      <p className="text-xs text-green-600 flex items-center gap-1">
                        <CheckCircle2 className="h-3 w-3" />
                        Teslim: {new Date(shipment.deliveredAt).toLocaleString("tr-TR")}
                      </p>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Payment summary */}
          <Card>
            <CardHeader><CardTitle className="text-sm flex items-center gap-2"><CreditCard className="h-4 w-4" /> Ödeme</CardTitle></CardHeader>
            <CardContent className="text-sm space-y-2">
              <div className="flex justify-between text-gray-600">
                <span>Ara Toplam</span><span>{formatCurrency(Number(order.subtotal))}</span>
              </div>
              {Number(order.discountAmount) > 0 && (
                <div className="flex justify-between text-HİERA-600">
                  <span>İndirim</span><span>-{formatCurrency(Number(order.discountAmount))}</span>
                </div>
              )}
              <div className="flex justify-between text-gray-600">
                <span>Kargo</span>
                <span>{Number(order.shippingAmount) === 0 ? "Ücretsiz" : formatCurrency(Number(order.shippingAmount))}</span>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Toplam</span><span>{formatCurrency(Number(order.total))}</span>
              </div>
              <div className="flex items-center justify-between pt-1">
                <p className="text-xs text-gray-400">{PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}</p>
                <span className={`text-xs font-medium px-2 py-0.5 rounded-full ${
                  order.paymentStatus === "PAID"
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}>
                  {order.paymentStatus === "PAID" ? "Ödendi" : "Ödenmedi"}
                </span>
              </div>
              {/* Ödeme kayıtları */}
              {order.payments.length > 0 && (
                <div className="border-t pt-2 space-y-1">
                  {order.payments.map((p) => (
                    <div key={p.id} className="flex justify-between text-xs text-gray-500">
                      <span className="flex items-center gap-1">
                        {p.status === "PAID" ? (
                          <CheckCircle2 className="h-3 w-3 text-green-500" />
                        ) : (
                          <span className="h-3 w-3 rounded-full bg-amber-200 inline-block" />
                        )}
                        {p.status === "PAID" ? "Ödeme Alındı" : "Bekliyor"}
                      </span>
                      <span>{p.paidAt ? new Date(p.paidAt).toLocaleDateString("tr-TR") : "—"}</span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
