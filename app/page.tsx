import Link from "next/link";
import { PRODUCTS, PRODUCT_IDS, formatPrice } from "@/lib/products";
import { VisitCounter } from "@/components/visit-counter";

const STEPS = [
  { title: "Napíšete, co bolí", text: "Krátký formulář, klidně z mobilu. Zabere dvě minuty." },
  { title: "Ozve se vám terapeut", text: "Fyzioterapeut/ka vám zavolá a domluvíte termín i místo." },
  { title: "Sezení ještě tento týden", text: "U terapeuta v praxi, nebo u vás doma. Bez měsíčního čekání." },
];

const EXAMPLES = [
  "Bolest zad a beder po sezení u počítače",
  "Ztuhlá šíje, bolest hlavy, „ustřelené“ záda",
  "Bolest kolene, kotníku nebo ramene po sportu",
  "Návrat do formy po úrazu nebo operaci",
];

export default function Home() {
  return (
    <>
      <VisitCounter />
      <section className="mx-auto max-w-5xl px-5 pt-14 pb-16 sm:pt-24">
        <p className="eyebrow">Fyzioterapie bez čekání</p>
        <h1 className="mt-4 max-w-3xl font-serif text-4xl leading-tight tracking-tight sm:text-6xl">
          Termín u fyzioterapeuta tento týden. Ne za měsíc.
        </h1>
        <p className="mt-6 max-w-2xl text-lg text-muted">
          Když bolí záda, krk nebo koleno, nechce se vám čekat na kliniku. Propojíme vás s nezávislým fyzioterapeutem,
          který má volno hned.
        </p>
        <div className="mt-8 flex flex-wrap items-center gap-4">
          <Link href="/objednat" className="btn-primary">
            Objednat sezení
          </Link>
          <span className="text-sm text-muted">
            {PRODUCTS.sezeni.duration} za {formatPrice(PRODUCTS.sezeni.price)}
          </span>
        </div>
      </section>

      <section className="border-y border-line bg-white">
        <div className="mx-auto grid max-w-5xl gap-8 px-5 py-14 sm:grid-cols-3">
          {STEPS.map((step, i) => (
            <div key={step.title}>
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-soft font-semibold text-accent">
                {i + 1}
              </span>
              <h2 className="mt-3 font-semibold">{step.title}</h2>
              <p className="mt-1 text-muted">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-16">
        <p className="eyebrow">Ceník</p>
        <h2 className="mt-3 font-serif text-3xl tracking-tight">Jedno sezení, nebo rovnou balíček</h2>
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {PRODUCT_IDS.map((id) => {
            const p = PRODUCTS[id];
            return (
              <article key={id} className="card flex flex-col p-6 sm:p-8">
                <h3 className="font-serif text-2xl">{p.name}</h3>
                <p className="mt-1 text-muted">{p.tagline}</p>
                <p className="mt-5 text-3xl font-semibold tracking-tight">
                  {formatPrice(p.price)} <span className="text-base font-normal text-muted">/ {p.duration}</span>
                </p>
                <p className="mt-4 text-sm leading-relaxed text-muted">{p.description}</p>
                <ul className="mt-5 space-y-2 text-sm">
                  {p.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <span className="text-accent">✓</span>
                      {point}
                    </li>
                  ))}
                </ul>
                <Link href={`/objednat?produkt=${id}`} className="btn-primary mt-8">
                  {id === "sezeni" ? "Objednat sezení" : "Objednat balíček"}
                </Link>
              </article>
            );
          })}
        </div>
        <p className="mt-5 text-sm text-muted">Platí se až na místě, přímo fyzioterapeutovi. Online se nic neplatí.</p>
      </section>

      <section className="border-t border-line bg-white">
        <div className="mx-auto grid max-w-5xl gap-10 px-5 py-16 sm:grid-cols-2">
          <div>
            <p className="eyebrow">S čím pomůžeme</p>
            <h2 className="mt-3 font-serif text-3xl tracking-tight">Bolest, která nepočká na volný termín</h2>
          </div>
          <ul className="divide-y divide-line">
            {EXAMPLES.map((example) => (
              <li key={example} className="py-3">
                {example}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mx-auto max-w-5xl px-5 py-20 text-center">
        <h2 className="font-serif text-3xl tracking-tight">Ať vás to přestane bolet</h2>
        <p className="mx-auto mt-3 max-w-xl text-muted">
          Vyplnění zabere dvě minuty. Fyzioterapeut/ka se vám ozve a domluvíte termín i místo.
        </p>
        <Link href="/objednat" className="btn-primary mt-8">
          Objednat sezení
        </Link>
      </section>

      <section className="border-t border-line bg-soft">
        <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-4 px-5 py-10">
          <div>
            <p className="eyebrow">Jste fyzioterapeut/ka?</p>
            <p className="mt-2 max-w-xl text-muted">Máte volné kapacity a chcete nové klienty? Přidejte se do pilotu.</p>
          </div>
          <Link href="/pro-fyzioterapeuty" className="btn">
            Jsem fyzioterapeut
          </Link>
        </div>
      </section>
    </>
  );
}
