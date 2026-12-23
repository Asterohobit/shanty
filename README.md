# Shanty

A cozy low-poly browser game about sailing, fishing and trading. English and German.
Design: `requirements.md`. Concept art: `concept/index.html`.

## Run

Static files, no build step. Serve the folder with Node (any OS) and open http://localhost:8000:

    npm start

three.js is loaded from jsdelivr (pinned in the importmap in `index.html`).

Check the game rules: `npm test`

## Embed

Host the folder on your site and embed it:

    <iframe src="/shanty/index.html" width="960" height="600" style="border:0"></iframe>

The save lives in the browser's `localStorage` (`shanty.save.v1`). Players can export and import it from the menu (Esc).

## Code

- `src/data.js` – the hand-made map, goods, ports, ships, upgrade parts, story steps
- `src/logic.js` – game rules on the plain save object (prices, cargo, damage, missions, saving)
- `src/i18n.js` – all texts in English and German
- `src/world.js` – three.js scene: water, islands, ships, lights, day and night
- `src/main.js` – loop, input, harbor, fishing, menus, HUD
