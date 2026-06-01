import test from "node:test";
import assert from "node:assert/strict";
import "../storybook-state.js";

const { createStorybookState } = globalThis.StorybookState;

test("starts with no collected stars and a locked gift", () => {
  const state = createStorybookState();

  assert.deepEqual(state.snapshot(), {
    collectedIds: [],
    count: 0,
    total: 3,
    giftUnlocked: false,
  });
});

test("collects stars in any order without double counting", () => {
  const state = createStorybookState();

  state.collect("moon");
  state.collect("flower");
  state.collect("moon");

  assert.deepEqual(state.snapshot(), {
    collectedIds: ["moon", "flower"],
    count: 2,
    total: 3,
    giftUnlocked: false,
  });
});

test("unlocks the gift only after all three stars are collected", () => {
  const state = createStorybookState();

  state.collect("house");
  state.collect("moon");
  assert.equal(state.snapshot().giftUnlocked, false);

  state.collect("flower");
  assert.equal(state.snapshot().giftUnlocked, true);
});

test("exposes the state factory for a directly opened webpage", () => {
  assert.equal(
    typeof globalThis.StorybookState?.createStorybookState,
    "function",
  );
});
