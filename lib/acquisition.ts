// Akvizice podle kanálu: návštěvy → poptávky → proběhlé a cena získání zákazníka (CAC).
// Čistá logika nad souhrnem z lib/metrics.ts; databáze je v lib/acquisition-db.ts.

export type Acquisition = { visits: Record<string, number>; costs: Record<string, number>; cacLimit: number | null };
type Totals = { channel: string; total: number; done: number };

/** Doplní ke kanálům návštěvy, konverzi, náklad a CAC; přidá i kanály, ze kterých zatím nikdo neobjednal. */
export function withAcquisition<T extends Totals>(channels: T[], acquisition: Acquisition, empty: Omit<T, "channel">) {
  const known = new Set(channels.map((c) => c.channel));
  const extra = [...new Set([...Object.keys(acquisition.visits), ...Object.keys(acquisition.costs)])].filter((c) => !known.has(c));
  const rows = [...channels, ...extra.map((channel) => ({ ...empty, channel }) as T)];
  return rows.map((row) => {
    const visits = acquisition.visits[row.channel] ?? 0;
    const cost = acquisition.costs[row.channel] ?? 0;
    const cac = cost > 0 && row.done > 0 ? Math.round(cost / row.done) : null;
    return {
      ...row,
      visits,
      cost,
      cac,
      // Poptávky mohly přijít dřív, než se návštěvy začaly počítat; přes 100 % je údaj k ničemu.
      visitConversion: visits > 0 && row.total <= visits ? row.total / visits : null,
      underLimit: cac == null || acquisition.cacLimit == null ? null : cac <= acquisition.cacLimit,
    };
  });
}

/** Částka z formuláře v celých Kč; prázdné, záporné nebo nesmyslné = null. */
export function parseAmount(value: unknown): number | null {
  const text = String(value ?? "").replace(/\s/g, "").replace(",", ".");
  const n = Math.round(Number(text));
  return text && Number.isFinite(n) && n >= 0 && n <= 100_000_000 ? n : null;
}
