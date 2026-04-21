"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Loader2, ShieldCheck, CreditCard, AlertCircle } from "lucide-react";
import type { ShopierFormParams } from "@/lib/shopier";

const SHOPIER_PAY_URL = "https://www.shopier.com/ShowProduct/api_pay4.php";

/**
 * Shopier Ödeme Yönlendirme Sayfası
 *
 * Hata durumunda:
 * 1. Sipariş DB'de CANCELLED olarak işaretlenir
 * 2. Kullanıcı /odeme sayfasına yönlendirilir (sepet korunur)
 */
export default function ShopierRedirectPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderId = searchParams.get("orderId");
  const formRef = useRef<HTMLFormElement>(null);
  const [params, setParams] = useState<ShopierFormParams | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<"loading" | "redirecting" | "error" | "cancelling">("loading");
  const [countdown, setCountdown] = useState(5);
  const cancelledRef = useRef(false);

  // Siparişi iptal et ve ödeme sayfasına geri dön
  const cancelAndGoBack = useCallback(
    async (errorMsg: string) => {
      if (cancelledRef.current) return;
      cancelledRef.current = true;

      setError(errorMsg);
      setStatus("cancelling");

      // Siparişi DB'de iptal et
      if (orderId) {
        try {
          await fetch("/api/shopier/cancel", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ orderId }),
          });
        } catch {
          // Sessizce devam et — kullanıcıyı bloklama
        }
      }

      setStatus("error");

      // 5 saniye geri sayım sonrası otomatik yönlendir
      let count = 5;
      const interval = setInterval(() => {
        count -= 1;
        setCountdown(count);
        if (count <= 0) {
          clearInterval(interval);
          router.replace("/odeme");
        }
      }, 1000);
    },
    [orderId, router]
  );

  useEffect(() => {
    if (!orderId) {
      cancelAndGoBack("Geçersiz sipariş bağlantısı");
      return;
    }

    fetch("/api/shopier/start", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ orderId }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success && data.params) {
          setParams(data.params);
          setStatus("redirecting");
        } else {
          cancelAndGoBack(data.error || "Ödeme sistemi başlatılamadı");
        }
      })
      .catch(() => {
        cancelAndGoBack("Bağlantı hatası. İnternet bağlantınızı kontrol edin.");
      });
  }, [orderId, cancelAndGoBack]);

  // Parametreler hazır → formu submit et
  useEffect(() => {
    if (params && formRef.current) {
      const timer = setTimeout(() => {
        formRef.current?.submit();
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [params]);

  // ─── Hata durumu ──────────────────────────────────────────────────────
  if (status === "error" || status === "cancelling") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md px-6 py-10 bg-white rounded-2xl shadow-lg">
          <div className="w-16 h-16 rounded-full bg-red-100 flex items-center justify-center mx-auto mb-5">
            {status === "cancelling" ? (
              <Loader2 className="w-8 h-8 text-red-400 animate-spin" />
            ) : (
              <AlertCircle className="w-8 h-8 text-red-500" />
            )}
          </div>

          <h1 className="text-xl font-semibold text-gray-900 mb-2">
            {status === "cancelling" ? "İşlem İptal Ediliyor..." : "Ödeme Başlatılamadı"}
          </h1>
          <p className="text-sm text-muted-foreground mb-2">{error}</p>

          {status === "error" && (
            <>
              <p className="text-xs text-gray-400 mb-6">
                Sipariş iptal edildi. {countdown} saniye içinde ödeme sayfasına yönlendiriliyorsunuz...
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <button
                  onClick={() => router.replace("/odeme")}
                  className="px-6 py-2.5 bg-HİERA-600 text-white rounded-lg hover:bg-HİERA-700 transition-colors text-sm font-medium"
                >
                  Ödeme Sayfasına Dön
                </button>
                <button
                  onClick={() => router.replace("/")}
                  className="px-6 py-2.5 border border-border text-foreground rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium"
                >
                  Ana Sayfa
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  // ─── Yükleniyor / Yönlendiriliyor ────────────────────────────────────
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-HİERA-50 to-cream-50">
      <div className="text-center max-w-sm px-4">
        <div className="relative mx-auto mb-8 w-24 h-24">
          <div className="absolute inset-0 rounded-full bg-HİERA-100 animate-ping opacity-30" />
          <div className="absolute inset-2 rounded-full bg-HİERA-200 animate-pulse opacity-50" />
          <div className="relative w-24 h-24 rounded-full bg-white shadow-lg flex items-center justify-center">
            <ShieldCheck className="w-10 h-10 text-HİERA-600" />
          </div>
        </div>

        <h1 className="text-2xl font-semibold text-gray-900 mb-2">
          Ödeme Sayfasına Yönlendiriliyorsunuz
        </h1>
        <p className="text-sm text-muted-foreground mb-8 leading-relaxed">
          Shopier güvenli ödeme sayfasına aktarılıyorsunuz.
          <br />
          Lütfen bekleyin...
        </p>

        <div className="flex items-center justify-center gap-2 text-HİERA-600">
          <Loader2 className="w-5 h-5 animate-spin" />
          <span className="text-sm font-medium">
            {status === "loading" ? "Hazırlanıyor..." : "Yönlendiriliyor..."}
          </span>
        </div>

        {/* Shopier formu — görünmez, otomatik submit */}
        {params && (
          <form ref={formRef} action={SHOPIER_PAY_URL} method="POST" className="hidden">
            {Object.entries(params).map(([key, value]) => (
              <input key={key} type="hidden" name={key} value={String(value)} />
            ))}
          </form>
        )}

        <p className="mt-8 text-xs text-gray-400">256-bit SSL şifrelemeli güvenli ödeme</p>
      </div>
    </div>
  );
}
