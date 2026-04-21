import type { Metadata } from "next";
import { RotateCcw, CheckCircle2, XCircle, Clock, AlertTriangle } from "lucide-react";
import Link from "next/link";

export const metadata: Metadata = {
  title: "İade ve Değişim — HİERA",
  description: "HİERA iade koşulları, değişim süreci ve para iadesi politikası. 14 gün iade garantisi.",
};

export default function IadeVeDegisimPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <a href="/" className="hover:text-foreground transition-colors">Anasayfa</a>
          <span>/</span>
          <span>İade ve Değişim</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-HİERA-50">
            <RotateCcw className="h-5 w-5 text-HİERA-500" />
          </div>
          <h1 className="font-display text-3xl font-light">İade ve Değişim</h1>
        </div>
        <p className="text-sm text-muted-foreground">Son güncelleme: Nisan 2025</p>
      </div>

      {/* 14-day guarantee banner */}
      <div className="flex items-center gap-4 p-5 bg-green-50 border border-green-200 rounded-2xl mb-10">
        <CheckCircle2 className="h-8 w-8 text-green-500 shrink-0" />
        <div>
          <p className="font-semibold text-green-800">14 Gün İade Garantisi</p>
          <p className="text-sm text-green-700 mt-0.5">
            Memnun kalmazsanız, teslim aldığınız tarihten itibaren 14 gün içinde iade edebilirsiniz.
          </p>
        </div>
      </div>

      {/* Content */}
      <div className="space-y-8">

        <section>
          <h2 className="text-xl font-semibold mb-4">1. İade Koşulları</h2>
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">Ürün, teslim alındığı tarihten itibaren <strong>14 gün içinde</strong> iade edilmelidir.</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">Ürün <strong>kullanılmamış, yıkanmamış ve ütülenmemiş</strong> olmalıdır.</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground"><strong>Orijinal etiketi</strong> koparılmamış ve takılı olmalıdır.</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">Ürün, <strong>orijinal ambalajı</strong> ile birlikte gönderilmelidir.</p>
            </div>
            <div className="flex items-start gap-3">
              <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
              <p className="text-sm text-muted-foreground">Ürün üzerinde <strong>parfüm, deodorant veya leke</strong> bulunmamalıdır.</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">2. İade Kabul Edilmeyen Durumlar</h2>
          <div className="space-y-3">
            {[
              "14 günlük iade süresi geçmiş ürünler",
              "Kullanılmış, yıkanmış veya ütülenmiş ürünler",
              "Etiketi çıkarılmış veya deforme edilmiş ürünler",
              "İç giyim ve mayo/bikini ürünleri (hijyen nedeniyle)",
              "Kişiye özel kişiselleştirilmiş (işlemeli, isim baskılı vb.) ürünler",
              "Ambalajı açılmış parfüm/kozmetik ürünler",
              "Satın alındıktan sonra tahrip edilmiş ürünler",
            ].map((item) => (
              <div key={item} className="flex items-start gap-3">
                <XCircle className="h-5 w-5 text-red-400 mt-0.5 shrink-0" />
                <p className="text-sm text-muted-foreground">{item}</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">3. İade Süreci</h2>
          <div className="space-y-4">
            {[
              { step: "1", title: "Talep Oluşturun", desc: "Hesabım > Siparişlerim sayfasından iade talebinde bulunun veya iletisim@HİERA.com.tr adresine e-posta gönderin." },
              { step: "2", title: "Ürünü Paketleyin", desc: "Ürünü orijinal ambalajıyla birlikte özenle paketleyin. İçine sipariş numaranızı yazan bir not ekleyin." },
              { step: "3", title: "Kargoya Verin", desc: "İade kargo etiketi tarafımızca e-posta ile gönderilir. Belirtilen kargo firmasına ücretsiz teslim edebilirsiniz." },
              { step: "4", title: "İnceleme ve İade", desc: "Ürün bize ulaştıktan sonra 3 iş günü içinde incelenir. Uygun bulunan ürünlerin iadesi 5–7 iş günü içinde yapılır." },
            ].map(({ step, title, desc }) => (
              <div key={step} className="flex gap-4 p-4 bg-white border border-border rounded-xl">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-HİERA-100 text-HİERA-700 text-sm font-bold">
                  {step}
                </div>
                <div>
                  <p className="font-medium text-sm mb-1">{title}</p>
                  <p className="text-sm text-muted-foreground">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">4. Para İadesi</h2>
          <div className="bg-white border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Ödeme Yöntemi</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">İade Süresi</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">İade Yöntemi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="px-4 py-3">Kredi / Banka Kartı</td>
                  <td className="px-4 py-3">5–10 iş günü</td>
                  <td className="px-4 py-3">Karta iade</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Havale / EFT</td>
                  <td className="px-4 py-3">3–5 iş günü</td>
                  <td className="px-4 py-3">IBAN&apos;a iade</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Kapıda Ödeme</td>
                  <td className="px-4 py-3">5–7 iş günü</td>
                  <td className="px-4 py-3">IBAN&apos;a iade</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="text-xs text-muted-foreground mt-3 flex items-center gap-1.5">
            <AlertTriangle className="h-3.5 w-3.5" />
            Banka transferi süreleri bankaya göre değişiklik gösterebilir.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-4">5. Değişim</h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-3">
            Satın aldığınız ürünü farklı bir beden veya renk ile değiştirmek istiyorsanız,
            iade talebinde belirtin. Stok durumuna göre <strong>ücretsiz değişim</strong> yapılmaktadır.
            Stokta bulunmayan ürünler için para iadesi yapılır.
          </p>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Değişim/iade işlemleriniz için:
          </p>
          <Link href="/iletisim" className="inline-flex items-center gap-2 mt-3 text-sm text-HİERA-600 hover:underline font-medium">
            <Clock className="h-4 w-4" />
            İletişime geçin →
          </Link>
        </section>

      </div>
    </div>
  );
}
