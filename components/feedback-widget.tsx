"use client";

import { useEffect, useRef, useState } from "react";
import { FEEDBACK_KINDS, PANEL_KINDS, type FeedbackKind } from "@/lib/feedback-format";
import { sendFeedback, trackErrors } from "./feedback-client";

/** Plovoucí tlačítko „Zpětná vazba“ na každé stránce, i pro nepřihlášené. */
export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [kind, setKind] = useState<FeedbackKind>("chyba");
  const [message, setMessage] = useState("");
  const [who, setWho] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const [error, setError] = useState("");

  useEffect(trackErrors, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (!message.trim()) return;
    setState("sending");
    try {
      await sendFeedback({ kind, message, who });
      setState("sent");
      setMessage("");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Odeslání se nepovedlo, zkuste to prosím znovu.");
      setState("error");
    }
  }

  return (
    <div className="fixed right-4 bottom-4 z-50 flex flex-col items-end gap-3 print:hidden">
      {open && (
        <form onSubmit={submit} className="card w-[min(22rem,calc(100vw-2rem))] space-y-3 p-4 shadow-xl">
          <div className="flex items-center justify-between">
            <p className="font-semibold">Zpětná vazba</p>
            <button type="button" onClick={() => setOpen(false)} className="text-muted hover:text-ink" aria-label="Zavřít">
              ✕
            </button>
          </div>
          {state === "sent" ? (
            <div className="space-y-3 text-sm">
              <p>Díky, dorazilo to. Každou zprávu čteme.</p>
              <button type="button" className="btn" onClick={() => setState("idle")}>
                Napsat další
              </button>
            </div>
          ) : (
            <>
              <div className="flex gap-2">
                {PANEL_KINDS.map((k) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setKind(k)}
                    className={`rounded-full border px-3 py-1 text-sm ${kind === k ? "border-ink bg-ink text-white" : "border-line"}`}
                  >
                    {FEEDBACK_KINDS[k]}
                  </button>
                ))}
              </div>
              <div className="relative">
                <textarea
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={4}
                  required
                  placeholder={kind === "chyba" ? "Co nefunguje?" : kind === "napad" ? "Co vám chybí?" : "Jak to na vás působí?"}
                  className="input pr-10 text-sm"
                />
                <Dictation onText={(t) => setMessage((m) => (m ? `${m} ${t}` : t))} />
              </div>
              <input
                value={who}
                onChange={(e) => setWho(e.target.value)}
                placeholder="Kdo jste? (nepovinné)"
                className="input text-sm"
              />
              {state === "error" && <p className="text-sm text-red-700">{error}</p>}
              <button disabled={state === "sending"} className="btn-primary w-full py-2.5">
                {state === "sending" ? "Odesílám…" : "Odeslat"}
              </button>
              <p className="text-xs text-muted">Přiložíme adresu stránky, prohlížeč a technické údaje o chybě.</p>
            </>
          )}
        </form>
      )}
      <button onClick={() => setOpen((o) => !o)} className="btn-primary px-4 py-2.5 shadow-lg">
        Zpětná vazba
      </button>
    </div>
  );
}

type Recognition = {
  lang: string;
  interimResults: boolean;
  onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void;
  onend: () => void;
  start: () => void;
  stop: () => void;
};

/** Diktování přes Web Speech API; kde ho prohlížeč nemá, tlačítko se neukáže. */
function Dictation({ onText }: { onText: (text: string) => void }) {
  const [supported, setSupported] = useState(false);
  const [active, setActive] = useState(false);
  const recognition = useRef<Recognition | null>(null);

  useEffect(() => {
    const w = window as unknown as Record<string, (new () => Recognition) | undefined>;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- dostupnost API jde zjistit až v prohlížeči
    setSupported(Boolean(w.SpeechRecognition ?? w.webkitSpeechRecognition));
  }, []);

  if (!supported) return null;

  function toggle() {
    if (active) return recognition.current?.stop();
    const w = window as unknown as Record<string, new () => Recognition>;
    const r = new (w.SpeechRecognition ?? w.webkitSpeechRecognition)();
    r.lang = "cs-CZ";
    r.interimResults = false;
    r.onresult = (e) => onText(Array.from(e.results, (res) => res[0].transcript).join(" "));
    r.onend = () => setActive(false);
    recognition.current = r;
    r.start();
    setActive(true);
  }

  return (
    <button
      type="button"
      onClick={toggle}
      title={active ? "Zastavit diktování" : "Diktovat"}
      aria-label={active ? "Zastavit diktování" : "Diktovat"}
      className={`absolute top-2 right-2 rounded-full p-1.5 text-sm ${active ? "bg-red-600 text-white" : "text-muted hover:text-ink"}`}
    >
      🎤
    </button>
  );
}
