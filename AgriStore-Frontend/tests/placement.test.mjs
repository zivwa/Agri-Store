import assert from "node:assert/strict";
import test from "node:test";
import { completePlacement, matchesPlacement, pestsFor, typesFor } from "../src/lib/placement.ts";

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

test("category, organic and nutrient sections expose different type options", () => {
  assert.ok(typesFor("categories").some(type => type.id === "insecticides"));
  assert.ok(typesFor("organic").some(type => type.id === "organic-manure"));
  assert.ok(typesFor("nutrients").some(type => type.id === "zinc"));
  assert.equal(typesFor("store").length, 0);
});
