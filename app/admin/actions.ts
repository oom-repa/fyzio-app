"use server";

import { and, eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireStaff } from "@/lib/auth";
import { db } from "@/lib/db";
import { PHYSIOS, STATUS_IDS, type Status } from "@/lib/products";
import { leads } from "@/lib/schema";

/**
 * Úprava leadu: stav, fyzioterapeut, poznámka, spokojenost, koupil balíček.
 * Fyzioterapeut upravuje jen své objednávky a přiřazení měnit nemůže.
 */
export async function updateLead(form: FormData) {
  const { physio } = await requireStaff();

  const status = String(form.get("status")) as Status;
  if (!STATUS_IDS.includes(status)) throw new Error("Neznámý stav");

  const assigned = String(form.get("assignedPhysio") ?? "");
  const satisfaction = Number(form.get("satisfaction")) || null;
  const bought = String(form.get("boughtPackage"));

  await db()
    .update(leads)
    .set({
      status,
      ...(physio ? {} : { assignedPhysio: PHYSIOS.includes(assigned) ? assigned : null }),
      notes: String(form.get("notes") ?? "").trim() || null,
      satisfaction: satisfaction && Math.min(10, Math.max(1, Math.round(satisfaction))),
      boughtPackage: bought === "ano" ? true : bought === "ne" ? false : null,
    })
    .where(and(eq(leads.id, String(form.get("id"))), physio ? eq(leads.assignedPhysio, physio) : undefined));

  revalidatePath("/admin");
}
