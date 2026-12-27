import OBR from "@owlbear-rodeo/sdk";
import { LINK, isHidden, isToken, linkOf, onCharacters, writeSheets } from "./shared.js";

const $ = (id) => document.getElementById(id);
let characters = null; // null until the browser companion says hello
let items = [];
let role = "PLAYER";

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function button(label, onClick) {
  const b = el("button", "", label);
  b.onclick = async () => {
    b.disabled = true;
    say("");
    try { await onClick(); }
    catch (err) {
      console.warn(err);
      say("Owlbear didn't allow that change. Ask your GM to make you the token's owner, or to let players edit characters.");
    }
    b.disabled = false;
  };
  return b;
}

const say = (text) => { $("message").textContent = text; };
const ORDINAL = ["", "1st", "2nd", "3rd", "4th", "5th", "6th", "7th", "8th", "9th"];

function card(item) {
  const c = linkOf(item);
  const box = el("article");
  const top = el("div", "row");
  top.append(el("strong", "", c.name));
  const ac = el("span", "ac", `AC ${c.ac}`);
  top.append(ac);
  box.append(top);

  const bar = el("div", "bar");
  const fill = el("div", "fill");
  const share = c.maxHp > 0 ? Math.max(0, Math.min(1, c.hp / c.maxHp)) : 0;
  fill.style.width = `${share * 100}%`;
  if (share <= 0.5) fill.classList.add("low");
  bar.append(fill, el("span", "", `${c.hp} / ${c.maxHp}${c.tempHp ? ` (+${c.tempHp} temp)` : ""}`));
  box.append(bar);

  for (const s of c.slots ?? []) {
    const row = el("div", "slots");
    const left = s.max - s.used;
    row.append(el("span", "level", `${ORDINAL[s.level]}${s.kind === "pact" ? " pact" : ""}`));
    const pips = el("span", "pips");
    pips.setAttribute("role", "img");
    pips.setAttribute("aria-label", `${left} of ${s.max} slots left`);
    for (let i = 0; i < s.max; i++) pips.append(el("i", i < left ? "full" : ""));
    row.append(pips, el("span", "count", `${left} left`));
    box.append(row);
  }

  if (role === "GM" || characters?.some((x) => x.id === c.id)) {
    const b = button("Unlink", () =>
      OBR.scene.items.updateItems([item.id], ([i]) => { delete i.metadata[LINK]; }));
    b.classList.add("quiet");
    box.append(b);
  }
  return box;
}

async function link(sheet) {
  const ids = (await OBR.player.getSelection()) ?? [];
  const tokens = ids.length ? (await OBR.scene.items.getItems(ids)).filter(isToken) : [];
  if (tokens.length !== 1) return say("Click one character token on the map first, then press Link.");
  await writeSheets(new Map([[tokens[0].id, sheet]]));
  say(`${sheet.name} is linked.`);
}

function draw() {
  const linked = items.filter((i) => isToken(i) && linkOf(i) && (role === "GM" || !isHidden(i)));
  $("party").replaceChildren(...(linked.length
    ? linked.map(card)
    : [el("p", "hint", "No linked characters in this scene yet.")]));

  if (characters === null) {
    $("mine").replaceChildren(el("p", "hint",
      "To link your own character, install the Beyond Sync companion in this browser, then refresh this page."));
  } else if (!characters.length) {
    $("mine").replaceChildren(el("p", "hint",
      "Open your character on dndbeyond.com in another tab and it will appear here."));
  } else {
    $("mine").replaceChildren(...[...characters].sort((a, b) => b.at - a.at).map((c) => {
      const row = el("div", "row");
      row.append(el("span", "", c.name), button("Link to selected token", () => link(c)));
      return row;
    }));
  }
}

OBR.onReady(async () => {
  const theme = (t) => {
    document.documentElement.style.setProperty("--text", t.text.primary);
    document.documentElement.style.setProperty("--muted", t.text.secondary);
    document.documentElement.style.setProperty("--accent", t.primary.main);
    document.documentElement.style.setProperty("--on-accent", t.primary.contrastText);
    document.documentElement.dataset.mode = t.mode;
  };
  OBR.theme.getTheme().then(theme);
  OBR.theme.onChange(theme);
  onCharacters((list) => { characters = list; draw(); });
  role = await OBR.player.getRole();
  OBR.player.onChange((p) => { if (p.role !== role) { role = p.role; draw(); } });

  const load = async (ready) => {
    items = ready ? await OBR.scene.items.getItems() : [];
    draw();
  };
  OBR.scene.onReadyChange(load);
  OBR.scene.items.onChange((next) => { items = next; draw(); });
  await load(await OBR.scene.isReady());
});
