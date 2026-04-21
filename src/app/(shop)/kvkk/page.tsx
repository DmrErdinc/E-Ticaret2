import type { Metadata } from "next";
import { Shield, FileText } from "lucide-react";

export const metadata: Metadata = {
  title: "KVKK Aydınlatma Metni — HİERA",
  description: "HİERA kişisel verilerin korunması ve KVKK aydınlatma metni. 6698 sayılı Kanun kapsamında haklarınız ve veri işleme politikamız.",
};

export default function KvkkPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <a href="/" className="hover:text-foreground transition-colors">Anasayfa</a>
          <span>/</span>
          <span>KVKK</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-HİERA-50">
            <Shield className="h-5 w-5 text-HİERA-500" />
          </div>
          <h1 className="font-display text-3xl font-light">KVKK Aydınlatma Metni</h1>
        </div>
        <p className="text-sm text-muted-foreground">Son güncelleme: Nisan 2025</p>
      </div>

      <div className="p-4 bg-blue-50 border border-blue-200 rounded-xl mb-8 flex items-start gap-3">
        <FileText className="h-5 w-5 text-blue-600 mt-0.5 shrink-0" />
        <p className="text-sm text-blue-800">
          Bu metin, 6698 sayılı Kişisel Verilerin Korunması Kanunu (&quot;KVKK&quot;) uyarınca HİERA tarafından
          hazırlanmış olup veri sorumlusu sıfatıyla kişisel verilerinizin işlenmesine ilişkin bilgilendirme amacı taşımaktadır.
        </p>
      </div>

      <div className="space-y-8 text-sm text-muted-foreground leading-relaxed">

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">1. Veri Sorumlusu</h2>
          <p>
            Kişisel verileriniz, veri sorumlusu sıfatıyla <strong>HİERA Moda Tekstil Ticaret A.Ş.</strong> tarafından
            işlenmektedir. KVKK kapsamındaki haklarınızı kullanmak, taleplerinizi iletmek ve gizlilik
            ile güvenlikle ilgili konularda bize ulaşmak için:
          </p>
          <div className="mt-3 p-4 bg-gray-50 rounded-xl">
            <p>📧 E-posta: <a href="mailto:kvkk@HİERA.com.tr" className="text-HİERA-600">kvkk@HİERA.com.tr</a></p>
            <p className="mt-1">🌐 Web: <span className="text-HİERA-600">www.HİERA.com.tr</span></p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">2. İşlenen Kişisel Veriler</h2>
          <p className="mb-3">Aşağıdaki kategorilerdeki kişisel verileriniz işlenmektedir:</p>
          <div className="space-y-2">
            {[
              { cat: "Kimlik Bilgileri", data: "Ad, soyad" },
              { cat: "İletişim Bilgileri", data: "E-posta adresi, telefon numarası, teslimat adresi" },
              { cat: "Müşteri İşlem Bilgileri", data: "Sipariş geçmişi, fatura bilgileri, iade talepleri" },
              { cat: "Finans Bilgileri", data: "Ödeme yöntemi (kart bilgileri Shopier tarafından işlenmekte olup tarafımızca saklanmamaktadır)" },
              { cat: "Dijital İz Bilgileri", data: "IP adresi, çerez (cookie) verileri, tarayıcı bilgisi, oturum bilgisi" },
              { cat: "Pazarlama Verisi", data: "E-posta bülteni tercihleri, tıklama/açılma istatistikleri (onay vermeniz halinde)" },
            ].map(({ cat, data }) => (
              <div key={cat} className="flex flex-col sm:flex-row gap-1 sm:gap-3 p-3 bg-white border border-border rounded-lg">
                <span className="font-medium text-foreground min-w-[180px]">{cat}:</span>
                <span>{data}</span>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">3. Kişisel Verilerin İşlenme Amaçları</h2>
          <ul className="space-y-2 list-disc list-inside">
            <li>Sipariş ve teslimat süreçlerinin yürütülmesi</li>
            <li>Ödeme işlemlerinin gerçekleştirilmesi ve muhasebe kayıtlarının tutulması</li>
            <li>İade, değişim ve şikayet süreçlerinin yönetilmesi</li>
            <li>Üyelik hesabı oluşturulması ve güvenliğinin sağlanması</li>
            <li>Yasal yükümlülüklerin yerine getirilmesi (vergi, fatura, e-arşiv)</li>
            <li>Açık rıza halinde pazarlama, kampanya ve bülten iletişimi</li>
            <li>Dolandırıcılık ve güvenlik tehditlerinin önlenmesi</li>
            <li>Site performansının analizi ve kullanıcı deneyiminin iyileştirilmesi</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">4. Kişisel Verilerin Aktarımı</h2>
          <p className="mb-3">Kişisel verileriniz; KVKK&apos;nın 8. ve 9. maddeleri kapsamında:</p>
          <ul className="space-y-2 list-disc list-inside">
            <li><strong>Kargo firmaları</strong> (Yurtiçi Kargo, MNG Kargo) — teslimat amacıyla</li>
            <li><strong>Ödeme kuruluşları</strong> (Shopier) — ödeme işlemleri için</li>
            <li><strong>Bulut hizmet sağlayıcıları</strong> — altyapı ve veri depolama için</li>
            <li><strong>E-posta hizmet sağlayıcıları</strong> — bilgilendirme e-postaları için</li>
            <li><strong>Hukuki danışmanlar ve denetim firmaları</strong> — yasal gereklilikler için</li>
            <li><strong>Resmi kurumlar ve mahkemeler</strong> — yasal zorunluluk halinde</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">5. Hukuki Dayanaklar</h2>
          <p className="mb-3">Kişisel verileriniz; KVKK Madde 5 ve 6 uyarınca aşağıdaki hukuki dayanaklara göre işlenmektedir:</p>
          <ul className="space-y-2 list-disc list-inside">
            <li><strong>Sözleşmenin ifası:</strong> Sipariş, teslimat ve iade işlemleri</li>
            <li><strong>Açık rıza:</strong> Pazarlama iletişimi, çerez tercihleri</li>
            <li><strong>Yasal yükümlülük:</strong> Vergi, muhasebe, arşiv gereklilikleri</li>
            <li><strong>Meşru menfaat:</strong> Güvenlik, dolandırıcılık önleme, site analizi</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">6. Kişisel Verilerin Saklanma Süresi</h2>
          <p>
            Kişisel verileriniz, işlenme amacının gerektirdiği süre boyunca ve yasal zorunluluklar
            çerçevesinde saklanmaktadır. Sipariş ve fatura bilgileri 10 yıl boyunca muhafaza edilir.
            Pazarlama ve bülten verileri, rızanızı geri çekmeniz halinde derhal silinir.
            Üyelik hesabı verileri, hesabınızın aktif olduğu süre boyunca tutulur.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">7. KVKK Kapsamındaki Haklarınız</h2>
          <p className="mb-3">KVKK Madde 11 kapsamında aşağıdaki haklara sahipsiniz:</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {[
              { emoji: "🔍", right: "Kişisel verilerinizin işlenip işlenmediğini öğrenme" },
              { emoji: "📋", right: "İşlenmişse buna ilişkin bilgi talep etme" },
              { emoji: "🎯", right: "İşleme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme" },
              { emoji: "🌍", right: "Yurt içi / yurt dışı aktarıldığı üçüncü kişileri bilme" },
              { emoji: "✏️", right: "Eksik veya yanlış işlenmişse düzeltme talep etme" },
              { emoji: "🗑️", right: "Koşullar oluştuğunda silinmesini veya yok edilmesini isteme" },
              { emoji: "📢", right: "Aktarıldığı üçüncü kişilere bildirilmesini isteme" },
              { emoji: "❌", right: "Amaç dışı otomatik analiz sonuçlarına itiraz etme" },
              { emoji: "⚖️", right: "Zararın giderilmesini talep etme" },
            ].map(({ emoji, right }) => (
              <div key={right} className="flex items-start gap-2 p-3 bg-white border border-border rounded-lg text-xs">
                <span className="shrink-0">{emoji}</span>
                <span className="text-muted-foreground">{right}</span>
              </div>
            ))}
          </div>
          <div className="mt-4 p-4 bg-HİERA-50 border border-HİERA-100 rounded-xl">
            <p>
              Haklarınızı kullanmak için{" "}
              <strong>kvkk@HİERA.com.tr</strong> adresine e-posta gönderebilir ya da{" "}
              <a href="/iletisim" className="text-HİERA-600 hover:underline">iletişim formumuzu</a>{" "}
              kullanabilirsiniz. Talepleriniz, en geç <strong>30 gün</strong> içinde yanıtlanır.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">8. Çerezler (Cookies)</h2>
          <p>
            Sitemizde oturum çerezleri, tercih çerezleri ve analitik çerezler kullanılmaktadır.
            Çerez tercihlerinizi tarayıcı ayarlarından yönetebilirsiniz. Zorunlu çerezler devre dışı
            bırakıldığında site işlevselliği kısmen etkilenebilir. Daha fazla bilgi için
            <a href="/gizlilik-politikasi" className="text-HİERA-600 hover:underline"> Gizlilik Politikamızı</a> inceleyiniz.
          </p>
        </section>

      </div>
    </div>
  );
}
