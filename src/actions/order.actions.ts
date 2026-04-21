"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { CheckoutSchema } from "@/validations";
import { generateOrderNumber } from "@/lib/utils";
import { revalidatePath } from "next/cache";
import { getSetting } from "@/lib/settings";
import { SETTING_KEYS } from "@/lib/settings";
import {
  sendOrderConfirmationEmail,
} from "@/lib/email";
import type { ApiResponse } from "@/types";
import type { PaymentMethod } from "@prisma/client";
import type { CartItemInput } from "@/validations";

// =============================================
// SİPARİŞ OLUŞTUR
// =============================================
export async function createOrder(input: {
  shippingAddressId: string;
  billingAddressId?: string;
  paymentMethod: string;
  couponCode?: string;
  customerNote?: string;
  useSameAddressForBilling?: boolean;
  cartItems: CartItemInput[];
}): Promise<ApiResponse<{ orderNumber: string; orderId: string }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  const parsed = CheckoutSchema.safeParse(input);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const userId = session.user.id;

  // Client'tan gelen sepet öğeleri
  const cartItems = parsed.data.cartItems;

  if (!cartItems || cartItems.length === 0) {
    return { success: false, error: "Sepetiniz boş" };
  }

  // Stok & fiyat doğrulaması için DB'den ürünleri çek
  const productIds = Array.from(new Set(cartItems.map((i) => i.productId)));
  const variantIds = cartItems.map((i) => i.variantId).filter(Boolean) as string[];

  const [dbProducts, dbVariants] = await Promise.all([
    prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { images: { where: { isCover: true }, take: 1 } },
    }),
    variantIds.length > 0
      ? prisma.productVariant.findMany({ where: { id: { in: variantIds } } })
      : Promise.resolve([]),
  ]);

  // Stok kontrolü
  for (const item of cartItems) {
    if (item.variantId) {
      const variant = dbVariants.find((v) => v.id === item.variantId);
      if (!variant || variant.stock < item.quantity) {
        return {
          success: false,
          error: `"${item.name}${item.variantName ? " - " + item.variantName : ""}" için yeterli stok yok`,
        };
      }
    } else {
      const product = dbProducts.find((p) => p.id === item.productId);
      if (!product || product.stock < item.quantity) {
        return {
          success: false,
          error: `"${item.name}" için yeterli stok yok`,
        };
      }
    }
  }

  // Fiyat hesaplama — DB'den gelen fiyatlar kullanılır (client trust yok)
  // unitPriceMap: { "productId|variantId" veya "productId" → gerçek fiyat }
  const unitPriceMap = new Map<string, number>();
  let subtotal = 0;

  for (const item of cartItems) {
    const dbProduct = dbProducts.find((p) => p.id === item.productId);
    const dbVariant = item.variantId ? dbVariants.find((v) => v.id === item.variantId) : null;

    let unitPrice: number;
    if (dbVariant) {
      const basePrice = dbProduct?.discountPrice
        ? Number(dbProduct.discountPrice)
        : Number(dbProduct?.price ?? 0);
      unitPrice = basePrice + Number(dbVariant.priceDiff ?? 0);
    } else {
      unitPrice = dbProduct?.discountPrice
        ? Number(dbProduct.discountPrice)
        : Number(dbProduct?.price ?? 0);
    }

    // Map'e yaz — sonra orderItems create'te kullanılacak
    const key = item.variantId ? `${item.productId}|${item.variantId}` : item.productId;
    unitPriceMap.set(key, unitPrice);

    subtotal += unitPrice * item.quantity;
  }

  // Kargo ücreti
  const shippingFee = Number(
    (await getSetting(SETTING_KEYS.SHIPPING_FEE)) ?? "0"
  );
  const freeShippingLimit = Number(
    (await getSetting(SETTING_KEYS.FREE_SHIPPING_LIMIT)) ?? "0"
  );
  const shippingAmount =
    freeShippingLimit > 0 && subtotal >= freeShippingLimit ? 0 : shippingFee;

  // Kapıda ödeme ücreti
  const codFee = Number(
    (await getSetting(SETTING_KEYS.COD_FEE)) ?? "50"
  );
  const codAmount =
    parsed.data.paymentMethod === "CASH_ON_DELIVERY" ? codFee : 0;

  // Kupon indirimi
  let couponDiscount = 0;
  let coupon = null;
  if (parsed.data.couponCode) {
    // Uppercase normalize — küçük harfle girilmiş kuponlar da çalışsın
    const normalizedCode = parsed.data.couponCode.toUpperCase();

    coupon = await prisma.coupon.findFirst({
      where: {
        code: normalizedCode,
        isActive: true,
        OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
      },
    });

    if (!coupon) {
      return { success: false, error: "Geçersiz veya süresi dolmuş kupon kodu" };
    }

    // maxUsage race condition koruması — sipariş anında tekrar kontrol
    if (coupon.maxUsage !== null && coupon.currentUsage >= coupon.maxUsage) {
      return { success: false, error: "Bu kuponun kullanım limiti dolmuş" };
    }

    if (coupon.minOrderAmount && subtotal < Number(coupon.minOrderAmount)) {
      return {
        success: false,
        error: `Bu kupon için minimum sipariş tutarı ${coupon.minOrderAmount} ₺`,
      };
    }

    if (coupon.discountType === "PERCENTAGE") {
      couponDiscount = (subtotal * Number(coupon.discountValue)) / 100;
    } else {
      couponDiscount = Number(coupon.discountValue);
    }
  }

  // Havale/EFT indirimi — admin panelinden gelen ayarları kullan
  // Bu indirim frontend'de de gösterilmeli — DB'den çekilmeli
  const bankTransferDiscountPercent = Number(
    (await getSetting("bank_transfer_discount_percent")) ?? "0"
  );
  const bankTransferDiscountFixed = Number(
    (await getSetting("bank_transfer_discount_fixed")) ?? "0"
  );
  let bankTransferDiscount = 0;
  if (parsed.data.paymentMethod === "BANK_TRANSFER") {
    if (bankTransferDiscountPercent > 0) {
      bankTransferDiscount = Math.round((subtotal * bankTransferDiscountPercent) / 100 * 100) / 100;
    } else if (bankTransferDiscountFixed > 0) {
      bankTransferDiscount = bankTransferDiscountFixed;
    }
  }

  const discountAmount = couponDiscount + bankTransferDiscount;

  const total = Math.max(0, subtotal - discountAmount + shippingAmount + codAmount);

  // Adres snapshot
  const shippingAddress = await prisma.address.findFirst({
    where: { id: parsed.data.shippingAddressId, userId },
    include: { province: true, district: true, neighborhood: true },
  });

  if (!shippingAddress) {
    return { success: false, error: "Teslimat adresi bulunamadı" };
  }

  const billingAddressId = parsed.data.useSameAddressForBilling
    ? parsed.data.shippingAddressId
    : parsed.data.billingAddressId;

  const orderNumber = generateOrderNumber();

  // Sipariş durumu
  // Kredi kartı → PAYMENT_PENDING (Shopier callback'te PAYMENT_RECEIVED yapılır)
  // Havale → PAYMENT_PENDING
  // Kapıda → PENDING
  let orderStatus: "PENDING" | "PAYMENT_PENDING" = "PENDING";
  if (parsed.data.paymentMethod === "BANK_TRANSFER" || parsed.data.paymentMethod === "CREDIT_CARD") {
    orderStatus = "PAYMENT_PENDING";
  }

  // Transaction: sipariş oluştur + stok düş + kupon güncelle
  const order = await prisma.$transaction(async (tx) => {
    const newOrder = await tx.order.create({
      data: {
        orderNumber,
        userId,
        shippingAddressId: parsed.data.shippingAddressId,
        billingAddressId: billingAddressId ?? parsed.data.shippingAddressId,
        shippingAddressJson: shippingAddress,
        status: orderStatus,
        paymentStatus: "PENDING",
        paymentMethod: parsed.data.paymentMethod as PaymentMethod,
        couponId: coupon?.id,
        couponCode: coupon?.code ? coupon.code.toUpperCase() : undefined,
        subtotal,
        discountAmount,   // coupon + bankTransfer indirimlerinin toplamı
        shippingAmount,
        codAmount,
        total,
        customerNote: parsed.data.customerNote,
        items: {
          create: cartItems.map((item) => {
            const priceKey = item.variantId
              ? `${item.productId}|${item.variantId}`
              : item.productId;
            const dbUnitPrice = unitPriceMap.get(priceKey) ?? 0;
            return {
              productId: item.productId,
              variantId: item.variantId ?? undefined,
              productName: item.name,
              variantName: item.variantName ?? undefined,
              sku: undefined,
              quantity: item.quantity,
              unitPrice: dbUnitPrice,           // ← DB'den, client'a güvenilmez
              totalPrice: dbUnitPrice * item.quantity,
              imageUrl: item.imageUrl ?? undefined,
            };
          }),
        },
        statusHistory: {
          create: {
            status: orderStatus,
            note: "Sipariş oluşturuldu",
          },
        },
      },
    });

    // Stok düşürme (kredi kartı hariç — Shopier callback'te düşülecek)
    if (parsed.data.paymentMethod !== "CREDIT_CARD") {
      for (const item of cartItems) {
        if (item.variantId) {
          await tx.productVariant.update({
            where: { id: item.variantId },
            data: { stock: { decrement: item.quantity } },
          });
        } else {
          await tx.product.update({
            where: { id: item.productId },
            data: { stock: { decrement: item.quantity } },
          });
        }
      }
    }

    // Kupon kullanım sayısını artır
    // Kredi kartı ödemelerinde kupon, Shopier callback başarısına göre tüketilmeli.
    // Şimdilik havale ve kapıda ödemede tüketilir; kredi kartta sadece ilişkilendir.
    if (coupon && parsed.data.paymentMethod !== "CREDIT_CARD") {
      await tx.coupon.update({
        where: { id: coupon.id },
        data: { currentUsage: { increment: 1 } },
      });
      await tx.couponUsage.create({
        data: {
          couponId: coupon.id,
          userId,
          orderId: newOrder.id,
        },
      });
    }

    // Ödeme kaydı oluştur (tüm yöntemler için)
    await tx.payment.create({
      data: {
        orderId: newOrder.id,
        method: parsed.data.paymentMethod as PaymentMethod,
        status: "PENDING",
        amount: total,
      },
    });

    // Sepeti temizle (varsa DB cart — opsiyonel, ana veri Zustand'da)
    await tx.cartItem.deleteMany({ where: { cart: { userId } } });

    return newOrder;
  });

  // Sipariş onay maili — kredi kartında HAYIR (Shopier callback'te gönderilecek)
  if (parsed.data.paymentMethod !== "CREDIT_CARD") {
    try {
      const userEmail = session.user.email!;
      await sendOrderConfirmationEmail(
        userEmail,
        orderNumber,
        total.toFixed(2),
        parsed.data.paymentMethod
      );
    } catch {
      console.error("Order confirmation email failed");
    }
  }

  revalidatePath("/hesabim/siparislerim"); // Doğru route: siparislerim (çoğul Türkçe)

  return {
    success: true,
    data: { orderNumber: order.orderNumber, orderId: order.id },
  };
}

// =============================================
// SİPARİŞ DETAY
// =============================================
export async function getOrderByNumber(orderNumber: string) {
  const session = await auth();
  if (!session?.user?.id) return null;

  return prisma.order.findFirst({
    where: { orderNumber, userId: session.user.id },
    include: {
      items: true,
      statusHistory: { orderBy: { createdAt: "desc" } },
      payments: true,
      shipments: true,
    },
  });
}

// =============================================
// SİPARİŞ LİSTESİ (Müşteri)
// =============================================
export async function getUserOrders(page = 1, pageSize = 10) {
  const session = await auth();
  if (!session?.user?.id) return { orders: [], total: 0 };

  const [orders, total] = await prisma.$transaction([
    prisma.order.findMany({
      where: { userId: session.user.id },
      include: { items: { take: 3 } },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
    prisma.order.count({ where: { userId: session.user.id } }),
  ]);

  return { orders, total };
}

// =============================================
// KUPON DOĞRULA
// =============================================
export async function validateCoupon(
  code: string,
  subtotal: number
): Promise<
  ApiResponse<{ discountAmount: number; discountType: string; discountValue: number }>
> {
  const coupon = await prisma.coupon.findFirst({
    where: {
      code: code.toUpperCase(),
      isActive: true,
      OR: [{ expiresAt: null }, { expiresAt: { gt: new Date() } }],
    },
  });

  if (!coupon) {
    return { success: false, error: "Geçersiz kupon kodu" };
  }

  if (coupon.maxUsage && coupon.currentUsage >= coupon.maxUsage) {
    return { success: false, error: "Bu kuponun kullanım limiti dolmuş" };
  }

  if (
    coupon.minOrderAmount &&
    subtotal < Number(coupon.minOrderAmount)
  ) {
    return {
      success: false,
      error: `Bu kupon için minimum sepet tutarı ${coupon.minOrderAmount} ₺`,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === "PERCENTAGE") {
    discountAmount = (subtotal * Number(coupon.discountValue)) / 100;
  } else {
    discountAmount = Number(coupon.discountValue);
  }

  return {
    success: true,
    data: {
      discountAmount,
      discountType: coupon.discountType,
      discountValue: Number(coupon.discountValue),
    },
    message: `${coupon.discountType === "PERCENTAGE" ? `%${coupon.discountValue}` : `${coupon.discountValue} ₺`} indirim uygulandı!`,
  };
}
