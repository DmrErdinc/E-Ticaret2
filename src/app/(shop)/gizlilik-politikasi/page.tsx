import type { Metadata } from "next";
import { Lock } from "lucide-react";

export const metadata: Metadata = {
  title: "Gizlilik Politikası — HİERA",
  description: "HİERA gizlilik politikası. Kişisel verilerinizin nasıl toplandığı, kullanıldığı ve korunduğuna dair bilgiler.",
};

export default function GizlilikPolitikasiPage() {
  return (
    <div className="container mx-auto px-4 lg:px-8 py-12 max-w-3xl">
      {/* Header */}
      <div className="mb-10">
        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-4">
          <a href="/" className="hover:text-foreground transition-colors">Anasayfa</a>
          <span>/</span>
          <span>Gizlilik Politikası</span>
        </div>
        <div className="flex items-center gap-3 mb-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-HİERA-50">
            <Lock className="h-5 w-5 text-HİERA-500" />
          </div>
          <h1 className="font-display text-3xl font-light">Gizlilik Politikası</h1>
        </div>
        <p className="text-sm text-muted-foreground">Son güncelleme: Nisan 2025</p>
      </div>

      <div className="space-y-8 text-sm text-muted-foreground leading-relaxed">

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">1. Genel Bilgi</h2>
          <p>
            HİERA Moda Tekstil Ticaret A.Ş. olarak (<strong>&quot;HİERA&quot;</strong>, &quot;biz&quot; veya &quot;şirket&quot;),
            gizliliğinize saygı duyuyor ve kişisel verilerinizi 6698 sayılı Kişisel Verilerin Korunması
            Kanunu (&quot;KVKK&quot;) ile Avrupa Birliği Genel Veri Koruma Tüzüğü (&quot;GDPR&quot;) kapsamında en yüksek
            güvenlik standartlarıyla işliyoruz.
          </p>
          <p className="mt-3">
            Bu Gizlilik Politikası; <strong>www.HİERA.com.tr</strong> adresini ziyaret ettiğinizde,
            üyelik oluşturduğunuzda veya alışveriş yaptığınızda hangi verilerin toplandığını,
            bu verilerin nasıl kullanıldığını ve haklarınızı açıklamaktadır.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">2. Toplanan Veriler</h2>
          <p className="mb-3">Sitemizi kullanımınız sırasında aşağıdaki kişisel veriler toplanmaktadır:</p>
          <div className="space-y-3">
            {[
              {
                title: "Doğrudan Sağladığınız Veriler",
                items: [
                  "Ad, soyad, e-posta adresi, telefon numarası",
                  "Teslimat ve fatura adresi",
                  "Şifre (şifrelenmiş biçimde saklanır)",
                  "İletişim formu içerikleri",
                ],
              },
              {
                title: "Otomatik Toplanan Veriler",
                items: [
                  "IP adresi ve konum bilgisi (ülke/şehir düzeyinde)",
                  "Tarayıcı türü, işletim sistemi",
                  "Ziyaret ettiğiniz sayfalar ve tıklama bilgileri",
                  "Çerez (cookie) verileri",
                  "Oturum bilgileri",
                ],
              },
              {
                title: "İşlem Verileri",
                items: [
                  "Sipariş geçmişi ve tutarları",
                  "Ödeme yöntemi (kart numarası tarafımızca saklanmaz)",
                  "İade ve değişim talepleri",
                ],
              },
            ].map(({ title, items }) => (
              <div key={title} className="p-4 bg-white border border-border rounded-xl">
                <p className="font-medium text-foreground mb-2">{title}</p>
                <ul className="space-y-1 list-disc list-inside text-xs">
                  {items.map((item) => <li key={item}>{item}</li>)}
                </ul>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">3. Verilerin Kullanım Amacı</h2>
          <ul className="space-y-2 list-disc list-inside">
            <li>Sipariş, teslimat ve iade süreçlerini yönetmek</li>
            <li>Hesabınızı oluşturmak ve güvenliğini sağlamak</li>
            <li>Yasal yükümlülükleri yerine getirmek (e-fatura, e-arşiv)</li>
            <li>Müşteri hizmetleri desteği sunmak</li>
            <li>Site performansını ve kullanıcı deneyimini iyileştirmek</li>
            <li>Açık rızanız doğrultusunda pazarlama iletişimi yapmak</li>
            <li>Dolandırıcılık ve güvenlik saldırılarını önlemek</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">4. Çerezler (Cookies)</h2>
          <p className="mb-3">
            Sitemiz, hizmetlerin sunulabilmesi ve deneyiminizin iyileştirilmesi amacıyla çerez kullanmaktadır.
          </p>
          <div className="overflow-hidden border border-border rounded-xl">
            <table className="w-full text-xs">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-3 py-2.5 text-left font-medium text-gray-600">Çerez Türü</th>
                  <th className="px-3 py-2.5 text-left font-medium text-gray-600">Amaç</th>
                  <th className="px-3 py-2.5 text-left font-medium text-gray-600">Süre</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                <tr>
                  <td className="px-3 py-2.5 font-medium">Zorunlu Çerezler</td>
                  <td className="px-3 py-2.5">Oturum yönetimi, güvenlik, sepet</td>
                  <td className="px-3 py-2.5">Oturum / 30 gün</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-medium">Tercih Çerezleri</td>
                  <td className="px-3 py-2.5">Dil/bölge tercihleri</td>
                  <td className="px-3 py-2.5">1 yıl</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-medium">Analitik Çerezler</td>
                  <td className="px-3 py-2.5">Sayfa görüntülenme istatistikleri (anonim)</td>
                  <td className="px-3 py-2.5">2 yıl</td>
                </tr>
                <tr>
                  <td className="px-3 py-2.5 font-medium">Pazarlama Çerezleri</td>
                  <td className="px-3 py-2.5">Yeniden hedefleme, reklam ölçümü</td>
                  <td className="px-3 py-2.5">90 gün</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-xs">
            Çerezleri tarayıcı ayarlarınızdan yönetebilirsiniz. Zorunlu çerezler kapatıldığında
            bazı site özellikleri çalışmayabilir.
          </p>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">5. Veri Güvenliği</h2>
          <p>
            Kişisel verilerinizin güvenliği için endüstri standardı önlemler uygulanmaktadır:
          </p>
          <ul className="space-y-2 list-disc list-inside mt-3">
            <li><strong>256-bit SSL şifreleme</strong> ile tüm veri transferleri güvence altındadır.</li>
            <li>Şifreler <strong>bcrypt algoritması</strong> ile hashlenmiş olarak saklanır.</li>
            <li>Kredi kartı bilgileri sistemimizde saklanmaz; <strong>Shopier PCI-DSS</strong> altyapısında işlenir.</li>
            <li>Sunucularımız düzenli güvenlik denetimine tabi tutulmaktadır.</li>
            <li>Çalışanlar veri erişiminde <strong>minimum ayrıcalık ilkesi</strong>ne göre yetkilendirilir.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">6. Üçüncü Taraflarla Paylaşım</h2>
          <p className="mb-3">
            Kişisel verileriniz hiçbir zaman ticari amaçla üçüncü taraflara satılmaz.
            Aşağıdaki hizmet sağlayıcılarla yalnızca gerekli ölçüde paylaşılır:
          </p>
          <ul className="space-y-1 list-disc list-inside">
            <li><strong>Kargo firmaları</strong> (teslimat)</li>
            <li><strong>Shopier</strong> (ödeme işlemleri)</li>
            <li><strong>Bulut altyapı sağlayıcısı</strong> (veri barındırma)</li>
            <li><strong>E-posta hizmet sağlayıcısı</strong> (bilgilendirme iletişimi)</li>
            <li><strong>Yasal makamlar</strong> (yalnızca yasal zorunluluk halinde)</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">7. Haklarınız</h2>
          <p className="mb-3">
            KVKK ve GDPR kapsamında verilerinizle ilgili şu haklara sahipsiniz:
          </p>
          <ul className="space-y-2 list-disc list-inside">
            <li>Verilerinizin işlenip işlenmediğini ve hangi amaçla işlendiğini öğrenme</li>
            <li>Yanlış veya eksik verilerin düzeltilmesini talep etme</li>
            <li>Verilerinizin silinmesini talep etme (&quot;unutulma hakkı&quot;)</li>
            <li>Pazarlama iletişiminden istediğiniz zaman çıkma (her e-postada &quot;Abonelikten çık&quot; linki)</li>
            <li>Verilerinizin taşınabilir formatta verilmesini talep etme</li>
            <li>Veri işlemeye itiraz etme</li>
          </ul>
          <div className="mt-4 p-4 bg-HİERA-50 border border-HİERA-100 rounded-xl">
            <p>
              Talepleriniz için: <a href="mailto:kvkk@HİERA.com.tr" className="text-HİERA-600 hover:underline font-medium">kvkk@HİERA.com.tr</a>
              {" "}adresine e-posta gönderin. Talepler <strong>30 gün</strong> içinde yanıtlanır.
            </p>
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground mb-3">8. Politika Değişiklikleri</h2>
          <p>
            Bu Gizlilik Politikası zaman zaman güncellenebilir. Önemli değişiklikler yapıldığında
            kayıtlı e-posta adresinize bildirim gönderilir. Güncel politikayı her zaman bu sayfada
            bulabilirsiniz. Siteyi kullanmaya devam etmeniz, güncel politikayı kabul ettiğiniz
            anlamına gelir.
          </p>
        </section>

      </div>
    </div>
  );
}
