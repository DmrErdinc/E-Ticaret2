"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Check, X } from "lucide-react";
import { createSlug } from "@/lib/utils";

interface Brand {
  id: string;
  name: string;
  slug: string;
  logo: string | null;
  _count: { products: number };
}

async function createBrand(name: string, slug: string) {
  const res = await fetch("/api/admin/brands", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, slug }),
  });
  return res.json();
}

async function updateBrand(id: string, name: string, slug: string) {
  const res = await fetch(`/api/admin/brands/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ name, slug }),
  });
  return res.json();
}

async function deleteBrand(id: string) {
  const res = await fetch(`/api/admin/brands/${id}`, { method: "DELETE" });
  return res.json();
}

export function BrandManager({ initialBrands }: { initialBrands: Brand[] }) {
  const [brands, setBrands] = useState(initialBrands);
  const [isPending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleCreate = () => {
    if (!newName.trim()) return;
    startTransition(async () => {
      const slug = createSlug(newName);
      const res = await createBrand(newName.trim(), slug);
      if (res.success) {
        setBrands((prev) => [...prev, { ...res.data, _count: { products: 0 } }]);
        setNewName("");
        toast.success("Marka eklendi");
      } else {
        toast.error(res.error || "Hata oluştu");
      }
    });
  };

  const handleUpdate = (id: string) => {
    if (!editName.trim()) return;
    startTransition(async () => {
      const slug = createSlug(editName);
      const res = await updateBrand(id, editName.trim(), slug);
      if (res.success) {
        setBrands((prev) =>
          prev.map((b) => (b.id === id ? { ...b, name: editName.trim(), slug } : b))
        );
        setEditingId(null);
        toast.success("Marka güncellendi");
      } else {
        toast.error(res.error || "Hata oluştu");
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`"${name}" markasını silmek istediğinizden emin misiniz?`)) return;
    startTransition(async () => {
      const res = await deleteBrand(id);
      if (res.success) {
        setBrands((prev) => prev.filter((b) => b.id !== id));
        toast.success("Marka silindi");
      } else {
        toast.error(res.error || "Hata oluştu");
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Add new */}
      <div className="flex gap-3">
        <div className="flex-1 space-y-1">
          <Label htmlFor="new-brand">Yeni Marka Adı</Label>
          <Input
            id="new-brand"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Marka adı..."
            onKeyDown={(e) => e.key === "Enter" && handleCreate()}
          />
        </div>
        <div className="flex items-end">
          <Button onClick={handleCreate} disabled={isPending || !newName.trim()} className="gap-2">
            {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
            Ekle
          </Button>
        </div>
      </div>

      {/* List */}
      <div className="divide-y divide-gray-100 rounded-lg border border-gray-100">
        {brands.length === 0 && (
          <p className="py-8 text-center text-sm text-muted-foreground">Henüz marka yok</p>
        )}
        {brands.map((brand) => (
          <div key={brand.id} className="flex items-center gap-3 px-4 py-3">
            {editingId === brand.id ? (
              <>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1"
                  onKeyDown={(e) => e.key === "Enter" && handleUpdate(brand.id)}
                  autoFocus
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleUpdate(brand.id)}
                  disabled={isPending}
                  className="text-green-600 hover:text-green-700"
                >
                  <Check className="h-4 w-4" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setEditingId(null)}
                  className="text-gray-400"
                >
                  <X className="h-4 w-4" />
                </Button>
              </>
            ) : (
              <>
                <div className="flex-1">
                  <p className="font-medium text-sm">{brand.name}</p>
                  <p className="text-xs text-gray-400">/{brand.slug}</p>
                </div>
                <Badge variant="secondary" className="text-xs">
                  {brand._count.products} ürün
                </Badge>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7"
                  onClick={() => {
                    setEditingId(brand.id);
                    setEditName(brand.name);
                  }}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive hover:bg-destructive/10"
                  onClick={() => handleDelete(brand.id, brand.name)}
                  disabled={isPending}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
