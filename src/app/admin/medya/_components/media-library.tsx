"use client";

import { useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "@/lib/utils";
import {
  Trash2,
  ExternalLink,
  Search,
  Grid3X3,
  List,
  Check,
  Upload,
  Loader2,
  FileImage,
  Calendar,
  HardDrive,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface MediaItem {
  id: string;
  url: string;
  thumbUrl: string | null;
  originalName: string;
  fileName: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: Date;
  productImages: {
    product: { id: string; name: string } | null;
  }[];
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(date));
}

interface MediaLibraryProps {
  initialItems: MediaItem[];
  initialTotal: number;
}

export function MediaLibrary({ initialItems, initialTotal }: MediaLibraryProps) {
  const [items, setItems] = useState(initialItems);
  const [total, setTotal] = useState(initialTotal);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [isPending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [page, setPage] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  // Arama (tam text-filtre, ya da sunucudan çek)
  const filtered = search
    ? items.filter(
        (m) =>
          m.originalName.toLowerCase().includes(search.toLowerCase()) ||
          m.fileName.toLowerCase().includes(search.toLowerCase())
      )
    : items;

  // Sunucu araması
  const handleSearch = async (q: string) => {
    setSearch(q);
    if (!q) return;
    try {
      const res = await fetch(`/api/admin/media?search=${encodeURIComponent(q)}&pageSize=96`);
      const json = await res.json();
      if (json.success) { setItems(json.data); setTotal(json.total); setPage(1); }
    } catch {/**/}
  };

  const loadMore = async () => {
    setLoadingMore(true);
    const next = page + 1;
    try {
      const params = new URLSearchParams({ page: String(next), pageSize: "48", search });
      const res = await fetch(`/api/admin/media?${params}`);
      const json = await res.json();
      if (json.success) {
        setItems((prev) => [...prev, ...json.data]);
        setPage(next);
      }
    } finally {
      setLoadingMore(false);
    }
  };

  // Tek silme
  const handleDelete = (id: string) => {
    if (!confirm("Bu dosyayı silmek istediğinizden emin misiniz? Ürünlere bağlı olduğu yerler korunur ancak medya kaydı silinir.")) return;
    startTransition(async () => {
      const res = await fetch(`/api/admin/media/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (json.success) {
        setItems((prev) => prev.filter((m) => m.id !== id));
        setTotal((t) => t - 1);
        toast.success("Dosya silindi");
      } else {
        toast.error(json.error || "Silinemedi");
      }
    });
  };

  // Toplu silme
  const handleBulkDelete = () => {
    if (selected.size === 0) return;
    if (!confirm(`${selected.size} dosya silinecek. Emin misiniz?`)) return;
    startTransition(async () => {
      const res = await fetch("/api/admin/media", {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: Array.from(selected) }),
      });
      const json = await res.json();
      if (json.success) {
        setItems((prev) => prev.filter((m) => !selected.has(m.id)));
        setTotal((t) => t - selected.size);
        setSelected(new Set());
        toast.success(`${json.deleted} dosya silindi`);
      } else {
        toast.error(json.error || "Toplu silme başarısız");
      }
    });
  };

  // Upload
  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    setUploading(true);
    let count = 0;
    for (const file of Array.from(files)) {
      const fd = new FormData();
      fd.append("files", file);
      fd.append("subDir", "general");
      try {
        const res = await fetch("/api/upload", { method: "POST", body: fd });
        const json = await res.json();
        if (json.success && json.files?.[0]) {
          // Yeni öğeyi listenin başına ekle
          const f = json.files[0];
          const newItem: MediaItem = {
            id: f.id ?? f.url,
            url: f.url,
            thumbUrl: f.thumbUrl,
            originalName: f.originalName,
            fileName: f.fileName,
            mimeType: "image/webp",
            size: 0,
            width: f.width,
            height: f.height,
            createdAt: new Date(),
            productImages: [],
          };
          setItems((prev) => [newItem, ...prev]);
          setTotal((t) => t + 1);
          count++;
        }
      } catch {/**/}
    }
    setUploading(false);
    if (count > 0) toast.success(`${count} dosya yüklendi`);
    e.target.value = "";
  };

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleSelectAll = () => {
    if (selected.size === filtered.length) {
      setSelected(new Set());
    } else {
      setSelected(new Set(filtered.map((m) => m.id)));
    }
  };

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Arama */}
        <div className="relative flex-1 min-w-48">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
          <Input
            className="pl-9"
            placeholder="Dosya adına göre ara..."
            value={search}
            onChange={(e) => handleSearch(e.target.value)}
          />
        </div>

        {/* Upload */}
        <label>
          <input
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleUpload}
          />
          <Button
            type="button"
            variant="default"
            size="sm"
            className="gap-1.5 cursor-pointer"
            disabled={uploading}
            asChild
          >
            <span>
              {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              Yükle
            </span>
          </Button>
        </label>

        {/* Toplu sil */}
        {selected.size > 0 && (
          <Button
            type="button"
            variant="destructive"
            size="sm"
            onClick={handleBulkDelete}
            disabled={isPending}
            className="gap-1.5"
          >
            <Trash2 className="h-4 w-4" />
            {selected.size} Seçili Sil
          </Button>
        )}

        {/* View toggle */}
        <div className="flex border rounded-lg overflow-hidden">
          <button
            type="button"
            onClick={() => setViewMode("grid")}
            className={`p-2 transition-colors ${viewMode === "grid" ? "bg-primary text-primary-foreground" : "hover:bg-gray-50"}`}
            title="Grid görünüm"
          >
            <Grid3X3 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            className={`p-2 transition-colors ${viewMode === "list" ? "bg-primary text-primary-foreground" : "hover:bg-gray-50"}`}
            title="Liste görünümü"
          >
            <List className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Seçim bilgisi + hepsini seç */}
      {filtered.length > 0 && (
        <div className="flex items-center gap-3 text-xs text-muted-foreground">
          <button
            type="button"
            onClick={toggleSelectAll}
            className="flex items-center gap-1.5 hover:text-foreground transition-colors"
          >
            <div className={`h-4 w-4 rounded border flex items-center justify-center transition-colors ${
              selected.size === filtered.length
                ? "bg-primary border-primary"
                : "border-gray-300"
            }`}>
              {selected.size === filtered.length && <Check className="h-2.5 w-2.5 text-white" />}
            </div>
            Tümünü seç
          </button>
          <span>·</span>
          <span>{filtered.length} dosya gösteriliyor</span>
          {selected.size > 0 && (
            <>
              <span>·</span>
              <span className="text-primary font-medium">{selected.size} seçili</span>
            </>
          )}
        </div>
      )}

      {/* İçerik */}
      {filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 text-muted-foreground">
          <FileImage className="h-12 w-12 mb-3 opacity-25" />
          <p className="text-sm font-medium">Medya bulunamadı</p>
          {search && (
            <button
              className="mt-2 text-xs text-primary hover:underline"
              onClick={() => { setSearch(""); handleSearch(""); }}
            >
              Aramayı temizle
            </button>
          )}
        </div>
      ) : viewMode === "grid" ? (
        /* ─── GRID VIEW ─── */
        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-3">
          {filtered.map((item) => {
            const isSelected = selected.has(item.id);
            const linkedProduct = item.productImages[0]?.product;
            return (
              <div
                key={item.id}
                className={`group relative rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                  isSelected
                    ? "border-primary ring-2 ring-primary/30"
                    : "border-transparent hover:border-gray-200"
                }`}
                onClick={() => toggleSelect(item.id)}
              >
                <div className="aspect-square bg-gray-100 relative">
                  <Image
                    src={getImageUrl(item.thumbUrl ?? item.url)}
                    alt={item.originalName}
                    fill
                    className="object-cover"
                    sizes="120px"
                  />
                </div>

                {/* Seçim işareti */}
                <div className={`absolute top-1 left-1 h-5 w-5 rounded-full border-2 flex items-center justify-center transition-all ${
                  isSelected
                    ? "bg-primary border-primary"
                    : "bg-white/80 border-gray-300 opacity-0 group-hover:opacity-100"
                }`}>
                  {isSelected && <Check className="h-3 w-3 text-white" />}
                </div>

                {/* Bağlı ürün */}
                {linkedProduct && (
                  <div className="absolute top-1 right-1 bg-primary/90 rounded-full w-4 h-4 flex items-center justify-center" title={`Ürün: ${linkedProduct.name}`}>
                    <span className="text-white text-[8px] font-bold">P</span>
                  </div>
                )}

                {/* Hover overlay */}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all">
                  <div className="absolute bottom-0 inset-x-0 p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <p className="text-white text-[9px] truncate font-medium">{item.originalName}</p>
                    <p className="text-white/70 text-[8px]">{formatBytes(item.size)}</p>
                  </div>
                  <div className="absolute top-1 right-1 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity" onClick={(e) => e.stopPropagation()}>
                    {linkedProduct && (
                      <Link href={`/admin/urunler/${linkedProduct.id}`}>
                        <Button size="icon" variant="secondary" className="h-6 w-6" title="Ürüne git">
                          <ExternalLink className="h-3 w-3" />
                        </Button>
                      </Link>
                    )}
                    <Button
                      size="icon"
                      variant="destructive"
                      className="h-6 w-6"
                      onClick={() => handleDelete(item.id)}
                      disabled={isPending}
                      title="Sil"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* ─── LIST VIEW ─── */
        <div className="space-y-1">
          {filtered.map((item) => {
            const isSelected = selected.has(item.id);
            const linkedProduct = item.productImages[0]?.product;
            return (
              <div
                key={item.id}
                className={`flex items-center gap-3 p-3 rounded-xl border transition-all cursor-pointer ${
                  isSelected ? "border-primary bg-primary/5" : "border-gray-100 hover:border-gray-200 hover:bg-gray-50"
                }`}
                onClick={() => toggleSelect(item.id)}
              >
                {/* Seçim */}
                <div className={`h-5 w-5 rounded border-2 flex items-center justify-center shrink-0 ${
                  isSelected ? "bg-primary border-primary" : "border-gray-300"
                }`}>
                  {isSelected && <Check className="h-3 w-3 text-white" />}
                </div>

                {/* Thumbnail */}
                <div className="h-12 w-12 rounded-lg overflow-hidden border border-gray-200 bg-gray-100 relative shrink-0">
                  <Image
                    src={getImageUrl(item.thumbUrl ?? item.url)}
                    alt={item.originalName}
                    fill
                    className="object-cover"
                    sizes="48px"
                  />
                </div>

                {/* Bilgiler */}
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{item.originalName}</p>
                  <div className="flex items-center gap-3 mt-0.5 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <HardDrive className="h-3 w-3" /> {formatBytes(item.size)}
                    </span>
                    {item.width && item.height && (
                      <span>{item.width}×{item.height}</span>
                    )}
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" /> {formatDate(item.createdAt)}
                    </span>
                    {linkedProduct && (
                      <span className="text-primary">→ {linkedProduct.name}</span>
                    )}
                  </div>
                </div>

                {/* Aksiyonlar */}
                <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                  {linkedProduct && (
                    <Link href={`/admin/urunler/${linkedProduct.id}`}>
                      <Button size="icon" variant="ghost" className="h-8 w-8" title="Ürüne git">
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                    </Link>
                  )}
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-8 w-8 text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(item.id)}
                    disabled={isPending}
                    title="Sil"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Daha fazla yükle */}
      {items.length < total && !search && (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            variant="outline"
            onClick={loadMore}
            disabled={loadingMore}
            className="gap-2"
          >
            {loadingMore ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            Daha fazla yükle ({items.length}/{total})
          </Button>
        </div>
      )}
    </div>
  );
}
