"use client";

import { useQuery } from "@tanstack/react-query";
import { Map as MapIcon, Info } from "lucide-react";
import { RacesMap, type MapRace } from "@/components/map";
import { Skeleton } from "@/components/ui/skeleton";
import { useDemoRoutes, type DemoRaceInput } from "@/lib/demo-route";

/** Release point → loft route for one race. Falls back to a labelled example route when coordinates are missing. */
export function RaceRouteCard({
  race,
  station,
  loft,
}: {
  race: DemoRaceInput;
  /** Release station and event loft coordinates, when the race has them. */
  station?: { name: string | null; latitude: number | null; longitude: number | null } | null;
  loft?: { latitude: number | null; longitude: number | null } | null;
}) {
  const ownRoute: MapRace | null =
    station?.latitude != null && station.longitude != null && loft?.latitude != null && loft.longitude != null
      ? {
          id: race.id,
          name: race.name,
          description: race.description ?? null,
          distance: race.distance,
          startTime: race.startTime,
          status: race.status ?? null,
          station: { name: station.name, lat: station.latitude, lng: station.longitude },
          loft: { eventId: race.event?.id ?? 0, name: race.event?.name ?? null, lat: loft.latitude, lng: loft.longitude },
        }
      : null;
  const { data, isPending } = useQuery<{ races: MapRace[] }>({
    queryKey: ["breeder", "races", "live-map"],
    queryFn: async () => {
      const res = await fetch("/api/breeder/races/live-map");
      if (!res.ok) throw new Error("Failed to load map");
      return res.json();
    },
  });
  const real = ownRoute ?? data?.races?.find((r) => r.id === race.id);
  const demo = useDemoRoutes([race], !isPending && !real);
  const routes = real ? [real] : demo.routes;
  const loading = isPending || (!real && demo.isPending);

  return (
    <section className="overflow-hidden rounded-2xl border bg-card shadow-sm">
      <div className="flex flex-wrap items-center gap-2 border-b px-4 py-3">
        <MapIcon className="h-4 w-4 text-primary" />
        <h2 className="font-display text-base font-bold">Route map</h2>
        <span className="ml-auto flex items-center gap-3 text-xs text-muted-foreground">
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-blue-600" /> Release point</span>
          <span className="flex items-center gap-1.5"><span className="size-2.5 rounded-full bg-red-600" /> Loft</span>
        </span>
      </div>
      {!real && routes.length > 0 && (
        <div className="flex items-start gap-2 border-b bg-warning/10 px-4 py-2.5 text-xs text-foreground/80">
          <Info className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>
            <span className="font-semibold">Example route.</span> The release point is this race&apos;s real location; the loft is
            shown at the race distance as an example. Set the release station and loft location in admin to show the real route.
          </span>
        </div>
      )}
      {loading ? (
        <Skeleton className="h-[360px] rounded-none" />
      ) : routes.length === 0 ? (
        <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Route not available for this race.</div>
      ) : (
        <RacesMap races={routes} height={360} />
      )}
    </section>
  );
}
