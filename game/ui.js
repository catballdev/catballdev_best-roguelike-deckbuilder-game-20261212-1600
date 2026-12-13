// Ember Archive — Frontend UI Controller (Zero external assets, deterministic seeded state).

import {
  ARCHETYPE_META,
  formatCardText,
  getCardCost,
  getCardDef,
  getCardName,
} from './src/cards-data.js';
import {
  computeEnemyIntent,
} from './src/enemies-data.js';
import {
  getRelicDef,
} from './src/relics.js';
import {
  ROOM_META,
  getAvailableNodeIds,
} from './src/map-gen.js';
import {
  CONSTANTS,
  applyRestHeal,
  applyRestUpgrade,
  buyShopCard,
  buyShopRelic,
  canKindle,
  canPlayCard,
  createRunState,
  endPlayerTurn,
  enterMapNode,
  kindleCard,
  leaveEvent,
  leaveShop,
  leaveTreasure,
  pickRewardCard,
  playCard,
  previewEnemyDamage,
  resolveEventChoice,
  skipRewardCard,
} from './src/combat-engine.js';

const appState = {
  run: null,
  showTitle: true,
  kindleMode: false,
  deckModalOpen: false,
  lastLog: 'Choose a card to play or Kindle 1 card per turn for +1 Energy.',
  seedInput: '2026',
};

const hudEl = document.getElementById('hud');
const stageEl = document.getElementById('stage');
const modalEl = document.getElementById('modal-root');

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function parseSeedValue(raw) {
  const clean = String(raw ?? '2026').trim() || '2026';
  return /^\d+$/.test(clean) ? Number(clean) : clean;
}

function autoFinishCurrentCombat(run) {
  let guard = 0;
  while (run.screen === 'combat' && guard++ < 40) {
    let acted = true;
    while (acted && run.screen === 'combat') {
      acted = false;
      for (let i = 0; i < run.combat.hand.length; i++) {
        if (canPlayCard(run.combat, i)) {
          playCard(run, i, null);
          acted = true;
          break;
        }
      }
    }
    if (run.screen === 'combat') {
      endPlayerTurn(run);
    }
  }
}

function resolveNonMapScreenForWalk(run) {
  if (run.screen === 'combat') autoFinishCurrentCombat(run);
  if (run.screen === 'reward') pickRewardCard(run, 0);
  else if (run.screen === 'rest') applyRestHeal(run);
  else if (run.screen === 'treasure') leaveTreasure(run);
  else if (run.screen === 'event') {
    resolveEventChoice(run, 1);
    leaveEvent(run);
  } else if (run.screen === 'shop') {
    leaveShop(run);
  }
}

function prepareShotRun(shot, seedVal) {
  const run = createRunState(seedVal);
  if (shot === 'battle') {
    const avail = getAvailableNodeIds(run.map, run.currentNodeId);
    const battleId = avail.find((id) => run.map.byId.get(id)?.type === 'battle') ?? avail[0];
    if (battleId) enterMapNode(run, battleId);
    appState.lastLog = 'Select a target enemy and play cards, or Kindle 1 card for +1 Energy.';
    return run;
  }

  if (shot === 'reward') {
    const avail = getAvailableNodeIds(run.map, run.currentNodeId);
    const battleId = avail.find((id) => run.map.byId.get(id)?.type === 'battle') ?? avail[0];
    if (battleId) {
      enterMapNode(run, battleId);
      autoFinishCurrentCombat(run);
    }
    return run;
  }

  if (shot === 'map') {
    const avail = getAvailableNodeIds(run.map, run.currentNodeId);
    if (avail.length > 0) {
      enterMapNode(run, avail[0]);
      resolveNonMapScreenForWalk(run);
    }
    return run;
  }

  if (shot === 'shop') {
    // Advance deterministically along reachable nodes until reaching the first shop node.
    for (let step = 0; step < 8; step++) {
      const avail = getAvailableNodeIds(run.map, run.currentNodeId);
      if (!avail.length) break;
      const directShop = avail.find((id) => run.map.byId.get(id)?.type === 'shop');
      if (directShop) {
        enterMapNode(run, directShop);
        return run;
      }
      // Prefer a node whose next links include a shop node.
      const leadToShop = avail.find((id) => {
        const node = run.map.byId.get(id);
        return node?.next.some((nid) => run.map.byId.get(nid)?.type === 'shop');
      });
      const chosenId = leadToShop ?? avail[0];
      enterMapNode(run, chosenId);
      resolveNonMapScreenForWalk(run);
      if (run.screen === 'victory' || run.screen === 'defeat') break;
    }
    return run;
  }

  return run;
}

// ---- PROCEDURAL SVG ARTWORK ----

function renderEmblemSvg(size = 44) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true">
    <defs>
      <radialGradient id="flameG" cx="50%" cy="45%" r="50%">
        <stop offset="0%" stop-color="#ffe799"/>
        <stop offset="55%" stop-color="#ee6d25"/>
        <stop offset="100%" stop-color="#8c230e"/>
      </radialGradient>
    </defs>
    <path d="M12 18 L32 10 L52 18 L52 48 L32 54 L12 48 Z" fill="#1b2238" stroke="#e4b551" stroke-width="2.5"/>
    <line x1="32" y1="10" x2="32" y2="54" stroke="#e4b551" stroke-width="1.5" opacity="0.65"/>
    <path d="M32 16 C39 26 42 33 38 41 C35 45 29 45 26 41 C22 34 26 26 32 16 Z" fill="url(#flameG)"/>
    <circle cx="32" cy="35" r="3.5" fill="#fff4d1"/>
  </svg>`;
}

function renderArchivistSvg() {
  return `<svg width="96" height="86" viewBox="0 0 96 86" aria-hidden="true">
    <ellipse cx="48" cy="78" rx="30" ry="5" fill="rgba(0,0,0,0.45)"/>
    <path d="M28 74 L34 38 L48 32 L62 38 L68 74 Z" fill="#273659" stroke="#e4b551" stroke-width="2"/>
    <path d="M36 42 L48 54 L60 42" fill="none" stroke="#f0c76e" stroke-width="2"/>
    <circle cx="48" cy="24" r="11" fill="#efe2c8" stroke="#b89862" stroke-width="2"/>
    <path d="M35 20 L48 9 L61 20 Z" fill="#1b2238" stroke="#e4b551" stroke-width="2"/>
    <circle cx="72" cy="40" r="8" fill="rgba(232,90,36,0.28)"/>
    <path d="M72 30 C76 35 77 40 74 44 C71 46 69 44 68 41 C68 36 70 33 72 30 Z" fill="#ff9447" stroke="#ffe49e" stroke-width="1.2"/>
    <rect x="20" y="42" width="12" height="16" rx="2" fill="#efe2c8" stroke="#b89862" stroke-width="1.5"/>
    <line x1="23" y1="47" x2="29" y2="47" stroke="#7d6348" stroke-width="1.5"/>
    <line x1="23" y1="51" x2="29" y2="51" stroke="#7d6348" stroke-width="1.5"/>
  </svg>`;
}

function renderEnemySvg(enemy) {
  const [c0, c1, c2] = enemy.palette || ['#efe1c6', '#c89b3c', '#573c17'];
  const s = enemy.shape;
  let body = '';

  if (s === 'crane') {
    body = `
      <polygon points="48,14 20,42 48,54" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <polygon points="48,14 78,42 48,54" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <polygon points="48,54 34,74 48,66 62,74" fill="${c0}" stroke="${c2}" stroke-width="1.8"/>
      <polygon points="48,14 58,8 66,18 48,24" fill="${c2}"/>
      <circle cx="55" cy="14" r="1.8" fill="#ffe799"/>`;
  } else if (s === 'moth') {
    body = `
      <polygon points="48,38 14,18 22,48 48,46" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <polygon points="48,38 82,18 74,48 48,46" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <polygon points="48,46 24,52 34,70 48,58" fill="${c0}" stroke="${c2}" stroke-width="1.8"/>
      <polygon points="48,46 72,52 62,70 48,58" fill="${c0}" stroke="${c2}" stroke-width="1.8"/>
      <rect x="44" y="24" width="8" height="36" rx="4" fill="${c2}"/>
      <circle cx="30" cy="34" r="4" fill="${c0}" stroke="${c2}" stroke-width="1.5"/>
      <circle cx="66" cy="34" r="4" fill="${c0}" stroke="${c2}" stroke-width="1.5"/>`;
  } else if (s === 'wisp') {
    body = `
      <path d="M48 10 C64 24 72 40 62 60 C55 72 41 72 34 60 C24 40 32 24 48 10 Z" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <path d="M48 22 C58 32 60 44 54 56 C49 62 47 62 42 56 C36 44 38 32 48 22 Z" fill="${c0}"/>
      <circle cx="43" cy="43" r="3" fill="${c2}"/>
      <circle cx="53" cy="43" r="3" fill="${c2}"/>`;
  } else if (s === 'squid') {
    body = `
      <polygon points="48,10 68,36 58,50 38,50 28,36" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <polygon points="48,10 68,36 48,42" fill="${c1}" opacity="0.65"/>
      <path d="M36 50 L28 74 M44 50 L41 76 M52 50 L55 76 M60 50 L68 74" stroke="${c1}" stroke-width="4" stroke-linecap="round"/>
      <circle cx="41" cy="34" r="3.2" fill="${c2}"/>
      <circle cx="55" cy="34" r="3.2" fill="${c2}"/>`;
  } else if (s === 'hound') {
    body = `
      <polygon points="24,38 56,34 72,50 64,72 52,54 36,54 28,72 18,52" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <polygon points="56,34 74,20 82,32 68,42" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <polygon points="56,28 58,14 66,26" fill="${c2}"/>
      <circle cx="70" cy="29" r="2.2" fill="#ffcf70"/>`;
  } else if (s === 'beetle') {
    body = `
      <ellipse cx="48" cy="46" rx="22" ry="26" fill="${c1}" stroke="${c2}" stroke-width="2.2"/>
      <line x1="48" y1="24" x2="48" y2="72" stroke="${c0}" stroke-width="2"/>
      <polygon points="38,22 48,10 58,22" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <path d="M26 36 L14 30 M26 48 L12 48 M28 60 L16 68 M70 36 L82 30 M70 48 L84 48 M68 60 L80 68" stroke="${c0}" stroke-width="2.5" stroke-linecap="round"/>`;
  } else if (s === 'serpent') {
    body = `
      <path d="M24 68 C18 52 38 48 56 44 C72 40 70 22 48 20 C34 19 28 28 34 34" fill="none" stroke="${c1}" stroke-width="11" stroke-linecap="round"/>
      <path d="M24 68 C18 52 38 48 56 44 C72 40 70 22 48 20" fill="none" stroke="${c0}" stroke-width="3" stroke-dasharray="6 5"/>
      <polygon points="28,22 42,14 42,30" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <circle cx="34" cy="21" r="2" fill="${c2}"/>`;
  } else if (s === 'porcupine') {
    body = `
      <polygon points="48,14 58,28 74,22 68,38 82,48 68,58 70,72 26,72 28,58 14,48 28,38 22,22 38,28" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <ellipse cx="48" cy="52" rx="18" ry="15" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <circle cx="42" cy="49" r="2.5" fill="${c2}"/>
      <circle cx="54" cy="49" r="2.5" fill="${c2}"/>`;
  } else if (s === 'drake') {
    body = `
      <polygon points="48,38 12,16 18,48 48,50" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <polygon points="48,38 84,16 78,48 48,50" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <polygon points="36,34 48,14 60,34 56,70 40,70" fill="${c0}" stroke="${c2}" stroke-width="2.2"/>
      <circle cx="43" cy="28" r="2.4" fill="${c2}"/>
      <circle cx="53" cy="28" r="2.4" fill="${c2}"/>`;
  } else if (s === 'golem') {
    body = `
      <rect x="24" y="24" width="48" height="46" rx="5" fill="${c1}" stroke="${c2}" stroke-width="2.5"/>
      <rect x="31" y="12" width="34" height="20" rx="4" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <line x1="48" y1="24" x2="48" y2="70" stroke="${c2}" stroke-width="2"/>
      <rect x="14" y="32" width="10" height="28" rx="3" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <rect x="72" y="32" width="10" height="28" rx="3" fill="${c0}" stroke="${c2}" stroke-width="2"/>
      <circle cx="41" cy="22" r="2.5" fill="#d9451c"/>
      <circle cx="55" cy="22" r="2.5" fill="#d9451c"/>`;
  } else {
    // Boss: Codex Wyrm
    body = `
      <polygon points="48,12 10,24 22,52 48,44" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <polygon points="48,12 86,24 74,52 48,44" fill="${c1}" stroke="${c2}" stroke-width="2"/>
      <path d="M30 72 L36 30 L48 16 L60 30 L66 72 Z" fill="${c0}" stroke="${c2}" stroke-width="2.4"/>
      <polygon points="36,16 48,6 60,16 48,22" fill="#fbd97b" stroke="${c2}" stroke-width="1.5"/>
      <circle cx="42" cy="30" r="2.8" fill="${c1}"/>
      <circle cx="54" cy="30" r="2.8" fill="${c1}"/>
      <path d="M40 48 L48 56 L56 48" fill="none" stroke="${c1}" stroke-width="2.5"/>`;
  }

  return `<svg width="96" height="82" viewBox="0 0 96 86" aria-hidden="true">
    <ellipse cx="48" cy="78" rx="30" ry="5" fill="rgba(0,0,0,0.45)"/>
    ${body}
  </svg>`;
}

function renderCardArtSvg(card, def) {
  const meta = ARCHETYPE_META[def.archetype] || ARCHETYPE_META.starter;
  const accent = meta.light;
  const primary = meta.color;
  const art = def.art || def.type;
  let glyph = '';

  if (art === 'dart' || art === 'swift' || art === 'flurry') {
    glyph = `
      <polygon points="36,29 94,16 82,29 94,42" fill="${primary}" opacity="0.5" stroke="${accent}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="28" y1="29" x2="98" y2="29" stroke="#ffe799" stroke-width="1.8" stroke-dasharray="5 3"/>`;
  } else if (art === 'flame_nib' || art === 'spark' || art === 'embers' || art === 'pyre' || art === 'phoenix') {
    glyph = `
      <path d="M68 8 C80 20 84 32 76 44 C72 50 64 50 60 44 C52 32 56 20 68 8 Z" fill="${primary}" stroke="#ffd580" stroke-width="2"/>
      <path d="M68 20 C74 28 75 35 71 41 C68 44 65 44 63 41 C60 35 62 27 68 20 Z" fill="#ffe799"/>`;
  } else if (art === 'slam' || art === 'parry' || art === 'rebuttal') {
    glyph = `
      <rect x="46" y="13" width="24" height="32" rx="3" fill="${primary}" opacity="0.55" stroke="${accent}" stroke-width="2"/>
      <path d="M74 44 L98 14 M90 14 L98 14 L98 22" stroke="#ffe799" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" fill="none"/>`;
  } else if (art === 'errata' || art === 'flick' || art === 'haste' || art === 'draft' || art === 'surge') {
    glyph = `
      <path d="M44 14 L68 18 L92 14 L92 44 L68 48 L44 44 Z" fill="${primary}" opacity="0.45" stroke="${accent}" stroke-width="2" stroke-linejoin="round"/>
      <line x1="68" y1="18" x2="68" y2="48" stroke="${accent}" stroke-width="1.6"/>
      <line x1="50" y1="26" x2="62" y2="27" stroke="#ffe799" stroke-width="2" stroke-linecap="round"/>
      <line x1="50" y1="33" x2="62" y2="34" stroke="#ffe799" stroke-width="2" stroke-linecap="round"/>
      <line x1="74" y1="27" x2="86" y2="26" stroke="#ffe799" stroke-width="2" stroke-linecap="round"/>`;
  } else if (def.type === 'attack') {
    glyph = `
      <polygon points="68,10 74,28 96,28 78,40 84,54 68,45 52,54 58,40 40,28 62,28" fill="${primary}" opacity="0.35"/>
      <path d="M42 48 L94 12 M86 12 L94 12 L94 20" stroke="${accent}" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
      <circle cx="68" cy="30" r="14" fill="none" stroke="${accent}" stroke-width="1.5" stroke-dasharray="4 3"/>`;
  } else if (def.type === 'skill') {
    glyph = `
      <path d="M68 10 L88 18 L84 39 C81 46 68 52 68 52 C68 52 55 46 52 39 L48 18 Z" fill="${primary}" opacity="0.45" stroke="${accent}" stroke-width="2"/>
      <circle cx="68" cy="31" r="7" fill="${accent}" opacity="0.85"/>`;
  } else {
    glyph = `
      <polygon points="68,8 88,30 68,52 48,30" fill="${primary}" opacity="0.45" stroke="${accent}" stroke-width="2"/>
      <circle cx="68" cy="30" r="10" fill="none" stroke="#fbd97b" stroke-width="2"/>
      <circle cx="68" cy="30" r="4" fill="#fbd97b"/>`;
  }

  return `<svg width="136" height="58" viewBox="0 0 136 58" aria-hidden="true">
    <line x1="12" y1="29" x2="124" y2="29" stroke="${accent}" stroke-width="1" opacity="0.22"/>
    <circle cx="68" cy="29" r="24" fill="${primary}" opacity="0.18"/>
    ${glyph}
  </svg>`;
}

// ---- SHARED CARD COMPONENT ----

function renderCardMarkup(card, options = {}) {
  const def = getCardDef(card.id);
  const meta = ARCHETYPE_META[def.archetype] || ARCHETYPE_META.starter;
  const cost = getCardCost(card);
  const name = getCardName(card);
  const text = formatCardText(card);
  const extraClass = options.extraClass || '';
  const dataAttr = options.dataAttr || '';
  const showKindleBtn = Boolean(options.showKindleBtn);
  const kindleAllowed = Boolean(options.kindleAllowed);
  const playable = options.playable !== false;

  const shellClasses = [
    'card-shell',
    extraClass,
    playable ? '' : 'unplayable',
    options.kindleHighlight ? 'kindle-ready' : '',
  ].filter(Boolean).join(' ');

  const defaultFooterRight = options.footerRightLabel
    ?? (def.exhaust ? 'burn' : def.target === 'all' ? 'all foes' : def.target);
  const footerRight = showKindleBtn
    ? `<button type="button" class="card-kindle-btn" data-kindle-idx="${options.handIndex}" ${kindleAllowed ? '' : 'disabled'} title="Burn this card once per turn for +1 Energy">🔥 +1</button>`
    : `<span class="card-type-pill">${esc(defaultFooterRight)}</span>`;

  return `
    <div class="${shellClasses}" ${dataAttr} role="button" tabindex="0">
      <div class="card-header">
        <span class="card-cost">${cost}</span>
        <span class="card-arch-badge" style="background:${meta.color}">${esc(meta.badge)}</span>
      </div>
      <div class="card-title ${card.upgraded ? 'upgraded' : ''}">${esc(name)}</div>
      <div class="card-art">${renderCardArtSvg(card, def)}</div>
      <div class="card-desc">${esc(text)}</div>
      <div class="card-footer">
        <span class="card-type-pill">${esc(def.type)}</span>
        ${footerRight}
      </div>
    </div>
  `;
}

// ---- INTENT FORMATTER ----

function formatEnemyIntentBadge(combat, enemy) {
  if (enemy.hp <= 0) {
    return '<span class="intent-badge defend">Defeated</span>';
  }
  const intent = computeEnemyIntent(enemy);
  const parts = [];
  let cls = 'intent-badge';

  if (intent.damage) {
    const dmg = previewEnemyDamage(combat, enemy, intent.damage);
    const hits = intent.hits && intent.hits > 1 ? `×${intent.hits}` : '';
    parts.push(`⚔ ${dmg}${hits}`);
  }
  if (intent.block) {
    parts.push(`🛡 ${intent.block}`);
    if (!intent.damage && !intent.burn) cls = 'intent-badge defend';
  }
  if (intent.burn) {
    parts.push(`🔥 ${intent.burn}`);
    if (!intent.damage) cls = 'intent-badge burn';
  }
  if (intent.strength) {
    parts.push(`⬆ +${intent.strength} Str`);
  }
  if (intent.weak) {
    parts.push(`Weak ${intent.weak}`);
  }
  if (intent.vuln) {
    parts.push(`Vuln ${intent.vuln}`);
  }

  return `<span class="${cls}" title="Enemy Intent">${esc(parts.join(' · '))}</span>`;
}

// ---- HUD RENDER ----

function renderHud(run) {
  if (!run || appState.showTitle) {
    hudEl.innerHTML = `
      <div class="hud-group">
        <span class="brand-pill">🔥 EMBER ARCHIVE</span>
        <span class="hud-stat floor">Archive Edition</span>
      </div>
      <div class="hud-group">
        <span class="hud-stat">Seed: ${esc(appState.seedInput)}</span>
      </div>
    `;
    return;
  }

  const relicHtml = run.relics.map((id) => {
    const rel = getRelicDef(id);
    if (!rel) return '';
    return `<span class="relic-chip" style="border-color:${rel.color}" data-tip="${esc(rel.name + ': ' + rel.desc)}">${esc(rel.glyph)}</span>`;
  }).join('');

  hudEl.innerHTML = `
    <div class="hud-group">
      <span class="brand-pill">🔥 EMBER ARCHIVE</span>
      <span class="hud-stat floor">Floor ${run.floor} / 8</span>
      <span class="hud-stat hp">♥ ${run.hp} / ${run.maxHp}</span>
      <span class="hud-stat gold">🪙 ${run.gold}</span>
      <button type="button" class="btn btn-ghost btn-sm" data-action="toggle-deck">📚 Deck (${run.deck.length})</button>
    </div>
    <div class="hud-group">
      <div class="hud-relics">${relicHtml}</div>
      <button type="button" class="btn btn-ghost btn-sm" data-action="restart-title">New Run</button>
    </div>
  `;
}

// ---- SCREEN RENDERERS ----

function renderTitleScreen() {
  stageEl.innerHTML = `
    <section class="center-panel">
      <div class="title-emblem">${renderEmblemSvg(48)}</div>
      <h1 class="title-heading">EMBER ARCHIVE</h1>
      <p class="title-sub">Ascend an 8-floor burning library of living paper beasts. Spend Energy wisely, Kindle one spare card each turn for +1 Energy, and vanquish The Codex Wyrm.</p>
      <div class="feature-grid">
        <div class="feature-box">
          <strong>36 Archive Cards</strong>
          <span>Cinder Burn, Vellum Block, and Folio Draw synergies</span>
        </div>
        <div class="feature-box">
          <strong>Kindle Once / Turn</strong>
          <span>Exhaust 1 hand card for +1 Energy to fuel combos</span>
        </div>
        <div class="feature-box">
          <strong>Deterministic Seed</strong>
          <span>Identical seeds generate identical maps &amp; encounters</span>
        </div>
      </div>
      <div class="seed-row">
        <label for="seed-field" style="font-size:13px;color:var(--text-muted);font-weight:700;">Expedition Seed</label>
        <input id="seed-field" class="seed-input" type="text" value="${esc(appState.seedInput)}" />
        <button type="button" class="btn btn-primary" data-action="begin-run">Begin Expedition</button>
      </div>
    </section>
  `;
}

function renderBattleScreen(run) {
  const combat = run.combat;
  const hpPct = Math.max(0, Math.min(100, (run.hp / run.maxHp) * 100));

  const playerStatuses = [
    combat.block > 0 ? `<span class="status-pill block">🛡 ${combat.block}</span>` : '',
    combat.burn > 0 ? `<span class="status-pill burn">🔥 ${combat.burn}</span>` : '',
    combat.weak > 0 ? `<span class="status-pill weak">Weak ${combat.weak}</span>` : '',
    combat.vuln > 0 ? `<span class="status-pill vuln">Vuln ${combat.vuln}</span>` : '',
    combat.powers.furnaceDmg > 0 ? `<span class="status-pill str">Furnace +${combat.powers.furnaceDmg}</span>` : '',
    combat.powers.endTurnBlock > 0 ? `<span class="status-pill block">Bind +${combat.powers.endTurnBlock}</span>` : '',
  ].filter(Boolean).join('');

  const enemiesHtml = combat.enemies.map((enemy, idx) => {
    const alive = enemy.hp > 0;
    const isSel = alive && combat.selectedTarget === idx;
    const ePct = Math.max(0, Math.min(100, (enemy.hp / enemy.maxHp) * 100));
    const phaseTag = enemy.id === 'codex_wyrm' ? `<span class="badge" style="background:rgba(232,90,36,0.28);color:#ffbe99;">Ph ${enemy.phase}</span>` : '';
    const statuses = [
      enemy.block > 0 ? `<span class="status-pill block">🛡 ${enemy.block}</span>` : '',
      enemy.burn > 0 ? `<span class="status-pill burn">🔥 ${enemy.burn}</span>` : '',
      enemy.strength > 0 ? `<span class="status-pill str">Str +${enemy.strength}</span>` : '',
      enemy.weak > 0 ? `<span class="status-pill weak">Weak ${enemy.weak}</span>` : '',
      enemy.vuln > 0 ? `<span class="status-pill vuln">Vuln ${enemy.vuln}</span>` : '',
    ].filter(Boolean).join('');

    return `
      <div class="enemy-card ${isSel ? 'selected' : ''} ${alive ? '' : 'dead'}" data-enemy-idx="${idx}">
        ${isSel ? '<span class="target-tag">TARGET</span>' : ''}
        ${formatEnemyIntentBadge(combat, enemy)}
        <div class="sprite-box">${renderEnemySvg(enemy)}</div>
        <div class="combatant-name">${esc(enemy.name)} ${phaseTag}</div>
        <div class="hp-bar-wrap">
          <div class="hp-bar-fill" style="width:${ePct}%"></div>
          <span class="hp-bar-text">${enemy.hp} / ${enemy.maxHp}</span>
        </div>
        <div class="status-row">${statuses}</div>
      </div>
    `;
  }).join('');

  const handHtml = combat.hand.map((card, idx) => {
    const playable = canPlayCard(combat, idx);
    const kindleOk = canKindle(combat, idx);
    const extraCls = combat.hand.length >= 7 ? 'compact-hand-card' : '';
    return renderCardMarkup(card, {
      extraClass: extraCls,
      dataAttr: `data-hand-idx="${idx}"`,
      playable: appState.kindleMode ? kindleOk : playable,
      kindleHighlight: appState.kindleMode && kindleOk,
      showKindleBtn: true,
      kindleAllowed: kindleOk,
      handIndex: idx,
    });
  }).join('');

  const anyKindleReady = !combat.kindledThisTurn && combat.hand.length > 0;
  const handStyle = combat.hand.length >= 7 ? 'style="gap:6px;"' : '';

  stageEl.innerHTML = `
    <div class="battle-layout">
      <section class="battle-arena" aria-label="Combat Stage">
        <div class="combatant-col">
          <div class="player-card">
            <span class="badge" style="background:rgba(46,149,173,0.22);border:1px solid rgba(70,168,196,0.5);color:#b8ecff;">Turn ${combat.turn}</span>
            <div class="sprite-box">${renderArchivistSvg()}</div>
            <div class="combatant-name">Archivist</div>
            <div class="hp-bar-wrap">
              <div class="hp-bar-fill player-hp" style="width:${hpPct}%"></div>
              <span class="hp-bar-text">${run.hp} / ${run.maxHp}</span>
            </div>
            <div class="status-row">${playerStatuses}</div>
          </div>
        </div>
        <div class="enemies-row">${enemiesHtml}</div>
      </section>

      <section class="battle-bar" aria-label="Turn Controls">
        <div class="energy-wrap">
          <div class="energy-orb" title="Energy">${combat.energy}/${combat.maxEnergy}</div>
          <span class="energy-label">Energy</span>
          <div class="pile-badges">
            <span class="pile-badge">Draw: ${combat.drawPile.length}</span>
            <span class="pile-badge">Discard: ${combat.discardPile.length}</span>
            <span class="pile-badge">Burned: ${combat.exhaustPile.length}</span>
          </div>
        </div>
        <div class="battle-log-pill">${esc(appState.lastLog)}</div>
        <div class="hud-group">
          <button type="button" class="kindle-toggle ${appState.kindleMode ? 'active' : ''}" data-action="toggle-kindle" ${anyKindleReady ? '' : 'disabled'}>
            🔥 ${combat.kindledThisTurn ? 'Kindled' : (appState.kindleMode ? 'Kindle Mode: ON' : 'Kindle (+1 ⚡)')}
          </button>
          <button type="button" class="btn btn-primary" data-action="end-turn">End Turn</button>
        </div>
      </section>

      <section class="hand-zone" ${handStyle} aria-label="Hand Cards">
        ${handHtml}
      </section>
    </div>
  `;
}

function renderMapScreen(run) {
  const availIds = getAvailableNodeIds(run.map, run.currentNodeId);
  const availSet = new Set(availIds);
  const posX = (n) => n.x * 100;
  const posY = (n) => 7 + n.y * 86;

  const linesSvg = [];
  for (const row of run.map.rows) {
    for (const node of row) {
      for (const nextId of node.next) {
        const target = run.map.byId.get(nextId);
        if (!target) continue;
        const isAvailEdge = (run.currentNodeId === node.id && availSet.has(nextId))
          || (!run.currentNodeId && false);
        const isVisitedEdge = node.visited && target.visited;
        const stroke = isAvailEdge
          ? '#fbd97b'
          : isVisitedEdge
            ? '#6ec796'
            : 'rgba(155, 170, 210, 0.28)';
        const width = isAvailEdge ? '3.5' : isVisitedEdge ? '3' : '2';
        const dash = isAvailEdge ? 'stroke-dasharray="8 5"' : '';
        linesSvg.push(
          `<line x1="${(posX(node) * 10).toFixed(1)}" y1="${(posY(node) * 10).toFixed(1)}" x2="${(posX(target) * 10).toFixed(1)}" y2="${(posY(target) * 10).toFixed(1)}" stroke="${stroke}" stroke-width="${width}" ${dash} stroke-linecap="round"/>`,
        );
      }
    }
  }

  const floorLabelsHtml = run.map.rows.map((row, r) => {
    const avgY = row.reduce((acc, n) => acc + posY(n), 0) / row.length;
    return `<span class="floor-label" style="top:${avgY.toFixed(2)}%;">F${r + 1}</span>`;
  }).join('');

  const nodesHtml = run.map.rows.flat().map((node) => {
    const meta = ROOM_META[node.type];
    const isAvail = availSet.has(node.id);
    const isCurrent = run.currentNodeId === node.id;
    const isVisited = node.visited;
    const cls = [
      'map-node',
      isAvail ? 'available' : '',
      isCurrent ? 'current' : '',
      isVisited ? 'visited' : '',
      !isAvail && !isCurrent && !isVisited ? 'locked' : '',
    ].filter(Boolean).join(' ');

    return `
      <button type="button"
        class="${cls}"
        style="left:${posX(node).toFixed(2)}%;top:${posY(node).toFixed(2)}%;background:${meta.bg};color:${meta.color};"
        data-node-id="${esc(node.id)}"
        ${isAvail ? '' : 'disabled'}
        title="${esc(meta.label)} (Floor ${node.row + 1})">
        ${isCurrent ? '<span class="node-here-tag">HERE</span>' : ''}
        <span class="node-icon">${esc(meta.icon)}</span>
        <span class="node-lbl">${esc(meta.label)}</span>
      </button>
    `;
  }).join('');

  const legendHtml = Object.entries(ROOM_META).map(([, meta]) => `
    <div class="legend-item">
      <span class="legend-icon" style="background:${meta.bg};border:1px solid ${meta.color};">${esc(meta.icon)}</span>
      <div class="legend-text">
        <strong>${esc(meta.label)}</strong>
        <span>${meta.label === 'Boss' ? 'Floor 8 Codex Wyrm' : 'Archive Chamber'}</span>
      </div>
    </div>
  `).join('');

  stageEl.innerHTML = `
    <div class="map-layout">
      <section class="map-canvas-panel">
        <div class="map-header-strip">
          <h2 class="panel-title">The Ember Archive — Act Map</h2>
          <span class="badge" style="background:rgba(228,181,81,0.18);border:1px solid var(--border-gold);color:var(--gold-bright);">
            Select a glowing node (${availIds.length} available)
          </span>
        </div>
        <div class="map-board">
          <svg class="map-svg" viewBox="0 0 1000 1000" preserveAspectRatio="none">${linesSvg.join('')}</svg>
          ${floorLabelsHtml}
          ${nodesHtml}
        </div>
      </section>
      <aside class="map-sidebar">
        <div>
          <h3 class="panel-title" style="margin-bottom:10px;">Chamber Legend</h3>
          <div class="legend-list">${legendHtml}</div>
        </div>
        <div class="feature-box" style="width:100%;">
          <strong>Expedition Status</strong>
          <span>Deck: ${run.deck.length} cards · Combats Won: ${run.stats.combatsWon}</span>
        </div>
      </aside>
    </div>
  `;
}

function renderRewardScreen(run) {
  const rew = run.reward;
  const relicDef = rew.relicId ? getRelicDef(rew.relicId) : null;
  const cardsHtml = rew.cards.map((card, idx) => {
    const def = getCardDef(card.id);
    const rarityClass = `rarity-${def.rarity}`;
    return `
      <div class="card-col">
        ${renderCardMarkup(card, {
          extraClass: 'reward-card',
          dataAttr: `data-reward-idx="${idx}"`,
          playable: true,
        })}
        <span class="rarity-tag ${rarityClass}">${esc(def.rarity)}</span>
      </div>
    `;
  }).join('');

  stageEl.innerHTML = `
    <section class="reward-panel">
      <h2 class="title-heading" style="font-size:26px;">Spoils of the Archive</h2>
      <div class="reward-loot-row">
        <span class="loot-pill">🪙 +${rew.gold} Gold Claimed</span>
        ${relicDef ? `<span class="loot-pill">${esc(relicDef.glyph)} Relic Found: ${esc(relicDef.name)}</span>` : ''}
      </div>
      <p style="font-size:13px;color:var(--text-muted);">Choose 1 card to add to your deck, or skip to keep your bundle lean.</p>
      <div class="reward-cards-row">${cardsHtml}</div>
      <button type="button" class="btn btn-ghost" data-action="skip-reward">Skip Card Reward</button>
    </section>
  `;
}

function renderShopScreen(run) {
  const shop = run.shop;
  const cardsHtml = shop.cards.map((item, idx) => {
    const canBuy = !item.sold && run.gold >= item.price;
    const def = getCardDef(item.card.id);
    return `
      <div class="shop-item ${item.sold ? 'sold' : ''}">
        ${renderCardMarkup(item.card, {
          extraClass: 'shop-card',
          dataAttr: `data-shop-card="${idx}"`,
          playable: canBuy,
          footerRightLabel: def.rarity,
        })}
        <button type="button" class="btn btn-gold btn-sm" data-buy-card="${idx}" ${canBuy ? '' : 'disabled'}>
          ${item.sold ? 'Sold' : `🪙 ${item.price}`}
        </button>
      </div>
    `;
  }).join('');

  const relicsHtml = shop.relics.map((item, idx) => {
    const def = getRelicDef(item.relicId);
    const canBuy = !item.sold && run.gold >= item.price;
    return `
      <div class="shop-relic-card ${item.sold ? 'sold' : ''}">
        <div class="shop-relic-info">
          <span class="shop-relic-glyph">${esc(def?.glyph || '✦')}</span>
          <div class="shop-relic-meta">
            <strong>${esc(def?.name || item.relicId)}</strong>
            <span>${esc(def?.desc || '')}</span>
          </div>
        </div>
        <button type="button" class="btn btn-gold btn-sm" data-buy-relic="${idx}" ${canBuy ? '' : 'disabled'}>
          ${item.sold ? 'Sold' : `🪙 ${item.price}`}
        </button>
      </div>
    `;
  }).join('');

  stageEl.innerHTML = `
    <section class="shop-panel">
      <div class="shop-header">
        <h2 class="title-heading" style="font-size:24px;">The Bindery — Curio Shop</h2>
        <span class="loot-pill">🪙 Purse: ${run.gold} Gold</span>
      </div>
      <div class="shop-cards-grid">${cardsHtml}</div>
      <div class="shop-bottom">
        <div class="shop-relics-row">${relicsHtml}</div>
        <button type="button" class="btn btn-primary" data-action="leave-shop">Leave Bindery</button>
      </div>
    </section>
  `;
}

function renderRestScreen(run) {
  const healAmt = Math.round(run.maxHp * CONSTANTS.REST_HEAL_RATIO);
  const upgradable = run.deck.filter((c) => !c.upgraded);
  const upBtns = upgradable.map((c) => `
    <button type="button" class="btn btn-ghost btn-sm" data-upgrade-uid="${c.uid}">${esc(getCardName(c))} → +</button>
  `).join('');

  stageEl.innerHTML = `
    <section class="encounter-panel">
      <span class="badge" style="background:rgba(230,140,46,0.22);border:1px solid #e68c2e;color:#ffd099;">🔥 Hearth Chamber</span>
      <h2 class="title-heading" style="font-size:26px;">Warmth of the Hearth</h2>
      <p class="encounter-body">Rest beside the smoldering brazier to mend ${healAmt} HP (${run.hp}/${run.maxHp}), or temper one unupgraded card in your bundle.</p>
      <button type="button" class="btn btn-primary" data-action="rest-heal">Rest &amp; Heal +${healAmt} HP</button>
      ${upgradable.length > 0 ? `<div style="font-size:12px;color:var(--text-muted);font-weight:700;">Or Forge 1 Card:</div><div class="upgrade-grid">${upBtns}</div>` : ''}
    </section>
  `;
}

function renderTreasureScreen(run) {
  const t = run.treasure;
  const relic = t.relicId ? getRelicDef(t.relicId) : null;
  stageEl.innerHTML = `
    <section class="encounter-panel">
      <span class="badge" style="background:rgba(224,169,56,0.22);border:1px solid #e0a938;color:#ffe299;">🎁 Reliquary</span>
      <h2 class="title-heading" style="font-size:26px;">Reliquary Opened</h2>
      <p class="encounter-body">Beneath a velvet binding you uncover ancient gold and an archive heirloom.</p>
      <div class="reward-loot-row">
        <span class="loot-pill">🪙 +${t.gold} Gold</span>
        ${relic ? `<span class="loot-pill">${esc(relic.glyph)} ${esc(relic.name)}</span>` : ''}
      </div>
      ${relic ? `<p style="font-size:13px;color:var(--text-muted);">${esc(relic.desc)}</p>` : ''}
      <button type="button" class="btn btn-gold" data-action="leave-treasure">Collect &amp; Continue</button>
    </section>
  `;
}

function renderEventScreen(run) {
  const ev = run.event;
  if (!ev.resolved) {
    const choicesHtml = ev.def.choices.map((ch, idx) => {
      const blocked = Boolean(ch.minGold && run.gold < ch.minGold);
      return `
        <button type="button" class="choice-btn" data-event-choice="${idx}" ${blocked ? 'disabled' : ''}>
          <strong style="color:var(--gold-bright);font-size:14px;">${esc(ch.label)}</strong>
          <span style="color:var(--text-muted);font-size:12.5px;">${esc(ch.detail)}${blocked ? ' (Need Gold)' : ''}</span>
        </button>
      `;
    }).join('');
    stageEl.innerHTML = `
      <section class="encounter-panel">
        <span class="badge" style="background:rgba(149,104,212,0.24);border:1px solid #9568d4;color:#dec7ff;">? Archive Event</span>
        <h2 class="title-heading" style="font-size:26px;">${esc(ev.def.title)}</h2>
        <p class="encounter-body">${esc(ev.def.body)}</p>
        <div class="choice-list">${choicesHtml}</div>
      </section>
    `;
    return;
  }

  stageEl.innerHTML = `
    <section class="encounter-panel">
      <span class="badge" style="background:rgba(149,104,212,0.24);border:1px solid #9568d4;color:#dec7ff;">Event Resolved</span>
      <h2 class="title-heading" style="font-size:26px;">${esc(ev.def.title)}</h2>
      <p class="encounter-body">${esc(ev.outcomeText || 'You step back into the Archive corridors.')}</p>
      <button type="button" class="btn btn-primary" data-action="leave-event">Continue to Map</button>
    </section>
  `;
}

function renderEndScreen(run, isVictory) {
  stageEl.innerHTML = `
    <section class="center-panel">
      <div class="title-emblem">${renderEmblemSvg(48)}</div>
      <h1 class="title-heading" style="color:${isVictory ? '#fbd97b' : '#ff8c8c'};">
        ${isVictory ? 'THE CODEX WYRM VANQUISHED' : 'ARCHIVE EXTINGUISHED'}
      </h1>
      <p class="title-sub">
        ${isVictory
          ? 'The great paper wyrm collapses into golden ash. Your archive endures.'
          : 'Your lamp flickers out among the burning shelves. Rekindle the expedition and try another path.'}
      </p>
      <div class="stats-grid">
        <div class="stat-cell"><span class="val">${run.floor} / 8</span><span class="lbl">Floor Reached</span></div>
        <div class="stat-cell"><span class="val">${run.stats.combatsWon}</span><span class="lbl">Combats Won</span></div>
        <div class="stat-cell"><span class="val">${run.stats.damageDealt}</span><span class="lbl">Damage Dealt</span></div>
        <div class="stat-cell"><span class="val">${run.stats.cardsPlayed}</span><span class="lbl">Cards Played</span></div>
        <div class="stat-cell"><span class="val">${run.stats.cardsKindled}</span><span class="lbl">Cards Kindled</span></div>
        <div class="stat-cell"><span class="val">${run.deck.length}</span><span class="lbl">Final Deck Size</span></div>
      </div>
      <button type="button" class="btn btn-primary" data-action="play-again">Start New Expedition</button>
    </section>
  `;
}

function renderModal(run) {
  if (!appState.deckModalOpen || !run) {
    modalEl.classList.add('hidden');
    modalEl.innerHTML = '';
    return;
  }
  const cardsHtml = run.deck.map((c) => renderCardMarkup(c, { playable: true })).join('');
  modalEl.classList.remove('hidden');
  modalEl.innerHTML = `
    <div class="modal-card">
      <div class="shop-header">
        <h2 class="panel-title">Your Archive Deck (${run.deck.length} Cards)</h2>
        <button type="button" class="btn btn-ghost btn-sm" data-action="close-deck">Close</button>
      </div>
      <div class="modal-body-grid">${cardsHtml}</div>
    </div>
  `;
}

function render() {
  const run = appState.run;
  renderHud(run);
  renderModal(run);

  if (appState.showTitle || !run) {
    renderTitleScreen();
    return;
  }

  switch (run.screen) {
    case 'combat':
      renderBattleScreen(run);
      break;
    case 'map':
      renderMapScreen(run);
      break;
    case 'reward':
      renderRewardScreen(run);
      break;
    case 'shop':
      renderShopScreen(run);
      break;
    case 'rest':
      renderRestScreen(run);
      break;
    case 'treasure':
      renderTreasureScreen(run);
      break;
    case 'event':
      renderEventScreen(run);
      break;
    case 'victory':
      renderEndScreen(run, true);
      break;
    case 'defeat':
      renderEndScreen(run, false);
      break;
    default:
      renderMapScreen(run);
  }
}

// ---- EVENT DELEGATION ----

function handleCombatLog(run) {
  const evs = run.combat?.events || [];
  if (!evs.length) return;
  const last = evs[evs.length - 1];
  if (last.type === 'kindle') {
    appState.lastLog = `Kindled ${getCardName(last.card)} for +${last.energyGain} Energy.`;
  } else if (last.type === 'damage') {
    appState.lastLog = `Dealt ${last.amount} damage.`;
  } else if (last.type === 'block') {
    appState.lastLog = `Gained +${last.amount} Block.`;
  } else if (last.type === 'newTurn') {
    appState.lastLog = `Turn ${last.turn} begins — draw 5 cards.`;
  }
}

document.addEventListener('click', (e) => {
  const target = e.target;
  if (!(target instanceof Element)) return;

  // Kindle button inside hand card
  const kindleBtn = target.closest('[data-kindle-idx]');
  if (kindleBtn && appState.run?.screen === 'combat') {
    e.stopPropagation();
    const idx = Number(kindleBtn.getAttribute('data-kindle-idx'));
    if (kindleCard(appState.run, idx)) {
      appState.kindleMode = false;
      handleCombatLog(appState.run);
      render();
    }
    return;
  }

  // Action buttons
  const actionEl = target.closest('[data-action]');
  if (actionEl) {
    const action = actionEl.getAttribute('data-action');
    if (action === 'begin-run') {
      const input = document.getElementById('seed-field');
      appState.seedInput = input ? input.value.trim() || '2026' : '2026';
      appState.run = createRunState(parseSeedValue(appState.seedInput));
      appState.showTitle = false;
      appState.kindleMode = false;
      render();
      return;
    }
    if (action === 'restart-title') {
      appState.showTitle = true;
      appState.deckModalOpen = false;
      appState.kindleMode = false;
      render();
      return;
    }
    if (action === 'play-again') {
      appState.run = createRunState(parseSeedValue(appState.seedInput));
      appState.showTitle = false;
      appState.kindleMode = false;
      render();
      return;
    }
    if (action === 'toggle-deck') {
      appState.deckModalOpen = !appState.deckModalOpen;
      renderModal(appState.run);
      return;
    }
    if (action === 'close-deck') {
      appState.deckModalOpen = false;
      renderModal(appState.run);
      return;
    }
    if (action === 'toggle-kindle' && appState.run?.screen === 'combat') {
      appState.kindleMode = !appState.kindleMode;
      render();
      return;
    }
    if (action === 'end-turn' && appState.run?.screen === 'combat') {
      appState.kindleMode = false;
      endPlayerTurn(appState.run);
      handleCombatLog(appState.run);
      render();
      return;
    }
    if (action === 'skip-reward' && appState.run?.screen === 'reward') {
      skipRewardCard(appState.run);
      render();
      return;
    }
    if (action === 'leave-shop' && appState.run?.screen === 'shop') {
      leaveShop(appState.run);
      render();
      return;
    }
    if (action === 'rest-heal' && appState.run?.screen === 'rest') {
      applyRestHeal(appState.run);
      render();
      return;
    }
    if (action === 'leave-treasure' && appState.run?.screen === 'treasure') {
      leaveTreasure(appState.run);
      render();
      return;
    }
    if (action === 'leave-event' && appState.run?.screen === 'event') {
      leaveEvent(appState.run);
      render();
      return;
    }
  }

  // Click modal backdrop to close
  if (target === modalEl && appState.deckModalOpen) {
    appState.deckModalOpen = false;
    renderModal(appState.run);
    return;
  }

  const run = appState.run;
  if (!run || appState.showTitle) return;

  // Map node selection
  const nodeEl = target.closest('[data-node-id]');
  if (nodeEl && run.screen === 'map') {
    const id = nodeEl.getAttribute('data-node-id');
    if (enterMapNode(run, id)) {
      appState.kindleMode = false;
      appState.lastLog = 'Combat started! Select target or play cards.';
      render();
    }
    return;
  }

  // Enemy target selection
  const enemyEl = target.closest('[data-enemy-idx]');
  if (enemyEl && run.screen === 'combat') {
    const idx = Number(enemyEl.getAttribute('data-enemy-idx'));
    if (run.combat.enemies[idx]?.hp > 0) {
      run.combat.selectedTarget = idx;
      render();
    }
    return;
  }

  // Hand card play or kindle
  const handEl = target.closest('[data-hand-idx]');
  if (handEl && run.screen === 'combat') {
    const idx = Number(handEl.getAttribute('data-hand-idx'));
    if (appState.kindleMode) {
      if (kindleCard(run, idx)) {
        appState.kindleMode = false;
        handleCombatLog(run);
        render();
      }
    } else if (playCard(run, idx, run.combat.selectedTarget)) {
      handleCombatLog(run);
      render();
    }
    return;
  }

  // Reward card selection
  const rewardEl = target.closest('[data-reward-idx]');
  if (rewardEl && run.screen === 'reward') {
    const idx = Number(rewardEl.getAttribute('data-reward-idx'));
    if (pickRewardCard(run, idx)) render();
    return;
  }

  // Shop buys (via button or card click)
  const buyCardEl = target.closest('[data-buy-card], [data-shop-card]');
  if (buyCardEl && run.screen === 'shop') {
    const idx = Number(buyCardEl.getAttribute('data-buy-card') ?? buyCardEl.getAttribute('data-shop-card'));
    if (buyShopCard(run, idx)) render();
    return;
  }
  const buyRelicEl = target.closest('[data-buy-relic]');
  if (buyRelicEl && run.screen === 'shop') {
    const idx = Number(buyRelicEl.getAttribute('data-buy-relic'));
    if (buyShopRelic(run, idx)) render();
    return;
  }

  // Rest upgrade
  const upEl = target.closest('[data-upgrade-uid]');
  if (upEl && run.screen === 'rest') {
    const uid = Number(upEl.getAttribute('data-upgrade-uid'));
    if (applyRestUpgrade(run, uid)) render();
    return;
  }

  // Event choice
  const evEl = target.closest('[data-event-choice]');
  if (evEl && run.screen === 'event') {
    const idx = Number(evEl.getAttribute('data-event-choice'));
    if (resolveEventChoice(run, idx)) render();
  }
});

// ---- BOOTSTRAP ----

function bootstrap() {
  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  const rawSeed = params.get('seed') ?? '2026';
  appState.seedInput = rawSeed;
  const seedVal = parseSeedValue(rawSeed);

  if (shot === 'battle' || shot === 'map' || shot === 'reward' || shot === 'shop') {
    appState.run = prepareShotRun(shot, seedVal);
    appState.showTitle = false;
  } else {
    appState.run = createRunState(seedVal);
    appState.showTitle = true;
  }
  render();
}

bootstrap();
