import type { Metadata } from "next";
import { and, desc, eq, type SQL } from "drizzle-orm";
import { ResetDemoButton } from "@/components/reset-demo-button";
import { SignOutButton } from "@/components/sign-out-button";
import { withAcquisition } from "@/lib/acquisition";
import { loadAcquisition } from "@/lib/acquisition-db";
import { requireStaff } from "@/lib/auth";
import { displayName } from "@/lib/demo-account";
import { db } from "@/lib/db";
import { FEEDBACK_KINDS, RATING_LABELS, ratingEmoji } from "@/lib/feedback-format";
import { formatPercent, summarize, type ChannelRow } from "@/lib/metrics";
import { PAYMENT_PREFERENCES, PAYMENT_PREFERENCE_IDS, PHYSIO_STATUSES, PHYSIO_STATUS_IDS, summarizePhysios } from "@/lib/physio-format";
import { activePhysioNames, listPhysios } from "@/lib/physios";
import { formatPrice, PRODUCTS, STATUSES, STATUS_IDS, URGENCIES, type Status } from "@/lib/products";
import { feedback, leads, type Feedback, type Lead, type Physio } from "@/lib/schema";
import { resetDemo, saveAcquisition, updateLead, updatePhysio } from "./actions";

export const metadata: Metadata = { title: "Administrace – Fyzio hned" };

type Filters = { stav?: string; kanal?: string; demo?: string };

export default async function AdminPage({ searchParams }: { searchParams: Promise<Filters> }) {
  const { user, physio } = await requireStaff();
  const { stav, kanal, demo } = await searchParams;

  // Fyzioterapeut vidí jen objednávky přiřazené jemu, admin vše.
  const mine = physio ? eq(leads.assignedPhysio, physio) : undefined;
  const all = await db().select().from(leads).where(mine).orderBy(desc(leads.createdAt));
  const stats = summarize(all);
  // Návštěvy a náklady na kanály vidí jen admin.
  const acquisition = physio ? { visits: {}, costs: {}, cacLimit: null, available: false } : await loadAcquisition();
  const channels = withAcquisition(stats.channels, acquisition, { total: 0, done: 0 });

  const where: SQL[] = mine ? [mine] : [];
  if (stav && STATUS_IDS.includes(stav as Status)) where.push(eq(leads.status, stav as Status));
  if (kanal) where.push(eq(leads.channel, kanal));
  const shown = stav || kanal
    ? await db().select().from(leads).where(and(...where)).orderBy(desc(leads.createdAt))
    : all;

  // Odpovědi na otázku o rychlosti a ceně (po odeslání objednávky) podle objednávky.
  const answers = await db().select().from(feedback).where(eq(feedback.kind, "otazka")).orderBy(desc(feedback.createdAt));
  const answerByLead = new Map<string, Feedback>();
  for (const a of answers) if (a.leadId && !answerByLead.has(a.leadId)) answerByLead.set(a.leadId, a);
  const thumbsUp = answers.filter((a) => a.rating === "nahoru").length;
  const thumbsDown = answers.filter((a) => a.rating === "dolu").length;
  const recentFeedback = await db().select().from(feedback).orderBy(desc(feedback.createdAt)).limit(20);

  // Fyzioterapeuti: aktivní pro přiřazení, přihlášky jen pro admina.
  const physioNames = physio ? [] : await activePhysioNames();
  const physioList = physio ? { rows: [], available: true } : await listPhysios();
  const physioStats = summarizePhysios(physioList.rows);

  return (
    <div className="mx-auto max-w-5xl px-5 py-10">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <div>
          <p className="eyebrow">{physio ? "Fyzioterapeut/ka" : "Administrace"}</p>
          <h1 className="mt-2 font-serif text-3xl tracking-tight">{physio ? "Moje objednávky" : "Objednávky"}</h1>
          {physio && <p className="mt-1 text-sm text-muted">{physio} · vidíte jen objednávky přiřazené vám</p>}
        </div>
        <div className="flex gap-4 text-sm text-muted">
          <a href="/o-demu" className="hover:text-ink">
            O tomto demu
          </a>
          <span>{displayName(user.email)}</span>
          <SignOutButton />
        </div>
      </div>

      {!physio && (
        <div className="mt-6 flex flex-wrap items-center gap-3 rounded-2xl border border-line bg-soft px-4 py-3 text-sm">
          <span className="flex-1">
            Demo po zkoušení vrátíte do výchozího stavu: smažou se objednávky a přihlášky a nahrají se znovu ukázková data
            s daty k dnešku, včetně demo účtů.
          </span>
          <ResetDemoButton action={resetDemo} />
        </div>
      )}
      {demo === "obnoveno" && <p className="mt-3 text-sm text-accent">Demo data jsou přegenerovaná, demo je ve výchozím stavu.</p>}
      {demo === "castecne" && (
        <p className="mt-3 text-sm text-red-700">Demo data jsou přegenerovaná jen zčásti (podrobnosti jsou v logu serveru).</p>
      )}

      <section className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat label="Leadů celkem" value={String(stats.total)} />
        <Stat label="Konverze (proběhlo)" value={formatPercent(stats.conversion)} hint={`${stats.done} z ${stats.total}`} />
        <Stat
          label="Prům. spokojenost"
          value={stats.avgSatisfaction == null ? "–" : `${stats.avgSatisfaction.toFixed(1)} / 10`}
        />
        <Stat
          label="Konverze do balíčku"
          value={formatPercent(stats.packageConversion)}
          hint={`${stats.packageBought} z ${stats.done} proběhlých`}
        />
      </section>

      <p className="mt-3 text-sm text-muted">
        Termín do 48 h – odpovědi po objednávce: {answers.length} ({thumbsUp}× 👍 připlatil/a by, {thumbsDown}× 👎
        nepřiplatil/a by)
      </p>

      {physio ? (
        <PhysioChannels channels={stats.channels} />
      ) : (
        <form action={saveAcquisition} className="card mt-4">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-left text-muted">
                <tr className="border-b border-line">
                  <th className="px-3 py-3 font-medium">Kanál</th>
                  <th className="px-3 py-3 text-right font-medium">Návštěv</th>
                  <th className="px-3 py-3 text-right font-medium">Leadů</th>
                  <th className="px-3 py-3 text-right font-medium">Návštěva → lead</th>
                  <th className="px-3 py-3 text-right font-medium">Proběhlo</th>
                  <th className="px-3 py-3 text-right font-medium">Lead → proběhlo</th>
                  <th className="px-3 py-3 text-right font-medium">Náklad (Kč)</th>
                  <th className="px-3 py-3 text-right font-medium">CAC</th>
                </tr>
              </thead>
              <tbody>
                {channels.map((c) => (
                  <tr key={c.channel} className="border-b border-line last:border-0">
                    <td className="px-3 py-2.5">
                      <a href={`/admin?kanal=${encodeURIComponent(c.channel)}`} className="font-medium hover:text-accent">
                        {c.channel}
                      </a>
                    </td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">{c.visits}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">{c.total}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">{formatPercent(c.visitConversion)}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">{c.done}</td>
                    <td className="px-3 py-2.5 text-right whitespace-nowrap">{formatPercent(c.total ? c.done / c.total : null)}</td>
                    <td className="px-3 py-1.5 text-right">
                      <input
                        key={c.cost}
                        name={`cost:${c.channel}`}
                        inputMode="numeric"
                        defaultValue={c.cost || ""}
                        aria-label={`Náklad na kanál ${c.channel} v Kč`}
                        className="input w-24 px-2 py-1 text-right text-sm"
                      />
                    </td>
                    <td
                      className={`px-3 py-2.5 text-right font-medium whitespace-nowrap ${
                        c.underLimit == null ? "" : c.underLimit ? "text-green-700" : "text-red-700"
                      }`}
                    >
                      {c.cac == null ? "–" : formatPrice(c.cac)}
                      {c.underLimit != null && <span className="block text-xs">{c.underLimit ? "pod hranicí" : "nad hranicí"}</span>}
                    </td>
                  </tr>
                ))}
                {channels.length === 0 && (
                  <tr>
                    <td colSpan={8} className="px-4 py-6 text-center text-muted">
                      Zatím žádné návštěvy ani poptávky.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="flex flex-wrap items-end gap-3 border-t border-line p-4">
            <div>
              <label htmlFor="cacLimit" className="label text-xs">
                Hranice CAC (Kč)
              </label>
              <input
                key={acquisition.cacLimit}
                id="cacLimit"
                name="cacLimit"
                inputMode="numeric"
                defaultValue={acquisition.cacLimit ?? ""}
                className="input w-32 py-2 text-sm"
              />
            </div>
            <button disabled={!acquisition.available} className="btn">
              Uložit náklady
            </button>
            <p className="flex-1 text-xs text-muted">
              {acquisition.available
                ? "CAC = náklad na kanál ÷ počet proběhlých. Návštěvy se počítají na úvodní stránce, jednou za návštěvu."
                : "Tabulky pro návštěvy a náklady na tomhle prostředí zatím nejsou (migrace proběhne při produkčním nasazení)."}
            </p>
          </div>
        </form>
      )}

      <form className="mt-10 flex flex-wrap items-end gap-3">
        <div>
          <label htmlFor="stav" className="label">
            Stav
          </label>
          <select id="stav" name="stav" defaultValue={stav ?? ""} className="input py-2">
            <option value="">Všechny</option>
            {STATUS_IDS.map((s) => (
              <option key={s} value={s}>
                {STATUSES[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="kanal" className="label">
            Kanál
          </label>
          <select id="kanal" name="kanal" defaultValue={kanal ?? ""} className="input py-2">
            <option value="">Všechny</option>
            {stats.channels.map((c) => (
              <option key={c.channel}>{c.channel}</option>
            ))}
          </select>
        </div>
        <button className="btn">Filtrovat</button>
        {(stav || kanal) && (
          <a href="/admin" className="py-2 text-sm text-muted hover:text-ink">
            Zrušit filtr
          </a>
        )}
      </form>

      <p className="mt-4 text-sm text-muted">Zobrazeno: {shown.length}</p>
      <ul className="mt-3 space-y-4">
        {shown.map((lead) => (
          <LeadCard
            key={lead.id}
            lead={lead}
            physio={physio}
            physioNames={physioNames}
            answer={answerByLead.get(lead.id)}
          />
        ))}
      </ul>

      {!physio && (
        <section className="mt-12" id="fyzioterapeuti">
          <h2 className="font-serif text-2xl tracking-tight">Fyzioterapeuti a přihlášky</h2>
          <p className="mt-1 text-sm text-muted">
            Přihlášky ze stránky <a href="/pro-fyzioterapeuty" className="underline hover:text-accent">Jsem fyzioterapeut</a>.
            Aktivní fyzioterapeuty jde přiřazovat k objednávkám.
          </p>
          {!physioList.available && (
            <p className="mt-3 rounded-lg bg-soft px-4 py-3 text-sm">
              Tabulka fyzioterapeutů na tomhle prostředí zatím není (migrace proběhne při produkčním nasazení). K přiřazení se
              zatím nabízejí ukázkoví fyzioterapeuti.
            </p>
          )}
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <Stat label="Přihlášek celkem" value={String(physioStats.total)} hint={`${physioStats.newApplications} nových`} />
            <Stat label="Aktivních" value={String(physioStats.active)} hint={`kapacita ${physioStats.activeCapacity} klientů / týden`} />
            {PAYMENT_PREFERENCE_IDS.filter((id) => id !== "nevim").map((id) => (
              <Stat key={id} label={`Chce: ${PAYMENT_PREFERENCES[id].label.toLowerCase()}`} value={String(physioStats.byPreference[id])} />
            ))}
          </div>
          <ul className="mt-4 space-y-3">
            {physioList.rows.map((p) => (
              <PhysioCard key={p.id} physio={p} />
            ))}
            {physioList.available && physioList.rows.length === 0 && (
              <li className="text-sm text-muted">Zatím žádné přihlášky.</li>
            )}
          </ul>
        </section>
      )}

      <section className="mt-12">
        <h2 className="font-serif text-2xl tracking-tight">Zpětná vazba</h2>
        <p className="mt-1 text-sm text-muted">
          Posledních 20 zpráv z tlačítka „Zpětná vazba“ a z otázky po odeslání objednávky.
        </p>
        <ul className="mt-4 space-y-2">
          {recentFeedback.map((f) => (
            <li key={f.id} className="card p-4 text-sm">
              <div className="flex flex-wrap gap-x-3 gap-y-1 text-xs text-muted">
                <span className="font-medium text-ink">{FEEDBACK_KINDS[f.kind] ?? f.kind}</span>
                {f.rating && <span>{ratingEmoji(f.rating)}</span>}
                <span>kanál: {f.channel ?? "–"}</span>
                {f.role && <span>role: {f.role}</span>}
                {f.od && <span>od: {f.od}</span>}
                {f.who && <span>kdo: {f.who}</span>}
                <span>{f.createdAt.toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })}</span>
                {f.githubIssueUrl && (
                  <a href={f.githubIssueUrl} className="hover:text-accent">
                    issue
                  </a>
                )}
              </div>
              {f.message && <p className="mt-1 whitespace-pre-line">{f.message}</p>}
            </li>
          ))}
          {recentFeedback.length === 0 && <li className="text-sm text-muted">Zatím žádná zpětná vazba.</li>}
        </ul>
      </section>
    </div>
  );
}

function PhysioChannels({ channels }: { channels: ChannelRow[] }) {
  return (
    <section className="card mt-4 overflow-x-auto">
      <table className="w-full text-sm">
        <thead className="text-left text-muted">
          <tr className="border-b border-line">
            <th className="px-4 py-3 font-medium">Kanál</th>
            <th className="px-4 py-3 text-right font-medium">Leadů</th>
            <th className="px-4 py-3 text-right font-medium">Proběhlo</th>
            <th className="px-4 py-3 text-right font-medium">Konverze</th>
          </tr>
        </thead>
        <tbody>
          {channels.map((c) => (
            <tr key={c.channel} className="border-b border-line last:border-0">
              <td className="px-4 py-2.5">
                <a href={`/admin?kanal=${encodeURIComponent(c.channel)}`} className="font-medium hover:text-accent">
                  {c.channel}
                </a>
              </td>
              <td className="px-4 py-2.5 text-right">{c.total}</td>
              <td className="px-4 py-2.5 text-right">{c.done}</td>
              <td className="px-4 py-2.5 text-right">{formatPercent(c.total ? c.done / c.total : null)}</td>
            </tr>
          ))}
          {channels.length === 0 && (
            <tr>
              <td colSpan={4} className="px-4 py-6 text-center text-muted">
                Zatím žádné objednávky.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </section>
  );
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="card p-4">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight">{value}</p>
      {hint && <p className="mt-0.5 text-xs text-muted">{hint}</p>}
    </div>
  );
}

function LeadCard({
  lead,
  physio,
  physioNames,
  answer,
}: {
  lead: Lead;
  physio: string | null;
  physioNames: string[];
  answer?: Feedback;
}) {
  // Přiřazený fyzioterapeut zůstane ve výběru, i když už není aktivní.
  const options = lead.assignedPhysio && !physioNames.includes(lead.assignedPhysio) ? [...physioNames, lead.assignedPhysio] : physioNames;
  // Výběry mají `key`: po uložení se formulář resetuje a bez něj by ukázaly hodnotu z prvního vykreslení.
  const bought = lead.boughtPackage == null ? "" : lead.boughtPackage ? "ano" : "ne";

  return (
    <li className="card p-5" data-lead={lead.email}>
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h2 className="font-semibold">{lead.name}</h2>
          <p className="text-sm text-muted">
            {PRODUCTS[lead.product].name} · {lead.createdAt.toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-soft px-3 py-1 font-medium">kanál: {lead.channel}</span>
          <span className="rounded-full bg-ink px-3 py-1 font-medium text-white">{STATUSES[lead.status]}</span>
        </div>
      </div>

      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <Info label="E-mail" value={<a href={`mailto:${lead.email}`}>{lead.email}</a>} />
        <Info label="Telefon" value={<a href={`tel:${lead.phone}`}>{lead.phone}</a>} />
        <Info label="Akutnost" value={URGENCIES[lead.urgency]} />
        <Info label="Jak dlouho" value={lead.durationOfIssue} />
        <Info label="Oblast" value={lead.locationArea} />
        <Info label="Termíny" value={lead.preferredTimes} />
        <Info label="Co bolí" value={lead.problemDescription} wide />
        <Info
          label="Do kdy termín a kolik za termín do 48 h"
          value={
            answer ? (
              <>
                {answer.rating && `${ratingEmoji(answer.rating)} ${RATING_LABELS[answer.rating]}`}
                {answer.rating && answer.message && " · "}
                {answer.message}
              </>
            ) : (
              <span className="text-muted">Bez odpovědi</span>
            )
          }
          wide
        />
      </dl>

      <form action={updateLead} className="mt-5 grid gap-3 border-t border-line pt-4 sm:grid-cols-2 lg:grid-cols-5">
        <input type="hidden" name="id" value={lead.id} />
        <div>
          <label className="label text-xs">Stav</label>
          <select key={lead.status} name="status" defaultValue={lead.status} className="input py-2 text-sm">
            {STATUS_IDS.map((s) => (
              <option key={s} value={s}>
                {STATUSES[s]}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label text-xs">Fyzioterapeut/ka</label>
          <select
            key={lead.assignedPhysio ?? ""}
            name="assignedPhysio"
            defaultValue={lead.assignedPhysio ?? ""}
            disabled={physio != null}
            className="input py-2 text-sm"
          >
            <option value="">Nepřiřazeno</option>
            {options.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </select>
        </div>
        <div>
          <label className="label text-xs">Spokojenost (1–10)</label>
          <input
            name="satisfaction"
            type="number"
            min={1}
            max={10}
            defaultValue={lead.satisfaction ?? ""}
            className="input py-2 text-sm"
          />
        </div>
        <div>
          <label className="label text-xs">Koupil balíček?</label>
          <select key={bought} name="boughtPackage" defaultValue={bought} className="input py-2 text-sm">
            <option value="">Nevyplněno</option>
            <option value="ano">Ano</option>
            <option value="ne">Ne</option>
          </select>
        </div>
        <div className="flex items-end">
          <button className="btn-primary w-full py-2.5">
            Uložit
          </button>
        </div>
        <div className="sm:col-span-2 lg:col-span-5">
          <label className="label text-xs">Interní poznámka</label>
          <textarea name="notes" rows={2} defaultValue={lead.notes ?? ""} className="input text-sm" />
        </div>
      </form>
    </li>
  );
}

function PhysioCard({ physio }: { physio: Physio }) {
  return (
    <li className="card p-5">
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div>
          <h3 className="font-semibold">{physio.name}</h3>
          <p className="text-sm text-muted">
            {physio.location} · přihláška {physio.createdAt.toLocaleString("cs-CZ", { timeZone: "Europe/Prague" })}
          </p>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-soft px-3 py-1 font-medium">kanál: {physio.channel ?? "–"}</span>
          <span className="rounded-full bg-ink px-3 py-1 font-medium text-white">{PHYSIO_STATUSES[physio.status] ?? physio.status}</span>
        </div>
      </div>
      <dl className="mt-4 grid gap-x-6 gap-y-2 text-sm sm:grid-cols-2">
        <Info label="E-mail" value={<a href={`mailto:${physio.email}`}>{physio.email}</a>} />
        <Info label="Telefon" value={<a href={`tel:${physio.phone}`}>{physio.phone}</a>} />
        <Info label="Kapacita" value={physio.capacityPerWeek ? `${physio.capacityPerWeek} klientů týdně` : "neuvedeno"} />
        <Info label="Preferovaná platba" value={PAYMENT_PREFERENCES[physio.paymentPreference]?.label ?? physio.paymentPreference} />
        <Info label="Kolik by platil/a (vlastními slovy)" value={physio.willingToPay ?? <span className="text-muted">neuvedeno</span>} wide />
      </dl>
      <form action={updatePhysio} className="mt-4 grid gap-3 border-t border-line pt-4 sm:grid-cols-4">
        <input type="hidden" name="id" value={physio.id} />
        <div>
          <label className="label text-xs">Stav</label>
          <select key={physio.status} name="status" defaultValue={physio.status} className="input py-2 text-sm">
            {PHYSIO_STATUS_IDS.map((s) => (
              <option key={s} value={s}>
                {PHYSIO_STATUSES[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="sm:col-span-2">
          <label className="label text-xs">Poznámka</label>
          <input name="note" defaultValue={physio.note ?? ""} className="input py-2 text-sm" />
        </div>
        <div className="flex items-end">
          <button className="btn-primary w-full py-2.5">
            Uložit
          </button>
        </div>
      </form>
    </li>
  );
}

function Info({ label, value, wide }: { label: string; value: React.ReactNode; wide?: boolean }) {
  return (
    <div className={wide ? "sm:col-span-2" : undefined}>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="whitespace-pre-line">{value}</dd>
    </div>
  );
}
