// Runs inside the D&D Beyond page itself. The sheet keeps count of used spell slots
// even when the Spells tab is hidden, so we read the count from there.
// If this ever stops working, slots still sync while the Spells tab is showing.
(() => {
  function findStore() {
    const el = document.querySelector(".ddbc-armor-class-box, .ct-quick-info, .ct-character-sheet");
    const key = el && Object.keys(el).find((k) => k.startsWith("__reactFiber"));
    let node = key && el[key];
    for (let i = 0; node && i < 400; i++, node = node.return) {
      const store = node.memoizedProps?.store ?? node.memoizedProps?.value?.store;
      if (store?.getState && store?.subscribe) return store;
    }
    return null;
  }

  const byLevel = (list) =>
    Object.fromEntries((list ?? []).map((s) => [s.level, s.used]));

  function connect(triesLeft) {
    const store = findStore();
    if (!store) {
      if (triesLeft > 0) setTimeout(() => connect(triesLeft - 1), 1000);
      return;
    }
    let last = "";
    const send = () => {
      const c = store.getState().character;
      if (!c?.spellSlots) return;
      const used = { spell: byLevel(c.spellSlots), pact: byLevel(c.pactMagic) };
      const text = JSON.stringify([c.id, used]);
      if (text === last) return;
      last = text;
      window.postMessage({ type: "beyond-sync:used-slots", id: String(c.id), used }, location.origin);
    };
    store.subscribe(send);
    send();
  }
  connect(60);
})();
