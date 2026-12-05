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
