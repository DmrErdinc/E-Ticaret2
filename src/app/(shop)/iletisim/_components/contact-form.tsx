"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { Loader2, Send, CheckCircle2 } from "lucide-react";
import { sendContactMessage } from "@/actions/contact.actions";

export function ContactForm() {
  const [isPending, startTransition] = useTransition();
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);

    startTransition(async () => {
      const res = await sendContactMessage(formData);
      if (res.success) {
        setSent(true);
        toast.success("Mesajınız iletildi. En kısa sürede dönüş yapacağız.");
      } else {
        toast.error(res.error || "Mesaj gönderilemedi. Lütfen tekrar deneyin.");
      }
    });
  };

  if (sent) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center gap-3">
        <CheckCircle2 className="h-12 w-12 text-green-500" />
        <h3 className="font-display text-xl font-light">Mesajınız Alındı!</h3>
        <p className="text-sm text-muted-foreground max-w-xs">
          En kısa sürede size geri döneceğiz. İlginiz için teşekkür ederiz.
        </p>
        <Button variant="outline" size="sm" onClick={() => setSent(false)} className="mt-2">
          Yeni Mesaj Gönder
        </Button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <Label htmlFor="contact-name">Ad Soyad *</Label>
          <Input id="contact-name" name="name" required placeholder="Adınız Soyadınız" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="contact-phone">Telefon</Label>
          <Input id="contact-phone" name="phone" type="tel" placeholder="05XX XXX XX XX" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-email">E-posta *</Label>
        <Input id="contact-email" name="email" type="email" required placeholder="ornek@email.com" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-subject">Konu *</Label>
        <select
          id="contact-subject"
          name="subject"
          required
          className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm focus:outline-none focus:ring-1 focus:ring-HİERA-400"
        >
          <option value="">Konu seçin...</option>
          <option value="Sipariş Hakkında">Sipariş Hakkında</option>
          <option value="İade / Değişim">İade / Değişim</option>
          <option value="Ürün Bilgisi">Ürün Bilgisi</option>
          <option value="İşbirliği">İşbirliği</option>
          <option value="Diğer">Diğer</option>
        </select>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="contact-message">Mesajınız *</Label>
        <Textarea
          id="contact-message"
          name="message"
          required
          rows={5}
          placeholder="Mesajınızı buraya yazın..."
          minLength={10}
          maxLength={2000}
        />
      </div>

      <Button type="submit" variant="HİERA" size="lg" disabled={isPending} className="w-full gap-2">
        {isPending ? (
          <><Loader2 className="h-4 w-4 animate-spin" /> Gönderiliyor...</>
        ) : (
          <><Send className="h-4 w-4" /> Mesaj Gönder</>
        )}
      </Button>
    </form>
  );
}
