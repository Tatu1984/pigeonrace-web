import { Radio, Trophy, CreditCard, Bird } from "lucide-react";
import { BrandLogo } from "@/components/brand-logo";

/** Split-screen layout for sign-in / sign-up: brand story on the left, form on the right. */
export function AuthShell({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <div className="grid min-h-[calc(100svh-4rem)] lg:grid-cols-2">
      <aside className="surface-ink relative hidden overflow-hidden lg:block">
        <div className="bg-grid absolute inset-0 opacity-30 [mask-image:radial-gradient(ellipse_at_center,black,transparent_80%)]" />
        <div className="relative flex h-full flex-col justify-between p-12 xl:p-16">
          <div className="text-white">
            <BrandLogo />
          </div>
          <div>
            <h2 className="font-display text-4xl font-extrabold leading-tight xl:text-5xl">
              Race day,
              <br />
              <span className="text-gradient-brand">in real time.</span>
            </h2>
            <ul className="mt-10 space-y-5">
              {[
                { icon: Radio, text: "Watch every arrival the moment it clocks in" },
                { icon: Trophy, text: "Results, averages and standings, calculated for you" },
                { icon: Bird, text: "Register birds and manage your loft in one place" },
                { icon: CreditCard, text: "Pay entry fees securely online" },
              ].map((f) => (
                <li key={f.text} className="flex items-center gap-4 text-white/80">
                  <span className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
                    <f.icon className="h-5 w-5 text-white" />
                  </span>
                  {f.text}
                </li>
              ))}
            </ul>
          </div>
          <p className="text-sm text-white/40">Trusted by one-loft races, clubs and fanciers.</p>
        </div>
      </aside>
      <div className="flex items-center justify-center px-4 py-12 sm:px-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h1 className="font-display text-3xl font-bold tracking-tight">{title}</h1>
            <p className="mt-2 text-muted-foreground">{description}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
