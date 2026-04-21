import { auth } from "@/lib/auth";
import { notFound, redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Package, Truck, CheckCircle2, Clock, MapPin } from "lucide-react";
import Link from "next/link";
import Image from "next/image";
import type { Metadata } from "next";

interface Props { params: { orderNumber: string } }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { title: `Sipariş #${params.orderNumber} — HİERA` };
}

const STATUS_LABELS: Record<string, string> = {
  PENDING: "Bekliyor", PAYMENT_PENDING: "Ödeme Bekleniyor",
  PAYMENT_RECEIVED: "Ödeme Alındı", PROCESSING: "Hazırlanıyor",
  SHIPPED: "Kargoda", DELIVERED: "Teslim Edildi",
  CANCELLED: "İptal Edildi", REFUNDED: "İade Edildi",
};

const PAYMENT_LABELS: Record<string, string> = {
  CREDIT_CARD: "Kredi Kartı", BANK_TRANSFER: "Havale/EFT",
  CASH_ON_DELIVERY: "Kapıda Ödeme",
};

export default async function OrderDetailPage({ params }: Props) {
  const session = await auth();
  if (!session?.user?.id) redirect("/giris");

  const order = await prisma.order.findFirst({
    where: { orderNumber: params.orderNumber, userId: session.user.id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
      shipments: true,
      payments: true,
    },
  });

  if (!order) notFound();

  const addressJson = order.shippingAddressJson as Record<string, unknown> | null;

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-4xl">
      <Link href="/hesabim/siparislerim"
        className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground mb-6 transition-colors"
      >
        <ArrowLeft className="h-4 w-4" /> Siparişlerime Dön
      </Link>

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-2xl font-light">Sipariş #{order.orderNumber}</h1>
          <p className="text-sm text-muted-foreground mt-1">
            {new Date(order.createdAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" })}
          </p>
        </div>
        <Badge variant="HİERA" className="self-start sm:self-auto text-sm px-4 py-1.5">
          {STATUS_LABELS[order.status] ?? order.status}
        </Badge>
      </div>

      {/* Shipment tracking */}
      {order.shipments.length > 0 && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-5 mb-6">
          <div className="flex items-start gap-4">
            <Truck className="h-6 w-6 text-blue-600 shrink-0 mt-0.5" />
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-blue-800 mb-1">Kargo Takip</p>
              {order.shipments.map((shipment) => (
                <div key={shipment.id} className="space-y-1">
                  {shipment.carrier && (
                    <p className="text-sm text-blue-700 font-medium">{shipment.carrier}</p>
                  )}
                  {(shipment.trackingNumber || order.trackingNumber) && (
                    <div className="flex flex-wrap items-center gap-3">
                      <span className="text-sm text-muted-foreground">
                        Takip No:{" "}
                        <code className="bg-white border border-blue-100 rounded px-2 py-0.5 font-mono text-xs">
                          {shipment.trackingNumber || order.trackingNumber}
                        </code>
                      </span>
                      {shipment.trackingUrl && (
                        <a
                          href={shipment.trackingUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 transition-colors"
                        >
                          Kargoyu Takip Et →
                        </a>
                      )}
                    </div>
                  )}
                  {shipment.shippedAt && (
                    <p className="text-xs text-muted-foreground">
                      Gönderildi: {new Date(shipment.shippedAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  )}
                  {shipment.deliveredAt && (
                    <p className="text-xs text-green-600 font-medium flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Teslim Edildi: {new Date(shipment.deliveredAt).toLocaleDateString("tr-TR", { day: "numeric", month: "long" })}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items */}
        <div className="lg:col-span-2 space-y-4">
          <h2 className="font-semibold text-base">Ürünler</h2>
          <div className="bg-white border border-border rounded-xl overflow-hidden">
            {order.items.map((item, i) => (
              <div key={item.id} className={`flex gap-4 p-4 ${i > 0 ? "border-t border-border" : ""}`}>
                <div className="h-16 w-14 shrink-0 rounded-md bg-cream-50 overflow-hidden flex items-center justify-center">
                  {item.imageUrl ? (
                    <Image src={item.imageUrl} alt={item.productName} width={56} height={64} className="object-cover h-full w-full" />
                  ) : (
                    <Package className="h-6 w-6 text-muted-foreground/40" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium line-clamp-1">{item.productName}</p>
                  {item.variantName && <p className="text-xs text-muted-foreground">{item.variantName}</p>}
                  {item.sku && <p className="text-xs text-muted-foreground">SKU: {item.sku}</p>}
                  <p className="text-sm text-muted-foreground mt-1">×{item.quantity}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-sm font-semibold">{formatCurrency(Number(item.totalPrice))}</p>
                  <p className="text-xs text-muted-foreground">{formatCurrency(Number(item.unitPrice))} / adet</p>
                </div>
              </div>
            ))}
          </div>

          {/* Status history */}
          {order.statusHistory.length > 0 && (
            <div>
              <h2 className="font-semibold text-base mb-3">Sipariş Takibi</h2>
              <div className="space-y-2">
                {order.statusHistory.map((history) => (
                  <div key={history.id} className="flex items-start gap-3 text-sm">
                    <CheckCircle2 className="h-4 w-4 text-HİERA-500 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">{STATUS_LABELS[history.status] ?? history.status}</p>
                      {history.note && <p className="text-muted-foreground text-xs">{history.note}</p>}
                      <p className="text-muted-foreground text-xs">
                        {new Date(history.createdAt).toLocaleString("tr-TR")}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Summary sidebar */}
        <div className="space-y-4">
          {/* Totals */}
          <div className="bg-white border border-border rounded-xl p-5">
            <h2 className="font-semibold text-sm mb-4">Sipariş Özeti</h2>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Ara Toplam</span>
                <span>{formatCurrency(Number(order.subtotal))}</span>
              </div>
              {Number(order.discountAmount) > 0 && (
                <div className="flex justify-between text-HİERA-600">
                  <span>İndirim</span>
                  <span>-{formatCurrency(Number(order.discountAmount))}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Kargo</span>
                <span>{Number(order.shippingAmount) === 0 ? "Ücretsiz" : formatCurrency(Number(order.shippingAmount))}</span>
              </div>
              {Number(order.codAmount) > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Kapıda Ödeme</span>
                  <span>{formatCurrency(Number(order.codAmount))}</span>
                </div>
              )}
              <div className="border-t border-border pt-2 flex justify-between font-semibold">
                <span>Toplam</span>
                <span className="text-HİERA-700">{formatCurrency(Number(order.total))}</span>
              </div>
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Ödeme: {PAYMENT_LABELS[order.paymentMethod] ?? order.paymentMethod}
            </p>
          </div>

          {/* Delivery address */}
          {addressJson && (
            <div className="bg-white border border-border rounded-xl p-5">
              <h2 className="font-semibold text-sm mb-3 flex items-center gap-2">
                <MapPin className="h-4 w-4 text-HİERA-500" /> Teslimat Adresi
              </h2>
              <div className="text-sm text-muted-foreground space-y-0.5">
                <p className="font-medium text-foreground">
                  {String(addressJson.firstName ?? "")} {String(addressJson.lastName ?? "")}
                </p>
                <p>{String(addressJson.street ?? "")} No:{String(addressJson.buildingNo ?? "")}</p>
                <p>{String((addressJson.district as Record<string,string>)?.name ?? "")} / {String((addressJson.province as Record<string,string>)?.name ?? "")}</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
