"use server";

import { prisma } from "@/lib/prisma";
import { auth, signIn, signOut } from "@/lib/auth";
import bcrypt from "bcryptjs";
import { v4 as uuidv4 } from "uuid";
import { revalidatePath } from "next/cache";
import {
  RegisterSchema,
  ForgotPasswordSchema,
  ResetPasswordSchema,
  UpdateProfileSchema,
  ChangePasswordSchema,
} from "@/validations";
import {
  sendPasswordResetEmail,
  sendEmailVerificationEmail,
} from "@/lib/email";
import type { ApiResponse } from "@/types";

// =============================================
// KAYIT OL
// =============================================
export async function registerUser(formData: FormData): Promise<ApiResponse> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    phone: formData.get("phone"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  };

  const parsed = RegisterSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message ?? "Geçersiz form verisi",
    };
  }

  const { name, email, password, phone } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "Bu e-posta adresi zaten kayıtlı" };
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword,
      phone: phone || null,
    },
  });

  // E-posta doğrulama göndер
  try {
    const token = uuidv4();
    await prisma.verificationToken.create({
      data: {
        token,
        identifier: email,
        type: "EMAIL_VERIFICATION",
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000), // 24 saat
        userId: user.id,
      },
    });
    await sendEmailVerificationEmail(email, token);
  } catch {
    // Mail gönderimi başarısız olsa bile kayıt tamamlandı
    console.error("Email verification send failed");
  }

  return { success: true, message: "Hesabınız başarıyla oluşturuldu" };
}

// =============================================
// GİRİŞ YAP
// =============================================
export async function loginUser(formData: FormData): Promise<ApiResponse> {
  try {
    await signIn("credentials", {
      email: formData.get("email"),
      password: formData.get("password"),
      redirect: false,
    });
    return { success: true };
  } catch (error) {
    return {
      success: false,
      error: "E-posta veya şifre hatalı",
    };
  }
}

// =============================================
// ÇIKIŞ YAP
// =============================================
export async function logoutUser() {
  await signOut({ redirectTo: "/" });
}

// =============================================
// ŞİFRE UNUTMA
// =============================================
export async function forgotPassword(formData: FormData): Promise<ApiResponse> {
  const parsed = ForgotPasswordSchema.safeParse({
    email: formData.get("email"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const { email } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Güvenlik: kullanıcı bulunsun ya da bulunmasın aynı yanıt ver
  if (!user) {
    return {
      success: true,
      message:
        "Eğer bu e-posta kayıtlıysa şifre sıfırlama linki gönderildi",
    };
  }

  // Eski tokenları temizle
  await prisma.verificationToken.deleteMany({
    where: { identifier: email, type: "PASSWORD_RESET" },
  });

  const token = uuidv4();
  await prisma.verificationToken.create({
    data: {
      token,
      identifier: email,
      type: "PASSWORD_RESET",
      expires: new Date(Date.now() + 60 * 60 * 1000), // 1 saat
      userId: user.id,
    },
  });

  try {
    await sendPasswordResetEmail(email, token);
  } catch (err) {
    console.error("Şifre sıfırlama maili gönderilemedi:", err);
    // Token'ı sil — mail gidemediyse geçersiz token kalmasın
    await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
    return {
      success: false,
      error:
        "E-posta gönderilemedi. Lütfen daha sonra tekrar deneyin veya yönetici ile iletişime geçin.",
    };
  }

  return {
    success: true,
    message: "Eğer bu e-posta kayıtlıysa şifre sıfırlama linki gönderildi",
  };
}

// =============================================
// ŞİFRE SIFIRLA
// =============================================
export async function resetPassword(formData: FormData): Promise<ApiResponse> {
  const parsed = ResetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const { token, password } = parsed.data;

  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (
    !verificationToken ||
    verificationToken.type !== "PASSWORD_RESET" ||
    verificationToken.expires < new Date()
  ) {
    return {
      success: false,
      error: "Geçersiz veya süresi dolmuş şifre sıfırlama linki",
    };
  }

  const hashedPassword = await bcrypt.hash(password, 12);

  await prisma.user.update({
    where: { email: verificationToken.identifier },
    data: { password: hashedPassword },
  });

  await prisma.verificationToken.delete({ where: { token } });

  return { success: true, message: "Şifreniz başarıyla güncellendi" };
}

// =============================================
// E-POSTA DOĞRULA
// =============================================
export async function verifyEmail(token: string): Promise<ApiResponse> {
  const verificationToken = await prisma.verificationToken.findUnique({
    where: { token },
  });

  if (
    !verificationToken ||
    verificationToken.type !== "EMAIL_VERIFICATION" ||
    verificationToken.expires < new Date()
  ) {
    return {
      success: false,
      error: "Geçersiz veya süresi dolmuş doğrulama linki",
    };
  }

  await prisma.user.update({
    where: { email: verificationToken.identifier },
    data: { emailVerified: new Date() },
  });

  await prisma.verificationToken.delete({ where: { token } });

  return { success: true, message: "E-posta adresiniz başarıyla doğrulandı" };
}

// =============================================
// PROFİL GÜNCELLE
// =============================================
export async function updateProfile(formData: FormData): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  const parsed = UpdateProfileSchema.safeParse({
    name: formData.get("name"),
    phone: formData.get("phone"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  await prisma.user.update({
    where: { id: session.user.id },
    data: {
      name: parsed.data.name,
      phone: parsed.data.phone || null,
    },
  });

  revalidatePath("/hesabim");
  return { success: true, message: "Profil bilgileriniz güncellendi" };
}

// =============================================
// ŞİFRE DEĞİŞTİR
// =============================================
export async function changePassword(
  formData: FormData
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  const parsed = ChangePasswordSchema.safeParse({
    currentPassword: formData.get("currentPassword"),
    newPassword: formData.get("newPassword"),
    confirmPassword: formData.get("confirmPassword"),
  });

  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (!user?.password) {
    return {
      success: false,
      error: "Bu hesap şifre ile giriş desteklemiyor (Google ile giriş yapılmış olabilir)",
    };
  }

  const isValid = await bcrypt.compare(
    parsed.data.currentPassword,
    user.password
  );

  if (!isValid) {
    return { success: false, error: "Mevcut şifre hatalı" };
  }

  const hashedPassword = await bcrypt.hash(parsed.data.newPassword, 12);
  await prisma.user.update({
    where: { id: session.user.id },
    data: { password: hashedPassword },
  });

  return { success: true, message: "Şifreniz başarıyla güncellendi" };
}
import type { LoginInput, RegisterInput } from "@/validations";

// =============================================
// CLIENT-CALLABLE AUTH ACTIONS
// =============================================

/**
 * Login with credentials — accepts plain object (not FormData).
 * Used by client components with react-hook-form.
 */
export async function loginWithCredentials(data: LoginInput): Promise<ApiResponse> {
  try {
    await signIn("credentials", {
      email: data.email,
      password: data.password,
      redirect: false,
    });
    return { success: true };
  } catch {
    return { success: false, error: "E-posta veya şifre hatalı" };
  }
}

/**
 * Register — accepts plain object (react-hook-form compatible).
 * Maps to the registerUser action internally.
 */
export async function register(data: RegisterInput & { acceptTerms?: boolean; surname?: string }): Promise<ApiResponse> {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return { success: false, error: "Bu e-posta adresi zaten kayıtlı" };

  const hashedPassword = await bcrypt.hash(data.password, 12);
  const fullName = data.surname ? `${data.name} ${data.surname}` : data.name;

  const user = await prisma.user.create({
    data: {
      name: fullName,
      email: data.email,
      password: hashedPassword,
      phone: data.phone || null,
    },
  });

  try {
    const token = uuidv4();
    await prisma.verificationToken.create({
      data: {
        token,
        identifier: data.email,
        type: "EMAIL_VERIFICATION",
        expires: new Date(Date.now() + 24 * 60 * 60 * 1000),
        userId: user.id,
      },
    });
    await sendEmailVerificationEmail(data.email, token);
  } catch {
    console.error("Email verification send failed");
  }

  return { success: true, message: "Hesabınız başarıyla oluşturuldu" };
}
