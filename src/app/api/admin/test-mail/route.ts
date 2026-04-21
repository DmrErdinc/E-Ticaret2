import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { testSmtpConnection } from "@/lib/email";

export async function POST(req: Request) {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz erişim" }, { status: 403 });
  }

  try {
    const body = await req.json();
    const { to, host, port, secure, user, pass, from } = body;

    if (!to) {
      return NextResponse.json({ success: false, error: "Alıcı e-posta adresi zorunludur" }, { status: 400 });
    }

    const result = await testSmtpConnection({
      host: host || process.env.SMTP_HOST || "",
      port: Number(port || process.env.SMTP_PORT || 587),
      secure: Boolean(secure),
      user: user || process.env.SMTP_USER || "",
      pass: pass || process.env.SMTP_PASS || "",
      from: from || process.env.SMTP_FROM || "noreply@hiera.com.tr",
      to,
    });

    if (result.success) {
      return NextResponse.json({ success: true, message: "Test maili gönderildi" });
    } else {
      return NextResponse.json({ success: false, error: result.error }, { status: 500 });
    }
  } catch (error) {
    return NextResponse.json(
      { success: false, error: "Sunucu hatası: " + String(error) },
      { status: 500 }
    );
  }
}
