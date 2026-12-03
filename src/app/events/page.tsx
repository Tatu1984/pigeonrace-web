"use client";

import { useMemo, useState } from "react";
import { useListBreederEvents } from "@/lib/api/breeder";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Search, Trophy } from "lucide-react";
import { PageContainer, PageHeader, EmptyState } from "@/components/page-header";
import { EventCard } from "@/components/event-card";
import type { Event } from "@/lib/types";

interface EventWithRaces extends Event {
  _count?: { seasons: number };
}

export default function EventsPage() {
  const { data, isPending } = useListBreederEvents();
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | "open" | "closed">("all");

  const events = (data?.events ?? []) as EventWithRaces[];

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    return events.filter((e) => {
      if (statusFilter === "open" && e.isOpen !== 1) return false;
      if (statusFilter === "closed" && e.isOpen === 1) return false;
      if (q) {
        return (
          e.name?.toLowerCase().includes(q) ||
          e.shortName?.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [events, search, statusFilter]);

  return (
    <PageContainer>
      <PageHeader
        eyebrow="Events"
        title="Races & events"
        description="One-loft races, club seasons and specials. Open an event to see breeders, birds, results and registration."
        actions={
          <>
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Search events…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-56 pl-9"
              />
            </div>
            <div className="inline-flex rounded-xl border bg-muted/60 p-1">
              {(["all", "open", "closed"] as const).map((k) => (
                <button
                  key={k}
                  onClick={() => setStatusFilter(k)}
                  className={`h-8 rounded-lg px-3 text-sm font-medium capitalize transition-colors ${
                    statusFilter === k ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {k}
                </button>
              ))}
            </div>
          </>
        }
      />

      {isPending ? (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        <EmptyState
          icon={<Trophy />}
          title={search || statusFilter !== "all" ? "No events match your filters" : "No events available yet"}
          description={search || statusFilter !== "all" ? "Try a different search or status." : "Events appear here once organisers publish them."}
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filtered.map((event) => {
            const liveCount = (event.races ?? []).filter((r) => !r.isClosed).length;
            const raceCount = (event.races?.length ?? 0) > 0 ? event.races!.length : undefined;
            return <EventCard key={event.id} event={event} liveCount={liveCount} raceCount={raceCount} />;
          })}
        </div>
      )}
    </PageContainer>
  );
}
