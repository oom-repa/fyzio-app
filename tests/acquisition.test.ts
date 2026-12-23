import assert from "node:assert/strict";
import test from "node:test";
import { parseAmount, withAcquisition } from "../lib/acquisition.ts";

test("CAC, konverze z návštěv a porovnání s hranicí", () => {
  const rows = withAcquisition(
    [
      { channel: "fb", total: 10, done: 4 },
      { channel: "ig", total: 3, done: 1 },
      { channel: "direct", total: 2, done: 0 },
    ],
    { visits: { fb: 200, letak: 30, direct: 1 }, costs: { fb: 2000, ig: 1500 }, cacLimit: 1000 },
    { total: 0, done: 0 },
  );
  const by = Object.fromEntries(rows.map((r) => [r.channel, r]));
  assert.deepEqual([by.fb.cac, by.fb.visitConversion, by.fb.underLimit], [500, 0.05, true]);
  assert.deepEqual([by.ig.cac, by.ig.visitConversion, by.ig.underLimit], [1500, null, false]);
  assert.equal(by.direct.cac, null); // bez nákladu a proběhlých nejde spočítat
  assert.equal(by.direct.visitConversion, null); // víc poptávek než návštěv
  assert.deepEqual([by.letak.visits, by.letak.total], [30, 0]);
});

test("částka z formuláře", () => {
  assert.equal(parseAmount("1 500"), 1500);
  assert.equal(parseAmount("0"), 0);
  for (const bad of ["", "-5", "abc", null]) assert.equal(parseAmount(bad), null);
});
