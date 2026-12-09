import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const driver = process.argv[2];
if (!driver) throw new Error("Provide the path to the installed browser CDP helper.");
const { Browser, sleep } = await import(pathToFileURL(resolve(driver)).href);
const browser = await Browser.launch();
try {
  const page = await browser.newPage({ width: 1440, height: 1000 });
  for (const [width, columns] of [[1440, 6], [679, 3], [390, 2]]) {
    await page.setViewport({ width, height: 1000 });
    await page.goto("http://localhost:5173/", { settleMs: 250 });
    const layout = await page.eval(() => {
      const grid = document.querySelector(".six-products");
      const card = grid.querySelector(".reference-product-card");
      return {
        columns: getComputedStyle(grid).gridTemplateColumns.split(" ").length,
        overflow: document.documentElement.scrollWidth > innerWidth,
        imageAboveDetails: card.querySelector(".reference-card-media").getBoundingClientRect().bottom <= card.querySelector(".reference-card-details").getBoundingClientRect().top,
        selectors: grid.querySelectorAll("select").length,
      };
    });
    assert.deepEqual(layout, { columns, overflow: false, imageAboveDetails: true, selectors: 6 });
    await page.goto("http://localhost:5173/category/fertilizers", { settleMs: 200 });
    for (const list of [false, true]) {
      if (list) {
        await page.eval(() => document.querySelector('[aria-label="List view"]').click());
        await sleep(100);
      }
      assert.equal(await page.eval(() => document.documentElement.scrollWidth > innerWidth), false);
      assert.ok(await page.eval(() => !!document.querySelector(".catalog-grid .reference-card-size select")));
    }
  }
  await page.goto("http://localhost:5173/", { settleMs: 200 });
  await page.eval(() => {
    const select = document.querySelector(".six-products select");
    select.value = "npk-5";
    select.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await sleep(100);
  assert.equal(await page.eval(() => document.querySelector(".six-products .reference-card-price strong").textContent), "₹1,399");
  assert.equal(await page.eval(() => document.querySelector(".six-products .reference-card-name").getAttribute("href")), "/product/npk-5");
  await page.eval(() => document.querySelector(".six-products .add-button").click());
  await sleep(100);
  assert.ok(await page.eval(() => JSON.parse(localStorage.getItem("agristore-cart")).some(item => item.id === "npk-5" && item.qty > 0)));
  await page.eval(() => document.querySelector(".six-products .wish-button").click());
  await sleep(100);
  assert.ok(await page.eval(() => JSON.parse(localStorage.getItem("agristore-wishlist")).includes("npk-5")));
  await page.goto("http://localhost:5173/pest-control", { settleMs: 200 });
  assert.ok(await page.eval(() => !!document.querySelector(".pest-solutions-grid .reference-card-size select")));
  await page.goto("http://localhost:5173/product/npk", { settleMs: 200 });
  assert.ok(await page.eval(() => !!document.querySelector(".related-section .reference-card-size select")));
  console.log("PASS: responsive card layouts, catalog grid/list, variant prices/links, cart, wishlist, solution and related cards.");
} finally {
  await browser.close();
}
