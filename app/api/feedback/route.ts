import { NextResponse } from "next/server";
import { saveFeedback } from "@/lib/feedback";
import { AFTER_ORDER_QUESTION, clean, FEEDBACK_KINDS, type FeedbackKind } from "@/lib/feedback-format";

/** Zpětná vazba z panelu i z otázky po odeslání objednávky. Veřejné, ukládá server. */
export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

  const kind = String(body.kind) as FeedbackKind;
  if (!(kind in FEEDBACK_KINDS)) return NextResponse.json({ error: "Neznámý typ" }, { status: 400 });
  const rating = body.rating === "nahoru" || body.rating === "dolu" ? body.rating : null;
  const message = clean(body.message);
  if (!message && !rating) return NextResponse.json({ error: "Prázdná zpětná vazba" }, { status: 400 });

  await saveFeedback({
    kind,
    // Znění otázky je dané kódem, z prohlížeče se nebere.
    question: kind === "otazka" ? AFTER_ORDER_QUESTION : null,
    rating,
    message,
    who: clean(body.who, 120),
    pageUrl: clean(body.pageUrl, 500),
    userAgent: clean(request.headers.get("user-agent"), 300),
    viewport: clean(body.viewport, 40),
    lastError: clean(body.lastError, 1000),
  });

  return NextResponse.json({ ok: true });
}
