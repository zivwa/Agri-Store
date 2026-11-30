import test from "node:test";
import assert from "node:assert/strict";
import { addToCart, setCartQuantity, cartTotals } from "../src/lib/cart.ts";
import {
  matchesCategory,
  matchesCategoryId,
  matchesCrop,
  matchesStage,
} from "../src/lib/catalogue.ts";
const product = {
  id: "spider",
  name: "Spider",
  price: 3690,
  mrp: 3950,
  stock: 5,
  pack: "1 L",
  category: "Pest Management",
  crop: ["Paddy", "Tomato"],
};
test("different pack sizes remain separate and retain their own prices", () => {
  let cart = addToCart([], product, 2, "100 ml", 425);
  cart = addToCart(cart, product, 1, "1 L", 3690);
  assert.equal(cart.length, 2);
  assert.equal(cartTotals(cart).subtotal, 4540);
  assert.equal(cart[0].price, 425);
});
test("repeated additions merge and cannot exceed available stock", () => {
  let cart = addToCart([], product, 4);
  cart = addToCart(cart, product, 4);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 5);
});
test("products without tracked stock can be added repeatedly", () => {
  const untrackedProduct = { ...product, stock: null };
  let cart = addToCart([], untrackedProduct, 4);
  cart = addToCart(cart, untrackedProduct, 4);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].quantity, 8);
});
test("removing one pack does not remove another pack of the same product", () => {
  let cart = addToCart([], product, 1, "100 ml", 425);
  cart = addToCart(cart, product, 1, "1 L", 3690);
  cart = setCartQuantity(cart, "spider", "100 ml", 0);
  assert.equal(cart.length, 1);
  assert.equal(cart[0].pack, "1 L");
});
test("delivery charge applies only to a nonempty cart below the free shipping threshold", () => {
  assert.deepEqual(cartTotals([]), { subtotal: 0, shipping: 0, total: 0 });
  assert.equal(cartTotals([{ price: 480, quantity: 1 }]).total, 579);
  assert.equal(cartTotals([{ price: 1999, quantity: 1 }]).shipping, 0);
});
test("category links recognize fertilizer and crop protection aliases", () => {
  assert.equal(matchesCategory(product, "Crop Protection"), true);
  assert.equal(
    matchesCategory({ ...product, category: "Crop Nutrition" }, "Fertilizers"),
    true,
  );
  assert.equal(
    matchesCategory(
      { ...product, category: "Store", categories: ["Seeds"] },
      "Seeds",
    ),
    true,
  );
  assert.equal(matchesCategory(product, "Seeds"), false);
});
test("category ID filters include only products assigned to the selected category", () => {
  const seeds = { categoryIds: ["seeds", "organic-natural"] };
  assert.equal(matchesCategoryId(seeds, "seeds"), true);
  assert.equal(matchesCategoryId(seeds, "insecticides"), false);
  assert.equal(matchesCategoryId(undefined, "seeds"), false);
});
test("crop and stage links select relevant catalogue data", () => {
  assert.equal(matchesCrop(product, "Rice"), true);
  assert.equal(matchesCrop(product, "Cotton"), false);
  assert.equal(matchesStage({ ...product, category: "Seeds" }, "Sowing"), true);
  assert.equal(
    matchesStage({ ...product, category: "Farm Tools" }, "Vegetative"),
    false,
  );
});

test("explicit stage tags take priority and harvest does not show unrelated products", () => {
  const kit = { ...product, category: "Crop Kits", stages: ["Vegetative"] };
  assert.equal(matchesStage(kit, "Sowing"), false);
  assert.equal(matchesStage(kit, "Vegetative"), true);
  assert.equal(matchesStage(product, "Harvest"), false);
  assert.equal(
    matchesStage({ ...product, stages: ["Harvest"] }, "Harvest"),
    true,
  );
});
