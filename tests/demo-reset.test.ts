import assert from "node:assert/strict";
import { test } from "node:test";
import { resetDemoData } from "../lib/demo-reset.ts";
import { DEMO_SEED } from "../lib/demo-seed.ts";
import { DEMO_LEAD_ID_PREFIX } from "../lib/demo-account.ts";

function fakeQuery(tables: { leads: boolean; feedback: boolean; physios: boolean }, failOn?: string) {
  const log: string[] = [];
  const query = async (sql: string) => {
    log.push(sql.trim().split("\n").find((l) => !l.startsWith("--"))!.trim());
    if (failOn && sql.includes(failOn)) throw new Error("chyba");
    return { rows: sql.includes("to_regclass") ? [tables] : [] };
  };
  return { log, query };
}

test("přegenerování: smaže demo data a nahraje výchozí sadu v jedné transakci", async () => {
  const { log, query } = fakeQuery({ leads: true, feedback: true, physios: true });
  const { skipped } = await resetDemoData(query);
  assert.deepEqual(skipped, []);
  assert.equal(log[1], "BEGIN");
  assert.ok(log[2].startsWith("DELETE FROM feedback WHERE kind = 'otazka'"));
  assert.equal(log[3], "DELETE FROM leads");
  assert.equal(log[4], "DELETE FROM physios");
  assert.equal(log.filter((l) => l.startsWith("INSERT INTO")).length, DEMO_SEED.length);
  assert.equal(log.at(-1), "COMMIT");
});

test("přegenerování: tabulku bez migrace přeskočí, při chybě vrátí transakci", async () => {
  const missing = fakeQuery({ leads: true, feedback: true, physios: false });
  assert.deepEqual((await resetDemoData(missing.query)).skipped, ["physios"]);
  assert.ok(!missing.log.some((l) => l.includes("physios")));

  const failing = fakeQuery({ leads: true, feedback: true, physios: true }, "INSERT INTO physios");
  await assert.rejects(resetDemoData(failing.query));
  assert.equal(failing.log.at(-1), "ROLLBACK");
});

test("výchozí sada: data relativně k dnešku, demo id, žádné testovací zbytky", () => {
  for (const { sql } of DEMO_SEED) {
    assert.match(sql, /now\(\) - interval/);
    assert.match(sql, /ON CONFLICT \(id\) DO NOTHING/);
    assert.doesNotMatch(sql, /test|e2e|zkušeb|lorem|asdf/i);
    const ids = sql.match(/'[0-9a-f-]{36}'/g) ?? [];
    assert.ok(ids.length > 0);
    for (const id of ids) assert.ok(id.slice(1).startsWith(DEMO_LEAD_ID_PREFIX), id);
  }
});
