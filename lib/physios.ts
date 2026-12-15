import { asc, desc, eq } from "drizzle-orm";
import { db } from "./db";
import { FALLBACK_PHYSIOS, isMissingTable } from "./physio-format";
import { physios, type Physio } from "./schema";

// Fyzioterapeuti z databáze. Dokud na prostředí neproběhla migrace 003_physios.sql
// (preview deploye databázi nemění), vrací záložní seznam ukázkových jmen.

/** Jména aktivních fyzioterapeutů pro přiřazení k objednávce. */
export async function activePhysioNames(): Promise<string[]> {
  try {
    const rows = await db()
      .select({ name: physios.name })
      .from(physios)
      .where(eq(physios.status, "aktivni"))
      .orderBy(asc(physios.name));
    return rows.map((r) => r.name);
  } catch (error) {
    if (isMissingTable(error)) return FALLBACK_PHYSIOS;
    throw error;
  }
}

/** Všichni fyzioterapeuti a přihlášky (nejnovější první); `available` = false, když tabulka zatím chybí. */
export async function listPhysios(): Promise<{ rows: Physio[]; available: boolean }> {
  try {
    return { rows: await db().select().from(physios).orderBy(desc(physios.createdAt)), available: true };
  } catch (error) {
    if (isMissingTable(error)) return { rows: [], available: false };
    throw error;
  }
}
