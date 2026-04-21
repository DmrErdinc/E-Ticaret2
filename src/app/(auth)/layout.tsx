import type { Metadata } from "next";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAllSettings } from "@/lib/settings";
import { Providers } from "@/components/shared/providers";
import Image from "next/image";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Giriş Yap",
  robots: { index: false },
};

export default async function AuthLayout({ children }: { children: React.ReactNode }) {
  const [session, settings] = await Promise.all([auth(), getAllSettings()]);
  if (session) redirect("/hesabim");

  const siteName = settings.site_name || "HİERA";
  const siteLogo = settings.site_logo;

  return (
    <Providers session={null}>
      <div className="min-h-screen flex">
        {/* Left: decorative */}
        <div className="hidden lg:flex lg:w-1/2 relative flex-col items-center justify-center bg-HİERA-950 overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-br from-HİERA-900 via-HİERA-800 to-HİERA-950" />
          {/* Pattern */}
          <div
            className="absolute inset-0 opacity-5"
            style={{
              backgroundImage: "radial-gradient(circle at 1px 1px, white 1px, transparent 0)",
              backgroundSize: "32px 32px",
            }}
          />
          {/* Content */}
          <div className="relative z-10 text-center px-12">
            <Link href="/" className="inline-block mb-8">
              {siteLogo ? (
                <Image src={siteLogo} alt={siteName} width={150} height={50} className="brightness-0 invert" />
              ) : (
                <span className="font-display text-4xl font-light tracking-[0.3em] text-white">{siteName}</span>
              )}
            </Link>
            <p className="font-display text-2xl font-light text-cream-100/70 leading-relaxed">
              Premium Butik Moda
            </p>
            <div className="mt-8 h-px w-16 bg-HİERA-500/60 mx-auto" />
            <p className="mt-8 text-sm text-cream-100/50 leading-relaxed max-w-xs">
              Koleksiyonumuzu keşfetmek ve özel avantajlardan yararlanmak için giriş yapın.
            </p>
          </div>
        </div>

        {/* Right: form */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 py-12 lg:px-16 bg-white">
          {/* Mobile logo */}
          <div className="lg:hidden mb-8">
            <Link href="/">
              {siteLogo ? (
                <Image src={siteLogo} alt={siteName} width={120} height={40} className="object-contain" />
              ) : (
                <span className="font-display text-3xl font-light tracking-[0.25em] text-HİERA-700">{siteName}</span>
              )}
            </Link>
          </div>

          <div className="w-full max-w-md">{children}</div>

          <p className="mt-8 text-center text-xs text-muted-foreground">
            © {new Date().getFullYear()} {siteName}. Tüm hakları saklıdır.
          </p>
        </div>
      </div>
    </Providers>
  );
}
