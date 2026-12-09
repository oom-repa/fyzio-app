import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import type { DemoAccount } from "./demo-account.ts";

/**
 * Idempotentní založení demo účtu v Neon Auth (Managed Better Auth). Volá se při buildu
 * (scripts/demo-accounts.mjs) a pojistně při prvním přihlášení demo účtu (app/api/auth).
 *
 * Postup:
 * 1. Podívá se do schématu `neon_auth` (stejná databáze jako DATABASE_URL), jestli účet existuje.
 * 2. Neexistuje → oficiální registrace `POST <NEON_AUTH_BASE_URL>/sign-up/email` s hlavičkou
 *    Origin z trusted domains (heslo zahashuje Neon Auth, proběhne i webhook user.before_create).
 * 3. Účet označí jako ověřený (`emailVerified`), kdyby Neon Auth ověření e-mailu vyžadoval,
 *    a srovná zobrazované jméno účtu s `name` z lib/demo-account.ts.
 * 4. Pokud heslo účtu neodpovídá `DEMO_PASSWORD` (třeba se env změnilo), přepíše hash
 *    ve formátu Better Auth (scrypt N=16384, r=16, p=1, 64 B, `salt:klíč` v hex).
 * Když schéma `neon_auth` není čitelné, zkusí aspoň registraci přes API.
 */

export type Query = (sql: string, params?: unknown[]) => Promise<{ rows: Record<string, unknown>[] }>;

export type ProvisionOptions = {
  account: Pick<DemoAccount, "email" | "name">;
  password: string;
  authBaseUrl: string;
  /** Origin povolený v Neon Auth → trusted domains (adresa appky). */
  origin: string;
  query: Query;
  fetch?: typeof fetch;
};

export type ProvisionResult = "existuje" | "založen" | "opraven" | "chyba";

// --- Heslo ve formátu Better Auth (@better-auth/utils/password) ---
const SCRYPT = { N: 16384, r: 16, p: 1, dkLen: 64 };

function scryptKey(password: string, salt: string): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(
      password.normalize("NFKC"),
      salt,
      SCRYPT.dkLen,
      { N: SCRYPT.N, r: SCRYPT.r, p: SCRYPT.p, maxmem: 128 * SCRYPT.N * SCRYPT.r * 2 },
      (err, key) => (err ? reject(err) : resolve(key)),
    );
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${(await scryptKey(password, salt)).toString("hex")}`;
}

export async function verifyPassword(hash: string, password: string) {
  const [salt, key] = hash.split(":");
  if (!salt || !key) return false;
  const actual = Buffer.from((await scryptKey(password, salt)).toString("hex"));
  const expected = Buffer.from(key);
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

/** Adresa appky pro hlavičku Origin při volání Neon Auth z buildu. */
export function appOrigin(env: Record<string, string | undefined>) {
  const host = env.VERCEL_PROJECT_PRODUCTION_URL || env.VERCEL_URL;
  return host ? `https://${host}` : "http://localhost:3000";
}

type DbUser = { id: string; name: string | null; emailVerified: boolean; password: string | null };

async function findUser(query: Query, email: string): Promise<DbUser | undefined> {
  const { rows } = await query(
    `SELECT u.id, u.name, u."emailVerified", a.password
       FROM neon_auth."user" u
       LEFT JOIN neon_auth.account a ON a."userId" = u.id AND a."providerId" = 'credential'
      WHERE lower(u.email) = $1
      LIMIT 1`,
    [email],
  );
  return rows[0] as DbUser | undefined;
}

async function signUp(opts: ProvisionOptions) {
  const doFetch = opts.fetch ?? fetch;
  const res = await doFetch(`${opts.authBaseUrl.replace(/\/+$/, "")}/sign-up/email`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Origin: opts.origin },
    body: JSON.stringify({ email: opts.account.email, password: opts.password, name: opts.account.name }),
  });
  if (res.ok) return { ok: true, detail: "" };
  const detail = await res.text().catch(() => "");
  // Účet už existuje (souběh build × přihlášení) – to je v pořádku.
  return { ok: /USER_ALREADY_EXISTS|already exists/i.test(detail), detail: `HTTP ${res.status} ${detail}`.trim() };
}

export async function ensureDemoAccount(opts: ProvisionOptions): Promise<{ result: ProvisionResult; detail?: string }> {
  const email = opts.account.email.toLowerCase();

  let user: DbUser | undefined;
  let dbReadable = true;
  try {
    user = await findUser(opts.query, email);
  } catch (error) {
    dbReadable = false;
    console.warn(`demo účty: schéma neon_auth nejde číst (${(error as Error).message}), jen registrace přes API`);
  }

  let result: ProvisionResult = "existuje";
  if (!user) {
    const signUpResult = await signUp(opts);
    if (!signUpResult.ok) return { result: "chyba", detail: `registrace ${email}: ${signUpResult.detail}` };
    if (!dbReadable) return { result: "založen" };
    user = await findUser(opts.query, email);
    if (!user) return { result: "chyba", detail: `${email} po registraci v neon_auth chybí` };
    result = "založen";
  }

  if (!user.emailVerified) {
    await opts.query(`UPDATE neon_auth."user" SET "emailVerified" = true, "updatedAt" = now() WHERE id = $1`, [user.id]);
  }

  if (user.name !== opts.account.name) {
    await opts.query(`UPDATE neon_auth."user" SET name = $2, "updatedAt" = now() WHERE id = $1`, [user.id, opts.account.name]);
    if (result === "existuje") result = "opraven";
  }

  if (!user.password || !(await verifyPassword(user.password, opts.password))) {
    const hash = await hashPassword(opts.password);
    if (user.password) {
      await opts.query(
        `UPDATE neon_auth.account SET password = $2, "updatedAt" = now() WHERE "userId" = $1 AND "providerId" = 'credential'`,
        [user.id, hash],
      );
    } else {
      await opts.query(
        `INSERT INTO neon_auth.account (id, "accountId", "providerId", "userId", password, "createdAt", "updatedAt")
         VALUES (gen_random_uuid(), $1, 'credential', $2, $3, now(), now())`,
        [user.id, user.id, hash],
      );
    }
    if (result === "existuje") result = "opraven";
  }
  return { result };
}
