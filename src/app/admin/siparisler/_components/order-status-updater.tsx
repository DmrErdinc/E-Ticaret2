"use client";

import { useState, useTransition } from "react";
import { updateOrderStatus, confirmBankPayment } from "@/actions/admin/admin.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  DropdownMenu, DropdownMenuContent,
  DropdownMenuItem, DropdownMenuTrigger, DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import { toast } from "sonner";
import { ChevronDown, Loader2, Truck, CheckCircle, Banknote } from "lucide-react";
import { useRouter } from "next/navigation";

// Türkiye'deki başlıca kargo şirketleri
const CARGO_COMPANIES = [
  { value: "Yurtiçi Kargo", label: "Yurtiçi Kargo", trackingUrl: "https://www.yurticikargo.com/tr/online-islemler/gonderi-sorgula?code={TRACKING}" },
  { value: "Aras Kargo", label: "Aras Kargo", trackingUrl: "https://www.araskargo.com.tr/araclar/kargo-takip.aspx?code={TRACKING}" },
  { value: "MNG Kargo", label: "MNG Kargo", trackingUrl: "https://www.mngkargo.com.tr/wps/portal/mnk/kargotakip?barcode={TRACKING}" },
  { value: "PTT Kargo", label: "PTT Kargo", trackingUrl: "https://www.ptt.gov.tr/tr/anasayfa/gonderi-takip?barcode={TRACKING}" },
  { value: "Sürat Kargo", label: "Sürat Kargo", trackingUrl: "https://www.suratkargo.com.tr/KargoSorgulama/{TRACKING}" },
  { value: "Sendeo", label: "Sendeo", trackingUrl: "https://www.sendeo.com.tr/kargo-takip?barcode={TRACKING}" },
  { value: "HepsiJet", label: "HepsiJet", trackingUrl: "https://www.hepsijet.com/tr/kargo-takip?tracking={TRACKING}" },
  { value: "Scotty", label: "Scotty", trackingUrl: "" },
  { value: "UPS", label: "UPS", trackingUrl: "https://www.ups.com/track?tracknum={TRACKING}" },
  { value: "DHL", label: "DHL", trackingUrl: "https://www.dhl.com/tr-tr/home/tracking.html?tracking-id={TRACKING}" },
  { value: "FedEx", label: "FedEx", trackingUrl: "https://www.fedex.com/fedextrack/?trknbr={TRACKING}" },
  { value: "Diğer", label: "Diğer", trackingUrl: "" },
];

const STATUSES = [
  { value: "PENDING", label: "Bekliyor" },
  { value: "PAYMENT_PENDING", label: "Ödeme Bekleniyor" },
  { value: "PAYMENT_RECEIVED", label: "Ödeme Alındı" },
  { value: "PREPARING", label: "Hazırlanıyor" },
  { value: "SHIPPED", label: "Kargoya Ver" },
  { value: "DELIVERED", label: "Teslim Edildi" },
  { value: "CANCELLED", label: "İptal Et" },
  { value: "RETURN_REQUESTED", label: "İade Talebi" },
  { value: "RETURNED", label: "İade Et" },
];

export function OrderStatusUpdater({
  orderId,
  currentStatus,
  paymentMethod,
  paymentStatus,
}: {
  orderId: string;
  currentStatus: string;
  paymentMethod?: string;
  paymentStatus?: string;
}) {
  const [isPending, startTransition] = useTransition();
  const [cargoDialogOpen, setCargoDialogOpen] = useState(false);
  const [cargoCompany, setCargoCompany] = useState(CARGO_COMPANIES[0].value);
  const [trackingNumber, setTrackingNumber] = useState("");
  const router = useRouter();

  const handleUpdate = (status: string) => {
    if (status === "SHIPPED") {
      setCargoDialogOpen(true);
      return;
    }
    startTransition(async () => {
      const res = await updateOrderStatus(orderId, status);
      if (res.success) {
        toast.success("Sipariş durumu güncellendi");
        router.refresh();
      } else {
        toast.error(res.error || "Güncelleme başarısız");
      }
    });
  };

  const handleShipped = () => {
    if (!trackingNumber.trim()) {
      toast.error("Kargo takip numarası giriniz");
      return;
    }
    startTransition(async () => {
      const selectedCompany = CARGO_COMPANIES.find((c) => c.value === cargoCompany);
      const trackingUrl = selectedCompany?.trackingUrl
        ? selectedCompany.trackingUrl.replace("{TRACKING}", trackingNumber.trim())
        : undefined;

      const res = await updateOrderStatus(orderId, "SHIPPED", `${cargoCompany} ile kargoya verildi. Takip: ${trackingNumber.trim()}`, trackingNumber.trim(), cargoCompany, trackingUrl);
      if (res.success) {
        toast.success("Sipariş kargoya verildi");
        setCargoDialogOpen(false);
        setTrackingNumber("");
        router.refresh();
      } else {
        toast.error(res.error || "Güncelleme başarısız");
      }
    });
  };

  const handleConfirmPayment = () => {
    startTransition(async () => {
      const res = await confirmBankPayment(orderId);
      if (res.success) {
        toast.success("Ödeme onaylandı");
        router.refresh();
      } else {
        toast.error(res.error || "Onaylama başarısız");
      }
    });
  };

  const isBankTransferPending =
    paymentMethod === "BANK_TRANSFER" && paymentStatus !== "PAID";

  return (
    <>
      <div className="flex items-center gap-2">
        {/* Havale onay butonu */}
        {isBankTransferPending && (
          <Button
            variant="outline"
            size="sm"
            disabled={isPending}
            onClick={handleConfirmPayment}
            className="gap-1.5 text-xs border-green-300 text-green-700 hover:bg-green-50"
          >
            {isPending ? (
              <Loader2 className="h-3 w-3 animate-spin" />
            ) : (
              <Banknote className="h-3.5 w-3.5" />
            )}
            Ödemeyi Onayla
          </Button>
        )}

        {/* Durum değiştirme dropdown */}
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="outline" size="sm" disabled={isPending} className="gap-1 text-xs">
              {isPending ? <Loader2 className="h-3 w-3 animate-spin" /> : null}
              Durum Değiştir
              <ChevronDown className="h-3 w-3" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-44">
            {STATUSES.filter((s) => s.value !== currentStatus).map((s) => (
              <DropdownMenuItem
                key={s.value}
                onClick={() => handleUpdate(s.value)}
                className={`text-xs cursor-pointer gap-2 ${
                  s.value === "SHIPPED" ? "text-blue-600 font-medium" :
                  s.value === "DELIVERED" ? "text-green-600 font-medium" :
                  s.value === "CANCELLED" ? "text-red-500" : ""
                }`}
              >
                {s.value === "SHIPPED" && <Truck className="h-3.5 w-3.5" />}
                {s.value === "DELIVERED" && <CheckCircle className="h-3.5 w-3.5" />}
                {s.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      {/* Kargo Dialog */}
      <Dialog open={cargoDialogOpen} onOpenChange={setCargoDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Truck className="h-5 w-5 text-blue-600" />
              Kargoya Ver
            </DialogTitle>
            <DialogDescription>
              Lütfen kargo şirketini ve takip numarasını giriniz. Müşteriye otomatik bildirim gönderilir.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2">
            <div className="space-y-1.5">
              <Label>Kargo Şirketi</Label>
              <select
                value={cargoCompany}
                onChange={(e) => setCargoCompany(e.target.value)}
                className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              >
                {CARGO_COMPANIES.map((c) => (
                  <option key={c.value} value={c.value}>{c.label}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <Label>Takip Numarası *</Label>
              <Input
                value={trackingNumber}
                onChange={(e) => setTrackingNumber(e.target.value)}
                placeholder="Örn: 1234567890"
                onKeyDown={(e) => e.key === "Enter" && handleShipped()}
              />
              {trackingNumber && (
                <p className="text-xs text-muted-foreground">
                  Takip URL&apos;si otomatik oluşturulacak
                </p>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setCargoDialogOpen(false)} disabled={isPending}>
              İptal
            </Button>
            <Button
              onClick={handleShipped}
              disabled={isPending || !trackingNumber.trim()}
              className="gap-2"
            >
              {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Truck className="h-4 w-4" />}
              Kargoya Ver
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
