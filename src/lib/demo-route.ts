"use client";

import { useQueries } from "@tanstack/react-query";
import type { MapRace } from "@/components/map";

/**
 * Example routes for races that have no release-station / loft coordinates yet.
 * The release point is the race's real location (geocoded by name); the loft is
 * placed the race's real distance away. Callers must label these as examples.
 */

const EARTH_RADIUS_MI = 3958.8;
// Fixed bearing so the example looks the same on every load (east-south-east).
const DEMO_BEARING_DEG = 110;

export function destinationPoint(lat: number, lng: number, miles: number, bearingDeg: number) {
  const d = miles / EARTH_RADIUS_MI;
  const b = (bearingDeg * Math.PI) / 180;
  const φ1 = (lat * Math.PI) / 180;
  const λ1 = (lng * Math.PI) / 180;
  const φ2 = Math.asin(Math.sin(φ1) * Math.cos(d) + Math.cos(φ1) * Math.sin(d) * Math.cos(b));
  const λ2 = λ1 + Math.atan2(Math.sin(b) * Math.sin(d) * Math.cos(φ1), Math.cos(d) - Math.sin(φ1) * Math.sin(φ2));
  return { lat: (φ2 * 180) / Math.PI, lng: (((λ2 * 180) / Math.PI + 540) % 360) - 180 };
}

export interface DemoRaceInput {
  id: number;
  name: string | null;
  description?: string | null;
  distance: number | null;
  startTime: string | null;
  status?: string | null;
  location: string | null;
  event: { id: number; name: string | null } | null;
}

async function geocode(q: string): Promise<{ lat: number; lng: number } | null> {
  const res = await fetch(`/api/geocode?q=${encodeURIComponent(q)}`);
  if (!res.ok) return null;
  const hits = (await res.json()) as { lat: string; lon: string }[];
  return hits[0] ? { lat: parseFloat(hits[0].lat), lng: parseFloat(hits[0].lon) } : null;
}

/** Builds example MapRace routes for the given races (skips races whose location can't be found). */
export function useDemoRoutes(races: DemoRaceInput[], enabled = true): { routes: MapRace[]; isPending: boolean } {
  const locations = Array.from(new Set(races.map((r) => r.location?.trim()).filter(Boolean))) as string[];
  const results = useQueries({
    queries: locations.map((loc) => ({
      queryKey: ["geocode", loc],
      queryFn: () => geocode(loc),
      enabled,
      staleTime: Infinity,
      gcTime: Infinity,
    })),
  });
  const coords = new Map(locations.map((loc, i) => [loc, results[i]?.data ?? null]));
  const routes: MapRace[] = [];
  for (const r of races) {
    const at = r.location ? coords.get(r.location.trim()) : null;
    if (!at) continue;
    const loft = destinationPoint(at.lat, at.lng, r.distance && r.distance > 0 ? r.distance : 100, DEMO_BEARING_DEG);
    routes.push({
      id: r.id,
      name: r.name,
      description: r.description ?? null,
      distance: r.distance,
      startTime: r.startTime,
      status: r.status ?? "STARTED",
      station: { name: `${r.location} (release)`, ...at },
      loft: { eventId: r.event?.id ?? 0, name: `${r.event?.name ?? "Event"} loft (example position)`, ...loft },
    });
  }
  return { routes, isPending: enabled && results.some((q) => q.isPending) };
}
