"use client";

import { useSettings } from "@/lib/settings-context";
import { useEffect, useState } from "react";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import { MapPin, Clock, ChevronRight } from "lucide-react";
import { EventAvatar } from "@/components/event-card";
import { cn } from "@/lib/utils";

export interface RaceWithEvent {
  id: number;
  name: string;
  location: string | null;
  startTime: string;
  distance: number | null;
  isClosed: number;
  arrivedCount: number;
  event: {
    id: number;
    name: string;
    shortName: string | null;
    logoImage: string | null;
    isOpen: number;
  };
  raceType: {
    id: number;
    name: string;
  } | null;
  _count: {
    raceItems: number;
  };
}

export type RaceSortKey = "recentlyCreated" | "longestRunning" | "mostBirds" | "longestDistance";

export const RACE_SORT_OPTIONS: { value: RaceSortKey; label: string }[] = [
  { value: "recentlyCreated", label: "Recently Created" },
  { value: "longestRunning", label: "Longest Running" },
  { value: "mostBirds", label: "Most Birds" },
  { value: "longestDistance", label: "Longest Distance" },
];

export function sortRaces(races: RaceWithEvent[], key: RaceSortKey): RaceWithEvent[] {
  const arr = [...races];
  const ts = (d: string) => new Date(d).getTime();
  switch (key) {
    case "recentlyCreated":
      arr.sort((a, b) => b.id - a.id); // id autoincrement → newest first
      break;
    case "mostBirds":
      arr.sort((a, b) => (b._count.raceItems ?? 0) - (a._count.raceItems ?? 0));
      break;
    case "longestDistance":
      arr.sort((a, b) => (b.distance ?? 0) - (a.distance ?? 0));
      break;
    case "longestRunning":
    default:
      // oldest-started first = running longest = closing soonest
      arr.sort((a, b) => ts(a.startTime) - ts(b.startTime));
      break;
  }
  return arr;
}

function formatElapsed(startTime: string): string {
  const elapsed = Date.now() - new Date(startTime).getTime();
  if (elapsed < 0) return "+00:00:00";
  const h = Math.floor(elapsed / 3600000);
  const m = Math.floor((elapsed % 3600000) / 60000);
  const s = Math.floor((elapsed % 60000) / 1000);
  return `+${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

// Race distance is stored in miles (the race page shows the same value as "MI").
export function formatDistance(dist: number | null): string {
  if (!dist) return "—";
  return `${dist.toLocaleString(undefined, { maximumFractionDigits: 2 })} MI`;
}

export function calcVelocity(dist: number | null, startTime: string, unit: "YPM" | "MPM"): string {
  if (!dist) return "—";
  const elapsedMin = (Date.now() - new Date(startTime).getTime()) / 60000;
  if (elapsedMin <= 0) return "—";
  const ypm = (dist * 1760) / elapsedMin; // miles → yards
  return unit === "MPM" ? `${(ypm * 0.9144).toFixed(2)} MPM` : `${ypm.toFixed(2)} YPM`;
}

function useTick(ms: number) {
  const [, setT] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setT((t) => t + 1), ms);
    return () => clearInterval(id);
  }, [ms]);
}

/** Ticking race clock (own component so only this re-renders every second). */
export function RaceClock({ startTime, className }: { startTime: string; className?: string }) {
  useTick(1000);
  return <span className={cn("font-mono tabular", className)}>{formatElapsed(startTime)}</span>;
}

function Stat({ label, value, className }: { label: string; value: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">{label}</p>
      <p className="mt-0.5 truncate font-mono text-sm font-semibold tabular">{value}</p>
    </div>
  );
}

export function LiveRaceCard({ race }: { race: RaceWithEvent }) {
  const { velocityUnit } = useSettings();
  useTick(30000); // refresh derived velocity
  const total = race._count.raceItems ?? 0;
  const arrived = race.arrivedCount ?? 0;
  const progress = total > 0 ? (arrived / total) * 100 : 0;

  return (
    <Link
      href={`/races/${race.id}`}
      className="group block overflow-hidden rounded-2xl border bg-card shadow-sm transition-all hover:-translate-y-0.5 hover:border-live/40 hover:shadow-lg"
    >
      <div className="flex items-start gap-4 p-4 sm:p-5">
        <EventAvatar event={race.event} live className="size-12 sm:size-14" />
        <div className="min-w-0 flex-1">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-muted-foreground">{race.event.name}</p>
              <div className="mt-0.5 flex items-center gap-2">
                <h3 className="truncate font-display text-base font-bold sm:text-lg">{race.name}</h3>
                {race.raceType && (
                  <Badge variant="outline" className="shrink-0 px-1.5 py-0 text-[10px]">
                    {race.raceType.name}
                  </Badge>
                )}
              </div>
              {race.location && (
                <p className="mt-1 flex items-center gap-1 truncate text-xs text-muted-foreground">
                  <MapPin className="h-3 w-3 shrink-0" />
                  {race.location}
                </p>
              )}
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-live/10 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-live">
                <span className="live-dot" /> Live
              </span>
              <span className="flex items-center gap-1 text-xs font-semibold text-live">
                <Clock className="h-3 w-3" />
                <RaceClock startTime={race.startTime} />
              </span>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-3 gap-3 rounded-xl bg-muted/60 px-3 py-2.5">
            <Stat label="Distance" value={formatDistance(race.distance)} />
            <Stat label="Velocity" value={calcVelocity(race.distance, race.startTime, velocityUnit)} />
            <Stat label="Returned" value={`${arrived}/${total}`} />
          </div>

          <div className="mt-3 flex items-center gap-3">
            <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-muted">
              <div
                className="h-full rounded-full bg-linear-to-r from-live to-[color-mix(in_oklab,var(--live)_60%,var(--warning))] transition-all duration-700"
                style={{ width: `${Math.max(progress, arrived > 0 ? 3 : 0)}%` }}
              />
            </div>
            <span className="text-xs font-semibold text-muted-foreground tabular">{Math.round(progress)}% home</span>
            <ChevronRight className="h-4 w-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-foreground" />
          </div>
        </div>
      </div>
    </Link>
  );
}
