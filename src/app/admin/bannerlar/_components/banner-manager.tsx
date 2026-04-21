"use client";

import { useState, useTransition, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Image as ImageIcon, Upload } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { ImageUploader } from "@/components/admin/image-uploader";

interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  imageUrl: string;
  linkUrl: string | null;
  buttonText: string | null;
  position: string;
  isActive: boolean;
  sortOrder: number;
}

type BannerForm = Omit<Banner, "id">;

const defaultForm: BannerForm = {
  title: "",
  subtitle: "",
  imageUrl: "",
  linkUrl: "",
  buttonText: "",
  position: "HOMEPAGE_HERO",
  isActive: true,
  sortOrder: 0,
};

const POSITIONS: Record<string, string> = {
  HOMEPAGE_HERO: "Ana Sayfa Hero",
  HOMEPAGE_CAMPAIGN: "Ana Sayfa Kampanya",
  CATEGORY_TOP: "Kategori Üstü",
  POPUP: "Popup",
};

export function BannerManager({ initialBanners }: { initialBanners: Banner[] }) {
  const [banners, setBanners] = useState(initialBanners);
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Banner | null>(null);
  const [form, setForm] = useState<BannerForm>(defaultForm);

  const openCreate = () => {
    setEditing(null);
    setForm(defaultForm);
    setOpen(true);
  };

  const openEdit = (banner: Banner) => {
    setEditing(banner);
    setForm({
      title: banner.title,
      subtitle: banner.subtitle,
      imageUrl: banner.imageUrl,
      linkUrl: banner.linkUrl,
      buttonText: banner.buttonText,
      position: banner.position,
      isActive: banner.isActive,
      sortOrder: banner.sortOrder,
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.imageUrl.trim()) {
      toast.error("Görsel URL zorunludur");
      return;
    }
    startTransition(async () => {
      const url = editing ? `/api/admin/banners/${editing.id}` : "/api/admin/banners";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        if (editing) {
          setBanners((prev) =>
            prev.map((b) => (b.id === editing.id ? { ...b, ...form } : b))
          );
        } else {
          setBanners((prev) => [...prev, { id: data.data.id, ...form }]);
        }
        setOpen(false);
        toast.success(editing ? "Banner güncellendi" : "Banner oluşturuldu");
      } else {
        toast.error(data.error || "Hata oluştu");
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bu banner'ı silmek istediğinizden emin misiniz?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/admin/banners/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setBanners((prev) => prev.filter((b) => b.id !== id));
        toast.success("Banner silindi");
      } else {
        toast.error(data.error || "Hata oluştu");
      }
    });
  };

  const handleToggle = (id: string, isActive: boolean) => {
    startTransition(async () => {
      const res = await fetch(`/api/admin/banners/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isActive }),
      });
      const data = await res.json();
      if (data.success) {
        setBanners((prev) =>
          prev.map((b) => (b.id === id ? { ...b, isActive } : b))
        );
      } else {
        toast.error("Hata oluştu");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate} className="gap-2" variant="HİERA">
          <Plus className="h-4 w-4" />
          Yeni Banner
        </Button>
      </div>

      {banners.length === 0 ? (
        <div className="py-16 text-center">
          <ImageIcon className="h-10 w-10 mx-auto mb-3 text-gray-200" />
          <p className="text-sm text-muted-foreground">Henüz banner yok</p>
          <p className="text-xs text-muted-foreground mt-1">
            Hero slider, kampanya ve popup banner ekleyebilirsiniz
          </p>
        </div>
      ) : (
        <div className="divide-y divide-gray-100 rounded-xl border border-gray-100">
          {banners.map((banner) => (
            <div key={banner.id} className="flex items-center gap-4 px-4 py-3">
              {/* Önizleme */}
              <div className="h-14 w-20 shrink-0 rounded-lg overflow-hidden bg-gray-100 border border-gray-200">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={banner.imageUrl}
                  alt={banner.title ?? "Banner"}
                  className="h-full w-full object-cover"
                  onError={(e) => {
                    (e.target as HTMLImageElement).style.display = "none";
                  }}
                />
              </div>

              <div className="flex-1 min-w-0">
                <p className="font-medium text-sm truncate">{banner.title || "(başlıksız)"}</p>
                <p className="text-xs text-gray-400">{POSITIONS[banner.position] ?? banner.position}</p>
                {banner.linkUrl && (
                  <p className="text-xs text-blue-400 truncate">{banner.linkUrl}</p>
                )}
              </div>

              <Badge variant={banner.isActive ? "success" : "secondary"} className="text-xs">
                {banner.isActive ? "Aktif" : "Pasif"}
              </Badge>

              <Switch
                checked={banner.isActive}
                onCheckedChange={(v) => handleToggle(banner.id, v)}
                disabled={isPending}
              />

              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-gray-500 hover:text-gray-900"
                onClick={() => openEdit(banner)}
                title="Düzenle"
              >
                <Pencil className="h-4 w-4" />
              </Button>

              <Button
                size="icon"
                variant="ghost"
                className="h-8 w-8 text-destructive hover:bg-destructive/10"
                onClick={() => handleDelete(banner.id)}
                disabled={isPending}
                title="Sil"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          ))}
        </div>
      )}

      {/* Banner Form Dialog */}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editing ? "Banner Düzenle" : "Yeni Banner"}</DialogTitle>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Görsel — dosyadan yükleme destekli */}
            <ImageUploader
              label="Banner Görseli *"
              value={form.imageUrl}
              onChange={(url) => setForm((f) => ({ ...f, imageUrl: url }))}
              placeholder="https://... veya dosya yükleyin"
              previewClass="mt-1 w-full h-40 rounded-lg"
              hint="Önerilen boyut: 1920×600 px (Hero için), 600×400 px (Kampanya için)"
              subDir="banners"
            />

            {/* Başlık / Alt Başlık */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Başlık</Label>
                <Input
                  value={form.title ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                  placeholder="Yeni Sezon"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Alt Başlık</Label>
                <Input
                  value={form.subtitle ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, subtitle: e.target.value }))}
                  placeholder="Premium & Zarif"
                />
              </div>
            </div>

            {/* Link / Buton */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Link URL</Label>
                <Input
                  value={form.linkUrl ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, linkUrl: e.target.value }))}
                  placeholder="/kategori/giyim"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Buton Metni</Label>
                <Input
                  value={form.buttonText ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, buttonText: e.target.value }))}
                  placeholder="Koleksiyonu Keşfet"
                />
              </div>
            </div>

            {/* Konum / Sıra */}
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label>Konum</Label>
                <select
                  value={form.position}
                  onChange={(e) => setForm((f) => ({ ...f, position: e.target.value }))}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                >
                  {Object.entries(POSITIONS).map(([k, v]) => (
                    <option key={k} value={k}>{v}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Sıra</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => setForm((f) => ({ ...f, sortOrder: Number(e.target.value) }))}
                  min={0}
                />
              </div>
            </div>

            {/* Aktif Toggle */}
            <div className="flex items-center gap-3 pt-1">
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
              />
              <Label className="cursor-pointer">Aktif olarak yayınla</Label>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>İptal</Button>
            <Button
              variant="HİERA"
              onClick={handleSave}
              disabled={isPending || !form.imageUrl.trim()}
              className="gap-2"
            >
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? "Güncelle" : "Oluştur"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
