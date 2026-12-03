"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { authClient } from "@/lib/auth-client";
import {
  LogOut,
  User,
  Shield,
  Bell,
  Settings,
  Menu,
  Radio,
  CalendarDays,
  Trophy,
  Newspaper,
  Bird,
  CreditCard,
  Users,
} from "lucide-react";
import { ModeToggle } from "@/components/mode-toggle";
import { SettingsDialog } from "@/components/settings-dialog";
import { useState } from "react";
import { clearListCache } from "@/lib/list-cache";
import { BrandLogo } from "@/components/brand-logo";
import { useListLiveRaces } from "@/lib/api/breeder";
import { cn } from "@/lib/utils";

type NavItem = { href: string; label: string; icon: React.ComponentType<{ className?: string }> };

const PUBLIC_NAV: NavItem[] = [
  { href: "/races", label: "Live", icon: Radio },
  { href: "/events", label: "Events", icon: Trophy },
  { href: "/races/calendar", label: "Calendar", icon: CalendarDays },
  { href: "/news", label: "News", icon: Newspaper },
];

const BREEDER_NAV: NavItem[] = [
  { href: "/birds", label: "My Birds", icon: Bird },
  { href: "/teams", label: "Teams", icon: Users },
  { href: "/payments", label: "Payments", icon: CreditCard },
];

function isActive(pathname: string | null, href: string) {
  if (!pathname) return false;
  if (href === "/races") return pathname === "/races" || /^\/races\/\d+/.test(pathname);
  return pathname === href || pathname.startsWith(href + "/");
}

export function Header() {
  const pathname = usePathname();
  const { data: session } = authClient.useSession();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { data: liveData } = useListLiveRaces();
  const liveCount = ((liveData?.races ?? []) as { event?: unknown }[]).filter((r) => r.event).length;

  // Don't show header on admin pages, or on the broadcast overlay.
  //
  // The overlay is a browser source composited over live video, so a nav bar
  // and a Sign In button here would go out on air. Its own layout cannot
  // prevent that — an App Router nested layout nests inside the root one
  // rather than replacing it — so this is the only place to decline.
  if (pathname?.startsWith("/admin") || pathname?.startsWith("/overlay")) {
    return null;
  }

  const getInitials = (name: string) =>
    name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);

  const handleLogout = async () => {
    await clearListCache();
    await authClient.signOut();
  };

  const isAdmin = session?.user?.role === "ADMIN" || session?.user?.role === "SUPERADMIN";
  const nav = session?.user ? [...PUBLIC_NAV, ...BREEDER_NAV] : PUBLIC_NAV;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/70 bg-background/80 backdrop-blur-xl supports-backdrop-filter:bg-background/70">
      <div className="container mx-auto flex h-16 items-center gap-4 px-4 sm:px-6">
        <Link href="/" className="shrink-0" aria-label="Home">
          <BrandLogo />
        </Link>

        <nav className="ml-4 hidden items-center gap-1 lg:flex">
          {nav.map((item) => {
            const active = isActive(pathname, item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "relative inline-flex h-9 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}
              >
                {item.href === "/races" && liveCount > 0 ? <span className="live-dot mr-0.5" /> : null}
                {item.label}
                {item.href === "/races" && liveCount > 0 && (
                  <span className="ml-0.5 rounded-full bg-live px-1.5 text-[10px] font-bold leading-4 text-white tabular">
                    {liveCount}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>

        <div className="ml-auto flex items-center gap-1.5 sm:gap-2">
          {session?.user && (
            <Button asChild variant="ghost" size="icon" aria-label="Notifications" className="rounded-full">
              <Link href="/notifications">
                <Bell className="h-5 w-5" />
              </Link>
            </Button>
          )}
          <ModeToggle />

          {session?.user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-10 w-10 rounded-full p-0 ring-2 ring-transparent hover:ring-primary/30">
                  <Avatar>
                    <AvatarImage src={session.user.image || undefined} alt={session.user.name} />
                    <AvatarFallback className="bg-primary/10 font-semibold text-primary">
                      {getInitials(session.user.name)}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60 rounded-xl">
                <div className="flex items-center gap-3 p-2.5">
                  <Avatar className="size-9">
                    <AvatarImage src={session.user.image || undefined} alt={session.user.name} />
                    <AvatarFallback className="bg-primary/10 text-xs font-semibold text-primary">
                      {getInitials(session.user.name)}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold leading-tight">{session.user.name}</p>
                    <p className="truncate text-xs text-muted-foreground">{session.user.email}</p>
                  </div>
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile" className="cursor-pointer">
                    <User className="mr-2 h-4 w-4" />
                    Profile
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <DropdownMenuItem asChild>
                    <Link href="/admin" className="cursor-pointer">
                      <Shield className="mr-2 h-4 w-4" />
                      Admin console
                    </Link>
                  </DropdownMenuItem>
                )}
                <DropdownMenuItem onClick={() => setSettingsOpen(true)} className="cursor-pointer">
                  <Settings className="mr-2 h-4 w-4" />
                  Display settings
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  Log out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <Button asChild variant="ghost">
                <Link href="/login">Sign in</Link>
              </Button>
              <Button asChild>
                <Link href="/signup">Get started</Link>
              </Button>
            </div>
          )}

          {/* Mobile menu */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="lg:hidden" aria-label="Open menu">
                <Menu className="h-5 w-5" />
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] p-0">
              <SheetHeader className="border-b p-4">
                <SheetTitle asChild>
                  <div>
                    <BrandLogo />
                  </div>
                </SheetTitle>
              </SheetHeader>
              <nav className="flex flex-col gap-1 p-3">
                {nav.map((item) => {
                  const active = isActive(pathname, item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className={cn(
                        "flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-medium",
                        active ? "bg-primary/10 text-primary" : "text-foreground hover:bg-muted"
                      )}
                    >
                      <item.icon className="h-4 w-4" />
                      {item.label}
                      {item.href === "/races" && liveCount > 0 && (
                        <span className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-live">
                          <span className="live-dot" /> {liveCount} live
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>
              {!session?.user && (
                <div className="mt-auto grid gap-2 border-t p-4">
                  <Button asChild size="lg">
                    <Link href="/signup" onClick={() => setMobileOpen(false)}>Get started</Link>
                  </Button>
                  <Button asChild variant="outline" size="lg">
                    <Link href="/login" onClick={() => setMobileOpen(false)}>Sign in</Link>
                  </Button>
                </div>
              )}
            </SheetContent>
          </Sheet>
        </div>
      </div>
      <SettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
    </header>
  );
}
