import Link from "next/link";
import Image from "next/image";
import { Instagram, Facebook, Twitter, Youtube, Music2 } from "lucide-react";
import { Separator } from "@/components/ui/separator";

interface FooterProps {
  settings: Record<string, string>;
}

export function Footer({ settings }: FooterProps) {
  const siteName = settings.site_name || "HİERA";
  const siteLogo = settings.site_logo;
  const footerText = settings.footer_text || `© ${new Date().getFullYear()} ${siteName}. Tüm hakları saklıdır.`;
  const footerAbout = settings.footer_about || "Premium butik moda ve aksesuar koleksiyonu.";
  const contactPhone = settings.contact_phone;
  const contactEmail = settings.contact_email;
  const contactAddress = settings.contact_address;

  const socialLinks = [
    { key: "social_instagram", icon: Instagram, label: "Instagram" },
    { key: "social_facebook", icon: Facebook, label: "Facebook" },
    { key: "social_twitter", icon: Twitter, label: "Twitter" },
    { key: "social_youtube", icon: Youtube, label: "YouTube" },
    { key: "social_tiktok", icon: Music2, label: "TikTok" },
  ].filter((s) => settings[s.key]);

  const shopLinks = [
    { label: "Yeni Gelenler", href: "/yeni-gelenler" },
    { label: "Çok Satanlar", href: "/cok-satanlar" },
    { label: "İndirimler", href: "/indirimler" },
    { label: "Giyim", href: "/kategori/giyim" },
    { label: "Aksesuar", href: "/kategori/aksesuar" },
  ];

  const infoLinks = [
    { label: "Hakkımızda", href: "/hakkimizda" },
    { label: "İletişim", href: "/iletisim" },
    { label: "SSS", href: "/sss" },
    { label: "Blog", href: "/blog" },
  ];

  const legalLinks = [
    { label: "Gizlilik Politikası", href: "/gizlilik-politikasi" },
    { label: "Teslimat ve Kargo", href: "/teslimat-ve-kargo" },
    { label: "İade ve Değişim", href: "/iade-ve-degisim" },
    { label: "KVKK", href: "/kvkk" },
    { label: "Mesafeli Satış Sözleşmesi", href: "/mesafeli-satis-sozlesmesi" },
  ];

  return (
    <footer className="bg-HİERA-950 text-cream-100">
      {/* Main footer */}
      <div className="container mx-auto px-4 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div className="lg:col-span-1">
            <Link href="/" className="inline-block mb-4">
              {siteLogo ? (
                <Image
                  src={siteLogo}
                  alt={siteName}
                  width={120}
                  height={40}
                  className="object-contain brightness-0 invert h-10"
                />
              ) : (
                <span className="font-display text-2xl font-semibold tracking-[0.25em] text-white">
                  {siteName}
                </span>
              )}
            </Link>
            <p className="text-sm text-cream-300 leading-relaxed mb-6 max-w-xs">{footerAbout}</p>

            {/* Social Media */}
            {socialLinks.length > 0 && (
              <div className="flex items-center gap-3">
                {socialLinks.map((social) => {
                  const Icon = social.icon;
                  return (
                    <a
                      key={social.key}
                      href={settings[social.key]}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={social.label}
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-cream-100/20 text-cream-300 hover:border-HİERA-400 hover:text-HİERA-300 transition-all duration-200"
                    >
                      <Icon className="h-4 w-4" />
                    </a>
                  );
                })}
              </div>
            )}
          </div>

          {/* Shop Links */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-cream-200 mb-5">
              Alışveriş
            </h3>
            <ul className="space-y-3">
              {shopLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream-300/80 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Info Links */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-cream-200 mb-5">
              Bilgi
            </h3>
            <ul className="space-y-3">
              {infoLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream-300/80 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
              {legalLinks.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-cream-300/80 hover:text-white transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-cream-200 mb-5">
              İletişim
            </h3>
            <ul className="space-y-3 text-sm text-cream-300/80">
              {contactPhone && (
                <li>
                  <a href={`tel:${contactPhone}`} className="hover:text-white transition-colors">
                    📞 {contactPhone}
                  </a>
                </li>
              )}
              {contactEmail && (
                <li>
                  <a href={`mailto:${contactEmail}`} className="hover:text-white transition-colors">
                    ✉️ {contactEmail}
                  </a>
                </li>
              )}
              {contactAddress && (
                <li className="leading-relaxed">
                  📍 {contactAddress}
                </li>
              )}
              {settings.contact_whatsapp && (
                <li>
                  <a
                    href={`https://wa.me/${settings.contact_whatsapp}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white transition-colors"
                  >
                    💬 WhatsApp ile yazın
                  </a>
                </li>
              )}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-cream-100/10">
        <div className="container mx-auto px-4 lg:px-8 py-5">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <p className="text-xs text-cream-300/60 text-center sm:text-left">{footerText}</p>
            <div className="flex items-center gap-1 text-xs text-cream-300/60">
              <span>Güvenli alışveriş</span>
              <span className="mx-2">•</span>
              <span>256-bit SSL</span>
              <span className="mx-2">•</span>
              <span>Shopier güvencesiyle</span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
