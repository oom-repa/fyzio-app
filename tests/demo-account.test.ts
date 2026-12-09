import assert from "node:assert/strict";
import { test } from "node:test";
import { DEMO_ACCOUNTS, DEMO_EMAIL, canEditLead, demoAccountByEmail, resolveDemoLogin } from "../lib/demo-account.ts";
import { isEmailAllowed } from "../lib/allowed-emails.ts";

test("demo / demo se přeloží na demo účet", () => {
  assert.deepEqual(resolveDemoLogin("demo", "demo", "smyslene-heslo"), { email: DEMO_EMAIL, password: "smyslene-heslo" });
  assert.deepEqual(resolveDemoLogin(" Demo ", "demo", "smyslene-heslo"), { email: DEMO_EMAIL, password: "smyslene-heslo" });
});

test("ostatní přihlášení i chybějící heslo demo účtu projdou beze změny", () => {
  assert.deepEqual(resolveDemoLogin("jan@firma.cz", "heslo123", "x"), { email: "jan@firma.cz", password: "heslo123" });
  assert.deepEqual(resolveDemoLogin("demo", "spatne", "x"), { email: "demo", password: "spatne" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", undefined), { email: "demo", password: "demo" });
  assert.deepEqual(resolveDemoLogin("demo", "demo", ""), { email: "demo", password: "demo" });
});

test("demo-fyzio / demo se přeloží na demo účet fyzioterapeuta", () => {
  const fyzio = DEMO_ACCOUNTS.find((a) => a.login === "demo-fyzio")!;
  assert.deepEqual(resolveDemoLogin("demo-fyzio", "demo", "x"), { email: fyzio.email, password: "x" });
  assert.equal(demoAccountByEmail(fyzio.email)?.role, "fyzioterapeut");
  assert.ok(fyzio.physio);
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
