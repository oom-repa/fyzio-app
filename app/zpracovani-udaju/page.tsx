import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = { title: "Zpracování údajů – Fyzio hned" };

/** Krátká informace ke souhlasu v objednávkovém formuláři. */
export default function DataProcessingPage() {
  return (
    <div className="mx-auto max-w-2xl space-y-8 px-5 py-14">
      <h1 className="font-serif text-4xl tracking-tight">Jak zacházíme s vašimi údaji</h1>

      <p className="card p-4 text-sm">
        Tohle je ukázková verze aplikace s veřejným demo přístupem: co do formuláře napíšete, uvidí každý, kdo si demo vyzkouší.
        Nezadávejte sem prosím skutečné osobní údaje.
      </p>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">Co ukládáme</h2>
        <ul className="mt-3 list-disc space-y-1 pl-5">
          <li>jméno, e-mail a telefon,</li>
          <li>popis potíží, jak dlouho trvají a jak jsou akutní (údaje o zdravotním stavu, proto potřebujeme výslovný souhlas),</li>
          <li>oblast, časy, které se vám hodí, a kanál, přes který jste přišli.</li>
        </ul>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">Proč a kdo je vidí</h2>
        <p className="mt-3">Abychom vám našli fyzioterapeuta a domluvili sezení. K ničemu jinému je nepoužíváme a nikomu dalšímu je nepředáváme.</p>
        <p className="mt-3">Vidí je provozovatel a fyzioterapeut/ka, kterému objednávku předá.</p>
      </section>

      <section>
        <h2 className="font-serif text-2xl tracking-tight">Vaše práva</h2>
        <p className="mt-3">
          Souhlas můžete kdykoli odvolat a požádat o výpis, opravu nebo smazání údajů. Napište nám přes tlačítko „Zpětná vazba“
          vpravo dole.
        </p>
      </section>

      <Link href="/objednat" className="btn">
        Zpět na objednávku
      </Link>
    </div>
  );
}
