import assert from "node:assert/strict";
import { test } from "node:test";
import { appOrigin, ensureDemoAccount, hashPassword, verifyPassword, type Query } from "../lib/demo-provision.ts";

const account = { email: "demo-test@fyzio-app-demo.cz", name: "Mgr. Testovací Fyzio" };

type Row = { id: string; email: string; name: string | null; emailVerified: boolean; password: string | null };

/** Falešné schéma neon_auth v paměti: rozumí jen dotazům z lib/demo-provision.ts. */
function fakeDb(rows: Row[]) {
  const calls: string[] = [];
  const query: Query = async (sql, params = []) => {
    calls.push(sql.trim().split(/\s+/)[0]);
    if (sql.includes("SELECT")) {
      const row = rows.find((r) => r.email === params[0]);
      return { rows: row ? [{ id: row.id, name: row.name, emailVerified: row.emailVerified, password: row.password }] : [] };
    }
    const row = rows.find((r) => r.id === params[0])!;
    if (sql.includes('SET "emailVerified"')) row.emailVerified = true;
    else if (sql.includes("SET name")) row.name = String(params[1]);
    else if (sql.includes("UPDATE neon_auth.account")) row.password = String(params[1]);
    else if (sql.includes("INSERT INTO neon_auth.account")) row.password = String(params[2]);
    return { rows: [] };
  };
  return { query, calls };
}

function fakeFetch(onSignUp: (body: Record<string, string>, headers: Headers) => Response) {
  const requests: string[] = [];
  const fn = (async (url: string, init: RequestInit) => {
    requests.push(url);
    return onSignUp(JSON.parse(String(init.body)), new Headers(init.headers));
  }) as typeof fetch;
  return { fn, requests };
}

test("hash hesla ve formátu Better Auth (salt:klíč) jde ověřit", async () => {
  const hash = await hashPassword("tajne-heslo");
  assert.match(hash, /^[0-9a-f]{32}:[0-9a-f]{128}$/);
  assert.equal(await verifyPassword(hash, "tajne-heslo"), true);
  assert.equal(await verifyPassword(hash, "jine-heslo"), false);
  assert.equal(await verifyPassword("rozbity", "tajne-heslo"), false);
});

test("chybějící účet se zaregistruje přes Neon Auth s Origin a označí jako ověřený", async () => {
  const rows: Row[] = [];
  const db = fakeDb(rows);
  const hash = await hashPassword("tajne-heslo"); // Neon Auth heslo zahashuje sám
  const fetch = fakeFetch((body, headers) => {
    assert.equal(headers.get("origin"), "https://fyzio.example");
    assert.equal(body.name, account.name);
    rows.push({ id: "u1", email: body.email, name: body.name, emailVerified: false, password: hash });
    return Response.json({ user: {} });
  });
  const out = await ensureDemoAccount({
    account,
    password: "tajne-heslo",
    authBaseUrl: "https://auth.example/neondb/auth/",
    origin: "https://fyzio.example",
    query: db.query,
    fetch: fetch.fn,
  });
  assert.equal(out.result, "založen");
  assert.deepEqual(fetch.requests, ["https://auth.example/neondb/auth/sign-up/email"]);
  assert.equal(rows[0].emailVerified, true);
});

test("existující účet se správným heslem zůstane beze změny a bez volání API", async () => {
  const rows: Row[] = [{ id: "u1", email: account.email, name: account.name, emailVerified: true, password: await hashPassword("tajne-heslo") }];
  const db = fakeDb(rows);
  const fetch = fakeFetch(() => assert.fail("nemá registrovat"));
  const out = await ensureDemoAccount({ account, password: "tajne-heslo", authBaseUrl: "x", origin: "x", query: db.query, fetch: fetch.fn });
  assert.equal(out.result, "existuje");
  assert.deepEqual(db.calls, ["SELECT"]);
});

test("existující účet s jiným heslem nebo neověřeným e-mailem se opraví", async () => {
  const rows: Row[] = [{ id: "u1", email: account.email, name: account.name, emailVerified: false, password: await hashPassword("stare-heslo") }];
  const db = fakeDb(rows);
  const out = await ensureDemoAccount({ account, password: "nove-heslo", authBaseUrl: "x", origin: "x", query: db.query });
  assert.equal(out.result, "opraven");
  assert.equal(rows[0].emailVerified, true);
  assert.equal(await verifyPassword(rows[0].password!, "nove-heslo"), true);
});

test("existující účet se starým jménem (např. „Demo – fyzioterapeut“) se přejmenuje", async () => {
  const rows: Row[] = [{ id: "u1", email: account.email, name: "Demo – test", emailVerified: true, password: await hashPassword("tajne-heslo") }];
  const db = fakeDb(rows);
  const out = await ensureDemoAccount({ account, password: "tajne-heslo", authBaseUrl: "x", origin: "x", query: db.query });
  assert.equal(out.result, "opraven");
  assert.equal(rows[0].name, account.name);
});

test("odmítnutá registrace vrátí chybu, nevyhodí výjimku", async () => {
  const db = fakeDb([]);
  const fetch = fakeFetch(() => Response.json({ message: "Registrace je jen pro pozvané" }, { status: 403 }));
  const out = await ensureDemoAccount({ account, password: "p", authBaseUrl: "x", origin: "x", query: db.query, fetch: fetch.fn });
  assert.equal(out.result, "chyba");
  assert.match(out.detail!, /403/);
});

test("Origin pro build z produkční adresy Vercelu", () => {
  assert.equal(appOrigin({ VERCEL_PROJECT_PRODUCTION_URL: "fyzio-app.vercel.app" }), "https://fyzio-app.vercel.app");
  assert.equal(appOrigin({}), "http://localhost:3000");
});
