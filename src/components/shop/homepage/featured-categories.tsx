import Link from "next/link";
import Image from "next/image";
import { getImageUrl } from "@/lib/utils";
import { ArrowRight } from "lucide-react";

interface Category {
  id: string;
  name: string;
  slug: string;
  image?: string | null;
  description?: string | null;
}

interface FeaturedCategoriesProps {
  categories: Category[];
  sectionData?: { title?: string | null; subtitle?: string | null } | null;
}

// Giyim ve Aksesuar için varsayılan gradient renkleri ve etiketler
const CATEGORY_STYLES: Record<
  string,
  { gradient: string; label: string; description: string; emoji: string }
> = {
  giyim: {
    gradient: "from-HİERA-900/70 via-HİERA-800/40 to-transparent",
    label: "Koleksiyonu Keşfet",
    description: "Sezonun en şık parçaları",
    emoji: "👗",
  },
  aksesuar: {
    gradient: "from-stone-900/70 via-stone-800/40 to-transparent",
    label: "Tamamlayıcı Parçalar",
    description: "Her tarza uygun aksesuarlar",
    emoji: "✨",
  },
};

export function FeaturedCategories({ categories, sectionData }: FeaturedCategoriesProps) {
  const title = sectionData?.title || "Kategoriler";
  const subtitle = sectionData?.subtitle || "Koleksiyonumuzu Keşfedin";

  // Sadece giyim ve aksesuar'ı filtrele, sırasıyla göster
  const priority = ["giyim", "aksesuar"];
  const sorted = [
    ...priority
      .map((slug) => categories.find((c) => c.slug === slug))
      .filter(Boolean),
    ...categories.filter((c) => !priority.includes(c.slug)),
  ] as Category[];

  // Sadece 2 kategori göster
  const displayed = sorted.slice(0, 2);

  // Eğer hiç kategori yoksa fallback
  if (displayed.length === 0) return null;

  // Tek kategori ise tam genişlik
  const isSingle = displayed.length === 1;

  return (
    <section className="py-16 md:py-20 bg-white">
      <div className="container mx-auto px-4 lg:px-8">
        {/* Heading */}
        <div className="mb-10 text-center">
          <p className="section-subtitle">{subtitle}</p>
          <h2 className="section-title mt-1">{title}</h2>
          <div className="mt-4 mx-auto h-px w-12 bg-HİERA-400" />
        </div>

        {/* Two-column hero cards */}
        <div
          className={
            isSingle
              ? "grid grid-cols-1 gap-5 max-w-2xl mx-auto"
              : "grid grid-cols-1 md:grid-cols-2 gap-5"
          }
        >
          {displayed.map((cat) => {
            const style = CATEGORY_STYLES[cat.slug] ?? {
              gradient: "from-HİERA-900/70 via-HİERA-800/40 to-transparent",
              label: "Keşfedin",
              description: "Koleksiyonumuzu inceleyin",
              emoji: "🛍️",
            };

            return (
              <Link
                key={cat.id}
                href={`/kategori/${cat.slug}`}
                className="group relative overflow-hidden rounded-2xl bg-cream-100 aspect-[4/5] md:aspect-[3/4] flex items-end"
                aria-label={cat.name}
              >
                {/* Background image or gradient placeholder */}
                {cat.image ? (
                  <Image
                    src={getImageUrl(cat.image)}
                    alt={cat.name}
                    fill
                    className="object-cover transition-transform duration-700 group-hover:scale-105"
                    sizes="(max-width: 768px) 100vw, 50vw"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-cream-200 to-HİERA-100">
                    <span className="text-8xl opacity-30 group-hover:scale-110 transition-transform duration-500">
                      {style.emoji}
                    </span>
                  </div>
                )}

                {/* Gradient overlay */}
                <div
                  className={`absolute inset-0 bg-gradient-to-t ${style.gradient} transition-opacity duration-300 group-hover:opacity-90`}
                />

                {/* Content */}
                <div className="relative z-10 p-6 md:p-8 w-full">
                  {cat.description && (
                    <p className="text-white/70 text-xs tracking-widest uppercase mb-1 font-medium">
                      {style.description}
                    </p>
                  )}
                  <h3 className="font-display text-3xl md:text-4xl font-light text-white tracking-wide mb-3">
                    {cat.name}
                  </h3>
                  <div className="flex items-center gap-2 text-white/90 text-sm font-medium group-hover:gap-4 transition-all duration-300">
                    <span>{style.label}</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-300" />
                  </div>
                </div>


              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}
