import nodemailer from "nodemailer";

const APP_URL = process.env.NEXT_PUBLIC_APP_URL ?? "http://localhost:3000";

// =============================================
// Dinamik transporter — DB öncelikli, env fallback
// =============================================
async function createTransporter() {
  try {
    // DB'den SMTP ayarlarını oku
    const { prisma } = await import("@/lib/prisma");
    const smtpSettings = await prisma.siteSetting.findMany({
      where: {
        key: {
          in: [
            "smtp_host",
            "smtp_port",
            "smtp_secure",
            "smtp_user",
            "smtp_pass",
            "smtp_from",
            "smtp_from_name",
          ],
        },
      },
    });

    const map: Record<string, string> = {};
    for (const s of smtpSettings) {
      map[s.key] = s.value ?? "";
    }

    const host = map.smtp_host || process.env.SMTP_HOST;
    const port = Number(map.smtp_port || process.env.SMTP_PORT || 587);
    const secure =
      map.smtp_secure === "true" || process.env.SMTP_SECURE === "true";
    const user = map.smtp_user || process.env.SMTP_USER;
    const pass = map.smtp_pass || process.env.SMTP_PASS;

    if (!host || !user || !pass) {
      throw new Error("SMTP yapılandırması eksik");
    }

    return {
      transporter: nodemailer.createTransport({
        host,
        port,
        secure,
        auth: { user, pass },
      }),
      from: map.smtp_from
        ? `${map.smtp_from_name || "HİERA"} <${map.smtp_from}>`
        : process.env.SMTP_FROM ?? "HİERA <noreply@hiera.com.tr>",
    };
  } catch {
    // Env fallback
    return {
      transporter: nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT ?? 587),
        secure: process.env.SMTP_SECURE === "true",
        auth: {
          user: process.env.SMTP_USER,
          pass: process.env.SMTP_PASS,
        },
      }),
      from: process.env.SMTP_FROM ?? "HİERA <noreply@hiera.com.tr>",
    };
  }
}

// =============================================
// Temel e-posta gönderme fonksiyonu
// =============================================
async function sendMail(options: {
  to: string;
  subject: string;
  html: string;
}) {
  const { transporter, from } = await createTransporter();
  await transporter.sendMail({ from, ...options });
}

// =============================================
// SMTP Bağlantı Test
// =============================================
export async function testSmtpConnection(options?: {
  host: string;
  port: number;
  secure: boolean;
  user: string;
  pass: string;
  from: string;
  to: string;
}): Promise<{ success: boolean; error?: string }> {
  try {
    if (options) {
      const transporter = nodemailer.createTransport({
        host: options.host,
        port: options.port,
        secure: options.secure,
        auth: { user: options.user, pass: options.pass },
      });
      await transporter.verify();
      await transporter.sendMail({
        from: `HİERA Test <${options.from}>`,
        to: options.to,
        subject: "HİERA — SMTP Test Maili",
        html: `<h2>SMTP yapılandırmanız başarıyla test edildi!</h2><p>Bu mesajı görebiliyorsanız e-posta ayarlarınız doğru çalışıyor.</p>`,
      });
      return { success: true };
    } else {
      const { transporter } = await createTransporter();
      await transporter.verify();
      return { success: true };
    }
  } catch (error) {
    return { success: false, error: String(error) };
  }
}

// =============================================
// E-posta şablonu (ortak wrapper)
// =============================================
function emailWrapper(content: string, siteName = "HİERA"): string {
  return `<!DOCTYPE html>
<html lang="tr">
<head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1.0"></head>
<body style="font-family: Georgia, serif; background: #faf9f7; margin: 0; padding: 40px 20px;">
  <div style="max-width: 600px; margin: 0 auto; background: #fff; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 20px rgba(0,0,0,0.08);">
    <div style="background: linear-gradient(135deg, #9e3055 0%, #7a2040 100%); padding: 40px; text-align: center;">
      <h1 style="color: #fff; font-size: 32px; letter-spacing: 4px; margin: 0;">${siteName}</h1>
      <p style="color: rgba(255,255,255,0.8); margin: 8px 0 0; font-size: 13px; letter-spacing: 2px;">PREMIUM BUTIK</p>
    </div>
    <div style="padding: 40px;">
      ${content}
    </div>
    <div style="background: #faf9f7; padding: 20px 40px; text-align: center; border-top: 1px solid #f0ece8;">
      <p style="color: #bbb; font-size: 12px; margin: 0;">${siteName} — Tüm hakları saklıdır.</p>
    </div>
  </div>
</body>
</html>`;
}

// =============================================
// Hoş Geldin Maili
// =============================================
export async function sendWelcomeEmail(email: string, name: string) {
  await sendMail({
    to: email,
    subject: "HİERA'ya Hoş Geldiniz! 🌹",
    html: emailWrapper(`
      <h2 style="color: #2d1b22; font-size: 24px; margin-bottom: 16px;">Merhaba, ${name || "Değerli Üyemiz"}!</h2>
      <p style="color: #666; line-height: 1.8; font-size: 15px;">
        HİERA ailesine katıldığınız için çok mutluyuz. Premium koleksiyonlarımızı keşfetmeye hazır mısınız?
      </p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${APP_URL}" style="background: linear-gradient(135deg, #9e3055 0%, #7a2040 100%); color: #fff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 15px; letter-spacing: 1px; display: inline-block;">
          Alışverişe Başla
        </a>
      </div>
      <p style="color: #999; font-size: 13px; text-align: center; margin-top: 24px;">
        Bu e-postayı HİERA'ya kayıt olduğunuz için aldınız.
      </p>
    `),
  });
}

// =============================================
// Şifre Sıfırlama Maili
// =============================================
export async function sendPasswordResetEmail(email: string, token: string) {
  const resetUrl = `${APP_URL}/sifremi-sifirla?token=${token}`;

  await sendMail({
    to: email,
    subject: "HİERA — Şifre Sıfırlama Talebi",
    html: emailWrapper(`
      <h2 style="color: #2d1b22; font-size: 22px; margin-bottom: 16px;">🔐 Şifre Sıfırlama</h2>
      <p style="color: #666; line-height: 1.8;">
        Şifrenizi sıfırlamak için aşağıdaki butona tıklayın. Bu link <strong>1 saat</strong> geçerlidir.
      </p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${resetUrl}" style="background: linear-gradient(135deg, #9e3055 0%, #7a2040 100%); color: #fff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 15px; display: inline-block;">
          Şifremi Sıfırla
        </a>
      </div>
      <p style="color: #999; font-size: 13px;">
        Veya bu linki tarayıcınıza yapıştırın:<br>
        <a href="${resetUrl}" style="color: #9e3055; word-break: break-all;">${resetUrl}</a>
      </p>
      <p style="color: #bbb; font-size: 12px; margin-top: 24px;">
        Bu işlemi siz yapmadıysanız, bu e-postayı dikkate almayın.
      </p>
    `),
  });
}

// =============================================
// E-posta Doğrulama Maili
// =============================================
export async function sendEmailVerificationEmail(email: string, token: string) {
  const verifyUrl = `${APP_URL}/eposta-dogrula?token=${token}`;

  await sendMail({
    to: email,
    subject: "HİERA — E-posta Adresinizi Doğrulayın",
    html: emailWrapper(`
      <h2 style="color: #2d1b22;">✉️ E-posta Doğrulama</h2>
      <p style="color: #666; line-height: 1.8;">E-posta adresinizi doğrulamak için aşağıdaki butona tıklayın.</p>
      <div style="text-align: center; margin: 32px 0;">
        <a href="${verifyUrl}" style="background: linear-gradient(135deg, #9e3055 0%, #7a2040 100%); color: #fff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 15px; display: inline-block;">
          E-postamı Doğrula
        </a>
      </div>
    `),
  });
}

// =============================================
// Sipariş Onay Maili
// =============================================
export async function sendOrderConfirmationEmail(
  email: string,
  orderNumber: string,
  total: string,
  paymentMethod?: string
) {
  const paymentLabel =
    paymentMethod === "BANK_TRANSFER"
      ? "Havale / EFT"
      : paymentMethod === "CASH_ON_DELIVERY"
      ? "Kapıda Ödeme"
      : "Kredi Kartı (Shopier)";

  await sendMail({
    to: email,
    subject: `HİERA — Siparişiniz Alındı #${orderNumber}`,
    html: emailWrapper(`
      <h2 style="color: #2d1b22;">✨ Siparişiniz Alındı!</h2>
      <p style="color: #666; line-height: 1.8;">
        <strong>#${orderNumber}</strong> numaralı siparişiniz başarıyla oluşturuldu.
      </p>
      <div style="background: #faf9f7; border-radius: 8px; padding: 20px; margin: 24px 0; border-left: 3px solid #9e3055;">
        <p style="margin: 0 0 8px; color: #666; font-size: 13px;">Sipariş Tutarı</p>
        <p style="margin: 0 0 8px; font-size: 24px; color: #9e3055; font-weight: bold;">${total} ₺</p>
        <p style="margin: 0; color: #888; font-size: 13px;">Ödeme Yöntemi: ${paymentLabel}</p>
      </div>
      ${
        paymentMethod === "BANK_TRANSFER"
          ? `<div style="background: #fffbeb; border: 1px solid #fde68a; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
          <p style="margin: 0; color: #92400e; font-size: 14px; line-height: 1.6;">
            ⚠️ Havale/EFT ödemesi için açıklama kısmına sipariş numaranızı (<strong>#${orderNumber}</strong>) yazmayı unutmayın.
            Ödemeniz onaylandıktan sonra siparişiniz kargoya verilecektir.
          </p>
        </div>`
          : ""
      }
      <div style="text-align: center; margin: 32px 0;">
        <a href="${APP_URL}/hesabim/siparisler" style="background: linear-gradient(135deg, #9e3055 0%, #7a2040 100%); color: #fff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 15px; display: inline-block;">
          Siparişimi Görüntüle
        </a>
      </div>
    `),
  });
}

// =============================================
// Kargo Bildirim Maili
// =============================================
export async function sendShippingNotificationEmail(
  email: string,
  orderNumber: string,
  trackingNumber?: string
) {
  await sendMail({
    to: email,
    subject: `HİERA — Siparişiniz Kargoya Verildi #${orderNumber}`,
    html: emailWrapper(`
      <h2 style="color: #2d1b22;">📦 Siparişiniz Yola Çıktı!</h2>
      <p style="color: #666; line-height: 1.8;">
        <strong>#${orderNumber}</strong> numaralı siparişiniz kargoya verildi.
      </p>
      ${
        trackingNumber
          ? `<div style="background: #faf9f7; border-radius: 8px; padding: 20px; margin: 24px 0;">
          <p style="margin: 0 0 4px; color: #666; font-size: 13px;">Kargo Takip Numarası</p>
          <p style="margin: 0; font-size: 20px; color: #9e3055; font-weight: bold; letter-spacing: 2px;">${trackingNumber}</p>
        </div>`
          : ""
      }
      <div style="text-align: center; margin: 32px 0;">
        <a href="${APP_URL}/hesabim/siparisler" style="background: linear-gradient(135deg, #9e3055 0%, #7a2040 100%); color: #fff; text-decoration: none; padding: 14px 40px; border-radius: 8px; font-size: 15px; display: inline-block;">
          Siparişimi Takip Et
        </a>
      </div>
    `),
  });
}
