import assert from "node:assert/strict";
import { pathToFileURL } from "node:url";
import { resolve } from "node:path";

const driver = process.argv[2];
if (!driver) throw new Error("Provide the path to the installed browser CDP helper.");
const { Browser, sleep } = await import(pathToFileURL(resolve(driver)).href);
const browser = await Browser.launch();
try {
  const page = await browser.newPage({ width: 1440, height: 1000 });
  const count = () => page.eval(() => document.querySelectorAll(".catalog-grid .product-card").length);
  async function scrollToEnd(total) {
    for (let attempt = 0; attempt < 8 && await count() < total; attempt++) {
      const before = await count();
      await page.eval(() => document.querySelector(".catalog-scroll-status").scrollIntoView({ block: "center" }));
      for (let wait = 0; wait < 15 && await count() === before; wait++) await sleep(100);
      assert.ok(await count() > before, "Scrolling should append products");
    }
    assert.equal(await count(), total);
    const links = await page.eval(() => [...document.querySelectorAll(".catalog-grid .reference-card-name")].map(el => el.getAttribute("href")));
    assert.equal(new Set(links).size, total, "No duplicate products");
    assert.equal(await page.eval(() => document.documentElement.scrollWidth > innerWidth), false);
  }
  for (const width of [1440, 679, 390]) {
    await page.setViewport({ width, height: 1000 });
    await page.goto("http://localhost:5173/products", { settleMs: 250 });
    assert.equal(await count(), 10);
    assert.equal(await page.eval(() => !!document.querySelector('.pagination,[aria-label="Next page"],[aria-label="Previous page"]')), false);
    const first = await page.eval(() => document.querySelector(".catalog-grid .reference-card-name").textContent);
    await scrollToEnd(28);
    assert.equal(await page.eval(() => document.querySelector(".catalog-grid .reference-card-name").textContent), first);
    assert.equal(await page.eval(() => document.querySelector(".catalog-scroll-status").textContent), "All 28 products shown");
    await page.eval(() => window.scrollTo(0, 0));
    await page.eval(() => {
      const select = document.querySelector("#sort");
      select.value = "high";
      select.dispatchEvent(new Event("change", { bubbles: true }));
    });
    await sleep(150);
    assert.equal(await count(), 10, "Sorting resets the loaded batch");
    await scrollToEnd(28);
    const prices = await page.eval(() => [...document.querySelectorAll(".catalog-grid .reference-card-price strong")].map(el => Number(el.textContent.replace(/[^0-9]/g, ""))));
    assert.deepEqual(prices, [...prices].sort((a, b) => b - a));
  }
  await page.goto("http://localhost:5173/products?brand=IFFCO", { settleMs: 250 });
  assert.ok(await page.eval(() => [...document.querySelectorAll(".catalog-grid .reference-card-brand")].every(el => el.textContent === "IFFCO")));
  await page.goto("http://localhost:5173/products?q=nonexistentproduct", { settleMs: 200 });
  assert.equal(await count(), 0);
  assert.ok(await page.eval(() => !!document.querySelector(".empty-state")));
  assert.equal(await page.eval(() => !!document.querySelector(".catalog-scroll-status")), false);
  await page.goto("http://localhost:5173/category/fertilizers", { settleMs: 250 });
  await page.eval(() => document.querySelector('[aria-label="List view"]').click());
  const total = await page.eval(() => Number(document.querySelector(".catalog-result-heading > span").textContent.match(/\d+/)[0]));
  await scrollToEnd(total);
  assert.equal(page.consoleErrors.length, 0);
  console.log("PASS: automatic appending through all products, no pagination or duplicates, responsive grid/list layouts, sort reset/order, brand filtering and empty results.");
} finally {
  await browser.close();
}
