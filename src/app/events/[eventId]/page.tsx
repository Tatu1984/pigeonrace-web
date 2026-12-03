"use client";

import { use, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useGetBreederEvent } from "@/lib/api/breeder";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs";
import {
  ArrowLeft,
  MapPin,
  ExternalLink,
  ChevronLeft,
  CalendarDays,
  Users,
  Bird,
  Trophy,
  Megaphone,
  History,
  ClipboardCheck,
} from "lucide-react";
import { EventAvatar } from "@/components/event-card";
import type { Event } from "@/lib/types";
import { EventBirdsTab } from "./event-birds-tab";
import { EventBreedersTab } from "./event-breeders-tab";
import { EventResultTab } from "./event-result-tab";
import { EventRegisterTab } from "./event-register-tab";
import { EventMessagesTab } from "./event-messages-tab";
import { EventStationsTab } from "./event-stations-tab";
import { EventHistoryTab } from "./event-history-tab";
import { RegistrationBanner } from "./registration-banner";

const VALID_TABS = ["breeders", "birds", "result", "stations", "messages", "history", "register"] as const;

export default function PublicEventPage({ params }: { params: Promise<{ eventId: string }> }) {
  const { eventId } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");
  const initialTab = (VALID_TABS as readonly string[]).includes(tabParam ?? "")
    ? (tabParam as string)
    : "breeders";

  const [tab, setTab] = useState<string>(initialTab);
  const { data: eventData, isPending, isError } = useGetBreederEvent({ eventId });

  const event: Event | undefined = eventData?.event;

  if (isPending) {
    return (
      <div className="container mx-auto p-6">
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (isError || !event) {
    return (
      <div className="container mx-auto p-6 text-center min-h-[400px] flex flex-col items-center justify-center">
        <p className="text-red-500 text-lg mb-4">Event not found or unavailable.</p>
        <Button
          variant="outline"
          onClick={() => router.push("/")}
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Home
        </Button>
      </div>
    );
  }

  const date = event.eventDate
    ? new Date(event.eventDate).toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })
    : null;
  const tabs = [
    { value: "breeders", label: "Breeders", icon: Users },
    { value: "birds", label: "Birds", icon: Bird },
    { value: "result", label: "Results", icon: Trophy },
    { value: "stations", label: "Stations", icon: MapPin },
    { value: "messages", label: "News", icon: Megaphone },
    { value: "history", label: "History", icon: History },
    { value: "register", label: "Register", icon: ClipboardCheck },
  ];

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          {event.bannerImage ? (
            <>
              <Image src={event.bannerImage} alt="" fill priority sizes="100vw" className="object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-[oklch(0.15_0.03_264)] via-[oklch(0.15_0.03_264/0.75)] to-[oklch(0.15_0.03_264/0.35)]" />
            </>
          ) : (
            <div className="surface-ink absolute inset-0">
              <div className="bg-grid absolute inset-0 opacity-30" />
            </div>
          )}
        </div>
        <div className="container relative mx-auto px-4 pb-8 pt-6 text-white sm:px-6 sm:pb-10">
          <Link href="/events" className="inline-flex items-center gap-1 text-sm font-medium text-white/70 hover:text-white">
            <ChevronLeft className="h-4 w-4" /> All events
          </Link>
          <div className="mt-10 flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
            <div className="flex items-end gap-5">
              <EventAvatar event={event} className="size-20 rounded-2xl border-2 border-white/20 sm:size-24" />
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      event.isOpen === 1 ? "bg-emerald-400/20 text-emerald-200" : "bg-white/10 text-white/70"
                    }`}
                  >
                    {event.isOpen === 1 ? "Registration open" : "Closed"}
                  </span>
                  {event.eventType?.name && (
                    <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-semibold text-white/80">
                      {event.eventType.name}
                    </span>
                  )}
                </div>
                <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight sm:text-5xl">{event.name}</h1>
                <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-white/70">
                  {event.shortName && <span>{event.shortName}</span>}
                  {date && (
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="h-4 w-4" /> {date}
                    </span>
                  )}
                  {event.locationAddress && (
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="h-4 w-4" /> Liberation point: {event.locationAddress}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {event.isOpen === 1 && (
                <Button size="lg" onClick={() => setTab("register")}>
                  <ClipboardCheck className="h-4 w-4" /> Register birds
                </Button>
              )}
              {event.raceFormat === "CALCUTTA" && (
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/20 bg-white/5 text-white hover:bg-white/10 hover:text-white"
                  onClick={() => router.push(`/events/${eventId}/calcutta`)}
                >
                  <ExternalLink className="h-4 w-4" /> Join Calcutta auction
                </Button>
              )}
            </div>
          </div>
        </div>
      </section>

      <div className="container mx-auto space-y-6 px-4 py-8 sm:px-6">
      <RegistrationBanner eventId={eventId} />

      <Tabs value={tab} onValueChange={setTab} className="w-full">
        <div className="-mx-4 overflow-x-auto px-4 scrollbar-none sm:mx-0 sm:px-0">
          <TabsList className="h-11 w-max min-w-full justify-start sm:min-w-0">
            {tabs.map((t) => (
              <TabsTrigger key={t.value} value={t.value} className="flex-none px-4">
                <t.icon className="h-4 w-4" />
                {t.label}
              </TabsTrigger>
            ))}
          </TabsList>
        </div>

        <TabsContent value="breeders" className="mt-6">
          <EventBreedersTab eventId={eventId} />
        </TabsContent>

        <TabsContent value="birds" className="mt-6">
          <EventBirdsTab eventId={eventId} />
        </TabsContent>

        <TabsContent value="result" className="mt-6">
          <EventResultTab event={event} eventId={eventId} />
        </TabsContent>

        <TabsContent value="stations" className="mt-6">
          <EventStationsTab eventId={eventId} event={event} />
        </TabsContent>

        <TabsContent value="messages" className="mt-6">
          <EventMessagesTab eventId={eventId} />
        </TabsContent>

        <TabsContent value="history" className="mt-6">
          <EventHistoryTab eventId={eventId} />
        </TabsContent>

        <TabsContent value="register" className="mt-6">
          <EventRegisterTab event={event} eventId={eventId} />
        </TabsContent>
      </Tabs>
      </div>
    </main>
  );
}
