"use client"

import { useSyncExternalStore } from "react"
import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import { CalendarDays, ChevronDown, ChevronRight } from "lucide-react"
import {
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarMenuSub,
  SidebarMenuSubButton,
  SidebarMenuSubItem,
  useSidebar,
} from "@/components/ui/sidebar"
import { useListEvents } from "@/lib/api/events"
import { usePermissions } from "@/hooks/usePermissions"
import { EVENT_SECTION_GROUPS, eventIdFromPath, isEventTab } from "@/lib/admin-event-sections"
import { EventAvatar } from "@/components/event-card"
import { tabHelp } from "@/lib/help-content"
import { cn } from "@/lib/utils"
import type { Event } from "@/lib/types"

const OPEN_KEY = "admin-sidebar-events-open"
const listeners = new Set<() => void>()
function subscribeOpen(cb: () => void) {
  listeners.add(cb)
  return () => listeners.delete(cb)
}
function readOpen(): string {
  try {
    return localStorage.getItem(OPEN_KEY) ?? "1"
  } catch {
    return "1"
  }
}
function writeOpen(v: string) {
  try {
    localStorage.setItem(OPEN_KEY, v)
  } catch {}
  listeners.forEach((l) => l())
}

/**
 * "Events" in the admin sidebar, always present:
 *   Events ▾            (label → events list page, arrow folds/unfolds)
 *     <event> ▸            (folded)
 *     <current event> ▾    (the one being viewed: its grouped sections underneath)
 * Sections are ?tab= links, so the event page, back button and guided tour stay in sync.
 */
export function AdminEventsTree({ title = "Events" }: { title?: string }) {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const currentEventId = eventIdFromPath(pathname)
  const { state, isMobile, setOpenMobile } = useSidebar()
  const { can, isPending: permissionsLoading } = usePermissions()
  const { data } = useListEvents({})
  const events: Event[] = data?.events ?? []

  // Whole group open by default; the admin's choice is remembered (localStorage).
  const stored = useSyncExternalStore(subscribeOpen, readOpen, () => "1")
  // Always reveal the event the admin is in, even if the group was folded.
  const open = stored !== "0" || !!currentEventId
  const toggle = () => writeOpen(open ? "0" : "1")

  const onEventsList = pathname === "/admin/events"
  const close = () => isMobile && setOpenMobile(false)
  const sorted = [...events].sort((a, b) => {
    // Current event first, then open events, then newest.
    if (String(a.id) === currentEventId) return -1
    if (String(b.id) === currentEventId) return 1
    if ((b.isOpen ?? 0) !== (a.isOpen ?? 0)) return (b.isOpen ?? 0) - (a.isOpen ?? 0)
    return b.id - a.id
  })

  return (
    <SidebarMenuItem>
      {/* Icon-only sidebar: the icon links to the events list. Expanded: label links, chevron folds. */}
      <SidebarMenuButton
        asChild
        tooltip={title}
        isActive={onEventsList}
        className={cn("pr-8", currentEventId && "font-semibold text-sidebar-accent-foreground")}
      >
        <Link href="/admin/events" onClick={close}>
          <CalendarDays />
          <span>{title}</span>
        </Link>
      </SidebarMenuButton>
      <button
        type="button"
        onClick={toggle}
        aria-label={open ? "Collapse events" : "Expand events"}
        aria-expanded={open}
        className="absolute right-1 top-1.5 flex size-5 items-center justify-center rounded-md text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:hidden"
      >
        <ChevronDown className={cn("size-4 transition-transform", !open && "-rotate-90")} />
      </button>

      {open && (
        <SidebarMenuSub className="mr-0 mt-1 gap-0.5 pr-0">
          {sorted.map((ev) => {
            const isCurrent = String(ev.id) === currentEventId
            return (
              <SidebarMenuSubItem key={ev.id}>
                <SidebarMenuSubButton asChild size="md" isActive={false} className="h-auto py-1.5">
                  <Link href={`/admin/events/${ev.id}`} onClick={close} title={ev.name ?? undefined}>
                    <EventAvatar event={ev} className="size-6 rounded-md border-0" />
                    <span className={cn("truncate", isCurrent ? "font-semibold text-sidebar-accent-foreground" : "text-sidebar-foreground/85")}>
                      {ev.name}
                    </span>
                    <ChevronRight className={cn("ml-auto !size-3.5 shrink-0 opacity-60 transition-transform", isCurrent && "rotate-90")} />
                  </Link>
                </SidebarMenuSubButton>
                {isCurrent && (
                  <EventSections
                    eventId={ev.id}
                    activeTab={
                      pathname === `/admin/events/${ev.id}`
                        ? isEventTab(searchParams.get("tab"))
                          ? searchParams.get("tab")
                          : "details"
                        : null
                    }
                    tagForTour={state === "expanded" && !isMobile}
                    allowed={(p) => permissionsLoading || can(p)}
                    onNavigate={close}
                  />
                )}
              </SidebarMenuSubItem>
            )
          })}
        </SidebarMenuSub>
      )}
    </SidebarMenuItem>
  )
}

function EventSections({
  eventId,
  activeTab,
  tagForTour,
  allowed,
  onNavigate,
}: {
  eventId: number
  activeTab: string | null
  tagForTour: boolean
  allowed: (permission: string) => boolean
  onNavigate: () => void
}) {
  const help = tabHelp as Record<string, { blurb: string } | undefined>
  return (
    <div className="mb-1 ml-3 border-l border-sidebar-border pl-2">
      {EVENT_SECTION_GROUPS.map((group) => {
        const sections = group.sections.filter((s) => allowed(s.permission))
        if (sections.length === 0) return null
        return (
          <div key={group.label}>
            <p className="px-2 pb-1 pt-3 font-display text-[15px] font-bold leading-none tracking-tight text-sidebar-accent-foreground">
              {group.label}
            </p>
            <ul className="flex flex-col gap-0.5 pl-2">
              {sections.map((s) => (
                <SidebarMenuSubItem key={s.value}>
                  <SidebarMenuSubButton
                    asChild
                    isActive={activeTab === s.value}
                    className="text-[13px] text-sidebar-foreground/80 data-[active=true]:bg-sidebar-primary data-[active=true]:font-semibold data-[active=true]:text-sidebar-primary-foreground [&>svg]:text-current"
                  >
                    <Link
                      href={`/admin/events/${eventId}?tab=${s.value}`}
                      scroll={false}
                      title={help[s.value]?.blurb}
                      data-tour={tagForTour ? s.value : undefined}
                      onClick={onNavigate}
                    >
                      <s.icon />
                      <span>{s.label}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </ul>
          </div>
        )
      })}
    </div>
  )
}
