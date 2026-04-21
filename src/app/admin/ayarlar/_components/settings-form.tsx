"use client";

import { useState, useTransition } from "react";
import { updateSiteSettings } from "@/actions/admin/admin.actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { toast } from "sonner";
import { Loader2, Save, Send, Eye, EyeOff, CheckCircle2, XCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { ImageUploader } from "@/components/admin/image-uploader";

interface SettingsFormProps {
  settings: Record<string, string>;
}

export function SettingsForm({ settings }: SettingsFormProps) {
  const [values, setValues] = useState<Record<string, string>>({ ...settings });
  const [isPending, startTransition] = useTransition();
  const [showSmtpPass, setShowSmtpPass] = useState(false);
  const [showShopierSecret, setShowShopierSecret] = useState(false);
  const [testMailTo, setTestMailTo] = useState("");
  const [isTesting, setIsTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ success: boolean; message: string } | null>(null);

  const set = (key: string, value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const toggle = (key: string) =>
    setValues((prev) => ({ ...prev, [key]: prev[key] === "true" ? "false" : "true" }));

  const handleSave = () => {
    startTransition(async () => {
      const res = await updateSiteSettings(values);
      if (res.success) {
        toast.success(res.message || "Ayarlar kaydedildi");
      } else {
        toast.error(res.error || "Bir hata oluştu");
      }
    });
  };

  const handleTestMail = async () => {
    if (!testMailTo) {
      toast.error("Test mail için e-posta adresi girin");
      return;
    }
    setIsTesting(true);
    setTestResult(null);
    try {
      const res = await fetch("/api/admin/test-mail", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          to: testMailTo,
          host: values.smtp_host,
          port: Number(values.smtp_port || 587),
          secure: values.smtp_secure === "true",
          user: values.smtp_user,
          pass: values.smtp_pass,
          from: values.smtp_from,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setTestResult({ success: true, message: "Test maili başarıyla gönderildi!" });
        toast.success("Test maili gönderildi");
      } else {
        setTestResult({ success: false, message: data.error || "Mail gönderilemedi" });
        toast.error("Mail gönderilemedi: " + (data.error || "Bilinmeyen hata"));
      }
    } catch (e) {
      setTestResult({ success: false, message: "Bağlantı hatası" });
      toast.error("Bağlantı hatası");
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="general">
        <TabsList className="grid w-full grid-cols-3 lg:grid-cols-6 mb-2">
          <TabsTrigger value="general">Genel</TabsTrigger>
          <TabsTrigger value="smtp">E-posta</TabsTrigger>
          <TabsTrigger value="payment">Ödeme</TabsTrigger>
          <TabsTrigger value="shopier">Shopier</TabsTrigger>
          <TabsTrigger value="seo">SEO</TabsTrigger>
          <TabsTrigger value="appearance">Görünüm</TabsTrigger>
        </TabsList>

        {/* ─── GENEL ─── */}
        <TabsContent value="general" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Genel Bilgiler</CardTitle>
              <CardDescription>Site adı, iletişim bilgileri ve logo</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>Site Adı</Label>
                  <Input
                    value={values.site_name ?? ""}
                    onChange={(e) => set("site_name", e.target.value)}
                    placeholder="HİERA"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Para Birimi</Label>
                  <Input
                    value={values.currency ?? "TRY"}
                    onChange={(e) => set("currency", e.target.value)}
                    placeholder="TRY"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Site Açıklaması</Label>
                <Textarea
                  value={values.site_description ?? ""}
                  onChange={(e) => set("site_description", e.target.value)}
                  placeholder="Kısa site açıklaması..."
                  rows={2}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>İletişim E-posta</Label>
                  <Input
                    type="email"
                    value={values.contact_email ?? ""}
                    onChange={(e) => set("contact_email", e.target.value)}
                    placeholder="info@hiera.com.tr"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>İletişim Telefonu</Label>
                  <Input
                    value={values.contact_phone ?? ""}
                    onChange={(e) => set("contact_phone", e.target.value)}
                    placeholder="+90 212 000 00 00"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>WhatsApp Numarası</Label>
                  <Input
                    value={values.contact_whatsapp ?? ""}
                    onChange={(e) => set("contact_whatsapp", e.target.value)}
                    placeholder="+905551234567"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label>Mağaza Adresi</Label>
                <Textarea
                  value={values.contact_address ?? ""}
                  onChange={(e) => set("contact_address", e.target.value)}
                  placeholder="Mahalle, Sokak No, İlçe / İl"
                  rows={2}
                />
              </div>

              {/* Logo & Favicon — Dosyadan Yükleme Destekli */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <ImageUploader
                  label="Logo (Açık Tema)"
                  value={values.site_logo ?? ""}
                  onChange={(url) => set("site_logo", url)}
                  placeholder="/images/logo.png"
                  previewClass="mt-1 h-14 w-36"
                  hint="PNG veya SVG önerilir, saydam arka plan"
                  subDir="logo"
                />
                <ImageUploader
                  label="Logo (Koyu Tema)"
                  value={values.site_logo_dark ?? ""}
                  onChange={(url) => set("site_logo_dark", url)}
                  placeholder="/images/logo-dark.png"
                  previewClass="mt-1 h-14 w-36 bg-gray-800"
                  hint="Koyu arka plan için beyaz versiyonu"
                  subDir="logo"
                />
              </div>

              <ImageUploader
                label="Favicon"
                value={values.site_favicon ?? ""}
                onChange={(url) => set("site_favicon", url)}
                placeholder="/favicon.ico"
                previewClass="mt-1 h-10 w-10"
                hint="32×32 veya 64×64 px ICO/PNG"
                subDir="logo"
              />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Sosyal Medya</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  { key: "social_instagram", label: "Instagram" },
                  { key: "social_facebook", label: "Facebook" },
                  { key: "social_twitter", label: "Twitter / X" },
                  { key: "social_youtube", label: "YouTube" },
                  { key: "social_tiktok", label: "TikTok" },
                  { key: "social_pinterest", label: "Pinterest" },
                ].map((f) => (
                  <div key={f.key} className="space-y-1.5">
                    <Label>{f.label}</Label>
                    <Input
                      value={values[f.key] ?? ""}
                      onChange={(e) => set(f.key, e.target.value)}
                      placeholder={`https://${f.label.toLowerCase()}.com/hiera`}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Canlı Destek Widget</CardTitle>
              <CardDescription>Sol altta görünen açılır kapanır iletişim butonu ayarları</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              {/* WhatsApp Toggle */}
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#25D366]/10">
                    <svg viewBox="0 0 24 24" fill="#25D366" className="h-5 w-5">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                  </div>
                  <div>
                    <Label className="cursor-pointer font-medium">WhatsApp Butonu</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {values.contact_whatsapp ? `+${values.contact_whatsapp}` : "İletişim ayarlarında WhatsApp numarası girilmeli"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={values.widget_whatsapp_enabled !== "false"}
                  onCheckedChange={() => toggle("widget_whatsapp_enabled")}
                  disabled={!values.contact_whatsapp}
                />
              </div>

              {/* WhatsApp custom message */}
              {values.widget_whatsapp_enabled !== "false" && values.contact_whatsapp && (
                <div className="space-y-1.5 ml-12">
                  <Label>Otomatik Mesaj</Label>
                  <Input
                    value={values.widget_whatsapp_message ?? "Merhaba! Yardımcı olmamı ister misiniz?"}
                    onChange={(e) => set("widget_whatsapp_message", e.target.value)}
                    placeholder="Merhaba! Yardımcı olmamı ister misiniz?"
                  />
                  <p className="text-xs text-muted-foreground">Kullanıcı butona tıkladığında önceden yazılacak mesaj</p>
                </div>
              )}

              {/* Instagram Toggle */}
              <div className="flex items-center justify-between rounded-lg border border-border p-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-pink-500/10 to-purple-500/10">
                    <svg viewBox="0 0 24 24" fill="url(#ig-grad)" className="h-5 w-5">
                      <defs>
                        <linearGradient id="ig-grad" x1="0%" y1="100%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#fd1d1d"/>
                          <stop offset="50%" stopColor="#e1306c"/>
                          <stop offset="100%" stopColor="#833ab4"/>
                        </linearGradient>
                      </defs>
                      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z" />
                    </svg>
                  </div>
                  <div>
                    <Label className="cursor-pointer font-medium">Instagram Butonu</Label>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {values.social_instagram ? values.social_instagram : "Sosyal Medya ayarlarında Instagram URL girilmeli"}
                    </p>
                  </div>
                </div>
                <Switch
                  checked={values.widget_instagram_enabled !== "false"}
                  onCheckedChange={() => toggle("widget_instagram_enabled")}
                  disabled={!values.social_instagram}
                />
              </div>

              {/* Preview */}
              <div className="rounded-lg bg-muted/40 border border-dashed border-muted-foreground/30 p-4">
                <p className="text-xs text-muted-foreground mb-3 font-medium">Önizleme — widget sol altta gösterilir</p>
                <div className="flex flex-col-reverse items-start gap-2">
                  {values.widget_whatsapp_enabled !== "false" && values.contact_whatsapp && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-full bg-[#25D366] text-white text-xs font-medium w-fit">
                      <span>💬</span> WhatsApp
                    </div>
                  )}
                  {values.widget_instagram_enabled !== "false" && values.social_instagram && (
                    <div className="flex items-center gap-2 px-3 py-2 rounded-full text-white text-xs font-medium w-fit" style={{background: "linear-gradient(135deg, #833ab4, #e1306c, #fd1d1d)"}}>
                      <span>📸</span> Instagram
                    </div>
                  )}
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-HİERA-700 text-white text-xs">
                    ✉️
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Kargo</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <Label>Standart Kargo Ücreti (₺)</Label>
                  <Input type="number" value={values.shipping_fee ?? "49.90"} onChange={(e) => set("shipping_fee", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Ücretsiz Kargo Limiti (₺)</Label>
                  <Input type="number" value={values.free_shipping_limit ?? "500"} onChange={(e) => set("free_shipping_limit", e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Kapıda Ödeme Ücreti (₺)</Label>
                  <Input type="number" value={values.cod_fee ?? "50"} onChange={(e) => set("cod_fee", e.target.value)} />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── E-POSTA / SMTP ─── */}
        <TabsContent value="smtp" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">SMTP Ayarları</CardTitle>
              <CardDescription>E-posta gönderimi için sunucu bilgileri. Boş bırakılırsa çevre değişkenleri (ENV) kullanılır.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-1.5 md:col-span-2">
                  <Label>SMTP Sunucu (Host)</Label>
                  <Input
                    value={values.smtp_host ?? ""}
                    onChange={(e) => set("smtp_host", e.target.value)}
                    placeholder="smtp.gmail.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Port</Label>
                  <Input
                    type="number"
                    value={values.smtp_port ?? "587"}
                    onChange={(e) => set("smtp_port", e.target.value)}
                    placeholder="587"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <Switch
                  checked={values.smtp_secure === "true"}
                  onCheckedChange={() => toggle("smtp_secure")}
                />
                <div>
                  <Label>SSL / TLS (Güvenli bağlantı)</Label>
                  <p className="text-xs text-muted-foreground">Port 465 için aktif edin, 587 için kapalı bırakın</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <Label>SMTP Kullanıcı Adı</Label>
                  <Input
                    value={values.smtp_user ?? ""}
                    onChange={(e) => set("smtp_user", e.target.value)}
                    placeholder="user@gmail.com"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>SMTP Şifre</Label>
                  <div className="relative">
                    <Input
                      type={showSmtpPass ? "text" : "password"}
                      value={values.smtp_pass ?? ""}
                      onChange={(e) => set("smtp_pass", e.target.value)}
                      placeholder="Uygulama şifresi..."
                      className="pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowSmtpPass(!showSmtpPass)}
                      className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                    >
                      {showSmtpPass ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <Label>Gönderen E-posta</Label>
                  <Input
                    type="email"
                    value={values.smtp_from ?? ""}
                    onChange={(e) => set("smtp_from", e.target.value)}
                    placeholder="noreply@hiera.com.tr"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label>Gönderen Adı</Label>
                  <Input
                    value={values.smtp_from_name ?? "HİERA"}
                    onChange={(e) => set("smtp_from_name", e.target.value)}
                    placeholder="HİERA"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Mail Test Gönder</CardTitle>
              <CardDescription>Yukarıdaki ayarları kaydetmeden önce test edebilirsiniz</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex gap-3">
                <div className="flex-1 space-y-1.5">
                  <Label>Test Maili Gönderilecek Adres</Label>
                  <Input
                    type="email"
                    value={testMailTo}
                    onChange={(e) => setTestMailTo(e.target.value)}
                    placeholder="test@example.com"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    onClick={handleTestMail}
                    disabled={isTesting}
                    variant="outline"
                    className="gap-2"
                  >
                    {isTesting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Test Gönder
                  </Button>
                </div>
              </div>
              {testResult && (
                <div className={`flex items-center gap-2 rounded-lg p-3 text-sm ${
                  testResult.success ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
                }`}>
                  {testResult.success
                    ? <CheckCircle2 className="h-4 w-4 shrink-0" />
                    : <XCircle className="h-4 w-4 shrink-0" />}
                  {testResult.message}
                </div>
              )}
              <p className="text-xs text-muted-foreground">
                💡 Gmail kullanıyorsanız normal şifreniz yerine &quot;Uygulama Şifresi&quot; oluşturun.
              </p>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── ÖDEME ─── */}
        <TabsContent value="payment" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Ödeme Yöntemleri</CardTitle>
              <CardDescription>Hangi ödeme yöntemlerinin aktif olduğunu seçin</CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="divide-y divide-gray-100">
                {[
                  {
                    key: "payment_bank_transfer_enabled",
                    label: "Havale / EFT",
                    desc: "Müşteriler banka hesabına havale yapabilir",
                  },
                  {
                    key: "payment_cod_enabled",
                    label: "Kapıda Ödeme",
                    desc: "Teslimat sırasında ödeme alınır (ek ücret uygulanabilir)",
                  },
                  {
                    key: "payment_shopier_enabled",
                    label: "Kart ile Öde (Shopier)",
                    desc: "Shopier üzerinden kredi/banka kartı ödemesi",
                  },
                ].map((method) => (
                  <div key={method.key} className="flex items-center justify-between py-4">
                    <div>
                      <p className="font-medium text-sm">{method.label}</p>
                      <p className="text-xs text-muted-foreground">{method.desc}</p>
                    </div>
                    <div className="flex items-center gap-3">
                      <Badge variant={values[method.key] === "true" ? "success" : "secondary"} className="text-xs">
                        {values[method.key] === "true" ? "Aktif" : "Pasif"}
                      </Badge>
                      <Switch
                        checked={values[method.key] === "true"}
                        onCheckedChange={() => toggle(method.key)}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Havale / EFT Metinleri ve İndirimi</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* Havale İndirimi */}
              <div className="rounded-lg border border-amber-100 bg-amber-50/60 p-4 space-y-3">
                <p className="text-sm font-medium text-amber-800">Havale/EFT İndirimi</p>
                <p className="text-xs text-amber-700">
                  Müşteriler havale ile ödeme yaptığında otomatik indirim uygulanır.
                  0 girilirse indirim uygulanmaz.
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <Label>Havale İndirimi (%)</Label>
                    <Input
                      type="number"
                      min="0"
                      max="100"
                      step="0.5"
                      value={values.bank_transfer_discount_percent ?? "0"}
                      onChange={(e) => set("bank_transfer_discount_percent", e.target.value)}
                      placeholder="0"
                    />
                    <p className="text-xs text-muted-foreground">Sipariş toplamından yüzde indirim</p>
                  </div>
                  <div className="space-y-1.5">
                    <Label>Havale İndirimi (Sabit Tutar ₺)</Label>
                    <Input
                      type="number"
                      min="0"
                      step="1"
                      value={values.bank_transfer_discount_fixed ?? "0"}
                      onChange={(e) => set("bank_transfer_discount_fixed", e.target.value)}
                      placeholder="0"
                    />
                    <p className="text-xs text-muted-foreground">Sabit tutar indirimi (yüzde varsa yüzde önceliklidir)</p>
                  </div>
                </div>
                {(Number(values.bank_transfer_discount_percent) > 0 || Number(values.bank_transfer_discount_fixed) > 0) && (
                  <div className="flex items-center gap-2 text-xs text-green-700 bg-green-50 rounded px-3 py-2">
                    ✅ Aktif: Havale ödemelerinde
                    {Number(values.bank_transfer_discount_percent) > 0
                      ? ` %${values.bank_transfer_discount_percent} indirim`
                      : ` ${values.bank_transfer_discount_fixed}₺ indirim`}{" "}
                    uygulanacak.
                  </div>
                )}
              </div>

              {/* Açıklama metni */}
              <div className="space-y-1.5">
                <Label>Havale Açıklama Metni</Label>
                <Textarea
                  value={values.bank_transfer_description ?? ""}
                  onChange={(e) => set("bank_transfer_description", e.target.value)}
                  placeholder="Havale yaparken sipariş numaranızı açıklama kısmına yazmayı unutmayın. Ödemeniz onaylandıktan sonra siparişiniz kargoya verilecektir."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>


        {/* ─── SHOPİER ─── */}
        <TabsContent value="shopier" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Shopier Entegrasyonu</CardTitle>
              <CardDescription>
                Shopier panelinden edindiğiniz API bilgilerini girin.
                Değerler şifreli olarak saklanır.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Shopier API Key</Label>
                <Input
                  value={values.shopier_api_key ?? ""}
                  onChange={(e) => set("shopier_api_key", e.target.value)}
                  placeholder="Shopier panelindeki API key..."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Shopier API Secret</Label>
                <div className="relative">
                  <Input
                    type={showShopierSecret ? "text" : "password"}
                    value={values.shopier_api_secret ?? ""}
                    onChange={(e) => set("shopier_api_secret", e.target.value)}
                    placeholder="Shopier panelindeki API secret..."
                    className="pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowShopierSecret(!showShopierSecret)}
                    className="absolute right-3 top-2.5 text-gray-400 hover:text-gray-600"
                  >
                    {showShopierSecret ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Website Index</Label>
                <Input
                  type="number"
                  value={values.shopier_website_index ?? "1"}
                  onChange={(e) => set("shopier_website_index", e.target.value)}
                  placeholder="1 (Shopier panelindeki site sırası)"
                />
                <p className="text-xs text-muted-foreground">Shopier panelindeki &quot;Mağazalar&quot; bölümünden bulabilirsiniz.</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── SEO ─── */}
        <TabsContent value="seo" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">SEO Ayarları</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Meta Başlık</Label>
                <Input
                  value={values.seo_title ?? ""}
                  onChange={(e) => set("seo_title", e.target.value)}
                  placeholder="HİERA — Premium Butik Moda"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Meta Açıklama</Label>
                <Textarea
                  value={values.seo_description ?? ""}
                  onChange={(e) => set("seo_description", e.target.value)}
                  placeholder="Google'da görünecek açıklama (max 160 karakter)"
                  rows={3}
                />
                <p className="text-xs text-muted-foreground">{(values.seo_description ?? "").length}/160</p>
              </div>
              <div className="space-y-1.5">
                <Label>Anahtar Kelimeler</Label>
                <Input
                  value={values.seo_keywords ?? ""}
                  onChange={(e) => set("seo_keywords", e.target.value)}
                  placeholder="moda, butik, kadın giyim, premium"
                />
              </div>
              <div className="space-y-1.5">
                <Label>OG Görseli (Sosyal paylaşım görseli) URL</Label>
                <Input
                  value={values.seo_og_image ?? ""}
                  onChange={(e) => set("seo_og_image", e.target.value)}
                  placeholder="https://hiera.com.tr/og-image.jpg"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ─── GÖRÜNÜM ─── */}
        <TabsContent value="appearance" className="mt-4 space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Duyuru Çubuğu</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center gap-3">
                <Switch
                  checked={values.announcement_bar_enabled === "true"}
                  onCheckedChange={() => toggle("announcement_bar_enabled")}
                />
                <Label>Duyuru çubuğunu göster</Label>
              </div>
              <div className="space-y-1.5">
                <Label>Duyuru Metni</Label>
                <Input
                  value={values.announcement_bar_text ?? ""}
                  onChange={(e) => set("announcement_bar_text", e.target.value)}
                  placeholder="500 TL üzeri ücretsiz kargo! 🎁"
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle className="text-base">Footer</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <Label>Footer Kısa Metin</Label>
                <Input
                  value={values.footer_text ?? ""}
                  onChange={(e) => set("footer_text", e.target.value)}
                  placeholder="© 2024 HİERA. Tüm hakları saklıdır."
                />
              </div>
              <div className="space-y-1.5">
                <Label>Footer Hakkımızda Metni</Label>
                <Textarea
                  value={values.footer_about ?? ""}
                  onChange={(e) => set("footer_about", e.target.value)}
                  placeholder="HİERA hakkında kısa açıklama..."
                  rows={3}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end pt-2">
        <Button
          onClick={handleSave}
          disabled={isPending}
          variant="HİERA"
          size="lg"
          className="gap-2 px-8"
          id="save-settings-btn"
        >
          {isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          Ayarları Kaydet
        </Button>
      </div>
    </div>
  );
}
