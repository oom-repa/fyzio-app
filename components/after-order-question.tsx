"use client";

import { useEffect, useState } from "react";
import { AFTER_ORDER_QUESTION, RATING_LABELS, ratingEmoji, type Rating } from "@/lib/feedback-format";
import { sendFeedback, trackErrors } from "./feedback-client";

const SEEN_KEY = "fyzio_after_order_question";

/**
 * Jedna otázka po odeslání objednávky (hypotéza: lidé platí za rychlost).
 * Palec + nepovinná věta, nejvýš jednou za návštěvu, jde zavřít.
 */
export function AfterOrderQuestion() {
  const [visible, setVisible] = useState(false);
  const [rating, setRating] = useState<Rating | null>(null);
  const [message, setMessage] = useState("");
  const [sent, setSent] = useState(false);

  useEffect(() => {
    trackErrors();
    if (sessionStorage.getItem(SEEN_KEY)) return;
    sessionStorage.setItem(SEEN_KEY, "1");
    // eslint-disable-next-line react-hooks/set-state-in-effect -- sessionStorage je jen v prohlížeči
    setVisible(true);
  }, []);

  if (!visible) return null;

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!rating && !message.trim()) return;
    try {
      await sendFeedback({ kind: "otazka", rating: rating ?? undefined, message });
    } catch {
      // happy path: nepovinná otázka nesmí obtěžovat chybou
    }
    setSent(true);
  }

  return (
    <div className="card relative mx-auto mt-12 max-w-md p-5 text-left">
      <button
        type="button"
        onClick={() => setVisible(false)}
        className="absolute top-3 right-4 text-muted hover:text-ink"
        aria-label="Zavřít"
      >
        ✕
      </button>
      {sent ? (
        <p className="text-sm">Díky za odpověď, hodně nám pomůže.</p>
      ) : (
        <form onSubmit={submit} className="space-y-3">
          <p className="pr-6 font-semibold">{AFTER_ORDER_QUESTION}</p>
          <div className="flex flex-wrap gap-2">
            {(["nahoru", "dolu"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRating(r)}
                className={`rounded-full border px-3 py-1.5 text-sm ${rating === r ? "border-ink bg-ink text-white" : "border-line"}`}
              >
                {ratingEmoji(r)} {RATING_LABELS[r]}
              </button>
            ))}
          </div>
          <input
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Např. do pátku, za termín do 48 h bych dal/a až … (nepovinné)"
            className="input text-sm"
          />
          <button className="btn">Odeslat</button>
        </form>
      )}
    </div>
  );
}
