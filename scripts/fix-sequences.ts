// Moves each autoincrement sequence past the table's highest id (never backwards).
// Needed because seed data was inserted with explicit ids, leaving sequences at 1.
import { prisma } from "../src/lib/prisma";
const T: [string, string][] = [
  ["Events", "ID_EVENT"], ["Seasons", "id"], ["Race", "ID_RACE"], ["RaceStation", "id"], ["Birds", "ID_BIRD"],
  ["EventInventory", "ID_EVENT_INVENTORY"], ["EventInventoryItem", "ID_EVENT_INVENTORY_ITEM"], ["RaceItem", "ID_RACE_ITEM"],
  ["EventMessages", "ID_EVENT_MESSAGE"], ["Breeders", "ID_BREEDER"],
];
async function main() {
  for (const [t, c] of T) {
    const cnt = await prisma.$queryRawUnsafe<{ n: bigint }[]>(`SELECT COUNT(*) AS n FROM "${t}"`);
    if (cnt[0].n === BigInt(0)) {
      console.log(t.padEnd(20), "empty, sequence left as is");
      continue;
    }
    const r = await prisma.$queryRawUnsafe<{ v: bigint | null }[]>(
      `SELECT setval(pg_get_serial_sequence('"${t}"', '${c}'),
                     GREATEST((SELECT COALESCE(MAX("${c}"), 0) FROM "${t}"),
                              (SELECT COALESCE(last_value, 0) FROM pg_sequences
                                 WHERE sequencename = replace(split_part(pg_get_serial_sequence('"${t}"', '${c}'), '.', 2), '"', ''))),
                     (SELECT COUNT(*) FROM "${t}") > 0) AS v`
    );
    console.log(t.padEnd(20), "sequence now at", r[0].v?.toString());
  }
}
main().finally(() => prisma.$disconnect?.());
