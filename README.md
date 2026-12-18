# HİERA E-Ticaret Platformu


## English project overview

**Full-stack e-commerce · Next.js · TypeScript · PostgreSQL · Prisma**

An e-commerce implementation with product variants, cart and order flows, payment integrations, coupons, content management and administrative reporting. Includes a documented Docker deployment setup.

[Developer portfolio](https://github.com/DmrErdinc)

---

Modern, ölçeklenebilir ve kullanıcı dostu bir e-ticaret platformu. Next.js 14, TypeScript, Prisma ve PostgreSQL ile geliştirilmiştir.

## 🚀 Özellikler:

### Müşteri Özellikleri
- 🛍️ **Ürün Yönetimi**: Kategoriler, markalar, etiketler ve varyantlarla kapsamlı ürün kataloğu
- 🛒 **Alışveriş Sepeti**: Gerçek zamanlı sepet yönetimi (Zustand ile)
- ❤️ **Favori Listesi**: Beğenilen ürünleri kaydetme
- 🔍 **Gelişmiş Arama ve Filtreleme**: Kategori, fiyat, marka ve etiket bazlı filtreleme
- 📱 **Responsive Tasarım**: Mobil, tablet ve masaüstü uyumlu
- 👤 **Kullanıcı Hesabı**: Kayıt, giriş, profil yönetimi
- 📍 **Adres Yönetimi**: Türkiye il/ilçe/mahalle sistemi entegrasyonu
- 💳 **Çoklu Ödeme Yöntemleri**: 
  - Kredi/Banka Kartı (Iyzico entegrasyonu)
  - Havale/EFT
  - Kapıda Ödeme
- 📦 **Sipariş Takibi**: Detaylı sipariş durumu ve kargo takibi
- 🎫 **Kupon Sistemi**: İndirim kuponları ve promosyonlar
- 📝 **Blog**: İçerik yönetim sistemi
- 📧 **İletişim Formu**: Müşteri mesajları

### Admin Paneli
- 📊 **Dashboard**: Satış, sipariş ve müşteri istatistikleri
- 🏷️ **Ürün Yönetimi**: CRUD işlemleri, varyant yönetimi, toplu işlemler
- 📂 **Kategori ve Marka Yönetimi**: Hiyerarşik kategori yapısı
- 🖼️ **Medya Kütüphanesi**: Merkezi görsel yönetimi
- 📦 **Sipariş Yönetimi**: Sipariş durumu güncelleme, kargo takibi
- 👥 **Müşteri Yönetimi**: Kullanıcı listesi ve detayları
- 🎨 **Banner Yönetimi**: Ana sayfa ve kategori bannerları
- 📄 **Statik Sayfa Editörü**: Hakkımızda, KVKK, İade politikası vb.
- 📰 **Blog Yönetimi**: Blog yazıları ve kategoriler
- 💰 **Ödeme Takibi**: Ödeme geçmişi ve raporlama
- 🏦 **Banka Hesapları**: Havale/EFT için banka bilgileri
- ⚙️ **Site Ayarları**: Genel ayarlar, SEO, sosyal medya
- 📧 **Mesaj Yönetimi**: İletişim formundan gelen mesajlar
- 📈 **Raporlama**: Excel export, satış raporları

## 🛠️ Teknoloji Stack

### Frontend
- **Framework**: Next.js 14 (App Router)
- **Dil**: TypeScript
- **Styling**: Tailwind CSS
- **UI Kütüphanesi**: Radix UI + shadcn/ui
- **State Management**: Zustand (sepet yönetimi)
- **Form Yönetimi**: React Hook Form + Zod
- **Animasyonlar**: Framer Motion
- **İkonlar**: Lucide React

### Backend
- **Runtime**: Node.js
- **Framework**: Next.js API Routes
- **ORM**: Prisma
- **Veritabanı**: PostgreSQL
- **Authentication**: NextAuth.js v5
- **Email**: Nodemailer
- **Dosya Yükleme**: Sharp (görsel işleme)

### Ödeme Entegrasyonları
- **Iyzico**: Kredi kartı ödemeleri
- **Shopier**: Alternatif ödeme gateway (hazır)

### DevOps
- **Containerization**: Docker + Docker Compose
- **Web Server**: Nginx (production)
- **Process Manager**: PM2 (opsiyonel)

## 📋 Gereksinimler

- Node.js 18+ 
- PostgreSQL 14+
- npm veya yarn
- Docker (opsiyonel, önerilen)

## 🚀 Kurulum

### 1. Projeyi Klonlayın

```bash
git clone <repository-url>
cd HİERA3
```

### 2. Bağımlılıkları Yükleyin

```bash
npm install
```

### 3. Ortam Değişkenlerini Ayarlayın

`.env.example` dosyasını `.env` olarak kopyalayın ve gerekli değerleri doldurun:

```bash
cp .env.example .env
```

Önemli ortam değişkenleri:

```env
# Veritabanı
DATABASE_URL="postgresql://user:password@localhost:5432/hiera"

# NextAuth
NEXTAUTH_URL="http://localhost:3000"
NEXTAUTH_SECRET="your-secret-key"

# Email (SMTP)
SMTP_HOST="smtp.gmail.com"
SMTP_PORT=587
SMTP_USER="your-email@gmail.com"
SMTP_PASSWORD="your-app-password"
SMTP_FROM="noreply@hiera.com"

# Iyzico
IYZICO_API_KEY="your-api-key"
IYZICO_SECRET_KEY="your-secret-key"
IYZICO_BASE_URL="https://sandbox-api.iyzipay.com"

# Shopier (Opsiyonel)
SHOPIER_API_KEY="your-api-key"
SHOPIER_API_SECRET="your-api-secret"

# Dosya Yükleme
UPLOAD_DIR="./public/uploads"
MAX_FILE_SIZE=5242880
```

### 4. Veritabanını Hazırlayın

```bash
# Prisma client oluştur
npm run db:generate

# Migration'ları çalıştır
npm run db:migrate

# Seed data ekle (opsiyonel)
npm run db:seed
```

### 5. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Uygulama `http://localhost:3000` adresinde çalışacaktır.

## 🐳 Docker ile Kurulum

### Development

```bash
docker-compose up -d
```

### Production

```bash
docker-compose -f docker-compose.prod.yml up -d
```

## 📁 Proje Yapısı

```
HİERA3/
├── prisma/
│   ├── schema.prisma          # Veritabanı şeması
│   ├── migrations/            # Veritabanı migration'ları
│   └── seed/                  # Seed data
├── src/
│   ├── actions/               # Server Actions
│   │   ├── admin/            # Admin işlemleri
│   │   ├── auth.actions.ts   # Kimlik doğrulama
│   │   ├── order.actions.ts  # Sipariş işlemleri
│   │   └── ...
│   ├── app/
│   │   ├── (auth)/           # Auth sayfaları (giriş, kayıt)
│   │   ├── (shop)/           # Müşteri sayfaları
│   │   ├── admin/            # Admin paneli
│   │   ├── api/              # API routes
│   │   └── layout.tsx        # Root layout
│   ├── components/
│   │   ├── admin/            # Admin bileşenleri
│   │   ├── shop/             # Müşteri bileşenleri
│   │   ├── shared/           # Paylaşılan bileşenler
│   │   └── ui/               # UI bileşenleri (shadcn)
│   ├── lib/
│   │   ├── auth.ts           # NextAuth yapılandırması
│   │   ├── prisma.ts         # Prisma client
│   │   ├── iyzico.ts         # Iyzico entegrasyonu
│   │   └── utils.ts          # Yardımcı fonksiyonlar
│   ├── stores/
│   │   └── cart.store.ts     # Zustand sepet store
│   ├── types/
│   │   └── index.ts          # TypeScript tipleri
│   └── middleware.ts         # Next.js middleware
├── public/
│   ├── images/               # Statik görseller
│   └── uploads/              # Yüklenen dosyalar
├── docker/
│   └── nginx/                # Nginx yapılandırması
├── .env.example              # Örnek ortam değişkenleri
├── docker-compose.yml        # Development Docker
├── docker-compose.prod.yml   # Production Docker
├── Dockerfile                # Production Dockerfile
├── Dockerfile.dev            # Development Dockerfile
├── next.config.mjs           # Next.js yapılandırması
├── tailwind.config.ts        # Tailwind yapılandırması
└── package.json
```

## 🔐 Kimlik Doğrulama

Proje NextAuth.js v5 kullanır. Desteklenen yöntemler:

- **Credentials**: Email/şifre ile giriş
- **OAuth**: Google, Facebook vb. (yapılandırılabilir)

### Kullanıcı Rolleri

- `SUPER_ADMIN`: Tam yetki
- `ADMIN`: Admin paneli erişimi
- `EDITOR`: İçerik düzenleme
- `CUSTOMER`: Normal kullanıcı

## 💳 Ödeme Entegrasyonları

### Iyzico

Kredi kartı ödemeleri için Iyzico kullanılır:

1. Iyzico hesabı oluşturun
2. API anahtarlarını `.env` dosyasına ekleyin
3. Callback URL'i Iyzico panelinde ayarlayın: `https://yourdomain.com/api/iyzico/callback`

### Shopier (Opsiyonel)

Alternatif ödeme gateway olarak Shopier entegrasyonu hazır durumda.

## 📦 Veritabanı Şeması

Proje kapsamlı bir veritabanı şeması içerir:

- **Kullanıcı Yönetimi**: Users, Accounts, Sessions
- **Ürün Yönetimi**: Products, Categories, Brands, Tags, Variants
- **Sipariş Yönetimi**: Orders, OrderItems, Payments, Shipments
- **Adres Sistemi**: Provinces, Districts, Neighborhoods, Addresses
- **İçerik**: Blog, StaticPages, Banners
- **Diğer**: Coupons, Wishlist, Cart, Media, Settings

Detaylı şema için [`prisma/schema.prisma`](prisma/schema.prisma) dosyasına bakın.

## 🎨 UI Bileşenleri

Proje shadcn/ui bileşenlerini kullanır. Yeni bileşen eklemek için:

```bash
npx shadcn-ui@latest add [component-name]
```

Mevcut bileşenler:
- Button, Input, Select, Checkbox
- Dialog, Sheet, Dropdown Menu
- Card, Badge, Avatar
- Accordion, Tabs, Separator
- ve daha fazlası...

## 📝 Önemli Komutlar

```bash
# Geliştirme
npm run dev              # Dev sunucusu
npm run build            # Production build
npm run start            # Production sunucusu
npm run lint             # ESLint kontrolü
npm run type-check       # TypeScript kontrolü

# Veritabanı
npm run db:generate      # Prisma client oluştur
npm run db:migrate       # Migration çalıştır
npm run db:migrate:deploy # Production migration
npm run db:push          # Schema push (dev)
npm run db:seed          # Seed data ekle
npm run db:studio        # Prisma Studio aç
```

## 🔧 Yapılandırma

### Next.js

[`next.config.mjs`](next.config.mjs) dosyasında:
- Görsel optimizasyonu
- Güvenlik başlıkları
- Yönlendirmeler
- Ortam değişkenleri

### Tailwind CSS

[`tailwind.config.ts`](tailwind.config.ts) dosyasında:
- Özel renkler
- Fontlar
- Animasyonlar
- Tema ayarları

## 🚀 Production Deployment

### Docker ile

```bash
# Build
docker-compose -f docker-compose.prod.yml build

# Başlat
docker-compose -f docker-compose.prod.yml up -d

# Logları görüntüle
docker-compose -f docker-compose.prod.yml logs -f
```

### Manuel Deployment

```bash
# Build
npm run build

# Migration
npm run db:migrate:deploy

# Başlat
npm start
```

### Nginx Yapılandırması

Production için Nginx reverse proxy kullanılır. Yapılandırma: [`docker/nginx/conf.d/heira.conf`](docker/nginx/conf.d/heira.conf)

## 🔒 Güvenlik

- HTTPS zorunlu (production)
- CSRF koruması
- XSS koruması
- SQL injection koruması (Prisma)
- Rate limiting (önerilir)
- Güvenli şifre hashleme (bcrypt)
- JWT token güvenliği

## 📊 Performans

- Next.js Image Optimization
- Static Generation (SSG)
- Server-Side Rendering (SSR)
- API Route caching
- Database indexing
- CDN kullanımı (önerilir)

## 🐛 Hata Ayıklama

### Geliştirme

```bash
# Detaylı loglar
DEBUG=* npm run dev

# Prisma sorgu logları
DATABASE_URL="postgresql://...?connection_limit=1&pool_timeout=20&log=query"
```

### Production

- Sentry entegrasyonu (önerilir)
- Winston logger (önerilir)
- Error boundaries
- API error handling

## 🧪 Test

```bash
# Unit testler (kurulum gerekli)
npm test

# E2E testler (kurulum gerekli)
npm run test:e2e
```

## 📚 Dokümantasyon

- [Next.js Docs](https://nextjs.org/docs)
- [Prisma Docs](https://www.prisma.io/docs)
- [NextAuth.js Docs](https://next-auth.js.org)
- [Tailwind CSS Docs](https://tailwindcss.com/docs)
- [shadcn/ui Docs](https://ui.shadcn.com)

## 🤝 Katkıda Bulunma

1. Fork yapın
2. Feature branch oluşturun (`git checkout -b feature/amazing-feature`)
3. Değişikliklerinizi commit edin (`git commit -m 'feat: Add amazing feature'`)
4. Branch'inizi push edin (`git push origin feature/amazing-feature`)
5. Pull Request açın

## 📄 Lisans

Bu proje özel bir projedir. Tüm hakları saklıdır.

## 📞 İletişim

Sorularınız için: [eraydemir300@gmail.com](mailto:eraydemir300@gmail.com)

## 🙏 Teşekkürler

Bu proje aşağıdaki açık kaynak projeleri kullanmaktadır:
- Next.js
- React
- Prisma
- NextAuth.js
- Tailwind CSS
- Radix UI
- ve daha fazlası...

---

**HİERA E-Ticaret Platformu** - Modern, Güvenli, Ölçeklenebilir 🚀
