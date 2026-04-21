"use client";

import { useState, useTransition } from "react";
import {
  createBlogPost,
  updateBlogPost,
  deleteBlogPost,
  toggleBlogPostPublish,
} from "@/actions/admin/blog.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2, Plus, Pencil, Trash2, Eye, EyeOff, BookOpen, X, Save,
  Calendar, BarChart2,
} from "lucide-react";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { ImageUploader } from "@/components/admin/image-uploader";

interface BlogPost {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  content: string;
  coverImage: string | null;
  categoryId: string | null;
  isPublished: boolean;
  publishedAt: Date | null;
  viewCount: number;
  metaTitle: string | null;
  metaDesc: string | null;
  createdAt: Date;
  category: { id: string; name: string } | null;
}

interface BlogCategory {
  id: string;
  name: string;
  slug: string;
}

interface BlogManagerProps {
  initialPosts: BlogPost[];
  categories: BlogCategory[];
}

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  content: string;
  coverImage: string;
  categoryId: string;
  isPublished: boolean;
  metaTitle: string;
  metaDesc: string;
}

const DEFAULT_FORM: FormState = {
  title: "", slug: "", excerpt: "", content: "",
  coverImage: "", categoryId: "", isPublished: false,
  metaTitle: "", metaDesc: "",
};

export function BlogManager({ initialPosts, categories }: BlogManagerProps) {
  const [posts, setPosts] = useState<BlogPost[]>(initialPosts);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [isPending, startTransition] = useTransition();

  const set = (key: keyof FormState, value: string | boolean) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const openCreate = () => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setDialogOpen(true);
  };

  const openEdit = (post: BlogPost) => {
    setEditingId(post.id);
    setForm({
      title: post.title,
      slug: post.slug,
      excerpt: post.excerpt ?? "",
      content: post.content,
      coverImage: post.coverImage ?? "",
      categoryId: post.categoryId ?? "",
      isPublished: post.isPublished,
      metaTitle: post.metaTitle ?? "",
      metaDesc: post.metaDesc ?? "",
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    if (!form.title.trim() || !form.content.trim()) {
      toast.error("Başlık ve içerik zorunlu"); return;
    }
    startTransition(async () => {
      const payload = { ...form, slug: form.slug || undefined, categoryId: form.categoryId || undefined };
      const res = editingId
        ? await updateBlogPost(editingId, payload)
        : await createBlogPost(payload);

      if (res.success) {
        toast.success(editingId ? "Yazı güncellendi" : "Yazı oluşturuldu");
        setDialogOpen(false);
        window.location.reload();
      } else {
        toast.error(res.error || "Hata oluştu");
      }
    });
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`"${title}" yazısını silmek istediğinizden emin misiniz?`)) return;
    startTransition(async () => {
      const res = await deleteBlogPost(id);
      if (res.success) {
        setPosts((prev) => prev.filter((p) => p.id !== id));
        toast.success("Yazı silindi");
      } else {
        toast.error(res.error || "Silinemedi");
      }
    });
  };

  const handleTogglePublish = (id: string) => {
    startTransition(async () => {
      const res = await toggleBlogPostPublish(id);
      if (res.success) {
        setPosts((prev) =>
          prev.map((p) =>
            p.id === id ? { ...p, isPublished: !p.isPublished, publishedAt: !p.isPublished ? new Date() : null } : p
          )
        );
        toast.success(res.message);
      } else {
        toast.error(res.error || "Hata oluştu");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          <span className="font-semibold text-foreground">{posts.filter((p) => p.isPublished).length}</span> yayında,{" "}
          <span className="font-semibold text-foreground">{posts.filter((p) => !p.isPublished).length}</span> taslak
        </p>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" /> Yeni Yazı
        </Button>
      </div>

      {/* Liste */}
      {posts.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <BookOpen className="h-12 w-12 mb-3 opacity-25" />
            <p className="text-sm font-medium">Henüz blog yazısı yok</p>
            <p className="text-xs mt-1">Yeni bir yazı oluşturmak için yukarıdaki butona tıklayın</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {posts.map((post) => (
            <div
              key={post.id}
              className="flex items-center gap-3 rounded-xl border border-gray-100 bg-white p-4 hover:border-gray-200 transition-all"
            >
              {/* Cover image */}
              {post.coverImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={post.coverImage}
                  alt={post.title}
                  className="h-14 w-20 rounded-lg object-cover border border-gray-100 shrink-0"
                />
              ) : (
                <div className="h-14 w-20 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
                  <BookOpen className="h-6 w-6 text-gray-300" />
                </div>
              )}

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <p className="text-sm font-medium truncate">{post.title}</p>
                  <Badge
                    variant={post.isPublished ? "success" : "secondary"}
                    className="text-xs shrink-0"
                  >
                    {post.isPublished ? "Yayında" : "Taslak"}
                  </Badge>
                  {post.category && (
                    <Badge variant="outline" className="text-xs shrink-0">
                      {post.category.name}
                    </Badge>
                  )}
                </div>
                <div className="flex items-center gap-3 text-xs text-muted-foreground">
                  <span className="flex items-center gap-1">
                    <Calendar className="h-3 w-3" />
                    {new Date(post.createdAt).toLocaleDateString("tr-TR")}
                  </span>
                  <span className="flex items-center gap-1">
                    <BarChart2 className="h-3 w-3" />
                    {post.viewCount} görüntülenme
                  </span>
                  <span>/{post.slug}</span>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => handleTogglePublish(post.id)}
                  disabled={isPending}
                  title={post.isPublished ? "Taslağa al" : "Yayınla"}
                  className="p-1.5 rounded-lg text-gray-400 hover:text-foreground hover:bg-gray-100 transition-colors"
                >
                  {post.isPublished ? (
                    <EyeOff className="h-4 w-4 text-amber-500" />
                  ) : (
                    <Eye className="h-4 w-4 text-green-500" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(post)}
                  disabled={isPending}
                  title="Düzenle"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-foreground hover:bg-gray-100 transition-colors"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleDelete(post.id, post.title)}
                  disabled={isPending}
                  title="Sil"
                  className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Yazıyı Düzenle" : "Yeni Blog Yazısı"}</DialogTitle>
            <DialogDescription>
              İçeriği doldurun ve yayınlamaya hazır olduğunuzda kaydedin.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Başlık *</Label>
                <Input
                  value={form.title}
                  onChange={(e) => set("title", e.target.value)}
                  placeholder="Blog yazısı başlığı"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Slug (URL)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder="blog-yazisi-basligi (boş = otomatik)"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Kategori</Label>
                <select
                  value={form.categoryId}
                  onChange={(e) => set("categoryId", e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">— Kategorisiz —</option>
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-3 rounded-xl border p-3 mt-auto">
                <Switch
                  checked={form.isPublished}
                  onCheckedChange={(v) => set("isPublished", v)}
                />
                <Label>Yayınla</Label>
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Özet</Label>
              <Textarea
                value={form.excerpt}
                onChange={(e) => set("excerpt", e.target.value)}
                placeholder="Yazının kısa özeti (blog listesinde gösterilir)..."
                rows={2}
              />
            </div>

            <div className="space-y-1.5">
              <Label>İçerik *</Label>
              <Textarea
                value={form.content}
                onChange={(e) => set("content", e.target.value)}
                placeholder="Blog yazısının tam içeriği (HTML desteklenir)..."
                rows={12}
                className="font-mono text-sm"
              />
            </div>

            <ImageUploader
              label="Kapak Görseli"
              value={form.coverImage}
              onChange={(url) => set("coverImage", url)}
              placeholder="https://..."
              previewClass="h-28 w-full object-cover"
              subDir="blog"
            />

            {/* SEO */}
            <div className="border-t pt-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">SEO (opsiyonel)</p>
              <div className="space-y-1.5">
                <Label>Meta Başlık</Label>
                <Input
                  value={form.metaTitle}
                  onChange={(e) => set("metaTitle", e.target.value)}
                  placeholder="Google'da görünecek başlık"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Meta Açıklama</Label>
                <Textarea
                  value={form.metaDesc}
                  onChange={(e) => set("metaDesc", e.target.value)}
                  placeholder="Google'da görünecek açıklama (max 160 karakter)"
                  rows={2}
                />
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <Button type="button" variant="outline" onClick={() => setDialogOpen(false)} disabled={isPending} className="gap-2">
                <X className="h-4 w-4" /> İptal
              </Button>
              <Button type="button" onClick={handleSave} disabled={isPending || !form.title.trim()} className="gap-2">
                {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                {editingId ? "Güncelle" : "Oluştur"}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
