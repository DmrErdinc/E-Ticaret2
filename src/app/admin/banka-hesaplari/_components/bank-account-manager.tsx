"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Plus, Pencil, Trash2, Loader2, Building2, Check, X } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";

interface BankAccount {
  id: string;
  bankName: string;
  accountName: string;
  iban: string;
  branch: string | null;
  description: string | null;
  isActive: boolean;
  sortOrder: number;
}

type BankAccountForm = Omit<BankAccount, "id">;

const defaultForm: BankAccountForm = {
  bankName: "",
  accountName: "",
  iban: "",
  branch: "",
  description: "",
  isActive: true,
  sortOrder: 0,
};

export function BankAccountManager({ initialAccounts }: { initialAccounts: BankAccount[] }) {
  const [accounts, setAccounts] = useState(initialAccounts);
  const [isPending, startTransition] = useTransition();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<BankAccount | null>(null);
  const [form, setForm] = useState<BankAccountForm>(defaultForm);

  const openCreate = () => {
    setEditing(null);
    setForm(defaultForm);
    setOpen(true);
  };

  const openEdit = (acc: BankAccount) => {
    setEditing(acc);
    setForm({
      bankName: acc.bankName,
      accountName: acc.accountName,
      iban: acc.iban,
      branch: acc.branch,
      description: acc.description,
      isActive: acc.isActive,
      sortOrder: acc.sortOrder,
    });
    setOpen(true);
  };

  const handleSave = () => {
    if (!form.bankName.trim() || !form.iban.trim()) {
      toast.error("Banka adı ve IBAN zorunludur");
      return;
    }
    startTransition(async () => {
      const url = editing
        ? `/api/admin/bank-accounts/${editing.id}`
        : "/api/admin/bank-accounts";
      const method = editing ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (data.success) {
        if (editing) {
          setAccounts((prev) =>
            prev.map((a) => (a.id === editing.id ? { ...a, ...form } : a))
          );
        } else {
          setAccounts((prev) => [...prev, { id: data.data.id, ...form }]);
        }
        setOpen(false);
        toast.success(editing ? "Hesap güncellendi" : "Hesap oluşturuldu");
      } else {
        toast.error(data.error || "Hata oluştu");
      }
    });
  };

  const handleDelete = (id: string) => {
    if (!confirm("Bu hesabı silmek istediğinizden emin misiniz?")) return;
    startTransition(async () => {
      const res = await fetch(`/api/admin/bank-accounts/${id}`, { method: "DELETE" });
      const data = await res.json();
      if (data.success) {
        setAccounts((prev) => prev.filter((a) => a.id !== id));
        toast.success("Hesap silindi");
      } else {
        toast.error(data.error || "Hata oluştu");
      }
    });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Button onClick={openCreate} className="gap-2">
          <Plus className="h-4 w-4" />
          Yeni Hesap
        </Button>
      </div>

      <div className="divide-y divide-gray-100 rounded-lg border border-gray-100">
        {accounts.length === 0 && (
          <div className="py-12 text-center">
            <Building2 className="h-10 w-10 mx-auto mb-3 text-gray-200" />
            <p className="text-sm text-muted-foreground">Henüz banka hesabı yok</p>
          </div>
        )}
        {accounts.map((acc) => (
          <div key={acc.id} className="flex items-center gap-4 px-4 py-4">
            <Building2 className="h-8 w-8 text-gray-300 shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">{acc.bankName}</p>
              <p className="text-xs text-gray-500">{acc.accountName}</p>
              <p className="text-xs font-mono text-gray-400 mt-0.5">{acc.iban}</p>
            </div>
            <Badge variant={acc.isActive ? "success" : "secondary"} className="text-xs">
              {acc.isActive ? "Aktif" : "Pasif"}
            </Badge>
            <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => openEdit(acc)}>
              <Pencil className="h-3.5 w-3.5" />
            </Button>
            <Button
              size="icon"
              variant="ghost"
              className="h-7 w-7 text-destructive hover:bg-destructive/10"
              onClick={() => handleDelete(acc.id)}
              disabled={isPending}
            >
              <Trash2 className="h-3.5 w-3.5" />
            </Button>
          </div>
        ))}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>{editing ? "Hesap Düzenle" : "Yeni Banka Hesabı"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Banka Adı *</Label>
                <Input
                  value={form.bankName}
                  onChange={(e) => setForm((f) => ({ ...f, bankName: e.target.value }))}
                  placeholder="Ziraat Bankası"
                />
              </div>
              <div className="space-y-1.5">
                <Label>Hesap Sahibi *</Label>
                <Input
                  value={form.accountName}
                  onChange={(e) => setForm((f) => ({ ...f, accountName: e.target.value }))}
                  placeholder="HİERA Ltd. Şti."
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>IBAN *</Label>
              <Input
                value={form.iban}
                onChange={(e) => setForm((f) => ({ ...f, iban: e.target.value }))}
                placeholder="TR00 0000 0000 0000 0000 00"
                className="font-mono"
              />
            </div>
            <div className="grid grid-cols-1 gap-4">
              <div className="space-y-1.5">
                <Label>Şube</Label>
                <Input
                  value={form.branch ?? ""}
                  onChange={(e) => setForm((f) => ({ ...f, branch: e.target.value }))}
                  placeholder="Merkez Şube"
                />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label>Açıklama</Label>
              <Input
                value={form.description ?? ""}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
                placeholder="İsteğe bağlı not..."
              />
            </div>
            <div className="flex items-center gap-2">
              <Switch
                checked={form.isActive}
                onCheckedChange={(v) => setForm((f) => ({ ...f, isActive: v }))}
              />
              <Label>Aktif (ödeme ekranında görünür)</Label>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>İptal</Button>
            <Button onClick={handleSave} disabled={isPending} className="gap-2">
              {isPending && <Loader2 className="h-4 w-4 animate-spin" />}
              {editing ? "Güncelle" : "Kaydet"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
