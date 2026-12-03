"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Flag } from "lucide-react";
import { EventAvatar } from "@/components/event-card";
import { Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/page-header";
import { cn } from "@/lib/utils";

interface ListRace {
  id: number;
  name: string | null;
  description: string | null;
  startTime: string | null;
  distance: number | null;
  status: "REGISTERING" | "STARTED" | "ENDED";
  isClosed: number | null;
  raceType: { name: string | null } | null;
  seasonRel: { event: { id: number; name: string | null; shortName: string | null } | null } | null;
}

export interface LogoLookup {
  [eventId: number]: string | null | undefined;
}

function formatLiberation(d: string | null) {
  if (!d) return { date: "—", time: "" };
  const dt = new Date(d);
  return {
    date: dt.toLocaleDateString(undefined, { day: "2-digit", month: "short", year: "numeric" }),
    time: dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", hour12: false }),
  };
}

function StatusPill({ race }: { race: ListRace }) {
  if (race.status === "STARTED" && race.isClosed !== 1)
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-live/10 px-2 py-0.5 text-[11px] font-bold uppercase tracking-wide text-live">
        <span className="live-dot" /> Live
      </span>
    );
  if (race.status === "REGISTERING")
    return <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[11px] font-semibold text-primary">Basketing</span>;
  return <span className="rounded-full bg-muted px-2 py-0.5 text-[11px] font-semibold text-muted-foreground">Finished</span>;
}

/** "Recent training & races": the most recent liberations across all public events. */
export function CurrentRacesTable({ logos, limit = 12 }: { logos: LogoLookup; limit?: number }) {
  const { data, isPending, isError } = useQuery<{ races: ListRace[] }>({
    queryKey: ["breeder", "races", "recent", limit],
    queryFn: async () => {
      const res = await fetch(`/api/breeder/races?limit=${limit}`);
      if (!res.ok) throw new Error("Failed to load races");
      return res.json();
    },
    refetchInterval: 60000,
  });
  const races = (data?.races ?? []).filter((r) => r.startTime).slice(0, limit);

  if (isPending)
    return (
      <div className="space-y-2">
        {[0, 1, 2, 3, 4].map((i) => (
          <Skeleton key={i} className="h-16 rounded-xl" />
        ))}
      </div>
    );
  if (isError || races.length === 0)
    return <EmptyState icon={<Flag />} title="No races yet" description="Training tosses and races appear here once they are liberated." />;

  return (
    <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      {/* Desktop / tablet table */}
      <table className="hidden w-full text-sm md:table">
        <thead>
          <tr className="border-b bg-muted/60 text-left text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <th className="px-4 py-3">Event</th>
            <th className="px-3 py-3">Race</th>
            <th className="px-3 py-3 text-center">Type</th>
            <th className="px-3 py-3">Liberation</th>
            <th className="px-3 py-3">Status</th>
            <th className="px-4 py-3 text-right">Station</th>
          </tr>
        </thead>
        <tbody>
          {races.map((r, i) => {
            const ev = r.seasonRel?.event;
            const lib = formatLiberation(r.startTime);
            const live = r.status === "STARTED" && r.isClosed !== 1;
            return (
              <tr
                key={r.id}
                className={cn(
                  "group border-b border-border/60 transition-colors last:border-0 hover:bg-primary/[0.04]",
                  i % 2 === 1 && "bg-muted/25",
                  live && "bg-cyan-500/[0.07] hover:bg-cyan-500/[0.1] dark:bg-cyan-400/[0.08]"
                )}
              >
                <td className="px-4 py-2.5">
                  {ev ? (
                    <Link href={`/events/${ev.id}`} className="flex items-center gap-3">
                      <EventAvatar
                        event={{ name: ev.name, shortName: ev.shortName, logoImage: logos[ev.id] }}
                        className="size-11 rounded-xl"
                      />
                      <span className="line-clamp-2 font-semibold text-foreground group-hover:text-primary">{ev.name}</span>
                    </Link>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5">
                  <Link href={`/races/${r.id}`} className="font-medium hover:text-primary hover:underline">
                    {r.name || r.description || `Race ${r.id}`}
                  </Link>
                </td>
                <td className="px-3 py-2.5 text-center">
                  {r.raceType?.name ? (
                    <span className="inline-flex size-7 items-center justify-center rounded-lg bg-muted font-mono text-xs font-bold">
                      {r.raceType.name}
                    </span>
                  ) : (
                    "—"
                  )}
                </td>
                <td className="px-3 py-2.5 tabular">
                  <div className="font-medium">{lib.date}</div>
                  <div className="font-mono text-xs text-muted-foreground">{lib.time}</div>
                </td>
                <td className="px-3 py-2.5">
                  <Link href={`/races/${r.id}`}>
                    <StatusPill race={r} />
                  </Link>
                </td>
                <td className="px-4 py-2.5 text-right font-mono font-semibold tabular">
                  {r.distance != null ? r.distance.toLocaleString(undefined, { maximumFractionDigits: 3 }) : "—"}
                  <span className="ml-1 text-[10px] font-medium text-muted-foreground">MI</span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>

      {/* Phone: stacked rows */}
      <ul className="divide-y md:hidden">
        {races.map((r) => {
          const ev = r.seasonRel?.event;
          const lib = formatLiberation(r.startTime);
          return (
            <li key={r.id}>
              <Link href={`/races/${r.id}`} className="flex items-center gap-3 p-3.5 active:bg-muted/50">
                <EventAvatar
                  event={{ name: ev?.name ?? null, shortName: ev?.shortName, logoImage: ev ? logos[ev.id] : null }}
                  className="size-12 rounded-xl"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold">{ev?.name}</p>
                  <p className="truncate text-sm text-muted-foreground">
                    {r.name || r.description}
                    {r.raceType?.name && <span className="ml-1.5 font-mono text-xs font-bold text-foreground">· {r.raceType.name}</span>}
                  </p>
                  <p className="mt-0.5 font-mono text-xs text-muted-foreground tabular">
                    {lib.date} {lib.time}
                    {r.distance != null && <> · {r.distance.toLocaleString(undefined, { maximumFractionDigits: 2 })} mi</>}
                  </p>
                </div>
                <StatusPill race={r} />
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
