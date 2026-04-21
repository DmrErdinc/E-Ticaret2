import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { Providers } from "@/components/shared/providers";
import { AdminSidebar } from "@/components/admin/sidebar";
import { AdminHeader } from "@/components/admin/admin-header";
import { getAllSettings } from "@/lib/settings";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();

  if (!session?.user) redirect("/giris");

  const adminRoles = ["SUPER_ADMIN", "ADMIN", "EDITOR"];
  if (!adminRoles.includes(session.user.role)) {
    redirect("/hesabim");
  }

  // Site ayarlarını DB'den çek
  const settings = await getAllSettings();

  return (
    <Providers session={session}>
      <div className="flex h-screen overflow-hidden bg-gray-50">
        {/* Sidebar */}
        <AdminSidebar
          userRole={session.user.role}
          siteName={settings.site_name || "HİERA"}
          logoUrl={settings.site_logo || undefined}
        />

        {/* Main content */}
        <div className="flex flex-1 flex-col overflow-hidden">
          <AdminHeader user={session.user} />
          <main className="flex-1 overflow-y-auto p-6">
            {children}
          </main>
        </div>
      </div>
    </Providers>
  );
}
