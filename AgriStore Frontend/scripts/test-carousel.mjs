import assert from "node:assert/strict";
import React, { act } from "react";
import { createRoot } from "react-dom/client";
import { MemoryRouter } from "react-router-dom";
import { JSDOM } from "jsdom";
import FakeTimers from "@sinonjs/fake-timers";
import { build } from "esbuild";
import { fileURLToPath } from "node:url";

const dom = new JSDOM('<!doctype html><div id="root"></div>', {
  url: "http://localhost:5173/",
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.HTMLElement = dom.window.HTMLElement;
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let reducedMotion = false;
dom.window.matchMedia = () => ({
  matches: reducedMotion,
  addEventListener() {},
  removeEventListener() {},
});
const clock = FakeTimers.withGlobal(dom.window).install({
  toFake: ["setTimeout", "clearTimeout"],
});
const compiled = await build({
  entryPoints: [
    fileURLToPath(
      new URL("../src/components/HeroCarousel.jsx", import.meta.url),
    ),
  ],
  bundle: true,
  write: false,
  format: "esm",
  platform: "node",
  jsx: "automatic",
  packages: "external",
  plugins: [
    {
      name: "resolve-test-packages",
      setup(builder) {
        builder.onResolve(
          { filter: /^(react(?:\/.*)?|react-router-dom|lucide-react)$/ },
          ({ path }) => ({ path: import.meta.resolve(path), external: true }),
        );
      },
    },
  ],
});
let root;
try {
  const { default: HeroCarousel } = await import(
    `data:text/javascript;base64,${Buffer.from(compiled.outputFiles[0].text).toString("base64")}`
  );
  root = createRoot(document.getElementById("root"));
  const mount = async () =>
    act(async () =>
      root.render(
        React.createElement(
          MemoryRouter,
          null,
          React.createElement(HeroCarousel),
        ),
      ),
    );
  const active = () =>
    Number(document.querySelector(".home-hero").dataset.activeSlide);
  const click = async (label) =>
    act(async () =>
      document.querySelector(`button[aria-label="${label}"]`).click(),
    );
  const tick = async (ms) => act(async () => clock.tick(ms));
  await mount();
  assert.equal(active(), 1);
  await tick(4999);
  assert.equal(active(), 1, "Banner must remain readable for five seconds");
  await tick(1);
  assert.equal(active(), 2, "Autoplay advances after five seconds");
  assert.match(
    document.querySelector('.hero-slide[aria-hidden="false"]').textContent,
    /Shop Fertilizers/,
  );
  await tick(650);
  await tick(5000);
  assert.equal(active(), 3);
  await tick(650);
  await tick(5000);
  assert.equal(
    active(),
    1,
    "Autoplay loops from the third banner to the first",
  );
  await tick(650);
  assert.equal(
    document.querySelector(".hero-track").style.transform,
    "translateX(-100%)",
    "Cloned first slide resets without scrolling backward",
  );
  await click("Pause banner slideshow");
  await tick(15000);
  assert.equal(active(), 1, "Pause stops autoplay");
  await click("Next banner");
  assert.equal(active(), 2, "Manual navigation remains available while paused");
  await tick(650);
  await click("Show banner 3");
  assert.equal(active(), 3, "Pagination dots select the requested banner");
  await tick(650);
  await click("Play banner slideshow");
  await tick(5000);
  assert.equal(active(), 1, "Play resumes automatic rotation");
  await tick(650);
  await act(async () =>
    document
      .querySelector(".home-hero")
      .dispatchEvent(
        new dom.window.MouseEvent("mouseover", {
          bubbles: true,
          relatedTarget: document.body,
        }),
      ),
  );
  await tick(15000);
  assert.equal(
    active(),
    1,
    "Hover pauses rotation while a visitor reads the banner",
  );
  await act(async () =>
    document
      .querySelector(".home-hero")
      .dispatchEvent(
        new dom.window.MouseEvent("mouseout", {
          bubbles: true,
          relatedTarget: document.body,
        }),
      ),
  );
  await act(async () => document.querySelector(".hero-next").focus());
  await tick(15000);
  assert.equal(active(), 1, "Keyboard focus pauses rotation");
  await act(async () => document.querySelector(".hero-next").blur());
  await tick(5000);
  assert.equal(active(), 2, "Autoplay resumes after focus leaves the carousel");
  await tick(650);
  await act(async () => root.unmount());
  reducedMotion = true;
  root = createRoot(document.getElementById("root"));
  await mount();
  await tick(15000);
  assert.equal(active(), 1, "Reduced motion disables automatic rotation");
  await click("Previous banner");
  assert.equal(active(), 3, "Reduced motion still permits manual navigation");
  assert.equal(document.querySelector(".hero-track").style.transition, "none");
  console.log(
    "PASS: five-second timing, changing content, seamless looping, pause/play, arrows, dots, hover/focus pause and reduced motion.",
  );
} finally {
  if (root) await act(async () => root.unmount());
  clock.uninstall();
  dom.window.close();
}
