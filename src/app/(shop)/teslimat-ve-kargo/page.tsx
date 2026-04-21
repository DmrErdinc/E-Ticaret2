import type { Metadata } from "next";
import { Truck, Package, Clock, Phone, ShieldCheck } from "lucide-react";

export const metadata: Metadata = {
  title: "Teslimat ve Kargo — HİERA",
  description: "HİERA kargo süreçleri, teslimat süreleri, ücretsiz kargo koşulları ve gönderim bilgileri.",
};

export default function TeslimatPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <a href="/" className="hover:text-foreground transition-colors">Anasayfa</a>
          <span>/</span>
          <span>Teslimat ve Kargo</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-HİERA-50">
            <Truck className="h-5 w-5 text-HİERA-500" />
          </div>
          <h1 className="font-display text-3xl font-light">Teslimat ve Kargo</h1>
        </div>
        <p className="text-sm text-muted-foreground">Son güncelleme: Nisan 2025</p>
      </div>

      {/* Quick info cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10">
        {[
          { icon: Truck, title: "Ücretsiz Kargo", desc: "500 TL ve üzeri siparişlerde" },
          { icon: Clock, title: "Hızlı Teslimat", desc: "1–3 iş günü içinde teslim" },
          { icon: Package, title: "Güvenli Paket", desc: "Özenli ambalaj ve sigorta" },
        ].map(({ icon: Icon, title, desc }) => (
          <div key={title} className="flex flex-col items-center text-center p-5 bg-HİERA-50 rounded-xl border border-HİERA-100">
            <Icon className="h-6 w-6 text-HİERA-600 mb-2" />
            <p className="text-sm font-semibold">{title}</p>
            <p className="text-xs text-muted-foreground mt-1">{desc}</p>
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="space-y-8 prose prose-sm prose-neutral max-w-none prose-headings:font-display prose-headings:font-light prose-headings:text-foreground">

        <section>
          <h2 className="text-xl font-semibold mb-3">1. Kargo Ücretlendirmesi</h2>
          <div className="bg-white border border-border rounded-xl overflow-hidden">
            <table className="w-full text-sm">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Sipariş Tutarı</th>
                  <th className="px-4 py-3 text-left font-medium text-gray-600">Kargo Ücreti</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="px-4 py-3">0 – 499,99 TL</td>
                  <td className="px-4 py-3 text-gray-700">49,90 TL</td>
                </tr>
                <tr className="bg-green-50">
                  <td className="px-4 py-3 font-medium text-green-700">500 TL ve üzeri</td>
                  <td className="px-4 py-3 font-semibold text-green-700">ÜCRETSİZ 🎉</td>
                </tr>
                <tr>
                  <td className="px-4 py-3">Kapıda Ödeme</td>
                  <td className="px-4 py-3 text-gray-700">+50,00 TL hizmet bedeli</td>
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">2. Teslimat Süresi</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            Siparişler, ödeme onayının alınmasının ardından genellikle <strong>1–2 iş günü</strong> içinde kargoya verilmektedir.
            Kargo teslimat süresi ise bulunduğunuz bölgeye göre <strong>1–3 iş günü</strong> arasında değişmektedir.
          </p>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li>🕐 Hafta içi saat <strong>14:00&apos;a</strong> kadar verilen siparişler aynı gün kargoya verilir.</li>
            <li>📅 Hafta sonu ve resmi tatillerde verilen siparişler ilk iş günü işleme alınır.</li>
            <li>🏙️ İstanbul içi teslimatlar genellikle 1 iş günündedir.</li>
            <li>🗺️ Diğer şehirler için teslimat 2–3 iş günü sürebilir.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">3. Kargo Firması</h2>
          <p className="text-muted-foreground leading-relaxed">
            Tüm gönderilerimiz Yurtiçi Kargo ve MNG Kargo aracılığıyla gerçekleştirilmektedir.
            Siparişiniz kargoya verildiğinde, e-posta adresinize <strong>takip numarası</strong> gönderilir.
            Ayrıca <a href="/hesabim/siparislerim" className="text-HİERA-600 hover:underline">Hesabım {">"} Siparişlerim</a> sayfasından kargo durumunuzu takip edebilirsiniz.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">4. Teslimat Adresi</h2>
          <p className="text-muted-foreground leading-relaxed">
            Kargo, sipariş sırasında belirttiğiniz adrese teslim edilir. Adresinizde bulunmamanız durumunda
            kargo görevlisi bir sonraki gün tekrar ziyaret eder ya da size uygun bir noktaya yönlendirme yapılır.
            Teslimat adresinizi sipariş tamamlanmadan önce mutlaka kontrol ediniz; tamamlanan siparişlerde
            adres değişikliği yapılamamaktadır.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">5. Hasarlı / Kayıp Kargo</h2>
          <p className="text-muted-foreground leading-relaxed mb-3">
            Ürününüzü teslim alırken paket üzerinde hasar gördüğünüzde, kargo tutanağı tutturarak
            paketi teslim almayınız ve bizimle derhal iletişime geçiniz. Kargo sırasında oluşan hasarlarda
            tüm süreç tarafımızca yönetilmektedir.
          </p>
          <div className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <ShieldCheck className="h-5 w-5 text-amber-600 mt-0.5 shrink-0" />
            <p className="text-sm text-amber-800">
              Tüm gönderilerimiz kargo sigortası kapsamındadır. Kayıp veya hasar durumunda tam iade garantisi sağlıyoruz.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold mb-3">6. İletişim</h2>
          <p className="text-muted-foreground leading-relaxed">
            Kargo ve teslimat hakkında sorularınız için:
          </p>
          <div className="flex items-center gap-3 mt-3">
            <Phone className="h-4 w-4 text-HİERA-500" />
            <a href="/iletisim" className="text-HİERA-600 hover:underline text-sm font-medium">
              İletişim sayfasına gidin →
            </a>
          </div>
        </section>

      </div>
    </div>
  );
}
