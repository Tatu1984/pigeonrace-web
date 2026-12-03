import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { approvedInventory } from "@/lib/entry-filters";
import { auth } from "@/lib/auth";
import { headers } from "next/headers";
import { eventVisibilityFilter } from "@/lib/visibility";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ eventId: string }> }
) {
  try {
    const { eventId: eventIdParam } = await params;
    const eventId = parseInt(eventIdParam);

    if (isNaN(eventId)) {
      return NextResponse.json({ error: "Invalid event ID" }, { status: 400 });
    }

    // Private events only for registered breeders and staff (same rule as event lists).
    const session = await auth.api.getSession({ headers: await headers() });
    const visibility = await eventVisibilityFilter(session?.user?.id, session?.user?.role);
    const event = await prisma.event.findFirst({
      where: { AND: [{ id: eventId }, visibility] },
      include: {
        eventType: true,
        createdBy: { select: { name: true } }, // public: organizer name only, no email/ssn
        seasons: {
          include: {
            feeScheme: {
              include: {
                birdFeeItems: { orderBy: { birdNo: "asc" } },
                raceTypeFees: { include: { raceType: true } },
              },
            },
            finalPrize: {
              include: {
                prizeSchemeItems: { orderBy: [{ fromPosition: "asc" }] },
              },
            },
            bettingScheme: true,
            races: {
              include: { raceType: true },
              orderBy: { startTime: "asc" },
            },
          },
        },
        _count: {
          select: {
            seasons: true,
          },
        },
      },
    });

    if (!event) {
      return NextResponse.json(
        { error: "Event not found" },
        { status: 404 }
      );
    }

    // find active season to count birds via seasonId
    const activeSeason = event.seasons.find((s) => s.isActive) ?? event.seasons[0];
    const birdCount = activeSeason
      ? await prisma.eventInventoryItem.count({
          where: { eventInventory: { seasonId: activeSeason.id, ...approvedInventory }, deletedAt: null },
        })
      : 0;

    const raceCount = event.seasons.reduce((acc, s) => acc + (s.races?.length ?? 0), 0);

    return NextResponse.json({
      // Races now live under seasons; the public event page (Results tab) reads
      // event.races, so expose the current season's races there.
      event: { ...event, races: activeSeason?.races ?? [] },
      stats: {
        breeders: event._count.seasons,
        birds: birdCount,
        races: raceCount,
      },
    });
  } catch (error) {
    console.error("Error fetching event details:", error);
    return NextResponse.json(
      { error: "Failed to fetch event details" },
      { status: 500 }
    );
  }
}
