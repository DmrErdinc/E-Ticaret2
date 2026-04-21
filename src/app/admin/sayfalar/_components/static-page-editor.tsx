"use client";

import { useState, useTransition } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { updateStaticPage } from "@/actions/admin/admin.actions";
import { Loader2, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";

interface Props {
  slug: string;
  initialData: {
    title: string;
    content: string;
    metaTitle?: string;
    metaDesc?: string;
    isActive: boolean;
  };
}

export function StaticPageEditor({ slug, initialData }: Props) {
  const [form, setForm] = useState(initialData);
  const [isPending, startTransition] = useTransition();
  const router = useRouter();

  const handleSave = () => {
    startTransition(async () => {
      const res = await updateStaticPage(slug, {
        title: form.title,
        content: form.content,
        metaTitle: form.metaTitle,
        metaDesc: form.metaDesc,
        isActive: form.isActive,
      });
      if (res.success) {
        toast.success("Sayfa kaydedildi");
        router.refresh();
      } else {
        toast.error(res.error || "Hata oluştu");
      }
    });
  };

  return (
    <div className="space-y-6">
      <Link href="/admin/sayfalar">
        <Button variant="ghost" size="sm" className="gap-1.5 text-gray-500">
          <ArrowLeft className="h-4 w-4" />
          Sayfalara Dön
        </Button>
      </Link>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="page-title">Sayfa Başlığı</Label>
            <Input
              id="page-title"
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="page-content">İçerik (HTML desteklenir)</Label>
            <Textarea
              id="page-content"
              value={form.content}
              onChange={(e) => setForm((f) => ({ ...f, content: e.target.value }))}
              rows={20}
              className="font-mono text-sm"
              placeholder="<p>İçerik buraya...</p>"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="pt-6 space-y-4">
          <h3 className="text-sm font-semibold text-gray-700">SEO Ayarları</h3>
          <div className="space-y-1.5">
            <Label htmlFor="meta-title">Meta Başlık</Label>
            <Input
              id="meta-title"
              value={form.metaTitle ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, metaTitle: e.target.value }))}
              placeholder="Google&apos;da görünecek başlık"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="meta-desc">Meta Açıklama</Label>
            <Textarea
              id="meta-desc"
              value={form.metaDesc ?? ""}
              onChange={(e) => setForm((f) => ({ ...f, metaDesc: e.target.value }))}
              rows={3}
              placeholder="Google&apos;da görünecek açıklama (max 160 karakter)"
            />
          </div>
          <div className="flex items-center gap-2">
            <Switch
              checked={form.isActive}
              onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
            />
            <Label>Yayında (site üzerinde görünür)</Label>
          </div>
        </CardContent>
      </Card>

      <div className="flex justify-end">
        <Button onClick={handleSave} disabled={isPending} className="gap-2 px-8">
          {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
          Kaydet
        </Button>
      </div>
    </div>
  );
}
