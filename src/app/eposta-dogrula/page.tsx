import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { CheckCircle, XCircle, Clock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { prisma } from "@/lib/prisma";

export const metadata: Metadata = {
  title: "E-posta Doğrulama — HİERA",
  robots: "noindex",
};

async function VerifyContent({ token }: { token: string }) {
  if (!token || token.length < 10) {
    return (
      <Result
        icon="error"
        title="Geçersiz Bağlantı"
        message="Doğrulama bağlantısı eksik veya hatalı. Lütfen e-postanızdaki linke tekrar tıklayın."
        action={{ label: "Giriş Yap", href: "/giris" }}
      />
    );
  }

  // Token'ı DB'den bul
  const verification = await prisma.verificationToken.findUnique({
    where: { token },
    include: { user: true },
  });

  // Token yok
  if (!verification) {
    return (
      <Result
        icon="error"
        title="Geçersiz veya Kullanılmış Token"
        message="Bu doğrulama bağlantısı daha önce kullanılmış ya da geçersiz. Yeni bir doğrulama maili talep edebilirsiniz."
        action={{ label: "Giriş Yap", href: "/giris" }}
      />
    );
  }

  // Süresi dolmuş
  if (verification.expires < new Date()) {
    // Süresi geçmiş token'ı sil
    await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
    return (
      <Result
        icon="expired"
        title="Bağlantı Süresi Dolmuş"
        message="Doğrulama bağlantısının süresi dolmuş. Lütfen tekrar kayıt olun veya giriş yapıp yeni doğrulama maili isteyin."
        action={{ label: "Giriş Yap", href: "/giris" }}
      />
    );
  }

  // Zaten doğrulanmış
  if (verification.user?.emailVerified) {
    await prisma.verificationToken.delete({ where: { token } }).catch(() => {});
    return (
      <Result
        icon="success"
        title="E-posta Zaten Doğrulandı"
        message="Bu e-posta adresi daha önce doğrulanmış. Alışverişe devam edebilirsiniz."
        action={{ label: "Alışverişe Başla", href: "/" }}
      />
    );
  }

  // Doğrula
  await prisma.$transaction(async (tx) => {
    // Kullanıcıyı doğrulanmış olarak işaretle
    if (verification.userId) {
      await tx.user.update({
        where: { id: verification.userId },
        data: { emailVerified: new Date() },
      });
    }
    // Token'ı sil (tek kullanımlık)
    await tx.verificationToken.delete({ where: { token } });
  });

  return (
    <Result
      icon="success"
      title="E-posta Doğrulandı! 🎉"
      message="E-posta adresiniz başarıyla doğrulandı. Artık tüm özelliklere erişebilirsiniz."
      action={{ label: "Giriş Yap", href: "/giris" }}
      secondary={{ label: "Alışverişe Başla", href: "/" }}
    />
  );
}

function Result({
  icon,
  title,
  message,
  action,
  secondary,
}: {
  icon: "success" | "error" | "expired";
  title: string;
  message: string;
  action: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  const iconEl =
    icon === "success" ? (
      <CheckCircle className="h-12 w-12 text-green-500" />
    ) : icon === "expired" ? (
      <Clock className="h-12 w-12 text-amber-500" />
    ) : (
      <XCircle className="h-12 w-12 text-red-500" />
    );

  const bgColor =
    icon === "success"
      ? "bg-green-50"
      : icon === "expired"
      ? "bg-amber-50"
      : "bg-red-50";

  return (
    <div className="text-center">
      <div
        className={`mx-auto mb-6 flex h-24 w-24 items-center justify-center rounded-full ${bgColor}`}
      >
        {iconEl}
      </div>
      <h1 className="font-display text-2xl font-light mb-3">{title}</h1>
      <p className="text-muted-foreground text-sm leading-relaxed mb-8 max-w-sm mx-auto">
        {message}
      </p>
      <div className="flex flex-col sm:flex-row gap-3 justify-center">
        <Button variant="HİERA" size="lg" asChild>
          <Link href={action.href}>{action.label}</Link>
        </Button>
        {secondary && (
          <Button variant="outline" size="lg" asChild>
            <Link href={secondary.href}>{secondary.label}</Link>
          </Button>
        )}
      </div>
    </div>
  );
}

export default function EmailVerifyPage({
  searchParams,
}: {
  searchParams: { token?: string };
}) {
  const token = searchParams.token ?? "";

  return (
    <div className="container mx-auto px-4 py-20 max-w-md">
      <div className="text-center mb-10">
        <Link href="/" className="font-display text-3xl font-semibold tracking-[0.2em] text-HİERA-700">
          HİERA
        </Link>
      </div>

      <Suspense
        fallback={
          <div className="text-center py-16 flex flex-col items-center gap-3 text-muted-foreground">
            <Loader2 className="h-8 w-8 animate-spin text-HİERA-400" />
            <span className="text-sm">Doğrulanıyor...</span>
          </div>
        }
      >
        <VerifyContent token={token} />
      </Suspense>
    </div>
  );
}
