import { Suspense } from "react";
import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import { getAllSettings } from "@/lib/settings";
import { HeroSection } from "@/components/shop/homepage/hero-section";
import { FeaturedCategories } from "@/components/shop/homepage/featured-categories";
import { ProductSection } from "@/components/shop/homepage/product-section";
import { CampaignBanners } from "@/components/shop/homepage/campaign-banners";
import { TestimonialsSection } from "@/components/shop/homepage/testimonials-section";
import { NewsletterSection } from "@/components/shop/homepage/newsletter-section";
import { Skeleton } from "@/components/ui/skeleton";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getAllSettings();
  return {
    title: settings.seo_title || settings.site_name || "HİERA — Premium Butik Moda",
    description: settings.seo_description || "Türkiye'nin en zarif butik moda koleksiyonu",
  };
}

async function getHomepageData() {
  const [settings, sections, heroBanners, campaignBanners, categories, newProducts, bestSellers, discountedProducts] = await Promise.all([
    getAllSettings(),
    prisma.homepageSection.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.banner.findMany({
      where: { position: "HOMEPAGE_HERO", isActive: true },
      orderBy: { sortOrder: "asc" },
    }),
    prisma.banner.findMany({
      where: { position: "HOMEPAGE_CAMPAIGN", isActive: true },
      orderBy: { sortOrder: "asc" },
      take: 3,
    }),
    prisma.category.findMany({
      where: { isActive: true, parentId: null },
      orderBy: { sortOrder: "asc" },
      select: { id: true, name: true, slug: true, image: true, description: true },
      take: 8,
    }),
    prisma.product.findMany({
      where: { isActive: true, isNew: true },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.product.findMany({
      where: { isActive: true, isBestSeller: true },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
    prisma.product.findMany({
      where: { isActive: true, discountPrice: { not: null } },
      include: {
        images: { orderBy: { sortOrder: "asc" } },
        category: { select: { name: true, slug: true } },
        brand: { select: { name: true } },
      },
      orderBy: { createdAt: "desc" },
      take: 8,
    }),
  ]);

  return { settings, sections, heroBanners, campaignBanners, categories, newProducts, bestSellers, discountedProducts };
}

function mapProduct(p: Awaited<ReturnType<typeof getHomepageData>>["newProducts"][0]) {
  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    price: Number(p.price),
    discountPrice: p.discountPrice ? Number(p.discountPrice) : null,
    isFeatured: p.isFeatured,
    isNew: p.isNew,
    isBestSeller: p.isBestSeller,
    stock: p.stock,
    hasVariants: p.hasVariants,
    images: p.images.map((img) => ({
      url: img.url,
      thumbUrl: img.thumbUrl,
      isCover: img.isCover,
    })),
    category: p.category,
    brand: p.brand,
  };
}

export default async function HomePage() {
  const data = await getHomepageData();
  const { settings, sections, heroBanners, campaignBanners, categories, newProducts, bestSellers, discountedProducts } = data;

  const getSectionByType = (type: string) =>
    sections.find((s) => s.type === type);

  const heroSection = getSectionByType("HERO_SLIDER");
  const categoriesSection = getSectionByType("FEATURED_CATEGORIES");
  const newArrivalsSection = getSectionByType("NEW_ARRIVALS");
  const campaignSection = getSectionByType("CAMPAIGN_BANNERS");
  const bestSellersSection = getSectionByType("BEST_SELLERS");
  const discountedSection = getSectionByType("DISCOUNTED_PRODUCTS");
  const testimonialsSection = getSectionByType("TESTIMONIALS");
  const newsletterSection = getSectionByType("NEWSLETTER");

  return (
    <>
      {/* Hero */}
      {(!heroSection || heroSection.isActive) && (
        <Suspense fallback={<div className="h-[70vh] bg-cream-100 animate-pulse" />}>
          <HeroSection banners={heroBanners} sectionData={heroSection} settings={settings} />
        </Suspense>
      )}

      {/* Featured Categories */}
      {categoriesSection?.isActive !== false && categories.length > 0 && (
        <Suspense fallback={<div className="h-64 bg-white animate-pulse" />}>
          <FeaturedCategories categories={categories} sectionData={categoriesSection} />
        </Suspense>
      )}

      {/* New Arrivals */}
      {newArrivalsSection?.isActive !== false && newProducts.length > 0 && (
        <ProductSection
          title={newArrivalsSection?.title || "Yeni Gelenler"}
          subtitle={newArrivalsSection?.subtitle || "Bu Sezonun En Yeni Parçaları"}
          products={newProducts.map(mapProduct)}
          viewAllHref="/yeni-gelenler"
          sectionType="new"
        />
      )}

      {/* Campaign Banners */}
      {campaignSection?.isActive !== false && campaignBanners.length > 0 && (
        <CampaignBanners banners={campaignBanners} />
      )}

      {/* Best Sellers */}
      {bestSellersSection?.isActive !== false && bestSellers.length > 0 && (
        <ProductSection
          title={bestSellersSection?.title || "En Çok Satanlar"}
          subtitle={bestSellersSection?.subtitle || "Müşterilerimizin Favorileri"}
          products={bestSellers.map(mapProduct)}
          viewAllHref="/cok-satanlar"
          sectionType="bestseller"
          bgClass="bg-cream-100"
        />
      )}

      {/* Discounted */}
      {discountedSection?.isActive !== false && discountedProducts.length > 0 && (
        <ProductSection
          title={discountedSection?.title || "İndirimli Ürünler"}
          subtitle={discountedSection?.subtitle || "Fırsatları Kaçırmayın"}
          products={discountedProducts.map(mapProduct)}
          viewAllHref="/indirimler"
          sectionType="discount"
        />
      )}

      {/* Testimonials */}
      {testimonialsSection?.isActive !== false && (
        <TestimonialsSection sectionData={testimonialsSection} />
      )}

      {/* Newsletter */}
      {newsletterSection?.isActive !== false && (
        <NewsletterSection sectionData={newsletterSection} settings={settings} />
      )}
    </>
  );
}
