// Fyzioterapeuti (strana nabídky): stavy, varianty platby a souhrn přihlášek – čisté funkce bez DB.

export const PHYSIO_STATUSES = {
  prihlaska: "Nová přihláška",
  aktivni: "Aktivní – přiřazuje se k objednávkám",
  odmitnuto: "Odmítnuto",
} as const;

export type PhysioStatus = keyof typeof PHYSIO_STATUSES;
export const PHYSIO_STATUS_IDS = Object.keys(PHYSIO_STATUSES) as PhysioStatus[];

// Varianty platby, na které se ptáme v přihlášce. Konkrétní částky záměrně nikde v kódu nejsou:
// terapeut sám napíše, kolik by mu dávalo smysl platit (pole willing_to_pay).
export const PAYMENT_PREFERENCES = {
  za_klienta: {
    label: "Poplatek za předaného klienta",
    text: "Platíte jen za klienta, který se k vám opravdu objedná. Žádný klient, žádný poplatek.",
  },
  pausal: {
    label: "Měsíční paušál",
    text: "Pevná měsíční částka, za kterou dostáváte objednávky ze svého okolí bez dalších poplatků.",
  },
  nevim: {
    label: "Zatím nevím",
    text: "Nejdřív si to chci vyzkoušet a pak se rozhodnout.",
  },
} as const;

export type PaymentPreference = keyof typeof PAYMENT_PREFERENCES;
export const PAYMENT_PREFERENCE_IDS = Object.keys(PAYMENT_PREFERENCES) as PaymentPreference[];

// Ukázkoví fyzioterapeuti pilotu (fiktivní jména). V databázi jsou v seedu; tenhle seznam je jen
// záloha, než na prostředí proběhne migrace 003_physios.sql (např. preview deploy).
export const FALLBACK_PHYSIOS = ["Mgr. Klára Pohybová", "Bc. Tomáš Páteřný"];

type PhysioForSummary = { status: string; paymentPreference: string; capacityPerWeek: number | null };

/** Souhrn přihlášek pro administraci: počet, aktivní, kapacita a rozpad podle preferované platby. */
export function summarizePhysios(physios: PhysioForSummary[]) {
  const byPreference = Object.fromEntries(PAYMENT_PREFERENCE_IDS.map((id) => [id, 0])) as Record<PaymentPreference, number>;
  for (const p of physios) {
    if (p.paymentPreference in byPreference) byPreference[p.paymentPreference as PaymentPreference]++;
  }
  const active = physios.filter((p) => p.status === "aktivni");
  return {
    total: physios.length,
    newApplications: physios.filter((p) => p.status === "prihlaska").length,
    active: active.length,
    activeCapacity: active.reduce((sum, p) => sum + (p.capacityPerWeek ?? 0), 0),
    byPreference,
  };
}

/** Chyba Postgresu „tabulka neexistuje“ (migrace na tomhle prostředí ještě neproběhla). */
export function isMissingTable(error: unknown) {
  const e = error as { code?: string; cause?: { code?: string } } | null;
  return e?.code === "42P01" || e?.cause?.code === "42P01";
}
