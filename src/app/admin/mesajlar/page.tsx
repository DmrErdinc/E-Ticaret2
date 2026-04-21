import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import type { Metadata } from "next";
import { MessagesClient } from "./_components/messages-client";
import { Mail } from "lucide-react";

export const metadata: Metadata = { title: "İletişim Mesajları — HİERA Admin" };

export default async function AdminContactMessagesPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const messages = await prisma.contactMessage.findMany({
    orderBy: { createdAt: "desc" },
    take: 100,
  });

  const unreadCount = messages.filter((m) => !m.isRead).length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
          <Mail className="h-6 w-6" /> İletişim Mesajları
        </h1>
        {unreadCount > 0 && (
          <Badge variant="warning">{unreadCount} okunmamış</Badge>
        )}
      </div>

      <MessagesClient initialMessages={messages} />
    </div>
  );
}
