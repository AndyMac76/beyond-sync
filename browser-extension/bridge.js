// Runs inside the Beyond Sync part of Owlbear Rodeo and hands it the saved sheets.
(() => {
  async function send() {
    const all = await chrome.storage.local.get(null);
    const characters = Object.entries(all)
      .filter(([k]) => k.startsWith("character:"))
      .map(([, v]) => v);
    window.postMessage({ type: "beyond-sync:characters", characters }, location.origin);
  }
  window.addEventListener("message", (e) => {
    if (e.source === window && e.data?.type === "beyond-sync:hello") send().catch(() => {});
  });
  chrome.storage.onChanged.addListener(() => send().catch(() => {}));
  send().catch(() => {});
})();
