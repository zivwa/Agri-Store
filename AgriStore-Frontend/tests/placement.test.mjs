import assert from "node:assert/strict";
import test from "node:test";
import {
  completePlacement,
  matchesPlacement,
  pestsFor,
  placementOf,
  sections,
  typesFor,
} from "../src/lib/placement.ts";

const pests = [
  { slug: "stem-borer", cropIds: ["rice", "maize"] },
  { slug: "pink-bollworm", cropIds: ["cotton"] },
];
const product = { mainSection: "pest", categoryIds: ["pest-control"], cropTags: ["Paddy"], pestIds: ["stem-borer"] };
const selection = { section: "pest", type: "", crop: "rice", pest: "stem-borer" };

test("pest navigation and product placement use the same crop and pest matching", () => {
  assert.deepEqual(pestsFor("Paddy / Rice", pests).map(pest => pest.slug), ["stem-borer"]);
  assert.ok(completePlacement(selection, pests));
  assert.ok(!completePlacement({ ...selection, pest: "pink-bollworm" }, pests));
  assert.ok(matchesPlacement(product, selection));
  assert.ok(!matchesPlacement(product, { ...selection, crop: "cotton" }));
  assert.ok(!matchesPlacement(product, { ...selection, pest: "pink-bollworm" }));
});

test("product sections expose the requested categories and normalize legacy placements", () => {
  for (const [section, title] of [
    ["seeds", "Seeds"],
    ["insecticides", "Insecticides"],
    ["fungicides", "Fungicides"],
    ["herbicides", "Herbicides"],
    ["growth-promoters", "Growth Promoters"],
    ["nutrients", "Nutrients"],
    ["npk-micronutrients", "NPK & Micronutrients"],
  ]) {
    assert.equal(sections[section].title, title);
  }
  assert.ok(!("categories" in sections));
  assert.ok(!("npk-store" in sections));
  assert.ok(!("store-seeds" in sections));
  assert.equal(
    placementOf({ mainSection: "store-seeds", categoryIds: ["seeds"] }).section,
    "seeds",
  );
  assert.equal(
    placementOf({ mainSection: "npk-store", categoryIds: ["npk"] }).section,
    "npk-micronutrients",
  );
});

test("organic and nutrient sections expose their type options", () => {
  assert.ok(typesFor("organic").some(type => type.id === "organic-manure"));
  assert.ok(typesFor("nutrients").some(type => type.id === "zinc"));
  assert.equal(typesFor("store").length, 0);
});
