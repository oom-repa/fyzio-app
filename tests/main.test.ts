import assert from "node:assert/strict";
import { test } from "node:test";
import { summarize } from "../lib/metrics.ts";
import { channelFromParams } from "../lib/products.ts";

test("kanál z URL: ref má přednost, pak utm_source, jinak null", () => {
  assert.equal(channelFromParams(new URLSearchParams("ref=fb&utm_source=google")), "fb");
  assert.equal(channelFromParams(new URLSearchParams("utm_source=Instagram")), "instagram");
  assert.equal(channelFromParams(new URLSearchParams("utm_campaign=jaro")), "jaro");
  assert.equal(channelFromParams(new URLSearchParams("")), null);
});

test("souhrn: počty podle kanálu a konverze", () => {
  const lead = (channel: string, status: string, satisfaction: number | null = null, boughtPackage: boolean | null = null) => ({
    channel,
    status,
    satisfaction,
    boughtPackage,
  });
  const s = summarize([
    lead("fb", "probehlo", 8, true),
    lead("fb", "nova"),
    lead("direct", "probehlo", 10, false),
    lead("google", "zruseno"),
  ]);
  assert.equal(s.total, 4);
  assert.equal(s.conversion, 0.5);
  assert.equal(s.avgSatisfaction, 9);
  assert.equal(s.packageConversion, 0.5);
  assert.deepEqual(s.channels[0], { channel: "fb", total: 2, done: 1 });
});

test("fyzioterapeuti: souhrn přihlášek podle stavu a preferované platby", async () => {
  const { summarizePhysios, isMissingTable } = await import("../lib/physio-format.ts");
  const s = summarizePhysios([
    { status: "aktivni", paymentPreference: "za_klienta", capacityPerWeek: 6 },
    { status: "aktivni", paymentPreference: "pausal", capacityPerWeek: null },
    { status: "prihlaska", paymentPreference: "za_klienta", capacityPerWeek: 3 },
    { status: "odmitnuto", paymentPreference: "nevim", capacityPerWeek: 2 },
  ]);
  assert.equal(s.total, 4);
  assert.equal(s.newApplications, 1);
  assert.equal(s.active, 2);
  assert.equal(s.activeCapacity, 6);
  assert.deepEqual(s.byPreference, { za_klienta: 2, pausal: 1, nevim: 1 });
  assert.ok(isMissingTable({ code: "42P01" }));
  assert.ok(isMissingTable({ cause: { code: "42P01" } }));
  assert.ok(!isMissingTable(new Error("jiná chyba")));
});
