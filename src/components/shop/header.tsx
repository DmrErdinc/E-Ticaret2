"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSession, signOut } from "next-auth/react";
import { usePathname, useRouter } from "next/navigation";
import {
  Search, ShoppingBag, Heart, User, Menu, X, ChevronDown, LogOut, Package, MapPin, Star
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetClose } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem,
  DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { useCartStore } from "@/stores/cart.store";
import { getInitials, cn } from "@/lib/utils";

interface HeaderProps {
  settings: Record<string, string>;
  categories: {
    id: string;
    name: string;
    slug: string;
    children: { id: string; name: string; slug: string }[];
  }[];
}

export function Header({ settings, categories }: HeaderProps) {
  const { data: session } = useSession();
  const pathname = usePathname();
  const router = useRouter();
  const [isScrolled, setIsScrolled] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [mobileOpen, setMobileOpen] = useState(false);
  const [activeMenu, setActiveMenu] = useState<string | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);

  // Hydration-safe cart count
  const [cartCount, setCartCount] = useState(0);
  const storeItemCount = useCartStore((s) => s.itemCount);
  useEffect(() => {
    setCartCount(storeItemCount());
  }, [storeItemCount]);

  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (searchOpen) searchRef.current?.focus();
  }, [searchOpen]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      router.push(`/arama?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
      setSearchQuery("");
    }
  };

  const siteName = settings.site_name || "HİERA";
  const siteLogo = settings.site_logo;

  const navLinks = [
    { label: "Yeni Gelenler", href: "/yeni-gelenler" },
    { label: "Çok Satanlar", href: "/cok-satanlar" },
    { label: "Giyim", href: "/kategori/giyim", children: categories.find((c) => c.slug === "giyim")?.children },
    { label: "Aksesuar", href: "/kategori/aksesuar", children: categories.find((c) => c.slug === "aksesuar")?.children },
    { label: "İndirim", href: "/indirimler" },
  ].filter(link => {
    // Alt kategori olanlar zaten categories'den geliyor (isActive: true filtreli)
    // sadece giyim/aksesuar gibi slug'ları categories'de yoksa gizle
    if (link.href.startsWith("/kategori/")) {
      const slug = link.href.replace("/kategori/", "");
      return categories.some((c) => c.slug === slug);
    }
    return true;
  });

  return (
    <header
      className={cn(
        "sticky top-0 z-40 w-full transition-all duration-300",
        isScrolled
          ? "bg-white/95 backdrop-blur-md border-b border-border shadow-sm"
          : "bg-white border-b border-border"
      )}
    >
      <div className="container mx-auto px-4 lg:px-8">
        <div className="flex h-16 items-center justify-between gap-4">
          {/* Logo */}
          <Link href="/" className="flex items-center shrink-0">
            {siteLogo ? (
              <Image src={siteLogo} alt={siteName} width={200} height={100} className="object-contain h-14" />
            ) : (
              <span className="font-display text-3xl font-semibold tracking-[0.2em] text-HİERA-700">
                {siteName}
              </span>
            )}
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            {navLinks.map((link) => (
              <div
                key={link.href}
                className="relative group"
                onMouseEnter={() => link.children && setActiveMenu(link.href)}
                onMouseLeave={() => setActiveMenu(null)}
              >
                <Link
                  href={link.href}
                  className={cn(
                    "nav-link flex items-center gap-1 px-3 py-5 text-sm font-medium tracking-wide",
                    pathname === link.href && "text-HİERA-600"
                  )}
                >
                  {link.label}
                  {link.children && (
                    <ChevronDown className="h-3.5 w-3.5 opacity-60 transition-transform group-hover:rotate-180" />
                  )}
                </Link>

                {/* Mega dropdown */}
                {link.children && link.children.length > 0 && (
                  <div
                    className={cn(
                      "absolute top-full left-0 min-w-[200px] bg-white border border-border shadow-xl rounded-b-lg py-2 transition-all duration-200",
                      activeMenu === link.href
                        ? "opacity-100 translate-y-0 pointer-events-auto"
                        : "opacity-0 -translate-y-2 pointer-events-none"
                    )}
                  >
                    {link.children.map((child) => (
                      <Link
                        key={child.id}
                        href={`/kategori/${child.slug}`}
                        className="block px-4 py-2 text-sm text-foreground/80 hover:text-HİERA-600 hover:bg-HİERA-50 transition-colors"
                        onClick={() => setActiveMenu(null)}
                      >
                        {child.name}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-1">
            {/* Search */}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => setSearchOpen(!searchOpen)}
              className="hidden sm:flex"
              aria-label="Arama"
            >
              <Search className="h-5 w-5" />
            </Button>

            {/* Favorites — asChild pattern (a > a hatası yok) */}
            {session && (
              <Button variant="ghost" size="icon" aria-label="Favorilerim" asChild>
                <Link href="/hesabim/favorilerim">
                  <Heart className="h-5 w-5" />
                </Link>
              </Button>
            )}

            {/* Cart */}
            <Button variant="ghost" size="icon" className="relative" aria-label="Sepet" asChild>
              <Link href="/sepet">
                <ShoppingBag className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-HİERA-600 text-[10px] font-bold text-white pointer-events-none">
                    {cartCount > 99 ? "99+" : cartCount}
                  </span>
                )}
              </Link>
            </Button>

            {/* User */}
            {session ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" size="icon" className="rounded-full" aria-label="Hesabım">
                    <Avatar className="h-8 w-8">
                      <AvatarImage src={session.user.image ?? ""} />
                      <AvatarFallback className="bg-HİERA-100 text-HİERA-700 text-xs">
                        {getInitials(session.user.name)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="w-48">
                  <div className="px-2 py-1.5">
                    <p className="text-sm font-medium">{session.user.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{session.user.email}</p>
                  </div>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem asChild>
                    <Link href="/hesabim" className="flex items-center gap-2">
                      <User className="h-4 w-4" /> Hesabım
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/hesabim/siparislerim" className="flex items-center gap-2">
                      <Package className="h-4 w-4" /> Siparişlerim
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/hesabim/favorilerim" className="flex items-center gap-2">
                      <Heart className="h-4 w-4" /> Favorilerim
                    </Link>
                  </DropdownMenuItem>
                  <DropdownMenuItem asChild>
                    <Link href="/hesabim/adreslerim" className="flex items-center gap-2">
                      <MapPin className="h-4 w-4" /> Adreslerim
                    </Link>
                  </DropdownMenuItem>
                  {(session.user.role === "SUPER_ADMIN" ||
                    session.user.role === "ADMIN" ||
                    session.user.role === "EDITOR") && (
                    <>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                        <Link href="/admin" className="flex items-center gap-2 text-HİERA-600">
                          <Star className="h-4 w-4" /> Admin Panel
                        </Link>
                      </DropdownMenuItem>
                    </>
                  )}
                  <DropdownMenuSeparator />
                  <DropdownMenuItem
                    onSelect={() => signOut({ callbackUrl: "/giris" })}
                    className="text-destructive focus:text-destructive flex items-center gap-2"
                  >
                    <LogOut className="h-4 w-4" /> Çıkış Yap
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            ) : (
              <Button variant="ghost" size="icon" aria-label="Giriş Yap" asChild>
                <Link href="/giris">
                  <User className="h-5 w-5" />
                </Link>
              </Button>
            )}

            {/* Mobile menu */}
            <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Menü">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-80 p-0">
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between px-6 py-4 border-b">
                    <span className="font-display text-xl font-semibold tracking-widest text-HİERA-700">
                      {siteName}
                    </span>
                  </div>

                  {/* Mobile search */}
                  <div className="px-6 py-4 border-b">
                    <form onSubmit={handleSearch}>
                      <div className="relative">
                        <Search className="absolute left-3 top-2.5 h-4 w-4 text-muted-foreground" />
                        <Input
                          placeholder="Ürün ara..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-9"
                        />
                      </div>
                    </form>
                  </div>

                  <nav className="flex-1 overflow-y-auto py-4">
                    {navLinks.map((link) => (
                      <div key={link.href}>
                        <SheetClose asChild>
                          <Link
                            href={link.href}
                            className="flex items-center justify-between px-6 py-3 text-sm font-medium hover:bg-HİERA-50 hover:text-HİERA-600 transition-colors"
                          >
                            {link.label}
                          </Link>
                        </SheetClose>
                        {link.children?.map((child) => (
                          <SheetClose key={child.slug} asChild>
                            <Link
                              href={`/kategori/${child.slug}`}
                              className="block px-10 py-2 text-sm text-muted-foreground hover:text-HİERA-600 transition-colors"
                            >
                              {child.name}
                            </Link>
                          </SheetClose>
                        ))}
                      </div>
                    ))}
                  </nav>

                  <div className="px-6 py-4 border-t">
                    {session ? (
                      <div className="flex flex-col gap-2">
                        {/* asChild — a > a hatası yok */}
                        <Button variant="outline" className="w-full justify-start gap-2" asChild>
                          <Link href="/hesabim" onClick={() => setMobileOpen(false)}>
                            <User className="h-4 w-4" /> Hesabım
                          </Link>
                        </Button>
                        <Button
                          variant="ghost"
                          className="w-full justify-start gap-2 text-destructive"
                          onClick={() => signOut({ callbackUrl: "/giris" })}
                        >
                          <LogOut className="h-4 w-4" /> Çıkış Yap
                        </Button>
                      </div>
                    ) : (
                      <div className="flex gap-2">
                        <Button variant="outline" className="flex-1" asChild>
                          <Link href="/giris" onClick={() => setMobileOpen(false)}>
                            Giriş Yap
                          </Link>
                        </Button>
                        <Button variant="HİERA" className="flex-1" asChild>
                          <Link href="/kayit" onClick={() => setMobileOpen(false)}>
                            Kayıt Ol
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Search overlay */}
      {searchOpen && (
        <div className="border-t border-border bg-white px-4 py-3 sm:px-8">
          <form onSubmit={handleSearch} className="flex gap-2 max-w-2xl mx-auto">
            <Input
              ref={searchRef}
              placeholder="Ürün, kategori veya marka ara..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
              id="header-search"
            />
            <Button type="submit" variant="HİERA">Ara</Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(false)}>
              <X className="h-4 w-4" />
            </Button>
          </form>
        </div>
      )}
    </header>
  );
}
