// Ember Sigil — the run engine: seeded map generation, turn-based card
// combat with intents and statuses, rewards, shop, rest sites and shrines.
// Pure state transitions only; render.js draws whatever `G` currently holds.

import {
  CARDS, CARD_BY_ID, ENEMIES, ENCOUNTERS, ELITES, RELICS, RELIC_BY_ID,
  EVENTS, cardFx, starterDeck,
} from './data.js';

// --- seeded RNG (mulberry32): same seed, same run, every time -------------
export function makeRng(seed) {
  let a = seed >>> 0;
  return function rng() {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// The whole game state. Screens: title, map, combat, reward, shop, rest,
// event, end. `overlay` may hold 'deck' or 'help' above any screen.
export const G = {
  screen: 'title', overlay: null, seed: 0, rng: Math.random,
  hp: 85, maxHp: 85, gold: 99, deck: [], relics: [],
  map: [], current: null, floor: 0, combat: null,
  reward: null, shop: null, event: null, message: '', log: [],
  stats: null, muted: false, lastHit: null,
};

let onChange = () => {};
export function setOnChange(fn) { onChange = fn; }
export function emit() { onChange(); }

const ri = (lo, hi) => lo + Math.floor(G.rng() * (hi - lo + 1));
const pick = (arr) => arr[Math.floor(G.rng() * arr.length)];
function shuffle(arr) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(G.rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
export const hasRelic = (id) => G.relics.includes(id);
function log(line) {
  G.log.unshift(line);
  G.log = G.log.slice(0, 6);
}

// --- run setup and the branching room map ----------------------------------
export function newRun(seed) {
  G.seed = seed >>> 0;
  G.rng = makeRng(G.seed);
  G.hp = 85; G.maxHp = 85; G.gold = 99;
  G.deck = starterDeck();
  G.relics = [];
  G.current = null; G.floor = 0; G.combat = null;
  G.reward = null; G.shop = null; G.event = null;
  G.message = ''; G.log = []; G.overlay = null;
  G.stats = { combats: 0, cardsPlayed: 0, damage: 0, goldEarned: 0, rooms: 0, turns: 0 };
  G.map = generateMap();
  G.screen = 'map';
  emit();
}

// Eight floors of branching rooms, then the Wyrm. Every node links to one or
// two rooms on the next floor; every room is reachable from the start.
export function generateMap() {
  const floors = [];
  for (let f = 0; f < 8; f++) {
    const count = f === 0 ? 3 : ri(3, 4);
    const nodes = [];
    for (let i = 0; i < count; i++) {
      let type = 'combat';
      const roll = G.rng();
      if (f >= 2 && roll < 0.16) type = 'elite';
      else if (roll < 0.30) type = 'event';
      else if (roll < 0.40) type = 'rest';
      else if (roll < 0.50) type = 'shop';
      if (f === 0) type = 'combat';
      nodes.push({
        id: `f${f}n${i}`, floor: f, type, done: false,
        x: count === 1 ? 0.5 : 0.14 + (0.72 * i) / (count - 1) + (G.rng() - 0.5) * 0.05,
        next: [],
      });
    }
    // Guarantee one shop mid-run and one rest before the boss.
    if (f === 4) nodes[ri(0, count - 1)].type = 'shop';
    if (f === 6) nodes[ri(0, count - 1)].type = 'rest';
    if (f === 7) nodes[ri(0, count - 1)].type = 'elite';
    floors.push(nodes);
  }
  floors.push([{ id: 'boss', floor: 8, type: 'boss', done: false, x: 0.5, next: [] }]);
  for (let f = 0; f < floors.length - 1; f++) {
    const here = floors[f], above = floors[f + 1];
    for (const node of here) {
      const sorted = [...above].sort((a, b) => Math.abs(a.x - node.x) - Math.abs(b.x - node.x));
      node.next.push(sorted[0].id);
      if (sorted[1] && G.rng() < 0.55) node.next.push(sorted[1].id);
    }
    for (const up of above) {
      if (!here.some((n) => n.next.includes(up.id))) {
        const nearest = [...here].sort((a, b) => Math.abs(a.x - up.x) - Math.abs(b.x - up.x))[0];
        nearest.next.push(up.id);
      }
    }
  }
  return floors;
}

export function nodeById(id) {
  for (const floor of G.map) for (const n of floor) if (n.id === id) return n;
  return null;
}

// Rooms the player may enter right now.
export function availableNodes() {
  if (!G.current) return G.map[0];
  return nodeById(G.current).next.map(nodeById).filter(Boolean);
}

export function enterNode(id) {
  const node = nodeById(id);
  if (!node || !availableNodes().includes(node)) return;
  G.current = id;
  G.floor = node.floor;
  G.stats.rooms++;
  if (node.type === 'combat' || node.type === 'elite' || node.type === 'boss') {
    startCombat(encounterFor(node), node.type);
  } else if (node.type === 'shop') {
    openShop();
  } else if (node.type === 'rest') {
    G.screen = 'rest';
    G.message = '';
  } else if (node.type === 'event') {
    G.event = { ...pick(EVENTS), resolved: '' };
    G.screen = 'event';
  }
  emit();
}

function encounterFor(node) {
  if (node.type === 'boss') return ['boss'];
  if (node.type === 'elite') return [...pick(ELITES)];
  const band = Math.min(3, Math.floor(node.floor / 2));
  return [...pick(ENCOUNTERS[band])];
}

function finishNode() {
  const node = nodeById(G.current);
  if (node) node.done = true;
  G.screen = 'map';
  emit();
}

// --- combat -----------------------------------------------------------------
function makeEnemy(kind) {
  const def = ENEMIES[kind];
  const hp = ri(def.hp[0], def.hp[1]) + (def.boss ? 0 : G.floor);
  return {
    kind, name: def.name, hue: def.hue, hp, maxHp: hp, block: 0,
    poison: 0, weak: 0, vuln: 0, str: 0, intent: null, lastKind: '',
    boss: !!def.boss, elite: !!def.elite,
  };
}

export function startCombat(kinds, roomType = 'combat') {
  const drawPile = shuffle(G.deck.map((c) => ({ ...c })));
  G.combat = {
    roomType, turn: 0, energy: 0, maxEnergy: 3,
    hand: [], drawPile, discard: [], exhausted: [],
    enemies: kinds.map(makeEnemy), target: 0,
    block: hasRelic('acorn') ? 8 : 0,
    str: hasRelic('whetstone') ? 1 : 0,
    weak: 0, vuln: 0, poison: 0, powers: [],
  };
  if (hasRelic('vial')) for (const e of G.combat.enemies) e.poison += 3;
  for (const e of G.combat.enemies) rollIntent(e);
  G.log = [`${G.combat.enemies.map((e) => e.name).join(' and ')} block${G.combat.enemies.length > 1 ? '' : 's'} the way!`];
  G.screen = 'combat';
  startTurn(true);
}

// The enemy telegraphs its next move; the player plans around it.
export function rollIntent(enemy) {
  const moves = ENEMIES[enemy.kind].moves;
  let pool = moves.filter((m) => !(m.kind === 'buff' && enemy.lastKind === 'buff'));
  const total = pool.reduce((s, m) => s + m.w, 0);
  let roll = G.rng() * total;
  let chosen = pool[pool.length - 1];
  for (const m of pool) { roll -= m.w; if (roll <= 0) { chosen = m; break; } }
  enemy.intent = { ...chosen };
  if (enemy.intent.kind === 'attack') {
    enemy.intent.dmg += Math.floor(G.floor / 4);
  }
}

export function intentText(enemy) {
  const m = enemy.intent;
  if (!m) return '';
  if (m.kind === 'attack') {
    const per = Math.max(0, m.dmg + enemy.str);
    const shown = enemy.weak > 0 ? Math.floor(per * 0.75) : per;
    return `⚔ ${shown}${m.hits > 1 ? `×${m.hits}` : ''}`;
  }
  if (m.kind === 'block') return `⛨ ${m.amt}`;
  if (m.kind === 'buff') return `▲ +${m.str} Str`;
  if (m.kind === 'hex') return `☾ Weak ${m.weak}`;
  if (m.kind === 'sting') return `☠ Poison ${m.poison}`;
  return '';
}

function drawCards(n) {
  const c = G.combat;
  for (let i = 0; i < n; i++) {
    if (c.hand.length >= 10) return;
    if (c.drawPile.length === 0) {
      if (c.discard.length === 0) return;
      c.drawPile = shuffle(c.discard);
      c.discard = [];
      log('Discard pile shuffled into the draw pile.');
    }
    c.hand.push(c.drawPile.pop());
  }
}

function startTurn(first = false) {
  const c = G.combat;
  c.turn++;
  G.stats.turns++;
  if (!first) c.block = 0;
  // Poison gnaws at the enemies before they can act again.
  for (const e of c.enemies) {
    if (e.hp > 0 && e.poison > 0) {
      e.hp -= e.poison;
      log(`${e.name} takes ${e.poison} poison damage.`);
      e.poison--;
    }
    if (e.weak > 0) e.weak--;
    if (e.vuln > 0) e.vuln--;
  }
  if (checkCombatEnd()) return;
  let energy = c.maxEnergy;
  let draw = 5;
  if (first && hasRelic('charm')) energy += 1;
  if (first && hasRelic('boots')) draw += 2;
  for (const p of c.powers) {
    if (p.kind === 'hide') c.block += p.amt;
    if (p.kind === 'arsenal') { energy += 1; draw += 1; }
  }
  c.energy = energy;
  drawCards(draw);
  const alive = c.enemies.findIndex((e) => e.hp > 0);
  if (alive >= 0) c.target = alive;
}

export function selectTarget(index) {
  if (G.combat && G.combat.enemies[index]?.hp > 0) {
    G.combat.target = index;
    emit();
  }
}

// Damage after Strength, Weak and Vulnerable are applied.
export function attackDamage(base, attackerStr, attackerWeak, targetVuln) {
  let dmg = base + attackerStr;
  if (attackerWeak > 0) dmg = Math.floor(dmg * 0.75);
  if (targetVuln > 0) dmg = Math.floor(dmg * 1.5);
  return Math.max(0, dmg);
}

function hitEnemy(enemy, base) {
  const c = G.combat;
  const dmg = attackDamage(base, c.str, c.weak, enemy.vuln);
  const blocked = Math.min(enemy.block, dmg);
  enemy.block -= blocked;
  const dealt = dmg - blocked;
  enemy.hp -= dealt;
  G.stats.damage += dealt;
  G.lastHit = { name: enemy.name, amount: dealt, at: Date.now() };
  return dealt;
}

function hurtPlayer(raw) {
  const c = G.combat;
  const blocked = Math.min(c.block, raw);
  c.block -= blocked;
  const dealt = raw - blocked;
  G.hp -= dealt;
  G.lastHit = { name: 'you', amount: dealt, at: Date.now() };
  return dealt;
}

export function playCard(handIndex) {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return false;
  const card = c.hand[handIndex];
  if (!card) return false;
  const def = CARD_BY_ID[card.id];
  if (def.cost > c.energy) { log(`Not enough Energy for ${def.name}.`); emit(); return false; }
  c.energy -= def.cost;
  c.hand.splice(handIndex, 1);
  G.stats.cardsPlayed++;
  const fx = cardFx(card);
  const targets = fx.aoe
    ? c.enemies.filter((e) => e.hp > 0)
    : [c.enemies[c.target]?.hp > 0 ? c.enemies[c.target] : c.enemies.find((e) => e.hp > 0)].filter(Boolean);

  if (fx.selfDmg) { G.hp -= fx.selfDmg; log(`You pay ${fx.selfDmg} HP.`); }
  if (fx.dmg) {
    for (const enemy of targets) {
      let total = 0;
      for (let h = 0; h < (fx.hits || 1) && enemy.hp > 0; h++) total += hitEnemy(enemy, fx.dmg);
      log(`${def.name} hits ${enemy.name} for ${total}.`);
    }
  }
  for (const enemy of targets) {
    if (fx.poison) enemy.poison += fx.poison;
    if (fx.weak) enemy.weak += fx.weak;
    if (fx.vuln) enemy.vuln += fx.vuln;
  }
  if (fx.block && !fx.power) c.block += fx.block;
  if (fx.str) c.str += fx.str;
  if (fx.heal) G.hp = Math.min(G.maxHp, G.hp + fx.heal);
  if (fx.energy) c.energy += fx.energy;
  if (fx.power === 'hide') c.powers.push({ kind: 'hide', amt: fx.block });
  if (fx.power === 'arsenal') c.powers.push({ kind: 'arsenal' });
  if (fx.draw) drawCards(fx.draw);
  if (def.type === 'power' || fx.exhaust) c.exhausted.push(card);
  else c.discard.push(card);

  if (G.hp <= 0) return endRun(false);
  if (!checkCombatEnd()) emit();
  return true;
}

export function endTurn() {
  const c = G.combat;
  if (!c || G.screen !== 'combat') return;
  c.discard.push(...c.hand);
  c.hand = [];
  // Your own poison ticks, then the enemies carry out their intents.
  if (c.poison > 0) {
    G.hp -= c.poison;
    log(`Poison deals ${c.poison} damage to you.`);
    c.poison--;
    if (G.hp <= 0) return endRun(false);
  }
  if (c.weak > 0) c.weak--;
  if (c.vuln > 0) c.vuln--;
  for (const enemy of c.enemies) {
    if (enemy.hp <= 0) continue;
    const m = enemy.intent;
    enemy.lastKind = m.kind;
    if (m.kind === 'attack') {
      let total = 0;
      for (let h = 0; h < (m.hits || 1); h++) {
        let dmg = attackDamage(m.dmg, enemy.str, enemy.weak, c.vuln);
        total += hurtPlayer(dmg);
      }
      log(`${enemy.name} attacks you for ${total}.`);
    } else if (m.kind === 'block') {
      enemy.block += m.amt;
      log(`${enemy.name} gains ${m.amt} Block.`);
    } else if (m.kind === 'buff') {
      enemy.str += m.str;
      log(`${enemy.name} grows stronger (+${m.str} Strength).`);
    } else if (m.kind === 'hex') {
      c.weak += m.weak;
      log(`${enemy.name} hexes you: ${m.weak} Weak.`);
    } else if (m.kind === 'sting') {
      c.poison += m.poison;
      log(`${enemy.name} poisons you (${m.poison}).`);
    }
    if (G.hp <= 0) return endRun(false);
    rollIntent(enemy);
  }
  startTurn();
  emit();
}

// Returns true when the combat (or run) has ended.
function checkCombatEnd() {
  const c = G.combat;
  if (!c) return true;
  if (G.hp <= 0) { endRun(false); return true; }
  if (c.enemies.every((e) => e.hp <= 0)) {
    G.stats.combats++;
    if (hasRelic('herb')) G.hp = Math.min(G.maxHp, G.hp + 5);
    if (c.roomType === 'boss') { endRun(true); return true; }
    const base = c.roomType === 'elite' ? ri(65, 85) : ri(22, 38);
    const gold = Math.round(base * (hasRelic('purse') ? 1.3 : 1));
    G.gold += gold;
    G.stats.goldEarned += gold;
    G.reward = {
      gold,
      cards: rollCardChoices(3),
      relic: c.roomType === 'elite' ? rollRelic() : null,
      picked: false,
    };
    if (G.reward.relic) gainRelic(G.reward.relic);
    G.screen = 'reward';
    emit();
    return true;
  }
  return false;
}

export function rollCardChoices(n) {
  const pool = CARDS.filter((c) => c.rarity !== 'starter');
  const chosen = [];
  while (chosen.length < n) {
    const roll = G.rng();
    const rarity = roll < 0.08 ? 'rare' : roll < 0.38 ? 'uncommon' : 'common';
    const card = pick(pool.filter((c) => c.rarity === rarity));
    if (!chosen.some((c) => c.id === card.id)) chosen.push({ id: card.id, up: false });
  }
  return chosen;
}

function rollRelic() {
  const unowned = RELICS.filter((r) => !hasRelic(r.id));
  return unowned.length ? pick(unowned).id : null;
}

export function gainRelic(id) {
  if (!id || hasRelic(id)) return;
  G.relics.push(id);
  if (id === 'ruby') { G.maxHp += 12; G.hp += 12; }
}

export function takeRewardCard(index) {
  if (!G.reward || G.reward.picked) return;
  if (index >= 0) G.deck.push({ ...G.reward.cards[index] });
  G.reward.picked = true;
  const node = nodeById(G.current);
  if (node) node.done = true;
  G.screen = 'map';
  G.reward = null;
  emit();
}

// --- shop, rest site, shrine ------------------------------------------------
const PRICE = { common: 50, uncommon: 80, rare: 150 };
export function openShop() {
  const cards = rollCardChoices(5).map((card) => ({
    card, price: PRICE[CARD_BY_ID[card.id].rarity] + ri(-8, 12), sold: false,
  }));
  const relics = [];
  const unowned = shuffle(RELICS.filter((r) => !hasRelic(r.id)).map((r) => r.id));
  for (const id of unowned.slice(0, 2)) relics.push({ id, price: 135, sold: false });
  G.shop = { cards, relics, removal: 75, removed: false, tonic: 40 };
  G.screen = 'shop';
  G.message = 'The merchant eyes your purse. "Cards, relics, and I can make a card disappear."';
}

export function buyShopCard(index) {
  const item = G.shop?.cards[index];
  if (!item || item.sold || G.gold < item.price) return;
  G.gold -= item.price;
  item.sold = true;
  G.deck.push({ ...item.card });
  G.message = `Bought ${CARD_BY_ID[item.card.id].name}. It joins your deck.`;
  emit();
}

export function buyShopRelic(index) {
  const item = G.shop?.relics[index];
  if (!item || item.sold || G.gold < item.price) return;
  G.gold -= item.price;
  item.sold = true;
  gainRelic(item.id);
  G.message = `Bought the ${RELIC_BY_ID[item.id].name}.`;
  emit();
}

export function buyTonic() {
  if (!G.shop || G.gold < G.shop.tonic || G.hp >= G.maxHp) return;
  G.gold -= G.shop.tonic;
  G.hp = Math.min(G.maxHp, G.hp + 20);
  G.message = 'The tonic burns pleasantly. +20 HP.';
  emit();
}

export function removeCardAt(deckIndex) {
  if (!G.shop || G.shop.removed || G.gold < G.shop.removal) return;
  const [gone] = G.deck.splice(deckIndex, 1);
  G.gold -= G.shop.removal;
  G.shop.removed = true;
  G.message = `${CARD_BY_ID[gone.id].name} is gone from your deck.`;
  G.overlay = null;
  emit();
}

export function leaveShop() { finishNode(); }

export function restHeal() {
  const amount = Math.floor(G.maxHp * 0.3);
  G.hp = Math.min(G.maxHp, G.hp + amount);
  G.message = `You rest by the fire and recover ${amount} HP.`;
  finishNode();
}

export function restUpgrade(deckIndex) {
  const card = G.deck[deckIndex];
  if (!card || card.up) return;
  card.up = true;
  G.message = `${CARD_BY_ID[card.id].name} is upgraded.`;
  G.overlay = null;
  finishNode();
}

export function chooseEvent(index) {
  const ev = G.event;
  if (!ev || ev.resolved) return;
  const choice = ev.choices[index];
  let result = 'You walk on, unchanged.';
  if (choice.do === 'heal18') { G.hp = Math.min(G.maxHp, G.hp + 18); result = 'Cool water knits your wounds. +18 HP.'; }
  if (choice.do === 'coins') { G.gold += 60; G.hp -= 6; result = '+60 Gold. The maiden\'s tears sting: -6 HP.'; }
  if (choice.do === 'trade') {
    const at = ri(0, G.deck.length - 1);
    const [gone] = G.deck.splice(at, 1);
    const rare = pick(CARDS.filter((c) => c.rarity === 'rare'));
    G.deck.push({ id: rare.id, up: false });
    result = `Your ${CARD_BY_ID[gone.id].name} becomes ${rare.name}.`;
  }
  if (choice.do === 'blessing' && G.gold >= 50) {
    G.gold -= 50;
    result = upgradeRandom() || 'Every card already shines; she refunds nothing.';
  }
  if (choice.do === 'bloodrelic') {
    G.hp -= 8;
    const relic = rollRelic();
    if (relic) { gainRelic(relic); result = `The coals accept. You gain the ${RELIC_BY_ID[relic].name}. -8 HP.`; }
    else result = 'The coals accept your blood and give nothing back. -8 HP.';
  }
  if (choice.do === 'warm') result = upgradeRandom() || 'Your whole deck already glows.';
  if (choice.do === 'force') { G.gold += 90; G.hp -= 10; result = 'The lid gives way. +90 Gold, -10 HP.'; }
  if (choice.do === 'pick') { G.gold += 45; result = 'A soft click. +45 Gold.'; }
  ev.resolved = result;
  if (G.hp <= 0) return endRun(false);
  emit();
}

function upgradeRandom() {
  const plain = G.deck.filter((c) => !c.up);
  if (!plain.length) return '';
  const card = pick(plain);
  card.up = true;
  return `${CARD_BY_ID[card.id].name} is upgraded.`;
}

export function leaveEvent() { finishNode(); }

export function endRun(won) {
  G.screen = 'end';
  G.won = won;
  G.overlay = null;
  emit();
}

export function runScore() {
  const s = G.stats;
  return s.combats * 100 + s.rooms * 25 + G.deck.length * 5 +
    G.relics.length * 40 + (G.won ? 500 + G.hp * 2 : 0);
}
