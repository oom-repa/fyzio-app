import assert from "node:assert/strict";
import { test } from "node:test";
import { clean, issueBody, issueTitle, odFromParams } from "../lib/feedback-format.ts";

test("osobní odkaz ?od=: ořízne, prázdné je null", () => {
  assert.equal(odFromParams(new URLSearchParams("od=%20Jana%20")), "Jana");
  assert.equal(odFromParams(new URLSearchParams("od=")), null);
  assert.equal(odFromParams(new URLSearchParams("ref=fb")), null);
});

test("clean: prázdné → null, dlouhé se ořízne", () => {
  assert.equal(clean("  "), null);
  assert.equal(clean(42), null);
  assert.equal(clean("abcdef", 3), "abc");
});

test("issue: odpověď na otázku o rychlosti nese kanál, palec a objednávku", () => {
  const f = {
    kind: "otazka" as const,
    question: "Do kdy termín potřebujete?",
    rating: "nahoru" as const,
    message: "Do pátku",
    channel: "fb",
    od: "jana",
    leadId: "00000000-0000-4000-8000-000000000001",
  };
  assert.equal(issueTitle("fyzio-app", f), "[fyzio-app] Rychlost a cena 👍: Do pátku");
  const body = issueBody(f);
  assert.match(body, /\| Kanál \| fb \|/);
  assert.match(body, /\| Odkaz \?od= \| jana \|/);
  assert.match(body, /\| Objednávka \| 00000000-/);
  assert.doesNotMatch(body, /Účet/);
});
