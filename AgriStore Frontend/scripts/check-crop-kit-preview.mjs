import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const { Browser, sleep } = await import(
  pathToFileURL(resolve(process.argv[2])).href
);
const out = "artifacts/crop-kit";
mkdirSync(out, { recursive: true });
const browser = await Browser.launch();
try {
  const p = await browser.newPage({ width: 1440, height: 1000 });
  const click = async (selector) => {
    await p.eval((s) => {
      const e = document.querySelector(s);
      if (!e) throw Error("Missing " + s);
      e.click();
    }, selector);
    await sleep(160);
  };
  const guide = () =>
    p.eval(
      () =>
        document.querySelector(".crop-kit-guides .pest-detail-body h2")
          ?.textContent,
    );
  await p.goto("http://localhost:5173/", { settleMs: 250 });
  await click(".crop-kit-feature>a");
  assert.equal(await p.eval(() => location.pathname), "/crop-kit");
  assert.equal(
    await p.eval(
      () => document.querySelectorAll(".crop-kit-crops button").length,
    ),
    9,
  );
  assert.equal(
    await p.eval(() => document.querySelectorAll(".crop-kit-stage").length),
    7,
  );
  assert.equal(await guide(), "Yellow stem borer");
  assert.equal(
    await p.eval(
      () =>
        document.querySelectorAll(".crop-kit-guides .pest-issue-option").length,
    ),
    4,
  );
  await click(
    ".crop-kit-guides .pest-issue-row:last-child .pest-issue-option:last-child",
  );
  assert.equal(await guide(), "Brown spot");
  await click(".crop-kit-stage:nth-child(2)");
  assert.equal(
    await p.eval(
      () => document.querySelector("#crop-kit-products-title").textContent,
    ),
    "Rice: Early Vegetative",
  );
  assert.equal(
    await p.eval(
      () =>
        document.querySelectorAll(".crop-kit-product-grid .product-card")
          .length,
    ),
    3,
  );
  const before = await p.eval(() =>
    JSON.parse(localStorage.getItem("agristore-cart")).reduce(
      (n, i) => n + i.qty,
      0,
    ),
  );
  await click(".crop-kit-product-grid .add-button");
  assert.equal(
    await p.eval(() =>
      JSON.parse(localStorage.getItem("agristore-cart")).reduce(
        (n, i) => n + i.qty,
        0,
      ),
    ),
    before + 1,
  );
  await click(".crop-kit-product-grid .wish-button");
  assert.ok(
    (
      await p.eval(() => JSON.parse(localStorage.getItem("agristore-wishlist")))
    ).includes("nutrition-kit"),
  );
  await click(".crop-kit-crops button:nth-child(3)");
  assert.equal(
    await p.eval(
      () =>
        document.querySelector(
          ".crop-kit-stage:nth-child(3) .crop-kit-stage-name",
        ).textContent,
    ),
    "Squaring",
  );
  await click(".crop-kit-crops button:nth-child(5)");
  await click(".pest-detail-empty button");
  assert.match(
    await p.eval(() => document.querySelector("#modal-title")?.textContent),
    /Agri Expert/,
  );
  await p.eval(() => document.querySelector(".modal-close")?.click());
  await click(".crop-kit-crops button:nth-child(6)");
  assert.equal(await guide(), "Aphids");
  await p.goto(
    "http://localhost:5173/crop-kit?crop=Cotton&stage=flowering&issue=pink-bollworm",
    { settleMs: 250 },
  );
  assert.equal(await guide(), "Pink bollworm");
  await click(".crop-kit-crops button:first-child");
  await p.eval(() => history.back());
  await sleep(180);
  assert.equal(await guide(), "Pink bollworm");
  await p.goto("http://localhost:5173/crop-kit?crop=bad&stage=bad&issue=bad", {
    settleMs: 250,
  });
  assert.equal(await guide(), "Yellow stem borer");
  assert.deepEqual(
    await p.eval(() =>
      [...document.querySelectorAll(".crop-kit-stage-days")]
        .slice(0, 2)
        .map((e) => e.textContent),
    ),
    ["0–15 days", "16–21 days"],
  );
  assert.deepEqual(
    await p.eval(() =>
      [...document.querySelector(".pest-shop-sections").children].map((el) =>
        el.matches(".pest-shop-banner")
          ? el.getAttribute("aria-label")
          : el.querySelector("h2")?.textContent,
      ),
    ),
    [
      "Best Selling",
      "Shop Farm Inputs",
      "Trending",
      "Fungicides",
      "Shop Fertilizers",
      "More Products",
    ],
  );
  assert.equal(
    await p.eval(
      () =>
        document
          .querySelector(".pest-shop-sections")
          .lastElementChild.querySelectorAll(".product-card").length,
    ),
    28,
  );
  const reports = [];
  for (const width of [1440, 679, 390]) {
    await p.setViewport({
      width,
      height: width === 390 ? 844 : 1000,
      mobile: width === 390,
    });
    await p.goto("http://localhost:5173/crop-kit", { settleMs: 250 });
    await p.eval(() => {
      for (const i of document.images) i.loading = "eager";
      return Promise.all(
        [...document.images].map((i) => i.decode().catch(() => {})),
      );
    });
    const metrics = await p.eval(() => ({
      width: innerWidth,
      documentWidth: document.documentElement.scrollWidth,
      broken: [...document.querySelectorAll("main img")]
        .filter((i) => !i.naturalWidth)
        .map((i) => i.src),
      stages: document.querySelectorAll(".crop-kit-stage").length,
      days: [...document.querySelectorAll(".crop-kit-stage-days")].map(
        (el) => el.textContent,
      ),
      selected: document.querySelector(".crop-kit-crops [aria-pressed=true]")
        ?.textContent,
    }));
    assert.equal(metrics.width, metrics.documentWidth);
    assert.deepEqual(metrics.broken, []);
    assert.deepEqual(p.consoleErrors, []);
    await p.screenshot({
      path: `${out}/page-${width}.jpg`,
      fullPage: true,
      quality: 85,
    });
    await p.eval(() =>
      document
        .querySelector(".crop-kit-selector")
        .scrollIntoView({ block: "start" }),
    );
    await p.screenshot({ path: `${out}/explorer-${width}.jpg`, quality: 90 });
    await p.eval(() =>
      document
        .querySelector(".pest-shop-sections")
        .scrollIntoView({ block: "start" }),
    );
    await p.screenshot({ path: `${out}/shopping-${width}.jpg`, quality: 90 });
    reports.push(metrics);
  }
  writeFileSync(`${out}/checks.json`, JSON.stringify(reports, null, 2));
  console.log(
    "PASS: Crop Kit banner navigation, all 9 crops and 7 stages, pest/disease selection, stage products, cart, wishlist, expert dialog, URL state and browser back.",
  );
  console.log(JSON.stringify(reports));
} finally {
  await browser.close();
}
