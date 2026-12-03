import Image from "next/image";
import Link from "next/link";
import { CalendarDays, ChevronRight, MapPin } from "lucide-react";
import { cn } from "@/lib/utils";

export interface EventCardData {
  id: number;
  name: string | null;
  shortName?: string | null;
  logoImage?: string | null;
  bannerImage?: string | null;
  eventDate?: string | null;
  isOpen?: number | null;
  locationAddress?: string | null;
  eventType?: { name: string | null } | null;
}

export function EventAvatar({
  event,
  className,
  live,
}: {
  event: Pick<EventCardData, "name" | "shortName" | "logoImage">;
  className?: string;
  live?: boolean;
}) {
  const initials = (event.shortName ?? event.name ?? "?").substring(0, 2).toUpperCase();
  return (
    <div
      className={cn(
        "relative size-12 shrink-0 overflow-hidden rounded-xl border bg-white shadow-sm",
        live && "ring-live ring-offset-2 ring-offset-background",
        className
      )}
    >
      {event.logoImage ? (
        <Image src={event.logoImage} alt={event.name ?? ""} fill sizes="64px" className="object-contain p-1" />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary to-[color-mix(in_oklab,var(--brand-primary)_55%,black)]">
          <span className="font-display text-sm font-bold text-white">{initials}</span>
        </div>
      )}
    </div>
  );
}

function formatDate(d?: string | null) {
  if (!d) return null;
  return new Date(d).toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}

/** Rich card for an event: banner (or brand gradient), logo, status, date and race count. */
export function EventCard({
  event,
  liveCount = 0,
  raceCount,
  className,
}: {
  event: EventCardData;
  liveCount?: number;
  raceCount?: number;
  className?: string;
}) {
  const date = formatDate(event.eventDate);
  return (
    <Link
      href={`/events/${event.id}`}
      className={cn(
        "group flex flex-col overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg",
        className
      )}
    >
      <div className="relative h-28 overflow-hidden">
        {event.bannerImage ? (
          <Image
            src={event.bannerImage}
            alt=""
            fill
            sizes="(max-width: 768px) 100vw, 400px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <div className="surface-ink absolute inset-0">
            <div className="bg-grid absolute inset-0 opacity-40" />
          </div>
        )}
        <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent" />
        <div className="absolute right-3 top-3 flex gap-1.5">
          {liveCount > 0 ? (
            <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white shadow">
              <span className="size-1.5 animate-pulse rounded-full bg-white" />
              {liveCount} live
            </span>
          ) : (
            <span
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] font-semibold backdrop-blur",
                event.isOpen === 1 ? "bg-white/90 text-emerald-700" : "bg-black/40 text-white"
              )}
            >
              {event.isOpen === 1 ? "Open" : "Closed"}
            </span>
          )}
        </div>
      </div>
      <div className="relative flex flex-1 flex-col px-4 pb-4">
        <EventAvatar event={event} className="-mt-7 size-14 border-2 border-card" />
        <h3 className="mt-3 line-clamp-1 font-display text-base font-bold leading-snug">{event.name}</h3>
        {event.shortName && event.shortName !== event.name && (
          <p className="line-clamp-1 text-sm text-muted-foreground">{event.shortName}</p>
        )}
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {date && (
            <span className="inline-flex items-center gap-1">
              <CalendarDays className="h-3.5 w-3.5" />
              {date}
            </span>
          )}
          {event.locationAddress && (
            <span className="inline-flex min-w-0 items-center gap-1">
              <MapPin className="h-3.5 w-3.5 shrink-0" />
              <span className="truncate">{event.locationAddress}</span>
            </span>
          )}
        </div>
        <div className="mt-auto flex items-center justify-between pt-4 text-sm">
          <span className="text-muted-foreground">
            {typeof raceCount === "number" ? (
              <>
                <span className="font-semibold text-foreground tabular">{raceCount}</span> race{raceCount === 1 ? "" : "s"}
              </>
            ) : (
              event.eventType?.name ?? "Event"
            )}
          </span>
          <span className="inline-flex items-center gap-0.5 font-semibold text-primary">
            View <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
