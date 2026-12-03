"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { Radio, List, Map as MapIcon, Info } from "lucide-react";
import { useDemoRoutes } from "@/lib/demo-route";
import { PageContainer, PageHeader, EmptyState } from "@/components/page-header";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { RacesMap, type MapRace } from "@/components/map";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useListLiveRaces } from "@/lib/api/breeder";
import {
  LiveRaceCard,
  sortRaces,
  RACE_SORT_OPTIONS,
  type RaceWithEvent,
  type RaceSortKey,
} from "@/components/live-race-card";

export default function RacesPage() {
  const { data, isPending } = useListLiveRaces();
  const [raceSort, setRaceSort] = useState<RaceSortKey>("recentlyCreated");
  const [view, setView] = useState<"list" | "map">("list");

  const liveRaces = ((data?.races || []) as RaceWithEvent[]).filter((r) => r.event);
  const sortedLiveRaces = useMemo(() => sortRaces(liveRaces, raceSort), [liveRaces, raceSort]);

  const { data: mapData, isPending: mapPending } = useQuery<{ races: MapRace[] }>({
    queryKey: ["breeder", "races", "live-map"],
    queryFn: async () => {
      const res = await fetch("/api/breeder/races/live-map");
      if (!res.ok) throw new Error("Failed to load map");
      return res.json();
    },
    enabled: view === "map",
    refetchInterval: view === "map" ? 30000 : false,
  });

  const needDemo = view === "map" && !mapPending && (mapData?.races?.length ?? 0) === 0;
  const { routes: demoRoutes, isPending: demoPending } = useDemoRoutes(
    liveRaces.map((r) => ({
      id: r.id,
      name: r.name,
      distance: r.distance,
      startTime: r.startTime,
      status: "STARTED",
      location: r.location,
      event: { id: r.event.id, name: r.event.name },
    })),
    needDemo
  );

  return (
    <PageContainer>
      <PageHeader
        eyebrow={liveRaces.length > 0 ? <><span className="live-dot" /> Live now</> : "Races"}
        title="Live races"
        description="Every race currently in the air. Open one to watch arrivals land in real time."
        actions={
          <>
            <div className="inline-flex rounded-xl border bg-muted/60 p-1">
              {([
                { key: "list", label: "List", icon: List },
                { key: "map", label: "Map", icon: MapIcon },
              ] as const).map((v) => (
                <button
                  key={v.key}
                  onClick={() => setView(v.key)}
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg px-3 text-sm font-medium transition-colors ${
                    view === v.key ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  <v.icon className="h-4 w-4" />
                  {v.label}
                </button>
              ))}
            </div>
            {view === "list" && (
              <Select value={raceSort} onValueChange={(v) => setRaceSort(v as RaceSortKey)}>
                <SelectTrigger className="w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {RACE_SORT_OPTIONS.map((o) => (
                    <SelectItem key={o.value} value={o.value}>
                      {o.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </>
        }
      />

      {view === "map" ? (
        mapPending ? (
          <Skeleton className="h-130 w-full rounded-2xl" />
        ) : (mapData?.races?.length ?? 0) === 0 ? (
          demoPending ? (
            <Skeleton className="h-130 w-full rounded-2xl" />
          ) : demoRoutes.length === 0 ? (
            <EmptyState icon={<MapIcon />} title="No races to map right now" />
          ) : (
            <div className="space-y-2">
              <div className="flex items-start gap-2 rounded-xl border bg-warning/10 px-4 py-2.5 text-sm">
                <Info className="mt-0.5 h-4 w-4 shrink-0" />
                <span>
                  <span className="font-semibold">Example routes.</span> Release points are the races&apos; real locations; lofts are
                  shown at each race&apos;s distance as an example until station and loft coordinates are set in admin.
                </span>
              </div>
              <div className="overflow-hidden rounded-2xl border shadow-sm">
                <RacesMap races={demoRoutes} />
              </div>
            </div>
          )
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-4 text-xs text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-4 h-0.5 bg-red-600" /> Live route
              </span>
              <span className="flex items-center gap-1.5">
                <span className="inline-block w-4 border-t-2 border-dashed border-slate-400" /> Upcoming
              </span>
            </div>
            <div className="overflow-hidden rounded-2xl border shadow-sm">
              <RacesMap races={mapData?.races ?? []} />
            </div>
          </div>
        )
      ) : isPending ? (
        <div className="grid gap-4 lg:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-40 w-full rounded-2xl" />
          ))}
        </div>
      ) : liveRaces.length === 0 ? (
        <EmptyState
          icon={<Radio />}
          title="No live races right now"
          description="Races appear here the moment they are liberated."
          action={
            <Button asChild variant="outline">
              <Link href="/races/calendar">See the race calendar</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {sortedLiveRaces.map((race) => (
            <LiveRaceCard key={race.id} race={race} />
          ))}
        </div>
      )}
    </PageContainer>
  );
}
