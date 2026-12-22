// Ukázkové návštěvy a náklady na kanály (vymyšlená čísla), ať tabulka CAC v demu není prázdná.

type Query = (sql: string, params?: unknown[]) => Promise<{ rows: unknown[] }>;

/** Kanál, návštěvy za den a náklad celkem v Kč (0 = kanál zdarma). */
export const DEMO_CHANNELS: readonly (readonly [string, number, number])[] = [
  ["fb", 9, 2600],
  ["ig", 7, 2200],
  ["google", 8, 4100],
  ["letak", 3, 1800],
  ["direct", 5, 0],
];

/** Smaže návštěvy, náklady i hranici a nahraje ukázková čísla za posledních 30 dní. Bez migrace nic nedělá. */
export async function resetDemoAcquisition(query: Query, { onlyEmpty = false } = {}) {
  const { rows } = await query("SELECT to_regclass('public.channel_visits') IS NOT NULL AS ready");
  if (!(rows[0] as { ready: boolean }).ready) return;
  if (onlyEmpty && (await query("SELECT 1 FROM channel_costs LIMIT 1")).rows.length) return;

  const channels = DEMO_CHANNELS.map((c) => c[0]);
  await query("DELETE FROM channel_visits");
  await query("DELETE FROM channel_costs");
  await query("DELETE FROM acquisition_settings");
  await query(
    `INSERT INTO channel_visits (day, channel, visits)
     SELECT (now() AT TIME ZONE 'Europe/Prague')::date - d, c.channel, c.per_day
     FROM unnest($1::text[], $2::int[]) AS c(channel, per_day), generate_series(0, 29) AS d`,
    [channels, DEMO_CHANNELS.map((c) => c[1])],
  );
  await query("INSERT INTO channel_costs (channel, cost) SELECT * FROM unnest($1::text[], $2::int[]) AS c(channel, cost) WHERE cost > 0", [
    channels,
    DEMO_CHANNELS.map((c) => c[2]),
  ]);
  await query("INSERT INTO acquisition_settings (cac_limit) VALUES (1500)");
}
