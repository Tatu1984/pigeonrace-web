"use client";

import { useMemo } from "react";
import { useListBreederEvents, useListLiveRaces } from "@/lib/api/breeder";
import { useListBreederMessages } from "@/lib/api/event-messages";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import {
  Radio,
  Flag,
  Newspaper,
  ArrowRight,
  Trophy,
  Bird,
  Timer,
  MapPin,
  Smartphone,
  BarChart3,
  ShieldCheck,
} from "lucide-react";
import { authClient } from "@/lib/auth-client";
import { useSettings } from "@/lib/settings-context";
import { EventAvatar } from "@/components/event-card";
import { EventLogoMarquee } from "@/components/home/event-logo-marquee";
import { CurrentRacesTable } from "@/components/home/current-races-table";
import { CurrentMessages } from "@/components/home/current-messages";
import { brand } from "@/lib/brand";
import { SectionHeader } from "@/components/page-header";
import type { Event, Race } from "@/lib/types";
import {
  RaceClock,
  formatDistance,
  calcVelocity,
  sortRaces,
  type RaceWithEvent,
  type RaceSortKey,
} from "@/components/live-race-card";

interface EventWithRaces extends Event {
  races: Race[];
  _count: {
    races: number;
  };
}

interface NewsMessage {
  id: number;
  eventId: number;
  title: string | null;
  body: string;
  mediaUrls: string[];
  createdAt: string;
  isPinned?: boolean;
  author?: { name: string | null; lastName: string | null } | null;
  event: {
    id: number;
    name: string;
    shortName: string | null;
    logoImage: string | null;
    bannerImage: string | null;
  };
}

export default function Home() {
  const { data: session } = authClient.useSession();
  const { velocityUnit } = useSettings();
  const { data: eventsData, isPending: eventsLoading } = useListBreederEvents();
  const { data: liveRacesData, isPending: liveRacesLoading } = useListLiveRaces();
  const { data: newsData, isPending: newsLoading } = useListBreederMessages({ limit: 10 });

  const raceSort: RaceSortKey = "recentlyCreated";

  const events = (eventsData?.events || []) as EventWithRaces[];
  const liveRaces = ((liveRacesData?.races || []) as RaceWithEvent[]).filter((r) => r.event);
  const sortedLiveRaces = useMemo(() => sortRaces(liveRaces, raceSort), [liveRaces, raceSort]);

  const sortedEvents = useMemo(() => {
    const arr = [...events];
    const ts = (d: string | Date | null | undefined) => (d ? new Date(d).getTime() : 0);
    const liveEventIds = new Set(liveRaces.map((r) => r.event.id));
    arr.sort((a, b) => ts(b.eventDate) - ts(a.eventDate));
    arr.sort((a, b) => Number(liveEventIds.has(b.id)) - Number(liveEventIds.has(a.id)));
    return arr;
  }, [events, liveRaces]);


  const newsMessages: NewsMessage[] = (newsData?.messages ?? []).filter(
    (m: NewsMessage) => m?.event?.id
  );
  const newsTotal: number = newsData?.total ?? 0;
  const spotlight = sortedLiveRaces[0];
  const birdsRacing = liveRaces.reduce((n, r) => n + (r._count?.raceItems ?? 0), 0);
  const birdsHome = liveRaces.reduce((n, r) => n + (r.arrivedCount ?? 0), 0);
  const openEvents = events.filter((e) => e.isOpen === 1).length;
  const loading = eventsLoading || liveRacesLoading;
  const liveEventIds = new Set(liveRaces.map((r) => r.event.id));
  const logoByEvent: Record<number, string | null> = Object.fromEntries(events.map((e) => [e.id, e.logoImage ?? null]));
  // Like a club noticeboard: the newest message from each event, newest first.
  const latestPerEvent = newsMessages
    .filter((m, i, arr) => arr.findIndex((x) => x.event.id === m.event.id) === i)
    .slice(0, 8);

  return (
    <main>
      {/* ------------------------------------------------------------------ HERO */}
      <section className="surface-ink relative overflow-hidden">
        <div className="bg-grid absolute inset-0 opacity-[0.35] [mask-image:radial-gradient(ellipse_at_top,black,transparent_75%)]" />
        <div className="container relative mx-auto grid grid-cols-1 items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_1fr] lg:py-20">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold text-white/80 backdrop-blur">
              {liveRaces.length > 0 ? (
                <>
                  <span className="live-dot" />
                  {liveRaces.length} race{liveRaces.length === 1 ? "" : "s"} live right now
                </>
              ) : (
                <>
                  <Radio className="h-3.5 w-3.5" /> Live pigeon race tracking
                </>
              )}
            </div>
            <h1 className="mt-5 font-display text-4xl font-extrabold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
              Every race. Every bird.
              <br />
              <span className="text-gradient-brand">Live from the loft.</span>
            </h1>
            <p className="mt-5 max-w-lg text-base text-white/70 sm:text-lg">
              Follow one-loft races as birds clock in, check results and averages the second they land, and manage your
              entries, birds and payments in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/races">
                  <Radio className="h-4 w-4" /> Watch live races
                </Link>
              </Button>
              {session?.user ? (
                <Button asChild size="lg" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                  <Link href="/birds">
                    <Bird className="h-4 w-4" /> My birds
                  </Link>
                </Button>
              ) : (
                <Button asChild size="lg" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                  <Link href="/signup">
                    Create free account <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>

            {/* Stats */}
            <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/10 pt-6">
              {[
                { label: "Live races", value: liveRaces.length },
                { label: "Birds racing", value: birdsRacing },
                { label: "Open events", value: openEvents },
              ].map((s) => (
                <div key={s.label}>
                  <dt className="text-xs font-medium uppercase tracking-wider text-white/50">{s.label}</dt>
                  <dd className="mt-1 font-display text-3xl font-bold tabular">{loading ? "–" : s.value}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Spotlight */}
          <div className="relative min-w-0">
            <div className="absolute -inset-6 rounded-[2rem] bg-[var(--brand-glow)] opacity-40 blur-3xl" />
            {loading ? (
              <Skeleton className="relative h-80 rounded-3xl bg-white/10" />
            ) : spotlight ? (
              <Link
                href={`/races/${spotlight.id}`}
                className="group relative block rounded-3xl border border-white/15 bg-white/[0.06] p-6 shadow-2xl backdrop-blur-xl transition-colors hover:bg-white/[0.09]"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 rounded-full bg-live px-3 py-1 text-xs font-bold uppercase tracking-wide text-white">
                    <span className="size-1.5 animate-pulse rounded-full bg-white" /> Live now
                  </span>
                  <span className="flex items-center gap-1.5 font-mono text-sm font-semibold text-white/80">
                    <Timer className="h-4 w-4" />
                    <RaceClock startTime={spotlight.startTime} />
                  </span>
                </div>
                <div className="mt-6 flex items-center gap-4">
                  <EventAvatar event={spotlight.event} className="size-16 border-white/20" />
                  <div className="min-w-0">
                    <p className="truncate text-sm text-white/60">{spotlight.event.name}</p>
                    <p className="truncate font-display text-2xl font-bold">{spotlight.name}</p>
                    {spotlight.location && (
                      <p className="mt-0.5 flex items-center gap-1 truncate text-sm text-white/60">
                        <MapPin className="h-3.5 w-3.5" /> {spotlight.location}
                      </p>
                    )}
                  </div>
                </div>
                <div className="mt-6 grid grid-cols-3 gap-3">
                  {[
                    { label: "Distance", value: formatDistance(spotlight.distance) },
                    { label: "Velocity", value: calcVelocity(spotlight.distance, spotlight.startTime, velocityUnit) },
                    { label: "Returned", value: `${spotlight.arrivedCount ?? 0}/${spotlight._count?.raceItems ?? 0}` },
                  ].map((s) => (
                    <div key={s.label} className="rounded-2xl bg-white/[0.06] p-3">
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-white/50">{s.label}</p>
                      <p className="mt-1 truncate font-mono text-base font-bold tabular">{s.value}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-5">
                  <div className="flex justify-between text-xs text-white/60">
                    <span>Birds home</span>
                    <span className="tabular">
                      {birdsHome} of {birdsRacing} across live races
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-linear-to-r from-live to-warning"
                      style={{
                        width: `${Math.max(
                          ((spotlight.arrivedCount ?? 0) / Math.max(spotlight._count?.raceItems ?? 0, 1)) * 100,
                          (spotlight.arrivedCount ?? 0) > 0 ? 3 : 0
                        )}%`,
                      }}
                    />
                  </div>
                </div>
                <div className="mt-6 flex items-center justify-between border-t border-white/10 pt-4 text-sm font-semibold">
                  <span className="text-white/70">Open the live results board</span>
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            ) : (
              <div className="relative rounded-3xl border border-white/15 bg-white/[0.06] p-8 text-center backdrop-blur-xl">
                <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-white/10">
                  <Radio className="h-7 w-7 text-white/70" />
                </div>
                <p className="mt-4 font-display text-xl font-bold">No race in the air right now</p>
                <p className="mt-1 text-sm text-white/60">Check the calendar for the next liberation.</p>
                <Button asChild variant="secondary" className="mt-6">
                  <Link href="/races/calendar">View race calendar</Link>
                </Button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------- MOVING EVENT LOGOS */}
      {sortedEvents.length > 0 && (
        <section className="border-b bg-card/60">
          <div className="container mx-auto flex items-center gap-3 px-4 pt-6 sm:px-6">
            <Trophy className="h-4 w-4 text-warning" />
            <h2 className="font-display text-sm font-bold uppercase tracking-wider text-muted-foreground">Racing on {brand.shortName}</h2>
            <Link href="/events" className="ml-auto text-sm font-semibold text-primary hover:underline">
              All events
            </Link>
          </div>
          <EventLogoMarquee events={sortedEvents} liveEventIds={liveEventIds} className="pb-6" />
        </section>
      )}

      <div className="container mx-auto space-y-16 px-4 py-14 sm:px-6">
        {/* ------------------------------------- CURRENT TRAINING & RACES + MESSAGES */}
        <div className="grid grid-cols-1 gap-10 xl:grid-cols-[1.55fr_1fr]">
          <section className="min-w-0">
            <SectionHeader
              title="Current training & races"
              icon={<Flag className="h-5 w-5 text-primary" />}
              action={
                <Button asChild variant="ghost" size="sm">
                  <Link href="/races/calendar">
                    Race calendar <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              }
            />
            <CurrentRacesTable logos={logoByEvent} />
          </section>

          <section className="min-w-0">
            <SectionHeader
              title="Current messages"
              icon={<Newspaper className="h-5 w-5 text-primary" />}
              action={
                newsTotal > 0 && (
                  <Button asChild variant="ghost" size="sm">
                    <Link href="/news">
                      All news <ArrowRight className="h-4 w-4" />
                    </Link>
                  </Button>
                )
              }
            />
            {newsLoading ? (
              <div className="space-y-3">
                {[0, 1, 2].map((i) => (
                  <Skeleton key={i} className="h-24 rounded-2xl" />
                ))}
              </div>
            ) : (
              <CurrentMessages messages={latestPerEvent} />
            )}
          </section>
        </div>

        {/* ------------------------------------------------------------ FEATURES */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Radio, title: "Live arrivals", text: "Every clocking appears the moment a bird crosses the pad, with sound alerts." },
            { icon: BarChart3, title: "Results & averages", text: "Positions, velocities, averages and knockout standings calculated automatically." },
            { icon: Smartphone, title: "In your pocket", text: "Track races, register birds and pay entry fees from the mobile app." },
            { icon: ShieldCheck, title: "Trusted by organisers", text: "RFID scanning, check-in, accounting and reports for one-loft races and clubs." },
          ].map((f) => (
            <div key={f.title} className="rounded-2xl border bg-card p-5 shadow-sm">
              <div className="flex size-10 items-center justify-center rounded-xl bg-primary/10 text-primary">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mt-4 font-display text-base font-bold">{f.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{f.text}</p>
            </div>
          ))}
        </section>

        {/* ----------------------------------------------------------------- CTA */}
        {!session?.user && (
          <section className="surface-ink relative overflow-hidden rounded-3xl px-6 py-12 text-center sm:px-12">
            <div className="bg-grid absolute inset-0 opacity-30" />
            <div className="relative">
              <h2 className="font-display text-3xl font-bold sm:text-4xl">Ready for race day?</h2>
              <p className="mx-auto mt-3 max-w-xl text-white/70">
                Create a free account to register birds, enter events and follow your team live.
              </p>
              <div className="mt-7 flex flex-wrap justify-center gap-3">
                <Button asChild size="lg">
                  <Link href="/signup">Create free account</Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white">
                  <Link href="/login">Sign in</Link>
                </Button>
              </div>
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
