import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAllSettings } from "@/lib/settings";
import { Heart, Award, Leaf, Users } from "lucide-react";

export const metadata: Metadata = {
  title: "Hakkımızda — HİERA",
  description: "HİERA — Türkiye'nin premium butik moda markası hakkında her şey. Hikayemiz, değerlerimiz ve vizyonumuz.",
};

export default async function HakkimizdaPage() {
  const [staticPage, settings] = await Promise.all([
    prisma.staticPage.findFirst({
      where: { slug: "hakkimizda", isActive: true },
      select: { title: true, content: true },
    }),
    getAllSettings(),
  ]);

  const values = [
    { icon: Heart, title: "Tutku", desc: "Her ürünü moda sevgisiyle tasarlıyor, kalite ile buluşturuyoruz." },
    { icon: Award, title: "Kalite", desc: "Yalnızca premium kumaş ve malzemeler kullanarak en yüksek standartları sunuyoruz." },
    { icon: Leaf, title: "Sürdürülebilirlik", desc: "Çevre dostu üretim süreçleri ve sorumlu tedarik zinciri ile geleceğe önem veriyoruz." },
    { icon: Users, title: "Müşteri Odaklılık", desc: "Her müşterimizin deneyimi bizim için önceliklidir. Kişisel hizmet anlayışımız farklılaşır." },
  ];

  return (
    <div>
      {/* Hero */}
      <div className="bg-HİERA-950 text-white py-20 px-4 text-center">
        <p className="text-xs font-semibold tracking-[0.3em] uppercase text-HİERA-300 mb-4">
          {settings.site_tagline || "Premium Butik Moda"}
        </p>
        <h1 className="font-display text-5xl md:text-6xl font-light mb-4">
          {settings.site_name || "HİERA"}
        </h1>
        <div className="w-12 h-px bg-HİERA-400 mx-auto mb-6" />
        <p className="text-cream-300 text-lg font-light max-w-md mx-auto">
          Türkiye&apos;nin premium butik moda deneyimi
        </p>
      </div>

      <div className="container mx-auto px-4 lg:px-8 max-w-4xl py-16 space-y-16">

        {/* Story */}
        {staticPage?.content ? (
          <section>
            <div
              className="prose prose-neutral max-w-none prose-headings:font-display prose-headings:font-light prose-a:text-HİERA-600"
              dangerouslySetInnerHTML={{ __html: staticPage.content }}
            />
          </section>
        ) : (
          <section className="text-center max-w-2xl mx-auto">
            <h2 className="font-display text-3xl font-light mb-6">Hikayemiz</h2>
            <p className="text-muted-foreground leading-relaxed mb-4">
              HİERA, 2024 yılında Türkiye&apos;nin premium moda dünyasına yeni bir soluk getirmek amacıyla kuruldu.
              Kaliteli kumaşlar, özenli işçilik ve zamansız tasarımları bir araya getirerek modern kadların
              stil ihtiyacına çözüm sunuyoruz.
            </p>
            <p className="text-muted-foreground leading-relaxed">
              Her koleksiyonumuzda, modayı bir yaşam biçimi olarak benimseyen kadınlara ilham vermeyi hedefliyoruz.
              Satın aldığınız her ürünün arkasında bir hikaye, bir özen ve bir tutku var.
            </p>
          </section>
        )}

        {/* Values */}
        <section>
          <h2 className="font-display text-3xl font-light text-center mb-10">Değerlerimiz</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {values.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="flex gap-5 p-6 bg-white border border-border rounded-2xl hover:border-HİERA-200 hover:shadow-sm transition-all"
              >
                <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-HİERA-50">
                  <Icon className="h-5 w-5 text-HİERA-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-base mb-1">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Stats */}
        <section className="bg-HİERA-50 rounded-2xl p-10">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            {[
              { value: "500+", label: "Ürün Çeşidi" },
              { value: "10K+", label: "Mutlu Müşteri" },
              { value: "%100", label: "Orijinal Ürün" },
              { value: "1-3", label: "Gün Teslimat" },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="font-display text-4xl font-light text-HİERA-700 mb-1">{stat.value}</p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
