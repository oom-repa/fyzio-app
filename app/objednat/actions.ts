"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
import { LAST_LEAD_COOKIE } from "@/lib/feedback-format";
import { CHANNEL_COOKIE, PRODUCT_IDS, URGENCY_IDS, type ProductId, type Urgency } from "@/lib/products";
import { leads } from "@/lib/schema";

const REQUIRED = ["name", "email", "phone", "problemDescription", "durationOfIssue", "locationArea", "preferredTimes"] as const;

/** Veřejný formulář: uloží poptávku včetně kanálu z cookie a přesměruje na potvrzení. */
export async function submitLead(_prev: string | null, form: FormData): Promise<string | null> {
  const value = (key: string) => String(form.get(key) ?? "").trim();

  const product = value("product") as ProductId;
  const urgency = value("urgency") as Urgency;
  if (!PRODUCT_IDS.includes(product)) return "Vyberte prosím službu.";
  if (!URGENCY_IDS.includes(urgency)) return "Vyberte prosím, jak akutní potíže jsou.";
  if (REQUIRED.some((key) => !value(key))) return "Vyplňte prosím všechna povinná pole.";
  if (!value("email").includes("@")) return "Zkontrolujte prosím e-mail.";
  if (value("consent") !== "ano") return "Bez souhlasu se zpracováním údajů poptávku nemůžeme přijmout.";

  const jar = await cookies();
  const channel = jar.get(CHANNEL_COOKIE)?.value || "direct";

  const [lead] = await db()
    .insert(leads)
    .values({
      product,
      urgency,
      channel,
      name: value("name"),
      email: value("email"),
      phone: value("phone"),
      problemDescription: value("problemDescription"),
      durationOfIssue: value("durationOfIssue"),
      locationArea: value("locationArea"),
      preferredTimes: value("preferredTimes"),
    })
    .returning({ id: leads.id });

  // Odpověď na otázku o rychlosti a ceně na /hotovo se přiřadí k této objednávce.
  jar.set(LAST_LEAD_COOKIE, lead.id, { maxAge: 60 * 60 * 24, httpOnly: true, sameSite: "lax", path: "/" });

  redirect("/hotovo");
}
