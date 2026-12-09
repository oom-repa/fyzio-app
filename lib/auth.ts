import { createHash } from "node:crypto";
import { createNeonAuth } from "@neon/auth/next/server";
import { connection } from "next/server";
import { demoAccountByEmail } from "./demo-account";

// Tajemství pro cookies odvozujeme z DATABASE_URL, ať není potřeba další secret.
// Kdo zná DATABASE_URL, má stejně přístup ke všemu.
export function cookieSecret() {
  return createHash("sha256").update(`${process.env.DATABASE_URL}:cookie`).digest("base64");
}

let instance: ReturnType<typeof createNeonAuth> | undefined;

export function auth() {
  instance ??= createNeonAuth({
    baseUrl: process.env.NEON_AUTH_BASE_URL!,
    cookies: { secret: cookieSecret() },
  });
  return instance;
}

/** Přihlášený uživatel, nebo null. */
export async function currentUser() {
  await connection(); // stránky se sezením se vždy renderují na požádání
  const { data } = await auth().getSession();
  return data?.user ?? null;
}

/** Přihlášený uživatel; jinak vyhodí chybu (pro server actions a API). */
export async function requireUser() {
  const user = await currentUser();
  if (!user) throw new Error("Nepřihlášený uživatel");
  return user;
}

/** Admin = e-mail je v env ADMIN_EMAILS (čárkami oddělený seznam), nebo demo účet provozovatele. */
export function isAdmin(user: { email: string } | null) {
  if (!user?.email) return false;
  if (demoAccountByEmail(user.email)?.role === "provozovatel") return true;
  const admins = (process.env.ADMIN_EMAILS ?? "").split(",").map((e) => e.trim().toLowerCase());
  return admins.includes(user.email.toLowerCase());
}

/** Přihlášený admin; jinak vyhodí chybu (pro admin server actions a stránky). */
export async function requireAdmin() {
  const user = await requireUser();
  if (!isAdmin(user)) throw new Error("Jen pro admina");
  return user;
}

/**
 * Přístup do administrace: admin vidí vše (`physio` = null), demo fyzioterapeut
 * jen objednávky přiřazené jemu (`physio` = jeho jméno). Ostatní vyhodí chybu.
 */
export async function requireStaff() {
  const user = await requireUser();
  if (isAdmin(user)) return { user, physio: null };
  const physio = demoAccountByEmail(user.email)?.physio;
  if (physio) return { user, physio };
  throw new Error("Jen pro admina");
}
