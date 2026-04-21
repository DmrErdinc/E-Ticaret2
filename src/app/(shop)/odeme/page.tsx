"use client";

import { useState, useEffect, useTransition } from "react";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart.store";
import { Button } from "@/components/ui/button";
import { formatCurrency } from "@/lib/utils";
import { Separator } from "@/components/ui/separator";
import {
  Loader2,
  ShieldCheck,
  CreditCard,
  Landmark,
  Truck,
  Copy,
  CheckCheck,
  MessageCircle,
} from "lucide-react";
import { createOrder } from "@/actions/order.actions";
import { toast } from "sonner";
import { AddressSelector } from "./_components/address-selector";
import { PaymentMethodSelector } from "./_components/payment-method-selector";

// ─── Tipler ──────────────────────────────────────────────────────────────────
interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  iban: string;
  branch: string | null;
  description: string | null;
}

interface CheckoutConfig {
  enabledMethods: {
    shopier: boolean;
    bankTransfer: boolean;
    cod: boolean;
  };
  bankAccounts: BankAccount[];
  shippingFee: number;
  freeShippingLimit: number;
  codFee: number;
  bankTransferDescription: string;
  bankTransferDiscountPercent: number;
  bankTransferDiscountFixed: number;
  whatsapp: string;
}

type PaymentMethod = "CREDIT_CARD" | "BANK_TRANSFER" | "CASH_ON_DELIVERY";

// Varsayılan config
const DEFAULT_CONFIG: CheckoutConfig = {
  enabledMethods: { shopier: true, bankTransfer: true, cod: true },
  bankAccounts: [],
  shippingFee: 49.9,
  freeShippingLimit: 500,
  codFee: 50,
  bankTransferDescription:
    "Havale yaparken sipariş numaranızı açıklama kısmına yazmayı unutmayın. Ödemeniz onaylandıktan sonra siparişiniz kargoya verilecektir.",
  bankTransferDiscountPercent: 0,
  bankTransferDiscountFixed: 0,
  whatsapp: "",
};


export default function OdemePage() {
  const router = useRouter();
  const { items, couponCode, couponDiscount, clearCart } = useCartStore();
  const [isHydrated, setIsHydrated] = useState(false);
  const [isPending, startTransition] = useTransition();
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("CREDIT_CARD");
  const [customerNote, setCustomerNote] = useState("");
  const [ibanCopied, setIbanCopied] = useState<string | null>(null);
  const [config, setConfig] = useState<CheckoutConfig>(DEFAULT_CONFIG);
  const [configLoading, setConfigLoading] = useState(true);

  // Checkout yapılandırmasını API'den getir
  useEffect(() => {
    setIsHydrated(true);
    fetch("/api/checkout/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setConfig(data.data);
          // İlk aktif yöntemi seç
          if (data.data.enabledMethods.shopier) setPaymentMethod("CREDIT_CARD");
          else if (data.data.enabledMethods.bankTransfer) setPaymentMethod("BANK_TRANSFER");
          else if (data.data.enabledMethods.cod) setPaymentMethod("CASH_ON_DELIVERY");
        }
      })
      .catch(() => {}) // Hata durumunda varsayılanlar kullanılır
      .finally(() => setConfigLoading(false));
  }, []);

  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = couponDiscount || 0;
  const shippingFee = subtotal >= config.freeShippingLimit ? 0 : config.shippingFee;
  const codFeeAmount = paymentMethod === "CASH_ON_DELIVERY" ? config.codFee : 0;

  // Havale/EFT indirimi hesapla
  const bankTransferDiscount =
    paymentMethod === "BANK_TRANSFER"
      ? config.bankTransferDiscountPercent > 0
        ? Math.round((subtotal * config.bankTransferDiscountPercent) / 100 * 100) / 100
        : config.bankTransferDiscountFixed > 0
        ? config.bankTransferDiscountFixed
        : 0
      : 0;

  const total = Math.max(0, subtotal - discountAmount - bankTransferDiscount + shippingFee + codFeeAmount);

  const handleCopyIban = (iban: string, id: string) => {
    navigator.clipboard.writeText(iban.replace(/\s/g, ""));
    setIbanCopied(id);
    toast.success("IBAN kopyalandı!");
    setTimeout(() => setIbanCopied(null), 2500);
  };

  const handleWhatsApp = () => {
    const number = config.whatsapp.replace(/\D/g, "");
    if (!number) return;
    const message = encodeURIComponent(
      `Merhaba, havale dekontumu iletiyorum. (Sipariş tutarı: ${formatCurrency(total)})`
    );
    window.open(`https://wa.me/${number}?text=${message}`, "_blank");
  };

  const handleSubmit = () => {
    if (!selectedAddressId) {
      toast.error("Lütfen teslimat adresi seçin");
      return;
    }
    if (items.length === 0) {
      toast.error("Sepetiniz boş");
      return;
    }

    startTransition(async () => {
      const result = await createOrder({
        shippingAddressId: selectedAddressId,
        paymentMethod,
        couponCode: couponCode || undefined,
        customerNote: customerNote || undefined,
        useSameAddressForBilling: true,
        cartItems: items.map((item) => ({
          productId: item.productId,
          variantId: item.variantId ?? null,
          quantity: item.quantity,
          price: item.price,
          name: item.name,
          variantName: item.variantName ?? null,
          imageUrl: item.imageUrl ?? null,
        })),
      });

      if (result.success && result.data) {
        if (paymentMethod === "CREDIT_CARD") {
          // Kredi kartında sepet KORUNUYOR — Shopier callback sonrası success sayfasında temizlenecek
          router.push(`/odeme/shopier?orderId=${result.data.orderId}`);
        } else {
          // Havale ve kapıda ödemede anında temizle
          clearCart();
          router.push(`/odeme/basarili?siparis=${result.data.orderNumber}`);
        }
      } else {
        toast.error(result.error || "Sipariş oluşturulamadı");
      }
    });
  };

  if (!isHydrated || configLoading) {
    return (
      <div className="container mx-auto px-4 py-24 flex items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Yükleniyor...</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <p className="text-muted-foreground mb-4">Sepetiniz boş. Önce ürün ekleyin.</p>
        <Button variant="HİERA" onClick={() => router.push("/")}>
          Alışverişe Başla
        </Button>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10 max-w-6xl">
      <h1 className="font-display text-3xl font-light mb-8">Ödeme</h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Sol: Form */}
        <div className="flex-1 space-y-6">
          {/* Adres */}
          <section className="bg-white border border-border rounded-xl p-6">
            <h2 className="font-semibold text-base mb-4 flex items-center gap-2">
              <Truck className="h-4 w-4 text-HİERA-500" /> Teslimat Adresi
            </h2>
            <AddressSelector selectedId={selectedAddressId} onSelect={setSelectedAddressId} />
          </section>

          {/* Ödeme yöntemi */}
          <section className="bg-white border border-border rounded-xl p-6">
            <h2 className="font-semibold text-base mb-4 flex items-center gap-2">
              <CreditCard className="h-4 w-4 text-HİERA-500" /> Ödeme Yöntemi
            </h2>
            <PaymentMethodSelector
              selected={paymentMethod}
              onSelect={setPaymentMethod}
              enabledMethods={config.enabledMethods}
              codFee={config.codFee}
            />

            {/* Havale / EFT Banka Bilgileri — Dinamik */}
            {paymentMethod === "BANK_TRANSFER" && (
              <div className="mt-4 space-y-4">
                {config.bankAccounts.length === 0 ? (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-5">
                    <p className="text-sm text-amber-800">
                      Havale bilgileri için lütfen bizimle iletişime geçin.
                    </p>
                  </div>
                ) : (
                  config.bankAccounts.map((acc) => (
                    <div
                      key={acc.id}
                      className="rounded-xl border border-amber-200 bg-amber-50 p-5 space-y-3"
                    >
                      <div className="flex items-center gap-2 text-amber-800 font-semibold text-sm">
                        <Landmark className="h-4 w-4" />
                        {acc.bankName}
                      </div>

                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Hesap Sahibi</span>
                          <span className="font-medium">{acc.accountName}</span>
                        </div>
                        {acc.branch && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Şube</span>
                            <span className="font-medium">{acc.branch}</span>
                          </div>
                        )}
                        <div className="flex items-center justify-between gap-3">
                          <span className="text-muted-foreground shrink-0">IBAN</span>
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold tracking-wide text-amber-900 text-xs md:text-sm">
                              {acc.iban}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopyIban(acc.iban, acc.id)}
                              className="flex items-center gap-1 text-xs text-amber-700 hover:text-amber-900 transition-colors"
                              title="IBAN kopyala"
                            >
                              {ibanCopied === acc.id ? (
                                <CheckCheck className="h-4 w-4 text-green-600" />
                              ) : (
                                <Copy className="h-4 w-4" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {acc.description && (
                        <p className="text-xs text-amber-700">{acc.description}</p>
                      )}
                    </div>
                  ))
                )}

                {/* Açıklama ve WhatsApp */}
                <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-3">
                  <p className="text-xs text-amber-700">
                    ⚠️ {config.bankTransferDescription}
                  </p>
                  {config.whatsapp && (
                    <Button
                      type="button"
                      onClick={handleWhatsApp}
                      className="w-full gap-2 bg-green-500 hover:bg-green-600 text-white border-0"
                    >
                      <MessageCircle className="h-4 w-4" />
                      WhatsApp ile Dekont Gönder
                    </Button>
                  )}
                </div>
              </div>
            )}
          </section>

          {/* Not */}
          <section className="bg-white border border-border rounded-xl p-6">
            <h2 className="font-semibold text-base mb-3">Sipariş Notu (opsiyonel)</h2>
            <textarea
              value={customerNote}
              onChange={(e) => setCustomerNote(e.target.value)}
              placeholder="Kargoya veya ürüne dair özel notunuz..."
              rows={3}
              maxLength={500}
              className="w-full resize-none rounded-lg border border-border px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-HİERA-400"
              id="customer-note"
            />
          </section>
        </div>

        {/* Sağ: Özet */}
        <div className="lg:w-80 shrink-0">
          <div className="bg-white border border-border rounded-xl p-6 sticky top-24 space-y-4">
            <h2 className="font-semibold text-base">Sipariş Özeti</h2>

            <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
              {items.map((item) => (
                <div key={item.id} className="flex justify-between text-sm">
                  <span className="text-muted-foreground line-clamp-1 flex-1 mr-2">
                    {item.name}
                    {item.variantName ? ` — ${item.variantName}` : ""} ×{item.quantity}
                  </span>
                  <span className="shrink-0 font-medium">
                    {formatCurrency(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <Separator />

            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Ara Toplam</span>
                <span>{formatCurrency(subtotal)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-HİERA-600">
                  <span>Kupon İndirimi</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              {bankTransferDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Havale İndirimi 🎉</span>
                  <span>-{formatCurrency(bankTransferDiscount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Kargo</span>
                <span>
                  {shippingFee === 0 ? (
                    <span className="text-green-600">Ücretsiz</span>
                  ) : (
                    formatCurrency(shippingFee)
                  )}
                </span>
              </div>
              {codFeeAmount > 0 && (
                <div className="flex justify-between text-muted-foreground">
                  <span>Kapıda Ödeme Ücreti</span>
                  <span>{formatCurrency(codFeeAmount)}</span>
                </div>
              )}
            </div>


            <Separator />

            <div className="flex justify-between font-semibold text-base">
              <span>Toplam</span>
              <span className="text-HİERA-700">{formatCurrency(total)}</span>
            </div>

            <Button
              variant="HİERA"
              size="lg"
              className="w-full gap-2"
              onClick={handleSubmit}
              disabled={isPending || !selectedAddressId}
              id="place-order-btn"
            >
              {isPending ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> İşleniyor...
                </>
              ) : (
                <>
                  <ShieldCheck className="h-4 w-4" /> Siparişi Tamamla
                </>
              )}
            </Button>

            <p className="text-center text-xs text-muted-foreground">
              256-bit SSL ile güvenli ödeme
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
