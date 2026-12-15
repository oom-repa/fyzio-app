import type { Metadata } from "next";
import Link from "next/link";
import { resetDemo } from "@/app/admin/actions";
import { ResetDemoButton } from "@/components/reset-demo-button";
import { currentUser, isAdmin } from "@/lib/auth";
import { DEMO_ACCOUNTS } from "@/lib/demo-account";

export const metadata: Metadata = { title: "O tomto demu – Fyzio hned" };

// Stejný text je v README v sekci „Demo“ – při změně upravit obojí.

const WORKS = [
  "Objednávka sezení nebo balíčku na /objednat se opravdu uloží a hned je vidět v administraci.",
  "Kanál, odkud člověk přišel (odkaz s ?ref=…, utm_source nebo utm_campaign), se zapamatuje a ukáže u objednávky i v metrikách.",
  "Administrace provozovatele: metriky, rozpad podle kanálu, filtry, změna stavu, přiřazení fyzioterapeuta, spokojenost, „koupil balíček“ a poznámka.",
  "Pohled fyzioterapeutky: vidí jen objednávky přiřazené jí a může u nich měnit stav.",
  "Stránka „Jsem fyzioterapeut“: přihláška se uloží a provozovatel ji vidí v administraci, může ji schválit a pak terapeuta přiřazovat k objednávkám.",
  "Zpětná vazba (tlačítko vpravo dole) a otázka po objednávce se ukládají a jsou vidět v administraci.",
  "Tlačítko „Přegenerovat demo data“ vrátí demo do výchozího stavu.",
];

const SIMULATED = [
  "Nikde se neplatí. Ceny jsou ukázkové, platba by probíhala až na místě u fyzioterapeuta.",
  "Neposílají se e-maily ani SMS. Potvrzení objednávky je jen na obrazovce a fyzioterapeut v demu nikomu nevolá.",
  "Termíny se nerezervují v kalendáři, domlouvají se telefonicky mimo appku.",
  "Přiřazení objednávky k fyzioterapeutovi dělá provozovatel ručně, automatické párování není.",
  "Klienti nemají účty. Fyzioterapeut má účet jen v demu (Klára), přihlášení terapeuti účet nedostávají.",
  "Podmínky platby pro fyzioterapeuty nejsou stanovené, stránka „Jsem fyzioterapeut“ jen zjišťuje, co by jim vyhovovalo.",
];

const STEPS = [
  {
    title: "Objednávka jako klient",
    text: "Otevřete úvodní stránku s ?ref=prezentace na konci adresy, klikněte na „Objednat sezení“ a vyplňte formulář. Uvidíte potvrzení a otázku na rychlost a cenu.",
  },
  {
    title: "Administrace provozovatele",
    text: "Klikněte na „Vyzkoušet demo“ a pak „Vyzkoušet jako Provozovatel“. Nová objednávka je nahoře s kanálem „prezentace“. Přiřaďte ji Mgr. Kláře Pohybové a změňte stav na „Kontaktováno“.",
  },
  {
    title: "Pohled fyzioterapeutky",
    text: "Odhlaste se a zvolte „Vyzkoušet jako Fyzioterapeutka Klára“. Vidí jen svoje objednávky, včetně té, kterou jste jí právě přiřadili.",
  },
  {
    title: "Strana nabídky",
    text: "Na stránce „Jsem fyzioterapeut“ (odkaz v patičce) vyplňte přihlášku. Jako provozovatel ji najdete v sekci „Fyzioterapeuti a přihlášky“; po nastavení „Aktivní“ jde terapeuta přiřazovat k objednávkám.",
  },
  {
    title: "Úklid",
    text: "Po ukázce v administraci provozovatele klikněte na „Přegenerovat demo data“. Demo je zase ve výchozím stavu.",
  },
];

export default async function AboutDemoPage() {
  const user = await currentUser().catch(() => null);
  const admin = isAdmin(user);

  return (
    <div className="mx-auto max-w-3xl px-5 py-14">
      <p className="eyebrow">O tomto demu</p>
      <h1 className="mt-3 font-serif text-4xl leading-tight tracking-tight">Co v demu funguje a co je jen ukázka</h1>
      <p className="mt-5 text-lg text-muted">
        Fyzio hned propojuje lidi v bolesti s nezávislými fyzioterapeuty, kteří mají volno ještě tento týden. Klient vyplní
        krátkou objednávku, provozovatel ji předá fyzioterapeutovi a ten se klientovi ozve. Terapie, platba i domluva
        termínu probíhají mimo appku. Všechna jména, kontakty a objednávky v demu jsou vymyšlené.
      </p>

      <section className="mt-12">
        <h2 className="font-serif text-2xl tracking-tight">Role</h2>
        <ul className="mt-4 space-y-3">
          <li className="card p-4">
            <p className="font-semibold">Klient (bez přihlášení)</p>
            <p className="mt-1 text-sm text-muted">Úvodní stránka s nabídkou a objednávka sezení nebo balíčku.</p>
          </li>
          {DEMO_ACCOUNTS.map((a) => (
            <li key={a.login} className="card p-4">
              <p className="font-semibold">
                {a.label} <span className="font-normal text-muted">· jméno {a.login}, heslo demo</span>
              </p>
              <p className="mt-1 text-sm text-muted">{a.description}</p>
            </li>
          ))}
          <li className="card p-4">
            <p className="font-semibold">Fyzioterapeut, který se chce přidat (bez přihlášení)</p>
            <p className="mt-1 text-sm text-muted">Stránka „Jsem fyzioterapeut“ s nabídkou a přihláškou.</p>
          </li>
        </ul>
      </section>

      <section className="mt-12 grid gap-8 sm:grid-cols-2">
        <div>
          <h2 className="font-serif text-2xl tracking-tight">Opravdu funguje</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {WORKS.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-accent">✓</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h2 className="font-serif text-2xl tracking-tight">Simulované nebo chybí</h2>
          <ul className="mt-4 space-y-2 text-sm">
            {SIMULATED.map((item) => (
              <li key={item} className="flex gap-2">
                <span className="text-muted">○</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="mt-12">
        <h2 className="font-serif text-2xl tracking-tight">Ukázka za pět minut</h2>
        <ol className="mt-4 space-y-4">
          {STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-soft font-semibold text-accent">
                {i + 1}
              </span>
              <div>
                <p className="font-semibold">{step.title}</p>
                <p className="mt-0.5 text-sm text-muted">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="mt-12 flex flex-wrap items-center gap-3 border-t border-line pt-6">
        <Link href="/prihlaseni" className="btn-primary">
          Vyzkoušet demo
        </Link>
        <Link href="/?ref=prezentace" className="btn">
          Úvodní stránka
        </Link>
        {admin && <ResetDemoButton action={resetDemo} />}
      </section>
    </div>
  );
}
