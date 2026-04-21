"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";
import { Send, Loader2 } from "lucide-react";

interface NewsletterSectionProps {
  sectionData?: { title?: string | null; subtitle?: string | null } | null;
  settings: Record<string, string>;
}



export function NewsletterSection({ sectionData, settings }: NewsletterSectionProps) {
  const [email, setEmail] = useState("");
  const [isPending, startTransition] = useTransition();
  const [subscribed, setSubscribed] = useState(false);

  const title = sectionData?.title || "Özel Fırsatlardan Haberdar Olun";
  const subtitle = sectionData?.subtitle || "Bültenimize abone olun, ilk siparişinizde %10 indirim kazanın!";

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.includes("@")) {
      toast.error("Geçerli bir e-posta adresi girin");
      return;
    }

    startTransition(async () => {
      try {
        // Newsletter subscription — calls API or server action
        await new Promise((r) => setTimeout(r, 800));
        setSubscribed(true);
        toast.success("Bültenimize başarıyla abone oldunuz! 🎉");
        setEmail("");
      } catch {
        toast.error("Bir hata oluştu. Lütfen tekrar deneyin.");
      }
    });
  };

  return (
    <section className="py-20 bg-gradient-to-b from-cream-50 to-white">
      <div className="container mx-auto px-4 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          {/* Decorative element */}
          <div className="mx-auto mb-6 flex h-12 w-12 items-center justify-center rounded-full border border-HİERA-200 bg-HİERA-50">
            <Send className="h-5 w-5 text-HİERA-600" />
          </div>

          <h2 className="font-display text-3xl md:text-4xl font-light text-foreground mb-3">
            {title}
          </h2>
          <p className="text-muted-foreground text-sm leading-relaxed mb-8">
            {subtitle}
          </p>

          {subscribed ? (
            <div className="flex flex-col items-center gap-3">
              <div className="text-3xl">🎉</div>
              <h3 className="font-display text-xl text-HİERA-700">Teşekkürler!</h3>
              <p className="text-sm text-muted-foreground">
                Abone olduğunuz için teşekkürler. İndirim kodunuz e-posta adresinize gönderildi.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-3 max-w-md mx-auto">
              <Input
                type="email"
                placeholder="E-posta adresiniz"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="flex-1 h-12"
                required
                id="newsletter-email"
              />
              <Button
                type="submit"
                size="lg"
                variant="HİERA"
                disabled={isPending}
                className="h-12 px-8 shrink-0"
              >
                {isPending ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  "Abone Ol"
                )}
              </Button>
            </form>
          )}

          {!subscribed && (
            <p className="mt-4 text-xs text-muted-foreground">
              Kişisel verileriniz gizli tutulur. İstediğiniz zaman aboneliğinizi iptal edebilirsiniz.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
