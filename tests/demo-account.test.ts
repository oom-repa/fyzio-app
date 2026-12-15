import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_ACCOUNTS, DEMO_EMAIL, canEditLead, demoAccountByEmail, demoAccountByLogin, displayName, resolveDemoLogin } from "../lib/demo-account.ts";
import { FALLBACK_PHYSIOS } from "../lib/physio-format.ts";
import { isEmailAllowed } from "../lib/allowed-emails.ts";

test("personalizovaná jména v pořadí rolí, provozovatel je poslední", () => {
  assert.deepEqual(
    DEMO_ACCOUNTS.map((a) => [a.login, a.role, a.name]),
    [
      ["fyzioterapeutka.klara", "fyzioterapeut", "Mgr. Klára Pohybová"],
      ["provozovatel", "provozovatel", "Provozovatel"],
    ],
  );
  for (const a of DEMO_ACCOUNTS) assert.match(a.login, /^[a-z]+(\.[a-z]+)?$/);
  assert.equal(DEMO_ACCOUNTS.at(-1)!.email, DEMO_EMAIL);
});

test("staré demoN zůstávají jako skryté aliasy", () => {
  assert.equal(demoAccountByLogin("demo1")?.login, "fyzioterapeutka.klara");
  assert.equal(demoAccountByLogin("demo2")?.login, "provozovatel");
});

test("jméno / demo se přeloží na technický e-mail a DEMO_PASSWORD", () => {
  for (const a of DEMO_ACCOUNTS) {
    assert.deepEqual(resolveDemoLogin(a.login, "demo", "tajne"), { email: a.email, password: "tajne" });
    assert.deepEqual(resolveDemoLogin(a.login.toUpperCase(), "demo", "tajne"), { email: a.email, password: "tajne" });
  }
  assert.deepEqual(resolveDemoLogin("demo9", "demo", "tajne"), { email: "demo9", password: "demo" });
});

test("alias demo / demo zůstává pro provozovatele", () => {
  assert.equal(demoAccountByLogin("demo")?.role, "provozovatel");
  assert.deepEqual(resolveDemoLogin("demo", "demo", "smyslene-heslo"), { email: DEMO_EMAIL, password: "smyslene-heslo" });
  assert.deepEqual(resolveDemoLogin(" Demo ", "demo", "smyslene-heslo"), { email: DEMO_EMAIL, password: "smyslene-heslo" });
});

test("ostatní přihlášení i chybějící heslo demo účtu projdou beze změny", () => {
  assert.deepEqual(resolveDemoLogin("jan@firma.cz", "heslo123", "x"), { email: "jan@firma.cz", password: "heslo123" });
  assert.deepEqual(resolveDemoLogin("demo", "spatne", "x"), { email: "demo", password: "spatne" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", undefined), { email: "demo", password: "demo" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", ""), { email: "demo", password: "demo" });
});

test("fyzioterapeutka.klara je Mgr. Klára Pohybová ze seznamu fyzioterapeutů (má data v lib/demo-seed.ts)", () => {
  const fyzio = demoAccountByLogin("fyzioterapeutka.klara")!;
  assert.equal(demoAccountByEmail(fyzio.email)?.role, "fyzioterapeut");
  assert.equal(fyzio.physio, fyzio.name);
  assert.ok(FALLBACK_PHYSIOS.includes(fyzio.physio!));
});

test("v appce se u demo účtu ukazuje jméno, ne technický e-mail", () => {
  for (const a of DEMO_ACCOUNTS) assert.equal(displayName(a.email), a.name);
  assert.equal(displayName("jan@firma.cz"), "jan@firma.cz");
});

test("každá role má vlastní demo účet a demo účty se smí registrovat", () => {
  assert.equal(new Set(DEMO_ACCOUNTS.map((a) => a.role)).size, DEMO_ACCOUNTS.length);
  assert.equal(demoAccountByEmail(DEMO_EMAIL)?.role, "provozovatel");
  for (const a of DEMO_ACCOUNTS) assert.ok(isEmailAllowed(a.email, ""));
  assert.equal(demoAccountByEmail("jan@firma.cz"), undefined);
});

test("demo účty smí měnit jen ukázkové objednávky, skutečné jen čtou", () => {
  const seedLead = "00000000-0000-4000-8000-000000000001";
  const realLead = "3f2b8c1e-9a4d-4e5f-8b6a-1c2d3e4f5a6b";
  for (const a of DEMO_ACCOUNTS) {
    assert.equal(canEditLead(a.email, seedLead), true);
    assert.equal(canEditLead(a.email, realLead), false);
  }
  assert.equal(canEditLead("admin@firma.cz", realLead), true);
});
