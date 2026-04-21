"use client";

import { useState, useEffect, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCartStore } from "@/stores/cart.store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Separator } from "@/components/ui/separator";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import { validateCoupon } from "@/actions/order.actions";
import { Minus, Plus, Trash2, ShoppingBag, ArrowRight, Tag, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { useSession } from "next-auth/react";

interface ShopConfig {
  shippingFee: number;
  freeShippingLimit: number;
}

export default function CartPage() {
  const { data: session } = useSession();
  const {
    items,
    removeItem,
    updateQuantity,
    clearCart,
    couponCode,
    couponDiscount,
    setCoupon,
    clearCoupon,
    itemCount,
  } = useCartStore();

  const [couponInput, setCouponInput] = useState("");
  const [isPending, startTransition] = useTransition();

  // ─── Hydration guard ─────────────────────────────────────────────────
  // Zustand store SSR'de boş gelir; client hydration'dan sonra render et
  const [isHydrated, setIsHydrated] = useState(false);
  useEffect(() => {
    setIsHydrated(true);
  }, []);

  // ─── Admin'den kargo ayarlarını çek ──────────────────────────────────
  const [config, setConfig] = useState<ShopConfig>({
    shippingFee: 49.9,
    freeShippingLimit: 500,
  });

  useEffect(() => {
    fetch("/api/checkout/config")
      .then((r) => r.json())
      .then((data) => {
        if (data.success) {
          setConfig({
            shippingFee: data.data.shippingFee,
            freeShippingLimit: data.data.freeShippingLimit,
          });
        }
      })
      .catch(() => {}); // varsayılanlar kalır
  }, []);

  const subTotalAmount = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const discountAmount = couponDiscount || 0;
  const shipping = subTotalAmount >= config.freeShippingLimit ? 0 : config.shippingFee;
  const totalAmount = Math.max(0, subTotalAmount - discountAmount + shipping);

  const handleCoupon = () => {
    if (!couponInput.trim()) return;
    startTransition(async () => {
      const result = await validateCoupon(couponInput.trim().toUpperCase(), subTotalAmount);
      if (result.success && result.data) {
        setCoupon(couponInput.trim().toUpperCase(), result.data.discountAmount);
        toast.success(result.message || "Kupon uygulandı!");
      } else {
        toast.error(result.error || "Geçersiz kupon");
      }
    });
  };

  // ─── Hydration tamamlanana kadar yükleme göster ───────────────────────
  if (!isHydrated) {
    return (
      <div className="container mx-auto px-4 py-24 flex items-center justify-center gap-3 text-muted-foreground">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span>Sepet yükleniyor...</span>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-HİERA-50">
          <ShoppingBag className="h-9 w-9 text-HİERA-400" />
        </div>
        <h1 className="font-display text-3xl font-light mb-3">Sepetiniz Boş</h1>
        <p className="text-muted-foreground mb-8">Henüz sepetinize ürün eklemediniz.</p>
        <Link href="/">
          <Button variant="HİERA" size="lg">
            Alışverişe Başla
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 lg:px-8 py-10">
      <h1 className="font-display text-3xl font-light mb-8">
        Sepetim{" "}
        <span className="text-muted-foreground text-lg font-sans">({itemCount()} ürün)</span>
      </h1>

      <div className="flex flex-col lg:flex-row gap-8">
        {/* Cart Items */}
        <div className="flex-1 space-y-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variantId || ""}`}
              className="flex gap-4 p-4 bg-white rounded-lg border border-border"
            >
              {/* Image */}
              <Link href={`/urun/${item.slug}`} className="shrink-0">
                <div className="relative h-24 w-20 overflow-hidden rounded-md bg-cream-50">
                  {item.imageUrl ? (
                    <Image
                      src={getImageUrl(item.imageUrl)}
                      alt={item.name}
                      fill
                      className="object-cover"
                      sizes="80px"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-muted-foreground text-xs">
                      ?
                    </div>
                  )}
                </div>
              </Link>

              {/* Details */}
              <div className="flex-1 min-w-0">
                <Link href={`/urun/${item.slug}`}>
                  <h3 className="text-sm font-medium line-clamp-2 hover:text-HİERA-600 transition-colors">
                    {item.name}
                  </h3>
                </Link>
                {item.variantName && (
                  <p className="text-xs text-muted-foreground mt-0.5">{item.variantName}</p>
                )}
                {item.sku && (
                  <p className="text-xs text-muted-foreground mt-0.5">SKU: {item.sku}</p>
                )}

                {/* Quantity + Price row */}
                <div className="mt-3 flex items-center justify-between flex-wrap gap-3">
                  <div className="flex items-center border border-border rounded-md overflow-hidden">
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.variantId, item.quantity - 1)
                      }
                      className="px-2.5 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-40"
                      disabled={item.quantity <= 1}
                      aria-label="Azalt"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="px-4 py-1.5 text-sm font-medium min-w-[2rem] text-center select-none">
                      {item.quantity}
                    </span>
                    <button
                      onClick={() =>
                        updateQuantity(item.productId, item.variantId, item.quantity + 1)
                      }
                      className="px-2.5 py-1.5 hover:bg-gray-50 transition-colors disabled:opacity-40"
                      disabled={item.quantity >= item.maxStock}
                      aria-label="Artır"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>

                  <div className="flex items-center gap-3">
                    <p className="font-semibold text-HİERA-700">
                      {formatCurrency(item.price * item.quantity)}
                    </p>
                    <button
                      onClick={() => removeItem(item.productId, item.variantId)}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      aria-label="Kaldır"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}

          {/* Clear cart */}
          <div className="text-right">
            <button
              onClick={() => {
                clearCart();
                toast.info("Sepet temizlendi");
              }}
              className="text-xs text-muted-foreground hover:text-destructive transition-colors flex items-center gap-1 ml-auto"
            >
              <Trash2 className="h-3.5 w-3.5" /> Sepeti Temizle
            </button>
          </div>
        </div>

        {/* Order Summary */}
        <div className="lg:w-80 shrink-0">
          <div className="bg-white rounded-lg border border-border p-6 space-y-4 sticky top-24">
            <h2 className="font-semibold text-base">Sipariş Özeti</h2>

            {/* Coupon */}
            <div>
              {couponCode ? (
                <div className="flex items-center justify-between text-sm bg-HİERA-50 border border-HİERA-200 rounded-md px-3 py-2">
                  <div className="flex items-center gap-2 text-HİERA-700">
                    <Tag className="h-3.5 w-3.5" />
                    <span className="font-medium">{couponCode}</span>
                  </div>
                  <button
                    onClick={clearCoupon}
                    className="text-muted-foreground hover:text-destructive"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    placeholder="Kupon kodu"
                    value={couponInput}
                    onChange={(e) => setCouponInput(e.target.value.toUpperCase())}
                    className="h-9 text-sm"
                    onKeyDown={(e) => e.key === "Enter" && handleCoupon()}
                    id="coupon-input"
                  />
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={handleCoupon}
                    disabled={isPending || !couponInput.trim()}
                    className="h-9 shrink-0"
                  >
                    {isPending ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    ) : (
                      "Uygula"
                    )}
                  </Button>
                </div>
              )}
            </div>

            <Separator />

            {/* Totals */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between text-muted-foreground">
                <span>Ara Toplam</span>
                <span>{formatCurrency(subTotalAmount)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-HİERA-600">
                  <span>İndirim ({couponCode})</span>
                  <span>-{formatCurrency(discountAmount)}</span>
                </div>
              )}
              <div className="flex justify-between text-muted-foreground">
                <span>Kargo</span>
                <span>
                  {shipping === 0 ? (
                    <span className="text-green-600 font-medium">Ücretsiz 🎉</span>
                  ) : (
                    formatCurrency(shipping)
                  )}
                </span>
              </div>
              {shipping > 0 && subTotalAmount < config.freeShippingLimit && (
                <p className="text-xs text-muted-foreground">
                  {formatCurrency(config.freeShippingLimit - subTotalAmount)} daha ekleyin, kargo
                  ücretsiz!
                </p>
              )}
            </div>

            <Separator />

            <div className="flex justify-between font-semibold text-base">
              <span>Toplam</span>
              <span className="text-HİERA-700">{formatCurrency(totalAmount)}</span>
            </div>

            {/* Ödemeye geç — Button asChild ile hydration-safe */}
            <Button variant="HİERA" size="lg" className="w-full gap-2 tracking-wider" asChild>
              <Link href={session ? "/odeme" : "/giris?callbackUrl=/odeme"}>
                {session ? "Ödemeye Geç" : "Giriş Yap ve Öde"}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>

            <Button variant="ghost" size="sm" className="w-full text-muted-foreground hover:text-foreground" asChild>
              <Link href="/">
                Alışverişe Devam Et
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
