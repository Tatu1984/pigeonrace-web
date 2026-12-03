"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { SidebarTrigger } from "@/components/ui/sidebar";
import { Separator } from "@/components/ui/separator";
import { ModeToggle } from "@/components/mode-toggle";
import { Button } from "@/components/ui/button";

const LABELS: Record<string, string> = {
  admin: "Admin",
  users: "Breeders",
  schemes: "Schemes",
  events: "Events",
  races: "Races",
  birds: "Birds",
  reports: "Reports",
  notifications: "Notifications",
  "race-types": "Race types",
  "event-types": "Event types",
  permissions: "Permissions",
  schema: "Schema",
  settings: "Settings",
  profile: "Profile",
};

/** Sticky admin top bar: sidebar toggle, breadcrumb trail from the URL, site link and theme toggle. */
export function AdminTopbar() {
  const pathname = usePathname() ?? "/admin";
  const parts = pathname.split("/").filter(Boolean);
  const crumbs = parts.map((p, i) => ({
    href: "/" + parts.slice(0, i + 1).join("/"),
    label: LABELS[p] ?? (/^\d+$/.test(p) ? `#${p}` : p.replace(/-/g, " ")),
  }));

  return (
    <header className="sticky top-0 z-20 flex h-16 shrink-0 items-center gap-3 border-b bg-background/80 px-4 backdrop-blur-xl">
      <SidebarTrigger className="-ml-1" />
      <Separator orientation="vertical" className="h-5" />
      <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-1.5 text-sm">
        {crumbs.map((c, i) => (
          <span key={c.href} className="flex min-w-0 items-center gap-1.5">
            {i > 0 && <span className="text-muted-foreground/50">/</span>}
            {i === crumbs.length - 1 ? (
              <span className="truncate font-semibold capitalize">{c.label}</span>
            ) : (
              <Link href={c.href} className="truncate capitalize text-muted-foreground hover:text-foreground">
                {c.label}
              </Link>
            )}
          </span>
        ))}
      </nav>
      <div className="ml-auto flex items-center gap-2">
        <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
          <Link href="/">
            <ExternalLink className="h-4 w-4" /> View site
          </Link>
        </Button>
        <ModeToggle />
      </div>
    </header>
  );
}
