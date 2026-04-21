"use client";

import { CreditCard, Landmark, Truck } from "lucide-react";
import { cn } from "@/lib/utils";

type PaymentMethod = "CREDIT_CARD" | "BANK_TRANSFER" | "CASH_ON_DELIVERY";

interface PaymentMethodSelectorProps {
  selected: PaymentMethod;
  onSelect: (method: PaymentMethod) => void;
  enabledMethods: {
    shopier: boolean;
    bankTransfer: boolean;
    cod: boolean;
  };
  codFee?: number;
}

const ALL_METHODS = [
  {
    id: "CREDIT_CARD" as const,
    label: "Kredi / Banka Kartı",
    description: "Shopier güvencesiyle güvenli ödeme",
    icon: CreditCard,
    key: "shopier" as const,
  },
  {
    id: "BANK_TRANSFER" as const,
    label: "Havale / EFT",
    description: "Siparişiniz ödeme alındıktan sonra kargoya verilir",
    icon: Landmark,
    key: "bankTransfer" as const,
  },
  {
    id: "CASH_ON_DELIVERY" as const,
    label: "Kapıda Ödeme",
    description: "",
    icon: Truck,
    key: "cod" as const,
  },
];

export function PaymentMethodSelector({
  selected,
  onSelect,
  enabledMethods,
  codFee,
}: PaymentMethodSelectorProps) {
  const methods = ALL_METHODS.filter((m) => enabledMethods[m.key]);

  if (methods.length === 0) {
    return (
      <p className="text-sm text-muted-foreground py-4 text-center">
        Şu an aktif ödeme yöntemi bulunmuyor. Lütfen daha sonra tekrar deneyin.
      </p>
    );
  }

  return (
    <div className="space-y-3">
      {methods.map((method) => {
        const Icon = method.icon;
        const isSelected = selected === method.id;
        const description =
          method.id === "CASH_ON_DELIVERY" && codFee
            ? `+${codFee} ₺ hizmet bedeli eklenir`
            : method.description;

        return (
          <button
            key={method.id}
            type="button"
            onClick={() => onSelect(method.id)}
            className={cn(
              "w-full text-left p-4 rounded-lg border-2 transition-all flex items-center gap-4",
              isSelected
                ? "border-HİERA-500 bg-HİERA-50"
                : "border-border hover:border-HİERA-200 bg-white"
            )}
          >
            <div
              className={cn(
                "flex h-10 w-10 shrink-0 items-center justify-center rounded-full",
                isSelected ? "bg-HİERA-100" : "bg-gray-100"
              )}
            >
              <Icon
                className={cn(
                  "h-5 w-5",
                  isSelected ? "text-HİERA-600" : "text-muted-foreground"
                )}
              />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-medium">{method.label}</p>
              {description && (
                <p className="text-xs text-muted-foreground">{description}</p>
              )}
            </div>
            <div
              className={cn(
                "ml-auto h-4 w-4 rounded-full border-2 shrink-0 transition-colors",
                isSelected ? "border-HİERA-500 bg-HİERA-500" : "border-border"
              )}
            />
          </button>
        );
      })}
    </div>
  );
}
