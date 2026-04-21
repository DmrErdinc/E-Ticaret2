import Image from "next/image";
import Link from "next/link";
import { getImageUrl } from "@/lib/utils";

interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  description: string | null;
  imageUrl: string;
  linkUrl: string | null;
  buttonText: string | null;
}

export function CampaignBanners({ banners }: { banners: Banner[] }) {
  if (!banners.length) return null;

  if (banners.length === 1) {
    const banner = banners[0];
    return (
      <section className="py-8 px-4 lg:px-8">
        <div className="container mx-auto">
          <BannerCard banner={banner} className="h-64 md:h-80" />
        </div>
      </section>
    );
  }

  return (
    <section className="py-8 px-4 lg:px-8">
      <div className="container mx-auto">
        <div className={`grid gap-4 ${banners.length === 2 ? "grid-cols-1 md:grid-cols-2" : "grid-cols-1 md:grid-cols-3"}`}>
          {banners.map((banner, i) => (
            <BannerCard
              key={banner.id}
              banner={banner}
              className={`h-56 md:h-72 ${banners.length === 3 && i === 0 ? "md:col-span-2" : ""}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}

function BannerCard({ banner, className }: { banner: Banner; className?: string }) {
  const inner = (
    <div className={`relative overflow-hidden rounded-xl group cursor-pointer ${className}`}>
      {banner.imageUrl ? (
        <Image
          src={getImageUrl(banner.imageUrl)}
          alt={banner.title || "Kampanya"}
          fill
          className="object-cover transition-transform duration-700 group-hover:scale-105"
          sizes="(max-width: 768px) 100vw, 50vw"
        />
      ) : (
        <div className="absolute inset-0 bg-gradient-to-br from-HİERA-700 to-HİERA-900" />
      )}
      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent" />
      <div className="absolute bottom-6 left-6 right-6">
        {banner.subtitle && (
          <p className="text-[10px] font-medium tracking-[0.2em] uppercase text-cream-200/90 mb-1">{banner.subtitle}</p>
        )}
        {banner.title && (
          <h3 className="font-display text-xl md:text-2xl font-light text-white mb-2">{banner.title}</h3>
        )}
        {banner.description && (
          <p className="text-xs text-cream-100/80 mb-3 line-clamp-2">{banner.description}</p>
        )}
        {banner.buttonText && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium tracking-wider uppercase text-white border-b border-white/50 pb-0.5 group-hover:border-white transition-colors">
            {banner.buttonText} →
          </span>
        )}
      </div>
    </div>
  );

  return banner.linkUrl ? <Link href={banner.linkUrl}>{inner}</Link> : inner;
}
