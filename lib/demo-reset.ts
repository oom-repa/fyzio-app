import { DEMO_ACCOUNTS, DEMO_LEAD_ID_PREFIX } from "./demo-account.ts";
import { ensureDemoAccount, type Query } from "./demo-provision.ts";
import { DEMO_SEED, type SeedTable } from "./demo-seed.ts";

/**
 * „Přegenerovat demo data“: smaže objednávky, přihlášky fyzioterapeutů a odpovědi na otázku
 * po objednávce (včetně všeho, co vzniklo při zkoušení dema) a nahraje výchozí sadu z lib/demo-seed.ts
 * s daty relativními k dnešku. Hlášení z tlačítka „Zpětná vazba“ (chyba / nápad / dojem) zůstávají.
 * Vše v jedné transakci; tabulky, které na prostředí ještě nejsou (chybí migrace), přeskočí.
 */
export async function resetDemoData(query: Query) {
  const { rows } = await query(
    `SELECT to_regclass('public.leads') IS NOT NULL AS leads,
            to_regclass('public.feedback') IS NOT NULL AS feedback,
            to_regclass('public.physios') IS NOT NULL AS physios`,
  );
  const exists = rows[0] as Record<SeedTable, boolean>;

  await query("BEGIN");
  try {
    if (exists.feedback) {
      await query(`DELETE FROM feedback WHERE kind = 'otazka' OR lead_id IS NOT NULL OR id::text LIKE $1`, [`${DEMO_LEAD_ID_PREFIX}%`]);
    }
    if (exists.leads) await query("DELETE FROM leads");
    if (exists.physios) await query("DELETE FROM physios");
    for (const part of DEMO_SEED) if (exists[part.table]) await query(part.sql);
    await query("COMMIT");
  } catch (error) {
    await query("ROLLBACK").catch(() => {});
    throw error;
  }
  return { skipped: (Object.keys(exists) as SeedTable[]).filter((t) => !exists[t]) };
}

/** Demo účty pro všechny role: založí chybějící, opraví jméno, heslo a ověření e-mailu. */
export async function resetDemoAccounts(opts: { password?: string; authBaseUrl?: string; origin: string; query: Query }) {
  if (!opts.password || !opts.authBaseUrl) return ["demo účty: chybí DEMO_PASSWORD nebo NEON_AUTH_BASE_URL"];
  const problems: string[] = [];
  for (const account of DEMO_ACCOUNTS) {
    const { result, detail } = await ensureDemoAccount({
      account,
      password: opts.password,
      authBaseUrl: opts.authBaseUrl,
      origin: opts.origin,
      query: opts.query,
    }).catch((error: Error) => ({ result: "chyba" as const, detail: error.message }));
    if (result === "chyba") problems.push(`${account.login}: ${detail ?? "chyba"}`);
  }
  return problems;
}
