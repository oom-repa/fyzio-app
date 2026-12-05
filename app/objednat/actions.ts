"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { db } from "@/lib/db";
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

  const channel = (await cookies()).get(CHANNEL_COOKIE)?.value || "direct";

  await db()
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
    });

  redirect("/hotovo");
}
