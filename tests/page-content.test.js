import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const testDirectory = dirname(fileURLToPath(import.meta.url));
const rootDirectory = join(testDirectory, "..");

function readProjectFile(filename) {
  return readFileSync(join(rootDirectory, filename), "utf8");
}

test("page contains the complete surprise journey", () => {
  const html = readProjectFile("index.html");
  const visibleText = html.replace(/<[^>]+>/g, "").replace(/\s+/g, "");

  assert.match(visibleText, /宝宝，今天有一封来自童话世界的邀请函。/);
  assert.match(html, /开启童话/);
  assert.match(html, /data-star="flower"/);
  assert.match(html, /data-star="house"/);
  assert.match(html, /data-star="moon"/);
  assert.match(html, /assets\/couple-storybook\.png/);
  assert.match(html, /宝宝专属六一愿望券/);
  assert.match(visibleText, /凭券可以向我许愿一次，我会认真实现。/);
});

test("styles include phone layout and reduced-motion support", () => {
  const css = readProjectFile("styles.css");

  assert.match(css, /prefers-reduced-motion:\s*reduce/);
  assert.match(css, /--cream:\s*#fff8e9/);
  assert.match(css, /\.star-button\.is-collected/);
  assert.match(css, /\.gift-button\.is-unlocked/);
});

test("app connects state, reveal flow, and Web Audio music", () => {
  const app = readProjectFile("app.js");

  assert.match(app, /StorybookState\.createStorybookState/);
  assert.match(app, /AudioContext/);
  assert.match(app, /giftUnlocked/);
  assert.match(app, /showScene\("reveal"\)/);
});
