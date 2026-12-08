import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import test from "node:test";
import { mediaUrl } from "../src/lib/media.ts";

const origin = "https://store.example";
const backend = "https://api.example/api/v1";

test("image URLs use the appropriate API or storefront origin", () => {
  assert.equal(mediaUrl("/api/v1/media/item.png", backend, origin), "https://api.example/api/v1/media/item.png");
  assert.equal(mediaUrl("http://localhost:8081/api/v1/media/item.png", backend, origin), "https://api.example/api/v1/media/item.png");
  assert.equal(mediaUrl("/media/asset?path=Store%2Fitem.png", "/api/v1", origin), origin + "/api/v1/media/asset?path=Store%2Fitem.png");
  assert.equal(mediaUrl("/assets/item.webp", backend, origin), origin + "/assets/item.webp");
  assert.equal(mediaUrl("https://cdn.example/media/item.png", backend, origin), "https://cdn.example/media/item.png");
  assert.equal(mediaUrl("javascript:alert(1)", backend, origin), "");
});

test("literal public image references exist", () => {
  const src = new URL("../src/", import.meta.url);
  const publicDir = new URL("../public/", import.meta.url);
  for (const entry of readdirSync(src, { recursive: true })) {
    if (!/\.(tsx?|css)$/.test(entry)) continue;
    const file = new URL(entry.replaceAll("\\", "/"), src);
    const source = readFileSync(file, "utf8");
    for (const [, asset] of source.matchAll(/["'`]\/((?:assets|images)\/[\w./-]+\.(?:svg|jpe?g|png|webp))["'`]/gi)) {
      assert.ok(existsSync(new URL(asset, publicDir)), entry + " references missing " + asset);
    }
    for (const [, asset] of source.matchAll(/\basset\(["']([\w-]+)["']\)/g)) {
      assert.ok(existsSync(new URL("assets/" + asset + ".webp", publicDir)), entry + " references missing " + asset);
    }
  }
});
