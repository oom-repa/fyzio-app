"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { PHYSIOS, STATUS_IDS, type Status } from "@/lib/products";
import { leads } from "@/lib/schema";

/** Úprava leadu adminem: stav, fyzioterapeut, poznámka, spokojenost, koupil balíček. */
export async function updateLead(form: FormData) {
  await requireUser(); // zápis jen pro přihlášeného admina

  const status = String(form.get("status")) as Status;
  if (!STATUS_IDS.includes(status)) throw new Error("Neznámý stav");

  const physio = String(form.get("assignedPhysio") ?? "");
  const satisfaction = Number(form.get("satisfaction")) || null;
  const bought = String(form.get("boughtPackage"));

  await db()
    .update(leads)
    .set({
      status,
      assignedPhysio: PHYSIOS.includes(physio) ? physio : null,
      notes: String(form.get("notes") ?? "").trim() || null,
      satisfaction: satisfaction && Math.min(10, Math.max(1, Math.round(satisfaction))),
      boughtPackage: bought === "ano" ? true : bought === "ne" ? false : null,
    })
    .where(eq(leads.id, String(form.get("id"))));

  revalidatePath("/admin");
}
