import type { Metadata } from "next";
import { getAllSettings } from "@/lib/settings";
import { ContactForm } from "./_components/contact-form";
import { Mail, Phone, MapPin, Clock, Instagram, Facebook } from "lucide-react";

export const metadata: Metadata = {
  title: "İletişim — HİERA",
  description: "HİERA ile iletişime geçin. Sorularınız için e-posta, telefon ve sosyal medya kanallarımızdan ulaşabilirsiniz.",
};

export default async function ContactPage() {
  const settings = await getAllSettings();

  const contactInfo = [
    {
      icon: Phone,
      label: "Telefon",
      value: settings.contact_phone || "+90 212 000 00 00",
      href: `tel:${(settings.contact_phone || "").replace(/\s/g, "")}`,
    },
    {
      icon: Mail,
      label: "E-posta",
      value: settings.contact_email || "info@hiera.com.tr",
      href: `mailto:${settings.contact_email || "info@hiera.com.tr"}`,
    },
    {
      icon: MapPin,
      label: "Adres",
      value: settings.contact_address || "İstanbul, Türkiye",
    },
    {
      icon: Clock,
      label: "Çalışma Saatleri",
      value: "Hafta içi 09:00 – 18:00",
    },
  ];

  const socialLinks = [
    { icon: Instagram, href: settings.social_instagram, label: "Instagram" },
    { icon: Facebook, href: settings.social_facebook, label: "Facebook" },
  ].filter((s) => s.href);

  const whatsappNumber = settings.contact_whatsapp;

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-5xl">
      {/* Header */}
      <div className="text-center mb-12">
        <p className="text-xs font-semibold tracking-[0.2em] uppercase text-HİERA-500 mb-3">Bize Ulaşın</p>
        <h1 className="font-display text-4xl md:text-5xl font-light mb-3">İletişim</h1>
        <p className="text-muted-foreground text-sm max-w-md mx-auto">
          Sorularınız, önerileriniz veya işbirliği için bize yazabilirsiniz.
          En kısa sürede geri dönüş yapacağız.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-10">
        {/* Contact info */}
        <div className="lg:col-span-2 space-y-6">
          <div className="space-y-4">
            {contactInfo.map(({ icon: Icon, label, value, href }) => (
              <div key={label} className="flex items-start gap-4">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-HİERA-50">
                  <Icon className="h-4 w-4 text-HİERA-600" />
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{label}</p>
                  {href ? (
                    <a href={href} className="text-sm text-foreground hover:text-HİERA-600 transition-colors">
                      {value}
                    </a>
                  ) : (
                    <p className="text-sm text-foreground">{value}</p>
                  )}
                </div>
              </div>
            ))}
          </div>

          {socialLinks.length > 0 && (
            <div>
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-3">Sosyal Medya</p>
              <div className="flex gap-3">
                {socialLinks.map(({ icon: Icon, href, label }) => (
                  <a
                    key={label}
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-10 w-10 items-center justify-center rounded-xl border border-border hover:border-HİERA-300 hover:bg-HİERA-50 transition-all"
                  >
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </a>
                ))}
              </div>
            </div>
          )}

          {/* WhatsApp */}
          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber.replace(/[^0-9]/g, "")}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 px-4 py-3 bg-green-50 border border-green-200 rounded-xl hover:bg-green-100 transition-colors"
            >
              <svg className="h-5 w-5 text-green-600" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              <span className="text-sm font-medium text-green-700">WhatsApp ile Yazın</span>
            </a>
          )}
        </div>

        {/* Contact form */}
        <div className="lg:col-span-3">
          <div className="bg-white border border-border rounded-2xl p-6 md:p-8">
            <h2 className="font-display text-xl font-light mb-6">Mesaj Gönderin</h2>
            <ContactForm />
          </div>
        </div>
      </div>
    </div>
  );
}
