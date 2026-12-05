"use client";

import { useState } from "react";
import { authClient } from "@/lib/auth-client";

// Přihlášení jen pro admina; registrace je v Neon Auth vypnutá, účet zakládá správce.
export default function SignInPage() {
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(form: FormData) {
    setPending(true);
    setError("");
    try {
      // @neon/auth při špatném hesle výjimku vyhazuje, jindy ji vrací v `error`.
      const { error } = await authClient.signIn.email({
        email: String(form.get("email")),
        password: String(form.get("password")),
      });
      if (error) throw error;
      window.location.href = "/admin";
    } catch {
      setError("Nesprávný e-mail nebo heslo.");
      setPending(false);
    }
  }

  return (
    <form action={submit} className="mx-auto flex max-w-sm flex-col gap-4 px-5 py-20">
      <p className="eyebrow">Administrace</p>
      <h1 className="font-serif text-3xl tracking-tight">Přihlášení</h1>
      <div>
        <label htmlFor="email" className="label">
          E-mail
        </label>
        <input id="email" name="email" type="email" required autoComplete="username" className="input" />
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
  );
}
