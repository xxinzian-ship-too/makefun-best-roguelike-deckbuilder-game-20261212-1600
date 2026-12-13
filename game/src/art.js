// Ember Sigil — all artwork is drawn here as inline SVG: the lantern knight,
// every enemy kind, room sigils and card art. No image files, no network.

// A soft radial glow used behind every combatant.
function glow(hue, r = 46) {
  return `<circle cx="60" cy="62" r="${r}" fill="hsl(${hue} 70% 45% / .22)"/>` +
    `<circle cx="60" cy="62" r="${r * 0.68}" fill="hsl(${hue} 80% 55% / .16)"/>`;
}

function eyes(x1, x2, y, r = 3.4, color = '#ffd76a') {
  return `<circle cx="${x1}" cy="${y}" r="${r}" fill="${color}"/>` +
    `<circle cx="${x2}" cy="${y}" r="${r}" fill="${color}"/>`;
}

// The player: a hooded lantern knight with a sigil shield.
export function heroArt() {
  return `<svg viewBox="0 0 120 120" class="sprite" aria-label="The Lantern Knight">
    ${glow(38, 50)}
    <path d="M60 14 L84 44 L80 102 L40 102 L36 44 Z" fill="#33415e"/>
    <path d="M60 14 L84 44 L60 52 L36 44 Z" fill="#46587c"/>
    <circle cx="60" cy="40" r="13" fill="#e8c39a"/>
    <path d="M46 38 Q60 22 74 38 L74 30 Q60 16 46 30 Z" fill="#5b3a24"/>
    ${eyes(55, 65, 40, 2.2, '#2b1c10')}
    <path d="M40 58 L60 50 L80 58 L76 92 Q60 102 44 92 Z" fill="#7a4a21" stroke="#d99a3d" stroke-width="3"/>
    <path d="M60 60 l7 12 -7 12 -7 -12 Z" fill="#ffb84d"/>
    <circle cx="60" cy="72" r="3.4" fill="#fff2cf"/>
    <path d="M84 52 L104 30" stroke="#cfd8e6" stroke-width="5" stroke-linecap="round"/>
    <path d="M104 30 l6 -8 -2 10 Z" fill="#eef3fb"/>
    <circle cx="30" cy="66" r="9" fill="#ffcf6e" opacity=".9"/>
    <circle cx="30" cy="66" r="4.5" fill="#fff6da"/>
    <path d="M30 52 v5 M22 58 l4 4 M38 58 l-4 4" stroke="#ffcf6e" stroke-width="2.4" stroke-linecap="round"/>
  </svg>`;
}

// One silhouette per enemy kind, tinted by the enemy's hue.
export function enemyArt(kind, hue) {
  const body = `hsl(${hue} 42% 34%)`, dark = `hsl(${hue} 48% 20%)`, lite = `hsl(${hue} 75% 62%)`;
  const shapes = {
    imp: `<path d="M38 34 L26 14 L48 26 M82 34 L94 14 L72 26" fill="${dark}"/>
      <ellipse cx="60" cy="66" rx="30" ry="36" fill="${body}"/>
      <ellipse cx="60" cy="80" rx="17" ry="20" fill="${lite}" opacity=".55"/>
      ${eyes(49, 71, 54, 4.4)}
      <path d="M46 72 Q60 82 74 72 L68 80 L60 74 L52 80 Z" fill="#fff"/>
      <path d="M30 78 Q14 84 18 98 M90 78 Q106 84 102 98" stroke="${dark}" stroke-width="7" fill="none" stroke-linecap="round"/>`,
    bat: `<path d="M52 58 Q18 30 6 52 Q20 56 16 70 Q34 66 50 76 Z" fill="${dark}"/>
      <path d="M68 58 Q102 30 114 52 Q100 56 104 70 Q86 66 70 76 Z" fill="${dark}"/>
      <ellipse cx="60" cy="66" rx="19" ry="25" fill="${body}"/>
      <path d="M48 46 L44 30 L56 40 M72 46 L76 30 L64 40" fill="${dark}"/>
      ${eyes(53, 67, 60, 3.6, '#ff8fa3')}
      <path d="M54 72 l3 7 3 -7 3 7 3 -7" fill="#fff"/>`,
    skeleton: `<circle cx="60" cy="38" r="21" fill="#e6ddc8"/>
      <rect x="48" y="52" width="24" height="12" rx="4" fill="#d8cdb2"/>
      ${eyes(51, 69, 38, 5, '#1c1710')}
      <path d="M54 58 v6 M60 58 v6 M66 58 v6" stroke="#8a7c5c" stroke-width="2.4"/>
      <path d="M40 72 Q60 64 80 72 M42 84 Q60 76 78 84 M46 96 Q60 89 74 96" stroke="#e6ddc8" stroke-width="6" fill="none" stroke-linecap="round"/>
      <path d="M60 66 v38" stroke="#cbbd9c" stroke-width="6"/>
      <path d="M84 66 L104 44" stroke="#b9c4d4" stroke-width="5" stroke-linecap="round"/>`,
    spider: `<path d="M38 62 Q14 50 10 30 M36 76 Q12 76 4 92 M82 62 Q106 50 110 30 M84 76 Q108 76 116 92" stroke="${dark}" stroke-width="6" fill="none" stroke-linecap="round"/>
      <ellipse cx="60" cy="72" rx="27" ry="30" fill="${body}"/>
      <circle cx="60" cy="44" r="15" fill="${dark}"/>
      ${eyes(52, 68, 42, 3.8, '#b6ff7a')}${eyes(46, 74, 50, 2.4, '#b6ff7a')}
      <path d="M50 56 l4 9 4 -8 M70 56 l-4 9 -4 -8" fill="#eaffea"/>
      <path d="M60 62 l8 14 -8 14 -8 -14 Z" fill="${lite}" opacity=".8"/>`,
    acolyte: `<path d="M60 12 L86 52 L80 104 L40 104 L34 52 Z" fill="${dark}"/>
      <path d="M60 12 L86 52 L60 60 L34 52 Z" fill="${body}"/>
      <circle cx="60" cy="42" r="14" fill="#171021"/>
      ${eyes(54, 66, 42, 3, '#ff6ad5')}
      <path d="M60 66 l10 16 -10 16 -10 -16 Z" fill="none" stroke="${lite}" stroke-width="3"/>
      <circle cx="60" cy="82" r="4" fill="${lite}"/>
      <path d="M88 40 v52 M82 52 h12" stroke="#8a6a3a" stroke-width="4" stroke-linecap="round"/>
      <circle cx="88" cy="34" r="7" fill="${lite}"/>`,
    brute: `<ellipse cx="60" cy="70" rx="36" ry="36" fill="${body}"/>
      <circle cx="60" cy="34" r="19" fill="${lite}"/>
      <path d="M42 26 Q60 12 78 26 L74 18 Q60 8 46 18 Z" fill="${dark}"/>
      ${eyes(52, 68, 34, 3.4, '#241a08')}
      <path d="M46 48 Q60 56 74 48 L70 58 L60 52 L50 58 Z" fill="#fff"/>
      <path d="M26 66 Q8 78 16 96 M94 66 Q112 78 104 96" stroke="${body}" stroke-width="13" fill="none" stroke-linecap="round"/>
      <path d="M38 104 h44 l-6 -16 H44 Z" fill="${dark}"/>`,
    golem: `<path d="M34 44 L60 28 L88 44 L94 100 L26 100 Z" fill="${body}"/>
      <path d="M34 44 L60 58 L88 44 L82 100 L38 100 Z" fill="${dark}" opacity=".55"/>
      <rect x="44" y="30" width="32" height="24" rx="6" fill="${dark}"/>
      ${eyes(53, 67, 42, 3.6, '#ffb84d')}
      <path d="M60 64 l9 15 -9 15 -9 -15 Z" fill="#ffb84d"/>
      <path d="M28 56 L10 84 M92 56 L110 84" stroke="${body}" stroke-width="14" stroke-linecap="round"/>
      <path d="M40 70 l12 8 M82 66 l-10 12" stroke="#ffb84d" stroke-width="2.6" opacity=".8"/>`,
    wraith: `<path d="M60 12 Q92 30 88 74 L78 104 L68 88 L58 106 L48 88 L38 104 L32 74 Q28 30 60 12 Z" fill="${body}" opacity=".92"/>
      <circle cx="60" cy="42" r="17" fill="${dark}"/>
      ${eyes(53, 67, 42, 3.8, '#9fe8ff')}
      <ellipse cx="60" cy="56" rx="5" ry="8" fill="#0a1420"/>
      <path d="M34 66 Q16 74 14 90 M86 66 Q104 74 106 90" stroke="${lite}" stroke-width="6" fill="none" stroke-linecap="round" opacity=".8"/>`,
    boss: `<path d="M48 66 Q10 44 8 16 Q38 30 52 48 M72 66 Q110 44 112 16 Q82 30 68 48" fill="${dark}"/>
      <path d="M34 104 Q30 62 60 52 Q92 62 88 104 Q60 92 34 104 Z" fill="${body}"/>
      <path d="M44 56 L38 30 L56 46 M76 56 L82 30 L64 46" fill="#e8dcc0"/>
      <ellipse cx="60" cy="62" rx="24" ry="20" fill="${lite}"/>
      ${eyes(50, 70, 58, 4.2, '#ffe08a')}
      <path d="M42 76 Q60 88 78 76 L72 88 L64 80 L56 88 L48 80 Z" fill="#fff"/>
      <path d="M60 88 q-6 10 0 18 q6 -8 0 -18" fill="#ffb84d"/>
      <path d="M36 96 Q16 100 12 112 M84 96 Q104 100 108 112" stroke="${dark}" stroke-width="8" fill="none" stroke-linecap="round"/>`,
  };
  return `<svg viewBox="0 0 120 120" class="sprite">${glow(hue)}${shapes[kind] || shapes.imp}</svg>`;
}

// Sigils for the room map, one per room kind.
export const ROOM_ICONS = {
  combat: '⚔', elite: '♛', rest: '♨', shop: '◉', event: '?', boss: '☠',
};
export const ROOM_NAMES = {
  combat: 'Combat', elite: 'Elite', rest: 'Rest Site',
  shop: 'Shop', event: 'Shrine', boss: 'THE WYRM',
};

// Card art: a sigil medallion tinted by card type.
export function cardArt(card, def) {
  const hue = { attack: 14, skill: 205, power: 275 }[def.type];
  return `<svg viewBox="0 0 120 74" class="card-art">
    <defs><linearGradient id="g-${card.id}-${card.up ? 'u' : 'b'}" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 65% 30%)"/>
      <stop offset="1" stop-color="hsl(${hue + 40} 70% 16%)"/></linearGradient></defs>
    <rect width="120" height="74" fill="url(#g-${card.id}-${card.up ? 'u' : 'b'})"/>
    <circle cx="60" cy="37" r="25" fill="none" stroke="hsl(${hue} 85% 70% / .65)" stroke-width="2"/>
    <circle cx="60" cy="37" r="19" fill="hsl(${hue} 70% 45% / .35)"/>
    <path d="M60 14 l6 10 M60 60 l-6 -10 M37 37 l10 -6 M83 37 l-10 6" stroke="hsl(${hue} 85% 72% / .7)" stroke-width="2"/>
    <text x="60" y="48" text-anchor="middle" font-size="30" fill="#fff3da">${def.icon}</text>
  </svg>`;
}
