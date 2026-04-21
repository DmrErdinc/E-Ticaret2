import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { AlertCircle, RefreshCcw, Home, ShoppingCart } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "Ödeme Başarısız — HİERA",
  robots: "noindex",
};

async function PaymentErrorContent({
  orderNumber,
  neden,
}: {
  orderNumber: string;
  neden?: string;
}) {
  const order = orderNumber
    ? await prisma.order
        .findUnique({
          where: { orderNumber },
          select: { status: true, paymentStatus: true },
        })
        .catch(() => null)
    : null;

  const isActuallyPaid = order?.paymentStatus === "PAID";

  const errorMessages: Record<string, string> = {
    "gecersiz-imza": "Güvenlik doğrulaması başarısız oldu.",
    "odeme-reddedildi": "Ödemeniz banka tarafından reddedildi.",
    iptal: "Ödeme işleminiz iptal edildi.",
  };
  const errorMsg = neden ? errorMessages[neden] : null;

  if (isActuallyPaid) {
    return (
      <div className="container mx-auto px-4 py-24 text-center max-w-lg">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-green-50">
          <RefreshCcw className="h-10 w-10 text-green-500" />
        </div>
        <h1 className="font-display text-2xl font-light mb-4">Ödemeniz Alındı</h1>
        <p className="text-muted-foreground text-sm mb-8">
          Ödemeniz başarıyla tamamlandı.
        </p>
        <Button variant="HİERA" asChild>
          <Link href={`/hesabim/siparislerim/${orderNumber}`}>Siparişimi Görüntüle</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-24 text-center max-w-lg">
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-red-50">
        <AlertCircle className="h-10 w-10 text-red-500" />
      </div>

      <h1 className="font-display text-3xl font-light mb-3">Ödeme Tamamlanamadı</h1>

      {orderNumber && (
        <p className="text-muted-foreground text-sm mb-2">
          Sipariş No:{" "}
          <span className="font-semibold text-foreground">#{orderNumber}</span>
        </p>
      )}

      <p className="text-sm text-muted-foreground mb-2">
        {errorMsg || "Ödeme işlemi sırasında bir sorun oluştu veya işlem iptal edildi."}
      </p>
      <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
        <strong>Ücret alınmadı.</strong> Tekrar denemek veya farklı bir ödeme yöntemi
        seçmek için ödeme sayfasına dönebilirsiniz.
      </p>

      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button variant="HİERA" size="lg" asChild>
          <Link href="/odeme">
            <RefreshCcw className="h-4 w-4 mr-2" />
            Tekrar Dene
          </Link>
        </Button>
        <Button variant="outline" size="lg" asChild>
          <Link href="/sepet">
            <ShoppingCart className="h-4 w-4 mr-2" />
            Sepete Dön
          </Link>
        </Button>
      </div>

      <div className="mt-4">
        <Button variant="ghost" size="sm" asChild>
          <Link href="/" className="text-muted-foreground">
            <Home className="h-4 w-4 mr-1" />
            Ana Sayfaya Dön
          </Link>
        </Button>
      </div>

      <div className="mt-8 rounded-lg bg-amber-50 border border-amber-100 p-4 text-left">
        <p className="text-sm font-medium text-amber-800 mb-1">💡 Sorun devam ediyorsa</p>
        <p className="text-xs text-amber-700 leading-relaxed">
          Farklı bir kart deneyin veya havale/EFT ile ödeme yapın. Yardım için bize
          ulaşabilirsiniz.
        </p>
      </div>
    </div>
  );
}

export default function PaymentErrorPage({
  searchParams,
}: {
  searchParams: { siparis?: string; neden?: string };
}) {
  return (
    <Suspense
      fallback={
        <div className="container mx-auto px-4 py-24 text-center text-muted-foreground">
          Yükleniyor...
        </div>
      }
    >
      <PaymentErrorContent
        orderNumber={searchParams.siparis || ""}
        neden={searchParams.neden}
      />
    </Suspense>
  );
}
