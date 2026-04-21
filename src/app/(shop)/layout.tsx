import { auth } from "@/lib/auth";
import { getAllSettings } from "@/lib/settings";
import { prisma } from "@/lib/prisma";
import { Header } from "@/components/shop/header";
import { Footer } from "@/components/shop/footer";
import { Providers } from "@/components/shared/providers";
import { FloatingContactWidget } from "@/components/shop/floating-contact-widget";

async function getCategories() {
  return prisma.category.findMany({
    where: { isActive: true, parentId: null },
    include: {
      children: {
        where: { isActive: true },
        orderBy: { sortOrder: "asc" },
        select: { id: true, name: true, slug: true },
      },
    },
    orderBy: { sortOrder: "asc" },
  });
}

export default async function ShopLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [session, settings, categories] = await Promise.all([
    auth(),
    getAllSettings(),
    getCategories(),
  ]);

  // Duyuru barı
  const announcementEnabled = settings.announcement_bar_enabled === "true";
  const announcementText = settings.announcement_bar_text;
  const announcementBg = settings.announcement_bar_bg || "#9e3055";
  const announcementColor = settings.announcement_bar_color || "#ffffff";

  // Floating widget
  const widgetWhatsapp = settings.widget_whatsapp_enabled !== "false" ? settings.contact_whatsapp : undefined;
  const widgetInstagram = settings.widget_instagram_enabled !== "false" ? settings.social_instagram : undefined;
  const widgetMessage = settings.widget_whatsapp_message || "Merhaba! Yardımcı olmamı ister misiniz?";

  return (
    <Providers session={session}>
      {/* Duyuru barı */}
      {announcementEnabled && announcementText && (
        <div
          className="announcement-bar text-xs tracking-wider"
          style={{ backgroundColor: announcementBg, color: announcementColor }}
        >
          {announcementText}
        </div>
      )}

      {/* Header */}
      <Header settings={settings} categories={categories} />

      {/* Main content */}
      <main className="min-h-screen">{children}</main>

      {/* Footer */}
      <Footer settings={settings} />

      {/* Floating Contact Widget */}
      <FloatingContactWidget
        whatsapp={widgetWhatsapp}
        instagram={widgetInstagram}
        whatsappMessage={widgetMessage}
      />
    </Providers>
  );
}
