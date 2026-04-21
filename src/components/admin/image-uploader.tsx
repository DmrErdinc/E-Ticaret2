"use client";

import { useRef, useState } from "react";
import { Loader2, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface ImageUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  previewClass?: string;
  hint?: string;
  subDir?: string;
}

export function ImageUploader({
  label,
  value,
  onChange,
  placeholder = "https:// veya /images/...",
  previewClass = "h-12 w-32",
  hint,
  subDir = "general",
}: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("files", file);
      fd.append("subDir", subDir);

      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();

      if (data.success && data.files?.[0]?.url) {
        onChange(data.files[0].url);
        toast.success("Görsel yüklendi");
      } else {
        toast.error(data.error || "Yükleme başarısız");
      }
    } catch {
      toast.error("Yükleme sırasında hata oluştu");
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>

      {/* URL input + yükle butonu */}
      <div className="flex gap-2">
        <Input
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={placeholder}
          className="flex-1"
        />
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="shrink-0 gap-1.5 px-3"
          onClick={() => fileRef.current?.click()}
          disabled={uploading}
          title="Dosyadan yükle"
        >
          {uploading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Upload className="h-4 w-4" />
          )}
          <span className="hidden sm:inline">Yükle</span>
        </Button>
      </div>

      {/* Gizli file input */}
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileChange}
      />

      {/* Önizleme */}
      {value && (
        <div className={cn("relative rounded border border-gray-100 overflow-hidden bg-gray-50", previewClass)}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value.startsWith("/") ? value : value}
            alt="Önizleme"
            className="h-full w-full object-contain"
            onError={(e) => { (e.target as HTMLImageElement).style.opacity = "0.3"; }}
          />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-1 right-1 h-5 w-5 flex items-center justify-center rounded-full bg-white/80 hover:bg-white shadow-sm border border-gray-200 text-gray-500 hover:text-red-500 transition-colors"
            title="Kaldır"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}

      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
