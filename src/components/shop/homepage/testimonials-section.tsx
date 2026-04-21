import { Star } from "lucide-react";
import { cn } from "@/lib/utils";

interface TestimonialsSectionProps {
  sectionData?: {
    title?: string | null;
    subtitle?: string | null;
    content?: unknown;
  } | null;
}

interface Testimonial {
  name: string;
  text: string;
  rating: number;
  location?: string;
}

const DEFAULT_TESTIMONIALS: Testimonial[] = [
  { name: "Ayşe K.", text: "Ürün kalitesi mükemmel, kargo çok hızlı geldi. Saten elbise tam beklediğim gibi. Kesinlikle tekrar alacağım!", rating: 5, location: "İstanbul" },
  { name: "Zeynep M.", text: "HİERA'nın koleksiyonlarını çok seviyorum. Her alışverişimde harika bir deneyim yaşıyorum.", rating: 5, location: "Ankara" },
  { name: "Selin A.", text: "Müşteri hizmetleri çok ilgili ve yardımsever. İade sürecinde de sorunsuz bir deneyim yaşadım.", rating: 5, location: "İzmir" },
  { name: "Elif T.", text: "Premium kalite, uygun fiyat. Blazer ceketim inanılmaz kaliteli, arkadaşlarım sürekli soruyor nereden aldığımı.", rating: 5, location: "İstanbul" },
];

export function TestimonialsSection({ sectionData }: TestimonialsSectionProps) {
  const title = sectionData?.title || "Müşteri Yorumları";
  const contentData = sectionData?.content as { testimonials?: Testimonial[] } | undefined;
  const testimonials: Testimonial[] = contentData?.testimonials || DEFAULT_TESTIMONIALS;

  return (
    <section className="py-16 md:py-20 bg-HİERA-950">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Heading */}
        <div className="mb-12 text-center">
          <p className="text-[10px] font-medium tracking-[0.3em] uppercase text-HİERA-300/70 mb-2">
            Mutlu Müşteriler
          </p>
          <h2 className="font-display text-3xl md:text-4xl font-light text-white">{title}</h2>
          <div className="mt-4 mx-auto h-px w-12 bg-HİERA-500" />
        </div>

        {/* Testimonials grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {testimonials.map((t, i) => (
            <div
              key={i}
              className="relative rounded-xl border border-cream-100/10 bg-cream-100/5 p-6 backdrop-blur-sm hover:border-HİERA-400/30 transition-colors duration-300"
            >
              {/* Quote mark */}
              <div className="absolute -top-3 left-6 font-display text-5xl text-HİERA-500/40 leading-none">
                &quot;
              </div>

              {/* Stars */}
              <div className="flex gap-0.5 mb-4">
                {Array.from({ length: 5 }).map((_, si) => (
                  <Star
                    key={si}
                    className={cn(
                      "h-3.5 w-3.5",
                      si < t.rating ? "text-gold-400 fill-gold-400" : "text-cream-100/20"
                    )}
                  />
                ))}
              </div>

              {/* Text */}
              <p className="text-sm text-cream-100/75 leading-relaxed mb-5 line-clamp-4">
                {t.text}
              </p>

              {/* Author */}
              <div className="flex items-center gap-3">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-HİERA-700/60 text-cream-100 text-sm font-medium">
                  {t.name.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium text-cream-100">{t.name}</p>
                  {t.location && (
                    <p className="text-[11px] text-cream-100/50">{t.location}</p>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
