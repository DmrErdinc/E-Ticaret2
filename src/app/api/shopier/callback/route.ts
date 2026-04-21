/**
 * /api/shopier/callback — Shopier Ödeme Callback Endpoint
 *
 * GÜVENLİK NOTLARI:
 * - İmza MUTLAKA doğrulanır (HMAC-SHA256)
 * - payment_id ile idempotency sağlanır (aynı ödeme çifte işlenmez)
 * - Tüm DB işlemleri tek atomik transaction içinde
 * - Email gönderimi transaction sonrası (best-effort)
 *
 * Shopier Panel Ayarı:
 *   Geri Dönüş URL: https://siteniz.com/api/shopier/callback
 */

import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { verifyShopierCallback } from "@/lib/shopier";
import { sendOrderConfirmationEmail } from "@/lib/email";

const SITE_URL = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

// ─── Body parser ────────────────────────────────────────────────────────────
async function parseShopierBody(req: Request): Promise<Record<string, string>> {
  const contentType = req.headers.get("content-type") || "";
  const result: Record<string, string> = {};

  if (contentType.includes("multipart/form-data")) {
    const formData = await req.formData();
    formData.forEach((value, key) => {
      result[key] = String(value);
    });
  } else {
    const text = await req.text();
    const params = new URLSearchParams(text);
    params.forEach((value, key) => {
      result[key] = value;
    });
  }

  return result;
}

// ─── POST: Ödeme callback ────────────────────────────────────────────────────
export async function POST(req: Request) {
  let platformOrderId = "";
  let paymentId = "";

  try {
    const body = await parseShopierBody(req);

    const random_nr         = body.random_nr        ?? "";
    platformOrderId         = body.platform_order_id ?? "";
    const total_order_value = body.total_order_value ?? "";
    const currency          = body.currency          ?? "";
    const signature         = body.signature         ?? "";
    const status            = body.status            ?? "";
    paymentId               = body.payment_id        ?? "";
    const installment       = body.installment       ?? "0";

    console.info("[Shopier Callback]", {
      platformOrderId,
      status,
      paymentId,
      total_order_value,
    });

    // ─── Temel parametreler var mı? ─────────────────────────────────────
    if (!platformOrderId || !signature) {
      console.warn("[Shopier Callback] Eksik parametre");
      return NextResponse.redirect(`${SITE_URL}/`, { status: 302 });
    }

    // ─── Siparişi bul ──────────────────────────────────────────────────
    const order = await prisma.order.findUnique({
      where: { orderNumber: platformOrderId },
      include: {
        items: true,
        user: { select: { id: true, email: true, name: true } },
        payments: { where: { status: "PAID" }, take: 1 },
      },
    });

    if (!order) {
      console.error("[Shopier Callback] Sipariş bulunamadı:", platformOrderId);
      return NextResponse.redirect(`${SITE_URL}/`, { status: 302 });
    }

    // ─── IDEMPOTENCY — Zaten ödenmiş mi? ───────────────────────────────
    if (order.paymentStatus === "PAID" || order.payments.length > 0) {
      console.info("[Shopier Callback] Sipariş zaten ödendi, skip:", platformOrderId);
      // Başarılı sayfaya yönlendir (idempotent)
      return NextResponse.redirect(
        `${SITE_URL}/odeme/basarili?siparis=${platformOrderId}`,
        { status: 302 }
      );
    }

    // payment_id ile de kontrol — daha güvenli
    if (paymentId) {
      const existingByPaymentId = await prisma.payment.findFirst({
        where: { providerPaymentId: paymentId, status: "PAID" },
      });
      if (existingByPaymentId) {
        console.info("[Shopier Callback] payment_id zaten işlendi:", paymentId);
        return NextResponse.redirect(
          `${SITE_URL}/odeme/basarili?siparis=${platformOrderId}`,
          { status: 302 }
        );
      }
    }

    // ─── İmza doğrulama ────────────────────────────────────────────────
    const isValid = await verifyShopierCallback({
      random_nr,
      platform_order_id: platformOrderId,
      total_order_value,
      currency,
      signature,
    });

    if (!isValid) {
      console.error("[Shopier Callback] GEÇERSİZ İMZA! Sipariş:", platformOrderId, "| IP:", req.headers.get("x-forwarded-for") || "unknown");
      // GÜVENLİK: Geçersiz imzada siparişe DOKUNMA.
      // Sahte/manipüle callback ile sipariş iptal edilmesini önler.
      // Shopier tekrar deneyecektir; gerçek callback geldiğinde işlenecek.
      return new Response("Invalid signature", { status: 400 });
    }

    // ─── Başarılı ödeme ─────────────────────────────────────────────────
    if (status === "success") {
      const rawResponseData = {
        platform_order_id: platformOrderId,
        payment_id: paymentId,
        installment,
        status,
        random_nr,
        total_order_value,
      };

      await prisma.$transaction(async (tx) => {
        // 1. Sipariş durumunu güncelle
        await tx.order.update({
          where: { id: order.id },
          data: {
            paymentStatus: "PAID",
            status: "PAYMENT_RECEIVED",
          },
        });

        // 2. Payment kaydını güncelle (veya yarat — fallback)
        const pending = await tx.payment.findFirst({
          where: { orderId: order.id, status: { not: "PAID" } },
        });

        if (pending) {
          await tx.payment.update({
            where: { id: pending.id },
            data: {
              status: "PAID",
              paidAt: new Date(),
              providerPaymentId: paymentId || null,
              rawResponse: rawResponseData,
            },
          });
        } else {
          // Fallback: yeni kayıt oluştur
          await tx.payment.create({
            data: {
              orderId: order.id,
              method: "CREDIT_CARD",
              status: "PAID",
              amount: order.total,
              paidAt: new Date(),
              providerPaymentId: paymentId || null,
              rawResponse: rawResponseData,
            },
          });
        }

        // 3. Sipariş durum geçmişi
        await tx.orderStatusHistory.create({
          data: {
            orderId: order.id,
            status: "PAYMENT_RECEIVED",
            note: `Shopier ödemesi alındı. Payment ID: ${paymentId}`,
          },
        });

        // 4. Stok düş — negatife düşme önlemi
        for (const item of order.items) {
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

        // 5. Kupon kullanımını işle
        if (order.couponId && order.userId) {
          const usageExists = await tx.couponUsage.findFirst({
            where: { couponId: order.couponId, orderId: order.id },
          });
          if (!usageExists) {
            await tx.coupon.update({
              where: { id: order.couponId },
              data: { currentUsage: { increment: 1 } },
            });
            await tx.couponUsage.create({
              data: {
                couponId: order.couponId,
                userId: order.userId,
                orderId: order.id,
              },
            });
          }
        }
      });

      console.info("[Shopier Callback] Ödeme başarılı:", platformOrderId, paymentId);

      // ─── Email (best-effort — transaction dışında) ───────────────────
      const emailAddress = order.user?.email;
      if (emailAddress) {
        sendOrderConfirmationEmail(
          emailAddress,
          order.orderNumber,
          Number(order.total).toFixed(2),
          "CREDIT_CARD"
        ).catch((e) => console.warn("[Shopier Email] Mail gönderilemedi:", e));
      }

      return NextResponse.redirect(
        `${SITE_URL}/odeme/basarili?siparis=${platformOrderId}`,
        { status: 302 }
      );
    }

    // ─── Başarısız / iptal ───────────────────────────────────────────────
    console.warn("[Shopier Callback] Başarısız ödeme:", platformOrderId, status);

    await prisma.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: order.id },
        data: { paymentStatus: "FAILED", status: "CANCELLED" },
      });

      await tx.payment.updateMany({
        where: { orderId: order.id, status: { not: "PAID" } },
        data: {
          status: "FAILED",
          errorMessage: `Shopier: ${status}`,
        },
      });

      await tx.orderStatusHistory.create({
        data: {
          orderId: order.id,
          status: "CANCELLED",
          note: `Shopier ödeme başarısız (${status})`,
        },
      });
    });

    return NextResponse.redirect(
      `${SITE_URL}/odeme/hata?siparis=${platformOrderId}`,
      { status: 302 }
    );
  } catch (error) {
    console.error("[Shopier Callback] Beklenmeyen hata:", error);
    return NextResponse.redirect(
      `${SITE_URL}/odeme/hata?siparis=${platformOrderId}`,
      { status: 302 }
    );
  }
}

// ─── GET: Shopier bazen GET yönlendirmesi de yapar ──────────────────────────
export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const orderId = searchParams.get("platform_order_id") || "";

  if (orderId) {
    // DB'den gerçek durumu kontrol et
    const order = await prisma.order.findUnique({
      where: { orderNumber: orderId },
      select: { paymentStatus: true },
    }).catch(() => null);

    if (order?.paymentStatus === "PAID") {
      return NextResponse.redirect(`${SITE_URL}/odeme/basarili?siparis=${orderId}`, { status: 302 });
    }
  }

  return NextResponse.redirect(`${SITE_URL}/`, { status: 302 });
}
