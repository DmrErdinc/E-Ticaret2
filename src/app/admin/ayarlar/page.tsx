import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { getAllSettings } from "@/lib/settings";
import { SettingsForm } from "./_components/settings-form";
import type { Metadata } from "next";

export const metadata: Metadata = { title: "Site Ayarları — HİERA Admin" };

export default async function SettingsPage() {
  const session = await auth();
  if (!session?.user?.role || !["SUPER_ADMIN", "ADMIN"].includes(session.user.role))
    redirect("/admin");

  const settings = await getAllSettings();

  return (
    <div className="max-w-3xl mx-auto">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Site Ayarları</h1>
        <p className="text-sm text-gray-500 mt-1">Sitenin genel görünüm ve bilgi ayarları</p>
      </div>
      <SettingsForm settings={settings} />
    </div>
  );
}
