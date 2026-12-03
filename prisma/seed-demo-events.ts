/**
 * Adds three demo events end to end (event → season → stations → races →
 * registrations → birds → race entries → results → organiser messages):
 *   - 2027 Desert Sun One Loft Classic  (open, training tosses flown)
 *   - 2025 Gulf Coast Classic           (closed, full season)
 *   - 2025 Rocky Mountain Derby         (closed, full season)
 * Fictional names. Refuses to run if any of these events already exist.
 *
 *   npx tsx prisma/seed-demo-events.ts
 */
import { prisma } from "../src/lib/prisma";
import { RaceItemStatus, RaceStatus } from "../src/generated/prisma/enums";

type Station = { name: string; lat: number; lng: number; miles: number };
type RaceCfg = { name: string; type: "A" | "T"; station: string; date: string; weather: string; temp: string; wind: string };
type EventCfg = {
  name: string;
  shortName: string;
  open: boolean;
  eventDate: string;
  endDate: string;
  loft: { address: string; lat: number; lng: number };
  description: string;
  season: { name: string; start: string; end: string; active: boolean };
  bandYear: string;
  stations: Station[];
  races: RaceCfg[];
  breederIds: number[];
  messages: { title: string | null; body: string; daysAgo: number; pinned?: boolean }[];
};

const EVENTS: EventCfg[] = [
  {
    name: "2027 Desert Sun One Loft Classic",
    shortName: "DSOLC 2027",
    open: true,
    eventDate: "2027-01-23T15:00:00Z",
    endDate: "2027-03-27T23:00:00Z",
    loft: { address: "Henderson, NV", lat: 36.0395, lng: -114.9817 },
    description:
      "A desert one-loft race with a $50,000 guaranteed final. Perches are open for the 2027 season; young birds are trained over the Mojave from November.",
    season: { name: "2027 Season", start: "2026-10-01T00:00:00Z", end: "2027-04-30T00:00:00Z", active: true },
    bandYear: "AU26",
    stations: [
      { name: "Loft (Henderson, NV)", lat: 36.0395, lng: -114.9817, miles: 1 },
      { name: "Primm, NV", lat: 35.6106, lng: -115.389, miles: 37 },
      { name: "Baker, CA", lat: 35.2652, lng: -116.0753, miles: 81 },
    ],
    races: [
      { name: "Loft Fly", type: "T", station: "Loft (Henderson, NV)", date: "2026-11-08T16:00:00Z", weather: "Clear", temp: "18", wind: "Calm" },
      { name: "Training # 1", type: "T", station: "Primm, NV", date: "2026-11-15T15:30:00Z", weather: "Sunny", temp: "16", wind: "N 6mph" },
      { name: "Training # 2", type: "T", station: "Baker, CA", date: "2026-11-24T15:30:00Z", weather: "Sunny", temp: "15", wind: "NW 9mph" },
    ],
    breederIds: [1, 2, 3, 4, 6],
    messages: [
      {
        title: "Perches still open",
        body: "<p>Registration for the <strong>2027 Desert Sun One Loft Classic</strong> is open.</p><ul><li>Perch fee: $150 per bird</li><li>Final race: 27 March 2027</li><li>Guaranteed final prize pool: $50,000</li></ul><p>Register your birds from the event page.</p>",
        daysAgo: 6,
        pinned: true,
      },
      {
        title: "Training # 2 results",
        body: "<p>All birds home from Baker, CA (81 miles) in good time. Results are posted on the event page. Next toss is planned for early December, weather permitting.</p>",
        daysAgo: 1,
      },
    ],
  },
  {
    name: "2025 Gulf Coast Classic",
    shortName: "GCC 2025",
    open: false,
    eventDate: "2025-09-06T13:00:00Z",
    endDate: "2025-11-15T23:00:00Z",
    loft: { address: "Pensacola, FL", lat: 30.4213, lng: -87.2169 },
    description: "Gulf coast one-loft race flown from Alabama and Mississippi release points. The 2025 season is complete; final results are posted.",
    season: { name: "2025 Season", start: "2025-03-01T00:00:00Z", end: "2025-11-30T00:00:00Z", active: true },
    bandYear: "AU25",
    stations: [
      { name: "Loft (Pensacola, FL)", lat: 30.4213, lng: -87.2169, miles: 1 },
      { name: "Atmore, AL", lat: 31.0238, lng: -87.4939, miles: 44 },
      { name: "Evergreen, AL", lat: 31.4335, lng: -86.9566, miles: 72 },
      { name: "Hattiesburg, MS", lat: 31.3271, lng: -89.2903, miles: 137 },
      { name: "Meridian, MS", lat: 32.3643, lng: -88.7037, miles: 165 },
    ],
    races: [
      { name: "Loft Fly", type: "T", station: "Loft (Pensacola, FL)", date: "2025-08-02T13:00:00Z", weather: "Humid", temp: "31", wind: "S 5mph" },
      { name: "Training # 1", type: "T", station: "Atmore, AL", date: "2025-08-16T12:30:00Z", weather: "Partly Cloudy", temp: "29", wind: "SW 7mph" },
      { name: "Hot Spot # 1", type: "A", station: "Evergreen, AL", date: "2025-09-06T12:30:00Z", weather: "Sunny", temp: "28", wind: "S 8mph" },
      { name: "Hot Spot # 2", type: "A", station: "Hattiesburg, MS", date: "2025-09-27T12:00:00Z", weather: "Clear", temp: "26", wind: "SE 6mph" },
      { name: "Semi Final", type: "A", station: "Hattiesburg, MS", date: "2025-10-18T12:00:00Z", weather: "Sunny", temp: "24", wind: "E 5mph" },
      { name: "Final Race", type: "A", station: "Meridian, MS", date: "2025-11-15T12:30:00Z", weather: "Clear", temp: "19", wind: "NE 7mph" },
    ],
    breederIds: [1, 2, 3, 4],
    messages: [
      {
        title: "Final race results",
        body: "<p>Congratulations to every fancier who flew the <strong>2025 Gulf Coast Classic</strong>. The Final from Meridian, MS (165 miles) is complete and full results and prize money are posted on the event page.</p><p>Thank you for a great season.</p>",
        daysAgo: 18,
      },
    ],
  },
  {
    name: "2025 Rocky Mountain Derby",
    shortName: "RMD 2025",
    open: false,
    eventDate: "2025-08-23T14:00:00Z",
    endDate: "2025-10-25T23:00:00Z",
    loft: { address: "Colorado Springs, CO", lat: 38.8339, lng: -104.8214 },
    description: "High-altitude one-loft derby flown along the Front Range. The 2025 season is complete; final results are posted.",
    season: { name: "2025 Season", start: "2025-03-01T00:00:00Z", end: "2025-10-31T00:00:00Z", active: true },
    bandYear: "AU25",
    stations: [
      { name: "Loft (Colorado Springs, CO)", lat: 38.8339, lng: -104.8214, miles: 1 },
      { name: "Pueblo, CO", lat: 38.2544, lng: -104.6091, miles: 41 },
      { name: "Walsenburg, CO", lat: 37.6242, lng: -104.7803, miles: 84 },
      { name: "Trinidad, CO", lat: 37.1695, lng: -104.5005, miles: 116 },
      { name: "Raton, NM", lat: 36.9034, lng: -104.4392, miles: 135 },
    ],
    races: [
      { name: "Loft Fly", type: "T", station: "Loft (Colorado Springs, CO)", date: "2025-07-12T14:00:00Z", weather: "Sunny", temp: "27", wind: "Calm" },
      { name: "Training # 1", type: "T", station: "Pueblo, CO", date: "2025-07-26T13:30:00Z", weather: "Clear", temp: "25", wind: "S 6mph" },
      { name: "Hot Spot # 1", type: "A", station: "Walsenburg, CO", date: "2025-08-23T13:30:00Z", weather: "Partly Cloudy", temp: "24", wind: "SW 9mph" },
      { name: "Hot Spot # 2", type: "A", station: "Trinidad, CO", date: "2025-09-13T13:00:00Z", weather: "Sunny", temp: "21", wind: "S 7mph" },
      { name: "Semi Final", type: "A", station: "Trinidad, CO", date: "2025-10-04T13:00:00Z", weather: "Clear", temp: "17", wind: "SW 5mph" },
      { name: "Final Race", type: "A", station: "Raton, NM", date: "2025-10-25T13:30:00Z", weather: "Clear", temp: "12", wind: "W 10mph" },
    ],
    breederIds: [1, 2, 3, 4],
    messages: [
      {
        title: "Season wrap-up",
        body: "<p>The <strong>2025 Rocky Mountain Derby</strong> Final from Raton, NM (135 miles) is in the books. Full results, averages and prize money are on the event page.</p>",
        daysAgo: 35,
      },
    ],
  },
];

const COLORS = ["BC", "BB", "WF", "CH", "GRZ", "RC"];

async function main() {
  const existing = await prisma.event.findMany({ where: { name: { in: EVENTS.map((e) => e.name) } }, select: { name: true } });
  if (existing.length) {
    console.log("Already seeded, nothing done:", existing.map((e) => e.name).join(", "));
    return;
  }
  const raceTypes = await prisma.raceType.findMany({ where: { name: { in: ["A", "T"] } } });
  const typeId = (n: "A" | "T") => raceTypes.find((t) => t.name === n)?.id ?? null;
  const author = await prisma.user.findFirst({ where: { role: "SUPERADMIN" }, select: { id: true } });
  if (!author) throw new Error("No SUPERADMIN user to author messages");

  for (const cfg of EVENTS) {
    const event = await prisma.event.create({
      data: {
        name: cfg.name,
        shortName: cfg.shortName,
        isOpen: cfg.open ? 1 : 0,
        eventDate: new Date(cfg.eventDate),
        endDate: new Date(cfg.endDate),
        latitude: cfg.loft.lat,
        longitude: cfg.loft.lng,
        locationAddress: cfg.loft.address,
        description: cfg.description,
      },
    });
    const season = await prisma.season.create({
      data: {
        name: cfg.season.name,
        startDate: new Date(cfg.season.start),
        endDate: new Date(cfg.season.end),
        isActive: cfg.season.active,
        eventId: event.id,
      },
    });
    const stations = new Map<string, { id: number; miles: number }>();
    for (const st of cfg.stations) {
      const s = await prisma.raceStation.create({
        data: { seasonId: season.id, name: st.name, miles: st.miles, km: +(st.miles * 1.609344).toFixed(2), latitude: st.lat, longitude: st.lng },
      });
      stations.set(st.name, { id: s.id, miles: st.miles });
    }

    // Registrations + birds (3 per breeder)
    const entries: { invItemId: number; breederIdx: number; birdIdx: number }[] = [];
    for (let bi = 0; bi < cfg.breederIds.length; bi++) {
      const breederId = cfg.breederIds[bi];
      const breeder = await prisma.breeder.findUnique({ where: { id: breederId }, select: { lastName: true } });
      if (!breeder) continue;
      const inv = await prisma.eventInventory.create({
        data: { seasonId: season.id, breederId, signInDate: new Date(cfg.season.start) },
      });
      const code = (breeder.lastName ?? "LOFT").slice(0, 4).toUpperCase();
      for (let bj = 0; bj < 3; bj++) {
        const num = 100 + event.id * 50 + bi * 10 + bj;
        const bird = await prisma.bird.create({
          data: {
            band: `${num}-${cfg.bandYear}-${code}`,
            band1: String(num),
            band2: cfg.bandYear,
            band3: code,
            band4: String(num),
            birdName: `${breeder.lastName ?? "Loft"} ${num}`,
            color: COLORS[(bi + bj) % COLORS.length],
            sex: (bi + bj) % 2 === 0 ? 1 : 2,
            isActive: 1,
            breederId,
            rfid: `RF${event.id}${String(bi).padStart(2, "0")}${bj}`,
          },
        });
        const item = await prisma.eventInventoryItem.create({
          data: { birdId: bird.id, eventInventoryId: inv.id, arrivalDate: new Date(cfg.season.start) },
        });
        entries.push({ invItemId: item.id, breederIdx: bi, birdIdx: bj });
      }
    }

    // Races + entries + results (all flown)
    let raceCount = 0;
    for (let ri = 0; ri < cfg.races.length; ri++) {
      const rc = cfg.races[ri];
      const st = stations.get(rc.station)!;
      const start = new Date(rc.date);
      const distYards = st.miles * 1760;
      const arrivals = entries
        .map((e, idx) => {
          const ypm = 1150 + ((idx * 41 + ri * 97 + event.id * 13) % 650); // 1150–1800 YPM
          return { ...e, arrivalMs: start.getTime() + (distYards / ypm) * 60000 };
        })
        .sort((a, b) => a.arrivalMs - b.arrivalMs);
      const end = new Date(arrivals[arrivals.length - 1].arrivalMs + 30 * 60000);
      const race = await prisma.race.create({
        data: {
          seasonId: season.id,
          name: rc.name,
          description: rc.name,
          distance: st.miles,
          raceTypeId: typeId(rc.type),
          raceStationId: st.id,
          startTime: start,
          endTime: end,
          status: RaceStatus.ENDED,
          isClosed: 1,
          location: rc.station.replace(/^Loft \((.*)\)$/, "$1"),
          weather: rc.weather,
          temperature: rc.temp,
          wind: rc.wind,
          arrivalWeather: rc.weather,
          arrivalTemperature: rc.temp,
          arrivalWind: rc.wind,
        },
      });
      for (let pos = 0; pos < arrivals.length; pos++) {
        const a = arrivals[pos];
        const item = await prisma.raceItem.create({
          data: { raceId: race.id, inventoryItemId: a.invItemId, status: RaceItemStatus.ARRIVED },
        });
        await prisma.raceItemResult.create({
          data: {
            raceItemId: item.id,
            arrivalTime: new Date(a.arrivalMs),
            birdPosition: pos + 1,
            prizeValue: rc.type === "A" && pos < 5 ? (5 - pos) * (rc.name === "Final Race" ? 1000 : 150) : 0,
          },
        });
      }
      raceCount++;
    }

    for (const m of cfg.messages) {
      const at = new Date(Date.now() - m.daysAgo * 86400000);
      await prisma.eventMessage.create({
        data: { seasonId: season.id, authorId: author.id, title: m.title, body: m.body, isPinned: !!m.pinned, mediaUrls: [], createdAt: at },
      });
    }

    console.log(
      `+ ${cfg.name} (#${event.id}, ${cfg.open ? "open" : "closed"}): season #${season.id}, ${stations.size} stations, ${raceCount} races, ${entries.length} birds, ${cfg.messages.length} message(s)`
    );
  }
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect?.());
