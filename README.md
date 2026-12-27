# Beyond Sync

Shows HP, temp HP, AC and spell slots from your open D&D Beyond sheet in Owlbear Rodeo.
Unofficial: not made or endorsed by D&D Beyond or Owlbear Rodeo.

It has two parts:

- **beyond-sync** is the Owlbear Rodeo extension. One person puts it online, once.
- **browser-extension** reads your sheet. Each player who wants their numbers to sync loads it into Chrome or Edge.

## 1. Put the Owlbear part online (one person, once)

1. On GitHub, create a **public** repository called exactly `beyond-sync`. The name matters: the links inside depend on it.
2. Upload the **files inside** the `beyond-sync` folder, not the folder itself, so `manifest.json` is at the top level.
3. Go to Settings > Pages, choose **Deploy from a branch**, pick `main` and `/ (root)`, and save.
4. After a minute or two, open `https://YOUR-GITHUB-NAME.github.io/beyond-sync/manifest.json`. If you see text, it worked.

## 2. Add it to Owlbear Rodeo

1. In your Owlbear profile, click **Add Extension** and paste that manifest link.
2. Open your room and switch on Beyond Sync from the extensions menu.
3. For numbers on the token itself, also add **Stat Bubbles for D&D**. Without it, everything still shows in the Beyond Sync panel.

## 3. Load the browser part (each player)

1. Unzip this download somewhere permanent. If you move or delete the folder, it stops working.
2. In Chrome go to `chrome://extensions`, or in Edge go to `edge://extensions`.
3. Turn on **Developer mode**, click **Load unpacked** and choose the `browser-extension` folder.
4. Refresh any D&D Beyond and Owlbear tabs that were already open.

## 4. Link your character

1. Open your character sheet on dndbeyond.com. If you cast spells, click the **Spells** tab once so it learns how many slots you have.
2. In Owlbear, click your token, open Beyond Sync and press **Link to selected token**.

Keep the sheet open in a tab while you play.

## Good to know

- Sync goes one way, from D&D Beyond to Owlbear. HP changed on the token stays until your sheet next changes.
- After a level-up, open the Spells tab again so it picks up any new slots.
- Linked numbers are stored on the token, so assume everyone in the room can see them. If a token is hidden in Stat Bubbles, its card is hidden from players here too.
- If Owlbear won't let you link, the GM needs to make you the token's owner or let players edit characters.
- If D&D Beyond redesigns its sheet, numbers may stop updating. `browser-extension/read-sheet.js` is the file to fix.
- To change the Owlbear part, edit `src`, then run `npm install` and `npm run build`.
