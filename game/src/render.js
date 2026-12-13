// Ember Sigil — rendering: HUD, title, room map, combat table, reward,
// shop, rest site, shrine and the end-of-run ledger, all as HTML strings.

import { CARD_BY_ID, RELIC_BY_ID, cardText } from './data.js';
import { heroArt, enemyArt, cardArt, ROOM_ICONS, ROOM_NAMES } from './art.js';
import { G, availableNodes, nodeById, intentText, runScore } from './engine.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => (
  { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// One playable card face: cost orb, art, type ribbon, rules text.
export function cardHtml(card, attrs = '', extraClass = '') {
  const def = CARD_BY_ID[card.id];
  return `<button class="card rarity-${def.rarity} type-${def.type} ${extraClass}" ${attrs}
      title="${esc(def.name)} — ${esc(cardText(card))}">
    <span class="cost">${def.cost}</span>
    <span class="card-name">${esc(def.name)}${card.up ? '+' : ''}</span>
    ${cardArt(card, def)}
    <span class="card-type">${def.type} · ${def.rarity}</span>
    <span class="card-text">${esc(cardText(card))}</span>
  </button>`;
}

function hpBar(hp, max, cls = '') {
  const pct = Math.max(0, Math.min(100, (hp / max) * 100));
  return `<div class="hpbar ${cls}"><div class="hpfill" style="width:${pct}%"></div>
    <span>${Math.max(0, hp)} / ${max}</span></div>`;
}

function statusChips(unit) {
  const chips = [];
  if (unit.block > 0) chips.push(`<span class="chip block">⛨ ${unit.block} Block</span>`);
  if (unit.str) chips.push(`<span class="chip str">▲ ${unit.str} Strength</span>`);
  if (unit.poison > 0) chips.push(`<span class="chip poison">☠ ${unit.poison} Poison</span>`);
  if (unit.weak > 0) chips.push(`<span class="chip weak">☾ ${unit.weak} Weak</span>`);
  if (unit.vuln > 0) chips.push(`<span class="chip vuln">◎ ${unit.vuln} Vulnerable</span>`);
  return chips.length ? `<div class="chips">${chips.join('')}</div>` : '';
}

// The persistent top bar: health, gold, deck, relics, floor and seed.
export function hudHtml() {
  if (G.screen === 'title') return '';
  const relics = G.relics.map((id) =>
    `<span class="relic" title="${esc(RELIC_BY_ID[id].name)}: ${esc(RELIC_BY_ID[id].text)}">${RELIC_BY_ID[id].icon}</span>`).join('');
  return `<header id="hud">
    <span class="hud-title">EMBER SIGIL</span>
    <span class="hud-item hp">♥ ${G.hp}/${G.maxHp}</span>
    <span class="hud-item gold">◉ ${G.gold} Gold</span>
    <button class="hud-btn" data-act="deck">🂠 Deck (${G.deck.length})</button>
    <span class="hud-item">Floor ${Math.min(9, G.floor + 1)} / 9</span>
    <span class="hud-relics">${relics || '<span class="dim">no relics yet</span>'}</span>
    <span class="hud-item dim">seed ${G.seed}</span>
    <button class="hud-btn" data-act="help">? Help</button>
    <button class="hud-btn" data-act="mute">${G.muted ? '🔇' : '🔊'}</button>
  </header>`;
}

function titleHtml() {
  const preview = [{ id: 'meteor', up: false }, { id: 'venomdart', up: true },
    { id: 'arsenal', up: false }, { id: 'aegis', up: false }];
  return `<section class="screen title-screen">
    <div class="title-hero">${heroArt()}</div>
    <h1>EMBER&nbsp;SIGIL</h1>
    <p class="tagline">A roguelike deckbuilder. Climb nine floors of branching rooms,
      forge a deck from the cards you win, and put out the Cinder Wyrm.</p>
    <div class="title-cards">${preview.map((c) => cardHtml(c, 'tabindex="-1"')).join('')}</div>
    <div class="title-actions">
      <button class="big-btn" data-act="start">▶ Start a run</button>
      <label class="seed-box">Seed <input id="seed-input" size="10" placeholder="random"></label>
      <button class="big-btn ghost" data-act="help">How to play</button>
    </div>
    <p class="controls-line">Mouse: click a room, click an enemy to target it, click a card to play it.
      Keyboard: <b>1–9</b> play a card · <b>E</b> end turn · <b>D</b> view deck · <b>Esc</b> close</p>
  </section>`;
}

function mapHtml() {
  const available = new Set(availableNodes().map((n) => n.id));
  const W = 880, H = 560;
  const pos = (n) => ({ x: n.x * W, y: H - 44 - n.floor * ((H - 92) / 8) });
  let edges = '';
  for (const floor of G.map) for (const node of floor) {
    for (const nextId of node.next) {
      const a = pos(node), b = pos(nodeById(nextId));
      const lit = G.current === node.id && available.has(nextId);
      edges += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" class="edge${lit ? ' lit' : ''}"/>`;
    }
  }
  let nodes = '';
  for (const floor of G.map) for (const node of floor) {
    const p = pos(node);
    const state = node.id === G.current ? 'current'
      : available.has(node.id) ? 'available' : node.done ? 'done' : 'locked';
    nodes += `<button class="room room-${node.type} ${state}"
        style="left:${p.x}px;top:${p.y}px" ${state === 'available' ? `data-act="node" data-id="${node.id}"` : 'disabled'}
        title="${ROOM_NAMES[node.type]}">
      <span class="room-icon">${ROOM_ICONS[node.type]}</span>
      <span class="room-label">${ROOM_NAMES[node.type]}</span>
      ${state === 'current' ? '<span class="you-are-here">▼ you</span>' : ''}
    </button>`;
  }
  return `<section class="screen map-screen">
    <h2>The Ashen Ladder — choose your next room</h2>
    <p class="screen-sub">Every path ends at the Wyrm on floor 9. Elites guard relics;
      rest sites heal or upgrade; the shop thins and fattens your deck.</p>
    ${G.message ? `<p class="message">${esc(G.message)}</p>` : ''}
    <div class="map-board" style="width:${W}px;height:${H}px">
      <svg class="map-edges" width="${W}" height="${H}">${edges}</svg>${nodes}
    </div>
    <div class="legend">${Object.keys(ROOM_NAMES).map((k) =>
      `<span><i class="room-dot room-${k}">${ROOM_ICONS[k]}</i> ${ROOM_NAMES[k]}</span>`).join('')}</div>
  </section>`;
}

function combatHtml() {
  const c = G.combat;
  const enemies = c.enemies.map((enemy, i) => {
    if (enemy.hp <= 0) {
      return `<div class="enemy dead">${enemyArt(enemy.kind, enemy.hue)}
        <div class="enemy-name">${esc(enemy.name)}</div><div class="slain">SLAIN</div></div>`;
    }
    const hit = G.lastHit && G.lastHit.name === enemy.name && Date.now() - G.lastHit.at < 900;
    return `<button class="enemy ${i === c.target ? 'targeted' : ''} ${enemy.boss ? 'boss' : ''}"
        data-act="target" data-i="${i}" title="Target ${esc(enemy.name)}">
      <span class="intent" title="Intent: what it will do after your turn">${intentText(enemy)}</span>
      <span class="enemy-art ${hit ? 'shaking' : ''}">${enemyArt(enemy.kind, enemy.hue)}</span>
      ${hit && G.lastHit.amount ? `<span class="floater">-${G.lastHit.amount}</span>` : ''}
      <span class="enemy-name">${esc(enemy.name)}${enemy.elite ? ' · ELITE' : ''}</span>
      ${hpBar(enemy.hp, enemy.maxHp, 'enemy-hp')}
      ${statusChips(enemy)}
    </button>`;
  }).join('');
  const hand = c.hand.map((card, i) => {
    const def = CARD_BY_ID[card.id];
    const afford = def.cost <= c.energy;
    return `<div class="hand-slot" style="--tilt:${(i - (c.hand.length - 1) / 2) * 2.2}deg">
      ${cardHtml(card, `data-act="play" data-i="${i}"`, afford ? 'playable' : 'unaffordable')}
      <span class="key-hint">${i + 1}</span></div>`;
  }).join('');
  return `<section class="screen combat-screen">
    <div class="combat-top">
      <div class="hero-side">
        <div class="hero-art">${heroArt()}</div>
        <div class="enemy-name">The Lantern Knight</div>
        ${hpBar(G.hp, G.maxHp, 'hero-hp')}
        ${statusChips(c)}
      </div>
      <div class="enemies">${enemies}</div>
      <aside class="combat-log"><h3>Turn ${c.turn}</h3>
        ${G.log.map((line) => `<p>${esc(line)}</p>`).join('')}</aside>
    </div>
    <div class="combat-bottom">
      <div class="pile draw-pile" title="Draw pile">
        <span class="pile-icon">🂠</span><b>${c.drawPile.length}</b><small>Draw pile</small></div>
      <div class="energy-orb" title="Energy: spent to play cards, refilled each turn">
        <b>${c.energy}</b><small>/ ${c.maxEnergy} ENERGY</small></div>
      <div class="hand">${hand || '<p class="empty-hand">Hand empty — end your turn.</p>'}</div>
      <div class="pile discard-pile" title="Discard pile">
        <span class="pile-icon">🂡</span><b>${c.discard.length}</b><small>Discard</small></div>
      <button class="big-btn end-turn" data-act="end-turn">End Turn ⏎<small>press E</small></button>
    </div>
  </section>`;
}

function rewardHtml() {
  const r = G.reward;
  return `<section class="screen panel-screen">
    <h2>Victory!</h2>
    <p class="screen-sub">You loot <b class="gold">◉ ${r.gold} Gold</b>${r.relic
      ? ` and claim the <b>${esc(RELIC_BY_ID[r.relic].name)}</b> — ${esc(RELIC_BY_ID[r.relic].text)}` : ''}.
      Add one card to your deck:</p>
    <div class="choice-row">${r.cards.map((card, i) =>
      cardHtml(card, `data-act="reward" data-i="${i}"`, 'choice')).join('')}</div>
    <button class="big-btn ghost" data-act="reward" data-i="-1">Skip — keep the deck lean</button>
  </section>`;
}

function shopHtml() {
  const s = G.shop;
  const cards = s.cards.map((item, i) => `<div class="shop-item">
      ${cardHtml(item.card, item.sold ? 'disabled' : `data-act="buy-card" data-i="${i}"`,
        item.sold ? 'sold' : 'choice')}
      <div class="price ${G.gold < item.price ? 'cant' : ''}">${item.sold ? 'SOLD' : `◉ ${item.price}`}</div></div>`).join('');
  const relics = s.relics.map((item, i) => `<button class="relic-card" ${item.sold ? 'disabled' : `data-act="buy-relic" data-i="${i}"`}>
      <span class="relic-big">${RELIC_BY_ID[item.id].icon}</span>
      <b>${esc(RELIC_BY_ID[item.id].name)}</b><small>${esc(RELIC_BY_ID[item.id].text)}</small>
      <span class="price ${G.gold < item.price ? 'cant' : ''}">${item.sold ? 'SOLD' : `◉ ${item.price}`}</span>
    </button>`).join('');
  return `<section class="screen panel-screen shop-screen">
    <h2>◉ The Merchant's Stall</h2>
    <p class="message">${esc(G.message)}</p>
    <div class="choice-row">${cards}</div>
    <div class="shop-row">${relics}
      <button class="relic-card" data-act="tonic" ${G.gold < s.tonic || G.hp >= G.maxHp ? 'disabled' : ''}>
        <span class="relic-big">♥</span><b>Ember Tonic</b><small>Heal 20 HP right away.</small>
        <span class="price">◉ ${s.tonic}</span></button>
      <button class="relic-card" data-act="remove" ${s.removed || G.gold < s.removal ? 'disabled' : ''}>
        <span class="relic-big">✂</span><b>Card Removal</b>
        <small>${s.removed ? 'Already used this visit.' : 'Remove one card from your deck.'}</small>
        <span class="price">◉ ${s.removal}</span></button>
    </div>
    <button class="big-btn" data-act="leave-shop">Leave the shop →</button>
  </section>`;
}

function restHtml() {
  return `<section class="screen panel-screen">
    <h2>♨ Rest Site</h2>
    <p class="screen-sub">A fire that asks nothing. Choose one: mend, or sharpen.</p>
    <div class="rest-row">
      <button class="rest-choice" data-act="rest-heal"><span class="relic-big">♥</span>
        <b>Rest</b><small>Heal ${Math.floor(G.maxHp * 0.3)} HP (30% of max). Now ${G.hp}/${G.maxHp}.</small></button>
      <button class="rest-choice" data-act="rest-upgrade"><span class="relic-big">⚒</span>
        <b>Upgrade</b><small>Pick a card in your deck; it grows stronger for the rest of the run.</small></button>
    </div>
  </section>`;
}

function eventHtml() {
  const ev = G.event;
  return `<section class="screen panel-screen">
    <h2>? ${esc(ev.title)}</h2>
    <p class="event-body">${esc(ev.body)}</p>
    ${ev.resolved
      ? `<p class="message">${esc(ev.resolved)}</p>
         <button class="big-btn" data-act="leave-event">Onward →</button>`
      : `<div class="event-choices">${ev.choices.map((choice, i) =>
          `<button class="event-choice" data-act="event" data-i="${i}">
            <b>${esc(choice.label)}</b><small>${esc(choice.detail)}</small></button>`).join('')}</div>`}
  </section>`;
}

function endHtml() {
  const s = G.stats;
  const rows = [
    ['Rooms visited', s.rooms], ['Combats won', s.combats], ['Turns taken', s.turns],
    ['Cards played', s.cardsPlayed], ['Damage dealt', s.damage],
    ['Gold earned', s.goldEarned], ['Deck size', G.deck.length],
    ['Relics held', G.relics.length], ['Health left', `${Math.max(0, G.hp)} / ${G.maxHp}`],
  ];
  return `<section class="screen panel-screen end-screen">
    <div class="title-hero small">${G.won ? heroArt() : enemyArt('boss', 8)}</div>
    <h2>${G.won ? '☀ THE WYRM IS OUT' : '☠ THE LANTERN GOES DARK'}</h2>
    <p class="screen-sub">${G.won
      ? 'Vexalith crumbles to warm ash. The ladder is quiet, and your deck is a legend.'
      : `You fell on floor ${G.floor + 1}. The sigil cools… but the next run remembers.`}</p>
    <table class="ledger">${rows.map(([k, v]) => `<tr><td>${k}</td><td>${v}</td></tr>`).join('')}
      <tr class="total"><td>Run score (seed ${G.seed})</td><td>${runScore()}</td></tr></table>
    <button class="big-btn" data-act="start">▶ New run</button>
    <button class="big-btn ghost" data-act="deck">View final deck (${G.deck.length})</button>
  </section>`;
}

// Deck viewer / upgrade picker / removal picker share one overlay grid.
function overlayHtml() {
  if (!G.overlay) return '';
  if (G.overlay === 'help') {
    return `<div class="overlay"><div class="overlay-box help-box">
      <h2>How to play Ember Sigil</h2>
      <ul>
        <li><b>Climb:</b> pick a glowing room on the map. Nine floors; the Cinder Wyrm waits at the top.</li>
        <li><b>Combat:</b> you have <b>3 Energy</b> a turn. Click an enemy to target it, then click cards
          (or press <b>1–9</b>) to play them. Press <b>E</b> to end your turn.</li>
        <li><b>Intents:</b> the badge above each enemy is exactly what it will do next — block the big hits.</li>
        <li><b>Block</b> absorbs damage and fades at the start of your turn. <b>Poison</b> ticks down each turn.
          <b>Weak</b> cuts attack damage by a quarter; <b>Vulnerable</b> makes hits land half again as hard.
          <b>Strength</b> adds to every hit.</li>
        <li><b>Build:</b> after each fight, add 1 of 3 cards (or skip). Elites drop relics. Shops sell cards,
          relics and card removal. Rest sites heal or upgrade. Health carries between rooms — spend it wisely.</li>
        <li><b>Seed:</b> every run is generated from its seed; type one on the title screen to replay a run.</li>
      </ul>
      <button class="big-btn" data-act="close-overlay">Back to the climb</button>
    </div></div>`;
  }
  const mode = G.overlay; // 'deck' | 'upgrade' | 'remove'
  const title = mode === 'deck' ? `Your deck (${G.deck.length} cards)`
    : mode === 'upgrade' ? 'Choose a card to upgrade' : 'Choose a card to remove';
  const cards = G.deck.map((card, i) => {
    const usable = mode === 'remove' || (mode === 'upgrade' && !card.up);
    const act = mode === 'upgrade' ? 'upgrade-card' : 'remove-card';
    return cardHtml(card, usable ? `data-act="${act}" data-i="${i}"` : 'disabled',
      usable ? 'choice' : mode === 'deck' ? '' : 'sold');
  }).join('');
  return `<div class="overlay"><div class="overlay-box deck-box">
    <h2>${title}</h2><div class="deck-grid">${cards}</div>
    <button class="big-btn ghost" data-act="close-overlay">Close (Esc)</button>
  </div></div>`;
}

export function renderApp(root) {
  const screens = {
    title: titleHtml, map: mapHtml, combat: combatHtml, reward: rewardHtml,
    shop: shopHtml, rest: restHtml, event: eventHtml, end: endHtml,
  };
  root.innerHTML = hudHtml() + (screens[G.screen] || titleHtml)() + overlayHtml();
}
