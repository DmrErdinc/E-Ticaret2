"use client";

import { useState, useTransition } from "react";
import { deleteMessage, markMessageRead, deleteAllReadMessages } from "@/actions/admin/message.actions";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Mail, Trash2, Eye, EyeOff, X, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  message: string;
  isRead: boolean;
  createdAt: Date;
  phone?: string | null;
}

export function MessagesClient({ initialMessages }: { initialMessages: Message[] }) {
  const [messages, setMessages] = useState<Message[]>(initialMessages);
  const [selectedMsg, setSelectedMsg] = useState<Message | null>(null);
  const [isPending, startTransition] = useTransition();

  const handleRead = (id: string) => {
    startTransition(async () => {
      await markMessageRead(id);
      setMessages((prev) => prev.map((m) => m.id === id ? { ...m, isRead: true } : m));
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bu mesajı silmek istediğinizden emin misiniz?")) return;
    startTransition(async () => {
      const res = await deleteMessage(id);
      if (res.success) {
        setMessages((prev) => prev.filter((m) => m.id !== id));
        if (selectedMsg?.id === id) setSelectedMsg(null);
        toast.success("Mesaj silindi");
      } else {
        toast.error(res.error || "Silinemedi");
      }
    });
  };

  const handleDeleteAllRead = () => {
    const readCount = messages.filter((m) => m.isRead).length;
    if (readCount === 0) { toast.info("Silinecek okunmuş mesaj yok"); return; }
    if (!confirm(`${readCount} okunmuş mesajı silmek istediğinizden emin misiniz?`)) return;
    startTransition(async () => {
      const res = await deleteAllReadMessages();
      if (res.success) {
        setMessages((prev) => prev.filter((m) => !m.isRead));
        toast.success(res.message);
      } else {
        toast.error(res.error || "Silinemedi");
      }
    });
  };

  const openMessage = (msg: Message) => {
    setSelectedMsg(msg);
    if (!msg.isRead) handleRead(msg.id);
  };

  return (
    <>
      {/* Toolbar */}
      <div className="flex justify-between items-center">
        <p className="text-sm text-muted-foreground">
          Toplam <span className="font-semibold text-foreground">{messages.length}</span> mesaj
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={handleDeleteAllRead}
          disabled={isPending}
          className="gap-2 text-xs text-red-600 border-red-200 hover:bg-red-50"
        >
          <Trash2 className="h-3.5 w-3.5" />
          Okunmuşları Sil
        </Button>
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-gray-50 border-b border-gray-100">
                <tr>
                  {["", "Gönderen", "E-posta", "Konu", "Mesaj", "Tarih", "Durum", "İşlem"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-medium text-gray-500">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {messages.map((msg) => (
                  <tr
                    key={msg.id}
                    className={`hover:bg-gray-50 transition-colors cursor-pointer ${!msg.isRead ? "bg-HİERA-50/40 font-medium" : ""}`}
                    onClick={() => openMessage(msg)}
                  >
                    <td className="pl-4 py-3">
                      {!msg.isRead && (
                        <span className="h-2 w-2 rounded-full bg-HİERA-500 inline-block" />
                      )}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">{msg.name}</td>
                    <td className="px-4 py-3 text-gray-500">
                      <a href={`mailto:${msg.email}`} className="hover:underline text-HİERA-600" onClick={(e) => e.stopPropagation()}>
                        {msg.email}
                      </a>
                    </td>
                    <td className="px-4 py-3 text-gray-700 max-w-[120px] truncate">{msg.subject ?? "—"}</td>
                    <td className="px-4 py-3 text-gray-500 max-w-[200px]">
                      <p className="truncate">{msg.message}</p>
                    </td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">
                      {new Date(msg.createdAt).toLocaleDateString("tr-TR")}
                    </td>
                    <td className="px-4 py-3">
                      <Badge variant={msg.isRead ? "secondary" : "warning"} className="text-xs">
                        {msg.isRead ? "Okundu" : "Yeni"}
                      </Badge>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                        {!msg.isRead && (
                          <button
                            onClick={() => handleRead(msg.id)}
                            disabled={isPending}
                            title="Okundu işaretle"
                            className="p-1.5 rounded hover:bg-gray-100 text-gray-400 hover:text-foreground transition-colors"
                          >
                            <Eye className="h-3.5 w-3.5" />
                          </button>
                        )}
                        <button
                          onClick={() => handleDelete(msg.id)}
                          disabled={isPending}
                          title="Sil"
                          className="p-1.5 rounded hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {messages.length === 0 && (
              <div className="py-12 text-center">
                <Mail className="h-10 w-10 mx-auto mb-3 text-muted-foreground/20" />
                <p className="text-sm text-muted-foreground">Henüz mesaj yok</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Message Detail Dialog */}
      <Dialog open={!!selectedMsg} onOpenChange={(open) => !open && setSelectedMsg(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <span>{selectedMsg?.subject || "Mesaj Detayı"}</span>
            </DialogTitle>
            <DialogDescription>
              <span className="font-medium">{selectedMsg?.name}</span>
              {" · "}
              <a href={`mailto:${selectedMsg?.email}`} className="text-HİERA-600 hover:underline">
                {selectedMsg?.email}
              </a>
              {selectedMsg?.phone && ` · ${selectedMsg.phone}`}
              {" · "}
              {selectedMsg && new Date(selectedMsg.createdAt).toLocaleString("tr-TR")}
            </DialogDescription>
          </DialogHeader>
          <div className="bg-gray-50 rounded-xl p-4 text-sm text-gray-700 leading-relaxed whitespace-pre-wrap max-h-60 overflow-y-auto">
            {selectedMsg?.message}
          </div>
          <div className="flex justify-between pt-2">
            <Button
              variant="outline"
              size="sm"
              className="gap-2 text-red-600 border-red-200 hover:bg-red-50"
              onClick={() => selectedMsg && handleDelete(selectedMsg.id)}
              disabled={isPending}
            >
              <Trash2 className="h-4 w-4" /> Sil
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setSelectedMsg(null)}
            >
              Kapat
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
