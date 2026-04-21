import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import slugify from "slugify";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function createSlug(text: string): string {
  return slugify(text, {
    lower: true,
    strict: true,
    locale: "tr",
    replacement: "-",
  });
}

export function formatCurrency(
  amount: number | string | { toNumber: () => number },
  currency = "TRY"
): string {
  const num =
    typeof amount === "object" ? amount.toNumber() : Number(amount);

  return new Intl.NumberFormat("tr-TR", {
    style: "currency",
    currency,
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatDate(date: Date | string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  }).format(new Date(date));
}

export function formatDateTime(date: Date | string): string {
  return new Intl.DateTimeFormat("tr-TR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(date));
}

export function generateOrderNumber(): string {
  const date = new Date();
  const year = date.getFullYear().toString().slice(-2);
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const random = Math.floor(Math.random() * 100000)
    .toString()
    .padStart(5, "0");
  return `HR${year}${month}${day}${random}`;
}

export function calculateDiscountPercentage(
  price: number,
  discountPrice: number
): number {
  if (price <= 0 || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength).trim() + "...";
}

export function getImageUrl(path: string | null | undefined): string {
  if (!path) return "/images/placeholder.jpg";
  if (path.startsWith("http")) return path;
  return path.startsWith("/") ? path : `/${path}`;
}

export function formatPhoneNumber(phone: string): string {
  const cleaned = phone.replace(/\D/g, "");
  if (cleaned.startsWith("90")) {
    const number = cleaned.slice(2);
    return `+90 ${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6, 8)} ${number.slice(8)}`;
  }
  if (cleaned.startsWith("0")) {
    const number = cleaned.slice(1);
    return `0${number.slice(0, 3)} ${number.slice(3, 6)} ${number.slice(6, 8)} ${number.slice(8)}`;
  }
  return phone;
}

export function isValidTurkishPhone(phone: string): boolean {
  const cleaned = phone.replace(/\D/g, "");
  // 5xxxxxxxxx (10 hane) veya 05xxxxxxxxx (11 hane) veya +905xxxxxxxxx (13 hane)
  return (
    /^5[0-9]{9}$/.test(cleaned) ||
    /^05[0-9]{9}$/.test(cleaned) ||
    /^905[0-9]{9}$/.test(cleaned) ||
    /^\+?905[0-9]{9}$/.test(phone.replace(/\s/g, ""))
  );
}

export function paginate<T>(
  items: T[],
  page: number,
  pageSize: number
): { items: T[]; total: number; totalPages: number; page: number } {
  const total = items.length;
  const totalPages = Math.ceil(total / pageSize);
  const offset = (page - 1) * pageSize;
  return {
    items: items.slice(offset, offset + pageSize),
    total,
    totalPages,
    page,
  };
}

export function getInitials(name: string | null | undefined): string {
  if (!name) return "?";
  return name
    .split(" ")
    .map((n) => n[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}
