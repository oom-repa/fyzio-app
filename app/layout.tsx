import type { Metadata, Viewport } from "next";
import Link from "next/link";
import { FeedbackWidget } from "@/components/feedback-widget";
import "./globals.css";

export const metadata: Metadata = {
  title: "Fyzio hned – termín u fyzioterapeuta tento týden",
  description: "Rychlý termín u nezávislého fyzioterapeuta. Bolest zad, krku, kloubů – sezení ještě tento týden.",
};

export const viewport: Viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="cs">
      <body className="flex min-h-screen flex-col">
        <header className="border-b border-line bg-paper/90 backdrop-blur">
          <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-4">
            <Link href="/" className="font-serif text-xl tracking-tight">
              Fyzio <span className="text-accent">hned</span>
            </Link>
            <nav className="flex items-center gap-4 text-sm font-medium">
              <Link href="/prihlaseni" className="rounded-full border border-accent px-3 py-1.5 text-accent hover:bg-soft">
                Vyzkoušet demo
              </Link>
              <Link href="/objednat" className="hidden hover:text-accent sm:inline">
                Objednat sezení
              </Link>
            </nav>
          </div>
        </header>
        <main className="flex-1">{children}</main>
        <footer className="border-t border-line">
          <div className="mx-auto flex max-w-5xl flex-wrap justify-between gap-2 px-5 py-6 text-sm text-muted">
            <span>© {new Date().getFullYear()} Fyzio hned</span>
            <span className="flex flex-wrap gap-x-4 gap-y-1">
              <span>Fyzioterapie bez čekání</span>
              <Link href="/pro-fyzioterapeuty" className="hover:text-ink">
                Jsem fyzioterapeut
              </Link>
              <Link href="/prihlaseni" className="hover:text-ink">
                Vyzkoušet demo
              </Link>
              <Link href="/o-demu" className="hover:text-ink">
                O tomto demu
              </Link>
            </span>
          </div>
        </footer>
        <FeedbackWidget />
      </body>
    </html>
  );
}
