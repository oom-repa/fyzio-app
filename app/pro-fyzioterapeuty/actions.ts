"use server";

import { cookies } from "next/headers";
import { db } from "@/lib/db";
import { PAYMENT_PREFERENCE_IDS, isMissingTable, type PaymentPreference } from "@/lib/physio-format";
import { CHANNEL_COOKIE } from "@/lib/products";
import { physios } from "@/lib/schema";

export type ApplyState = { ok: boolean; message: string } | null;

const REQUIRED = ["name", "email", "phone", "location"] as const;

/** Veřejná přihláška fyzioterapeuta: uloží ji jako „Nová přihláška“ včetně kanálu z cookie. */
export async function applyAsPhysio(_prev: ApplyState, form: FormData): Promise<ApplyState> {
  const value = (key: string) => String(form.get(key) ?? "").trim();

  const paymentPreference = value("paymentPreference") as PaymentPreference;
  if (REQUIRED.some((key) => !value(key))) return { ok: false, message: "Vyplňte prosím jméno, kontakt a lokalitu." };
  if (!value("email").includes("@")) return { ok: false, message: "Zkontrolujte prosím e-mail." };
  if (!PAYMENT_PREFERENCE_IDS.includes(paymentPreference)) {
    return { ok: false, message: "Vyberte prosím, jaká varianta platby by vám vyhovovala." };
  }
  const capacity = Math.round(Number(value("capacityPerWeek")));

  const jar = await cookies();
  try {
    await db()
      .insert(physios)
      .values({
        name: value("name"),
        email: value("email"),
        phone: value("phone"),
        location: value("location"),
        capacityPerWeek: capacity > 0 ? Math.min(capacity, 100) : null,
        paymentPreference,
        willingToPay: value("willingToPay") || null,
        note: value("note") || null,
        channel: jar.get(CHANNEL_COOKIE)?.value || "direct",
      });
  } catch (error) {
    if (isMissingTable(error)) {
      return { ok: false, message: "Přihlášky se na tomhle prostředí zatím neukládají (chybí databázová migrace)." };
    }
    throw error;
  }

  return { ok: true, message: "Děkujeme, přihláška je odeslaná. Ozveme se vám telefonicky do několika dní." };
}
