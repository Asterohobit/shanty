// Every player-facing text, in English and German. t('key', { n: 3 }) fills {n}.
// Missing German keys fall back to English, missing keys show the key itself.

const en = {
  'good.sardine': 'Sardine', 'good.mackerel': 'Mackerel', 'good.tuna': 'Tuna', 'good.glowsquid': 'Glowsquid',
  'good.carp': 'Golden carp', 'good.driftwood': 'Driftwood', 'good.salt': 'Salt', 'good.grain': 'Grain',
  'good.timber': 'Timber', 'good.pottery': 'Pottery', 'good.cloth': 'Wool cloth', 'good.oil': 'Lamp oil',
  'good.spice': 'Spice', 'good.pearl': 'Pearl', 'good.amber': 'Amber', 'good.compass': 'Brass compass', 'good.letter': 'Letter',

  'port.saltmere': 'Saltmere', 'port.pinecove': 'Pinecove', 'port.lanternhold': 'Lanternhold',
  'port.coralhaven': 'Coralhaven', 'port.mistreach': 'Mistreach', 'port.sunspire': 'Sunspire',
  'blurb.saltmere': 'A salt-flat harbor town. Granny’s old berth is here.',
  'blurb.pinecove': 'Carpenters, sawdust and the finest shipyard on the sea.',
  'blurb.lanternhold': 'A city on stilts. Its night market never closes.',
  'blurb.coralhaven': 'A reef village of pearl divers.',
  'blurb.mistreach': 'A foggy northern fjord of shepherds and weavers.',
  'blurb.sunspire': 'Red cliffs, hot sand and the spice wind.',

  'ship.fishingBoat': 'Fishing boat', 'ship.sloop': 'Sloop', 'ship.cog': 'Merchant cog', 'ship.schooner': 'Schooner',

  'part.sails': 'Sails', 'part.rudder': 'Rudder', 'part.hull': 'Hull plating', 'part.hold': 'Hold', 'part.ice': 'Ice hold',
  'part.lantern': 'Lantern', 'part.spyglass': 'Spyglass', 'part.net': 'Net', 'part.bell': 'Diving bell',
  'fx.sails.1': '+15% top speed', 'fx.sails.2': '+30% top speed', 'fx.sails.3': '+50% top speed',
  'fx.rudder.1': '+20% turning', 'fx.rudder.2': '+40% turning', 'fx.rudder.3': '+60% turning',
  'fx.hull.1': '+30% HP', 'fx.hull.2': '+60% HP, rock scrapes halved', 'fx.hull.3': '+100% HP',
  'fx.hold.1': '+25% slots', 'fx.hold.2': '+50% slots', 'fx.hold.3': '+80% slots',
  'fx.ice.1': 'Fish keep twice as long', 'fx.ice.2': 'Fish never spoil',
  'fx.lantern.1': 'Night sight 60 m', 'fx.lantern.2': 'Night sight 100 m', 'fx.lantern.3': 'Night sight 160 m',
  'fx.spyglass.1': 'Spot loot 250 m away', 'fx.spyglass.2': 'Spot loot 400 m away', 'fx.spyglass.3': 'Spot loot 400 m away',
  'fx.net.1': 'Wider catch zone', 'fx.net.2': 'Catches tuna in deep water', 'fx.net.3': '+1 fish on a perfect catch',
  'fx.bell.1': 'Opens sunken chests', 'fx.bell.2': 'Faster dives', 'fx.bell.3': 'Deep wrecks',

  'perk.haggler': 'Haggler', 'perk.oldSalt': 'Old salt', 'perk.luckyHook': 'Lucky hook', 'perk.nightOwl': 'Night owl',
  'perk.beachcomber': 'Beachcomber', 'perk.silverTongue': 'Silver tongue', 'perk.toughTimbers': 'Tough timbers', 'perk.shantySinger': 'Shanty singer',
  'perkfx.haggler': 'Smaller gap between buy and sell prices', 'perkfx.oldSalt': 'Fish spoil 1 day later',
  'perkfx.luckyHook': '15% chance of a bonus fish', 'perkfx.nightOwl': '+30% lantern range',
  'perkfx.beachcomber': '+1 item per crate', 'perkfx.silverTongue': '+25% reputation',
  'perkfx.toughTimbers': 'Repairs half price, emergency repair needs 2 wood', 'perkfx.shantySinger': 'Your crew works faster: quicker acceleration',

  'verse.1': 'Where the salt hills shine', 'verse.2': 'Pine for pine', 'verse.3': 'When the sun goes down', 'verse.4': 'Under the reef',
  'story.0': 'Raise your sails: press W', 'story.1': 'Haul in a floating crate. Look for sparkles',
  'story.2': 'Stop in a ripple shoal and catch a fish', 'story.3': 'Sell your catch at Saltmere',
  'story.4': 'Bring 10 salt to Pinecove, north-east', 'story.5': 'Reach Lanternhold, far to the west, after dark',
  'story.6': 'More verses are coming. Keep trading and upgrading',
  'storyDone.4': 'The old carpenter takes the salt and hums a verse: “When the sun goes down, the lanterns rise…” (+200 coins)',
  'storyDone.5': 'Lanternhold glows like Granny said. A sailor hums: “Under the reef where the pearl-folk sleep…” (+150 coins)',
  'verseN': 'Verse {n}',

  'tier.stranger': 'Stranger', 'tier.friend': 'Friend', 'tier.honored': 'Honored',
  'mission.delivery': 'Delivery', 'mission.fishing': 'Fishing order', 'mission.courier': 'Courier',

  // refusals from logic.js
  notBroken: 'The hull isn’t broken.', needWood: 'You need {n} driftwood or timber.',
  maxLevel: 'Highest level for this ship', cantCarry: 'This ship can’t carry it', noCoins: 'Not enough coins',
  needGood: 'Needs {n} {good}', currentShip: 'Your current ship', needHonored: 'Needs Honored in {port}',
  cargoFit: 'Your cargo wouldn’t fit', maxMissions: 'You can carry 3 missions at a time',

  // HUD
  day: 'Day {d}', hold: 'Hold {a} / {b}', hull: 'Hull {a} / {b}', captain: 'Captain lv {n}', sails: 'Sails',
  damaged: 'Damaged! Half speed. Press R to patch with {n} wood',
  'act.dock': 'Dock at {port}', 'act.crate': 'Haul in crate', 'act.drift': 'Collect driftwood', 'act.fish': 'Cast net',
  'act.slow': 'Slow down to fish', 'act.wrecked': 'A damaged ship can only take driftwood',
  edge: 'The sea grows rough out here. Turn back.',
  hit: 'Crunch! −{n} HP', broke: 'A piece of pottery broke.', wreckedNow: 'The hull is broken! Patch it with wood (R) or limp to a port.',
  patched: 'Patched up: hull at 5 HP.',
  crateGoods: 'The crate held {n} {good}.', crateFull: 'The crate held {want} {good}, but only {n} fit. The rest keeps floating.', crateCoins: 'The crate held {n} coins.',
  driftGot: '+{n} driftwood', holdFull: 'Your hold is full.',
  levelUp: 'Captain level {n}! Pick a perk.', newDay: 'Day {d} dawns.', spoiled: '{n} spoiled fish went overboard.',
  expired: 'Mission expired: {what}', turnedIn: 'Mission done: +{n} coins',
  saved: 'Saved', nightClosed: 'The shops are closed at night. Come back at dawn, or try Lanternhold’s night market.',

  // fishing
  fishTitle: 'Fishing', fishHelp: 'Press E or click when the marker is in the green zone. Esc to stop.',
  castsLeft: '{n} casts left', caught: 'Caught: {n} × {fish}', perfect: 'Perfect!', missed: 'It got away…', shoalGone: 'The shoal swims off.',

  // harbor
  tabMarket: 'Market', tabBoard: 'Notice board', tabShipyard: 'Shipyard', tabRepair: 'Repair', castOff: 'Cast off',
  colGood: 'Good', colHold: 'In hold', colBuy: 'Buy', colSell: 'Sell',
  made: 'made here', wanted: 'wanted', buy1: 'Buy 1', buy5: 'Buy 5', sell1: 'Sell 1', sellAll: 'Sell all',
  sold: 'Sold {n} {good} for {c} coins', bought: 'Bought {n} {good}',
  offers: 'Today’s offers', active: 'Your missions ({n}/3)', none: 'Nothing here right now.',
  missionLine: '{n} × {good} to {port}', courierLine: 'A sealed letter to {port}', moonTonight: 'tonight', moonIn: 'next one in {n} days', moonIn1: 'next one tomorrow', withinDays: 'within {n} days', withinDays1: 'within 1 day', daysLeft: '{n} days left', daysLeft1: '1 day left', reward: '{c} coins',
  accept: 'Accept', choose: 'Choose', ready: 'ready', accepted: 'Mission accepted',
  upgrades: 'Upgrades', level: 'Lv {a} / {b}', cost: '{c} coins', costGoods: '{c} coins + {n} {good}', buyIt: 'Buy',
  noParts: 'This port sells no parts. Try another harbor.',
  ships: 'Ships for sale', tradeIn: 'Your {ship} is worth {c} coins as a trade-in.', shipStats: '{kn} kn · {hp} HP · {hold} slots',
  newShip: 'Welcome aboard your new {ship}!', upgraded: '{part} is now level {n}',
  repairStatus: 'Hull {a} / {b}', repairAll: 'Repair for {c} coins', repairSome: 'Repair what I can afford', repairFull: 'Your hull is in perfect shape.',
  repaired: 'Repaired {n} HP', perHp: '{c} coins per HP',

  // menus
  start: 'Set sail', continue: 'Continue', newGame: 'New game', newGameSure: 'Really start over? Click again.',
  tagline: 'A cozy sea of fish, trade and old songs.',
  controls: 'W/S or ↑/↓: sails · A/D or ←/→: steer · Space: brake · E: interact · M: chart · R: patch hull · Esc: menu. Mouse: hold left to steer, wheel for sails, right to brake.',
  menu: 'Paused', resume: 'Resume', language: 'Language', exportSave: 'Export save', importSave: 'Import save',
  exportHelp: 'Copy this text to keep your save or move it to another browser.', copy: 'Copy', copied: 'Copied',
  importHelp: 'Paste a save here and load it. Your current game will be replaced.', load: 'Load', badSave: 'That doesn’t look like a Shanty save.',
  perkTitle: 'Choose a perk', chart: 'Sea chart', chartHelp: 'Only places you have seen are drawn. M to close.',

  'good.stone': 'Stone',
  'port.kelp': 'Kelp Corner', 'port.heron': 'Heron Rest', 'port.birch': 'Birch Hollow', 'port.drift': 'Drift Cay',
  'port.flint': 'Flint Key', 'port.quarry': 'Quarry Rock', 'port.cove': 'Granny’s Cove',
  'blurb.kelp': 'A fisher’s hut. Old Mo buys any fish.', 'blurb.heron': 'A fishwife salts fish for the winter. She buys any fish.',
  'blurb.birch': 'A woodcutter’s cabin. He buys driftwood and timber.', 'blurb.drift': 'A boat-builder’s shack. She buys driftwood and timber.',
  'blurb.flint': 'A stonemason chisels millstones here. He buys stone.', 'blurb.quarry': 'A lonely mason’s hut. She buys stone.',
  'blurb.cove': 'Granny’s old home. Your berth is always free here.',
  'isl.whalerock': 'Whale Rock', 'isl.isle-w': 'Fern Isle', 'isl.palm': 'Palm Key', 'isl.isle-ne': 'Gull Isle', 'isl.isle-far-w': 'Old Wood',
  'isl.isle-se': 'Lamb Isle', 'isl.isle-sw': 'Raven Crag', 'isl.isle-n': 'Frost Isle', 'isl.isle-nw': 'Snowcap', 'isl.isle-e': 'Dune Isle',
  'isl.sandbar': 'Sun Sandbar', 'isl.frostcap': 'Frostcap', 'isl.clover': 'Clover Isle', 'isl.greycrag': 'Grey Crag', 'isl.gullkey': 'Gull Key',
  'dir.n': 'north', 'dir.ne': 'north-east', 'dir.e': 'east', 'dir.se': 'south-east', 'dir.s': 'south', 'dir.sw': 'south-west', 'dir.w': 'west', 'dir.nw': 'north-west',
  riddle: 'A chest lies {dir} of {place}, a short sail from its shore.',
  riddleDeep: 'A wreck sleeps in deep water, {dir} of {place}. Only a deep-diving bell can reach it.',
  bottleGot: 'A message in a bottle: “{riddle}”', bottleSoggy: 'A message in a bottle, but the ink has run. (You can follow 5 riddles at a time.)',
  riddles: 'Bottle riddles', noRiddles: 'No riddles yet. Bottles drift near the coasts.',
  'act.bottle': 'Fish out the bottle', 'act.moon': 'Haul in the moonlit chest', 'act.dive': 'Dive for the chest', 'act.slowDive': 'Stop to dive',
  needBell: 'You need a diving bell (Coralhaven sells them).', needDeepBell: 'This wreck lies too deep: you need a level 3 diving bell.',
  diving: 'Diving…', chestCoins: 'The chest held {c} coins.', chestFinds: 'Also inside: {list}.',
  moonGot: 'The moonlit chest held {c} coins.', cosmeticGot: 'New colour: {what}! Pick it in the menu (Esc).',
  colours: 'Ship colours', flag: 'Flag',
  'col.cream': 'Cream', 'col.crimson': 'Crimson', 'col.ocean': 'Ocean', 'col.forest': 'Forest', 'col.sunset': 'Sunset', 'col.night': 'Night',
  'col.coral': 'Coral', 'col.gold': 'Gold', 'col.teal': 'Teal', 'col.violet': 'Violet', 'col.white': 'White',
  fullMoon: 'full moon', bellRung: 'Ding… bell buoy {n} of 4',
  'verse.5': 'North through the fog', 'verse.6': 'Red sails, hot sand', 'verse.7': 'Sing all six', 'verse.8': 'Home',
  'story.6': 'Sail to Coralhaven, north-west',
  'story.7': 'Dive for Granny’s chest in the reef just south of Coralhaven. You need a diving bell, so a sloop or better',
  'story.8': 'Follow the bell buoys north through the fog. Listen for them: {n} of 4 rung',
  'story.9': 'Dock at Mistreach',
  'story.10': 'Sail to Sunspire, far to the east',
  'story.11': 'Race 8 spice to Lanternhold: {left} left',
  'story.12': 'On a full-moon night ({d}), sail far west of Lanternhold and look for land',
  'story.13': 'Dock at Granny’s Cove',
  'story.14': 'The shanty is complete. The sea is yours',
  'storyDone.6': 'An old diver smiles: “Your Granny’s bell went down just south of the village. Bring a diving bell.”',
  'storyDone.7': 'Granny’s chest! Inside: her brass compass and a verse: “North through the fog where the grey gulls spin, ring the bells and the bells ring in.” (+200 coins)',
  'storyDone.9': 'The weavers of Mistreach knew Granny. One hums: “Red sails, hot sand, ride the spice-wind’s hand.” (+150 coins)',
  'storyDone.10': 'The spice merchants challenge you: bring 8 spice to Lanternhold within half a day!',
  'storyDone.11': 'You made it! A sailor whispers the last verse: “Sing all six at the full moon’s height, and the home that was hers will rise in sight.” (+300 coins)',
  'storyDone.12': 'Moonlight falls on a cove that wasn’t there before. Granny’s Cove!',
  'storyDone.13': 'You’re home. The shanty is complete, and Granny’s Cove is your home port: repairs here are free.',
  raceLate: 'Too late! The spice race starts again at Sunspire.',
};

const de = {
  'good.sardine': 'Sardine', 'good.mackerel': 'Makrele', 'good.tuna': 'Thunfisch', 'good.glowsquid': 'Leuchtkalmar',
  'good.carp': 'Goldkarpfen', 'good.driftwood': 'Treibholz', 'good.salt': 'Salz', 'good.grain': 'Getreide',
  'good.timber': 'Bauholz', 'good.pottery': 'Töpferware', 'good.cloth': 'Wollstoff', 'good.oil': 'Lampenöl',
  'good.spice': 'Gewürze', 'good.pearl': 'Perle', 'good.amber': 'Bernstein', 'good.compass': 'Messingkompass', 'good.letter': 'Brief',

  'blurb.saltmere': 'Ein Hafenstädtchen auf Salzwiesen. Hier lag Omas Boot.',
  'blurb.pinecove': 'Zimmerleute, Sägespäne und die beste Werft der See.',
  'blurb.lanternhold': 'Eine Stadt auf Stelzen. Ihr Nachtmarkt schließt nie.',
  'blurb.coralhaven': 'Ein Riffdorf der Perlentaucher.',
  'blurb.mistreach': 'Ein nebliger Fjord im Norden, voller Schäfer und Weber.',
  'blurb.sunspire': 'Rote Klippen, heißer Sand und der Gewürzwind.',

  'ship.fishingBoat': 'Fischerboot', 'ship.sloop': 'Schaluppe', 'ship.cog': 'Handelskogge', 'ship.schooner': 'Schoner',

  'part.sails': 'Segel', 'part.rudder': 'Ruder', 'part.hull': 'Rumpfbeplankung', 'part.hold': 'Laderaum', 'part.ice': 'Eiskammer',
  'part.lantern': 'Laterne', 'part.spyglass': 'Fernrohr', 'part.net': 'Netz', 'part.bell': 'Taucherglocke',
  'fx.sails.1': '+15 % Höchstgeschwindigkeit', 'fx.sails.2': '+30 % Höchstgeschwindigkeit', 'fx.sails.3': '+50 % Höchstgeschwindigkeit',
  'fx.rudder.1': '+20 % Wendigkeit', 'fx.rudder.2': '+40 % Wendigkeit', 'fx.rudder.3': '+60 % Wendigkeit',
  'fx.hull.1': '+30 % HP', 'fx.hull.2': '+60 % HP, halber Schaden an Felsen', 'fx.hull.3': '+100 % HP',
  'fx.hold.1': '+25 % Plätze', 'fx.hold.2': '+50 % Plätze', 'fx.hold.3': '+80 % Plätze',
  'fx.ice.1': 'Fisch hält doppelt so lange', 'fx.ice.2': 'Fisch verdirbt nie',
  'fx.lantern.1': 'Nachtsicht 60 m', 'fx.lantern.2': 'Nachtsicht 100 m', 'fx.lantern.3': 'Nachtsicht 160 m',
  'fx.spyglass.1': 'Beute auf 250 m erkennen', 'fx.spyglass.2': 'Beute auf 400 m erkennen', 'fx.spyglass.3': 'Beute auf 400 m erkennen',
  'fx.net.1': 'Breitere Fangzone', 'fx.net.2': 'Fängt Thunfisch in tiefem Wasser', 'fx.net.3': '+1 Fisch bei perfektem Fang',
  'fx.bell.1': 'Öffnet versunkene Truhen', 'fx.bell.2': 'Schnellere Tauchgänge', 'fx.bell.3': 'Tiefe Wracks',

  'perk.haggler': 'Feilscher', 'perk.oldSalt': 'Alter Seebär', 'perk.luckyHook': 'Glückshaken', 'perk.nightOwl': 'Nachteule',
  'perk.beachcomber': 'Strandgutsammler', 'perk.silverTongue': 'Silberzunge', 'perk.toughTimbers': 'Zähes Holz', 'perk.shantySinger': 'Shanty-Sänger',
  'perkfx.haggler': 'Kleinere Spanne zwischen Kauf- und Verkaufspreis', 'perkfx.oldSalt': 'Fisch verdirbt 1 Tag später',
  'perkfx.luckyHook': '15 % Chance auf einen Bonusfisch', 'perkfx.nightOwl': '+30 % Reichweite der Laterne',
  'perkfx.beachcomber': '+1 Gegenstand pro Kiste', 'perkfx.silverTongue': '+25 % Ansehen',
  'perkfx.toughTimbers': 'Reparaturen zum halben Preis, Notreparatur braucht 2 Holz', 'perkfx.shantySinger': 'Deine Crew arbeitet schneller: zügigeres Beschleunigen',

  'verse.1': 'Wo die Salzhügel glänzen', 'verse.2': 'Kiefer um Kiefer', 'verse.3': 'Wenn die Sonne sinkt', 'verse.4': 'Unter dem Riff',
  'story.0': 'Setz die Segel: drück W', 'story.1': 'Fisch eine treibende Kiste auf. Achte aufs Glitzern',
  'story.2': 'Halte in einem Fischschwarm und fang einen Fisch', 'story.3': 'Verkauf deinen Fang in Saltmere',
  'story.4': 'Bring 10 Salz nach Pinecove, im Nordosten', 'story.5': 'Erreiche Lanternhold, weit im Westen, nach Einbruch der Dunkelheit',
  'story.6': 'Weitere Strophen folgen. Handle weiter und rüste auf',
  'storyDone.4': 'Der alte Zimmermann nimmt das Salz und summt eine Strophe: „Wenn die Sonne sinkt, steigen die Laternen…“ (+200 Münzen)',
  'storyDone.5': 'Lanternhold leuchtet, wie Oma es sagte. Ein Seemann summt: „Unterm Riff, wo das Perlenvolk schläft…“ (+150 Münzen)',
  'verseN': 'Strophe {n}',

  'tier.stranger': 'Fremd', 'tier.friend': 'Freund', 'tier.honored': 'Geehrt',
  'mission.delivery': 'Lieferung', 'mission.fishing': 'Fischauftrag', 'mission.courier': 'Botengang',

  notBroken: 'Der Rumpf ist nicht kaputt.', needWood: 'Du brauchst {n} Treibholz oder Bauholz.',
  maxLevel: 'Höchste Stufe für dieses Schiff', cantCarry: 'Dieses Schiff kann das nicht tragen', noCoins: 'Nicht genug Münzen',
  needGood: 'Braucht {n} {good}', currentShip: 'Dein jetziges Schiff', needHonored: 'Braucht „Geehrt“ in {port}',
  cargoFit: 'Deine Ladung würde nicht passen', maxMissions: 'Du kannst 3 Aufträge gleichzeitig haben',

  day: 'Tag {d}', hold: 'Laderaum {a} / {b}', hull: 'Rumpf {a} / {b}', captain: 'Kapitän St. {n}', sails: 'Segel',
  damaged: 'Beschädigt! Halbe Fahrt. Drück R, um mit {n} Holz zu flicken',
  'act.dock': 'In {port} anlegen', 'act.crate': 'Kiste aufnehmen', 'act.drift': 'Treibholz aufsammeln', 'act.fish': 'Netz auswerfen',
  'act.slow': 'Langsamer werden zum Fischen', 'act.wrecked': 'Ein beschädigtes Schiff kann nur Treibholz aufnehmen',
  edge: 'Hier draußen wird die See zu rau. Kehr um.',
  hit: 'Krach! −{n} HP', broke: 'Ein Stück Töpferware ist zerbrochen.', wreckedNow: 'Der Rumpf ist kaputt! Flick ihn mit Holz (R) oder schlepp dich in einen Hafen.',
  patched: 'Notdürftig geflickt: Rumpf bei 5 HP.',
  crateGoods: 'In der Kiste: {n} {good}.', crateFull: 'In der Kiste: {want} {good}, aber nur {n} passen rein. Der Rest treibt weiter.', crateCoins: 'In der Kiste: {n} Münzen.',
  driftGot: '+{n} Treibholz', holdFull: 'Dein Laderaum ist voll.',
  levelUp: 'Kapitänsstufe {n}! Wähl einen Vorteil.', newDay: 'Tag {d} bricht an.', spoiled: '{n} verdorbene Fische gingen über Bord.',
  expired: 'Auftrag abgelaufen: {what}', turnedIn: 'Auftrag erledigt: +{n} Münzen',
  saved: 'Gespeichert', nightClosed: 'Nachts sind die Läden zu. Komm im Morgengrauen wieder oder versuch den Nachtmarkt von Lanternhold.',

  fishTitle: 'Fischen', fishHelp: 'Drück E oder klick, wenn die Markierung im grünen Bereich ist. Esc zum Aufhören.',
  castsLeft: 'Noch {n} Würfe', caught: 'Gefangen: {n} × {fish}', perfect: 'Perfekt!', missed: 'Er ist entwischt…', shoalGone: 'Der Schwarm zieht weiter.',

  tabMarket: 'Markt', tabBoard: 'Anschlagbrett', tabShipyard: 'Werft', tabRepair: 'Reparatur', castOff: 'Ablegen',
  colGood: 'Ware', colHold: 'An Bord', colBuy: 'Kauf', colSell: 'Verkauf',
  made: 'hier hergestellt', wanted: 'gefragt', buy1: '1 kaufen', buy5: '5 kaufen', sell1: '1 verkaufen', sellAll: 'Alles verkaufen',
  sold: '{n} {good} für {c} Münzen verkauft', bought: '{n} {good} gekauft',
  offers: 'Heutige Angebote', active: 'Deine Aufträge ({n}/3)', none: 'Gerade nichts da.',
  missionLine: '{n} × {good} nach {port}', courierLine: 'Ein versiegelter Brief nach {port}', moonTonight: 'heute Nacht', moonIn: 'nächster in {n} Tagen', moonIn1: 'nächster morgen', withinDays: 'innerhalb von {n} Tagen', withinDays1: 'innerhalb eines Tages', daysLeft: 'noch {n} Tage', daysLeft1: 'noch 1 Tag', reward: '{c} Münzen',
  accept: 'Annehmen', choose: 'Wählen', ready: 'bereit', accepted: 'Auftrag angenommen',
  upgrades: 'Verbesserungen', level: 'St. {a} / {b}', cost: '{c} Münzen', costGoods: '{c} Münzen + {n} {good}', buyIt: 'Kaufen',
  noParts: 'Dieser Hafen verkauft keine Teile. Versuch einen anderen.',
  ships: 'Schiffe zu verkaufen', tradeIn: 'Deine {ship} ist {c} Münzen in Zahlung wert.', shipStats: '{kn} kn · {hp} HP · {hold} Plätze',
  newShip: 'Willkommen an Bord: {ship}!', upgraded: '{part} ist jetzt Stufe {n}',
  repairStatus: 'Rumpf {a} / {b}', repairAll: 'Für {c} Münzen reparieren', repairSome: 'So viel reparieren, wie ich zahlen kann', repairFull: 'Dein Rumpf ist tadellos.',
  repaired: '{n} HP repariert', perHp: '{c} Münzen pro HP',

  start: 'Leinen los', continue: 'Weiterspielen', newGame: 'Neues Spiel', newGameSure: 'Wirklich neu anfangen? Nochmal klicken.',
  tagline: 'Eine gemütliche See voller Fische, Handel und alter Lieder.',
  controls: 'W/S oder ↑/↓: Segel · A/D oder ←/→: lenken · Leertaste: bremsen · E: interagieren · M: Karte · R: Rumpf flicken · Esc: Menü. Maus: links halten zum Lenken, Rad für Segel, rechts zum Bremsen.',
  menu: 'Pause', resume: 'Weiter', language: 'Sprache', exportSave: 'Spielstand exportieren', importSave: 'Spielstand importieren',
  exportHelp: 'Kopier diesen Text, um deinen Spielstand zu sichern oder in einen anderen Browser mitzunehmen.', copy: 'Kopieren', copied: 'Kopiert',
  importHelp: 'Füg hier einen Spielstand ein und lade ihn. Dein aktuelles Spiel wird ersetzt.', load: 'Laden', badSave: 'Das sieht nicht nach einem Shanty-Spielstand aus.',
  perkTitle: 'Wähl einen Vorteil', chart: 'Seekarte', chartHelp: 'Nur Orte, die du gesehen hast, sind eingezeichnet. M zum Schließen.',

  'good.stone': 'Stein',
  'port.kelp': 'Tangwinkel', 'port.heron': 'Reiherruh', 'port.birch': 'Birkenmulde', 'port.drift': 'Treibholzkay',
  'port.flint': 'Feuersteinkay', 'port.quarry': 'Steinbruchfels', 'port.cove': 'Omas Bucht',
  'blurb.kelp': 'Eine Fischerhütte. Der alte Mo kauft jeden Fisch.', 'blurb.heron': 'Eine Fischersfrau pökelt Fisch für den Winter. Sie kauft jeden Fisch.',
  'blurb.birch': 'Eine Holzfällerhütte. Er kauft Treibholz und Bauholz.', 'blurb.drift': 'Der Schuppen einer Bootsbauerin. Sie kauft Treibholz und Bauholz.',
  'blurb.flint': 'Ein Steinmetz meißelt hier Mühlsteine. Er kauft Stein.', 'blurb.quarry': 'Die einsame Hütte einer Steinmetzin. Sie kauft Stein.',
  'blurb.cove': 'Omas altes Zuhause. Dein Liegeplatz ist hier immer frei.',
  'isl.whalerock': 'Walfelsen', 'isl.isle-w': 'Farninsel', 'isl.palm': 'Palmeninsel', 'isl.isle-ne': 'Möweninsel', 'isl.isle-far-w': 'Altwald',
  'isl.isle-se': 'Lamminsel', 'isl.isle-sw': 'Rabenklippe', 'isl.isle-n': 'Frostinsel', 'isl.isle-nw': 'Schneehaube', 'isl.isle-e': 'Düneninsel',
  'isl.sandbar': 'Sonnensandbank', 'isl.frostcap': 'Frostkappe', 'isl.clover': 'Kleeinsel', 'isl.greycrag': 'Graue Klippe', 'isl.gullkey': 'Möwensand',
  'dir.n': 'nördlich', 'dir.ne': 'nordöstlich', 'dir.e': 'östlich', 'dir.se': 'südöstlich', 'dir.s': 'südlich', 'dir.sw': 'südwestlich', 'dir.w': 'westlich', 'dir.nw': 'nordwestlich',
  riddle: 'Eine Truhe liegt {dir} von {place}, nur eine kurze Fahrt vor der Küste.',
  riddleDeep: 'Ein Wrack schläft in tiefem Wasser, {dir} von {place}. Nur eine Taucherglocke für große Tiefen erreicht es.',
  bottleGot: 'Eine Flaschenpost: „{riddle}“', bottleSoggy: 'Eine Flaschenpost, aber die Tinte ist verlaufen. (Du kannst 5 Rätseln gleichzeitig folgen.)',
  riddles: 'Flaschenpost-Rätsel', noRiddles: 'Noch keine Rätsel. Flaschen treiben nahe den Küsten.',
  'act.bottle': 'Flaschenpost auffischen', 'act.moon': 'Mondschein-Truhe aufnehmen', 'act.dive': 'Nach der Truhe tauchen', 'act.slowDive': 'Halte an zum Tauchen',
  needBell: 'Du brauchst eine Taucherglocke (gibt’s in Coralhaven).', needDeepBell: 'Dieses Wrack liegt zu tief: Du brauchst eine Taucherglocke der Stufe 3.',
  diving: 'Tauchgang…', chestCoins: 'In der Truhe: {c} Münzen.', chestFinds: 'Außerdem: {list}.',
  moonGot: 'In der Mondschein-Truhe: {c} Münzen.', cosmeticGot: 'Neue Farbe: {what}! Wähl sie im Menü (Esc).',
  colours: 'Schiffsfarben', flag: 'Flagge',
  'col.cream': 'Creme', 'col.crimson': 'Karminrot', 'col.ocean': 'Ozeanblau', 'col.forest': 'Waldgrün', 'col.sunset': 'Abendrot', 'col.night': 'Nachtblau',
  'col.coral': 'Koralle', 'col.gold': 'Gold', 'col.teal': 'Türkis', 'col.violet': 'Violett', 'col.white': 'Weiß',
  fullMoon: 'Vollmond', bellRung: 'Ding… Glockenboje {n} von 4',
  'verse.5': 'Nordwärts durch den Nebel', 'verse.6': 'Rote Segel, heißer Sand', 'verse.7': 'Sing alle sechs', 'verse.8': 'Daheim',
  'story.6': 'Segle nach Coralhaven im Nordwesten',
  'story.7': 'Tauche nach Omas Truhe im Riff direkt südlich von Coralhaven. Dafür brauchst du eine Taucherglocke, also mindestens eine Schaluppe',
  'story.8': 'Folge den Glockenbojen nach Norden durch den Nebel. Hör genau hin: {n} von 4 geläutet',
  'story.9': 'Leg in Mistreach an',
  'story.10': 'Segle nach Sunspire, weit im Osten',
  'story.11': 'Bring 8 Gewürze nach Lanternhold: noch {left}',
  'story.12': 'In einer Vollmondnacht ({d}) weit westlich von Lanternhold nach Land Ausschau halten',
  'story.13': 'Leg in Omas Bucht an',
  'story.14': 'Das Shanty ist vollständig. Die See gehört dir',
  'storyDone.6': 'Ein alter Taucher lächelt: „Die Glocke deiner Oma ging direkt südlich vom Dorf unter. Bring eine Taucherglocke mit.“',
  'storyDone.7': 'Omas Truhe! Darin: ihr Messingkompass und eine Strophe: „Nordwärts durch Nebel, wo die Möwen ziehn, läut die Glocken, sie führen dich hin.“ (+200 Münzen)',
  'storyDone.9': 'Die Weber von Mistreach kannten Oma. Eine summt: „Rote Segel, heißer Sand, reit des Gewürzwinds Hand.“ (+150 Münzen)',
  'storyDone.10': 'Die Gewürzhändler fordern dich heraus: Bring 8 Gewürze binnen eines halben Tages nach Lanternhold!',
  'storyDone.11': 'Geschafft! Ein Seemann flüstert die letzte Strophe: „Sing alle sechs, wenn der Vollmond steht, und ihr Heim aus dem Meer vor dir aufersteht.“ (+300 Münzen)',
  'storyDone.12': 'Mondlicht fällt auf eine Bucht, die vorher nicht da war. Omas Bucht!',
  'storyDone.13': 'Du bist zu Hause. Das Shanty ist vollständig, und Omas Bucht ist dein Heimathafen: Reparaturen sind hier kostenlos.',
  raceLate: 'Zu spät! Das Gewürzrennen beginnt wieder in Sunspire.',
};

const DICT = { en, de };
export const LANGS = { en: 'English', de: 'Deutsch' };
let lang = 'en';

export function setLang(l) {
  lang = DICT[l] ? l : 'en';
  document.documentElement.lang = lang;
  for (const el of document.querySelectorAll('[data-i18n]')) el.textContent = t(el.dataset.i18n);
}
export const getLang = () => lang;
export const browserLang = () => (navigator.language || 'en').toLowerCase().startsWith('de') ? 'de' : 'en';

export function t(key, p = {}) {
  const s = DICT[lang][key] ?? en[key] ?? key;
  return s.replace(/\{(\w+)\}/g, (_, k) => p[k] ?? '');
}
// translate a refusal returned by logic.js: [key, params]; good/port ids become names
export function tr([key, p = {}]) {
  const q = { ...p };
  if (q.good) q.good = t('good.' + q.good);
  if (q.port) q.port = t('port.' + q.port);
  return t(key, q);
}
