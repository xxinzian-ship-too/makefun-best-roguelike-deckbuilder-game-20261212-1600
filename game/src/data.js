// Ember Sigil — content tables: cards, enemies, relics and shrine events.
// Everything the run can deal, summon or hand out is declared here as data;
// engine.js interprets these tables, render.js only draws them.

// A card effect bundle. Keys the engine understands:
//   dmg/hits  damage per hit and how many hits land
//   block     block gained          draw    cards drawn
//   energy    energy gained         heal    hit points restored
//   poison    poison stacked        weak    Weak turns applied
//   vuln      Vulnerable turns      str     Strength gained
//   aoe       hits every enemy      exhaust card leaves the combat
//   selfDmg   hit points paid       power   a lasting combat power
export const CARDS = [
  // --- starter deck -------------------------------------------------------
  { id: 'slash', name: 'Ember Slash', cost: 1, type: 'attack', rarity: 'starter', icon: '⚔',
    fx: { dmg: 7 }, up: { dmg: 10 }, text: 'Deal {dmg} damage.' },
  { id: 'guard', name: 'Ashen Guard', cost: 1, type: 'skill', rarity: 'starter', icon: '⛨',
    fx: { block: 6 }, up: { block: 9 }, text: 'Gain {block} Block.' },
  { id: 'kindle', name: 'Kindle', cost: 1, type: 'attack', rarity: 'starter', icon: '✦',
    fx: { dmg: 5, draw: 1 }, up: { dmg: 7, draw: 1 }, text: 'Deal {dmg} damage. Draw {draw} card.' },

  // --- common -------------------------------------------------------------
  { id: 'twinfang', name: 'Twin Fang', cost: 1, type: 'attack', rarity: 'common', icon: '⚔',
    fx: { dmg: 4, hits: 2 }, up: { dmg: 5, hits: 2 }, text: 'Deal {dmg} damage {hits} times.' },
  { id: 'maul', name: 'Heavy Maul', cost: 2, type: 'attack', rarity: 'common', icon: '⚒',
    fx: { dmg: 16 }, up: { dmg: 22 }, text: 'Deal {dmg} damage.' },
  { id: 'ironskin', name: 'Iron Skin', cost: 1, type: 'skill', rarity: 'common', icon: '⛨',
    fx: { block: 10 }, up: { block: 14 }, text: 'Gain {block} Block.' },
  { id: 'venomdart', name: 'Venom Dart', cost: 1, type: 'attack', rarity: 'common', icon: '☠',
    fx: { dmg: 3, poison: 4 }, up: { dmg: 4, poison: 6 },
    text: 'Deal {dmg} damage. Apply {poison} Poison.' },
  { id: 'arc', name: 'Sweeping Arc', cost: 1, type: 'attack', rarity: 'common', icon: '◠',
    fx: { dmg: 6, aoe: true }, up: { dmg: 9, aoe: true }, text: 'Deal {dmg} damage to ALL enemies.' },
  { id: 'quickstep', name: 'Quickstep', cost: 0, type: 'skill', rarity: 'common', icon: '➤',
    fx: { block: 3, draw: 1 }, up: { block: 5, draw: 1 }, text: 'Gain {block} Block. Draw {draw} card.' },
  { id: 'shove', name: 'Shield Shove', cost: 1, type: 'attack', rarity: 'common', icon: '⛨',
    fx: { dmg: 5, block: 5 }, up: { dmg: 7, block: 7 },
    text: 'Deal {dmg} damage. Gain {block} Block.' },
  { id: 'hex', name: 'Sapping Hex', cost: 1, type: 'skill', rarity: 'common', icon: '☾',
    fx: { weak: 2, vuln: 1 }, up: { weak: 3, vuln: 2 },
    text: 'Apply {weak} Weak and {vuln} Vulnerable.' },
  { id: 'flurry', name: 'Cinder Flurry', cost: 2, type: 'attack', rarity: 'common', icon: '✦',
    fx: { dmg: 3, hits: 4 }, up: { dmg: 4, hits: 4 }, text: 'Deal {dmg} damage {hits} times.' },
  { id: 'meditate', name: 'Still Breath', cost: 1, type: 'skill', rarity: 'common', icon: '❀',
    fx: { draw: 2 }, up: { draw: 3 }, text: 'Draw {draw} cards.' },

  // --- uncommon -----------------------------------------------------------
  { id: 'bloodpact', name: 'Blood Pact', cost: 0, type: 'skill', rarity: 'uncommon', icon: '♥',
    fx: { selfDmg: 3, draw: 3, exhaust: true }, up: { selfDmg: 2, draw: 3, exhaust: true },
    text: 'Lose {selfDmg} HP. Draw {draw} cards. Exhaust.' },
  { id: 'surge', name: 'Adrenal Surge', cost: 0, type: 'skill', rarity: 'uncommon', icon: '⚡',
    fx: { energy: 2, exhaust: true }, up: { energy: 2, draw: 1, exhaust: true },
    text: 'Gain {energy} Energy. Exhaust.' },
  { id: 'fortify', name: 'Fortify', cost: 2, type: 'skill', rarity: 'uncommon', icon: '♜',
    fx: { block: 16 }, up: { block: 22 }, text: 'Gain {block} Block.' },
  { id: 'poisoncloud', name: 'Poison Cloud', cost: 2, type: 'skill', rarity: 'uncommon', icon: '☁',
    fx: { poison: 7, aoe: true }, up: { poison: 10, aoe: true },
    text: 'Apply {poison} Poison to ALL enemies.' },
  { id: 'coals', name: 'Stoked Coals', cost: 1, type: 'power', rarity: 'uncommon', icon: '♨',
    fx: { str: 2 }, up: { str: 3 }, text: 'Gain {str} Strength for this combat.' },
  { id: 'hide', name: 'Thick Hide', cost: 1, type: 'power', rarity: 'uncommon', icon: '⛨',
    fx: { power: 'hide', block: 4 }, up: { power: 'hide', block: 6 },
    text: 'At the start of your turn, gain {block} Block.' },
  { id: 'executioner', name: 'Executioner', cost: 2, type: 'attack', rarity: 'uncommon', icon: '⚔',
    fx: { dmg: 12, vuln: 2 }, up: { dmg: 16, vuln: 2 },
    text: 'Deal {dmg} damage. Apply {vuln} Vulnerable.' },
  { id: 'lifedrain', name: 'Life Drain', cost: 2, type: 'attack', rarity: 'uncommon', icon: '♥',
    fx: { dmg: 9, heal: 5 }, up: { dmg: 12, heal: 7 },
    text: 'Deal {dmg} damage. Heal {heal} HP.' },
  { id: 'bulwark', name: 'Bulwark Bash', cost: 2, type: 'attack', rarity: 'uncommon', icon: '♜',
    fx: { dmg: 8, block: 10 }, up: { dmg: 11, block: 14 },
    text: 'Deal {dmg} damage. Gain {block} Block.' },
  { id: 'secondwind', name: 'Second Wind', cost: 1, type: 'skill', rarity: 'uncommon', icon: '❀',
    fx: { heal: 6, exhaust: true }, up: { heal: 10, exhaust: true },
    text: 'Heal {heal} HP. Exhaust.' },

  // --- rare ---------------------------------------------------------------
  { id: 'meteor', name: 'Meteor Sigil', cost: 3, type: 'attack', rarity: 'rare', icon: '☄',
    fx: { dmg: 24, aoe: true }, up: { dmg: 32, aoe: true },
    text: 'Deal {dmg} damage to ALL enemies.' },
  { id: 'arsenal', name: 'Grand Arsenal', cost: 2, type: 'power', rarity: 'rare', icon: '♜',
    fx: { power: 'arsenal' }, up: { power: 'arsenal', draw: 1 },
    text: 'At the start of your turn, gain 1 Energy and draw 1 extra card.' },
  { id: 'phoenix', name: 'Phoenix Draft', cost: 2, type: 'skill', rarity: 'rare', icon: '♨',
    fx: { heal: 14, str: 1, exhaust: true }, up: { heal: 20, str: 2, exhaust: true },
    text: 'Heal {heal} HP. Gain {str} Strength. Exhaust.' },
  { id: 'venomnova', name: 'Venom Nova', cost: 2, type: 'attack', rarity: 'rare', icon: '☠',
    fx: { dmg: 8, poison: 8, aoe: true }, up: { dmg: 11, poison: 11, aoe: true },
    text: 'Deal {dmg} damage and apply {poison} Poison to ALL enemies.' },
  { id: 'colossus', name: 'Colossus Blow', cost: 3, type: 'attack', rarity: 'rare', icon: '⚒',
    fx: { dmg: 34 }, up: { dmg: 46 }, text: 'Deal {dmg} damage.' },
  { id: 'aegis', name: 'Aegis of Dawn', cost: 2, type: 'skill', rarity: 'rare', icon: '☀',
    fx: { block: 20, draw: 1 }, up: { block: 28, draw: 2 },
    text: 'Gain {block} Block. Draw {draw} card(s).' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map((c) => [c.id, c]));

// The effects a concrete card instance uses (upgraded cards merge `up`).
export function cardFx(card) {
  const def = CARD_BY_ID[card.id];
  return card.up ? { ...def.fx, ...def.up } : def.fx;
}

// Human-readable rules text with the live numbers filled in.
export function cardText(card) {
  const def = CARD_BY_ID[card.id];
  const fx = cardFx(card);
  return def.text.replace(/\{(\w+)\}/g, (_, key) => String(fx[key] ?? ''));
}

export function starterDeck() {
  const ids = ['slash', 'slash', 'slash', 'slash', 'slash',
    'guard', 'guard', 'guard', 'guard', 'kindle'];
  return ids.map((id) => ({ id, up: false }));
}

// Enemy moves: attack (dmg, hits), block (amt), buff (str), hex (weak on you),
// sting (poison on you). `w` is the intent weight.
export const ENEMIES = {
  imp: { name: 'Ash Imp', hp: [20, 26], hue: 18, moves: [
    { kind: 'attack', dmg: 5, w: 3 }, { kind: 'attack', dmg: 3, hits: 2, w: 2 },
    { kind: 'hex', weak: 1, w: 1 }] },
  bat: { name: 'Cinder Bat', hp: [15, 21], hue: 280, moves: [
    { kind: 'attack', dmg: 4, w: 3 }, { kind: 'attack', dmg: 2, hits: 3, w: 2 }] },
  skeleton: { name: 'Rust Skeleton', hp: [28, 35], hue: 45, moves: [
    { kind: 'attack', dmg: 7, w: 3 }, { kind: 'block', amt: 7, w: 2 },
    { kind: 'attack', dmg: 10, w: 1 }] },
  spider: { name: 'Thorn Spider', hp: [24, 31], hue: 130, moves: [
    { kind: 'sting', poison: 3, w: 2 }, { kind: 'attack', dmg: 6, w: 3 }] },
  acolyte: { name: 'Cult Acolyte', hp: [26, 33], hue: 330, moves: [
    { kind: 'buff', str: 2, w: 2 }, { kind: 'attack', dmg: 6, w: 3 },
    { kind: 'hex', weak: 2, w: 1 }] },
  brute: { name: 'Ogre Brute', hp: [44, 54], hue: 95, moves: [
    { kind: 'attack', dmg: 11, w: 3 }, { kind: 'attack', dmg: 5, hits: 2, w: 2 },
    { kind: 'block', amt: 9, w: 1 }] },
  golem: { name: 'Ember Golem', hp: [66, 76], hue: 25, elite: true, moves: [
    { kind: 'attack', dmg: 13, w: 3 }, { kind: 'block', amt: 14, w: 2 },
    { kind: 'buff', str: 2, w: 1 }] },
  wraith: { name: 'Hollow Wraith', hp: [54, 63], hue: 210, elite: true, moves: [
    { kind: 'attack', dmg: 8, hits: 2, w: 3 }, { kind: 'hex', weak: 2, w: 2 },
    { kind: 'sting', poison: 4, w: 1 }] },
  boss: { name: 'Vexalith, the Cinder Wyrm', hp: [140, 140], hue: 8, boss: true, moves: [
    { kind: 'attack', dmg: 12, w: 3 }, { kind: 'attack', dmg: 5, hits: 3, w: 2 },
    { kind: 'buff', str: 2, w: 1 }, { kind: 'sting', poison: 4, w: 1 },
    { kind: 'block', amt: 15, w: 1 }] },
};

// Which packs can ambush you on each floor band.
export const ENCOUNTERS = [
  [['imp'], ['bat', 'bat'], ['imp', 'bat']],
  [['skeleton'], ['spider', 'bat'], ['acolyte'], ['imp', 'imp']],
  [['skeleton', 'bat'], ['brute'], ['acolyte', 'spider'], ['skeleton', 'skeleton']],
  [['brute', 'bat'], ['acolyte', 'acolyte'], ['skeleton', 'spider'], ['brute']],
];
export const ELITES = [['golem'], ['wraith']];

export const RELICS = [
  { id: 'charm', name: 'Ember Charm', icon: '✦', text: 'Gain 1 extra Energy on your first turn of each combat.' },
  { id: 'acorn', name: 'Iron Acorn', icon: '♜', text: 'Start each combat with 8 Block.' },
  { id: 'vial', name: 'Venom Vial', icon: '☠', text: 'Enemies start each combat with 3 Poison.' },
  { id: 'purse', name: 'Coin Purse', icon: '◉', text: 'Gain 30% more Gold from combats.' },
  { id: 'herb', name: 'Healing Herb', icon: '❀', text: 'Heal 5 HP after each combat.' },
  { id: 'whetstone', name: 'Whetstone', icon: '⚔', text: 'Start each combat with 1 Strength.' },
  { id: 'boots', name: 'Swift Boots', icon: '➤', text: 'Draw 2 extra cards on your first turn of each combat.' },
  { id: 'ruby', name: 'Blood Ruby', icon: '♥', text: '+12 Max HP, and heal 12 HP right away.' },
];
export const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));

// Shrine events: each choice is resolved by engine.js by its `do` tag.
export const EVENTS = [
  { title: 'The Weeping Fountain', body: 'A stone maiden weeps into a basin of clear, cold water. The air smells of rain that never fell.',
    choices: [
      { label: 'Drink deep', detail: 'Heal 18 HP', do: 'heal18' },
      { label: 'Fill your purse with coins from the basin', detail: 'Gain 60 Gold, lose 6 HP', do: 'coins' },
      { label: 'Walk away', detail: 'Nothing happens', do: 'leave' }] },
  { title: 'A Travelling Tinker', body: 'An old tinker oils a hinge that is not attached to anything. "A card of yours," she says, "for a better one."',
    choices: [
      { label: 'Trade a random card', detail: 'Lose a random card, gain a random rare card', do: 'trade' },
      { label: 'Pay for a blessing', detail: 'Pay 50 Gold, upgrade a random card', do: 'blessing' },
      { label: 'Walk away', detail: 'Nothing happens', do: 'leave' }] },
  { title: 'The Ember Shrine', body: 'Coals glow in a brazier shaped like a cupped hand. Something in the heat is listening.',
    choices: [
      { label: 'Offer your blood', detail: 'Lose 8 HP, gain a random relic', do: 'bloodrelic' },
      { label: 'Warm your hands', detail: 'Upgrade a random card', do: 'warm' },
      { label: 'Walk away', detail: 'Nothing happens', do: 'leave' }] },
  { title: 'A Locked Coffer', body: 'Iron-banded, heavy, and humming faintly. The lock is old. Your sword is not.',
    choices: [
      { label: 'Force it open', detail: 'Gain 90 Gold, take 10 damage', do: 'force' },
      { label: 'Pick the lock carefully', detail: 'Gain 45 Gold', do: 'pick' },
      { label: 'Walk away', detail: 'Nothing happens', do: 'leave' }] },
];
