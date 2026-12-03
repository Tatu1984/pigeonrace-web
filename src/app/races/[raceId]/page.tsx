"use client";

import { useParams, useRouter } from "next/navigation";
import { useBirdPopup } from "@/components/bird-popup";
import { useState, useMemo, useEffect, useRef } from "react";
import { useApiQuery } from "@/hooks/useApi";
import { apiEndpoints } from "@/lib/endpoints";
import { authClient } from "@/lib/auth-client";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { DataTable } from "@/components/ui/data-table";
import { Cloud, Thermometer, Wind, TrendingUp, Gauge, Building, Home as HomeIcon, Users, Calendar, DollarSign, MapPin as MapPinIcon, Volume2, VolumeX, MapPin, Check, Share2, ArrowLeft } from "lucide-react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { makeRaceResultsColumns, type EnrichedRaceItem } from "./race-results-columns";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { RaceBettingTab } from "./race-betting-tab";
import { GoLiveTab } from "./go-live-tab";
// GPS disabled for now: import { LiveTransit } from "./live-transit";
import { useSettings } from "@/lib/settings-context";
import type { Race, RaceItem } from "@/lib/types";
import { RaceWindButton } from "@/components/map/race-wind-dialog";
import Image from "next/image";
import { cToF } from "@/lib/temperature";
import { AverageSection } from "@/components/average-section";
import { RaceRouteCard } from "@/components/race-route-card";

// Own component so the 1s tick re-renders only this span, not the whole results page.
function ElapsedTimer({ startTime }: { startTime: string | null | undefined }) {
  const [, setTick] = useState(0);
  useEffect(() => {
    if (!startTime) return;
    const id = setInterval(() => setTick((t) => t + 1), 1000);
    return () => clearInterval(id);
  }, [startTime]);
  if (!startTime) return <>+00:00:00</>;
  const elapsed = Math.max(0, Date.now() - new Date(startTime).getTime());
  const h = Math.floor(elapsed / 3600000);
  const m = Math.floor((elapsed % 3600000) / 60000);
  const s = Math.floor((elapsed % 60000) / 1000);
  return <>{`+${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`}</>;
}

// "View All" sub-views (mirrors the reference results board).
type AllView = "all" | "latest" | "out" | "waiting" | "other";
const OTHER_STATUSES = new Set(["FOREIGN_BIRD", "STRAY", "LOST", "IGNORED"]);
const RELEASED_OR_OTHER = new Set(["RELEASED", "ARRIVED", ...OTHER_STATUSES]);

function raceTypeLabel(code?: string | null): string {
  if (!code) return "";
  const c = code.toUpperCase();
  if (["A", "B", "C"].includes(c)) return "Average Speed";
  if (c === "T") return "Trainer";
  if (c === "D") return "Not Average Speed";
  if (c === "Z") return "Private";
  return code;
}

function formatTime(d: string | null | undefined): string {
  if (!d) return "-";
  const dt = new Date(d);
  return dt.toLocaleTimeString([], { hour12: false });
}

function formatDateTime(d: string | null | undefined): string {
  if (!d) return "-";
  const dt = new Date(d);
  const date = `${String(dt.getMonth() + 1).padStart(2, "0")}/${String(dt.getDate()).padStart(2, "0")}/${String(dt.getFullYear()).slice(2)}`;
  const time = dt.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  return `${date} ${time}`;
}

export default function PublicRacePage() {
  const params = useParams();
  const router = useRouter();
  const raceId = params?.raceId as string;
  const { data: sessionData } = authClient.useSession();
  const currentUserId = sessionData?.user?.id ?? null;
  // null = not picked yet → default depends on live state (see below)
  const [pickedTab, setActiveTab] = useState<string | null>(null);
  const [myTeamOnly, setMyTeamOnly] = useState(false);
  const [pickedView, setAllView] = useState<AllView | null>(null);
  const [raceStatus, setRaceStatus] = useState<string | null>(null);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const prevArrivedCountRef = useRef<number>(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useEffect(() => {
    audioRef.current = new Audio("/audio/freesound_community-bird-3-f-89236.mp3");
  }, []);
  const [shared, setShared] = useState(false);
  // Breeders share the race page itself; OBS/stream links live on the admin page.
  const shareRace = async () => {
    const url = window.location.href.split("?")[0];
    if (navigator.share) {
      await navigator.share({ title: document.title, url }).catch(() => undefined);
      return;
    }
    await navigator.clipboard.writeText(url).catch(() => undefined);
    setShared(true);
    setTimeout(() => setShared(false), 2000);
  };
  const [breederPopup, setBreederPopup] = useState<{ id: number; name: string } | null>(null);
  const { openBird } = useBirdPopup();
  const { velocityUnit, sexTerminology } = useSettings();

  const { data: raceData, isPending: raceLoading } = useApiQuery({
    endpoint: apiEndpoints.breeder.races,
    queryKey: ["breeder", "races", "detail", raceId],
    params: { raceId },
    // Poll until ENDED so start/release/end flips show without reload.
    refetchInterval: raceStatus === "ENDED" ? false : 15000,
  });

  const race = raceData?.race as Race;
  const releaseTime = race?.startTime ?? null;
  const columns = useMemo(() => makeRaceResultsColumns({
    velocityUnit,
    sexTerminology,
    releaseTime,
    onBreederClick: (id, name) => setBreederPopup({ id, name }),
    onBirdClick: (id) => openBird(id),
  }), [velocityUnit, sexTerminology, releaseTime, openBird]);
  const isLive = race?.status === "STARTED";
  if (race?.status && race.status !== raceStatus) setRaceStatus(race.status); // derived state, React "adjust during render" pattern
  // While live, open on View All → Just landed (newest arrivals first).
  const activeTab = pickedTab ?? (isLive ? "all" : "arrivals");
  const allView: AllView = pickedView ?? (isLive ? "latest" : "all");

  const { data: raceItemsData, isPending: raceItemsLoading } = useApiQuery({
    endpoint: apiEndpoints.breeder.raceItems(raceId),
    queryKey: ["breeder", "raceItems", raceId],
    refetchInterval: isLive ? (activeTab === "golive" ? 5000 : 15000) : false,
  });

  const arrivedCount = ((raceItemsData?.raceItems ?? []) as RaceItem[]).filter(
    (it) => it.birdPosition != null
  ).length;

  // Play a sound when a new bird lands, while the race is live.
  useEffect(() => {
    if (!isLive || !soundEnabled) {
      prevArrivedCountRef.current = arrivedCount;
      return;
    }
    if (arrivedCount > prevArrivedCountRef.current) {
      audioRef.current?.play().catch(() => {});
    }
    prevArrivedCountRef.current = arrivedCount;
  }, [arrivedCount, isLive, soundEnabled]);

  if (raceLoading || raceItemsLoading) {
    return (
      <div className="container mx-auto p-6 space-y-6">
        <Skeleton className="h-10 w-64" />
        <Skeleton className="h-48 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const raceItems = (raceItemsData?.raceItems || []) as RaceItem[];

  if (!race) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12 text-red-500">
          <p>Race not found</p>
        </div>
      </div>
    );
  }

  // --- Enrich items: rank, gap, ypm ---
  // Use birdPosition from DB — computed by scan endpoint, excludes foreign birds
  const arrived = raceItems
    .filter((it) => it.birdPosition != null)
    .sort((a, b) => (a.birdPosition as number) - (b.birdPosition as number));

  const leaderTimeMs = arrived[0]?.arrivalTime ? new Date(arrived[0].arrivalTime).getTime() : null;
  const startMs = race.startTime ? new Date(race.startTime).getTime() : null;
  const distanceMi = race.distance ?? 0;
  const distanceYards = distanceMi * 1760;

  const rankMap = new Map<number, number>();
  arrived.forEach((it) => rankMap.set(it.id, it.birdPosition as number));

  const enriched: EnrichedRaceItem[] = raceItems.map((it) => {
    const arrivalMs = it.arrivalTime ? new Date(it.arrivalTime).getTime() : null;
    let ypm: number | null = null;
    let flightTimeMs: number | null = null;
    if (arrivalMs && startMs && distanceYards > 0) {
      const minutes = (arrivalMs - startMs) / 60000;
      if (minutes > 0) ypm = distanceYards / minutes;
      flightTimeMs = arrivalMs - startMs;
    }
    const breeder = it.bird?.breeder;
    const loftName = breeder?.user?.loftName || (breeder ? `${breeder.firstName ?? ""} ${breeder.lastName ?? ""}`.trim() : "");
    return {
      ...it,
      rank: rankMap.get(it.id) ?? null,
      leaderTimeMs,
      ypm,
      flightTimeMs,
      loftName: loftName || "-",
      countryCode: breeder?.country ?? null,
      loftImage: breeder?.user?.image ?? breeder?.image ?? null,
      band: it.bird?.band ?? "",
      bandSex: it.bird?.sex ?? null,
      color: it.bird?.color ?? null,
      previousPosition: it.previousPosition ?? null,
      breederId: it.bird?.breeder?.id ?? null,
      birdId: it.bird?.id ?? null,
    };
  });

  // --- Stats ---
  const releasedStatuses = new Set(["RELEASED", "ARRIVED", "FOREIGN_BIRD"]);
  const released = raceItems.filter((it) => releasedStatuses.has((it.status as string) || "")).length;
  const returned = arrived.length;
  const awaiting = Math.max(0, released - returned);
  const returnedPct = released > 0 ? Math.round((returned / released) * 100) : 0;
  const awaitingPct = released > 0 ? 100 - returnedPct : 0;
  const activeLofts = new Set(
    arrived.map((it) => it.bird?.breeder?.id).filter(Boolean)
  ).size;

  const raceVelocity = enriched.find((e) => e.rank === 1)?.ypm ?? null;

  const completedTime = race.status === "ENDED" && race.endTime ? formatTime(race.endTime) : null;
  const firstBirdTime = arrived[0]?.arrivalTime ? formatTime(arrived[0].arrivalTime) : null;

  // View All sub-views
  const isMine = (e: EnrichedRaceItem) => !!currentUserId && e.bird?.breeder?.user?.id === currentUserId;
  const mineRowClass = (e: EnrichedRaceItem) => (isMine(e) ? "bg-purple-50 dark:bg-purple-950/30" : undefined);
  const teamItems = myTeamOnly && currentUserId ? enriched.filter(isMine) : enriched;
  const arrivalRows = teamItems.filter((e) => e.rank != null);
  const allViews: { id: AllView; label: string; n?: number; rows: EnrichedRaceItem[] }[] = [
    { id: "all", label: "All", n: teamItems.length, rows: teamItems },
    {
      id: "latest",
      label: "Just landed",
      rows: teamItems
        .filter((e) => e.rank != null && e.arrivalTime)
        .sort((a, b) => b.arrivalTime!.localeCompare(a.arrivalTime!))
        .slice(0, 15),
    },
    { id: "out", label: "Still out", rows: teamItems.filter((e) => e.status === "RELEASED" && e.rank == null) },
    // Entered but never released (not basketed, or left out of a partial release) — so the tabs add up to All.
    { id: "waiting", label: "Not released", rows: teamItems.filter((e) => !RELEASED_OR_OTHER.has(e.status ?? "") && e.rank == null) },
    { id: "other", label: "Strays & others", rows: teamItems.filter((e) => OTHER_STATUSES.has(e.status ?? "")) },
  ];
  for (const v of allViews) if (v.id !== "all" && v.id !== "latest") v.n = v.rows.length;
  const allRows = allViews.find((v) => v.id === allView)!.rows;
  const viewTabs = (
    <div role="tablist" aria-label="Results view" className="flex w-fit max-w-full gap-1 overflow-x-auto rounded-lg bg-muted p-1">
      {allViews.map((v) => (
        <button
          key={v.id}
          role="tab"
          aria-selected={allView === v.id}
          onClick={() => setAllView(v.id)}
          className={`whitespace-nowrap rounded-md px-3 py-1.5 text-sm font-medium ${allView === v.id ? "bg-background shadow-sm" : "text-muted-foreground hover:text-foreground"}`}
        >
          {v.label}
          {v.n != null && <span className="ml-1.5 tabular-nums text-muted-foreground">{v.n}</span>}
        </button>
      ))}
    </div>
  );

  // Partial release: transport not yet fully arrived at loft
  const isPartialRelease = race.transportStatus != null && race.transportStatus !== "ARRIVED" && isLive;

  const homePct = released > 0 ? (returned / released) * 100 : 0;
  const velocityText =
    raceVelocity != null ? (velocityUnit === "MPM" ? (raceVelocity * 0.9144).toFixed(2) : raceVelocity.toFixed(2)) : "–";

  return (
    <div className="container mx-auto space-y-6 px-4 py-6 sm:px-6 md:py-8">
      {/* Back: history if came from in-app (races list, calendar, bird...), else event page / races list */}
      <button
        className="inline-flex items-center gap-1 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        onClick={() =>
          window.history.length > 1
            ? router.back()
            : router.push(race.eventId ? `/events/${race.eventId}` : "/races")
        }
      >
        <ArrowLeft className="h-4 w-4" /> Back
      </button>

      {/* Race scoreboard */}
      <section className="surface-ink relative overflow-hidden rounded-3xl shadow-xl">
        <div className="bg-grid absolute inset-0 opacity-25" />
        <div className="relative p-5 sm:p-7">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
            <div className="flex items-start gap-4 sm:gap-5">
              <div className="relative size-16 shrink-0 overflow-hidden rounded-2xl border-2 border-white/15 bg-white shadow-lg sm:size-20">
                {race.event?.logoImage ? (
                  <Image src={race.event.logoImage} alt={race.event.name ?? "Event"} fill sizes="80px" className="object-contain p-1" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-linear-to-br from-primary to-[color-mix(in_oklab,var(--brand-primary)_55%,black)]">
                    <span className="font-display text-xl font-bold text-white">
                      {(race.event?.shortName || race.event?.name || race.description || "").substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  {isLive && (
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">
                      <span className="size-1.5 animate-pulse rounded-full bg-white" /> Live
                    </span>
                  )}
                  {race.status === "REGISTERING" && (
                    <span className="rounded-full bg-primary px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-white">Registering</span>
                  )}
                  {race.status === "ENDED" && (
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">
                      Completed {completedTime ?? ""}
                    </span>
                  )}
                  {race.raceType?.name && (
                    <span className="rounded-full bg-white/10 px-2.5 py-1 text-[11px] font-semibold text-white/80">
                      {raceTypeLabel(race.raceType.name)}
                    </span>
                  )}
                  {isPartialRelease && (
                    <span className="rounded-full bg-violet-400/20 px-2.5 py-1 text-[11px] font-semibold text-violet-200">Partial release</span>
                  )}
                </div>
                <h1 className="mt-2 font-display text-2xl font-extrabold leading-tight tracking-tight sm:text-4xl">
                  {race.event?.name || race.description}
                </h1>
                {race.description && <p className="mt-1 text-white/70">{race.description}</p>}
                <button
                  className="mt-2 inline-flex items-center gap-1.5 text-sm text-white/70 hover:text-white"
                  onClick={() => race.location && window.open(`https://maps.google.com/?q=${encodeURIComponent(race.location)}`, "_blank")}
                >
                  <MapPin className="h-4 w-4" />
                  Release station: <span className="font-semibold text-white underline-offset-4 hover:underline">{race.location || "–"}</span>
                </button>
              </div>
            </div>

            {/* Clock */}
            <div className="shrink-0 rounded-2xl border border-white/10 bg-white/[0.06] px-5 py-4 text-left backdrop-blur lg:text-right">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">
                {isLive ? "Race clock" : "Released"}
              </p>
              <p className="mt-1 font-mono text-3xl font-bold tabular sm:text-4xl">
                {isLive ? <ElapsedTimer startTime={race.startTime} /> : formatDateTime(race.startTime)}
              </p>
            </div>
          </div>

          {/* Key numbers */}
          <div className="mt-7 grid grid-cols-2 gap-3 md:grid-cols-4">
            <div className="rounded-2xl bg-white/[0.06] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Birds home</p>
              <p className="mt-1 font-display text-3xl font-bold tabular">
                {returned}
                <span className="text-base font-medium text-white/50"> / {released > 0 ? released : raceItems.length}</span>
              </p>
              <p className="mt-0.5 text-xs text-white/50">{released > 0 ? "released" : "entered · none released yet"}</p>
            </div>
            <div className="rounded-2xl bg-white/[0.06] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Race velocity</p>
              <p className="mt-1 font-mono text-xl font-bold tabular sm:text-2xl">
                {velocityText} <span className="text-sm text-white/50">{velocityUnit}</span>
              </p>
              <p className="mt-0.5 text-xs text-white/50">{firstBirdTime ? <>First bird {firstBirdTime}</> : "No arrivals yet"}</p>
            </div>
            <div className="rounded-2xl bg-white/[0.06] p-4">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Distance</p>
              <p className="mt-1 font-mono text-xl font-bold tabular sm:text-2xl">
                {distanceMi.toFixed(3)} <span className="text-sm text-white/50">MI</span>
              </p>
              <p className="mt-0.5 text-xs text-white/50">Active lofts: {activeLofts}</p>
            </div>
            <div className="col-span-2 rounded-2xl bg-white/[0.06] p-4 text-xs text-white/80 md:col-span-1">
              <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">Weather</p>
              <div className="mt-2 space-y-1.5">
                <div className="flex items-center gap-1.5">
                  <Building className="h-3.5 w-3.5 shrink-0 text-white/50" />
                  <span className="w-12 shrink-0 text-white/50">Release</span>
                  <Cloud className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span className="truncate">{race.weather || "–"}</span>
                  <Thermometer className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                  <span className="font-semibold">{cToF(race.temperature) ?? "–"}</span>
                  <Wind className="h-3.5 w-3.5 shrink-0 text-white/60" />
                  <span className="truncate">{race.wind || "–"}</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <HomeIcon className="h-3.5 w-3.5 shrink-0 text-white/50" />
                  <span className="w-12 shrink-0 text-white/50">Arrival</span>
                  <Cloud className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                  <span className="truncate">{race.arrivalWeather || "–"}</span>
                  <Thermometer className="h-3.5 w-3.5 shrink-0 text-rose-300" />
                  <span className="font-semibold">{cToF(race.arrivalTemperature) ?? "–"}</span>
                  <Wind className="h-3.5 w-3.5 shrink-0 text-white/60" />
                  <span className="truncate">{race.arrivalWind || "–"}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Progress + actions */}
          <div className="mt-6 flex flex-col gap-4 md:flex-row md:items-center">
            <div className="flex-1">
              <div className="flex justify-between text-xs text-white/60">
                <span>Returned</span>
                <span className="tabular">{Math.round(homePct)}%</span>
              </div>
              <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-linear-to-r from-live to-warning transition-all duration-700"
                  style={{ width: `${Math.max(homePct, returned > 0 ? 2 : 0)}%` }}
                />
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 [&_button]:border-white/15 [&_button]:bg-white/5 [&_button]:text-white [&_button:hover]:bg-white/10 [&_button:hover]:text-white">
              <Button size="sm" variant="outline" className="gap-1.5" onClick={shareRace}>
                {shared ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Share2 className="h-3.5 w-3.5" />}
                {shared ? "Link copied" : "Share"}
              </Button>
              <RaceWindButton raceId={raceId} />
              {currentUserId && (
                <Button
                  size="sm"
                  variant="outline"
                  className={myTeamOnly ? "gap-1.5 !bg-primary !border-primary" : "gap-1.5"}
                  onClick={() => setMyTeamOnly((v) => !v)}
                >
                  <Users className="h-3.5 w-3.5" />
                  {myTeamOnly ? "Show all" : "My team"}
                </Button>
              )}
              <Button
                size="sm"
                variant="outline"
                className="gap-1.5"
                onClick={() => setSoundEnabled((v) => !v)}
                aria-pressed={soundEnabled}
              >
                {soundEnabled ? <Volume2 className="h-3.5 w-3.5 text-emerald-300" /> : <VolumeX className="h-3.5 w-3.5" />}
                Sound {soundEnabled ? "on" : "off"}
              </Button>
            </div>
          </div>
        </div>
      </section>

      <RaceRouteCard
        race={{
          id: race.id,
          name: race.name,
          description: race.description,
          distance: race.distance,
          startTime: race.startTime,
          status: race.status,
          location: race.location,
          event: race.event ? { id: race.event.id, name: race.event.name } : null,
        }}
        station={(race as Race & { raceStation?: { name: string | null; latitude: number | null; longitude: number | null } | null }).raceStation}
        loft={race.event ? { latitude: race.event.latitude, longitude: race.event.longitude } : null}
      />

      {/* GPS disabled for now (re-enable after deploy/testing) */}
      {/* <LiveTransit raceId={raceId} /> */}

      {/* 4-tab nav + Results */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        {/* Tab bar styled like reference */}
        <div className="-mx-4 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0">
          <TabsList className="h-11 w-max">
            <TabsTrigger value="arrivals" className="gap-1.5 text-sm px-3 py-1.5">
              <span className="text-base leading-none">≡</span> Arrivals
            </TabsTrigger>
            <TabsTrigger value="golive" className="gap-1.5 text-sm px-3 py-1.5 data-[state=active]:text-live">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500" />
              </span>
              Go Live
            </TabsTrigger>
            <TabsTrigger
              value="avgspeed"
              className="gap-1.5 text-sm px-3 py-1.5 data-[state=active]:text-success"
            >
              <Gauge className="h-3.5 w-3.5" /> Avg. Speed
            </TabsTrigger>
            <TabsTrigger value="all" className="gap-1.5 text-sm px-3 py-1.5">
              <TrendingUp className="h-3.5 w-3.5" /> View All Results
            </TabsTrigger>
            <TabsTrigger value="betting" className="gap-1.5 text-sm px-3 py-1.5">
              <DollarSign className="h-3.5 w-3.5" /> Betting
            </TabsTrigger>
          </TabsList>
        </div>

        {/* Arrivals — only birds that have arrived, sorted by rank */}
        <TabsContent value="arrivals" className="mt-4">
          <Card>
            <CardContent className="p-4 md:p-6">
              <h2 className="mb-4 font-display text-xl font-bold">Arrival results by rank</h2>
              <ArrivalCards rows={arrivalRows} isMine={isMine} velocityUnit={velocityUnit} />
              <div className="hidden md:block">
                <DataTable
                  columns={columns}
                  data={arrivalRows}
                  searchKey="loftAndBand"
                  searchPlaceholder="Loft Name or Bird Band"
                  rowClassName={mineRowClass}
                  emptyState={
                    <>
                      No birds home yet — {enriched.length} in this race.{" "}
                      <button className="underline" onClick={() => setActiveTab("all")}>View all birds</button>
                    </>
                  }
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Go Live — stream + live top 10 */}
        <TabsContent value="golive" className="mt-4">
          <GoLiveTab
            race={race}
            enriched={enriched}
            released={released}
            returned={returned}
            velocityUnit={velocityUnit}
          />
        </TabsContent>

        {/* Avg Speed — season average leaderboard */}
        <TabsContent value="avgspeed" className="mt-4">
          {race.eventId != null && <AverageSection eventId={race.eventId} />}
        </TabsContent>

        {/* View All Results — includes not-yet-arrived birds */}
        <TabsContent value="all" className="mt-4">
          <Card>
            <CardContent className="p-4 md:p-6">
              <h2 className="mb-4 font-display text-xl font-bold">All birds</h2>
              {/* Phones: tabs above the cards; desktop: in the table toolbar next to search */}
              <div className="mb-4 md:hidden">{viewTabs}</div>
              {allView === "latest" && (
                <p className="mb-2 text-center text-xs text-muted-foreground">The 15 most recent birds to clock, newest first.</p>
              )}
              <ArrivalCards rows={allRows} isMine={isMine} velocityUnit={velocityUnit} />
              <div className="hidden md:block">
                <DataTable
                  columns={columns}
                  data={allRows}
                  searchKey="loftAndBand"
                  searchPlaceholder="Loft Name or Bird Band"
                  rowClassName={mineRowClass}
                  toolbarExtra={viewTabs}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Betting */}
        <TabsContent value="betting" className="mt-4">
          <Card>
            <CardContent className="p-4 md:p-6">
              <RaceBettingTab raceId={raceId} currentUserId={currentUserId} />
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {breederPopup && (
        <BreederBirdsModal
          loftName={breederPopup.name}
          loftImage={enriched.find((e) => e.breederId === breederPopup.id)?.loftImage ?? null}
          race={race}
          raceItems={enriched.filter((e) => e.breederId === breederPopup.id)}
          onClose={() => setBreederPopup(null)}
        />
      )}
    </div>
  );
}

// ── Shared helpers ─────────────────────────────────────────────────────────

// Phone layout (< md): plain cards instead of the sideways-scrolling table.
// ponytail: no search/pagination on phones; add if big races feel slow.
function ArrivalCards({
  rows,
  isMine,
  velocityUnit,
}: {
  rows: EnrichedRaceItem[];
  isMine: (e: EnrichedRaceItem) => boolean;
  velocityUnit: string;
}) {
  if (!rows.length) return <p className="md:hidden py-8 text-center text-sm text-muted-foreground">No birds.</p>;
  return (
    <ul className="md:hidden divide-y rounded-md border">
      {rows.map((e) => (
        <li key={e.id} className={`flex items-center gap-3 p-3 ${isMine(e) ? "bg-purple-50 dark:bg-purple-950/30" : ""}`}>
          <span className="w-8 shrink-0 text-center text-lg font-bold tabular-nums">{e.rank ?? "-"}</span>
          <div className="min-w-0 flex-1">
            <p className="truncate font-mono text-sm text-green-700">{e.band || "-"}</p>
            <p className="truncate text-xs text-muted-foreground">{e.loftName}</p>
          </div>
          <div className="shrink-0 text-right">
            <p className="font-mono text-xs">{e.arrivalTime ? fmsArrival(e.arrivalTime) : "-"}</p>
            <p className="text-xs font-semibold text-blue-600">
              {e.ypm != null ? `${(velocityUnit === "MPM" ? e.ypm * 0.9144 : e.ypm).toFixed(3)} ${velocityUnit}` : "-"}
            </p>
          </div>
        </li>
      ))}
    </ul>
  );
}


function fmsArrival(d: string): string {
  const dt = new Date(d);
  return `${String(dt.getHours()).padStart(2, "0")}:${String(dt.getMinutes()).padStart(2, "0")}:${String(dt.getSeconds()).padStart(2, "0")}.${String(dt.getMilliseconds()).padStart(3, "0")}`;
}

function fmsGap(ms: number): string {
  const t = Math.round(ms);
  const h = Math.floor(t / 3600000);
  const m = Math.floor((t % 3600000) / 60000);
  const s = Math.floor((t % 60000) / 1000);
  const ms3 = t % 1000;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}.${String(ms3).padStart(3, "0")}`;
}


// ── Links Dialog ──────────────────────────────────────────────────────────

// ── Breeder Birds Modal ────────────────────────────────────────────────────

function BreederBirdsModal({
  loftName,
  loftImage,
  race,
  raceItems,
  onClose,
}: {
  loftName: string;
  loftImage: string | null;
  race: Race;
  raceItems: EnrichedRaceItem[];
  onClose: () => void;
}) {
  const { velocityUnit } = useSettings();
  const sorted = [...raceItems].sort((a, b) => (a.rank ?? 9999) - (b.rank ?? 9999));
  const banner = race.event?.bannerImage ?? race.event?.logoImage ?? null;
  const isTraining = race.raceType?.name === "T";
  const releaseDate = race.startTime
    ? (() => {
        const dt = new Date(race.startTime);
        return `${String(dt.getMonth() + 1).padStart(2, "0")}-${String(dt.getDate()).padStart(2, "0")}-${String(dt.getFullYear()).slice(2)}`;
      })()
    : "-";

  return (
    <Dialog open onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="max-w-3xl max-h-[90vh] flex flex-col p-0 overflow-hidden gap-0">
        {/* Header */}
        <div className="flex items-center gap-3 p-4 pr-12 border-b">
          <div className="w-12 h-12 rounded-full overflow-hidden bg-blue-100 shrink-0 border-2 border-white shadow">
            {loftImage ? (
              <Image src={loftImage} alt={loftName} width={48} height={48} className="object-cover w-full h-full" />
            ) : (
              <div className="w-full h-full flex items-center justify-center font-bold text-xs text-blue-700">
                {loftName.substring(0, 2).toUpperCase()}
              </div>
            )}
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-bold text-base leading-tight">{loftName}</p>
            <div className="flex items-center gap-3 mt-0.5 flex-wrap text-sm text-muted-foreground">
              <span className="font-medium text-foreground">{race.description || race.name || "-"}</span>
              <div className="flex items-center gap-1">
                <Calendar className="h-3.5 w-3.5" />
                <span>{releaseDate}</span>
              </div>
              {race.distance != null && (
                <span className="flex items-center gap-0.5">
                  <span className="font-semibold">{race.distance.toFixed(2)}</span>MI
                </span>
              )}
              <span><span className="font-semibold">{sorted.filter((r) => r.rank != null).length}</span> birds home</span>
              {isTraining && <Badge variant="outline" className="text-xs">Training</Badge>}
            </div>
          </div>
        </div>

        {/* Banner */}
        <div className="h-24 bg-gradient-to-r from-blue-700 to-blue-900 relative overflow-hidden shrink-0">
          {banner && <Image src={banner} alt="Event banner" fill className="object-cover opacity-60" />}
        </div>

        {/* Table */}
        <div className="overflow-y-auto flex-1">
          <table className="w-full text-sm">
            <thead className="sticky top-0 bg-background border-b border-border z-10">
              <tr className="text-xs text-muted-foreground uppercase tracking-wide">
                <th className="text-left p-3 w-14">Rank</th>
                <th className="text-left p-3">Bird Band ID</th>
                <th className="text-right p-3">Arrival Time</th>
                <th className="text-right p-3">Speed {velocityUnit}</th>
                <th className="text-right p-3">Color</th>
                <th className="text-left p-3">Name</th>
              </tr>
            </thead>
            <tbody>
              {sorted.map((item) => {
                const arrival = item.arrivalTime ? fmsArrival(item.arrivalTime) : "-";
                const gapDisplay =
                  item.rank === 1
                    ? "+0"
                    : item.leaderTimeMs != null && item.arrivalTime
                    ? fmsGap(new Date(item.arrivalTime).getTime() - item.leaderTimeMs)
                    : "-";
                const speed =
                  item.ypm != null
                    ? velocityUnit === "MPM"
                      ? (item.ypm * 0.9144).toFixed(3)
                      : item.ypm.toFixed(3)
                    : null;
                const sexIcon = item.bandSex === 1 ? "♂" : item.bandSex === 2 ? "♀" : "";
                const sexColor = item.bandSex === 1 ? "text-blue-500" : "text-pink-500";
                return (
                  <tr key={item.id} className="border-b hover:bg-muted/30">
                    <td className="p-3">
                      <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full text-xs font-semibold border ${item.rank != null && item.rank <= 10 ? "border-amber-400 bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300" : "border-border text-foreground"}`}>
                        {item.rank ?? "-"}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1.5">
                        <MapPinIcon className="h-3 w-3 text-green-600 shrink-0" />
                        <span className="font-mono text-green-700 font-semibold">{item.band || "-"}</span>
                        {sexIcon && <span className={`text-xs font-medium ${sexColor}`}>{sexIcon}</span>}
                      </div>
                    </td>
                    <td className="p-3 text-right">
                      <div className="font-mono text-xs">{arrival}</div>
                      <div className={`text-xs font-semibold ${item.rank === 1 ? "text-green-600" : "text-red-500"}`}>{gapDisplay}</div>
                    </td>
                    <td className="p-3 text-right">
                      {speed ? (
                        <span className="font-semibold">{speed} <span className="text-xs text-muted-foreground font-normal">{velocityUnit}</span></span>
                      ) : "-"}
                    </td>
                    <td className="p-3 text-right text-muted-foreground">{item.color || "-"}</td>
                    <td className="p-3">{item.bird?.birdName || "-"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          <div className="p-3 text-center text-sm text-muted-foreground border-t">
            Total Birds in Loft: {sorted.length}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
