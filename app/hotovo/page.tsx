import Link from "next/link";
import { AfterOrderQuestion } from "@/components/after-order-question";

export default function DonePage() {
  return (
    <div className="mx-auto max-w-xl px-5 py-24 text-center">
      <p className="eyebrow">Objednávka odeslána</p>
      <h1 className="mt-4 font-serif text-4xl tracking-tight">Děkujeme!</h1>
      <p className="mt-4 text-lg text-muted">Ozve se vám fyzioterapeut/ka a domluvíte termín i místo.</p>
      <Link href="/" className="btn mt-10">
        Zpět na úvod
      </Link>
      <AfterOrderQuestion />
    </div>
  );
}
