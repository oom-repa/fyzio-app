# Fyzio hned

Prototyp pro pilot: web, kde si lidé v bolesti rychle objednají sezení u nezávislého fyzioterapeuta, a administrace, která ukazuje, ze kterého kanálu objednávky přicházejí. Terapie, platba i komunikace probíhají mimo appku. Zadání: [Trello karta](https://trello.com/c/Lw6au9U2). Stejný základ jako [Architipy](https://github.com/oom-repa/architipy).

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind, Neon Postgres + Drizzle (jen query builder), Neon Auth (jen admin, registrace vypnutá). Hosting Vercel (`fra1`), `Dockerfile` jako záložní cesta.

## Jak to funguje

- `/` – landing s nabídkou. Parametr `?ref=`, `utm_source` nebo `utm_campaign` uloží `proxy.ts` do cookie (30 dní).
- `/objednat` – objednávka (sezení / balíček, kontakt, co bolí, jak dlouho, akutnost, oblast, časy). Server action `app/objednat/actions.ts` uloží lead s kanálem z cookie (jinak `direct`).
- `/hotovo` – potvrzení. Žádný e-mail se neposílá.
- `/admin` – po přihlášení (`/prihlaseni`): metriky, rozpad podle kanálu, filtr, úprava stavu, přiřazení fyzioterapeuta, poznámka, spokojenost a „koupil balíček“.

## Struktura

- `lib/products.ts` – nabídka, ceny, stavy, číselníky, seznam fyzioterapeutů a čtení kanálu z URL (vše na jednom místě)
- `lib/metrics.ts` – souhrn pro administraci
- `lib/schema.ts` + `migrations/NNN_*.sql` – tabulka `leads`; `scripts/migrate.mjs` migrace spouští (na Vercelu při produkčním buildu)
- `lib/auth.ts` – Neon Auth (`requireAdmin()` v administraci)
- `seed.sql` – tři fiktivní objednávky
- `tests/` – `node --test`

Vyzkoušení: na přihlašovací stránce jméno `demo` a heslo `demo` – server je přeloží na demo účet `demo@fyzio-app-demo.cz` s fiktivními daty (`lib/demo-account.ts`), jeho heslo je v env `DEMO_PASSWORD`.

## Spuštění

```bash
cp .env.example .env.local   # hodnoty z Neon konzole
npm install
npm run db:migrate && npm run db:seed
npm run dev
npm test && npm run lint && npm run build
```

Adminem je jen účet, jehož e-mail je v `ADMIN_EMAILS` (čárkami oddělený seznam); ostatní přihlášení do `/admin` nesmí. Admin účet se zaregistruje přes `POST /api/auth/sign-up/email` (e-mail musí být v `ALLOWED_EMAILS`).

Registrace jen pro e-maily nebo domény z env `ALLOWED_EMAILS` (čárkami, např. `jan@firma.cz,@mildblue.cz`; prázdné = nikdo, přihlášení existujících účtů funguje dál): `app/api/auth/[...path]` dá hezkou hlášku, skutečnou kontrolu dělá blokující webhook Neon Auth `user.before_create` (`app/api/neon-auth-webhook`, `lib/neon-auth-webhook.ts`), nastavený v Neon Auth na `https://<adresa appky>/api/neon-auth-webhook`.

## Nasazení (Vercel)

Projekt napojený na repo, framework **Next.js**, region `fra1`, build command `npm run vercel-build`, proměnné z `.env.example` jako *sensitive*. V Neonu přidat produkční adresu do *Auth → trusted domains*. Každý push do `master` nasazuje. Postup: `PLAYBOOK.md` v `oom-repa/factory`.

Docker: `docker build -t fyzio-app . && docker run -p 3000:3000 --env-file .env.local fyzio-app` (migrace proběhnou při startu).
