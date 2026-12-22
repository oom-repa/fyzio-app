import { sql } from "drizzle-orm";
import type { Acquisition } from "./acquisition";
import { db } from "./db";
import { acquisitionSettings, channelCosts, channelVisits } from "./schema";

/** Započítá návštěvu úvodní stránky z kanálu (čítač po dnech, bez údajů o návštěvníkovi). */
export async function countVisit(channel: string) {
  await db()
    .insert(channelVisits)
    .values({ day: sql`(now() AT TIME ZONE 'Europe/Prague')::date`, channel, visits: 1 })
    .onConflictDoUpdate({ target: [channelVisits.day, channelVisits.channel], set: { visits: sql`${channelVisits.visits} + 1` } });
}

/** Návštěvy, náklady a hranice CAC; `available: false`, když na prostředí chybí migrace (preview). */
export async function loadAcquisition(): Promise<Acquisition & { available: boolean }> {
  try {
    const [visits, costs, [settings]] = await Promise.all([
      db()
        .select({ channel: channelVisits.channel, visits: sql<number>`sum(${channelVisits.visits})::int` })
        .from(channelVisits)
        .groupBy(channelVisits.channel),
      db().select().from(channelCosts),
      db().select().from(acquisitionSettings),
    ]);
    return {
      visits: Object.fromEntries(visits.map((v) => [v.channel, v.visits])),
      costs: Object.fromEntries(costs.map((c) => [c.channel, c.cost])),
      cacLimit: settings?.cacLimit ?? null,
      available: true,
    };
  } catch (error) {
    console.warn("Akvizice: tabulky nejsou k dispozici", error);
    return { visits: {}, costs: {}, cacLimit: null, available: false };
  }
}
