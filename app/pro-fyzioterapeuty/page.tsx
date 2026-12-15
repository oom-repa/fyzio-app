import type { Metadata } from "next";
import { ApplyForm } from "./apply-form";

export const metadata: Metadata = { title: "Jsem fyzioterapeut – Fyzio hned" };

const BENEFITS = [
  { title: "Klienti, kteří chtějí hned", text: "Lidé v bolesti, kteří nechtějí čekat měsíc na kliniku. Objednávku dostanete s popisem potíží a preferovanými časy." },
  { title: "Vy rozhodujete", text: "Termín, místo i cenu sezení si s klientem domluvíte sami. U vás v praxi, nebo u klienta doma." },
  { title: "Bez administrativy", text: "Nepotřebujete web ani rezervační systém. Zavoláte klientovi a domluvíte se." },
];

export default function ForPhysiosPage() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <p className="eyebrow">Jsem fyzioterapeut/ka</p>
      <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight">Chcete jít na sebe, ale bojíte se, že nebudete mít klienty?</h1>
      <p className="mt-5 text-lg text-muted">
        Fyzio hned přivádí klienty, kteří potřebují termín ještě tento týden. Hledáme nezávislé fyzioterapeuty, kteří mají
        volné kapacity a chtějí je zaplnit.
      </p>

      <div className="mt-10 grid gap-5 sm:grid-cols-3">
        {BENEFITS.map((b) => (
          <div key={b.title} className="card p-5">
            <h2 className="font-semibold">{b.title}</h2>
            <p className="mt-1 text-sm text-muted">{b.text}</p>
          </div>
        ))}
      </div>

      <section className="mt-12">
        <h2 className="font-serif text-2xl tracking-tight">Kolik to stojí?</h2>
        <p className="mt-2 text-muted">
          Platíte jen tehdy, když vám klienty přivádíme: buď poplatek za každého předaného klienta, nebo měsíční paušál.
          Podmínky teprve ladíme s prvními terapeuty, proto se ptáme, co by vám vyhovovalo víc.
        </p>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl tracking-tight">Přihláška</h2>
        <p className="mt-2 text-muted">Zabere minutu. Ozveme se vám a domluvíme první klienty.</p>
        <ApplyForm />
      </section>
    </div>
  );
}
