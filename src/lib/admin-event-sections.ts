import {
  Settings2,
  Layers,
  MapPin,
  ScrollText,
  Users,
  Bird,
  Boxes,
  ShoppingBasket,
  Flag,
  Trophy,
  Gauge,
  History,
  CircleDollarSign,
  Calculator,
  AlertTriangle,
  Store,
  Megaphone,
  type LucideIcon,
} from "lucide-react";

/** One section of the admin event page. `value` is the ?tab= key and the guided-tour id. */
export interface EventSection {
  value: string;
  label: string;
  permission: string;
  icon: LucideIcon;
}

/** Sections of /admin/events/[eventId], grouped by job. Shared by the admin sidebar and the page. */
export const EVENT_SECTION_GROUPS: { label: string; sections: EventSection[] }[] = [
  {
    label: "Setup",
    sections: [
      { value: "details", label: "Details", permission: "events.view", icon: Settings2 },
      { value: "classes", label: "Classes", permission: "classes.view", icon: Layers },
      { value: "stations", label: "Stations", permission: "stations.view", icon: MapPin },
      { value: "content", label: "Rules", permission: "content.view", icon: ScrollText },
    ],
  },
  {
    label: "Entries",
    sections: [
      { value: "breeders", label: "Breeders", permission: "breeders.view", icon: Users },
      { value: "birds", label: "Birds", permission: "birds.view", icon: Bird },
      { value: "groups", label: "Groups", permission: "groups.view", icon: Boxes },
      { value: "baskets", label: "Baskets", permission: "baskets.view", icon: ShoppingBasket },
    ],
  },
  {
    label: "Racing",
    sections: [
      { value: "races", label: "Races", permission: "races.view", icon: Flag },
      { value: "result", label: "Result", permission: "races.view", icon: Trophy },
      { value: "averages", label: "Averages", permission: "races.view", icon: Gauge },
      { value: "history", label: "History", permission: "birds.view", icon: History },
    ],
  },
  {
    label: "Money",
    sections: [
      { value: "betting", label: "Betting", permission: "betting.view", icon: CircleDollarSign },
      { value: "accounting", label: "Accounting", permission: "accounting.view", icon: Calculator },
      { value: "defaulters", label: "Defaulters", permission: "payments.view", icon: AlertTriangle },
      { value: "store", label: "Store", permission: "store.view", icon: Store },
    ],
  },
  {
    label: "Comms",
    sections: [{ value: "messages", label: "Messages", permission: "messages.view", icon: Megaphone }],
  },
];

export const EVENT_SECTIONS = EVENT_SECTION_GROUPS.flatMap((g) => g.sections);

/** Tabs that exist on the page but have no menu entry (reached only by direct link). */
const HIDDEN_TABS = ["calcutta", "tournaments"];

export function isEventTab(value: string | null | undefined): value is string {
  return !!value && (EVENT_SECTIONS.some((s) => s.value === value) || HIDDEN_TABS.includes(value));
}

/** Matches /admin/events/123 and its sub-paths (races etc.); returns the event id. */
export function eventIdFromPath(pathname: string | null | undefined): string | null {
  return pathname?.match(/^\/admin\/events\/(\d+)/)?.[1] ?? null;
}
