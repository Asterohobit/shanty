# Shanty: requirements

A cozy browser game about sailing, fishing and trading. You sail a small boat across a hand-made sea, fish, collect what floats by, trade between ports, upgrade or replace your ship, and follow the verses of your grandmother's lost sea shanty.

Concept art and the earlier design notes are in `concept/index.html`. All numbers below are starting values to tune in playtests.

## 1. Platform

- Runs in the browser as static files, with no server. It can be embedded on another website through an `<iframe>`.
- 3D rendered with WebGL, for example with three.js.
- The whole game state is stored in the browser (see §13).
- English and German. The browser language picks the default, and players can switch in the menu.
- Target: smooth 60 fps on an average laptop, also in an embedded frame about 1080 px wide.

## 2. Look and camera

- Pseudo-3D: a 3D scene seen from above at an angle (about 50°). The camera follows the ship and always faces north.
- In the style of Polytopia or Dredge, never realistic. Models are faceted low-poly with flat shading and no textures. The mood is cozy, without Dredge's eeriness: a sea built from small triangles, fog that softens the distance, warm lights against cold water, and slightly darkened screen edges.
- The HUD is minimal and sits in the corners. It shows coins, the active quest, a compass strip, the clock, hold space, the hull and the sail setting.
- **No minimap.**

## 3. Controls and sailing

| Action | Keyboard | Mouse |
|---|---|---|
| Sail setting up or down (5 steps: stop, ¼, ½, ¾, full) | W / S or ↑ / ↓ | |
| Zoom: from the default top view in to half the distance, 20° flatter | | Wheel |
| Turn | A / D or ← / → | Hold the left button: the ship steers toward the pointer |
| Brake (drops quickly to stop) | Space | Right button |
| Interact (dock, haul in, fish, talk) | E | Click the prompt |
| Sea chart (logbook) | M | |
| Menu and pause | Esc | |

- The ship speeds up and slows down gradually. How quickly it turns depends on its speed and the ship type.
- The ship has momentum. In a turn at speed it drifts sideways until water drag catches it. Heavier ships drift longer (the merchant cog the most, the fishing boat the least). The rudder takes a moment to swing over, and the hull leans into turns.
- Colliding with land stops the ship. Hitting rocks or reefs also damages the hull (see §6).

## 4. World

- **One hand-made map.** Crossing it with the starting boat takes about 8 minutes. The whole map is open from the start; the story only points the way.
- Navigation without a minimap:
  - the compass strip
  - quest text that gives directions ("north-east, past the twin rocks")
  - lighthouses, each with its own colour and blink pattern
  - large landmarks you can see from far away
  - harbor masters, who give directions to ports you've heard of
  - the sea chart (M), a drawn logbook that only shows places you have already seen

| Port | Character | Makes (cheap) | Wants (pays well) | Services |
|---|---|---|---|---|
| Saltmere | Starting harbor | Salt, sardines, grain | Timber | Repair dock, sails, hold |
| Pinecove | Forest island near Saltmere | Timber | Salt, cloth | **Shipyard: sells ships**, rudder, hull |
| Lanternhold | City on stilts, night market | Lamp oil | Mackerel, glowsquid, spice | Lantern |
| Coralhaven | Village on a reef | Pearls | Timber, pottery, grain, stone | Diving bell, ice hold |
| Mistreach | Foggy northern fjord | Wool cloth, stone | Spice, lamp oil, salt | Hull plating |
| Sunspire | Desert port | Spice, pottery | Tuna, timber, cloth | Spyglass, net, cosmetics |

Every port has a market, a notice board, a harbor master and a repair dock.

**Small islands.** Eleven small islands lie between the ports. Six of them have a single hut with a pier: it only buys one category (fish, wood or stone) at a good price and sells nothing. Two huts each per category.

**Granny's cove** is hidden until the finale (§12). After that it is your home port: free repairs, no market.

## 5. Day and night

- One in-game day lasts **16 real minutes**: dawn 1 min, day 9 min, dusk 1 min, night 5 min. A full moon comes every 8th night.
- **Time only passes while the game is open and visible.** When the tab is closed or hidden, the clock, fish spoilage, market stock and treasures all stop, and everything resumes exactly where it was.

| Phase | Effects |
|---|---|
| Dawn | Notice boards refresh. Golden carp appear at reefs, castaways appear. |
| Day | All shops are open, best view, most shoals. |
| Dusk | Lighthouses light up. Riddles that mention sunset can now be solved. |
| Night | Visibility drops to the lantern's range. Shops close except Lanternhold's night market and taverns. Glowsquid come out. Moonlit chests appear on full-moon nights. |

## 6. Hull damage and repair

- Damage comes from rocks, reefs and hitting a dock at speed. It grows with speed, from 5 to 20 HP per hit. Each hit also has a 10% chance to break 1 pottery in the hold.
- **At 0 HP the ship is damaged, not sunk:**
  - speed is cut by 50%
  - it can only pick up **driftwood** and fish caught by fishing. Crates, bottles, chests and mission items can't be taken.
  - it can still dock, trade and accept or turn in missions. The cargo is kept.
- **Emergency repair** at sea, only at 0 HP: 3 wood (driftwood or timber) brings the hull back to **5 HP**.
- **Dock repair** at any port: every further HP costs coins, 3 coins per HP times the ship's class factor (see §7). Shipyards charge half.

## 7. Ships

You start with Granny's **fishing boat**, which can only take a few upgrades. The shipyard in **Pinecove**, close to the starting port, sells better ships with more room for upgrades.

- You own one ship at a time. When you buy a new one, the old ship is traded in for 50% of its price plus 50% of what you spent on its upgrades. Upgrades don't move to the new ship, but cosmetics do.
- A new ship starts with every part at level 0.

| | Fishing boat (start) | Sloop | Merchant cog | Schooner |
|---|---|---|---|---|
| Price | — | 1,200 | 3,000 | 5,500 + Honored in Pinecove |
| Top speed | 5 kn | 7 kn | 5.5 kn | 9 kn |
| Turning | quick | quick | slow | medium |
| Hull HP | 60 | 100 | 180 | 130 |
| Hold slots | 16 | 28 | 60 | 36 |
| Repair factor | ×1 | ×1.5 | ×2 | ×2.5 |
| **Highest upgrade level per part** | | | | |
| Sails | 1 | 2 | 1 | 3 |
| Rudder | 1 | 2 | 1 | 3 |
| Hull plating | 1 | 2 | 3 | 2 |
| Hold | 1 | 2 | 3 | 2 |
| Ice hold | 1 | 2 | 2 | 2 |
| Lantern | 1 | 2 | 2 | 3 |
| Spyglass | — | 2 | 1 | 3 |
| Net | 3 | 2 | 1 | 2 |
| Diving bell | — | 1 | 1 | 3 |

The fishing boat is a good fishing boat and nothing else. The story requires a diving bell in verse 4, so it pushes you toward a sloop.

## 8. Upgrades

Upgrades are bought at the ports listed in §4. Each level costs coins, and from level 2 on also goods. The coin cost roughly doubles with each level.

| Part | Level 1 | Level 2 | Level 3 | Goods |
|---|---|---|---|---|
| Sails | +15% top speed | +30% | +50% | Cloth |
| Rudder | +20% turning | +40% | +60%, sail in reverse | Timber |
| Hull plating | +30% HP | +60%, scrapes on reefs do half damage | +100% | Timber, lamp oil |
| Hold | +25% slots | +50% | +80% | Timber |
| Ice hold | Fish keep twice as long | Fish never spoil | — | Salt |
| Lantern | Night view 60 m (no lantern: 25 m) | 100 m | 160 m, glowsquid swim to you | Lamp oil |
| Spyglass | See sparkles at 250 m (base: 150 m) | 400 m | Shows a hint to the nearest chest | Pottery, amber |
| Net | Wider catch zone | Can catch tuna | +1 fish on a perfect catch | Cloth |
| Diving bell | Opens sunken chests | Faster dives | Reaches deep wrecks | Timber, pearls |

Cosmetics (sail colour, flag, figurehead, ship cat) only come from loot and story rewards.

## 9. Captain level and perks

- You earn experience for catching fish, selling goods, finding things and completing missions. Each level up to 10 lets you pick one perk.
- Perks:
  - **Haggler:** 10% smaller gap between buy and sell prices
  - **Old salt:** fish spoil 1 day later
  - **Wind reader:** +10% speed with a tailwind
  - **Lucky hook:** 15% chance of a bonus fish
  - **Night owl:** +30% lantern range
  - **Beachcomber:** +1 item per crate
  - **Silver tongue:** +25% reputation
  - **Tough timbers:** repairs cost half, and emergency repair needs 2 wood
  - **Shanty singer:** the crew works faster, so you speed up quicker

## 10. Resources, fishing and loot

Every item takes 1 hold slot. Timber and tuna take 2. Each fish remembers the day it was caught and is worth nothing once it has spoiled.

| Item | Kind | Base price | Where from | Note |
|---|---|---|---|---|
| Sardine / mackerel | Fish | 4 / 9 | Shallows / open-sea shoals | Spoils in 2 days |
| Tuna | Fish | 22 | Deep water, needs net level 2 | Spoils in 3 days |
| Glowsquid | Fish | 35 | Anywhere at night | Spoils in 1 day |
| Golden carp | Fish | 120 | Reefs at dawn, rare | Never spoils |
| Driftwood | Wood | 3 | Floats near coasts and reefs | Can still be collected with a damaged ship. Used for repairs |
| Salt, grain, timber, pottery, cloth, lamp oil, spice | Trade goods | 6 / 7 / 10 / 14 / 18 / 20 / 30 | Made in ports | See §4 |
| Stone | Trade good | 8 (2 slots) | Mistreach | Wanted by Coralhaven and the stone huts |
| Pearl, amber, brass compass | Finds | 60–90 | Chests, Coralhaven | Never spoil. Collectors pay extra |

**Fishing:** stop inside a ripple shoal and press E. A marker swings back and forth across a bar, and you press E again inside the green zone. A perfect hit gives +1 fish. A shoal allows 3–5 casts, then moves on.

**Loot** appears at random spots in open water that you can't currently see, at most 4 near the player at a time. Each disappears after 1–2 in-game days. Rolls use a stored, seeded random number generator, so reloading doesn't change what a chest holds.

| Source | When and where | Contents |
|---|---|---|
| Floating crate | Open water | 60% 2–5 goods, 25% 20–60 coins, 10% a bottle, 5% a find |
| Bottle | Near coasts | A riddle ("a chest lies north-east of Pinecove, a short way off the coast"). Up to 5 riddles at a time, listed beside the sea chart |
| Sunken chest | Riddle spots and fixed wrecks, needs a diving bell. Bubbles rise above it | 150–400 coins, 1–3 finds, 25% a cosmetic. Deep wrecks (bell level 3): double coins, 60% a cosmetic |
| Driftwood | Near coasts and reefs | 1–3 driftwood |
| Castaway | Rare, at dawn | Take them home for reputation |
| Moonlit chest | Full-moon nights (every 8th day) only; sinks at dawn | A guaranteed cosmetic and 300+ coins |

**Cosmetics:** 6 sail colours and 5 flag colours. Unlocked ones are picked in the Esc menu.

## 11. Trading and reputation

- Every port keeps a stock level for each good. The price follows the stock, so selling a lot of one good in one place lowers its price there:
  `price = base × portMod × clamp((target / stock)^0.6, 0.4, 2.5)`. `portMod` is 0.7 where the good is made, 1.4 where it's wanted and 1.0 elsewhere. You buy at price × 1.1 and sell at price × 0.9.
- Stock moves back 10% of the way to its target every in-game hour. This uses in-game time only.
- **Reputation** (0–100 per port) comes from trading and missions there:
  - **Friend** (30+): 5% better prices and more missions.
  - **Honored** (70+): 10% better prices, that port's special upgrades and its story missions.

## 12. Missions and story

Each notice board shows 3 offers, which change every dawn. They are generated from the board's seed and the day number. Rewards grow with distance and cargo value.

The game is cozy, not rushed: most missions have no time limit. The few that do count from when you accept them ("within 3 days"), never to a calendar day. Time stands still in the Esc menu and while docked in a harbor.

| Type | Example |
|---|---|
| Delivery | 15 timber to Sunspire |
| Fishing order | 4 fresh tuna for Lanternhold |
| Courier | A letter to Mistreach within 3 days (the only timed kind) |
| Landmark | Sail close to the whale-shaped rock |
| Treasure hunt | Follow a bottle riddle to a chest |
| Escort | Lead a slow boat safely home |
| Night job | Light 3 harbor lanterns at night |
| Rescue | Find a castaway from a description |

**Story: the lost shanty.** Each verse is a riddle that points to a place. Nothing is locked behind the story; each verse teaches one mechanic:

1. **Saltmere:** steering, crates, fishing, your first sale.
2. **Pinecove:** trade routes and reputation. You discover the shipyard.
3. **Lanternhold:** sailing at night (needs a lantern).
4. **Coralhaven:** dive for Granny's chest in the reef south of the village (needs a diving bell, so a sloop or better).
5. **Mistreach:** ring 4 bell buoys in the fog north of Saltmere; you find them by their chime (stereo-panned), then reach Mistreach.
6. **Sunspire:** a race: deliver 8 spice to Lanternhold within half a day.
7. **Finale:** on a full-moon night, sail far west of Lanternhold. Granny's hidden cove rises and becomes your home port.

## 13. Saving

- One JSON object is stored in `localStorage` under the key `shanty.save.v1` and carries a version number, so later versions of the game can convert old saves.
- It is saved every 10 seconds, plus on `visibilitychange` and `pagehide`.
- **What is stored:**
  - the clock (day and minute)
  - the ship: type, position, heading, sail setting, hull HP, upgrade levels
  - cosmetics
  - the captain's experience, level and perks
  - coins
  - cargo (with the catch day for fish)
  - reputation per port
  - market stock for goods you have traded (with an in-game timestamp)
  - accepted missions
  - story progress and flags
  - the world: random seed, random generator state, active treasures, looted chests, places seen
  - settings
- **Not stored:** anything that can be rebuilt. Mission offers are regenerated from seed and day, and untouched market stock from its defaults.
- The menu has **Export save** and **Import save** (copy and paste the save as text), so players can move to another browser.

## 14. Not planned

Multiplayer, accounts or any server, combat, regions that unlock with the story, thin ice, weather systems, a minimap, time that passes while the game is closed.
