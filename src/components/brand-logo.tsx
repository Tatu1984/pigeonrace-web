import { cn } from "@/lib/utils";
import { brand } from "@/lib/brand";

/** Stylised pigeon-in-flight mark with speed lines. Uses currentColor + brand colour. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative inline-flex size-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-md shadow-primary/30",
        className
      )}
      aria-hidden
    >
      <svg viewBox="0 0 32 32" className="size-[62%]" fill="none">
        <path
          d="M5 19.5c3.2.4 6-.3 8.6-2.4l3.1-2.6c1.6-1.3 3.5-2 5.6-2h3.2c.6 0 .9.7.5 1.1l-2.2 2.1c.9.6 1.4 1.6 1.2 2.7-.3 2-2 3.4-4 3.4h-5.4c-2.3 0-4.6.9-6.3 2.5l-.8.8"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path d="M13.5 16.6 9.8 9.4c2.9.3 5.4 2 6.9 4.5" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="23.2" cy="15" r="1.1" fill="currentColor" />
        <path d="M3 13.5h4.5M2 16.5h3" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" opacity=".6" />
      </svg>
    </span>
  );
}

export function BrandLogo({ className, compact = false }: { className?: string; compact?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <BrandMark />
      {!compact && (
        <span className="font-display text-lg font-bold tracking-tight">{brand.shortName}</span>
      )}
    </span>
  );
}
