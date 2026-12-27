import OBR from "@owlbear-rodeo/sdk";
import { onCharacters, outOfDate, writeSheets } from "./shared.js";

let characters = [];
let busy = false;
let again = false;

async function sync() {
  if (busy) { again = true; return; }
  busy = true;
  try {
    do {
      again = false;
      if (!characters.length || !(await OBR.scene.isReady())) break;
      const updates = outOfDate(await OBR.scene.items.getItems(), characters);
      if (updates.size) await writeSheets(updates);
    } while (again);
  } catch (err) {
    // Most often: this player isn't allowed to change that token.
    console.warn("Beyond Sync couldn't update a token:", err);
  } finally {
    busy = false;
  }
}

OBR.onReady(() => {
  onCharacters((list) => { characters = list; sync(); });
  OBR.scene.onReadyChange((ready) => { if (ready) sync(); });
  OBR.scene.items.onChange(() => { if (characters.length) sync(); });
});
