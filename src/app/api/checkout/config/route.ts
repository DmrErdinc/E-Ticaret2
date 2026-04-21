import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    // Ayarları ve banka hesaplarını paralel getir
    const [settings, bankAccounts] = await Promise.all([
      prisma.siteSetting.findMany({
        where: {
          key: {
            in: [
              "payment_bank_transfer_enabled",
              "payment_cod_enabled",
              "payment_shopier_enabled",
              "shipping_fee",
              "free_shipping_limit",
              "cod_fee",
              "bank_transfer_description",
              "bank_transfer_discount_percent",
              "bank_transfer_discount_fixed",
              "contact_whatsapp",
            ],
          },
        },
      }),
      prisma.bankAccount.findMany({
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          bankName: true,
          accountName: true,
          iban: true,
          branch: true,
          description: true,
        },
      }),
    ]);

    const map: Record<string, string> = {};
    for (const s of settings) {
      map[s.key] = s.value ?? "";
    }

    // Varsayılan: hiçbir ayar yoksa hepsini aktif say
    const hasPaymentSettings =
      "payment_shopier_enabled" in map ||
      "payment_bank_transfer_enabled" in map ||
      "payment_cod_enabled" in map;

    return NextResponse.json({
      success: true,
      data: {
        enabledMethods: {
          shopier: hasPaymentSettings
            ? map.payment_shopier_enabled === "true"
            : true,
          bankTransfer: hasPaymentSettings
            ? map.payment_bank_transfer_enabled === "true"
            : true,
          cod: hasPaymentSettings
            ? map.payment_cod_enabled === "true"
            : true,
        },
        bankAccounts,
        shippingFee: Number(map.shipping_fee ?? 49.9),
        freeShippingLimit: Number(map.free_shipping_limit ?? 500),
        codFee: Number(map.cod_fee ?? 50),
        bankTransferDescription:
          map.bank_transfer_description ||
          "Havale yaparken sipariş numaranızı açıklama kısmına yazmayı unutmayın.",
        bankTransferDiscountPercent: Number(map.bank_transfer_discount_percent ?? 0),
        bankTransferDiscountFixed: Number(map.bank_transfer_discount_fixed ?? 0),
        whatsapp: map.contact_whatsapp || "",
      },
    });
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Yapılandırma yüklenemedi" },
      { status: 500 }
    );
  }
}
