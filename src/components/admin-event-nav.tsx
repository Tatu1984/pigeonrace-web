"use client"

import Link from "next/link"
import { usePathname, useSearchParams } from "next/navigation"
import {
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
import type { Event } from "@/lib/types"

/**
 * Nested under "Events" in the admin sidebar while an event is open:
 * Events → <event name> → its sections (Setup / Entries / Racing / Money / Comms).
 * Sections are ?tab= links, so the event page, back button and guided tour stay in sync.
 */
export function AdminEventNav() {
  const pathname = usePathname()
  const searchParams = useSearchParams()
  const eventId = eventIdFromPath(pathname)
  const { state, isMobile, setOpenMobile } = useSidebar()
  const { can, isPending: permissionsLoading } = usePermissions()
  const { data } = useListEvents({ params: { eventId: eventId ?? "" } })

  if (!eventId) return null
  const event: Event | undefined = data?.event
  const onEventRoot = pathname === `/admin/events/${eventId}`
  const tabParam = searchParams.get("tab")
  const activeTab = onEventRoot ? (isEventTab(tabParam) ? tabParam : "details") : null
  // The guided tour looks for [data-tour=...]; only tag these when the expanded sidebar is what's on screen.
  const tagForTour = state === "expanded" && !isMobile
  const allowed = (permission: string) => permissionsLoading || can(permission)
  const help = tabHelp as Record<string, { blurb: string } | undefined>

  return (
    <SidebarMenuSub className="mr-0 mt-1 gap-0.5 pr-0">
      <SidebarMenuSubItem>
        <SidebarMenuSubButton asChild size="md" isActive={false} className="h-auto py-1.5">
          <Link href={`/admin/events/${eventId}`} onClick={() => isMobile && setOpenMobile(false)}>
            {event ? (
              <EventAvatar event={event} className="size-6 rounded-md border-0" />
            ) : (
              <span className="size-6 shrink-0 animate-pulse rounded-md bg-sidebar-accent" />
            )}
            <span className="truncate font-semibold text-sidebar-accent-foreground">
              {event?.name ?? "Loading event…"}
            </span>
          </Link>
        </SidebarMenuSubButton>
      </SidebarMenuSubItem>

      {EVENT_SECTION_GROUPS.map((group) => {
        const sections = group.sections.filter((s) => allowed(s.permission))
        if (sections.length === 0) return null
        return (
          <li key={group.label} className="list-none">
            <p className="px-2 pb-1 pt-3.5 font-display text-[15px] font-bold leading-none tracking-tight text-sidebar-accent-foreground">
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
                      onClick={() => isMobile && setOpenMobile(false)}
                    >
                      <s.icon />
                      <span>{s.label}</span>
                    </Link>
                  </SidebarMenuSubButton>
                </SidebarMenuSubItem>
              ))}
            </ul>
          </li>
        )
      })}
    </SidebarMenuSub>
  )
}
