import { auth } from "@/lib/auth";
import { UserRole } from "@prisma/client";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Admin rotalarına erişim için gerekli roller
const ADMIN_ROLES: UserRole[] = [
  UserRole.SUPER_ADMIN,
  UserRole.ADMIN,
  UserRole.EDITOR,
];

// Auth gerektiren müşteri rotaları
const PROTECTED_CUSTOMER_PATHS = [
  "/hesabim",
  "/siparis",
  "/odeme",
];

export default auth(async function middleware(req: NextRequest & { auth: unknown }) {
  const { nextUrl } = req;
  const session = (req as { auth?: { user?: { role?: UserRole } } }).auth;
  const isLoggedIn = !!session?.user;
  const userRole = session?.user?.role;

  // Admin panel koruma
  if (nextUrl.pathname.startsWith("/admin")) {
    if (!isLoggedIn) {
      return NextResponse.redirect(new URL("/giris?callbackUrl=/admin", req.url));
    }
    if (!userRole || !ADMIN_ROLES.includes(userRole)) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return NextResponse.next();
  }

  // Müşteri korumalı rotalar
  const isProtectedCustomerPath = PROTECTED_CUSTOMER_PATHS.some((path) =>
    nextUrl.pathname.startsWith(path)
  );

  if (isProtectedCustomerPath && !isLoggedIn) {
    return NextResponse.redirect(
      new URL(`/giris?callbackUrl=${nextUrl.pathname}`, req.url)
    );
  }

  // Giriş yapmış kullanıcının auth sayfalarına erişimi
  if (isLoggedIn && ["/giris", "/kayit"].includes(nextUrl.pathname)) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return NextResponse.next();
});

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|uploads|robots.txt|sitemap.xml).*)",
  ],
};
