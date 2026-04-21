"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { addAddress, updateAddress, getDistricts } from "@/actions/address.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import { Checkbox } from "@/components/ui/checkbox";

interface Province { id: number; name: string }
interface District { id: number; name: string; provinceId: number }

interface DefaultValues {
  title?: string;
  firstName?: string;
  lastName?: string;
  phone?: string;
  provinceId?: number;
  districtId?: number;
  neighborhoodId?: number | null;
  street?: string;
  buildingNo?: string;
  apartmentNo?: string;
  postalCode?: string;
  addressDetail?: string;
  isDefault?: boolean;
}

interface AddressFormProps {
  provinces: Province[];
  callbackUrl: string;
  /** Doldurulursa DÜZENLEME modu; boşsa EKLEME modu */
  editAddressId?: string;
  defaultValues?: DefaultValues;
}

export function AddressForm({
  provinces,
  callbackUrl,
  editAddressId,
  defaultValues,
}: AddressFormProps) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [districts, setDistricts] = useState<District[]>([]);
  const [isDefault, setIsDefault] = useState(Boolean(defaultValues?.isDefault));
  const [selectedProvinceId, setSelectedProvinceId] = useState<number>(
    Number(defaultValues?.provinceId ?? 0)
  );

  // Edit modunda ilçeleri önceden yükle
  useEffect(() => {
    if (selectedProvinceId > 0) {
      getDistricts(selectedProvinceId).then((data) => setDistricts(data as District[]));
    }
  }, [selectedProvinceId]);

  const handleProvinceChange = async (e: React.ChangeEvent<HTMLSelectElement>) => {
    const id = Number(e.target.value);
    setSelectedProvinceId(id);
    if (id > 0) {
      const data = await getDistricts(id);
      setDistricts(data as District[]);
    } else {
      setDistricts([]);
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    formData.set("isDefault", isDefault ? "true" : "false");

    startTransition(async () => {
      const res = editAddressId
        ? await updateAddress(editAddressId, formData)
        : await addAddress(formData);

      if (res.success) {
        toast.success(res.message || (editAddressId ? "Adres güncellendi" : "Adres eklendi"));
        router.push(callbackUrl);
        router.refresh();
      } else {
        toast.error(res.error || "Bir hata oluştu");
      }
    });
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Title */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-title">Adres Başlığı *</Label>
        <Input
          id="addr-title"
          name="title"
          placeholder="Ev, İş, Yazlık..."
          required
          defaultValue={defaultValues?.title ?? ""}
        />
      </div>

      {/* Name */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="addr-firstname">Ad *</Label>
          <Input
            id="addr-firstname"
            name="firstName"
            required
            defaultValue={defaultValues?.firstName ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="addr-lastname">Soyad *</Label>
          <Input
            id="addr-lastname"
            name="lastName"
            required
            defaultValue={defaultValues?.lastName ?? ""}
          />
        </div>
      </div>

      {/* Phone */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-phone">Telefon *</Label>
        <Input
          id="addr-phone"
          name="phone"
          type="tel"
          placeholder="05XX XXX XX XX"
          required
          defaultValue={defaultValues?.phone ?? ""}
        />
      </div>

      {/* Province */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-province">İl *</Label>
        <select
          id="addr-province"
          name="provinceId"
          required
          value={selectedProvinceId || ""}
          onChange={handleProvinceChange}
          className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-HİERA-400"
        >
          <option value="">İl seçin...</option>
          {provinces.map((p) => (
            <option key={p.id} value={p.id}>
              {p.name}
            </option>
          ))}
        </select>
      </div>

      {/* District */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-district">İlçe *</Label>
        <select
          id="addr-district"
          name="districtId"
          required
          disabled={districts.length === 0}
          defaultValue={defaultValues?.districtId || ""}
          className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-1 focus:ring-HİERA-400 disabled:opacity-50"
        >
          <option value="">İlçe seçin...</option>
          {districts.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </select>
      </div>

      {/* Hidden neighborhood */}
      <input type="hidden" name="neighborhoodId" value={defaultValues?.neighborhoodId ?? ""} />

      {/* Street */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-street">Mahalle / Sokak *</Label>
        <Input
          id="addr-street"
          name="street"
          placeholder="Bağlıca Mahallesi, Gül Sokak"
          required
          defaultValue={defaultValues?.street ?? ""}
        />
      </div>

      {/* Building/Apt */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="addr-building">Bina No *</Label>
          <Input
            id="addr-building"
            name="buildingNo"
            required
            defaultValue={defaultValues?.buildingNo ?? ""}
          />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="addr-apt">Daire No</Label>
          <Input
            id="addr-apt"
            name="apartmentNo"
            defaultValue={defaultValues?.apartmentNo ?? ""}
          />
        </div>
      </div>

      {/* Postal code */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-postal">Posta Kodu</Label>
        <Input
          id="addr-postal"
          name="postalCode"
          placeholder="34000"
          defaultValue={defaultValues?.postalCode ?? ""}
        />
      </div>

      {/* Address detail */}
      <div className="space-y-1.5">
        <Label htmlFor="addr-detail">Adres Tarifi</Label>
        <Input
          id="addr-detail"
          name="addressDetail"
          placeholder="Kat, bina tarifi, kapı kodu vb."
          defaultValue={defaultValues?.addressDetail ?? ""}
        />
      </div>

      {/* Default */}
      <div className="flex items-center gap-2">
        <Checkbox
          id="addr-default"
          checked={isDefault}
          onCheckedChange={(v) => setIsDefault(Boolean(v))}
        />
        <Label htmlFor="addr-default" className="cursor-pointer font-normal">
          Varsayılan adresim olarak kaydet
        </Label>
      </div>

      {/* Buttons */}
      <div className="flex gap-3 pt-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={isPending}
        >
          İptal
        </Button>
        <Button type="submit" variant="HİERA" disabled={isPending} className="flex-1 gap-2">
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          {editAddressId ? "Değişiklikleri Kaydet" : "Adresi Kaydet"}
        </Button>
      </div>
    </form>
  );
}
