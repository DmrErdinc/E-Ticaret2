"use client";

import { useEffect, useState } from "react";
import { getUserAddresses } from "@/actions/address.actions";
import { Button } from "@/components/ui/button";
import { MapPin, Plus, Loader2, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface Address {
  id: string;
  title: string;
  firstName: string;
  lastName: string;
  phone: string;
  province: { name: string };
  district: { name: string };
  street: string;
  buildingNo: string;
  apartmentNo?: string | null;
  isDefault: boolean;
}

interface AddressSelectorProps {
  selectedId: string;
  onSelect: (id: string) => void;
}

export function AddressSelector({ selectedId, onSelect }: AddressSelectorProps) {
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getUserAddresses().then((data) => {
      setAddresses(data as Address[]);
      // Auto-select default address
      const def = (data as Address[]).find((a) => a.isDefault);
      if (def && !selectedId) onSelect(def.id);
      setLoading(false);
    });
  }, [onSelect, selectedId]);

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground py-4">
        <Loader2 className="h-4 w-4 animate-spin" />
        Adresler yükleniyor...
      </div>
    );
  }

  if (addresses.length === 0) {
    return (
      <div className="text-center py-6">
        <MapPin className="h-8 w-8 mx-auto mb-3 text-muted-foreground/40" />
        <p className="text-sm text-muted-foreground mb-4">Kayıtlı adresiniz yok.</p>
        <Link href="/hesabim/adreslerim/yeni?callbackUrl=/odeme">
          <Button variant="outline" size="sm" className="gap-2">
            <Plus className="h-4 w-4" />
            Yeni Adres Ekle
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {addresses.map((addr) => (
        <button
          key={addr.id}
          type="button"
          onClick={() => onSelect(addr.id)}
          className={cn(
            "w-full text-left p-4 rounded-lg border-2 transition-all",
            selectedId === addr.id
              ? "border-HİERA-500 bg-HİERA-50"
              : "border-border hover:border-HİERA-200 bg-white"
          )}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-semibold">{addr.title}</span>
                {addr.isDefault && (
                  <span className="text-xs bg-HİERA-100 text-HİERA-700 px-1.5 py-0.5 rounded">Varsayılan</span>
                )}
              </div>
              <p className="text-sm text-muted-foreground">
                {addr.firstName} {addr.lastName}
              </p>
              <p className="text-sm text-muted-foreground">
                {addr.street} No:{addr.buildingNo}{addr.apartmentNo ? ` D:${addr.apartmentNo}` : ""}
              </p>
              <p className="text-sm text-muted-foreground">
                {addr.district.name} / {addr.province.name}
              </p>
              <p className="text-sm text-muted-foreground">{addr.phone}</p>
            </div>
            {selectedId === addr.id && (
              <CheckCircle2 className="h-5 w-5 text-HİERA-500 shrink-0 mt-0.5" />
            )}
          </div>
        </button>
      ))}

      <Link href="/hesabim/adreslerim/yeni?callbackUrl=/odeme" className="inline-flex">
        <Button variant="ghost" size="sm" className="gap-2 text-muted-foreground hover:text-foreground">
          <Plus className="h-4 w-4" />
          Yeni Adres Ekle
        </Button>
      </Link>
    </div>
  );
}
