"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Package, ShoppingCart, Users, Tag, Image as ImageIcon,
  Settings, ChevronDown, Store, FileText, Megaphone, Star, BarChart3, Ticket,
  CreditCard, Truck, Building2, ChevronLeft, ChevronRight
} from "lucide-react";
import { cn } from "@/lib/utils";
import { useState } from "react";
import { UserRole } from "@prisma/client";

interface NavItem {
  label: string;
  href: string;
  icon: React.ComponentType<{ className?: string }>;
  children?: NavItem[];
  roles?: string[];
}

const NAV_ITEMS: NavItem[] = [
  {
    label: "Dashboard",
    href: "/admin",
    icon: LayoutDashboard,
  },
  {
    label: "Siparişler",
    href: "/admin/siparisler",
    icon: ShoppingCart,
  },
  {
    label: "Ürünler",
    href: "/admin/urunler",
    icon: Package,
    children: [
      { label: "Tüm Ürünler", href: "/admin/urunler", icon: Package },
      { label: "Yeni Ekle", href: "/admin/urunler/yeni", icon: Package },
      { label: "Kategoriler", href: "/admin/kategoriler", icon: Tag },
      { label: "Markalar", href: "/admin/markalar", icon: Star },
      { label: "Etiketler", href: "/admin/etiketler", icon: Tag },

    ],
  },
  {
    label: "Müşteriler",
    href: "/admin/musteriler",
    icon: Users,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "İçerik",
    href: "/admin/bannerlar",
    icon: ImageIcon,
    children: [
      { label: "Ana Sayfa", href: "/admin/anasayfa", icon: Store },
      { label: "Bannerlar", href: "/admin/bannerlar", icon: Megaphone },
      { label: "Blog", href: "/admin/blog", icon: FileText },
      { label: "Statik Sayfalar", href: "/admin/sayfalar", icon: FileText },
      { label: "Medya Kütüphanesi", href: "/admin/medya", icon: ImageIcon },
    ],
  },

  {
    label: "Pazarlama",
    href: "/admin/kuponlar",
    icon: Ticket,
    children: [
      { label: "Kuponlar", href: "/admin/kuponlar", icon: Ticket },
      { label: "İletişim Mesajları", href: "/admin/mesajlar", icon: FileText },
    ],
  },
  {
    label: "Finans",
    href: "/admin/odemeler",
    icon: CreditCard,
    children: [
      { label: "Ödemeler", href: "/admin/odemeler", icon: CreditCard },
      { label: "Banka Hesapları", href: "/admin/banka-hesaplari", icon: Building2 },
    ],
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Raporlar",
    href: "/admin/raporlar",
    icon: BarChart3,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
  {
    label: "Ayarlar",
    href: "/admin/ayarlar",
    icon: Settings,
    roles: ["SUPER_ADMIN", "ADMIN"],
  },
];

interface AdminSidebarProps {
  userRole: string;
  siteName?: string;
  logoUrl?: string;
}

export function AdminSidebar({ userRole, siteName, logoUrl }: AdminSidebarProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);
  const [openMenus, setOpenMenus] = useState<string[]>([]);

  const toggleMenu = (href: string) => {
    setOpenMenus((prev) =>
      prev.includes(href) ? prev.filter((m) => m !== href) : [...prev, href]
    );
  };

  const isAllowed = (item: NavItem) => {
    if (!item.roles) return true;
    return item.roles.includes(userRole);
  };

  const isActive = (href: string) => {
    if (href === "/admin") return pathname === "/admin";
    return pathname.startsWith(href);
  };

  return (
    <aside
      className={cn(
        "relative flex flex-col border-r border-gray-200 bg-white transition-all duration-300",
        collapsed ? "w-16" : "w-60"
      )}
    >
      {/* Logo */}
      <div className={cn(
        "flex h-20 items-center border-b border-gray-100 px-4",
        collapsed ? "justify-center" : "gap-3"
      )}>
        {/* Logo görseli veya fallback H harfi */}
        {logoUrl ? (
          <div className={cn(
            "flex items-center justify-center overflow-hidden shrink-0",
            collapsed ? "h-10 w-10" : "h-12 w-32"
          )}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={logoUrl}
              alt={siteName || "HİERA"}
              className={cn(
                "object-contain",
                collapsed ? "h-10 w-10" : "h-12 w-auto max-w-[120px]"
              )}
            />
          </div>
        ) : (
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-HİERA-600 shrink-0">
            <span className="text-sm font-bold text-white">
              {(siteName || "H")[0].toUpperCase()}
            </span>
          </div>
        )}
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-sm font-semibold text-gray-900 truncate">{siteName || "HİERA"}</p>
            <p className="text-[10px] text-gray-400 -mt-0.5">Admin Panel</p>
          </div>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-4 px-2">
        {NAV_ITEMS.filter(isAllowed).map((item) => {
          const Icon = item.icon;
          const hasChildren = item.children && item.children.length > 0;
          const isOpen = openMenus.includes(item.href);
          const active = isActive(item.href);

          if (hasChildren && !collapsed) {
            return (
              <div key={item.href}>
                <button
                  onClick={() => toggleMenu(item.href)}
                  className={cn(
                    "admin-sidebar-link w-full justify-between",
                    active && "active"
                  )}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="h-4 w-4 shrink-0" />
                    {!collapsed && <span>{item.label}</span>}
                  </div>
                  <ChevronDown
                    className={cn("h-3.5 w-3.5 transition-transform", isOpen && "rotate-180")}
                  />
                </button>
                {isOpen && (
                  <div className="ml-7 mt-1 space-y-0.5 border-l border-gray-100 pl-3">
                    {item.children!.map((child) => (
                      <Link
                        key={child.href}
                        href={child.href}
                        className={cn(
                          "block rounded-md px-2 py-1.5 text-sm transition-colors",
                          isActive(child.href)
                            ? "text-HİERA-600 font-medium bg-HİERA-50"
                            : "text-gray-500 hover:text-gray-900 hover:bg-gray-50"
                        )}
                      >
                        {child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            );
          }

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed ? item.label : undefined}
              className={cn(
                "admin-sidebar-link",
                active && "active",
                collapsed && "justify-center px-2"
              )}
            >
              <Icon className="h-4 w-4 shrink-0" />
              {!collapsed && <span>{item.label}</span>}
            </Link>
          );
        })}
      </nav>

      {/* Collapse toggle */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-20 flex h-6 w-6 items-center justify-center rounded-full border border-gray-200 bg-white text-gray-400 hover:text-gray-700 shadow-sm"
        aria-label={collapsed ? "Genişlet" : "Daralt"}
      >
        {collapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
      </button>
    </aside>
  );
}
