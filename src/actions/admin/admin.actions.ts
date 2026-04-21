"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { upsertSettings } from "@/lib/settings";
import { revalidatePath, revalidateTag } from "next/cache";
import { UserRole } from "@prisma/client";
import type { ApiResponse } from "@/types";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

function canManageOrders(role: string) {
  return ["SUPER_ADMIN", "ADMIN", "EDITOR"].includes(role);
}

// =============================================
// SİPARİŞ DURUMU GÜNCELLE
// =============================================
export async function updateOrderStatus(
  orderId: string,
  status: string,
  note?: string,
  trackingNumber?: string,
  cargoCompany?: string,
  trackingUrl?: string
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !canManageOrders(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  // Mevcut sipariş verilerini al
  const currentOrder = await prisma.order.findUnique({
    where: { id: orderId },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" }, take: 1 },
    },
  });

  if (!currentOrder) return { success: false, error: "Sipariş bulunamadı" };

  const previousStatus = currentOrder.status;

  await prisma.$transaction(async (tx) => {
    // Sipariş durumunu güncelle
    const orderUpdateData: Record<string, unknown> = {
      status: status as never,
      ...(trackingNumber && { trackingNumber }),
    };

    // Ödeme alındı veya teslim edildi → otomatik ödeme durumu
    if (status === "PAYMENT_RECEIVED" || status === "DELIVERED") {
      orderUpdateData.paymentStatus = "PAID";
    }

    await tx.order.update({
      where: { id: orderId },
      data: orderUpdateData,
    });

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: status as never,
        note: note || `Durum güncellendi: ${status}`,
      },
    });

    // Ödeme alındı → payment kaydını güncelle
    if (status === "PAYMENT_RECEIVED") {
      await tx.payment.updateMany({
        where: { orderId, status: { not: "PAID" } },
        data: { status: "PAID", paidAt: new Date() },
      });
    }

    // Kargoya verildi ise shipment kaydı oluştur
    if (status === "SHIPPED" && trackingNumber) {
      await tx.shipment.create({
        data: {
          orderId,
          carrier: cargoCompany || null,
          trackingNumber,
          trackingUrl: trackingUrl || null,
          shippedAt: new Date(),
        },
      });
    }

    // Teslim edildi ise shipment güncelle
    if (status === "DELIVERED") {
      await tx.shipment.updateMany({
        where: { orderId, deliveredAt: null },
        data: { deliveredAt: new Date() },
      });
    }

    // ─── Stok Geri İadesi (İdempotent) ───────────────────────────────────
    // İptal veya iade edilirken, eğer stok daha önce düşülmüşse geri ekle.
    // İdempotency: önceki statusHistory'de bu geçiş zaten yapılmışsa atlat.
    const isMovingToCancelled = status === "CANCELLED" && previousStatus !== "CANCELLED";
    const isMovingToReturned = status === "RETURNED" && previousStatus !== "RETURNED";

    if (isMovingToCancelled || isMovingToReturned) {
      // Kredi kartı siparişlerinde stok Shopier callback'te düşüldü.
      // Havale/kapıda ödemede sipariş oluşturulurken düşüldü.
      // Her iki durumda da geri ekle (PAYMENT_PENDING'den iptal → kredi kartı stok düşmedi, zaten 0 etki).
      const stockWasDeducted =
        currentOrder.paymentMethod === "BANK_TRANSFER" ||
        currentOrder.paymentMethod === "CASH_ON_DELIVERY" ||
        // Shopier ödemesi başarıyla tamamlandıysa (PAID) stok düşmüştü
        currentOrder.paymentStatus === "PAID";

      if (stockWasDeducted) {
        for (const item of currentOrder.items) {
          if (item.variantId) {
            await tx.productVariant.update({
              where: { id: item.variantId },
              data: { stock: { increment: item.quantity } },
            });
          } else {
            await tx.product.update({
              where: { id: item.productId },
              data: { stock: { increment: item.quantity } },
            });
          }
        }

        // Stok iade notunu history'e ekle
        await tx.orderStatusHistory.create({
          data: {
            orderId,
            status: status as never,
            note: `Stok iade edildi (${currentOrder.items.length} kalem)`,
          },
        });
      }
    }
  });

  // Kargo maili gönder
  if (status === "SHIPPED") {
    try {
      const order = await prisma.order.findUnique({
        where: { id: orderId },
        include: { user: true },
      });
      if (order?.user?.email) {
        const { sendShippingNotificationEmail } = await import("@/lib/email");
        await sendShippingNotificationEmail(
          order.user.email,
          order.orderNumber,
          trackingNumber
        );
      }
    } catch {
      console.error("Shipping notification email failed");
    }
  }

  revalidatePath("/admin/siparisler");
  revalidatePath(`/admin/siparisler/${orderId}`);

  return { success: true, message: "Sipariş durumu güncellendi" };
}


// =============================================
// ÖDEME DURUMU GÜNCELLE (Havale/EFT için)
// =============================================
export async function confirmBankPayment(orderId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.$transaction(async (tx) => {
    const order = await tx.order.findUnique({
      where: { id: orderId },
      select: { total: true, payments: { select: { id: true } } },
    });

    await tx.order.update({
      where: { id: orderId },
      data: {
        status: "PAYMENT_RECEIVED",
        paymentStatus: "PAID",
      },
    });

    // Mevcut payment kaydını güncelle veya yeni oluştur
    if (order && order.payments.length > 0) {
      await tx.payment.updateMany({
        where: { orderId },
        data: { status: "PAID", paidAt: new Date() },
      });
    } else if (order) {
      await tx.payment.create({
        data: {
          orderId,
          method: "BANK_TRANSFER",
          status: "PAID",
          amount: order.total,
          paidAt: new Date(),
        },
      });
    }

    await tx.orderStatusHistory.create({
      data: {
        orderId,
        status: "PAYMENT_RECEIVED",
        note: "Havale/EFT ödemesi admin tarafından onaylandı",
      },
    });
  });

  revalidatePath("/admin/siparisler");
  revalidatePath(`/admin/siparisler/${orderId}`);
  return { success: true, message: "Ödeme onaylandı" };
}


// =============================================
// SİTE AYARLARI GÜNCELLE
// =============================================
export async function updateSiteSettings(
  settings: Record<string, string>
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await upsertSettings(settings);

  revalidateTag("settings");
  revalidatePath("/");
  revalidatePath("/admin/ayarlar");

  return { success: true, message: "Ayarlar kaydedildi" };
}

// =============================================
// BANNER CRUD
// =============================================
export async function createBanner(data: {
  title?: string;
  subtitle?: string;
  description?: string;
  imageUrl: string;
  mobileImageUrl?: string;
  linkUrl?: string;
  buttonText?: string;
  position: string;
  isActive?: boolean;
  sortOrder?: number;
}): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.banner.create({ data: data as never });

  revalidatePath("/admin/bannerlar");
  revalidatePath("/");

  return { success: true, message: "Banner oluşturuldu" };
}

export async function updateBanner(
  bannerId: string,
  data: Partial<{
    title: string;
    subtitle: string;
    description: string;
    imageUrl: string;
    linkUrl: string;
    buttonText: string;
    isActive: boolean;
    sortOrder: number;
  }>
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.banner.update({ where: { id: bannerId }, data });

  revalidatePath("/admin/bannerlar");
  revalidatePath("/");

  return { success: true, message: "Banner güncellendi" };
}

export async function deleteBanner(bannerId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.banner.delete({ where: { id: bannerId } });

  revalidatePath("/admin/bannerlar");
  revalidatePath("/");

  return { success: true, message: "Banner silindi" };
}

// =============================================
// ANA SAYFA BÖLÜM GÜNCELLE
// =============================================
export async function updateHomepageSection(
  sectionId: string,
  data: {
    title?: string;
    subtitle?: string;
    content?: object;
    isActive?: boolean;
    sortOrder?: number;
  }
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.homepageSection.update({
    where: { id: sectionId },
    data,
  });

  revalidatePath("/");
  revalidatePath("/admin/anasayfa");

  return { success: true, message: "Bölüm güncellendi" };
}

// =============================================
// STATİK SAYFA GÜNCELLE
// =============================================
export async function updateStaticPage(
  slug: string,
  data: {
    title: string;
    content: string;
    metaTitle?: string;
    metaDesc?: string;
    isActive?: boolean;
  }
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return { success: false, error: "Yetkisiz erişim" };
  }

  await prisma.staticPage.upsert({
    where: { slug },
    update: data,
    create: { slug, ...data },
  });

  revalidatePath(`/${slug}`);
  revalidatePath("/admin/sayfalar");

  return { success: true, message: "Sayfa güncellendi" };
}

// =============================================
// KULLANICI ROLÜ GÜNCELLE
// =============================================
export async function updateUserRole(
  userId: string,
  role: UserRole
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id || session.user.role !== UserRole.SUPER_ADMIN) {
    return { success: false, error: "Sadece Super Admin rol değiştirebilir" };
  }

  await prisma.user.update({
    where: { id: userId },
    data: { role },
  });

  await prisma.auditLog.create({
    data: {
      userId: session.user.id,
      action: "UPDATE_ROLE",
      entity: "User",
      entityId: userId,
      newData: { role },
    },
  });

  revalidatePath("/admin/kullanicilar");
  return { success: true, message: "Kullanıcı rolü güncellendi" };
}

// =============================================
// DASHBOARD İSTATİSTİKLER
// =============================================
export async function getDashboardStats() {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) return null;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [
    totalRevenue,
    totalOrders,
    pendingOrders,
    todayOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    recentOrders,
    topProducts,
  ] = await prisma.$transaction([
    prisma.order.aggregate({
      where: { status: "DELIVERED" },
      _sum: { total: true },
    }),
    prisma.order.count(),
    prisma.order.count({
      where: { status: { in: ["PENDING", "PAYMENT_PENDING"] } },
    }),
    prisma.order.count({ where: { createdAt: { gte: today } } }),
    prisma.user.count({ where: { role: "CUSTOMER" } }),
    prisma.product.count({ where: { isActive: true } }),
    prisma.product.count({
      where: {
        isActive: true,
        hasVariants: false,
        stock: { lte: 5 },
      },
    }),
    prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: "desc" },
      include: { user: { select: { name: true, email: true } } },
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      _sum: { quantity: true },
      orderBy: { _sum: { quantity: "desc" } },
      take: 5,
    }),
  ]);

  return {
    totalRevenue: Number(totalRevenue._sum.total ?? 0),
    totalOrders,
    pendingOrders,
    todayOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    recentOrders,
    topProducts,
  };
}
