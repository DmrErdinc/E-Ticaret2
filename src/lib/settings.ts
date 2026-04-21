import { prisma } from "@/lib/prisma";
import { unstable_cache } from "next/cache";

// =============================================
// Site ayarı anahtarları (magic string yok)
// =============================================
export const SETTING_KEYS = {
  // Genel
  SITE_NAME: "site_name",
  SITE_DESCRIPTION: "site_description",
  SITE_LOGO: "site_logo",
  SITE_LOGO_DARK: "site_logo_dark",
  SITE_FAVICON: "site_favicon",
  CURRENCY: "currency",
  CURRENCY_SYMBOL: "currency_symbol",

  // İletişim
  CONTACT_PHONE: "contact_phone",
  CONTACT_EMAIL: "contact_email",
  CONTACT_ADDRESS: "contact_address",
  CONTACT_WHATSAPP: "contact_whatsapp",

  // Sosyal Medya
  SOCIAL_INSTAGRAM: "social_instagram",
  SOCIAL_FACEBOOK: "social_facebook",
  SOCIAL_TWITTER: "social_twitter",
  SOCIAL_YOUTUBE: "social_youtube",
  SOCIAL_TIKTOK: "social_tiktok",
  SOCIAL_PINTEREST: "social_pinterest",

  // Ödeme — aktif/pasif
  PAYMENT_BANK_TRANSFER_ENABLED: "payment_bank_transfer_enabled",
  PAYMENT_COD_ENABLED: "payment_cod_enabled",
  PAYMENT_SHOPIER_ENABLED: "payment_shopier_enabled",

  // Ödeme — detaylar
  BANK_TRANSFER_DESCRIPTION: "bank_transfer_description",
  PAYMENT_SUCCESS_TEXT: "payment_success_text",

  // Kargo
  SHIPPING_FEE: "shipping_fee",
  FREE_SHIPPING_LIMIT: "free_shipping_limit",
  COD_FEE: "cod_fee",

  // SMTP / E-posta
  SMTP_HOST: "smtp_host",
  SMTP_PORT: "smtp_port",
  SMTP_SECURE: "smtp_secure",
  SMTP_USER: "smtp_user",
  SMTP_PASS: "smtp_pass",
  SMTP_FROM: "smtp_from",
  SMTP_FROM_NAME: "smtp_from_name",

  // Shopier
  SHOPIER_API_KEY: "shopier_api_key",
  SHOPIER_API_SECRET: "shopier_api_secret",
  SHOPIER_WEBSITE_INDEX: "shopier_website_index",

  // SEO
  SEO_TITLE: "seo_title",
  SEO_DESCRIPTION: "seo_description",
  SEO_KEYWORDS: "seo_keywords",
  SEO_OG_IMAGE: "seo_og_image",

  // Tema
  THEME_PRIMARY_COLOR: "theme_primary_color",

  // Footer
  FOOTER_TEXT: "footer_text",
  FOOTER_ABOUT: "footer_about",

  // Duyuru Barı
  ANNOUNCEMENT_BAR_TEXT: "announcement_bar_text",
  ANNOUNCEMENT_BAR_ENABLED: "announcement_bar_enabled",
  ANNOUNCEMENT_BAR_BG: "announcement_bar_bg",
  ANNOUNCEMENT_BAR_COLOR: "announcement_bar_color",
} as const;

export type SettingKey = (typeof SETTING_KEYS)[keyof typeof SETTING_KEYS];


// =============================================
// Tüm ayarları getir (cachelı)
// =============================================
export const getAllSettings = unstable_cache(
  async (): Promise<Record<string, string>> => {
    const settings = await prisma.siteSetting.findMany();
    return settings.reduce(
      (acc, s) => {
        acc[s.key] = s.value ?? "";
        return acc;
      },
      {} as Record<string, string>
    );
  },
  ["site_settings"],
  { revalidate: 60, tags: ["settings"] }
);

// =============================================
// Tek ayar getir
// =============================================
export async function getSetting(key: string): Promise<string | null> {
  const setting = await prisma.siteSetting.findUnique({ where: { key } });
  return setting?.value ?? null;
}

// =============================================
// Ayar güncelle veya oluştur
// =============================================
export async function upsertSetting(
  key: string,
  value: string
): Promise<void> {
  await prisma.siteSetting.upsert({
    where: { key },
    update: { value },
    create: { key, value },
  });
}

// =============================================
// Toplu ayar güncelle
// =============================================
export async function upsertSettings(
  settings: Record<string, string>
): Promise<void> {
  await prisma.$transaction(
    Object.entries(settings).map(([key, value]) =>
      prisma.siteSetting.upsert({
        where: { key },
        update: { value },
        create: { key, value },
      })
    )
  );
}
