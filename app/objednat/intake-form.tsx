"use client";

import Link from "next/link";
import { useActionState } from "react";
import { DURATIONS, PRODUCTS, PRODUCT_IDS, URGENCIES, URGENCY_IDS, formatPrice, type ProductId } from "@/lib/products";
import { submitLead } from "./actions";

export function IntakeForm({ defaultProduct }: { defaultProduct: ProductId }) {
  const [error, formAction, pending] = useActionState(submitLead, null);

  return (
    <form action={formAction} className="mt-10 space-y-8">
      <fieldset>
        <legend className="label">Co si objednáváte?</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {PRODUCT_IDS.map((id) => (
            <label key={id} className="card choice flex cursor-pointer gap-3 p-4">
              <input type="radio" name="product" value={id} defaultChecked={id === defaultProduct} className="mt-1 accent-accent" />
              <span>
                <span className="block font-semibold">{PRODUCTS[id].name}</span>
                <span className="block text-sm text-muted">
                  {PRODUCTS[id].duration} · {formatPrice(PRODUCTS[id].price)}
                </span>
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Jméno a příjmení" name="name" autoComplete="name" className="sm:col-span-2" />
        <Field label="E-mail" name="email" type="email" autoComplete="email" />
        <Field label="Telefon" name="phone" type="tel" autoComplete="tel" />
      </div>

      <div>
        <label htmlFor="problemDescription" className="label">
          Co vás bolí
        </label>
        <textarea
          id="problemDescription"
          name="problemDescription"
          required
          rows={4}
          placeholder="Kde bolest cítíte, kdy se zhoršuje, co jste už zkoušeli. Stačí pár vět."
          className="input"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="durationOfIssue" className="label">
            Jak dlouho potíže trvají
          </label>
          <select id="durationOfIssue" name="durationOfIssue" required defaultValue="" className="input">
            <option value="" disabled>
              Vyberte…
            </option>
            {DURATIONS.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </select>
        </div>
        <fieldset>
          <legend className="label">Jak je to akutní</legend>
          <div className="grid grid-cols-3 gap-2">
            {URGENCY_IDS.map((id) => (
              <label key={id} className="card choice cursor-pointer px-2 py-2.5 text-center text-sm">
                <input type="radio" name="urgency" value={id} required className="sr-only" />
                {URGENCIES[id]}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Kde by se terapie hodila" name="locationArea" placeholder="např. Praha 5" />
        <Field label="Kdy se vám to hodí" name="preferredTimes" placeholder="např. všední dny ráno" />
      </div>

      <label className="flex gap-3 text-sm">
        <input type="checkbox" name="consent" value="ano" required className="mt-1 accent-accent" />
        <span>
          Souhlasím se zpracováním kontaktních údajů a <strong>údajů o zdravotních potížích</strong>, které jsem vyplnil/a, aby se mi
          fyzioterapeut/ka mohl/a ozvat a domluvit sezení.{" "}
          <Link href="/zpracovani-udaju" target="_blank" className="underline hover:text-accent">
            Jak s údaji zacházíme
          </Link>
        </span>
      </label>

      {error && <p className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

      <div className="space-y-3">
        <button disabled={pending} className="btn-primary w-full sm:w-auto">
          {pending ? "Odesílám…" : "Objednat sezení"}
        </button>
        <p className="text-sm text-muted">Odesláním nic neplatíte. Platí se až na místě, přímo fyzioterapeutovi.</p>
      </div>
    </form>
  );
}

function Field({
  label,
  name,
  className,
  ...props
}: { label: string; name: string; className?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className={className}>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input id={name} name={name} required className="input" {...props} />
    </div>
  );
}
