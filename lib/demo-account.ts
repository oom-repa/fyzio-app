/**
 * Demo účty pro zájemce – jeden pro každou roli. Na přihlašovací stránce se zadá
 * personalizované jméno (role + křestní jméno, např. `fyzioterapeutka.klara`) a heslo „demo“.
 * Neon Auth chce e-mail a heslo aspoň 8 znaků, proto
 * server (app/api/auth/[...path]/route.ts) dvojici přeloží na skutečný demo účet:
 * skrytý technický e-mail (uživatel ho nevidí ani nezadává) a heslo z env `DEMO_PASSWORD`.
 * Účty se zakládají samy (lib/demo-provision.ts): při buildu a pojistně při prvním přihlášení.
 * Role demo účtu je pevně daná jeho e-mailem, změnit ji nejde.
 */
export const DEMO_PASSWORD_INPUT = "demo";

export type DemoAccount = {
  /** Přihlašovací jméno zobrazené na stránce přihlášení: role + křestní jméno, malá písmena bez diakritiky. */
  login: string;
  /** Další jména pro tentýž účet (zpětná kompatibilita: `demoN`, `demo`), na stránce se neukazují. */
  aliases?: string[];
  /** Skrytý technický e-mail účtu v Neon Auth. */
  email: string;
  role: "fyzioterapeut" | "provozovatel";
  /** Zobrazované jméno v appce (a jméno účtu v Neon Auth). */
  name: string;
  /** Role a křestní jméno pro tlačítko „Vyzkoušet jako …“. */
  label: string;
  description: string;
  /** Jméno fyzioterapeuta z tabulky physios (ukázkový v seedu) – vidí jen objednávky přiřazené jemu. */
  physio?: string;
};

// Pořadí: nejdřív hlavní přihlašovaný uživatel (fyzioterapeutka), poslední provozovatel.
// Klient se nepřihlašuje (objednávka na /objednat je bez účtu), proto účet nemá.
// E-maily jsou ty, pod kterými demo účty v Neon Auth už vznikly (účty se jen přejmenovaly).
export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    login: "fyzioterapeutka.klara",
    aliases: ["demo1"],
    email: "demo-fyzio@fyzio-app-demo.cz",
    role: "fyzioterapeut",
    name: "Mgr. Klára Pohybová",
    label: "Fyzioterapeutka Klára",
    description: "Mgr. Klára Pohybová: jen objednávky přiřazené jí.",
    physio: "Mgr. Klára Pohybová",
  },
  {
    login: "provozovatel",
    aliases: ["demo2", "demo"],
    email: "demo@fyzio-app-demo.cz",
    role: "provozovatel",
    name: "Provozovatel",
    label: "Provozovatel",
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

/** Demo účet podle přihlašovacího jména (`fyzioterapeutka.klara`, `provozovatel`, aliasy `demoN`, `demo`), nebo undefined. */
export function demoAccountByLogin(login: string | null | undefined) {
  const name = (login ?? "").trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.login === name || a.aliases?.includes(name));
}

/** Jméno demo účtu (i alias) / `demo` → e-mail demo účtu a `demoPassword`; bez `demoPassword` nebo jinak beze změny. */
/** Jméno přihlášeného uživatele pro zobrazení: u demo účtu jeho jméno, technický e-mail se neukazuje. */
export function displayName(email: string) {
  return demoAccountByEmail(email)?.name ?? email;
}

export function resolveDemoLogin(email: string, password: string, demoPassword: string | undefined) {
  const account = demoAccountByLogin(email);
  if (demoPassword && account && password === DEMO_PASSWORD_INPUT) {
    return { email: account.email, password: demoPassword };
  }
  return { email, password };
}

/** Ukázkové záznamy z lib/demo-seed.ts mají id s tímto prefixem; ostatní jsou skutečné. */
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
