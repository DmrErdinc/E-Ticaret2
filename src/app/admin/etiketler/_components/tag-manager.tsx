"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Check, X, Tag } from "lucide-react";

interface TagItem {
  id: string;
  name: string;
  slug: string;
  _count: { products: number };
}

function makeSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/ğ/g, "g")
    .replace(/ü/g, "u")
    .replace(/ş/g, "s")
    .replace(/ı/g, "i")
    .replace(/ö/g, "o")
    .replace(/ç/g, "c")
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-+|-+$/g, "");
}

async function apiCreateTag(name: string): Promise<{ success: boolean; data?: TagItem; error?: string }> {
  try {
    const res = await fetch("/api/admin/tags", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug: makeSlug(name) }),
    });
    const json = await res.json();
    return json;
  } catch {
    return { success: false, error: "Ağ hatası oluştu" };
  }
}

async function apiUpdateTag(id: string, name: string): Promise<{ success: boolean; data?: TagItem; error?: string }> {
  try {
    const res = await fetch(`/api/admin/tags/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, slug: makeSlug(name) }),
    });
    const json = await res.json();
    return json;
  } catch {
    return { success: false, error: "Ağ hatası oluştu" };
  }
}

async function apiDeleteTag(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    const res = await fetch(`/api/admin/tags/${id}`, { method: "DELETE" });
    const json = await res.json();
    return json;
  } catch {
    return { success: false, error: "Ağ hatası oluştu" };
  }
}

export function TagManager({ initialTags }: { initialTags: TagItem[] }) {
  const [tags, setTags] = useState(initialTags);
  const [isPending, startTransition] = useTransition();
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editName, setEditName] = useState("");

  const handleCreate = () => {
    const trimmed = newName.trim();
    if (!trimmed) {
      toast.error("Etiket adı boş olamaz");
      return;
    }
    startTransition(async () => {
      const res = await apiCreateTag(trimmed);
      if (res.success && res.data) {
        setTags((prev) => [...prev, res.data!].sort((a, b) => a.name.localeCompare(b.name, "tr")));
        setNewName("");
        toast.success("Etiket eklendi");
      } else {
        toast.error(res.error ?? "Etiket eklenemedi");
      }
    });
  };

  const handleUpdate = (id: string) => {
    const trimmed = editName.trim();
    if (!trimmed) {
      toast.error("Etiket adı boş olamaz");
      return;
    }
    startTransition(async () => {
      const res = await apiUpdateTag(id, trimmed);
      if (res.success) {
        setTags((prev) =>
          prev
            .map((t) => (t.id === id ? { ...t, name: trimmed, slug: makeSlug(trimmed) } : t))
            .sort((a, b) => a.name.localeCompare(b.name, "tr"))
        );
        setEditingId(null);
        toast.success("Etiket güncellendi");
      } else {
        toast.error(res.error ?? "Güncelleme başarısız");
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`"${name}" etiketini silmek istediğinizden emin misiniz?`)) return;
    startTransition(async () => {
      const res = await apiDeleteTag(id);
      if (res.success) {
        setTags((prev) => prev.filter((t) => t.id !== id));
        toast.success("Etiket silindi");
      } else {
        toast.error(res.error ?? "Silme başarısız");
      }
    });
  };

  return (
    <div className="space-y-4">
      {/* Yeni Etiket Formu */}
      <div className="flex gap-3 items-end">
        <div className="flex-1 space-y-1.5">
          <Label htmlFor="new-tag-input">Yeni Etiket Adı</Label>
          <Input
            id="new-tag-input"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Örn: Yeni Sezon, İndirimli..."
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                handleCreate();
              }
            }}
            disabled={isPending}
          />
        </div>
        <Button
          id="add-tag-btn"
          onClick={handleCreate}
          disabled={isPending || !newName.trim()}
          className="gap-2 shrink-0"
        >
          {isPending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Plus className="h-4 w-4" />
          )}
          Ekle
        </Button>
      </div>

      {/* Etiket Listesi */}
      <div className="divide-y divide-gray-100 rounded-lg border border-gray-200 overflow-hidden">
        {tags.length === 0 && (
          <div className="py-10 text-center">
            <Tag className="h-8 w-8 mx-auto mb-2 text-gray-300" />
            <p className="text-sm text-muted-foreground">Henüz etiket yok</p>
            <p className="text-xs text-gray-400 mt-1">Yukarıdan ilk etiketi ekleyebilirsiniz</p>
          </div>
        )}
        {tags.map((tag) => (
          <div key={tag.id} className="flex items-center gap-3 px-4 py-3 bg-white hover:bg-gray-50 transition-colors">
            {editingId === tag.id ? (
              <>
                <Input
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="flex-1 h-8 text-sm"
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleUpdate(tag.id);
                    if (e.key === "Escape") setEditingId(null);
                  }}
                  autoFocus
                  disabled={isPending}
                />
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => handleUpdate(tag.id)}
                  disabled={isPending || !editName.trim()}
                  className="h-8 w-8 text-green-600 hover:text-green-700 hover:bg-green-50 shrink-0"
                >
                  {isPending ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Check className="h-3.5 w-3.5" />}
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  onClick={() => setEditingId(null)}
                  className="h-8 w-8 text-gray-400 hover:text-gray-600 shrink-0"
                  disabled={isPending}
                >
                  <X className="h-3.5 w-3.5" />
                </Button>
              </>
            ) : (
              <>
                <Tag className="h-3.5 w-3.5 text-gray-400 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm truncate">{tag.name}</p>
                  <p className="text-xs text-gray-400">#{tag.slug}</p>
                </div>
                <Badge variant="secondary" className="text-xs shrink-0">
                  {tag._count.products} ürün
                </Badge>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 shrink-0"
                  onClick={() => {
                    setEditingId(tag.id);
                    setEditName(tag.name);
                  }}
                  disabled={isPending}
                >
                  <Pencil className="h-3.5 w-3.5" />
                </Button>
                <Button
                  size="icon"
                  variant="ghost"
                  className="h-7 w-7 text-destructive hover:bg-destructive/10 shrink-0"
                  onClick={() => handleDelete(tag.id, tag.name)}
                  disabled={isPending}
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </>
            )}
          </div>
        ))}
      </div>
      <p className="text-xs text-gray-400 text-right">{tags.length} etiket</p>
    </div>
  );
}
