import type { Metadata } from "next";
import { Scale } from "lucide-react";

export const metadata: Metadata = {
  title: "Mesafeli Satış Sözleşmesi — HİERA",
  description: "HİERA mesafeli satış sözleşmesi. 6502 sayılı Tüketicinin Korunması Hakkında Kanun kapsamında alışveriş şartları.",
};

export default function MesafeliSatisSozlesmesi() {
  const today = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });

  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <a href="/" className="hover:text-foreground transition-colors">Anasayfa</a>
          <span>/</span>
          <span>Mesafeli Satış Sözleşmesi</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-HİERA-50">
            <Scale className="h-5 w-5 text-HİERA-500" />
          </div>
          <h1 className="font-display text-3xl font-light">Mesafeli Satış Sözleşmesi</h1>
        </div>
        <p className="text-sm text-muted-foreground">Son güncelleme: Nisan 2025</p>
      </div>

      <div className="space-y-8 text-sm text-muted-foreground leading-relaxed">

        <section className="p-4 bg-amber-50 border border-amber-200 rounded-xl">
          <p className="text-xs text-amber-800">
            Bu sözleşme; 6502 Sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler
            Yönetmeliği kapsamında, <strong>HİERA Moda Tekstil Ticaret A.Ş.</strong> ile satın alma işlemi
            gerçekleştiren <strong>ALICI</strong> arasında akdedilmektedir.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 1 – TARAFLAR</h2>
          <div className="space-y-4">
            <div className="p-4 bg-white border border-border rounded-xl">
              <p className="font-medium text-foreground mb-2">SATICI</p>
              <p><strong>Ticari Unvan:</strong> HİERA Moda Tekstil Ticaret A.Ş.</p>
              <p><strong>Adres:</strong> İstanbul, Türkiye</p>
              <p><strong>E-posta:</strong> info@HİERA.com.tr</p>
              <p><strong>Web Sitesi:</strong> www.HİERA.com.tr</p>
            </div>
            <div className="p-4 bg-white border border-border rounded-xl">
              <p className="font-medium text-foreground mb-2">ALICI</p>
              <p>Sipariş sırasında sisteme kayıt edilen bilgilere sahip müşteri (bundan sonra &quot;ALICI&quot; olarak anılacaktır).</p>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 2 – KONU</h2>
          <p>
            İşbu sözleşmenin konusu; ALICI&apos;nın SATICI&apos;ya ait <strong>www.HİERA.com.tr</strong> internet sitesi
            üzerinden elektronik ortamda siparişini verdiği aşağıda nitelikleri ve satış fiyatı belirtilen
            ürünün satışı ve teslimi ile ilgili olarak tarafların hak ve yükümlülüklerinin belirlenmesidir.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 3 – SÖZLEŞME KONUSU ÜRÜN</h2>
          <p className="mb-3">
            Sözleşme konusu ürün veya ürünler, ALICI tarafından internet sitesi üzerinden seçilen ve
            sipariş özeti ekranında görüntülenen ürünlerdir. Ürünlerin temel nitelikleri, satış fiyatı
            (KDV dahil), ödeme şekli ve teslimatına ilişkin bilgiler sipariş sonrasında e-posta ile
            ALICI&apos;ya iletilir.
          </p>
          <div className="p-4 bg-gray-50 rounded-xl">
            <p><strong>Teslimat Adresi:</strong> ALICI&apos;nın sipariş sırasında belirttiği adres</p>
            <p className="mt-1"><strong>Fatura Adresi:</strong> ALICI&apos;nın sipariş sırasında belirttiği adres</p>
            <p className="mt-1"><strong>Teslim Tarihi:</strong> Stok durumuna göre siparişin verildiği tarihten itibaren 1–5 iş günü</p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 4 – GENEL HÜKÜMLER</h2>
          <ul className="space-y-2 list-decimal list-inside">
            <li>ALICI, sipariş verdiği ürüne ait temel nitelikleri, satış fiyatını ve ödeme bilgilerini onaylamış sayılır.</li>
            <li>Sözleşme konusu ürün, yasal 30 günlük süreyi aşmamak koşuluyla ALICI&apos;nın yerleşim yeri uzaklığına bağlı olarak belirlenen süre içinde teslim edilir.</li>
            <li>SATICI, sözleşmeden doğan yükümlülüklerin mücbir sebepler nedeniyle yerine getirilememesi halinde ALICI&apos;yı bilgilendirerek alternatif çözüm sunar.</li>
            <li>ALICI, sipariş verirken sağlıklı ve gerçek bilgi vermek zorundadır. Yanlış bilgi nedeniyle doğacak zararlar ALICI&apos;ya aittir.</li>
            <li>Ürün bedeli SATICI&apos;ya ulaşmadan teslimat yapılmaz. Ödeme alınmaması halinde sipariş iptal edilir.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 5 – CAYMA HAKKI</h2>
          <p className="mb-3">
            ALICI; malın kendisine veya belirttiği kişiye teslim tarihinden itibaren <strong>14 (on dört) gün</strong> içinde,
            herhangi bir gerekçe göstermeksizin ve cezai şart ödemeksizin sözleşmeden cayma hakkına sahiptir.
          </p>
          <div className="p-4 bg-green-50 border border-green-200 rounded-xl mb-3">
            <p className="text-green-800 font-medium">Cayma hakkı bildirimini şu yollarla iletebilirsiniz:</p>
            <ul className="mt-2 space-y-1 text-green-700">
              <li>📧 iade@HİERA.com.tr adresine e-posta</li>
              <li>🖥️ www.HİERA.com.tr/hesabim/siparislerim üzerinden online talep</li>
              <li>📞 Müşteri hizmetleri telefon hattı</li>
            </ul>
          </div>
          <p>
            Cayma hakkının kullanılmasında ürün SATICI&apos;ya iade edilmelidir. İade kargo ücreti,
            ürün hasarı veya nitelik kaybı nedeniyle iade kabul edilemiyorsa SATICI sorumluluğu
            yoksa ALICI&apos;ya aittir.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 6 – CAYMA HAKKININ KULLANILAMAYACAĞI DURUMLAR</h2>
          <p className="mb-3">6502 sayılı Kanun&apos;un 15. maddesi uyarınca aşağıdaki ürünlerde cayma hakkı kullanılamaz:</p>
          <ul className="space-y-1 list-disc list-inside">
            <li>Fiyatı finansal piyasalardaki dalgalanmalara bağlı ürünler</li>
            <li>Alıcının isteğine göre özelleştirilen veya kişiselleştirilen ürünler</li>
            <li>Çabuk bozulabilecek veya son kullanma tarihi geçebilecek ürünler</li>
            <li>Tesliminden sonra ambalajı açılmış olan hijyenik ürünler (iç giyim, bikini vb.)</li>
            <li>Ambalajı açılmış ses veya görüntü kayıtları, yazılım ürünleri</li>
            <li>Abonelik sözleşmesi kapsamında sunulan ve tüketilen hizmetler</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 7 – ÖDEME VE TEMİNAT</h2>
          <p className="mb-3">
            Ödeme yöntemi olarak kredi/banka kartı, havale/EFT veya kapıda ödeme seçilebilir.
            Kredi kartı ödemeleri Shopier güvencesiyle 256-bit SSL şifreleme ile işlenmektedir.
            Kart bilgileri SATICI tarafından saklanmamaktadır.
          </p>
          <p>
            Banka havalesi seçildiğinde, ödemenin SATICI hesabına ulaşmasından sonra sipariş işleme alınır.
            Kapıda ödeme seçildiğinde, hizmet bedeli olarak 50,00 TL ilave ücret uygulanır.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 8 – GEÇERLİ HUKUK VE YETKİLİ MAHKEME</h2>
          <p>
            Bu sözleşmeden doğan uyuşmazlıklarda Türk Hukuku uygulanır. Uyuşmazlıkların çözümünde;
            ALICI&apos;nın yerleşim yerindeki Tüketici Hakem Heyeti veya Tüketici Mahkemesi yetkilidir.
            Tüketici Hakem Heyeti başvuru sınırları için ilgili yılın resmi Tebliği esas alınır.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">MADDE 9 – YÜRÜRLÜK</h2>
          <p>
            9 (dokuz) maddeden ibaret işbu sözleşme, ALICI tarafından elektronik ortamda onaylanmak
            suretiyle kurulmuş ve yürürlüğe girmiştir. Sipariş onay e-postası sözleşmenin kopyası
            niteliğindedir ve ALICI&apos;ya iletilir.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">Düzenlenme tarihi: {today}</p>
        </section>

      </div>
    </div>
  );
}
