import Link from "next/link";
import { Newspaper, ArrowRight } from "lucide-react";
import { EventAvatar } from "@/components/event-card";
import { plainSnippet } from "@/lib/text";
import { cn } from "@/lib/utils";

export interface HomeMessage {
  id: number;
  title: string | null;
  body: string;
  createdAt: string;
  event: { id: number; name: string; shortName: string | null; logoImage: string | null };
}

/** "Current messages": latest announcement from each event, newest highlighted. */
/**
 * Shown only while no organiser has posted anything, so visitors can see how
 * announcements will look. Fictional names; never stored, never linked to real events.
 */
const daysAgo = (n: number) => new Date(Date.now() - n * 86400000).toISOString();
const EXAMPLE_MESSAGES: HomeMessage[] = [
  { id: -1, title: "Next toss Friday", body: "Weather looks good. Basketing opens Thursday 5pm, liberation 8:00am from the 60-mile station.", createdAt: daysAgo(0), event: { id: 0, name: "Golden Wings Classic", shortName: "GW", logoImage: null } },
  { id: -2, title: null, body: "Over 650 perches reserved already! Final perch deadline is the end of the month.", createdAt: daysAgo(1), event: { id: 0, name: "Lone Star Derby", shortName: "LS", logoImage: null } },
  { id: -3, title: "Training update", body: "All birds home from the 30-mile training toss in under 50 minutes. Results are posted.", createdAt: daysAgo(1), event: { id: 0, name: "Pacific Coast OLR", shortName: "PC", logoImage: null } },
  { id: -4, title: "Activation race", body: "Activation race this Saturday. Make sure your entry fees are settled before basketing.", createdAt: daysAgo(2), event: { id: 0, name: "Maple Leaf Challenge", shortName: "ML", logoImage: null } },
];

export function CurrentMessages({ messages }: { messages: HomeMessage[] }) {
  const isExample = messages.length === 0;
  const list = isExample ? EXAMPLE_MESSAGES : messages;

  return (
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
        const snippet = plainSnippet(m.body, 120);
        return (
          <MaybeLink
            key={m.id}
            href={isExample ? null : `/events/${m.event.id}?tab=messages`}
            className={cn(
              "group flex items-center gap-4 p-4 transition-colors hover:bg-muted/50",
              i > 0 && "border-t",
              i === 0 && "bg-warning/10 hover:bg-warning/15",
              isExample && "cursor-default"
            )}
          >
            <EventAvatar event={m.event} className="size-16 shrink-0 rounded-2xl" />
            <div className="min-w-0 flex-1">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                {date}
                {i === 0 && <span className="ml-2 rounded-full bg-warning px-1.5 py-px text-[9px] font-bold text-black/80">NEW</span>}
                {isExample && <span className="ml-2 rounded-full border px-1.5 py-px text-[9px] font-bold text-muted-foreground">EXAMPLE</span>}
              </p>
              <p className="mt-0.5 line-clamp-1 font-display text-base font-bold">{m.event.name}</p>
              <p className="mt-0.5 line-clamp-2 text-sm text-muted-foreground">
                {m.title && <span className="font-medium text-foreground">{m.title}. </span>}
                {snippet}
              </p>
              {!isExample && (
                <span className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-primary">
                  Read more <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
                </span>
              )}
            </div>
          </MaybeLink>
        );
      })}
    </div>
  );
}

function MaybeLink({ href, className, children }: { href: string | null; className?: string; children: React.ReactNode }) {
  if (!href) return <div className={className}>{children}</div>;
  return (
    <Link href={href} className={className}>
      {children}
    </Link>
  );
}
