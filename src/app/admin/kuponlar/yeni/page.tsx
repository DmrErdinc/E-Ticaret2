"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { createCoupon } from "@/actions/admin/coupon.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, Tag } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { type DiscountType } from "@prisma/client";

export default function NewCouponPage() {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [discountType, setDiscountType] = useState<DiscountType>("PERCENTAGE");
  const [isActive, setIsActive] = useState(true);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const code = String(fd.get("code") || "").trim();
    const discountValue = Number(fd.get("discountValue"));
    if (!code || !discountValue) { toast.error("Kod ve indirim değeri zorunludur"); return; }

    startTransition(async () => {
      const res = await createCoupon({
        code,
        discountType,
        discountValue,
        minOrderAmount: fd.get("minOrderAmount") ? Number(fd.get("minOrderAmount")) : undefined,
        maxUsage: fd.get("maxUsage") ? Number(fd.get("maxUsage")) : undefined,
        expiresAt: String(fd.get("expiresAt") || "") || undefined,
        isActive,
        description: String(fd.get("description") || ""),
      });
      if (res.success) {
        toast.success("Kupon oluşturuldu");
        router.push("/admin/kuponlar");
      } else {
        toast.error(res.error || "Oluşturulamadı");
      }
    });
  };

  return (
    <div className="max-w-xl mx-auto">
      <h1 className="text-2xl font-bold text-gray-900 mb-8 flex items-center gap-2">
        <Tag className="h-6 w-6" /> Yeni Kupon
      </h1>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Card>
          <CardContent className="pt-6 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="coupon-code">Kupon Kodu *</Label>
              <Input id="coupon-code" name="code" required placeholder="YAZISEPTE20" className="uppercase" />
            </div>

            <div className="space-y-1.5">
              <Label>İndirim Türü *</Label>
              <div className="flex gap-3">
                {(["PERCENTAGE", "FIXED"] as DiscountType[]).map((t) => (
                  <button key={t} type="button" onClick={() => setDiscountType(t)}
                    className={`flex-1 px-4 py-2 rounded-lg border text-sm font-medium transition-all ${
                      discountType === t ? "bg-HİERA-600 text-white border-HİERA-600" : "border-border hover:border-HİERA-300"
                    }`}
                  >
                    {t === "PERCENTAGE" ? "Yüzde (%)" : "Sabit Fiyat (₺)"}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="discount-val">İndirim Değeri * {discountType === "PERCENTAGE" ? "(%)" : "(₺)"}</Label>
              <Input id="discount-val" name="discountValue" type="number" min="1"
                max={discountType === "PERCENTAGE" ? 100 : undefined} step="0.01" required />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="min-order">Minimum Sipariş Tutarı (₺)</Label>
              <Input id="min-order" name="minOrderAmount" type="number" min="0" step="0.01" placeholder="Boş bırakılırsa limit yok" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="max-usage">Kullanım Limiti</Label>
              <Input id="max-usage" name="maxUsage" type="number" min="1" placeholder="Boş bırakılırsa sınırsız" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="expires-at">Bitiş Tarihi</Label>
              <Input id="expires-at" name="expiresAt" type="datetime-local" />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="coupon-desc">Açıklama (İç not)</Label>
              <Input id="coupon-desc" name="description" placeholder="Admin notları için..." />
            </div>

            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <Label className="font-normal">Aktif</Label>
              <Switch checked={isActive} onCheckedChange={setIsActive} />
            </div>
          </CardContent>
        </Card>

        <div className="flex gap-3 justify-end">
          <Button type="button" variant="outline" onClick={() => router.back()}>İptal</Button>
          <Button type="submit" variant="HİERA" disabled={isPending} className="gap-2 px-8">
            {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
            Kuponu Kaydet
          </Button>
        </div>
      </form>
    </div>
  );
}
