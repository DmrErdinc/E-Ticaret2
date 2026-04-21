import { z } from "zod";

// Türkiye telefon validasyonu
const turkishPhone = z
  .string()
  .min(10, "Telefon numarası en az 10 karakter olmalıdır")
  .refine(
    (val) => {
      const cleaned = val.replace(/\D/g, "");
      return (
        /^5[0-9]{9}$/.test(cleaned) ||
        /^05[0-9]{9}$/.test(cleaned) ||
        /^905[0-9]{9}$/.test(cleaned)
      );
    },
    {
      message:
        "Geçerli bir Türkiye telefon numarası giriniz (5xx xxx xx xx formatında)",
    }
  );

// =============================================
// AUTH ŞEMALARI
// =============================================
export const RegisterSchema = z
  .object({
    name: z
      .string()
      .min(2, "Ad en az 2 karakter olmalıdır")
      .max(100, "Ad en fazla 100 karakter olabilir"),
    surname: z
      .string()
      .min(2, "Soyad en az 2 karakter olmalıdır")
      .max(100)
      .optional()
      .or(z.literal("")),
    email: z.string().email("Geçerli bir e-posta adresi giriniz"),
    phone: turkishPhone.optional().or(z.literal("")),
    password: z
      .string()
      .min(8, "Şifre en az 8 karakter olmalıdır")
      .regex(/[A-Z]/, "Şifre en az bir büyük harf içermelidir")
      .regex(/[0-9]/, "Şifre en az bir rakam içermelidir"),
    confirmPassword: z.string(),
    acceptTerms: z.boolean().refine((v) => v === true, "Sözleşmeyi kabul etmelisiniz"),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
  });

export const LoginSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi giriniz"),
  password: z.string().min(1, "Şifre boş bırakılamaz"),
});

export const ForgotPasswordSchema = z.object({
  email: z.string().email("Geçerli bir e-posta adresi giriniz"),
});

export const ResetPasswordSchema = z
  .object({
    token: z.string().min(1),
    password: z
      .string()
      .min(8, "Şifre en az 8 karakter olmalıdır")
      .regex(/[A-Z]/, "Şifre en az bir büyük harf içermelidir")
      .regex(/[0-9]/, "Şifre en az bir rakam içermelidir"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
  });

export const ChangePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Mevcut şifre boş bırakılamaz"),
    newPassword: z
      .string()
      .min(8, "Yeni şifre en az 8 karakter olmalıdır")
      .regex(/[A-Z]/, "Şifre en az bir büyük harf içermelidir")
      .regex(/[0-9]/, "Şifre en az bir rakam içermelidir"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Şifreler eşleşmiyor",
    path: ["confirmPassword"],
  });

export const UpdateProfileSchema = z.object({
  name: z
    .string()
    .min(2, "Ad soyad en az 2 karakter olmalıdır")
    .max(100),
  phone: turkishPhone.optional().or(z.literal("")),
});

// =============================================
// ADRES ŞEMALARI
// =============================================
export const AddressSchema = z.object({
  title: z.string().min(1, "Adres başlığı boş bırakılamaz").max(50),
  firstName: z.string().min(2, "Ad en az 2 karakter olmalıdır").max(50),
  lastName: z.string().min(2, "Soyad en az 2 karakter olmalıdır").max(50),
  phone: turkishPhone,
  provinceId: z.number({ required_error: "İl seçimi zorunludur" }).int().positive(),
  districtId: z.number({ required_error: "İlçe seçimi zorunludur" }).int().positive(),
  neighborhoodId: z.number().int().positive().optional().nullable(),
  street: z.string().min(3, "Sokak/cadde adı en az 3 karakter olmalıdır").max(200),
  buildingNo: z.string().min(1, "Bina numarası boş bırakılamaz").max(20),
  apartmentNo: z.string().max(20).optional(),
  postalCode: z.string().max(10).optional(),
  addressDetail: z.string().max(500).optional(),
  isDefault: z.boolean().default(false),
});

// =============================================
// ÜRÜN ŞEMALARI
// =============================================
export const ProductVariantSchema = z.object({
  id: z.string().optional(),
  sku: z.string().max(100).optional(),
  name: z.string().min(1, "Varyant adı zorunludur").max(100),
  size: z.string().max(50).optional(),
  color: z.string().max(50).optional(),
  colorHex: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/, "Geçerli bir renk kodu giriniz (#xxxxxx)")
    .optional()
    .or(z.literal("")),
  number: z.string().max(20).optional(),
  priceDiff: z.number().default(0),
  stock: z.number().int().min(0, "Stok negatif olamaz").default(0),
  isActive: z.boolean().default(true),
  imageId: z.string().optional(),
});

export const ProductSchema = z.object({
  name: z.string().min(2, "Ürün adı en az 2 karakter olmalıdır").max(200),
  slug: z.string().min(2).max(200).optional(),
  shortDescription: z.string().max(500).optional(),
  description: z.string().optional(),
  technicalDetails: z.string().optional(),
  sku: z.string().max(100).optional(),
  barcode: z.string().max(100).optional(),
  brandId: z.string().optional().nullable(),
  categoryId: z.string().optional().nullable(),
  price: z
    .number({ required_error: "Fiyat zorunludur" })
    .min(0.01, "Fiyat 0'dan büyük olmalıdır"),
  discountPrice: z
    .number()
    .min(0)
    .optional()
    .nullable()
    .refine(
      (val) => val === null || val === undefined || val >= 0,
      "İndirimli fiyat negatif olamaz"
    ),
  costPrice: z.number().min(0).optional().nullable(),
  stock: z.number().int().min(0, "Stok negatif olamaz").default(0),
  lowStockLimit: z.number().int().min(0).default(5),
  isActive: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isNew: z.boolean().default(false),
  isBestSeller: z.boolean().default(false),
  hasVariants: z.boolean().default(false),
  shippingNote: z.string().max(200).optional(),
  estimatedDelivery: z.string().max(100).optional(),
  metaTitle: z.string().max(200).optional(),
  metaDesc: z.string().max(500).optional(),
  tagIds: z.array(z.string()).default([]),
  variants: z.array(ProductVariantSchema).default([]),
});

// =============================================
// KATEGORİ ŞEMALARI
// =============================================
export const CategorySchema = z.object({
  name: z.string().min(2, "Kategori adı en az 2 karakter olmalıdır").max(100),
  slug: z.string().min(2).max(100).optional(),
  description: z.string().max(500).optional(),
  parentId: z.string().optional().nullable(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
  metaTitle: z.string().max(200).optional(),
  metaDesc: z.string().max(500).optional(),
});

// =============================================
// KUPON ŞEMALARI
// =============================================
export const CouponSchema = z.object({
  code: z
    .string()
    .min(3, "Kupon kodu en az 3 karakter olmalıdır")
    .max(50)
    .regex(/^[A-Z0-9_-]+$/, "Kupon kodu sadece büyük harf, rakam, _ ve - içerebilir"),
  description: z.string().max(200).optional(),
  discountType: z.enum(["PERCENTAGE", "FIXED"]),
  discountValue: z
    .number()
    .min(0.01, "İndirim değeri 0'dan büyük olmalıdır")
    .refine(
      (val) => val <= 100, // Bu kontrolü discountType'a göre yapacağız
      { message: "Yüzdelik indirim 100'ü geçemez" }
    ),
  minOrderAmount: z.number().min(0).optional().nullable(),
  maxUsage: z.number().int().min(1).optional().nullable(),
  isPublic: z.boolean().default(true),
  isActive: z.boolean().default(true),
  expiresAt: z.string().optional().nullable(),
  categoryIds: z.array(z.string()).default([]),
});

// =============================================
// SİPARİŞ ŞEMALARI
// =============================================
const CartItemInputSchema = z.object({
  productId: z.string(),
  variantId: z.string().optional().nullable(),
  quantity: z.number().int().min(1),
  price: z.number().min(0),
  name: z.string(),
  variantName: z.string().optional().nullable(),
  imageUrl: z.string().optional().nullable(),
});

export const CheckoutSchema = z.object({
  shippingAddressId: z.string().min(1, "Teslimat adresi seçimi zorunludur"),
  billingAddressId: z.string().optional(),
  paymentMethod: z.enum(["BANK_TRANSFER", "CASH_ON_DELIVERY", "CREDIT_CARD"]),
  couponCode: z.string().optional(),
  customerNote: z.string().max(500).optional(),
  useSameAddressForBilling: z.boolean().default(true),
  cartItems: z.array(CartItemInputSchema).min(1, "Sepet boş olamaz"),
});

export type CartItemInput = z.infer<typeof CartItemInputSchema>;

// =============================================
// İLETİŞİM ŞEMALARI
// =============================================
export const ContactSchema = z.object({
  name: z.string().min(2, "Ad soyad en az 2 karakter olmalıdır").max(100),
  email: z.string().email("Geçerli bir e-posta adresi giriniz"),
  phone: turkishPhone.optional().or(z.literal("")),
  subject: z.string().max(200).optional(),
  message: z
    .string()
    .min(10, "Mesaj en az 10 karakter olmalıdır")
    .max(2000),
});

// =============================================
// BANKA HESAP ŞEMALARI
// =============================================
export const BankAccountSchema = z.object({
  bankName: z.string().min(2, "Banka adı zorunludur").max(100),
  accountName: z.string().min(2, "Hesap sahibi adı zorunludur").max(100),
  iban: z
    .string()
    .regex(
      /^TR[0-9]{24}$/,
      "Geçerli bir Türkiye IBAN numarası giriniz (TR ile başlamalı, 26 karakter)"
    ),
  branch: z.string().max(100).optional(),
  description: z.string().max(500).optional(),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

// =============================================
// BANNER ŞEMALARI
// =============================================
export const BannerSchema = z.object({
  title: z.string().max(200).optional(),
  subtitle: z.string().max(300).optional(),
  description: z.string().max(500).optional(),
  imageUrl: z.string().min(1, "Banner görseli zorunludur"),
  mobileImageUrl: z.string().optional(),
  linkUrl: z.string().url("Geçerli bir URL giriniz").optional().or(z.literal("")),
  buttonText: z.string().max(50).optional(),
  position: z.enum(["HOMEPAGE_HERO", "HOMEPAGE_CAMPAIGN", "CATEGORY_TOP", "POPUP"]),
  isActive: z.boolean().default(true),
  sortOrder: z.number().int().min(0).default(0),
});

// =============================================
// SİTE AYARLARI ŞEMASI
// =============================================
export const SiteSettingsSchema = z.object({
  site_name: z.string().min(1, "Site adı zorunludur").max(100),
  site_description: z.string().max(500).optional(),
  contact_phone: turkishPhone.optional().or(z.literal("")),
  contact_email: z.string().email("Geçerli bir e-posta giriniz").optional().or(z.literal("")),
  contact_address: z.string().max(500).optional(),
  social_instagram: z.string().url().optional().or(z.literal("")),
  social_facebook: z.string().url().optional().or(z.literal("")),
  social_twitter: z.string().url().optional().or(z.literal("")),
  social_youtube: z.string().url().optional().or(z.literal("")),
  social_tiktok: z.string().url().optional().or(z.literal("")),
  shipping_fee: z.string().optional(),
  free_shipping_limit: z.string().optional(),
  cod_fee: z.string().optional(),
  announcement_bar_text: z.string().max(500).optional(),
  announcement_bar_enabled: z.string().optional(),
  footer_text: z.string().max(500).optional(),
  footer_about: z.string().max(1000).optional(),
});

// Types
export type RegisterInput = z.infer<typeof RegisterSchema>;
export type LoginInput = z.infer<typeof LoginSchema>;
export type AddressInput = z.infer<typeof AddressSchema>;
export type ProductInput = z.infer<typeof ProductSchema>;
export type CategoryInput = z.infer<typeof CategorySchema>;
export type CouponInput = z.infer<typeof CouponSchema>;
export type CheckoutInput = z.infer<typeof CheckoutSchema>;
export type ContactInput = z.infer<typeof ContactSchema>;
export type BankAccountInput = z.infer<typeof BankAccountSchema>;
export type BannerInput = z.infer<typeof BannerSchema>;
export type UpdateProfileInput = z.infer<typeof UpdateProfileSchema>;
export type ChangePasswordInput = z.infer<typeof ChangePasswordSchema>;
