// Založí (nebo opraví) demo účty z lib/demo-account.ts v Neon Auth – idempotentně, bez ruční registrace.
// Běží automaticky při buildu po migracích a seedu (vercel-build); na Vercelu jen při produkčním buildu.
// Build nikdy neshodí: co se nepovede, dožene pojistka při prvním přihlášení demo účtu (app/api/auth).
import pg from "pg";
import { DEMO_ACCOUNTS } from "../lib/demo-account.ts";
import { appOrigin, ensureDemoAccount } from "../lib/demo-provision.ts";

const env = process.env;
if (env.VERCEL_ENV && env.VERCEL_ENV !== "production") {
  console.log(`demo účty: přeskočeno (VERCEL_ENV=${env.VERCEL_ENV})`);
  process.exit(0);
}
if (!env.DEMO_PASSWORD || !env.NEON_AUTH_BASE_URL || !env.DATABASE_URL) {
  console.warn("demo účty: přeskočeno (chybí DEMO_PASSWORD, NEON_AUTH_BASE_URL nebo DATABASE_URL)");
  process.exit(0);
}

const client = new pg.Client({ connectionString: env.DATABASE_URL });
try {
  await client.connect();
  for (const account of DEMO_ACCOUNTS) {
    const { result, detail } = await ensureDemoAccount({
      account,
      password: env.DEMO_PASSWORD,
      authBaseUrl: env.NEON_AUTH_BASE_URL,
      origin: appOrigin(env),
      query: (sql, params) => client.query(sql, params),
    }).catch((error) => ({ result: "chyba", detail: error.message }));
    const log = result === "chyba" ? console.warn : console.log;
    log(`demo účty: ${account.login} (${account.role}) – ${result}${detail ? `: ${detail}` : ""}`);
  }
} catch (error) {
  console.warn(`demo účty: ${error.message}`);
} finally {
  await client.end().catch(() => {});
}
