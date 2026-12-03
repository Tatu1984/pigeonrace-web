"use client";

import Link from "next/link";
import { EventAvatar } from "@/components/event-card";
import { cn } from "@/lib/utils";

export interface MarqueeEvent {
  id: number;
  name: string | null;
  shortName?: string | null;
  logoImage?: string | null;
}

/**
 * Endlessly scrolling strip of event logos (like the race-club strip on other OLR sites).
 * Pauses on hover; live events get a red ring and a "LIVE" tag. Respects reduced motion.
 */
export function EventLogoMarquee({
  events,
  liveEventIds,
  className,
}: {
  events: MarqueeEvent[];
  liveEventIds: Set<number>;
  className?: string;
}) {
  if (events.length === 0) return null;
  // Repeat the list so a short list still fills a wide screen, then double it for a seamless loop.
  const minItems = 14;
  const base: MarqueeEvent[] = [];
  while (base.length < Math.max(minItems, events.length)) base.push(...events);
  const loop = [...base, ...base];
  const duration = Math.max(30, base.length * 3.5);

  return (
    <div
      className={cn(
        "group/marquee relative overflow-hidden py-3 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]",
        className
      )}
    >
      <style>{`
        @keyframes pr-marquee { from { transform: translateX(0) } to { transform: translateX(-50%) } }
        .pr-marquee-track { animation: pr-marquee ${duration}s linear infinite; }
        .group\\/marquee:hover .pr-marquee-track { animation-play-state: paused; }
        @media (prefers-reduced-motion: reduce) { .pr-marquee-track { animation: none; } }
      `}</style>
      <div className="pr-marquee-track flex w-max items-start gap-6 sm:gap-8">
        {loop.map((event, i) => {
          const live = liveEventIds.has(event.id);
          return (
            <Link
              key={`${event.id}-${i}`}
              href={`/events/${event.id}`}
              className="group/logo flex w-24 shrink-0 flex-col items-center gap-2 sm:w-28"
              aria-hidden={i >= base.length || undefined}
              tabIndex={i >= base.length ? -1 : undefined}
              title={event.name ?? undefined}
            >
              <div className="relative">
                <EventAvatar
                  event={event}
                  live={live}
                  className="size-20 rounded-2xl shadow-md transition-transform duration-300 group-hover/logo:-translate-y-1 group-hover/logo:scale-105 group-hover/logo:shadow-xl sm:size-24"
                />
                {live && (
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 rounded-full bg-live px-1.5 py-px text-[9px] font-bold uppercase tracking-wide text-white shadow">
                    Live
                  </span>
                )}
              </div>
              <span className="line-clamp-2 text-center text-xs font-medium text-muted-foreground transition-colors group-hover/logo:text-foreground">
                {event.shortName || event.name}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}
