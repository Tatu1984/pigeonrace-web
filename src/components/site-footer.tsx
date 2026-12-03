"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { brand } from "@/lib/brand";
import { BrandLogo } from "@/components/brand-logo";

// Same exclusions as the header: admin has its own shell, and the overlay /
// scan display are broadcast or kiosk screens where chrome must not appear.
const HIDDEN_PREFIXES = ["/admin", "/overlay", "/scan-display"];

export function SiteFooter() {
  const pathname = usePathname();
  if (HIDDEN_PREFIXES.some((p) => pathname?.startsWith(p))) return null;

  const year = new Date().getFullYear();
  return (
    <footer className="mt-20 border-t bg-card/50">
      <div className="container mx-auto grid gap-10 px-4 py-12 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div className="space-y-3">
          <BrandLogo />
          <p className="max-w-xs text-sm text-muted-foreground">
            Live race tracking, results and loft management for fanciers, clubs and one-loft races.
          </p>
        </div>
        <FooterCol
          title="Racing"
          links={[
            { href: "/races", label: "Live races" },
            { href: "/races/calendar", label: "Race calendar" },
            { href: "/events", label: "Events" },
            { href: "/news", label: "News" },
          ]}
        />
        <FooterCol
          title="Fanciers"
          links={[
            { href: "/signup", label: "Create account" },
            { href: "/login", label: "Sign in" },
            { href: "/birds", label: "My birds" },
            { href: "/payments", label: "Payments" },
          ]}
        />
        <FooterCol
          title="Company"
          links={[
            { href: "/privacy", label: "Privacy policy" },
            { href: "/delete-account", label: "Delete account" },
            ...(brand.supportEmail ? [{ href: `mailto:${brand.supportEmail}`, label: "Contact support" }] : []),
          ]}
        />
      </div>
      <div className="border-t">
        <div className="container mx-auto flex flex-col gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>© {year} {brand.legalEntity}. All rights reserved.</p>
          <p>{brand.domain}</p>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links }: { title: string; links: { href: string; label: string }[] }) {
  return (
    <div>
      <h4 className="mb-3 text-xs font-semibold uppercase tracking-wider text-foreground/80">{title}</h4>
      <ul className="space-y-2">
        {links.map((l) => (
          <li key={l.href}>
            <Link href={l.href} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
              {l.label}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
