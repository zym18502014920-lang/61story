const STAR_IDS = ["flower", "house", "moon"];

function createStorybookState() {
  const collectedIds = [];

  return {
    collect(id) {
      if (STAR_IDS.includes(id) && !collectedIds.includes(id)) {
        collectedIds.push(id);
      }

      return this.snapshot();
    },
    snapshot() {
      return {
        collectedIds: [...collectedIds],
        count: collectedIds.length,
        total: STAR_IDS.length,
        giftUnlocked: collectedIds.length === STAR_IDS.length,
      };
    },
  };
}

globalThis.StorybookState = { createStorybookState };
