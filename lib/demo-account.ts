/**
 * Demo účty pro zájemce – jeden pro každou roli. Na přihlašovací stránce se zadá jméno
 * `demo1`, `demo2` a heslo „demo“. Neon Auth chce e-mail a heslo aspoň 8 znaků, proto
 * server (app/api/auth/[...path]/route.ts) dvojici přeloží na skutečný demo účet:
 * skrytý technický e-mail (uživatel ho nevidí ani nezadává) a heslo z env `DEMO_PASSWORD`.
 * Účty se zakládají samy (lib/demo-provision.ts): při buildu a pojistně při prvním přihlášení.
 * Role demo účtu je pevně daná jeho e-mailem, změnit ji nejde.
 */
export const DEMO_PASSWORD_INPUT = "demo";

export type DemoAccount = {
  /** Přihlašovací jméno zobrazené na stránce přihlášení. */
  login: string;
  /** Další jména pro tentýž účet (zpětná kompatibilita), na stránce se neukazují. */
  aliases?: string[];
  /** Skrytý technický e-mail účtu v Neon Auth. */
  email: string;
  role: "fyzioterapeut" | "provozovatel";
  label: string;
  description: string;
  /** Jméno fyzioterapeuta z PHYSIOS (lib/products.ts) – vidí jen objednávky přiřazené jemu. */
  physio?: string;
};

// Pořadí: demo1 = hlavní přihlašovaný uživatel (fyzioterapeut), poslední číslo = provozovatel.
// Klient se nepřihlašuje (objednávka na /objednat je bez účtu), proto nemá číslo.
// E-maily jsou ty, pod kterými demo účty v Neon Auth už mohly vzniknout.
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    login: "demo1",
    email: "demo-fyzio@fyzio-app-demo.cz",
    role: "fyzioterapeut",
    label: "fyzioterapeut",
    description: "Jen objednávky přiřazené fyzioterapeutce Mgr. Kláře Pohybové.",
    physio: "Mgr. Klára Pohybová",
  },
  {
    login: "demo2",
    aliases: ["demo"],
    email: "demo@fyzio-app-demo.cz",
    role: "provozovatel",
    label: "provozovatel",
    description: "Administrace: všechny objednávky, kanály a metriky.",
  },
];

/** Demo účet provozovatele (admin). */
export const DEMO_ADMIN = DEMO_ACCOUNTS.find((a) => a.role === "provozovatel")!;
export const DEMO_EMAIL = DEMO_ADMIN.email;

/** Demo účet podle e-mailu, nebo undefined. */
export function demoAccountByEmail(email: string | null | undefined) {
  const address = (email ?? "").trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.email === address);
}

/** Demo účet podle přihlašovacího jména (`demo1`, `demo2`, alias `demo`), nebo undefined. */
export function demoAccountByLogin(login: string | null | undefined) {
  const name = (login ?? "").trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.login === name || a.aliases?.includes(name));
}

/** `demoN` / `demo` (i alias `demo` / `demo`) → e-mail demo účtu a `demoPassword`; bez `demoPassword` nebo jinak beze změny. */
export function resolveDemoLogin(email: string, password: string, demoPassword: string | undefined) {
  const account = demoAccountByLogin(email);
  if (demoPassword && account && password === DEMO_PASSWORD_INPUT) {
    return { email: account.email, password: demoPassword };
  }
  return { email, password };
}

/** Ukázkové objednávky ze seed.sql mají id s tímto prefixem; ostatní jsou skutečné. */
export const DEMO_LEAD_ID_PREFIX = "00000000-0000-4000-8000-";

export function isDemoLead(id: string) {
  return id.toLowerCase().startsWith(DEMO_LEAD_ID_PREFIX);
}

/**
 * Smí uživatel měnit objednávku? Demo účty jsou veřejný přístup: skutečné (nedemo)
 * objednávky jen čtou, upravovat smí jen ukázková data ze seedu.
 */
export function canEditLead(userEmail: string | null | undefined, leadId: string) {
  return !demoAccountByEmail(userEmail) || isDemoLead(leadId);
}
