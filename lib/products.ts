// Nabídka, stavy, číselníky a kanály na jednom místě – texty i ceny se mění jen tady.

export const PRODUCTS = {
  sezeni: {
    name: "Fyzio sezení",
    price: 1200,
    duration: "60 min",
    tagline: "Osobní terapie s fyzioterapeutem, ještě tento týden.",
    description:
      "Fyzioterapeut/ka vyšetří, kde je problém, ošetří ho a ukáže vám cviky na doma. U něj v praxi, nebo u vás – podle domluvy.",
    points: ["Vyšetření a ošetření", "Cviky na doma na míru", "U terapeuta nebo u vás"],
  },
  balicek: {
    name: "Balíček 5 sezení",
    price: 5500,
    duration: "5 × 60 min",
    tagline: "Pro dlouhodobější potíže a návrat do formy.",
    description:
      "Jedno sezení většinou nestačí. Balíček navazuje na první terapii a vede vás až k tomu, aby bolest nepřicházela zpátky.",
    points: ["Pět sezení po 60 minutách", "Průběžná kontrola pokroku", "Výhodnější než jednotlivě"],
  },
} as const;

export type ProductId = keyof typeof PRODUCTS;
export const PRODUCT_IDS = Object.keys(PRODUCTS) as ProductId[];

export const STATUSES = {
  nova: "Nová",
  kontaktovano: "Kontaktováno",
  domluveno: "Domluveno",
  probehlo: "Proběhlo",
  zruseno: "Zrušeno",
  no_show: "Nedostavil se",
} as const;

export type Status = keyof typeof STATUSES;
export const STATUS_IDS = Object.keys(STATUSES) as Status[];

export const URGENCIES = {
  akutni: "Akutní",
  chronicke: "Chronické",
  prevence: "Prevence",
} as const;

export type Urgency = keyof typeof URGENCIES;
export const URGENCY_IDS = Object.keys(URGENCIES) as Urgency[];

export const DURATIONS = ["Pár dní", "1–4 týdny", "1–6 měsíců", "Déle než půl roku"];

// Fyzioterapeuti v pilotu (fiktivní jména) – admin je přiřazuje k leadům.
export const PHYSIOS = ["Mgr. Klára Pohybová", "Bc. Tomáš Páteřný"];

export const CHANNEL_COOKIE = "fyzio_channel";

export function formatPrice(czk: number) {
  return `${czk.toLocaleString("cs-CZ")} Kč`;
}

/** Kanál z URL: `ref`, jinak `utm_source`, jinak `utm_campaign`; null, když nic. */
export function channelFromParams(params: URLSearchParams): string | null {
  for (const key of ["ref", "utm_source", "utm_campaign"]) {
    const value = params.get(key)?.trim().toLowerCase().slice(0, 64);
    if (value) return value;
  }
  return null;
}
