import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle2, Package, Home, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";
import { CartClearer } from "./_components/cart-clearer";

export const metadata: Metadata = {
  title: "Sipariş Tamamlandı — HİERA",
  robots: "noindex",
};

async function OrderSuccessContent({ orderNumber }: { orderNumber: string }) {
  // DB'den gerçek ödeme durumunu kontrol et
  const order = await prisma.order.findUnique({
    where: { orderNumber },
    select: { paymentStatus: true, status: true, total: true, paymentMethod: true },
  }).catch(() => null);

  const isPaid =
    order?.paymentStatus === "PAID" ||
    order?.paymentMethod === "BANK_TRANSFER" ||
    order?.paymentMethod === "CASH_ON_DELIVERY";

  const isPending =
    order &&
    order.paymentStatus === "PENDING" &&
    order.paymentMethod === "CREDIT_CARD";

  if (!order) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-gray-100">
          <AlertCircle className="h-10 w-10 text-gray-400" />
        </div>
        <h1 className="font-display text-2xl font-light mb-4">Sipariş Bulunamadı</h1>
        <p className="text-muted-foreground text-sm mb-8">
          #{orderNumber} numaralı sipariş bulunamadı.
        </p>
        <Link href="/">
          <Button variant="outline">Ana Sayfaya Dön</Button>
        </Link>
      </div>
    );
  }

  if (isPending) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-amber-50">
          <Clock className="h-10 w-10 text-amber-500 animate-pulse" />
        </div>
        <h1 className="font-display text-2xl font-light mb-4">Ödeme İşleniyor</h1>
        <p className="text-muted-foreground text-sm mb-2">
          Sipariş No: <span className="font-semibold text-foreground">#{orderNumber}</span>
        </p>
        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          Ödemeniz doğrulanıyor. Bu işlem birkaç dakika sürebilir. Siparişiniz onaylandıktan
          sonra e-posta ile bilgilendirileceksiniz.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href={`/hesabim/siparislerim/${orderNumber}`}>
            <Button variant="outline" className="gap-2">
              <Package className="h-4 w-4" />
              Siparişi Takip Et
            </Button>
          </Link>
          <Link href="/">
            <Button variant="outline" className="gap-2">
              <Home className="h-4 w-4" />
              Ana Sayfaya Dön
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24 text-center max-w-lg">
      {/* Sepet temizleme — client component (kredi kartı ödemeleri için) */}
      <CartClearer />

      {/* Success icon */}
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
        <CheckCircle2 className="h-10 w-10 text-green-500" />
      </div>

      <h1 className="font-display text-3xl font-light mb-2">Siparişiniz Alındı!</h1>
      <p className="text-muted-foreground text-sm mb-2">
        Sipariş numaranız:{" "}
        <span className="font-semibold text-foreground">#{orderNumber}</span>
      </p>
      <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
        {isPaid
          ? "Ödemeniz onaylandı. Siparişiniz en kısa sürede hazırlanıp kargoya verilecektir."
          : order.paymentMethod === "BANK_TRANSFER"
          ? "Havale/EFT ödemesi alındıktan sonra siparişiniz işleme alınacaktır."
          : "Siparişiniz başarıyla oluşturuldu."}
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Link href={`/hesabim/siparislerim/${orderNumber}`}>
          <Button variant="HİERA" size="lg" className="gap-2">
            <Package className="h-4 w-4" />
            Siparişi Görüntüle
          </Button>
        </Link>
        <Link href="/">
          <Button variant="outline" size="lg" className="gap-2">
            <Home className="h-4 w-4" />
            Ana Sayfaya Dön
          </Button>
        </Link>
      </div>

      {/* Süreç adımları */}
      <div className="mt-12 grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
        {[
          { icon: "📦", title: "Hazırlanıyor", desc: "Siparişiniz işleme alındı" },
          { icon: "🚚", title: "Kargoya Verilecek", desc: "1-3 iş günü içinde" },
          { icon: "✅", title: "Teslimat", desc: "Kapınıza kadar ücretsiz" },
        ].map((step) => (
          <div
            key={step.title}
            className="p-4 bg-cream-50 rounded-lg border border-cream-200"
          >
            <div className="text-2xl mb-2">{step.icon}</div>
            <p className="text-sm font-medium">{step.title}</p>
            <p className="text-xs text-muted-foreground">{step.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function OrderSuccessPage({
  searchParams,
}: {
  searchParams: { siparis?: string };
}) {
  const orderNumber = searchParams.siparis || "";
  return (
    <Suspense fallback={
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="animate-pulse text-muted-foreground">Yükleniyor...</div>
      </div>
    }>
      <OrderSuccessContent orderNumber={orderNumber} />
    </Suspense>
  );
}
