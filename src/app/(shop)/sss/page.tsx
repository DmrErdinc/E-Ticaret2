import type { Metadata } from "next";
import { prisma } from "@/lib/prisma";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { HelpCircle } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Sık Sorulan Sorular — HİERA",
  description: "HİERA alışverişi hakkında merak ettiğiniz her şey. Sipariş, kargo, iade ve ödeme süreçlerine dair SSS.",
};

const FAQ_ITEMS = [
  {
    category: "Sipariş & Ödeme",
    questions: [
      {
        q: "Nasıl sipariş verebilirim?",
        a: "İstediğiniz ürünleri sepetinize ekleyin, ardından 'Sepete Git' butonuna tıklayın. Teslimat adresinizi girin, ödeme yönteminizi seçin ve siparişinizi tamamlayın.",
      },
      {
        q: "Hangi ödeme yöntemlerini kabul ediyorsunuz?",
        a: "Kredi/banka kartı (Visa, Mastercard, Amex), havale/EFT ve kapıda nakit ödeme seçeneklerimiz mevcuttur. Kart ödemeleri Shopier güvencesiyle işlenmektedir.",
      },
      {
        q: "Siparişimi iptal edebilir miyim?",
        a: "Siparişiniz 'Hazırlanıyor' aşamasına geçmeden önce iptal edebilirsiniz. Hesabım > Siparişlerim sayfasından ya da bizimle iletişime geçerek iptal talebinde bulunabilirsiniz.",
      },
    ],
  },
  {
    category: "Kargo & Teslimat",
    questions: [
      {
        q: "Kargo ücreti ne kadar?",
        a: "500 TL ve üzeri siparişlerde kargo tamamen ücretsizdir. Bu tutarın altındaki siparişler için standart kargo ücreti 49,90 TL'dir.",
      },
      {
        q: "Kaç günde kargom gelir?",
        a: "Siparişiniz genellikle 1-2 iş günü içinde kargoya verilir. Kargo süresi ise 1-3 iş günüdür. Toplam teslimat süresi 2-5 iş günüdür.",
      },
      {
        q: "Kargo takibini nasıl yapabilirim?",
        a: "Siparişiniz kargoya verildikten sonra e-posta ile takip numarası gönderilir. Ayrıca Hesabım > Siparişlerim sayfasından takip edebilirsiniz.",
      },
    ],
  },
  {
    category: "İade & Değişim",
    questions: [
      {
        q: "Ürünü iade edebilir miyim?",
        a: "Ürünü teslim aldıktan sonra 14 gün içinde iade edebilirsiniz. Ürünün kullanılmamış, etiketi ve orijinal ambalajı bozulmamış olması gerekir.",
      },
      {
        q: "Beden değişimi yapabilir miyim?",
        a: "İstediğiniz değişim için bizimle iletişime geçin. Stok durumuna göre ücretsiz değişim yapıyoruz.",
      },
      {
        q: "İade ücreti var mı?",
        a: "İlk iade işlemi tamamen ücretsizdir. Beden hatası veya ürün hatası kaynaklı iadelerde kargo ücreti tarafımızca karşılanır.",
      },
    ],
  },
  {
    category: "Ürün & Beden",
    questions: [
      {
        q: "Ürünler gerçek fotoğraf mı?",
        a: "Evet, tüm ürün fotoğrafları gerçek ürünlerin profesyonel stüdyo çekimidir. Renk farklılıkları ekran ayarlarına göre minimal düzeyde olabilir.",
      },
      {
        q: "Beden tablosunu nerede bulabilirim?",
        a: "Her ürün sayfasında beden tablosu bulunmaktadır. Ölçüleri inceleyip size en uygun bedeni seçebilirsiniz.",
      },
      {
        q: "Stokta olmayan ürün için bildirim alabilir miyim?",
        a: "Evet, ürün sayfasında 'Stok Geldiğinde Haber Ver' butonuna tıklayarak e-posta bildirimi alabilirsiniz.",
      },
    ],
  },
];

export default async function SSSPage() {
  // Check if SSS static page exists in DB for dynamic content
  const staticPage = await prisma.staticPage.findFirst({
    where: { slug: "sss", isActive: true },
    select: { content: true },
  });

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Header */}
      <div className="text-center mb-12">
        <div className="flex items-center justify-center gap-2 text-xs font-semibold tracking-[0.2em] uppercase text-HİERA-500 mb-3">
          <HelpCircle className="h-4 w-4" />
          Yardım Merkezi
        </div>
        <h1 className="font-display text-4xl font-light mb-3">Sık Sorulan Sorular</h1>
        <p className="text-muted-foreground text-sm max-w-sm mx-auto">
          Aradığınız cevabı bulamadıysanız{" "}
          <Link href="/iletisim" className="text-HİERA-600 hover:underline">
            iletişime geçin
          </Link>
          .
        </p>
      </div>

      {/* FAQ Sections */}
      <div className="space-y-8">
        {FAQ_ITEMS.map((section) => (
          <div key={section.category}>
            <h2 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground mb-3 pb-2 border-b border-border">
              {section.category}
            </h2>
            <Accordion type="single" collapsible className="space-y-2">
              {section.questions.map((item, i) => (
                <AccordionItem
                  key={i}
                  value={`${section.category}-${i}`}
                  className="border border-border rounded-xl px-5 data-[state=open]:border-HİERA-200 data-[state=open]:bg-HİERA-50/50 transition-colors"
                >
                  <AccordionTrigger className="text-sm font-medium text-left py-4 hover:no-underline">
                    {item.q}
                  </AccordionTrigger>
                  <AccordionContent className="text-sm text-muted-foreground pb-4 leading-relaxed">
                    {item.a}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ))}
      </div>

      {/* Contact CTA */}
      <div className="mt-12 text-center p-8 bg-HİERA-50 rounded-2xl border border-HİERA-100">
        <h3 className="font-display text-xl font-light mb-2">Başka sorunuz mu var?</h3>
        <p className="text-sm text-muted-foreground mb-4">
          Size yardımcı olmaktan memnuniyet duyarız.
        </p>
        <Link
          href="/iletisim"
          className="inline-flex items-center gap-2 bg-HİERA-600 text-white text-sm font-medium px-6 py-2.5 rounded-lg hover:bg-HİERA-700 transition-colors"
        >
          İletişime Geç
        </Link>
      </div>
    </div>
  );
}
