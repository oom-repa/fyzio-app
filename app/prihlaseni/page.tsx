"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { DEMO_ACCOUNTS, DEMO_PASSWORD_INPUT } from "@/lib/demo-account";

// Přihlášení do administrace; demo účty (fyzioterapeutka.klara, provozovatel) se zakládají samy, viz lib/demo-account.ts.
export default function SignInPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function signIn(email: string, password: string) {
    setPending(true);
    setError("");
    try {
      // @neon/auth při špatném hesle výjimku vyhazuje, jindy ji vrací v `error`.
      // Demo jména („fyzioterapeutka.klara“, „provozovatel“) s heslem „demo“ přeloží na demo účty server (lib/demo-account.ts).
      const { error } = await authClient.signIn.email({ email, password });
      if (error) throw error;
      window.location.replace("/admin");
    } catch {
      setError("Špatný e-mail nebo heslo");
      setPending(false);
    }
  }

  // onSubmit místo `action`: React po akci formulář vyprázdní a po špatném hesle by zmizel i e-mail.
  function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    signIn(String(form.get("email")), String(form.get("password")));
  }

  return (
    <div className="mx-auto max-w-sm px-5 py-20">
      <section>
        <p className="eyebrow">Demo</p>
        <h1 className="mt-2 font-serif text-3xl tracking-tight">Vyzkoušejte demo</h1>
        <p className="mt-1 text-sm text-muted">
          Každá role má vlastní účet s fiktivními daty. Jméno je u tlačítka, heslo je vždy „{DEMO_PASSWORD_INPUT}“.{" "}
          <a href="/o-demu" className="underline hover:text-ink">
            Co v demu funguje a jak ho předvést
          </a>
        </p>
        <ul className="mt-4 space-y-3">
          {DEMO_ACCOUNTS.map((a) => (
            <li key={a.login}>
              <button
                type="button"
                disabled={pending}
                onClick={() => signIn(a.login, DEMO_PASSWORD_INPUT)}
                className="btn w-full"
              >
                Vyzkoušet jako {a.label}
              </button>
              <p className="mt-1 text-xs text-muted">
                <strong>
                  {a.label} – {a.login}
                </strong>{" "}
                · {a.description}
              </p>
            </li>
          ))}
          <li>
            <a href="/objednat" className="btn w-full text-center">
              Vyzkoušet jako klient
            </a>
            <p className="mt-1 text-xs text-muted">
              <strong>bez přihlášení – klient</strong> · Vyplňte objednávku sezení.
            </p>
          </li>
        </ul>
      </section>
      <form onSubmit={submit} className="mt-10 flex flex-col gap-4 border-t border-line pt-6">
        <h2 className="font-semibold">Přihlášení jménem a heslem</h2>
        <div>
          <label htmlFor="email" className="label">
            E-mail nebo jméno
          </label>
          <input id="email" name="email" type="text" inputMode="email" autoCapitalize="none" required autoComplete="username" className="input" />
        </div>
        <div>
          <label htmlFor="password" className="label">
            Heslo
          </label>
          <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
        </div>
        {error && <p className="text-sm text-red-700">{error}</p>}
        <button disabled={pending} className="btn-primary">
          {pending ? "Přihlašuji…" : "Přihlásit"}
        </button>
      </form>
    </div>
  );
}
