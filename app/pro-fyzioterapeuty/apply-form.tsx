"use client";

import { useActionState } from "react";
import { PAYMENT_PREFERENCES, PAYMENT_PREFERENCE_IDS } from "@/lib/physio-format";
import { applyAsPhysio } from "./actions";

export function ApplyForm() {
  const [state, formAction, pending] = useActionState(applyAsPhysio, null);

  if (state?.ok) {
    return (
      <div className="card mt-8 p-6">
        <p className="font-semibold">Přihláška odeslaná</p>
        <p className="mt-1 text-muted">{state.message}</p>
      </div>
    );
  }

  return (
    <form action={formAction} className="mt-8 space-y-6">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Jméno a příjmení (s titulem)" name="name" autoComplete="name" className="sm:col-span-2" />
        <Field label="E-mail" name="email" type="email" autoComplete="email" />
        <Field label="Telefon" name="phone" type="tel" autoComplete="tel" />
        <Field label="Kde působíte" name="location" placeholder="např. Praha 5 a okolí, i u klientů doma" />
        <Field
          label="Kolik nových klientů týdně zvládnete"
          name="capacityPerWeek"
          type="number"
          min={1}
          max={100}
          required={false}
          placeholder="např. 4"
        />
      </div>

      <fieldset>
        <legend className="label">Jaká varianta platby by vám vyhovovala?</legend>
        <div className="grid gap-3 sm:grid-cols-3">
          {PAYMENT_PREFERENCE_IDS.map((id) => (
            <label key={id} className="card choice flex cursor-pointer gap-3 p-4">
              <input type="radio" name="paymentPreference" value={id} required className="mt-1 accent-accent" />
              <span>
                <span className="block font-semibold">{PAYMENT_PREFERENCES[id].label}</span>
                <span className="block text-sm text-muted">{PAYMENT_PREFERENCES[id].text}</span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div>
        <label htmlFor="willingToPay" className="label">
          Kolik by vám dávalo smysl za to platit? <span className="font-normal text-muted">(nepovinné)</span>
        </label>
        <input
          id="willingToPay"
          name="willingToPay"
          placeholder="Částka za klienta nebo za měsíc, vlastními slovy"
          className="input"
        />
      </div>

      <div>
        <label htmlFor="note" className="label">
          Poznámka <span className="font-normal text-muted">(nepovinné)</span>
        </label>
        <textarea id="note" name="note" rows={3} placeholder="Specializace, jazyky, kdy máte volno…" className="input" />
      </div>

      {state && !state.ok && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{state.message}</p>}

      <div className="space-y-3">
        <button disabled={pending} className="btn-primary w-full sm:w-auto">
          {pending ? "Odesílám…" : "Chci klienty"}
        </button>
        <p className="text-sm text-muted">Přihláška je nezávazná, nic se neplatí. Ozveme se a domluvíme podrobnosti.</p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  className,
  required = true,
  ...props
}: { label: string; name: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input id={name} name={name} required={required} className="input" {...props} />
    </div>
  );
}
