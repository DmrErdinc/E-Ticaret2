import type { Metadata } from "next";
import { Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import { Toaster } from "sonner";
import { getAllSettings } from "@/lib/settings";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAllSettings();

  return {
    title: {
      default: settings.seo_title || settings.site_name || "HİERA",
      template: `%s | ${settings.site_name || "HİERA"}`,
    },
    description:
      settings.seo_description ||
      settings.site_description ||
      "Premium butik moda ve aksesuar koleksiyonu",
    keywords: settings.seo_keywords || "butik, moda, kadın giyim, aksesuar",
    metadataBase: new URL(
      process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000"
    ),
    openGraph: {
      type: "website",
      locale: "tr_TR",
      siteName: settings.site_name || "HİERA",
      title: settings.seo_title || settings.site_name || "HİERA",
      description:
        settings.seo_description || "Premium butik moda ve aksesuar",
      images: settings.seo_og_image
        ? [{ url: settings.seo_og_image }]
        : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: settings.seo_title || settings.site_name || "HİERA",
      description:
        settings.seo_description || "Premium butik moda ve aksesuar",
    },
    robots: {
      index: true,
      follow: true,
    },
    icons: {
      icon: settings.site_favicon || "/favicon.ico",
      shortcut: settings.site_favicon || "/favicon.ico",
    },
  };
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="tr" className={`${inter.variable} ${cormorant.variable}`}>
      <head />
      <body className="min-h-screen antialiased">
        {children}
        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              fontFamily: "var(--font-inter)",
              fontSize: "14px",
            },
          }}
        />
      </body>
    </html>
  );
}
