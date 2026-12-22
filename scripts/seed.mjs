// Nahraje výchozí ukázková data z lib/demo-seed.ts (fiktivní, idempotentně přes ON CONFLICT DO NOTHING).
// Běží automaticky při buildu po migracích (vercel-build); na Vercelu jen při produkčním buildu.
// Smazání a nové nahrání dělá tlačítko „Přegenerovat demo data“ (lib/demo-reset.ts).
import pg from "pg";
import { resetDemoAcquisition } from "../lib/acquisition-demo.ts";
import { DEMO_SEED } from "../lib/demo-seed.ts";

if (process.env.VERCEL_ENV && process.env.VERCEL_ENV !== "production") {
  console.log(`seed: přeskočeno (VERCEL_ENV=${process.env.VERCEL_ENV})`);
  process.exit(0);
}

const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
await client.connect();
for (const part of DEMO_SEED) await client.query(part.sql);
await resetDemoAcquisition((sql, params) => client.query(sql, params), { onlyEmpty: true });
await client.end();
console.log("seed: hotovo");
