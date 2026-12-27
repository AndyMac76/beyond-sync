import OBR from "@owlbear-rodeo/sdk";

// Our own note on each linked token, and the one the Stat Bubbles extension reads.
export const LINK = "io.github.beyond-sync/character";
export const BUBBLES = "com.owlbear-rodeo-bubbles-extension/metadata";

export const isToken = (item) =>
  item.type === "IMAGE" && (item.layer === "CHARACTER" || item.layer === "MOUNT");
export const linkOf = (item) => item.metadata[LINK];
export const isHidden = (item) => item.metadata[BUBBLES]?.hide === true;

// Which linked tokens have an older reading than the one we hold?
// Comparing times stops someone with an old copy of a sheet overwriting a newer one.
export function outOfDate(items, characters) {
  const updates = new Map();
  for (const item of items) {
    const link = linkOf(item);
    const sheet = link && characters.find((c) => c.id === link.id);
    if (sheet && sheet.at > (link.at ?? 0)) updates.set(item.id, sheet);
  }
  return updates;
}

export function applySheet(item, sheet) {
  const { id, name, hp, maxHp, tempHp, ac, slots, at } = sheet;
  item.metadata[LINK] = { id, name, hp, maxHp, tempHp, ac, slots, at };
  item.metadata[BUBBLES] = {
    ...item.metadata[BUBBLES],
    health: hp,
    "max health": maxHp,
    "temporary health": tempHp,
    "armor class": ac,
  };
}

export async function writeSheets(updates) {
  await OBR.scene.items.updateItems([...updates.keys()], (items) => {
    for (const item of items) applySheet(item, updates.get(item.id));
  });
}

// Sheets arrive from the browser companion, if this person has it installed.
export function onCharacters(callback) {
  window.addEventListener("message", (e) => {
    if (e.source === window && e.data?.type === "beyond-sync:characters") callback(e.data.characters);
  });
  window.postMessage({ type: "beyond-sync:hello" }, location.origin);
}
