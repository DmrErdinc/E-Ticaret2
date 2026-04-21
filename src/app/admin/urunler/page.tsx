import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { getAdminProducts } from "@/actions/admin/product.actions";
import { formatCurrency, getImageUrl } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Plus, Search, Filter, Eye, Pencil, Trash2 } from "lucide-react";
import { DeleteProductButton } from "./_components/delete-product-button";

export const metadata: Metadata = { title: "Ürünler — Admin" };

interface Props {
  searchParams: { page?: string; search?: string; categoryId?: string; lowStock?: string };
}

export default async function AdminProductsPage({ searchParams }: Props) {
  const page = Number(searchParams.page || 1);
  const search = searchParams.search;
  const categoryId = searchParams.categoryId;
  const isLowStock = searchParams.lowStock === "true";

  const result = await getAdminProducts({
    page,
    pageSize: 20,
    search,
    categoryId,
    isActive: undefined,
  });

  if (!result) return null;

  const { products, total, totalPages } = result;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Ürünler</h1>
          <p className="text-sm text-gray-500">{total} ürün listeleniyor</p>
        </div>
        <Link href="/admin/urunler/yeni">
          <Button variant="HİERA" className="gap-2">
            <Plus className="h-4 w-4" />
            Yeni Ürün
          </Button>
        </Link>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-4 pb-4">
          <form className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-2.5 h-4 w-4 text-gray-400" />
              <input
                name="search"
                defaultValue={search}
                placeholder="Ürün adı veya SKU ile ara..."
                className="w-full pl-9 pr-3 py-2 border border-input rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
            </div>
            <Button type="submit" variant="outline" className="gap-2">
              <Filter className="h-4 w-4" />
              Filtrele
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Products table */}
      <Card>
        <CardContent className="pt-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="py-4 text-left text-xs font-medium text-gray-500 pl-4">Ürün</th>
                  <th className="py-4 text-left text-xs font-medium text-gray-500">SKU</th>
                  <th className="py-4 text-left text-xs font-medium text-gray-500">Kategori</th>
                  <th className="py-4 text-left text-xs font-medium text-gray-500">Fiyat</th>
                  <th className="py-4 text-left text-xs font-medium text-gray-500">Stok</th>
                  <th className="py-4 text-left text-xs font-medium text-gray-500">Durum</th>
                  <th className="py-4 text-right text-xs font-medium text-gray-500 pr-4">İşlemler</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const coverImage = product.images[0];
                  const totalStock = product.hasVariants
                    ? product.variants.reduce((s, v) => s + v.stock, 0)
                    : product.stock;

                  return (
                    <tr key={product.id} className="border-b border-gray-50 hover:bg-gray-50 transition-colors group">
                      <td className="py-3 pl-4">
                        <div className="flex items-center gap-3">
                          <div className="relative h-12 w-10 shrink-0 overflow-hidden rounded-md border border-gray-100 bg-gray-50">
                            {coverImage ? (
                              <Image
                                src={getImageUrl(coverImage.url)}
                                alt={product.name}
                                fill
                                className="object-cover"
                                sizes="40px"
                              />
                            ) : (
                              <div className="flex h-full items-center justify-center">
                                <span className="text-xs text-gray-300">?</span>
                              </div>
                            )}
                          </div>
                          <div>
                            <p className="font-medium text-gray-900 line-clamp-1">{product.name}</p>
                            <p className="text-xs text-gray-400">
                              {product._count.orderItems} satış
                              {product.isNew && (
                                <span className="ml-2 text-[10px] px-1.5 py-0.5 bg-HİERA-100 text-HİERA-700 rounded">Yeni</span>
                              )}
                              {product.isBestSeller && (
                                <span className="ml-1.5 text-[10px] px-1.5 py-0.5 bg-gold-100 text-gold-700 rounded">Çok Satan</span>
                              )}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 font-mono text-xs text-gray-500">{product.sku}</td>
                      <td className="py-3 text-gray-600 text-xs">{product.category?.name ?? "—"}</td>
                      <td className="py-3">
                        <div>
                          <p className="font-medium">{formatCurrency(Number(product.price))}</p>
                          {product.discountPrice && (
                            <p className="text-xs text-red-500">{formatCurrency(Number(product.discountPrice))}</p>
                          )}
                        </div>
                      </td>
                      <td className="py-3">
                        <span className={`text-sm font-medium ${totalStock === 0 ? "text-red-500" : totalStock <= 5 ? "text-yellow-500" : "text-gray-900"}`}>
                          {totalStock}
                        </span>
                        {product.hasVariants && <span className="ml-1 text-xs text-gray-400">(varyant)</span>}
                      </td>
                      <td className="py-3">
                        <Badge variant={product.isActive ? "success" : "secondary"} className="text-xs">
                          {product.isActive ? "Aktif" : "Pasif"}
                        </Badge>
                      </td>
                      <td className="py-3 pr-4">
                        <div className="flex items-center justify-end gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                          <Link href={`/urun/${product.slug}`} target="_blank">
                            <Button size="icon" variant="ghost" className="h-7 w-7" title="Ürünü Gör">
                              <Eye className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                          <Link href={`/admin/urunler/${product.id}/duzenle`}>
                            <Button size="icon" variant="ghost" className="h-7 w-7" title="Düzenle">
                              <Pencil className="h-3.5 w-3.5" />
                            </Button>
                          </Link>
                          <DeleteProductButton productId={product.id} productName={product.name} />
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {products.length === 0 && (
              <div className="py-16 text-center">
                <p className="text-muted-foreground mb-4">Henüz ürün eklenmemiş</p>
                <Link href="/admin/urunler/yeni">
                  <Button variant="HİERA">İlk Ürünü Ekle</Button>
                </Link>
              </div>
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-2">
              <p className="text-xs text-gray-500">
                {total} üründen {Math.min((page - 1) * 20 + 1, total)}–{Math.min(page * 20, total)} gösteriliyor
              </p>
              <div className="flex gap-2">
                {page > 1 && (
                  <Link href={`/admin/urunler?page=${page - 1}${search ? `&search=${search}` : ""}`}>
                    <Button variant="outline" size="sm">← Önceki</Button>
                  </Link>
                )}
                {page < totalPages && (
                  <Link href={`/admin/urunler?page=${page + 1}${search ? `&search=${search}` : ""}`}>
                    <Button variant="outline" size="sm">Sonraki →</Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
