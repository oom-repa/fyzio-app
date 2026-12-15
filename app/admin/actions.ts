"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { requireAdmin, requireStaff } from "@/lib/auth";
import { db, pool } from "@/lib/db";
import { resetDemoAccounts, resetDemoData } from "@/lib/demo-reset";
import { canEditLead } from "@/lib/demo-account";
import { PHYSIO_STATUS_IDS, type PhysioStatus } from "@/lib/physio-format";
import { activePhysioNames } from "@/lib/physios";
import { STATUS_IDS, type Status } from "@/lib/products";
import { leads, physios } from "@/lib/schema";

/**
 * Úprava leadu: stav, fyzioterapeut, poznámka, spokojenost, koupil balíček.
 * Fyzioterapeut upravuje jen své objednávky a přiřazení měnit nemůže.
 * Demo účty (veřejný přístup) smí měnit jen ukázkové objednávky ze seedu, skutečné jen čtou.
 */
export async function updateLead(form: FormData) {
  const { user, physio } = await requireStaff();
  const id = String(form.get("id"));
  if (!canEditLead(user.email, id)) throw new Error("Demo účet nemůže měnit skutečné objednávky");

  const status = String(form.get("status")) as Status;
  if (!STATUS_IDS.includes(status)) throw new Error("Neznámý stav");

  const assigned = String(form.get("assignedPhysio") ?? "");
  const satisfaction = Number(form.get("satisfaction")) || null;
  const bought = String(form.get("boughtPackage"));
  const physioNames = physio ? [] : await activePhysioNames();

  await db()
    .update(leads)
    .set({
      status,
      ...(physio ? {} : { assignedPhysio: physioNames.includes(assigned) ? assigned : null }),
      notes: String(form.get("notes") ?? "").trim() || null,
      satisfaction: satisfaction && Math.min(10, Math.max(1, Math.round(satisfaction))),
      boughtPackage: bought === "ano" ? true : bought === "ne" ? false : null,
    })
    .where(and(eq(leads.id, id), physio ? eq(leads.assignedPhysio, physio) : undefined));

  revalidatePath("/admin");
}

/** Přihláška fyzioterapeuta: stav (nová / aktivní / odmítnuto) a poznámka. Jen admin. */
export async function updatePhysio(form: FormData) {
  const user = await requireAdmin();
  const id = String(form.get("id"));
  if (!canEditLead(user.email, id)) throw new Error("Demo účet nemůže měnit skutečné přihlášky");

  const status = String(form.get("status")) as PhysioStatus;
  if (!PHYSIO_STATUS_IDS.includes(status)) throw new Error("Neznámý stav");

  await db()
    .update(physios)
    .set({ status, note: String(form.get("note") ?? "").trim() || null })
    .where(eq(physios.id, id));

  revalidatePath("/admin");
}

/**
 * „Přegenerovat demo data“: smaže objednávky, přihlášky a odpovědi po objednávce a nahraje výchozí sadu
 * (lib/demo-reset.ts), pak srovná demo účty všech rolí. Jen admin (i demo provozovatel).
 */
export async function resetDemo() {
  await requireAdmin();
  const client = await pool().connect();
  let problems: string[] = [];
  try {
    const query = (sql: string, params?: unknown[]) => client.query(sql, params);
    const { skipped } = await resetDemoData(query);
    if (skipped.length) problems.push(`chybí tabulky ${skipped.join(", ")} (migrace)`);
    const h = await headers();
    const host = h.get("x-forwarded-host") ?? h.get("host") ?? "localhost:3000";
    const proto = h.get("x-forwarded-proto") ?? (host.startsWith("localhost") ? "http" : "https");
    problems = problems.concat(
      await resetDemoAccounts({
        password: process.env.DEMO_PASSWORD,
        authBaseUrl: process.env.NEON_AUTH_BASE_URL,
        origin: `${proto}://${host}`,
        query,
      }),
    );
  } finally {
    client.release();
  }
  if (problems.length) console.warn(`přegenerování dema: ${problems.join("; ")}`);
  revalidatePath("/admin");
  redirect(problems.length ? "/admin?demo=castecne" : "/admin?demo=obnoveno");
}
