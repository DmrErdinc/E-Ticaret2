"use client";

import { useState, useTransition } from "react";
import {
  createCategory,
  updateCategory,
  deleteCategory,
  toggleCategoryStatus,
} from "@/actions/admin/category.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import {
  Loader2,
  Plus,
  Pencil,
  Trash2,
  ChevronRight,
  FolderOpen,
  Folder,
  Package,
  ToggleLeft,
  ToggleRight,
  X,
  Save,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import { ImageUploader } from "@/components/admin/image-uploader";

interface Category {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  image: string | null;
  imageAlt: string | null;
  parentId: string | null;
  isActive: boolean;
  sortOrder: number;
  metaTitle: string | null;
  metaDesc: string | null;
  parent: { id: string; name: string } | null;
  _count: { products: number; children: number };
}

interface CategoryManagerProps {
  initialCategories: Category[];
}

interface FormState {
  name: string;
  slug: string;
  description: string;
  image: string;
  imageAlt: string;
  parentId: string;
  isActive: boolean;
  sortOrder: number;
  metaTitle: string;
  metaDesc: string;
}

const DEFAULT_FORM: FormState = {
  name: "",
  slug: "",
  description: "",
  image: "",
  imageAlt: "",
  parentId: "",
  isActive: true,
  sortOrder: 0,
  metaTitle: "",
  metaDesc: "",
};

export function CategoryManager({ initialCategories }: CategoryManagerProps) {
  const [categories, setCategories] = useState<Category[]>(initialCategories);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<FormState>(DEFAULT_FORM);
  const [isPending, startTransition] = useTransition();

  const set = (key: keyof FormState, value: string | boolean | number) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const openCreate = () => {
    setEditingId(null);
    setForm(DEFAULT_FORM);
    setDialogOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditingId(cat.id);
    setForm({
      name: cat.name,
      slug: cat.slug,
      description: cat.description ?? "",
      image: cat.image ?? "",
      imageAlt: cat.imageAlt ?? "",
      parentId: cat.parentId ?? "",
      isActive: cat.isActive,
      sortOrder: cat.sortOrder,
      metaTitle: cat.metaTitle ?? "",
      metaDesc: cat.metaDesc ?? "",
    });
    setDialogOpen(true);
  };

  const handleSave = () => {
    startTransition(async () => {
      const payload = {
        name: form.name,
        slug: form.slug || undefined,
        description: form.description || undefined,
        image: form.image || undefined,
        imageAlt: form.imageAlt || undefined,
        parentId: form.parentId || undefined,
        isActive: form.isActive,
        sortOrder: form.sortOrder,
        metaTitle: form.metaTitle || undefined,
        metaDesc: form.metaDesc || undefined,
      };

      const res = editingId
        ? await updateCategory(editingId, payload)
        : await createCategory(payload);

      if (res.success) {
        toast.success(editingId ? "Kategori güncellendi" : "Kategori oluşturuldu");
        setDialogOpen(false);
        // Sayfayı yenilemek yerine server'dan tekrar çek
        window.location.reload();
      } else {
        toast.error(res.error || "Bir hata oluştu");
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`"${name}" kategorisini silmek istediğinizden emin misiniz?`)) return;
    startTransition(async () => {
      const res = await deleteCategory(id);
      if (res.success) {
        setCategories((prev) => prev.filter((c) => c.id !== id));
        toast.success("Kategori silindi");
      } else {
        toast.error(res.error || "Silinemedi");
      }
    });
  };

  const handleToggle = (id: string) => {
    startTransition(async () => {
      const res = await toggleCategoryStatus(id);
      if (res.success) {
        setCategories((prev) =>
          prev.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c))
        );
        toast.success(res.message);
      } else {
        toast.error(res.error || "Durum değiştirilemedi");
      }
    });
  };

  // Ebeveyn kategorileri (düzenlenen hariç)
  const parentOptions = categories.filter(
    (c) => !c.parentId && c.id !== editingId
  );

  // Root (üst) kategoriler
  const rootCats = categories.filter((c) => !c.parentId);
  const getChildren = (parentId: string) => categories.filter((c) => c.parentId === parentId);

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            Toplam <span className="font-semibold text-foreground">{categories.length}</span> kategori
          </p>
        </div>
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Yeni Kategori
        </Button>
      </div>

      {/* Liste */}
      {categories.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16 text-muted-foreground">
            <Folder className="h-12 w-12 mb-3 opacity-25" />
            <p className="text-sm font-medium">Henüz kategori yok</p>
            <p className="text-xs mt-1">İlk kategoriyi oluşturmak için yukarıdaki butona tıklayın</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-2">
          {rootCats.map((cat) => {
            const children = getChildren(cat.id);
            return (
              <div key={cat.id}>
                <CategoryRow
                  cat={cat}
                  onEdit={openEdit}
                  onDelete={handleDelete}
                  onToggle={handleToggle}
                  isPending={isPending}
                />
                {children.length > 0 && (
                  <div className="ml-8 mt-1 space-y-1 border-l-2 border-gray-100 pl-4">
                    {children.map((child) => (
                      <CategoryRow
                        key={child.id}
                        cat={child}
                        isChild
                        onEdit={openEdit}
                        onDelete={handleDelete}
                        onToggle={handleToggle}
                        isPending={isPending}
                      />
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Form Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{editingId ? "Kategori Düzenle" : "Yeni Kategori"}</DialogTitle>
            <DialogDescription>
              Alanları doldurun ve kaydedin. Slug boş bırakılırsa isimden otomatik üretilir.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 pt-2">
            {/* Temel Bilgiler */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Kategori Adı *</Label>
                <Input
                  value={form.name}
                  onChange={(e) => set("name", e.target.value)}
                  placeholder="Örn: Kadın Giyim"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Slug (URL)</Label>
                <Input
                  value={form.slug}
                  onChange={(e) => set("slug", e.target.value)}
                  placeholder="kadin-giyim (boş = otomatik)"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Üst Kategori</Label>
                <select
                  value={form.parentId}
                  onChange={(e) => set("parentId", e.target.value)}
                  className="w-full h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
                >
                  <option value="">— Üst kategori yok (kök) —</option>
                  {parentOptions.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1.5">
                <Label>Sıralama</Label>
                <Input
                  type="number"
                  value={form.sortOrder}
                  onChange={(e) => set("sortOrder", Number(e.target.value))}
                  min={0}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <Label>Açıklama</Label>
              <Textarea
                value={form.description}
                onChange={(e) => set("description", e.target.value)}
                placeholder="Kategori sayfasında görüntülenecek açıklama..."
                rows={2}
              />
            </div>

            {/* Görsel */}
            <ImageUploader
              label="Kategori Görseli"
              value={form.image}
              onChange={(url) => set("image", url)}
              placeholder="/images/kategori.jpg"
              previewClass="h-20 w-40"
              subDir="categories"
            />

            {/* SEO */}
            <div className="border-t pt-4 space-y-3">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">SEO (opsiyonel)</p>
              <div className="grid grid-cols-1 gap-3">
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
            </div>

            {/* Durum */}
            <div className="flex items-center gap-3 rounded-xl border p-4">
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => set("isActive", v)}
              />
              <div>
                <Label>Kategoriyi Aktif Et</Label>
                <p className="text-xs text-muted-foreground mt-0.5">
                  Pasif kategoriler storefront&apos;ta gösterilmez
                </p>
              </div>
            </div>

            {/* Buttons */}
            <div className="flex justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                disabled={isPending}
                className="gap-2"
              >
                <X className="h-4 w-4" /> İptal
              </Button>
              <Button
                type="button"
                onClick={handleSave}
                disabled={isPending || !form.name.trim()}
                className="gap-2"
              >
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

function CategoryRow({
  cat,
  isChild = false,
  onEdit,
  onDelete,
  onToggle,
  isPending,
}: {
  cat: Category;
  isChild?: boolean;
  onEdit: (c: Category) => void;
  onDelete: (id: string, name: string) => void;
  onToggle: (id: string) => void;
  isPending: boolean;
}) {
  return (
    <div
      className={cn(
        "flex items-center gap-3 rounded-xl border p-3 transition-all",
        cat.isActive ? "bg-white border-gray-100" : "bg-gray-50 border-gray-200 opacity-70"
      )}
    >
      {isChild ? (
        <ChevronRight className="h-4 w-4 text-gray-300 shrink-0" />
      ) : (
        <FolderOpen className="h-4 w-4 text-HİERA-500 shrink-0" />
      )}

      {/* Görsel */}
      {cat.image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={cat.image}
          alt={cat.imageAlt || cat.name}
          className="h-10 w-10 rounded-lg object-cover border border-gray-100 shrink-0"
        />
      ) : (
        <div className="h-10 w-10 rounded-lg bg-gray-100 flex items-center justify-center shrink-0">
          <Folder className="h-5 w-5 text-gray-300" />
        </div>
      )}

      {/* Info */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2">
          <p className="text-sm font-medium truncate">{cat.name}</p>
          {!cat.isActive && (
            <Badge variant="secondary" className="text-xs shrink-0">Pasif</Badge>
          )}
        </div>
        <p className="text-xs text-muted-foreground">
          /{cat.slug} · <Package className="h-3 w-3 inline" /> {cat._count.products} ürün
          {cat._count.children > 0 && ` · ${cat._count.children} alt kategori`}
        </p>
      </div>

      {/* Aksiyonlar */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={() => onToggle(cat.id)}
          disabled={isPending}
          title={cat.isActive ? "Pasif yap" : "Aktif et"}
          className="p-1.5 rounded-lg text-gray-400 hover:text-foreground hover:bg-gray-100 transition-colors"
        >
          {cat.isActive ? (
            <ToggleRight className="h-4 w-4 text-green-500" />
          ) : (
            <ToggleLeft className="h-4 w-4 text-gray-400" />
          )}
        </button>
        <button
          type="button"
          onClick={() => onEdit(cat)}
          disabled={isPending}
          title="Düzenle"
          className="p-1.5 rounded-lg text-gray-400 hover:text-foreground hover:bg-gray-100 transition-colors"
        >
          <Pencil className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => onDelete(cat.id, cat.name)}
          disabled={isPending}
          title="Sil"
          className="p-1.5 rounded-lg text-gray-400 hover:text-red-500 hover:bg-red-50 transition-colors"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
