import { cookies } from "next/headers";
import { countVisit } from "@/lib/acquisition-db";
import { CHANNEL_COOKIE } from "@/lib/products";

/** Návštěva úvodní stránky z kanálu v cookie (components/visit-counter.tsx). Chyba návštěvníka nezdržuje. */
export async function POST() {
  const channel = (await cookies()).get(CHANNEL_COOKIE)?.value.trim().slice(0, 64) || "direct";
  try {
    await countVisit(channel);
  } catch (error) {
    console.warn("Návštěva se nezapočítala", error);
  }
  return new Response(null, { status: 204 });
}
