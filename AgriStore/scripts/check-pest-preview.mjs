import { pathToFileURL } from "node:url";
import { resolve } from "node:path";
const driver = process.argv[2];
if (!driver)
  throw new Error("Provide the path to the installed browser CDP helper.");
const { Browser, sleep } = await import(pathToFileURL(resolve(driver)).href);
import { mkdirSync, writeFileSync } from "node:fs";
import assert from "node:assert/strict";
const out = "artifacts/pest-control";
mkdirSync(out, { recursive: true });
const browser = await Browser.launch();
const reports = [];
try {
  const p = await browser.newPage({ width: 1440, height: 1000 });
  await p.goto("http://localhost:5173/", { settleMs: 300 });
  async function click(selector) {
    await p.eval((s) => {
      const el = document.querySelector(s);
      if (!el) throw Error("Missing " + s);
      el.click();
    }, selector);
    await sleep(180);
  }
  const heading = () =>
    p.eval(() => document.querySelector(".pest-detail-body h2")?.textContent);
  await click(".desktop-pest-banner");
  assert.equal(await p.eval(() => location.pathname), "/pest-control");
  assert.equal(await heading(), "Aphids");
  await click(".pest-issue-option:last-child");
  assert.equal(await heading(), "Whitefly");
  await click(".pest-crop-option:first-child");
  assert.equal(await heading(), "Yellow stem borer");
  await click(".pest-issue-row:nth-of-type(3) .pest-issue-option");
  assert.equal(await heading(), "Rice blast");
  assert.equal(
    await p.eval(
      () =>
        document.querySelectorAll(".pest-solutions-grid .product-card").length,
    ),
    1,
  );
  await click(".pest-crop-option:nth-child(3)");
  await p.eval(() => {
    let s = document.querySelector("#pest-growth-stage");
    s.value = "Fruiting";
    s.dispatchEvent(new Event("change", { bubbles: true }));
  });
  await sleep(150);
  assert.equal(
    await p.eval(() => !!document.querySelector(".pest-detail-empty")),
    true,
  );
  await click(".pest-detail-empty button");
  assert.equal(await heading(), "Spotted stem borer");
  await click(".pest-crop-option:nth-child(4)");
  await click(".pest-issue-option:last-child");
  const before = await p.eval(() =>
    JSON.parse(localStorage.getItem("agristore-cart") || "[]").reduce(
      (n, i) => n + i.qty,
      0,
    ),
  );
  await click(".pest-solutions-grid .add-button");
  assert.equal(
    await p.eval(() =>
      JSON.parse(localStorage.getItem("agristore-cart")).reduce(
        (n, i) => n + i.qty,
        0,
      ),
    ),
    before + 1,
  );
  await click(".pest-solutions-grid .wish-button");
  assert.ok(
    (
      await p.eval(() => JSON.parse(localStorage.getItem("agristore-wishlist")))
    ).includes("imidacloprid"),
  );
  await click(".pest-page-heading button");
  assert.match(
    await p.eval(() => document.querySelector("#modal-title")?.textContent),
    /Agri Expert/,
  );
  await p.eval(() => document.querySelector(".modal-close")?.click());
  await p.goto(
    "http://localhost:5173/pest-control?crop=Chilli&issue=whitefly",
    { settleMs: 250 },
  );
  assert.equal(await heading(), "Whitefly");
  await click(".pest-crop-option:nth-child(4)");
  await p.eval(() => history.back());
  await sleep(200);
  assert.equal(await heading(), "Whitefly");
  await p.goto(
    "http://localhost:5173/pest-control?crop=unknown&issue=invalid&stage=bad",
    { settleMs: 250 },
  );
  assert.equal(await heading(), "Aphids");
  assert.equal(
    await p.eval(() => document.querySelectorAll(".pest-crop-option").length),
    8,
  );
  assert.equal(
    await p.eval(
      () =>
        document.querySelectorAll(
          ".pest-field-note,.pest-source-link,.pest-photo-credits,.pest-solutions-heading>a",
        ).length,
    ),
    0,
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
      "Seeds",
      "Expert Farming Tips",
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
  await click(".pest-crop-option:nth-child(6)");
  assert.equal(await heading(), "Whitefly");
  await click(".pest-crop-option:nth-child(7)");
  assert.equal(await heading(), "Aphids");
  await click(".pest-crop-option:nth-child(8)");
  assert.equal(
    await p.eval(
      () => document.querySelector(".pest-detail-empty h2")?.textContent,
    ),
    "Sugarcane guides coming soon",
  );
  for (const width of [1440, 679, 390]) {
    await p.setViewport({
      width,
      height: width === 390 ? 844 : 1000,
      mobile: width === 390,
    });
    await p.goto("http://localhost:5173/pest-control?crop=Paddy", {
      settleMs: 250,
    });
    await p.eval(() => {
      for (const image of document.images) image.loading = "eager";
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
      selected: document.querySelector(".pest-crop-option[aria-pressed=true]")
        ?.textContent,
      cropRows: new Set(
        [...document.querySelectorAll(".pest-crop-option")].map((el) =>
          Math.round(el.getBoundingClientRect().top),
        ),
      ).size,
      cropCardWidth: Math.round(
        document.querySelector(".pest-crop-option").getBoundingClientRect()
          .width,
      ),
      errors: [],
    }));
    assert.equal(
      metrics.documentWidth,
      metrics.width,
      `Horizontal overflow at ${width}`,
    );
    assert.deepEqual(metrics.broken, []);
    assert.equal(
      metrics.cropRows,
      1,
      `Crop cards must stay in one row at ${width}`,
    );
    if (width === 1440)
      assert.ok(metrics.cropCardWidth > 112, "Desktop cards should be larger");
    await p.screenshot({
      path: `${out}/page-${width}.jpg`,
      fullPage: true,
      quality: 85,
    });
    await p.eval(() =>
      document
        .querySelector(".pest-explorer")
        .scrollIntoView({ block: "start" }),
    );
    await p.screenshot({ path: `${out}/explorer-${width}.jpg`, quality: 90 });
    await p.eval(() =>
      document
        .querySelector(".pest-shop-sections")
        .scrollIntoView({ block: "start" }),
    );
    await p.screenshot({ path: `${out}/shopping-${width}.jpg`, quality: 90 });
    reports.push({ ...metrics, errors: [...p.consoleErrors] });
  }
  assert.deepEqual(p.consoleErrors, []);
  console.log(
    "PASS: banner navigation, crop/pest/disease selection, stage filters and empty state, query/reload/back, cart, wishlist and expert dialog, eight crop cards, removed content, section order and all 28 products.",
  );
  console.log(JSON.stringify(reports));
  writeFileSync(`${out}/preview-checks.json`, JSON.stringify(reports, null, 2));
} finally {
  await browser.close();
}
