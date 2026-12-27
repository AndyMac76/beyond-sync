// Pulls numbers out of a D&D Beyond character sheet page.
// If D&D Beyond redesigns the sheet, this is the file that will need fixing.
// Anything that can't be found comes back as null, so we never sync a guess.

function toNumber(text) {
  const n = parseInt(String(text ?? "").replace(/,/g, "").trim(), 10);
  return Number.isNaN(n) ? null : n;
}

function readHitPoints(doc) {
  const box = doc.querySelector(".ct-quick-info__health, .ct-health-summary");
  if (box) {
    let hp = null, maxHp = null, tempHp = null;
    const maxEl = box.querySelector("[data-testid='max-hp']");
    if (maxEl) maxHp = toNumber(maxEl.textContent);
    for (const item of box.querySelectorAll("[class*='styles_item']")) {
      const label = item.querySelector("[class*='styles_label']")?.textContent.trim();
      // The value is a button. While you're typing in it, it's an input, so we wait.
      const value = item.querySelector("button[class*='styles_valueButton']");
      if (!value) continue;
      if (label === "Current") hp = toNumber(value.textContent);
      if (label === "Temp") tempHp = toNumber(value.textContent) ?? 0; // shows "--" when empty
    }
    // At 0 HP the sheet swaps the numbers for death saves.
    if (hp === null && box.querySelector("[class*='styles_deathSaves']")) {
      hp = 0;
      tempHp = 0;
    }
    return { hp, maxHp, tempHp };
  }

  // Narrow windows get a different layout, where temp HP is lumped in with current HP.
  const small = doc.querySelector(".ct-status-summary-mobile__hp-current");
  if (small && !doc.querySelector(".ct-status-summary-mobile__hp--has-temp")) {
    return {
      hp: toNumber(small.textContent),
      maxHp: toNumber(doc.querySelector(".ct-status-summary-mobile__hp-max")?.textContent),
      tempHp: 0,
    };
  }
  return { hp: null, maxHp: null, tempHp: null };
}

function readArmorClass(doc) {
  const el = doc.querySelector(
    "[data-testid='armor-class-value'], .ddbc-armor-class-box__value, " +
    ".ct-combat-mobile__extra--ac .ct-combat-mobile__extra-value"
  );
  return el ? toNumber(el.textContent) : null;
}

// Only finds anything while the Spells tab is showing.
function readSlots(doc) {
  const slots = [];
  for (const group of doc.querySelectorAll(".ct-spells-level-casting__slot-group")) {
    const boxes = [...group.querySelectorAll("[role='checkbox']")];
    const heading = group.closest(".ct-content-group__header")
      ?.querySelector(".ct-content-group__header-content")?.textContent;
    const level = toNumber(heading); // "1st Level" -> 1
    if (!level || !boxes.length) continue;
    slots.push({
      level,
      kind: /pact/i.test(group.className + group.textContent) ? "pact" : "spell",
      max: boxes.length,
      used: boxes.filter((b) => b.getAttribute("aria-checked") === "true").length,
    });
  }
  return slots;
}

function readName(doc) {
  const el = doc.querySelector("h1[class*='characterName']");
  return el?.textContent.trim() || doc.title.split(/['’]s Character Sheet/)[0].trim() || "Unnamed";
}

function readSheet(doc) {
  return { name: readName(doc), ac: readArmorClass(doc), ...readHitPoints(doc), slots: readSlots(doc) };
}

// Combine a fresh reading with what we already knew.
// usedCounts comes from page-slots.js and is right whichever tab is showing;
// the total number of slots is remembered from the last look at the Spells tab.
function mergeSheet(previous, reading, usedCounts) {
  const slots = new Map((previous?.slots ?? []).map((s) => [s.kind + s.level, { ...s }]));
  for (const s of reading.slots) slots.set(s.kind + s.level, { ...s });
  if (usedCounts) {
    for (const s of slots.values()) {
      const used = usedCounts[s.kind]?.[s.level];
      if (typeof used === "number") s.used = Math.min(used, s.max);
    }
  }
  return {
    name: reading.name,
    ac: reading.ac ?? previous?.ac ?? null,
    hp: reading.hp ?? previous?.hp ?? null,
    maxHp: reading.maxHp ?? previous?.maxHp ?? null,
    tempHp: reading.tempHp ?? previous?.tempHp ?? 0,
    slots: [...slots.values()].sort((a, b) => a.kind.localeCompare(b.kind) * -1 || a.level - b.level),
  };
}

if (typeof module !== "undefined") module.exports = { readSheet, mergeSheet };
