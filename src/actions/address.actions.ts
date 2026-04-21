"use server";

import { prisma } from "@/lib/prisma";
import { auth } from "@/lib/auth";
import { AddressSchema } from "@/validations";
import { revalidatePath } from "next/cache";
import type { ApiResponse } from "@/types";

function normalizeOptionalString(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

function toPositiveNumber(value: FormDataEntryValue | null) {
  if (typeof value !== "string") return undefined;
  const trimmed = value.trim();
  if (!trimmed) return undefined;
  const parsed = Number(trimmed);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : undefined;
}

function buildAddressPayload(formData: FormData) {
  return {
    title: String(formData.get("title") ?? "").trim(),
    firstName: String(formData.get("firstName") ?? "").trim(),
    lastName: String(formData.get("lastName") ?? "").trim(),
    phone: String(formData.get("phone") ?? "").trim(),
    provinceId: toPositiveNumber(formData.get("provinceId")),
    districtId: toPositiveNumber(formData.get("districtId")),
    neighborhoodId: toPositiveNumber(formData.get("neighborhoodId")) ?? null,
    street: String(formData.get("street") ?? "").trim(),
    buildingNo: String(formData.get("buildingNo") ?? "").trim(),
    apartmentNo: normalizeOptionalString(formData.get("apartmentNo")),
    postalCode: normalizeOptionalString(formData.get("postalCode")),
    addressDetail: normalizeOptionalString(formData.get("addressDetail")),
    isDefault: formData.get("isDefault") === "true",
  };
}

// =============================================
// ADRES LİSTESİ
// =============================================
export async function getUserAddresses() {
  const session = await auth();
  if (!session?.user?.id) return [];

  return prisma.address.findMany({
    where: { userId: session.user.id },
    include: {
      province: true,
      district: true,
      neighborhood: true,
    },
    orderBy: [{ isDefault: "desc" }, { createdAt: "desc" }],
  });
}

// =============================================
// ADRES EKLE
// =============================================
export async function addAddress(formData: FormData): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  const raw = buildAddressPayload(formData);

  const parsed = AddressSchema.safeParse(raw);
  if (!parsed.success) {
    return {
      success: false,
      error: parsed.error.errors[0]?.message,
    };
  }

  // Varsayılan adres: önceki varsayılanları kaldır
  if (parsed.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.user.id },
      data: { isDefault: false },
    });
  }

  await prisma.address.create({
    data: {
      ...parsed.data,
      userId: session.user.id,
    },
  });

  revalidatePath("/hesabim/adreslerim");
  return { success: true, message: "Adres başarıyla eklendi" };
}

// =============================================
// ADRES GÜNCELLE
// =============================================
export async function updateAddress(
  addressId: string,
  formData: FormData
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  const address = await prisma.address.findFirst({
    where: { id: addressId, userId: session.user.id },
  });

  if (!address) {
    return { success: false, error: "Adres bulunamadı" };
  }

  const raw = buildAddressPayload(formData);

  const parsed = AddressSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: parsed.error.errors[0]?.message };
  }

  if (parsed.data.isDefault) {
    await prisma.address.updateMany({
      where: { userId: session.user.id },
      data: { isDefault: false },
    });
  }

  await prisma.address.update({
    where: { id: addressId },
    data: parsed.data,
  });

  revalidatePath("/hesabim/adreslerim");
  return { success: true, message: "Adres güncellendi" };
}

// =============================================
// ADRES SİL
// =============================================
export async function deleteAddress(addressId: string): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  await prisma.address.deleteMany({
    where: { id: addressId, userId: session.user.id },
  });

  revalidatePath("/hesabim/adreslerim");
  return { success: true, message: "Adres silindi" };
}

// =============================================
// VARSAYILAN ADRES AYARLA
// =============================================
export async function setDefaultAddress(
  addressId: string
): Promise<ApiResponse> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "Oturum bulunamadı" };
  }

  await prisma.address.updateMany({
    where: { userId: session.user.id },
    data: { isDefault: false },
  });

  await prisma.address.updateMany({
    where: { id: addressId, userId: session.user.id },
    data: { isDefault: true },
  });

  revalidatePath("/hesabim/adreslerim");
  return { success: true, message: "Varsayılan adres güncellendi" };
}

// =============================================
// İL / İLÇE / MAHALLE VERİLERİ
// =============================================
export async function getProvinces() {
  return prisma.province.findMany({
    orderBy: { name: "asc" },
    select: { id: true, name: true, code: true },
  });
}

export async function getDistricts(provinceId: number) {
  return prisma.district.findMany({
    where: { provinceId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, provinceId: true },
  });
}

export async function getNeighborhoods(districtId: number) {
  return prisma.neighborhood.findMany({
    where: { districtId },
    orderBy: { name: "asc" },
    select: { id: true, name: true, districtId: true, postCode: true },
  });
}
