// Watches the open character sheet and saves a small summary whenever a number changes.
(() => {
  let id = null;
  let current = null;
  let usedCounts = null;
  let timer = null;

  const characterId = () => location.pathname.match(/^\/characters\/(\d+)/)?.[1] ?? null;
  // A fixed order, because browser storage can shuffle the fields around.
  const contentsOf = (c) => JSON.stringify([c.name, c.ac, c.hp, c.maxHp, c.tempHp,
    c.slots.map((s) => [s.kind, s.level, s.used, s.max])]);

  async function check() {
    timer = null;
    const nowId = characterId();
    if (!nowId) return;
    const key = "character:" + nowId;
    if (nowId !== id) {
      const saved = (await chrome.storage.local.get(key))[key] ?? null;
      if (characterId() !== nowId) return;
      if (id !== null) usedCounts = null;
      id = nowId;
      current = saved;
    }
    const counts = usedCounts?.id === id ? usedCounts.used : null;
    const next = mergeSheet(current, readSheet(document), counts);
    if (next.hp === null || next.maxHp === null || next.ac === null) return; // still loading
    if (current && contentsOf(current) === contentsOf(next)) return;
    current = { ...next, id, at: Date.now() };
    await chrome.storage.local.set({ [key]: current });
  }

  const checkSoon = () => {
    timer ??= setTimeout(() => check().catch(() => {}), 250);
  };

  window.addEventListener("message", (e) => {
    if (e.source !== window || e.data?.type !== "beyond-sync:used-slots") return;
    usedCounts = e.data;
    checkSoon();
  });
  new MutationObserver(checkSoon).observe(document.body, {
    subtree: true, childList: true, characterData: true,
    attributes: true, attributeFilter: ["aria-checked"],
  });
  checkSoon();
})();
