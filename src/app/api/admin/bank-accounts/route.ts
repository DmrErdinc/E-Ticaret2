import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

function isAdmin(role: string) {
  return ["SUPER_ADMIN", "ADMIN"].includes(role);
}

// GET /api/admin/bank-accounts
export async function GET() {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }
  const accounts = await prisma.bankAccount.findMany({ orderBy: { sortOrder: "asc" } });
  return NextResponse.json({ success: true, data: accounts });
}

// POST /api/admin/bank-accounts
export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user?.id || !isAdmin(session.user.role)) {
    return NextResponse.json({ success: false, error: "Yetkisiz" }, { status: 403 });
  }

  const body = await req.json();
  const { bankName, accountName, iban, branch, description, isActive, sortOrder } = body;

  if (!bankName || !iban) {
    return NextResponse.json({ success: false, error: "Banka adı ve IBAN zorunludur" }, { status: 400 });
  }

  const account = await prisma.bankAccount.create({
    data: {
      bankName,
      accountName: accountName ?? "",
      iban,
      branch: branch || null,
      description: description || null,
      isActive: isActive ?? true,
      sortOrder: sortOrder ?? 0,
    },
  });

  return NextResponse.json({ success: true, data: account });
}
