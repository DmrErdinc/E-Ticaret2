/**
 * Shopier Ödeme Entegrasyonu — Utility Kütüphanesi
 *
 * Shopier, HTML form POST ile çalışır:
 * 1. Parametreler + HMAC-SHA256 imzası hazırlanır
 * 2. Kullanıcı otomatik olarak Shopier ödeme sayfasına POST edilir
 * 3. Ödeme sonucu callback ile bildirilir
 *
 * Shopier Ödeme URL: https://www.shopier.com/ShowProduct/api_pay4.php
 * Callback: POST /api/shopier/callback
 */

import crypto from "crypto";

// ─── Shopier konfigürasyon ─────────────────────────────────────────────────
export const SHOPIER_PAY_URL = "https://www.shopier.com/ShowProduct/api_pay4.php";

export async function getShopierApiKey(): Promise<string> {
  // DB'den oku, olmasa env'den
  try {
    const { prisma } = await import("@/lib/prisma");
    const s = await prisma.siteSetting.findUnique({ where: { key: "shopier_api_key" } });
    if (s?.value) return s.value;
  } catch {}
  const key = process.env.SHOPIER_API_KEY;
  if (!key) throw new Error("SHOPIER_API_KEY tanımlı değil");
  return key;
}

export async function getShopierApiSecret(): Promise<string> {
  try {
    const { prisma } = await import("@/lib/prisma");
    const s = await prisma.siteSetting.findUnique({ where: { key: "shopier_api_secret" } });
    if (s?.value) return s.value;
  } catch {}
  const secret = process.env.SHOPIER_API_SECRET;
  if (!secret) throw new Error("SHOPIER_API_SECRET tanımlı değil");
  return secret;
}

export async function getShopierWebsiteIndex(): Promise<number> {
  try {
    const { prisma } = await import("@/lib/prisma");
    const s = await prisma.siteSetting.findUnique({ where: { key: "shopier_website_index" } });
    const val = Number(s?.value);
    if (!isNaN(val) && val > 0) return val;
  } catch {}
  const envVal = Number(process.env.SHOPIER_WEBSITE_INDEX ?? 1);
  return isNaN(envVal) ? 1 : envVal;
}

// ─── Para birimi sabitleri ─────────────────────────────────────────────────
// 0 = TRY, 1 = USD, 2 = EUR
export const SHOPIER_CURRENCY_TRY = 0;

// ─── Ürün tipi sabitleri ───────────────────────────────────────────────────
// 0 = Fiziksel ürün, 1 = Dijital/İndirilebilir ürün
export const SHOPIER_PRODUCT_TYPE_PHYSICAL = 0;

// ─── İmza oluşturma ────────────────────────────────────────────────────────
/**
 * Shopier ödeme formu için HMAC-SHA256 imzası oluşturur.
 * Formül: base64( hmac_sha256( random_nr + platform_order_id + total_order_value + currency, API_SECRET ) )
 */
export async function generateShopierSignature(
  randomNr: number,
  platformOrderId: string,
  totalOrderValue: string,
  currency: number
): Promise<string> {
  const apiSecret = await getShopierApiSecret();
  const data = `${randomNr}${platformOrderId}${totalOrderValue}${currency}`;
  const hmac = crypto.createHmac("sha256", apiSecret);
  hmac.update(data);
  return hmac.digest("base64");
}

// ─── Callback doğrulama ────────────────────────────────────────────────────
/**
 * Shopier'dan gelen callback'in imzasını doğrular.
 * Gelen: random_nr, platform_order_id, total_order_value, currency, signature
 */
export async function verifyShopierCallback(params: {
  random_nr: string;
  platform_order_id: string;
  total_order_value: string;
  currency: string;
  signature: string;
}): Promise<boolean> {
  try {
    const apiSecret = await getShopierApiSecret();
    const data = `${params.random_nr}${params.platform_order_id}${params.total_order_value}${params.currency}`;
    const hmac = crypto.createHmac("sha256", apiSecret);
    hmac.update(data);
    const expected = hmac.digest("base64");
    return params.signature === expected;
  } catch {
    return false;
  }
}

// ─── Form parametreleri ────────────────────────────────────────────────────
export interface ShopierFormParams {
  API_key: string;
  platform_order_id: string;
  product_name: string;
  product_type: number;
  buyer_name: string;
  buyer_surname: string;
  buyer_email: string;
  buyer_phone: string;
  billing_address: string;
  billing_city: string;
  billing_country: string;
  billing_postcode: string;
  shipping_address: string;
  shipping_city: string;
  shipping_country: string;
  shipping_postcode: string;
  total_order_value: string;
  currency: number;
  platform_order_amount: string;
  random_nr: number;
  signature: string;
  website_index: number;
  current_language: number; // 0 = TR, 1 = EN
}

/**
 * Shopier form parametrelerini oluşturur.
 */
export async function buildShopierParams(input: {
  orderId: string;
  totalAmount: number;
  buyerName: string;
  buyerSurname: string;
  buyerEmail: string;
  buyerPhone: string;
  address: string;
  city: string;
  country?: string;
  postcode?: string;
  productName?: string;
  websiteIndex?: number;
}): Promise<ShopierFormParams> {
  const apiKey = await getShopierApiKey();
  const randomNr = Math.floor(Math.random() * 900000) + 100000;
  const totalStr = input.totalAmount.toFixed(2);
  const currency = SHOPIER_CURRENCY_TRY;

  const signature = await generateShopierSignature(
    randomNr,
    input.orderId,
    totalStr,
    currency
  );

  // Telefon temizle: 5551234567 formatı
  const phone = input.buyerPhone.replace(/\D/g, "").replace(/^0/, "").replace(/^90/, "");

  return {
    API_key: apiKey,
    platform_order_id: input.orderId,
    product_name: input.productName || "HİERA Sipariş",
    product_type: SHOPIER_PRODUCT_TYPE_PHYSICAL,
    buyer_name: input.buyerName,
    buyer_surname: input.buyerSurname,
    buyer_email: input.buyerEmail,
    buyer_phone: phone,
    billing_address: input.address,
    billing_city: input.city,
    billing_country: input.country || "Turkey",
    billing_postcode: input.postcode || "00000",
    shipping_address: input.address,
    shipping_city: input.city,
    shipping_country: input.country || "Turkey",
    shipping_postcode: input.postcode || "00000",
    total_order_value: totalStr,
    currency,
    platform_order_amount: totalStr,
    random_nr: randomNr,
    signature,
    website_index: input.websiteIndex ?? 1,
    current_language: 0, // Türkçe
  };
}
