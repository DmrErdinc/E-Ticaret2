"use client";

import { useState, useRef, useCallback } from "react";
import { addProductImageByUrl, addProductImageFromMedia } from "@/actions/admin/product.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Link as LinkIcon,
  Upload,
  Library,
  X,
  Image as ImageIcon,
} from "lucide-react";
import { MediaPickerDialog } from "./media-picker-dialog";
import { cn } from "@/lib/utils";

export interface AddedProductImage {
  id: string;
  url: string;
  thumbUrl: string | null;
  altText?: string | null;
  isCover: boolean;
  sortOrder: number;
}

interface ProductImageUploaderProps {
  productId: string;
  onImageAdded: (img: AddedProductImage) => void;
  disabled?: boolean;
}

type Mode = "upload" | "library" | "url";

export function ProductImageUploader({ productId, onImageAdded, disabled }: ProductImageUploaderProps) {
  const [mode, setMode] = useState<Mode>("upload");
  const [loading, setLoading] = useState(false);

  // URL mode
  const [urlValue, setUrlValue] = useState("");
  const [altText, setAltText] = useState("");

  // Upload mode
  const [dragOver, setDragOver] = useState(false);
  const [previewFiles, setPreviewFiles] = useState<{ file: File; preview: string }[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Library mode
  const [pickerOpen, setPickerOpen] = useState(false);

  // ── URL ──────────────────────────────────────
  const handleAddByUrl = async () => {
    if (!urlValue.trim()) { toast.error("URL girin"); return; }
    setLoading(true);
    const res = await addProductImageByUrl(productId, urlValue.trim(), altText || undefined);
    setLoading(false);
    if (res.success && res.data) {
      onImageAdded({
        id: res.data.id,
        url: res.data.url,
        thumbUrl: null,
        altText: altText || null,
        isCover: false,
        sortOrder: 999,
      });
      setUrlValue(""); setAltText("");
      toast.success("Görsel eklendi");
    } else {
      toast.error(res.error || "Görsel eklenemedi");
    }
  };

  // ── UPLOAD ───────────────────────────────────
  const addFiles = (files: FileList | File[]) => {
    const arr = Array.from(files).filter((f) =>
      ["image/jpeg", "image/png", "image/webp", "image/gif"].includes(f.type)
    );
    if (arr.length === 0) { toast.error("Desteklenmeyen dosya tipi. JPG, PNG, WebP veya GIF seçin."); return; }
    const previews = arr.map((f) => ({ file: f, preview: URL.createObjectURL(f) }));
    setPreviewFiles((prev) => [...prev, ...previews]);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    addFiles(e.dataTransfer.files);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const removePreview = (idx: number) => {
    setPreviewFiles((prev) => {
      URL.revokeObjectURL(prev[idx].preview);
      return prev.filter((_, i) => i !== idx);
    });
  };

  const handleUploadAll = async () => {
    if (previewFiles.length === 0) return;
    setLoading(true);
    let successCount = 0;
    for (const { file } of previewFiles) {
      const fd = new FormData();
      fd.append("productId", productId);
      fd.append("file", file);
      try {
        const res = await fetch("/api/upload/product-image", { method: "POST", body: fd });
        const json = await res.json();
        if (json.success && json.data) {
          onImageAdded(json.data);
          successCount++;
        } else {
          toast.error(`${file.name}: ${json.error || "Yükleme hatası"}`);
        }
      } catch {
        toast.error(`${file.name}: Ağ hatası`);
      }
    }
    setLoading(false);
    if (successCount > 0) {
      // Revoke all previews
      previewFiles.forEach((p) => URL.revokeObjectURL(p.preview));
      setPreviewFiles([]);
      toast.success(`${successCount} görsel yüklendi`);
    }
  };

  // ── LIBRARY ──────────────────────────────────
  const handleMediaSelect = async (media: {
    id: string; url: string; thumbUrl: string | null; originalName: string;
  }) => {
    setLoading(true);
    const res = await addProductImageFromMedia(productId, media.id);
    setLoading(false);
    if (res.success && res.data) {
      onImageAdded({ ...res.data, altText: null });
      toast.success("Görsel eklendi");
    } else {
      toast.error(res.error || "Görsel eklenemedi");
    }
  };

  const tabs: { key: Mode; label: string; icon: React.ReactNode }[] = [
    { key: "upload", label: "Dosya Yükle", icon: <Upload className="h-3.5 w-3.5" /> },
    { key: "library", label: "Medyadan Seç", icon: <Library className="h-3.5 w-3.5" /> },
    { key: "url", label: "URL ile", icon: <LinkIcon className="h-3.5 w-3.5" /> },
  ];

  return (
    <div className="border rounded-xl overflow-hidden bg-white shadow-sm">
      {/* Tab Bar */}
      <div className="flex border-b bg-gray-50/80">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setMode(t.key)}
            className={cn(
              "flex items-center gap-1.5 px-4 py-2.5 text-xs font-medium transition-colors flex-1 justify-center",
              mode === t.key
                ? "bg-white border-b-2 border-primary text-primary"
                : "text-muted-foreground hover:text-foreground hover:bg-white/60"
            )}
          >
            {t.icon}
            {t.label}
          </button>
        ))}
      </div>

      <div className="p-4">
        {/* ─── URL MODE ─── */}
        {mode === "url" && (
          <div className="space-y-3">
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Görsel URL&apos;si</Label>
              <Input
                placeholder="https://example.com/gorsel.jpg"
                value={urlValue}
                onChange={(e) => setUrlValue(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleAddByUrl()}
                disabled={disabled || loading}
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs text-muted-foreground">Alt Metin (opsiyonel)</Label>
              <Input
                placeholder="Görsel açıklaması..."
                value={altText}
                onChange={(e) => setAltText(e.target.value)}
                disabled={disabled || loading}
              />
            </div>
            <Button
              type="button"
              size="sm"
              onClick={handleAddByUrl}
              disabled={disabled || loading || !urlValue.trim()}
              className="w-full gap-2"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
              Görsel Ekle
            </Button>
          </div>
        )}

        {/* ─── UPLOAD MODE ─── */}
        {mode === "upload" && (
          <div className="space-y-3">
            <div
              onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
              onClick={() => !loading && fileInputRef.current?.click()}
              className={cn(
                "border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all",
                dragOver
                  ? "border-primary bg-primary/5 scale-[1.01]"
                  : "border-gray-200 hover:border-primary/50 hover:bg-gray-50"
              )}
            >
              <div className="flex flex-col items-center gap-2">
                <div className="p-3 rounded-full bg-gray-100">
                  <Upload className="h-6 w-6 text-gray-400" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-700">
                    Dosyaları buraya sürükle veya tıkla
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    JPG, PNG, WebP, GIF · Max 10MB · Çoklu seçim desteklenir
                  </p>
                </div>
              </div>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png,image/webp,image/gif"
              multiple
              className="hidden"
              onChange={(e) => e.target.files && addFiles(e.target.files)}
            />

            {/* Önizleme */}
            {previewFiles.length > 0 && (
              <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                {previewFiles.map((pf, idx) => (
                  <div key={idx} className="relative group aspect-square rounded-lg overflow-hidden border border-gray-200 bg-gray-50">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={pf.preview} alt={pf.file.name} className="h-full w-full object-cover" />
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); removePreview(idx); }}
                      className="absolute top-1 right-1 bg-black/60 rounded-full p-0.5 opacity-0 group-hover:opacity-100 transition-opacity"
                      title="Kaldır"
                    >
                      <X className="h-3 w-3 text-white" />
                    </button>
                    <div className="absolute bottom-0 inset-x-0 bg-black/60 px-1 py-0.5">
                      <p className="text-white text-[8px] truncate">{pf.file.name}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            <Button
              type="button"
              size="sm"
              onClick={handleUploadAll}
              disabled={disabled || loading || previewFiles.length === 0}
              className="w-full gap-2"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
              {previewFiles.length > 0
                ? `${previewFiles.length} Görseli Yükle`
                : "Önce dosya seçin"}
            </Button>
          </div>
        )}

        {/* ─── LIBRARY MODE ─── */}
        {mode === "library" && (
          <div className="flex flex-col items-center justify-center py-8 gap-4">
            <div className="p-4 rounded-full bg-gray-100">
              <ImageIcon className="h-8 w-8 text-gray-400" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium text-gray-700">Medya Kütüphanesi</p>
              <p className="text-xs text-muted-foreground mt-0.5">
                Daha önce yüklenmiş görseller arasından seçin
              </p>
            </div>
            <Button
              type="button"
              variant="outline"
              disabled={disabled || loading}
              onClick={() => setPickerOpen(true)}
              className="gap-2"
            >
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Library className="h-4 w-4" />}
              Kütüphaneyi Aç
            </Button>
          </div>
        )}
      </div>

      <MediaPickerDialog
        open={pickerOpen}
        onClose={() => setPickerOpen(false)}
        onSelect={handleMediaSelect}
      />
    </div>
  );
}
