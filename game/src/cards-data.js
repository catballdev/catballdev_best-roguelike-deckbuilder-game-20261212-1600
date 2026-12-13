// Ember Archive — 36 Original Cards (3 Starter + 11 Cinder + 11 Vellum + 11 Folio).
// Strictly capped at 36 cards with concise <=2-line descriptions and + upgrades.

export const ARCHETYPE_META = {
  starter: { label: 'Scribe', color: '#7d6348', light: '#d8c5a9', badge: 'SCR' },
  cinder:  { label: 'Cinder', color: '#d94d1e', light: '#f6b394', badge: 'CND' },
  vellum:  { label: 'Vellum', color: '#1d7e96', light: '#9bd8e6', badge: 'VLM' },
  folio:   { label: 'Folio',  color: '#7a44ba', light: '#c9aef0', badge: 'FLO' },
};

export const CARD_POOL = [
  // ---- STARTER (3) ----
  {
    id: 'ink_strike',
    name: 'Ink Strike',
    archetype: 'starter',
    type: 'attack',
    rarity: 'starter',
    target: 'enemy',
    art: 'nib',
    cost: 1,
    upCost: 1,
    base: { damage: 6 },
    up: { damage: 9 },
    desc: (v) => `Deal ${v.damage} damage.`,
  },
  {
    id: 'paper_ward',
    name: 'Paper Ward',
    archetype: 'starter',
    type: 'skill',
    rarity: 'starter',
    target: 'self',
    art: 'fold',
    cost: 1,
    upCost: 1,
    base: { block: 5 },
    up: { block: 8 },
    desc: (v) => `Gain ${v.block} Block.`,
  },
  {
    id: 'bookmark_dart',
    name: 'Bookmark Dart',
    archetype: 'starter',
    type: 'attack',
    rarity: 'starter',
    target: 'enemy',
    art: 'dart',
    cost: 1,
    upCost: 1,
    base: { damage: 6, draw: 1 },
    up: { damage: 9, draw: 1 },
    desc: (v) => `Deal ${v.damage} damage.\nDraw ${v.draw} card.`,
  },

  // ---- CINDER ARCHETYPE (11) — Burn stacks & Kindling synergy ----
  {
    id: 'cinder_nib',
    name: 'Cinder Nib',
    archetype: 'cinder',
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    art: 'flame_nib',
    cost: 1,
    upCost: 1,
    base: { damage: 5, burn: 3 },
    up: { damage: 7, burn: 4 },
    desc: (v) => `Deal ${v.damage} damage.\nApply ${v.burn} Burn.`,
  },
  {
    id: 'spark_margin',
    name: 'Spark Margin',
    archetype: 'cinder',
    type: 'skill',
    rarity: 'common',
    target: 'enemy',
    art: 'spark',
    cost: 0,
    upCost: 0,
    exhaust: true,
    base: { burn: 4 },
    up: { burn: 6 },
    desc: (v) => `Apply ${v.burn} Burn.\nBurn after use.`,
  },
  {
    id: 'ash_volley',
    name: 'Ash Volley',
    archetype: 'cinder',
    type: 'attack',
    rarity: 'common',
    target: 'all',
    art: 'embers',
    cost: 1,
    upCost: 1,
    base: { damage: 4, burn: 2 },
    up: { damage: 6, burn: 3 },
    desc: (v) => `Deal ${v.damage} & ${v.burn} Burn\nto ALL enemies.`,
  },
  {
    id: 'tinder_note',
    name: 'Tinder Note',
    archetype: 'cinder',
    type: 'skill',
    rarity: 'common',
    target: 'self',
    art: 'tinder',
    cost: 1,
    upCost: 1,
    base: { block: 6, kindledBlock: 5 },
    up: { block: 8, kindledBlock: 6 },
    desc: (v) => `Gain ${v.block} Block.\nKindled: +${v.kindledBlock} Block.`,
  },
  {
    id: 'charred_verse',
    name: 'Charred Verse',
    archetype: 'cinder',
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    art: 'charred',
    cost: 1,
    upCost: 1,
    base: { damage: 7, kindledDamage: 5 },
    up: { damage: 10, kindledDamage: 6 },
    desc: (v) => `Deal ${v.damage} damage.\nKindled: +${v.kindledDamage} dmg.`,
  },
  {
    id: 'pyre_index',
    name: 'Pyre Index',
    archetype: 'cinder',
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    art: 'pyre',
    cost: 2,
    upCost: 2,
    base: { damage: 11, burn: 5 },
    up: { damage: 15, burn: 7 },
    desc: (v) => `Deal ${v.damage} damage.\nApply ${v.burn} Burn.`,
  },
  {
    id: 'stoke_hearth',
    name: 'Stoke Hearth',
    archetype: 'cinder',
    type: 'skill',
    rarity: 'uncommon',
    target: 'enemy',
    art: 'brazier',
    cost: 1,
    upCost: 0,
    exhaust: true,
    base: { doubleBurn: true },
    up: { doubleBurn: true },
    desc: () => `Double enemy Burn.\nBurn after use.`,
  },
  {
    id: 'ember_draft',
    name: 'Ember Draft',
    archetype: 'cinder',
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    art: 'draft',
    cost: 1,
    upCost: 1,
    base: { burnRandomHand: 1, energy: 1, draw: 2 },
    up: { burnRandomHand: 1, energy: 1, draw: 3 },
    desc: (v) => `Burn 1 hand card.\n+${v.energy} Energy, draw ${v.draw}.`,
  },
  {
    id: 'flare_bookmark',
    name: 'Flare Ribbon',
    archetype: 'cinder',
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    art: 'ribbon',
    cost: 1,
    upCost: 1,
    base: { damage: 5, perBurned: 3 },
    up: { damage: 7, perBurned: 4 },
    desc: (v) => `Deal ${v.damage} dmg (+${v.perBurned}\nper Burned card).`,
  },
  {
    id: 'furnace_codex',
    name: 'Furnace Codex',
    archetype: 'cinder',
    type: 'power',
    rarity: 'rare',
    target: 'self',
    art: 'codex_fire',
    cost: 1,
    upCost: 1,
    base: { furnaceDmg: 6, furnaceBurn: 2 },
    up: { furnaceDmg: 9, furnaceBurn: 3 },
    desc: (v) => `On Kindle: ${v.furnaceDmg} dmg &\n${v.furnaceBurn} Burn to ALL.`,
  },
  {
    id: 'phoenix_folio',
    name: 'Phoenix Folio',
    archetype: 'cinder',
    type: 'attack',
    rarity: 'rare',
    target: 'all',
    art: 'phoenix',
    cost: 2,
    upCost: 2,
    exhaust: true,
    base: { damage: 15, burn: 4 },
    up: { damage: 20, burn: 6 },
    desc: (v) => `Deal ${v.damage} & ${v.burn} Burn\nto ALL. Burn card.`,
  },

  // ---- VELLUM ARCHETYPE (11) — Block, Counter, Weak ----
  {
    id: 'vellum_fold',
    name: 'Vellum Fold',
    archetype: 'vellum',
    type: 'skill',
    rarity: 'common',
    target: 'self',
    art: 'shield_fold',
    cost: 1,
    upCost: 1,
    base: { block: 8 },
    up: { block: 11 },
    desc: (v) => `Gain ${v.block} Block.`,
  },
  {
    id: 'quill_parry',
    name: 'Quill Parry',
    archetype: 'vellum',
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    art: 'parry',
    cost: 1,
    upCost: 1,
    base: { damage: 5, block: 5 },
    up: { damage: 7, block: 7 },
    desc: (v) => `Deal ${v.damage} damage.\nGain ${v.block} Block.`,
  },
  {
    id: 'ledger_slam',
    name: 'Ledger Slam',
    archetype: 'vellum',
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    art: 'slam',
    cost: 1,
    upCost: 1,
    base: { blockDamage: true, damage: 3 },
    up: { blockDamage: true, damage: 6 },
    desc: (v) => `Deal damage equal to\nyour Block + ${v.damage}.`,
  },
  {
    id: 'dust_veil',
    name: 'Dust Veil',
    archetype: 'vellum',
    type: 'skill',
    rarity: 'common',
    target: 'enemy',
    art: 'veil',
    cost: 1,
    upCost: 1,
    base: { block: 6, weak: 2 },
    up: { block: 8, weak: 3 },
    desc: (v) => `Gain ${v.block} Block.\nApply ${v.weak} Weak.`,
  },
  {
    id: 'spine_brace',
    name: 'Spine Brace',
    archetype: 'vellum',
    type: 'skill',
    rarity: 'common',
    target: 'self',
    art: 'spine',
    cost: 2,
    upCost: 2,
    base: { block: 14 },
    up: { block: 19 },
    desc: (v) => `Gain ${v.block} Block.`,
  },
  {
    id: 'gilded_clasp',
    name: 'Gilded Clasp',
    archetype: 'vellum',
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    art: 'clasp',
    cost: 1,
    upCost: 1,
    base: { block: 6, nextBlock: 5 },
    up: { block: 8, nextBlock: 7 },
    desc: (v) => `Gain ${v.block} Block.\nNext turn: +${v.nextBlock} Block.`,
  },
  {
    id: 'rebuttal',
    name: 'Rebuttal',
    archetype: 'vellum',
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    art: 'rebuttal',
    cost: 1,
    upCost: 1,
    base: { damage: 6, attackIntentBlock: 7 },
    up: { damage: 8, attackIntentBlock: 10 },
    desc: (v) => `Deal ${v.damage} dmg. Enemy\nattacks: +${v.attackIntentBlock} Block.`,
  },
  {
    id: 'wax_seal',
    name: 'Wax Seal',
    archetype: 'vellum',
    type: 'skill',
    rarity: 'uncommon',
    target: 'all',
    art: 'seal',
    cost: 2,
    upCost: 2,
    base: { block: 12, weak: 2 },
    up: { block: 16, weak: 3 },
    desc: (v) => `Gain ${v.block} Block.\n${v.weak} Weak to ALL.`,
  },
  {
    id: 'iron_binding',
    name: 'Iron Binding',
    archetype: 'vellum',
    type: 'power',
    rarity: 'uncommon',
    target: 'self',
    art: 'binding',
    cost: 1,
    upCost: 1,
    base: { endTurnBlock: 4 },
    up: { endTurnBlock: 6 },
    desc: (v) => `End of turn:\ngain ${v.endTurnBlock} Block.`,
  },
  {
    id: 'bastion_tome',
    name: 'Bastion Tome',
    archetype: 'vellum',
    type: 'skill',
    rarity: 'rare',
    target: 'self',
    art: 'bastion',
    cost: 2,
    upCost: 1,
    exhaust: true,
    base: { doubleBlock: true },
    up: { doubleBlock: true },
    desc: () => `Double your Block.\nBurn after use.`,
  },
  {
    id: 'counter_gloss',
    name: 'Counter Gloss',
    archetype: 'vellum',
    type: 'power',
    rarity: 'rare',
    target: 'self',
    art: 'counter',
    cost: 1,
    upCost: 1,
    base: { thornsOnBlock: 4 },
    up: { thornsOnBlock: 6 },
    desc: (v) => `Whenever a card gives\nBlock: deal ${v.thornsOnBlock} dmg.`,
  },

  // ---- FOLIO ARCHETYPE (11) — Draw, Chains, Vulnerable ----
  {
    id: 'swift_gloss',
    name: 'Swift Gloss',
    archetype: 'folio',
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    art: 'swift',
    cost: 0,
    upCost: 0,
    base: { damage: 4, draw: 1 },
    up: { damage: 6, draw: 1 },
    desc: (v) => `Deal ${v.damage} damage.\nDraw ${v.draw} card.`,
  },
  {
    id: 'margin_cut',
    name: 'Margin Cut',
    archetype: 'folio',
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    art: 'cut',
    cost: 1,
    upCost: 1,
    base: { damage: 6, vuln: 2 },
    up: { damage: 8, vuln: 3 },
    desc: (v) => `Deal ${v.damage} damage.\nApply ${v.vuln} Vulnerable.`,
  },
  {
    id: 'page_flick',
    name: 'Page Flick',
    archetype: 'folio',
    type: 'skill',
    rarity: 'common',
    target: 'self',
    art: 'flick',
    cost: 1,
    upCost: 1,
    base: { draw: 2, block: 4 },
    up: { draw: 3, block: 5 },
    desc: (v) => `Draw ${v.draw} cards.\nGain ${v.block} Block.`,
  },
  {
    id: 'ink_flurry',
    name: 'Ink Flurry',
    archetype: 'folio',
    type: 'attack',
    rarity: 'common',
    target: 'enemy',
    art: 'flurry',
    cost: 1,
    upCost: 1,
    base: { damage: 3, hits: 3 },
    up: { damage: 4, hits: 3 },
    desc: (v) => `Deal ${v.damage} damage\n${v.hits} times.`,
  },
  {
    id: 'red_errata',
    name: 'Red Errata',
    archetype: 'folio',
    type: 'skill',
    rarity: 'common',
    target: 'enemy',
    art: 'errata',
    cost: 0,
    upCost: 0,
    base: { vuln: 2, draw: 1 },
    up: { vuln: 3, draw: 1 },
    desc: (v) => `Apply ${v.vuln} Vulnerable.\nDraw ${v.draw} card.`,
  },
  {
    id: 'footnote_chain',
    name: 'Footnote Chain',
    archetype: 'folio',
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    art: 'chain',
    cost: 1,
    upCost: 1,
    base: { damage: 6, drawPerPlayed: true },
    up: { damage: 9, drawPerPlayed: true },
    desc: (v) => `Deal ${v.damage} dmg. Draw 1\nper card played (max 3).`,
  },
  {
    id: 'scribe_haste',
    name: 'Scribe Haste',
    archetype: 'folio',
    type: 'skill',
    rarity: 'uncommon',
    target: 'self',
    art: 'haste',
    cost: 1,
    upCost: 1,
    base: { draw: 3, chainEnergy: 1 },
    up: { draw: 4, chainEnergy: 1 },
    desc: (v) => `Draw ${v.draw}. Played 2+\ncards: +${v.chainEnergy} Energy.`,
  },
  {
    id: 'twin_quills',
    name: 'Twin Quills',
    archetype: 'folio',
    type: 'attack',
    rarity: 'uncommon',
    target: 'enemy',
    art: 'twin',
    cost: 2,
    upCost: 2,
    base: { damage: 7, hits: 2, vuln: 1 },
    up: { damage: 9, hits: 2, vuln: 2 },
    desc: (v) => `Deal ${v.damage}×${v.hits} damage.\nApply ${v.vuln} Vulnerable.`,
  },
  {
    id: 'index_loop',
    name: 'Index Loop',
    archetype: 'folio',
    type: 'power',
    rarity: 'uncommon',
    target: 'self',
    art: 'loop',
    cost: 1,
    upCost: 1,
    base: { drawEnergyOnce: 1, drawBlockOnce: 0 },
    up: { drawEnergyOnce: 1, drawBlockOnce: 4 },
    desc: (v) => v.drawBlockOnce
      ? `First extra draw/turn:\n+1 Energy & +${v.drawBlockOnce} Block.`
      : `First extra draw/turn:\ngain +1 Energy.`,
  },
  {
    id: 'final_chapter',
    name: 'Final Chapter',
    archetype: 'folio',
    type: 'attack',
    rarity: 'rare',
    target: 'enemy',
    art: 'chapter',
    cost: 2,
    upCost: 2,
    base: { damage: 10, perPlayed: 3 },
    up: { damage: 13, perPlayed: 4 },
    desc: (v) => `Deal ${v.damage} dmg (+${v.perPlayed}\nper card played).`,
  },
  {
    id: 'archivist_surge',
    name: 'Archive Surge',
    archetype: 'folio',
    type: 'skill',
    rarity: 'rare',
    target: 'self',
    art: 'surge',
    cost: 0,
    upCost: 0,
    exhaust: true,
    base: { energy: 2, draw: 2 },
    up: { energy: 2, draw: 3 },
    desc: (v) => `+${v.energy} Energy, draw ${v.draw}.\nBurn after use.`,
  },
];

const CARD_MAP = new Map(CARD_POOL.map((c) => [c.id, c]));

let nextUid = 1;

export function resetCardUid() {
  nextUid = 1;
}

export function getCardDef(id) {
  return CARD_MAP.get(id);
}

export function getCardValues(card) {
  const def = CARD_MAP.get(card.id);
  return card.upgraded ? def.up : def.base;
}

export function getCardCost(card) {
  const def = CARD_MAP.get(card.id);
  return card.upgraded ? def.upCost : def.cost;
}

export function getCardName(card) {
  const def = CARD_MAP.get(card.id);
  return card.upgraded ? `${def.name}+` : def.name;
}

export function formatCardText(card) {
  const def = CARD_MAP.get(card.id);
  return def.desc(getCardValues(card));
}

export function createCardInstance(id, upgraded = false) {
  return { uid: nextUid++, id, upgraded };
}

export function createStarterDeck() {
  const deck = [];
  for (let i = 0; i < 5; i++) deck.push(createCardInstance('ink_strike', false));
  for (let i = 0; i < 4; i++) deck.push(createCardInstance('paper_ward', false));
  deck.push(createCardInstance('bookmark_dart', false));
  return deck;
}

export function rollRewardCards(rng, count = 3, eliteBonus = false) {
  const commons = CARD_POOL.filter((c) => c.rarity === 'common');
  const uncommons = CARD_POOL.filter((c) => c.rarity === 'uncommon');
  const rares = CARD_POOL.filter((c) => c.rarity === 'rare');
  const chosen = [];
  const used = new Set();

  for (let i = 0; i < count; i++) {
    const r = rng.next();
    let bucket = commons;
    if (eliteBonus) {
      if (r < 0.28) bucket = rares;
      else if (r < 0.78) bucket = uncommons;
    } else {
      if (r < 0.12) bucket = rares;
      else if (r < 0.48) bucket = uncommons;
    }
    const candidates = bucket.filter((c) => !used.has(c.id));
    const pick = rng.pick(candidates.length ? candidates : commons.filter((c) => !used.has(c.id)));
    if (pick) {
      used.add(pick.id);
      const upgraded = eliteBonus && rng.next() < 0.25;
      chosen.push(createCardInstance(pick.id, upgraded));
    }
  }
  return chosen;
}

export function rollShopCards(rng) {
  const byArch = ['cinder', 'vellum', 'folio'];
  const items = [];
  const used = new Set();
  for (const arch of byArch) {
    const pool = CARD_POOL.filter((c) => c.archetype === arch && c.rarity !== 'starter');
    const c = rng.pick(pool);
    used.add(c.id);
    items.push({
      card: createCardInstance(c.id, false),
      price: c.rarity === 'rare' ? 95 : c.rarity === 'uncommon' ? 62 : 42,
      sold: false,
    });
  }
  const rest = CARD_POOL.filter((c) => c.rarity !== 'starter' && !used.has(c.id));
  const shuffled = rng.shuffle(rest);
  for (let i = 0; i < 2 && i < shuffled.length; i++) {
    const c = shuffled[i];
    items.push({
      card: createCardInstance(c.id, false),
      price: c.rarity === 'rare' ? 95 : c.rarity === 'uncommon' ? 62 : 42,
      sold: false,
    });
  }
  return items;
}
