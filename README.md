# Fyzio hned

Prototyp pro pilot: web, kde si lidé v bolesti rychle objednají sezení u nezávislého fyzioterapeuta, a administrace, která ukazuje, ze kterého kanálu objednávky přicházejí. Terapie, platba i komunikace probíhají mimo appku. Stejný základ jako [Architipy](https://github.com/oom-repa/architipy).

**Stack:** Next.js 16 (App Router) + TypeScript + Tailwind, Neon Postgres + Drizzle (jen query builder), Neon Auth (jen administrace, registrace jen pro pozvané). Hosting Vercel (`fra1`), `Dockerfile` jako záložní cesta.

## Kontext

Co appka řeší a proč. Tahle sekce je zadání pro vývojáře a coding agenty; zbytek README popisuje, co je hotové a jak to spustit.

### Problém
Fyzioterapeutů je nedostatek: na klinice nebo v nemocnici je termín za měsíc a lidé v bolesti hledají pomoc hned. Fyzioterapeuti jsou přitom špatně placení a řada z nich by šla na sebe, ale bojí se, že nebudou mít klienty.

### Pro koho
Klienti: samoplátci v bolesti. Nabídka: nezávislí fyzioterapeuti, v pilotu jeden až dva.

### Co má appka dělat
- Úvodní stránka s důrazem na rychlý termín (tento týden, ne za měsíc), oba produkty s cenami, zachycení kanálu z adresy do cookie.
- Dva produkty v konfiguraci: jedno sezení a balíček pěti sezení jako pokračování.
- Objednávka: produkt, jméno, e-mail, telefon, co bolí, jak dlouho potíže trvají, akutnost (akutní, chronické, prevence), oblast, preferované časy.
- Potvrzení: ozve se fyzioterapeut a domluví termín i místo.
- Administrace: souhrn (objednávky celkem, podle kanálu, podíl proběhlých, spokojenost, podíl s balíčkem), seznam s filtry, u objednávky změna stavu, přiřazení fyzioterapeuta, poznámka, spokojenost a „koupil balíček“.
- Záměrně skoro stejná appka jako Architipy: stejná architektura a rozsah, jiný obor.

### Co záměrně není v rozsahu
- Platby, e-maily, účty pro klienty i fyzioterapeuty, automatické párování, chat, kalendář a rezervační sloty, recenze, AI, analytické knihovny.

### Hotovo, když
1. Návštěvník přijde přes `/?ref=fb`, vyplní objednávku a vidí potvrzení; objednávka je v administraci s kanálem `fb`.
2. Admin změní stav, přiřadí fyzioterapeuta, doplní spokojenost a „koupil balíček“.
3. Metriky ukazují rozpad podle kanálu a konverze. Vše česky, na mobilu, nikde platba ani e-mail.

### Kde je potenciál a co má prototyp ověřit
- Ověřit: zaplatí klienti za rychlý termín? Co stojí získání klienta? Jsou fyzioterapeuti ochotní za přivedené klienty platit?
- Slabé místo modelu: dobří fyzioterapeuti mají plno a o klienty nestojí. Za klienty zaplatí jen noví, mobilní nebo ti, kdo berou akutní termíny.
- Doporučený začátek je úzká nika: akutní termín do 48 hodin a fyzioterapie domů, s ručně vybranou skupinou terapeutů v jednom městě.
- Postup po fázích: nejdřív ruční pilot bez kódu, pak test kanálu a obcházení, až potom tenká appka. Nejdřív ověřit model na Architipy.
- Alternativní směr z analýz: nástroj pro fyzioterapeuty (domácí cvičební plány, připomínky), ne tržiště.

### Rizika a hranice
- Obcházení platformy: opakované návštěvy si klient s terapeutem domluví napřímo, takže platit musí strana nabídky.
- Popis potíží je zdravotní údaj.
- Jakmile by appka radila s léčbou, jde o regulovanou oblast. Appka jen předává objednávku.
- Terapie, platba i komunikace probíhají mimo appku.

### Zásady pro prototyp
- Řeší se hlavní průchod, ne okrajové stavy. Appka má vypadat jako hotový produkt, uvnitř zůstat jednoduchá.
- Nemusí být v produkční kvalitě, ale musí jít snadno hlásit a rychle opravovat chyby.
- Rozhoduje, jestli prototyp ukáže podnikatelský potenciál nápadu.
- Repo je veřejné: žádná tajemství, v seedu jen vymyšlená data.

## Demo

Stejný text je v appce na stránce `/o-demu` („O tomto demu“, odkaz z přihlašovací stránky, patičky i administrace); při změně upravit obojí.

Fyzio hned propojuje lidi v bolesti s nezávislými fyzioterapeuty, kteří mají volno ještě tento týden. Klient vyplní krátkou objednávku, provozovatel ji předá fyzioterapeutovi a ten se klientovi ozve. Terapie, platba i domluva termínu probíhají mimo appku. Všechna jména, kontakty a objednávky v demu jsou vymyšlené.

**Role:** klient (bez přihlášení, úvodní stránka a objednávka), fyzioterapeutka Klára (`fyzioterapeutka.klara` / `demo`, jen objednávky přiřazené jí), provozovatel (`provozovatel` / `demo`, celá administrace), fyzioterapeut, který se chce přidat (bez přihlášení, stránka „Jsem fyzioterapeut“).

**Opravdu funguje**
- Objednávka sezení nebo balíčku na `/objednat` se opravdu uloží a hned je vidět v administraci.
- Kanál, odkud člověk přišel (`?ref=…`, `utm_source`, `utm_campaign`), se zapamatuje a ukáže u objednávky i v metrikách.
- Administrace provozovatele: metriky, rozpad podle kanálu, filtry, změna stavu, přiřazení fyzioterapeuta, spokojenost, „koupil balíček“ a poznámka.
- Pohled fyzioterapeutky: vidí jen objednávky přiřazené jí a může u nich měnit stav.
- Stránka „Jsem fyzioterapeut“: přihláška se uloží, provozovatel ji vidí v administraci, může ji schválit a pak terapeuta přiřazovat k objednávkám.
- Zpětná vazba (tlačítko vpravo dole) a otázka po objednávce se ukládají a jsou vidět v administraci.
- Tlačítko „Přegenerovat demo data“ vrátí demo do výchozího stavu.

**Simulované nebo chybí**
- Nikde se neplatí. Ceny jsou ukázkové, platba by probíhala až na místě u fyzioterapeuta.
- Neposílají se e-maily ani SMS. Potvrzení objednávky je jen na obrazovce a fyzioterapeut v demu nikomu nevolá.
- Termíny se nerezervují v kalendáři, domlouvají se telefonicky mimo appku.
- Přiřazení objednávky k fyzioterapeutovi dělá provozovatel ručně, automatické párování není.
- Klienti nemají účty. Fyzioterapeut má účet jen v demu (Klára), přihlášení terapeuti účet nedostávají.
- Podmínky platby pro fyzioterapeuty nejsou stanovené, stránka „Jsem fyzioterapeut“ jen zjišťuje, co by jim vyhovovalo.

**Ukázka za pět minut**
1. *Objednávka jako klient:* otevřete úvodní stránku s `?ref=prezentace`, klikněte na „Objednat sezení“ a vyplňte formulář. Uvidíte potvrzení a otázku na rychlost a cenu.
2. *Administrace provozovatele:* „Vyzkoušet demo“ → „Vyzkoušet jako Provozovatel“. Nová objednávka je nahoře s kanálem „prezentace“. Přiřaďte ji Mgr. Kláře Pohybové a změňte stav na „Kontaktováno“.
3. *Pohled fyzioterapeutky:* odhlaste se a zvolte „Vyzkoušet jako Fyzioterapeutka Klára“. Vidí jen svoje objednávky, včetně té právě přiřazené.
4. *Strana nabídky:* na stránce „Jsem fyzioterapeut“ (odkaz v patičce) vyplňte přihlášku. Jako provozovatel ji najdete v sekci „Fyzioterapeuti a přihlášky“; po nastavení „Aktivní“ jde terapeuta přiřazovat k objednávkám.
5. *Úklid:* v administraci provozovatele klikněte na „Přegenerovat demo data“.

### Přegenerování demo dat

Tlačítko „Přegenerovat demo data“ (administrace provozovatele a `/o-demu` po přihlášení provozovatele) po potvrzení v jedné transakci smaže objednávky, přihlášky fyzioterapeutů a odpovědi na otázku po objednávce, nahraje výchozí sadu z `lib/demo-seed.ts` (data relativně k dnešku) a znovu založí nebo opraví demo účty všech rolí (`lib/demo-reset.ts`). Hlášení ze zpětné vazby (chyba / nápad / dojem) zůstávají. Automatické testy (`tests/`) databázi nepoužívají, takže po sobě nic nenechávají; test hlídá, že výchozí sada neobsahuje testovací zbytky.

## Jak to funguje

- `/` – landing s nabídkou. Parametr `?ref=`, `utm_source` nebo `utm_campaign` uloží `proxy.ts` do cookie (30 dní).
- `/objednat` – objednávka (sezení / balíček, kontakt, co bolí, jak dlouho, akutnost, oblast, časy). Server action `app/objednat/actions.ts` uloží lead s kanálem z cookie (jinak `direct`).
- `/hotovo` – potvrzení. Žádný e-mail se neposílá.
- Formulář vyžaduje výslovný souhlas se zpracováním zdravotních údajů, informace jsou na `/zpracovani-udaju`.
- Akvizice podle kanálu (`lib/acquisition.ts`): `components/visit-counter.tsx` započítá návštěvu úvodní stránky (`POST /api/visit`, čítač po dnech), náklady a hranici CAC zadává admin v tabulce kanálů.
- `/pro-fyzioterapeuty` – strana nabídky („Jsem fyzioterapeut“): co terapeut získá, varianty platby (poplatek za předaného klienta / měsíční paušál, bez konkrétních částek) a přihláška (jméno, kontakt, lokalita, kapacita týdně, preferovaná varianta, kolik by platil vlastními slovy). Server action `app/pro-fyzioterapeuty/actions.ts` uloží přihlášku do tabulky `physios` s kanálem z cookie.
- `/admin` – po přihlášení (`/prihlaseni`): metriky, rozpad podle kanálu, filtr, úprava stavu, přiřazení fyzioterapeuta (aktivní z tabulky `physios`), poznámka, spokojenost a „koupil balíček“; provozovatel vidí i sekci „Fyzioterapeuti a přihlášky“ (souhrn podle preferované platby, stav přihlášky Nová / Aktivní / Odmítnuto); u objednávky odpověď na otázku o rychlosti a ceně, dole posledních 20 zpětných vazeb.
- Zpětná vazba: tlačítko vpravo dole na každé stránce včetně administrace (Chyba / Nápad / Dojem, diktování, nepovinné „Kdo jste“), na `/hotovo` otázka „Do kdy termín potřebujete a kolik byste dali za termín do 48 hodin?“ (palec + věta, jednou za návštěvu). `POST /api/feedback` uloží do tabulky `feedback` s kanálem z cookie, ID objednávky (ne popis potíží), účtem, rolí, verzí (commit), prohlížečem, oknem a poslední chybou z konzole; s `FEEDBACK_GITHUB_TOKEN` založí i issue v `FEEDBACK_GITHUB_REPO` (výchozí `oom-repa/zpetna-vazba`) se štítkem `fyzio-app`. Osobní odkaz `?od=jmeno` se uloží do cookie a přidá ke zpětné vazbě.

## Struktura

- `lib/products.ts` – nabídka, ceny, stavy, číselníky a čtení kanálu z URL (vše na jednom místě)
- `lib/physio-format.ts` + `lib/physios.ts` – fyzioterapeuti: stavy přihlášky, varianty platby, souhrn; čtení z DB (dokud na prostředí chybí migrace `003_physios.sql`, nabídne ukázková jména)
- `lib/metrics.ts` – souhrn pro administraci
- `lib/feedback.ts` + `lib/feedback-format.ts` – uložení zpětné vazby a issue na GitHubu; `components/feedback-*.tsx`, `components/after-order-question.tsx` – panel a otázka
- `lib/schema.ts` + `migrations/NNN_*.sql` – tabulky `leads`, `feedback` a `physios`; `scripts/migrate.mjs` migrace spouští (na Vercelu při produkčním buildu)
- `lib/auth.ts` – Neon Auth (`requireAdmin()` v administraci)
- `lib/demo-seed.ts` – výchozí ukázková data (dřív `seed.sql`): deset fiktivních objednávek (část přiřazená demo fyzioterapeutce), dvě odpovědi na otázku o rychlosti, dva aktivní fyzioterapeuti a tři přihlášky; nahrává se při buildu, data relativně k dnešku
- `lib/demo-reset.ts` – „Přegenerovat demo data“ (smazání a nové nahrání výchozí sady, demo účty)
- `lib/demo-account.ts` + `lib/demo-provision.ts` – demo účty po rolích a jejich automatické založení
- `tests/` – `node --test`

Vyzkoušení: každá role má vlastní demo účet (`lib/demo-account.ts`), na přihlašovací stránce jsou jako tlačítka „Vyzkoušet jako …“ s přihlašovacím jménem. Heslo je pro všechny `demo`. Server jméno přeloží na skrytý technický e-mail účtu a skutečné heslo z env `DEMO_PASSWORD`; uživatel e-mail nikdy nevidí ani nezadává. Role je pevně daná e-mailem účtu, změnit ji nejde. Demo účty jsou veřejný přístup a mění i objednávky z formuláře, ať jde předvést celý průchod; „Přegenerovat demo data“ je smaže. Před ostrým provozem je potřeba je od skutečných dat oddělit.

| Jméno / heslo | Role | Co vidí |
|---|---|---|
| `fyzioterapeutka.klara` / `demo` | fyzioterapeut | fyzioterapeutka Mgr. Klára Pohybová: jen objednávky přiřazené jí (v ukázkových datech jich má pět), přiřazení měnit nemůže |
| `provozovatel` / `demo` | provozovatel | celá administrace s fiktivními daty |
| bez přihlášení | klient | `/objednat` |

Přihlašovací jméno je role + křestní jméno (malá písmena bez diakritiky); v appce se místo technického e-mailu ukazuje jméno účtu (např. „Mgr. Klára Pohybová“). Starší `demo` / `demo` funguje dál jako alias pro provozovatele, stejně tak `demo1` (fyzioterapeutka) a `demo2` (provozovatel); na stránce se neukazují.

### Demo účty a ukázková data se zakládají samy

Nic se neregistruje ani nespouští ručně. `npm run vercel-build` (na Vercelu jen produkční build) po migracích:

1. `scripts/seed.mjs` nahraje výchozí data z `lib/demo-seed.ts` (idempotentně, `ON CONFLICT DO NOTHING`).
2. `scripts/demo-accounts.mjs` zavolá `ensureDemoAccount` (`lib/demo-provision.ts`) pro každý demo účet:
   - podívá se do schématu `neon_auth` (stejná DB jako `DATABASE_URL`), jestli účet existuje;
   - chybí-li, zaregistruje ho oficiálně přes `POST <NEON_AUTH_BASE_URL>/sign-up/email` s hlavičkou `Origin` produkční adresy (`VERCEL_PROJECT_PRODUCTION_URL`, musí být v Neon Auth → trusted domains); heslo hashuje Neon Auth a projde i webhook `user.before_create` (demo e-maily povoluje vždy);
   - nastaví `emailVerified = true`, kdyby Neon Auth vyžadoval ověření e-mailu;
   - srovná jméno účtu se jménem v `lib/demo-account.ts` (dřívější „Demo – …“ přejmenuje);
   - nesedí-li heslo účtu na `DEMO_PASSWORD`, přepíše hash ve formátu Better Auth (scrypt, `salt:klíč`).
   Build tím nikdy neshodí; co se nepovede, je v logu buildu.
3. Pojistka: když přihlášení demo účtu selže (401/403), `app/api/auth/[...path]` zavolá totéž `ensureDemoAccount` (s Origin z požadavku) a přihlášení zopakuje.

Ručně jde totéž spustit `npm run db:seed` a `npm run db:demo-accounts`.

## Spuštění

```bash
cp .env.example .env.local   # hodnoty z Neon konzole
npm install
npm run db:migrate && npm run db:seed && npm run db:demo-accounts
npm run dev
npm test && npm run lint && npm run build
```

Adminem je účet, jehož e-mail je v `ADMIN_EMAILS` (čárkami oddělený seznam), a demo účet provozovatele (natvrdo v kódu); demo fyzioterapeut vidí v `/admin` jen své objednávky, ostatní přihlášení do `/admin` nesmí. Admin účet se zaregistruje přes `POST /api/auth/sign-up/email` (e-mail musí být v `ALLOWED_EMAILS`).

Registrace jen pro e-maily nebo domény z env `ALLOWED_EMAILS` (čárkami, např. `jan@firma.cz,@mildblue.cz`; prázdné = nikdo, přihlášení existujících účtů funguje dál): `app/api/auth/[...path]` dá hezkou hlášku, skutečnou kontrolu dělá blokující webhook Neon Auth `user.before_create` (`app/api/neon-auth-webhook`, `lib/neon-auth-webhook.ts`), nastavený v Neon Auth na `https://<adresa appky>/api/neon-auth-webhook`.

## Nasazení (Vercel)

Projekt napojený na repo, framework **Next.js**, region `fra1`, build command `npm run vercel-build`, proměnné z `.env.example` jako *sensitive*. V Neonu přidat produkční adresu do *Auth → trusted domains*. Každý push do `master` nasazuje. Postup: `PLAYBOOK.md` v `oom-repa/factory`.

Docker: `docker build -t fyzio-app . && docker run -p 3000:3000 --env-file .env.local fyzio-app` (migrace, seed a demo účty proběhnou při startu).
