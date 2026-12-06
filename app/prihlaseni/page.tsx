"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

// Přihlášení jen pro admina; registrace je v Neon Auth vypnutá, účet zakládá správce.
export default function SignInPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  // onSubmit místo `action`: React po akci formulář vyprázdní a po špatném hesle by zmizel i e-mail.
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setError("");
    try {
      // @neon/auth při špatném hesle výjimku vyhazuje, jindy ji vrací v `error`.
      // „demo“ / „demo“ přeloží na demo účet server (lib/demo-account.ts).
      const { error } = await authClient.signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (error) throw error;
      window.location.replace("/admin");
    } catch {
      setError("Špatný e-mail nebo heslo");
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="mx-auto flex max-w-sm flex-col gap-4 px-5 py-20">
      <p className="eyebrow">Administrace</p>
      <h1 className="font-serif text-3xl tracking-tight">Přihlášení</h1>
      <div>
        <label htmlFor="email" className="label">
          E-mail
        </label>
        <input id="email" name="email" type="text" inputMode="email" autoCapitalize="none" required autoComplete="username" className="input" />
      </div>
      <div>
        <label htmlFor="password" className="label">
          Heslo
        </label>
        <input id="password" name="password" type="password" required autoComplete="current-password" className="input" />
      </div>
      <p className="text-sm text-muted">Vyzkoušení: jméno demo, heslo demo</p>
      {error && <p className="text-sm text-red-700">{error}</p>}
      <button disabled={pending} className="btn-primary">
        {pending ? "Přihlašuji…" : "Přihlásit"}
      </button>
    </form>
  );
}
