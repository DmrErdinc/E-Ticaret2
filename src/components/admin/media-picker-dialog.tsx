"use client";

import { useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Check, Loader2, Image as ImageIcon, RefreshCw } from "lucide-react";
import { toast } from "sonner";

interface MediaItem {
  id: string;
  url: string;
  thumbUrl: string | null;
  originalName: string;
  mimeType: string;
  size: number;
  width: number | null;
  height: number | null;
  createdAt: string;
}

interface MediaPickerDialogProps {
  open: boolean;
  onClose: () => void;
  onSelect: (media: MediaItem) => void;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function MediaPickerDialog({ open, onClose, onSelect }: MediaPickerDialogProps) {
  const [items, setItems] = useState<MediaItem[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);

  const fetchMedia = useCallback(async (q: string, p: number) => {
    setLoading(true);
    try {
      const params = new URLSearchParams({ search: q, page: String(p), pageSize: "48" });
      const res = await fetch(`/api/admin/media?${params}`);
      const json = await res.json();
      if (json.success) {
        setItems(p === 1 ? json.data : (prev) => [...prev, ...json.data]);
        setTotal(json.total);
      }
    } catch {
      toast.error("Medya yüklenemedi");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (open) {
      setSelected(null);
      setPage(1);
      setItems([]);
      fetchMedia(search, 1);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Debounced search
  useEffect(() => {
    if (!open) return;
    const t = setTimeout(() => {
      setPage(1);
      setItems([]);
      fetchMedia(search, 1);
    }, 400);
    return () => clearTimeout(t);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search]);

  const handleLoadMore = () => {
    const next = page + 1;
    setPage(next);
    fetchMedia(search, next);
  };

  const handleConfirm = () => {
    const item = items.find((m) => m.id === selected);
    if (!item) return;
    onSelect(item);
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col gap-0 p-0">
        <DialogHeader className="px-6 pt-5 pb-4 border-b">
          <DialogTitle className="flex items-center gap-2">
            <ImageIcon className="h-5 w-5 text-primary" />
            Medya Kütüphanesi
            <span className="text-xs font-normal text-muted-foreground ml-1">
              ({total} dosya)
            </span>
          </DialogTitle>
          <div className="relative mt-3">
            <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
            <Input
              className="pl-9"
              placeholder="Dosya adına göre ara..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-y-auto px-6 py-4">
          {loading && items.length === 0 ? (
            <div className="flex items-center justify-center py-16 text-muted-foreground">
              <Loader2 className="h-6 w-6 animate-spin mr-2" />
              Yükleniyor...
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
              <ImageIcon className="h-10 w-10 mb-3 opacity-30" />
              <p className="text-sm">Medya bulunamadı</p>
              {search && (
                <button
                  className="mt-2 text-xs text-primary hover:underline"
                  onClick={() => setSearch("")}
                >
                  Aramayı temizle
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 gap-2">
                {items.map((item) => {
                  const isSelected = selected === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSelected(isSelected ? null : item.id)}
                      className={`group relative aspect-square rounded-lg overflow-hidden border-2 transition-all focus:outline-none ${
                        isSelected
                          ? "border-primary ring-2 ring-primary/30"
                          : "border-transparent hover:border-primary/40"
                      }`}
                      title={item.originalName}
                    >
                      <Image
                        src={getImageUrl(item.thumbUrl ?? item.url)}
                        alt={item.originalName}
                        fill
                        className="object-cover"
                        sizes="100px"
                      />
                      {/* Boyut + isim overlay */}
                      <div className="absolute inset-x-0 bottom-0 bg-black/60 px-1 py-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                        <p className="text-white text-[9px] truncate leading-tight">{item.originalName}</p>
                        <p className="text-white/70 text-[8px]">{formatBytes(item.size)}</p>
                      </div>
                      {/* Seçim checkmark */}
                      {isSelected && (
                        <div className="absolute top-1 right-1 bg-primary rounded-full p-0.5 shadow">
                          <Check className="h-3 w-3 text-white" />
                        </div>
                      )}
                    </button>
                  );
                })}
              </div>

              {items.length < total && (
                <div className="flex justify-center mt-4">
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={handleLoadMore}
                    disabled={loading}
                    className="gap-2"
                  >
                    {loading ? (
                      <Loader2 className="h-4 w-4 animate-spin" />
                    ) : (
                      <RefreshCw className="h-4 w-4" />
                    )}
                    Daha fazla yükle ({items.length}/{total})
                  </Button>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-6 pb-5 pt-4 border-t flex items-center justify-between">
          <p className="text-xs text-muted-foreground">
            {selected
              ? `Seçili: ${items.find((m) => m.id === selected)?.originalName}`
              : "Bir görsel seçin"}
          </p>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={onClose}>
              İptal
            </Button>
            <Button
              type="button"
              onClick={handleConfirm}
              disabled={!selected}
              className="gap-2"
            >
              <Check className="h-4 w-4" />
              Ekle
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
