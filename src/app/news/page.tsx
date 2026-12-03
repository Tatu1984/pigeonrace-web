"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Newspaper, Pin } from "lucide-react";
import { useListBreederMessages } from "@/lib/api/event-messages";
import { plainSnippet } from "@/lib/text";

interface NewsMessage {
  id: number;
  eventId: number;
  title: string | null;
  body: string;
  mediaUrls: string[];
  createdAt: string;
  isPinned: boolean;
  event: {
    id: number;
    name: string;
    shortName: string | null;
    logoImage: string | null;
    bannerImage: string | null;
  };
}

export default function NewsPage() {
  const [limit, setLimit] = useState(20);
  const { data, isPending, error } = useListBreederMessages({ limit, offset: 0 });

  const messages: NewsMessage[] = (data?.messages ?? []).filter(
    (m: NewsMessage) => m?.event?.id
  );
  const total: number = data?.total ?? 0;

  return (
    <div className="container mx-auto space-y-8 px-4 py-8 sm:px-6 sm:py-10">
      <div className="space-y-1.5">
        <p className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary">
          <Newspaper className="h-3.5 w-3.5" /> From the organisers
        </p>
        <h1 className="flex items-center gap-3 font-display text-3xl font-bold tracking-tight sm:text-4xl">
          News & updates
          {!isPending && <Badge variant="secondary" className="text-xs">{total}</Badge>}
        </h1>
        <p className="text-muted-foreground">Announcements, results notes and race-day updates from every event.</p>
      </div>

      {(error as Error)?.cause === 401 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground gap-3">
          <p>Sign in to view messages.</p>
          <Button asChild size="sm"><Link href="/login">Sign in</Link></Button>
        </div>
      ) : isPending ? (
        <div className="rounded-md border divide-y">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-24 w-full rounded-none" />
          ))}
        </div>
      ) : messages.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 text-muted-foreground">
          <Newspaper className="h-12 w-12 mb-3" />
          <p>No messages yet.</p>
        </div>
      ) : (
        <>
          <div className="rounded-md border divide-y">
            {messages.map((m) => (
              <Link
                key={m.id}
                href={`/events/${m.event.id}?tab=messages`}
                className="flex items-start gap-3 p-4 hover:bg-muted/50 transition-colors"
              >
                {m.event.logoImage ? (
                  <div className="relative w-10 h-10 rounded-full overflow-hidden border bg-white shrink-0">
                    <Image src={m.event.logoImage} alt={m.event.name} fill className="object-contain p-1" />
                  </div>
                ) : (
                  <div className="w-10 h-10 rounded-full bg-linear-to-br from-indigo-500 to-purple-500 flex items-center justify-center shrink-0">
                    <span className="text-white font-bold text-xs">
                      {m.event.name.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-medium text-sm">
                    {m.isPinned && (
                      <Badge variant="secondary" className="gap-1 mr-2 align-middle"><Pin className="h-3 w-3" />Pinned</Badge>
                    )}
                    {new Date(m.createdAt).toLocaleDateString()} — {m.event.name}
                    {m.title && <span className="text-muted-foreground"> · {m.title}</span>}
                  </p>
                  <p className="text-sm text-muted-foreground line-clamp-3 mt-1">
                    {plainSnippet(m.body, 300)}
                  </p>
                  <span className="text-xs text-purple-600 mt-1 inline-block">Read More →</span>
                </div>
              </Link>
            ))}
          </div>

          {messages.length < total && (
            <div className="flex justify-center">
              <Button variant="outline" onClick={() => setLimit((l) => l + 20)}>
                Load More
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
