/**
 * Výchozí ukázková data (dřív seed.sql): fiktivní objednávky, odpovědi na otázku po objednávce
 * a fyzioterapeuti. Data jsou relativní k dnešku (`now() - interval …`), aby demo nevypadalo zastarale.
 * Používá je build (scripts/seed.mjs, idempotentně přes ON CONFLICT DO NOTHING) i tlačítko
 * „Přegenerovat demo data“ (lib/demo-reset.ts). Žádné testovací zbytky (TEST, E2E, náhodné řetězce) –
 * hlídá tests/demo-reset.test.ts. Id ukázkových záznamů mají prefix DEMO_LEAD_ID_PREFIX (lib/demo-account.ts).
 */

export type SeedTable = "leads" | "feedback" | "physios";

export const DEMO_SEED: { table: SeedTable; sql: string }[] = [
  {
    table: "leads",
    sql: `
-- Fiktivní ukázkové poptávky, ať administrace (demo účet provozovatele) i pohled demo fyzioterapeutky
-- (účet fyzioterapeutka.klara = Mgr. Klára Pohybová, lib/demo-account.ts) nejsou prázdné. Nahrává se automaticky při buildu (scripts/seed.mjs), idempotentně.
INSERT INTO leads (id, created_at, product, status, channel, name, email, phone, problem_description, duration_of_issue, urgency, location_area, preferred_times, assigned_physio, notes, satisfaction, bought_package)
VALUES
  ('00000000-0000-4000-8000-000000000001', now() - interval '9 days', 'sezeni', 'probehlo', 'fb', 'Jana Ukázková', 'jana@example.com', '+420 600 000 001', 'Bolest v bedrech po delším sezení, vystřeluje do levé nohy.', '1–6 měsíců', 'chronicke', 'Praha 5', 'Všední dny po 17:00', 'Mgr. Klára Pohybová', 'Po sezení výrazná úleva, zájem o balíček.', 9, true),
  ('00000000-0000-4000-8000-000000000002', now() - interval '4 days', 'sezeni', 'domluveno', 'ig', 'Petr Ilustrační', 'petr@example.com', '+420 600 000 002', 'Ztuhlá šíje a bolest hlavy, nemůžu otočit hlavu doleva.', 'Pár dní', 'akutni', 'Praha 4', 'Co nejdřív, i dopoledne', 'Bc. Tomáš Páteřný', 'Termín ve čtvrtek 8:00 u klienta.', NULL, NULL),
  ('00000000-0000-4000-8000-000000000003', now() - interval '1 day', 'balicek', 'nova', 'direct', 'Eva Vzorová', 'eva@example.com', '+420 600 000 003', 'Chci se připravit na půlmaraton, občas mě bolí koleno.', 'Déle než půl roku', 'prevence', 'Praha 6', 'Víkendy', NULL, NULL, NULL, NULL),
  ('00000000-0000-4000-8000-000000000004', now() - interval '14 days', 'sezeni', 'probehlo', 'google', 'Martin Smyšlený', 'martin@example.com', '+420 600 000 004', 'Bolest ramene při zvedání ruky nad hlavu, hlavně ráno.', '1–4 týdny', 'akutni', 'Praha 2', 'Ráno před prací', 'Mgr. Klára Pohybová', 'Ošetření u klienta doma, doporučeny cviky s gumou.', 8, false),
  ('00000000-0000-4000-8000-000000000005', now() - interval '11 days', 'balicek', 'probehlo', 'fb', 'Lucie Příkladová', 'lucie@example.com', '+420 600 000 005', 'Opakovaně bolí krční páteř od práce u počítače.', 'Déle než půl roku', 'chronicke', 'Praha 7', 'Úterý a čtvrtek odpoledne', 'Mgr. Klára Pohybová', 'Balíček rozjetý, třetí sezení za námi.', 10, true),
  ('00000000-0000-4000-8000-000000000006', now() - interval '7 days', 'sezeni', 'no_show', 'ig', 'Ondřej Fiktivní', 'ondrej@example.com', '+420 600 000 006', 'Natažený sval na lýtku po běhu.', 'Pár dní', 'akutni', 'Praha 10', 'Kdykoli', 'Bc. Tomáš Páteřný', 'Nedostavil se, telefon nebere.', NULL, NULL),
  ('00000000-0000-4000-8000-000000000007', now() - interval '6 days', 'sezeni', 'probehlo', 'google', 'Tereza Modelová', 'tereza@example.com', '+420 600 000 007', 'Bolest zad v těhotenství, hlavně v noci.', '1–6 měsíců', 'chronicke', 'Praha 3', 'Dopoledne', 'Bc. Tomáš Páteřný', 'Zlepšení, zvažuje balíček.', 7, false),
  ('00000000-0000-4000-8000-000000000008', now() - interval '3 days', 'sezeni', 'kontaktovano', 'letak', 'Karel Vymyšlený', 'karel@example.com', '+420 600 000 008', 'Po výronu kotníku chci rychle zpátky na fotbal.', '1–4 týdny', 'akutni', 'Praha 5', 'Večery', 'Mgr. Klára Pohybová', 'Volala jsem, domluvíme pátek.', NULL, NULL),
  ('00000000-0000-4000-8000-000000000009', now() - interval '2 days', 'sezeni', 'domluveno', 'fb', 'Anna Nahodilá', 'anna@example.com', '+420 600 000 009', 'Bolí mě zápěstí od myši, brní prsty.', '1–6 měsíců', 'chronicke', 'Praha 1', 'Polední pauza', 'Mgr. Klára Pohybová', 'Středa 12:00 v praxi.', NULL, NULL),
  ('00000000-0000-4000-8000-000000000010', now() - interval '5 hours', 'sezeni', 'nova', 'google', 'Jiří Obrazový', 'jiri@example.com', '+420 600 000 010', 'Ráno jsem se nemohl narovnat, ostrá bolest v kříži.', 'Pár dní', 'akutni', 'Praha 8', 'Co nejdřív', NULL, NULL, NULL, NULL)
ON CONFLICT (id) DO NOTHING;
`,
  },
  {
    table: "feedback",
    sql: `
-- Fiktivní odpovědi na otázku po objednávce (rychlost a cena), ať je v administraci vidět, jak vypadají.
INSERT INTO feedback (id, created_at, kind, question, rating, message, channel, lead_id, page_url, app_version, role)
VALUES
  ('00000000-0000-4000-8000-0000000000f1', now() - interval '9 days', 'otazka', 'Do kdy termín potřebujete a kolik byste dali za termín do 48 hodin?', 'dolu', 'Stačí do týdne, za spěch bych nepřiplácela.', 'fb', '00000000-0000-4000-8000-000000000001', '/hotovo', 'seed', 'nepřihlášený'),
  ('00000000-0000-4000-8000-0000000000f2', now() - interval '4 days', 'otazka', 'Do kdy termín potřebujete a kolik byste dali za termín do 48 hodin?', 'nahoru', 'Ideálně zítra, za rychlý termín bych klidně připlatil.', 'ig', '00000000-0000-4000-8000-000000000002', '/hotovo', 'seed', 'nepřihlášený')
ON CONFLICT (id) DO NOTHING;
`,
  },
  {
    table: "physios",
    sql: `
-- Fyzioterapeuti (migrace 003): dva aktivní z pilotu (přiřazují se k objednávkám výše) a tři fiktivní přihlášky
-- ze stránky /pro-fyzioterapeuty s preferovanou variantou platby.
INSERT INTO physios (id, created_at, status, name, email, phone, location, capacity_per_week, payment_preference, willing_to_pay, note, channel)
VALUES
  ('00000000-0000-4000-8000-0000000000a1', now() - interval '30 days', 'aktivni', 'Mgr. Klára Pohybová', 'klara@example.com', '+420 600 000 101', 'Praha 1, 2, 5 a 7, i u klientů doma', 6, 'za_klienta', 'Za klienta, který opravdu přijde.', 'Pilotní fyzioterapeutka.', 'direct'),
  ('00000000-0000-4000-8000-0000000000a2', now() - interval '28 days', 'aktivni', 'Bc. Tomáš Páteřný', 'tomas@example.com', '+420 600 000 102', 'Praha 3, 4 a 10', 4, 'pausal', 'Raději pevná částka měsíčně, ať vím, s čím počítat.', 'Pilotní fyzioterapeut, sportovní úrazy.', 'direct'),
  ('00000000-0000-4000-8000-0000000000a3', now() - interval '5 days', 'prihlaska', 'Mgr. Petra Kloubová', 'petra@example.com', '+420 600 000 103', 'Praha 6 a Praha-západ', 3, 'za_klienta', 'Podle toho, kolik klientů opravdu přijde.', NULL, 'fb'),
  ('00000000-0000-4000-8000-0000000000a4', now() - interval '3 days', 'prihlaska', 'Bc. Lukáš Svalový', 'lukas@example.com', '+420 600 000 104', 'Praha 8 a 9, jen v praxi', 8, 'pausal', NULL, 'Začínám na sebe, volné kapacity hlavně dopoledne.', 'ig'),
  ('00000000-0000-4000-8000-0000000000a5', now() - interval '1 day', 'prihlaska', 'Mgr. Hana Šlachová', 'hana@example.com', '+420 600 000 105', 'Praha 5, domácí návštěvy', 2, 'nevim', NULL, NULL, 'direct')
ON CONFLICT (id) DO NOTHING;
`,
  },
];
