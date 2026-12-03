// Read-only: lists autoincrement sequences with their current position.
import { prisma } from "../src/lib/prisma";
async function main() {
  const rows = await prisma.$queryRawUnsafe<{ sequencename: string; last_value: bigint | null }[]>(
    `SELECT sequencename, last_value FROM pg_sequences WHERE sequencename ~* '(^events_|^seasons_|^race_|^racestation_|^birds_|^eventinventory|^raceitem|^eventmessages_|^breeders_)' ORDER BY 1`
  );
  for (const r of rows) console.log(r.sequencename.padEnd(45), r.last_value?.toString() ?? "never used");
}
main().finally(() => prisma.$disconnect?.());
