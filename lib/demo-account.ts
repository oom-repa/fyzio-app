/**
 * Demo účty pro zájemce – jeden pro každou roli. Na přihlašovací stránce se zadá krátké
 * jméno (`demo`, `demo-fyzio`) a heslo „demo“. Neon Auth chce e-mail a heslo aspoň 8 znaků,
 * proto server (app/api/auth/[...path]/route.ts) tuto dvojici přeloží na skutečný demo účet
 * s fiktivními daty. Heslo demo účtů je jen v env `DEMO_PASSWORD`, v kódu není.
 * Role demo účtu je pevně daná jeho e-mailem, změnit ji nejde.
 */
export const DEMO_PASSWORD_INPUT = "demo";

export type DemoAccount = {
  login: string;
  email: string;
  role: "provozovatel" | "fyzioterapeut";
  label: string;
  description: string;
  /** Jméno fyzioterapeuta z PHYSIOS (lib/products.ts) – vidí jen objednávky přiřazené jemu. */
  physio?: string;
};

export const DEMO_ACCOUNTS: DemoAccount[] = [
  {
    login: "demo",
    email: "demo@fyzio-app-demo.cz",
    role: "provozovatel",
    label: "provozovatel",
    description: "Administrace: všechny objednávky, kanály a metriky.",
  },
  {
    login: "demo-fyzio",
    email: "demo-fyzio@fyzio-app-demo.cz",
    role: "fyzioterapeut",
    label: "fyzioterapeut",
    description: "Jen objednávky přiřazené fyzioterapeutce Mgr. Kláře Pohybové.",
    physio: "Mgr. Klára Pohybová",
  },
];

export const DEMO_LOGIN = DEMO_ACCOUNTS[0].login;
export const DEMO_EMAIL = DEMO_ACCOUNTS[0].email;

/** Demo účet podle e-mailu, nebo undefined. */
export function demoAccountByEmail(email: string | null | undefined) {
  const address = (email ?? "").trim().toLowerCase();
  return DEMO_ACCOUNTS.find((a) => a.email === address);
}

/** `demo` / `demo` (a další demo jména) → e-mail demo účtu a `demoPassword`; bez `demoPassword` nebo jinak beze změny. */
export function resolveDemoLogin(email: string, password: string, demoPassword: string | undefined) {
  const login = email.trim().toLowerCase();
  const account = DEMO_ACCOUNTS.find((a) => a.login === login);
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
