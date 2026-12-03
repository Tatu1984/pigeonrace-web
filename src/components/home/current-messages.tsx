"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Newspaper, ArrowRight, Pin } from "lucide-react";
import { EventAvatar } from "@/components/event-card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { plainSnippet } from "@/lib/text";
import { cn } from "@/lib/utils";

export interface HomeMessage {
  id: number;
  title: string | null;
  body: string;
  createdAt: string;
  mediaUrls?: string[];
  isPinned?: boolean;
  author?: { name: string | null; lastName: string | null } | null;
  event: { id: number; name: string; shortName: string | null; logoImage: string | null };
}

/**
 * Shown only while no organiser has posted anything, so visitors can see how
 * announcements will look. Fictional names; never stored, never linked to real events.
 */
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const EXAMPLE_MESSAGES: HomeMessage[] = [
  {
    id: -1,
    title: "Next toss Friday",
    body: "<p>Weather looks good for Friday.</p><ul><li><strong>Basketing:</strong> Thursday from 5:00pm</li><li><strong>Liberation:</strong> 8:00am from the 60-mile station</li></ul><p>Please make sure every bird is scanned in before 7:00pm.</p>",
    createdAt: daysAgo(0),
    event: { id: 0, name: "Golden Wings Classic", shortName: "GW", logoImage: null },
  },
  {
    id: -2,
    title: null,
    body: "<p>Over <strong>650 perches</strong> reserved already! Final perch deadline is the end of the month. Late entries go on a waiting list.</p>",
    createdAt: daysAgo(1),
    event: { id: 0, name: "Lone Star Derby", shortName: "LS", logoImage: null },
  },
  {
    id: -3,
    title: "Training update",
    body: "<p>All birds home from the 30-mile training toss in under 50 minutes. Results are posted on the event page.</p>",
    createdAt: daysAgo(1),
    event: { id: 0, name: "Pacific Coast OLR", shortName: "PC", logoImage: null },
  },
  {
    id: -4,
    title: "Activation race",
    body: "<p>Activation race this Saturday. Make sure your entry fees are settled before basketing, otherwise your birds cannot be entered.</p>",
    createdAt: daysAgo(2),
    event: { id: 0, name: "Maple Leaf Challenge", shortName: "ML", logoImage: null },
  },
];

const VIDEO_RE = /\.(mp4|webm|ogg|mov)$/i;

/** "Current messages": latest announcement from each event, newest highlighted. Click opens the full message. */
export function CurrentMessages({ messages }: { messages: HomeMessage[] }) {
  const [open, setOpen] = useState<HomeMessage | null>(null);
  const isExample = messages.length === 0;
  const list = isExample ? EXAMPLE_MESSAGES : messages;

  return (
    <>
      <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
        {isExample && (
          <div className="flex items-center gap-2 border-b bg-muted/60 px-4 py-2.5 text-xs text-muted-foreground">
            <Newspaper className="h-3.5 w-3.5 shrink-0" />
            <span>
              <span className="font-semibold text-foreground">Example messages.</span> Announcements from race organisers will appear here.
            </span>
          </div>
        )}
        {list.map((m, i) => {
          const date = new Date(m.createdAt).toLocaleDateString(undefined, { month: "short", day: "2-digit", year: "numeric" });
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setOpen(m)}
              className={cn(
                "group flex w-full items-center gap-4 p-4 text-left transition-colors hover:bg-muted/50 focus-visible:bg-muted/50 focus-visible:outline-none",
                i > 0 && "border-t",
                i === 0 && "bg-cyan-500/[0.07] hover:bg-cyan-500/[0.1] dark:bg-cyan-400/[0.08]"
              )}
            >
              <EventAvatar event={m.event} className="size-16 shrink-0 rounded-2xl" />
              <div className="min-w-0 flex-1">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  {date}
                  {i === 0 && <span className="ml-2 rounded-full bg-warning px-1.5 py-px text-[9px] font-bold text-black/80">NEW</span>}
                  {m.isPinned && <span className="ml-2 rounded-full bg-primary/10 px-1.5 py-px text-[9px] font-bold text-primary">PINNED</span>}
                  {isExample && <span className="ml-2 rounded-full border px-1.5 py-px text-[9px] font-bold text-muted-foreground">EXAMPLE</span>}
                </p>
                <p className="mt-0.5 line-clamp-1 font-display text-base font-bold">{m.event.name}</p>
                <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                  {m.title && <span className="font-medium text-foreground">{m.title}. </span>}
                  {plainSnippet(m.body, 120)}
                </p>
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Read more <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <MessageDialog message={open} isExample={isExample} onClose={() => setOpen(null)} />
    </>
  );
}

function MessageDialog({ message, isExample, onClose }: { message: HomeMessage | null; isExample: boolean; onClose: () => void }) {
  const m = message;
  const when = m
    ? new Date(m.createdAt).toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" })
    : "";
  const author = m?.author ? [m.author.name, m.author.lastName].filter(Boolean).join(" ") : null;

  return (
    <Dialog open={!!m} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="max-h-[88vh] overflow-y-auto sm:max-w-2xl">
        {m && (
          <>
            <DialogHeader className="text-left">
              <div className="flex items-center gap-4">
                <EventAvatar event={m.event} className="size-14 rounded-2xl" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-muted-foreground">{m.event.name}</p>
                  <DialogTitle className="font-display text-xl font-bold leading-tight">
                    {m.title || "Announcement"}
                  </DialogTitle>
                  <DialogDescription className="mt-1 flex flex-wrap items-center gap-2 text-xs">
                    <span>{when}</span>
                    {author && <span>· {author}</span>}
                    {m.isPinned && (
                      <span className="inline-flex items-center gap-1 rounded-full bg-primary/10 px-1.5 py-px font-semibold text-primary">
                        <Pin className="h-3 w-3" /> Pinned
                      </span>
                    )}
                    {isExample && <span className="rounded-full border px-1.5 py-px font-bold">EXAMPLE</span>}
                  </DialogDescription>
                </div>
              </div>
            </DialogHeader>

            {/* Body is the organiser's rich text, rendered the same way as on the event's Messages tab. */}
            <div className="rich-editor-content border-t pt-4 text-sm leading-relaxed" dangerouslySetInnerHTML={{ __html: m.body }} />

            {(m.mediaUrls?.length ?? 0) > 0 && (
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {m.mediaUrls!.map((url, i) =>
                  VIDEO_RE.test(url) ? (
                    <video key={i} src={url} controls className="aspect-video w-full rounded-lg border bg-black object-contain" />
                  ) : (
                    <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="relative block aspect-video overflow-hidden rounded-lg border bg-muted">
                      <Image src={url} alt="" fill sizes="(min-width: 640px) 320px, 100vw" className="object-cover" />
                    </a>
                  )
                )}
              </div>
            )}

            <div className="flex flex-wrap justify-end gap-2 border-t pt-4">
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
              {!isExample && (
                <Button asChild>
                  <Link href={`/events/${m.event.id}?tab=messages`}>
                    All {m.event.shortName || "event"} messages <ArrowRight className="h-4 w-4" />
                  </Link>
                </Button>
              )}
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
