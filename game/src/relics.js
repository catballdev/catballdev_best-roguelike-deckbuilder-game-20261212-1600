// Ember Archive — 12 Original Archive Relics & passive trigger helpers.
// Strictly capped at 12 relics (1 starter + 11 obtainable from elites, chests, shops).

export const RELIC_DEFS = [
  {
    id: 'brass_lamp',
    name: 'Brass Lamp',
    rarity: 'starter',
    glyph: '🪔',
    color: '#d99a2e',
    desc: 'Heal 5 HP after winning each combat.',
  },
  {
    id: 'charred_ribbon',
    name: 'Charred Ribbon',
    rarity: 'common',
    glyph: '🔖',
    color: '#e05828',
    desc: 'First time you Kindle each combat, draw 1 card.',
  },
  {
    id: 'silver_nib',
    name: 'Silver Nib',
    rarity: 'common',
    glyph: '✒',
    color: '#a9c4d4',
    desc: 'Every 3rd Attack played each turn deals +4 damage.',
  },
  {
    id: 'vellum_buckle',
    name: 'Vellum Buckle',
    rarity: 'common',
    glyph: '🛡',
    color: '#2e95ad',
    desc: 'Start every combat with 6 Block.',
  },
  {
    id: 'cinder_seal',
    name: 'Cinder Seal',
    rarity: 'common',
    glyph: '🔥',
    color: '#d9451c',
    desc: 'Apply 2 Burn to all enemies at combat start.',
  },
  {
    id: 'inkwell_charm',
    name: 'Inkwell Charm',
    rarity: 'uncommon',
    glyph: '🖋',
    color: '#8858cc',
    desc: 'Gain +1 Energy on Turn 1 of each combat.',
  },
  {
    id: 'gilded_bookmark',
    name: 'Gilded Bookmark',
    rarity: 'uncommon',
    glyph: '📑',
    color: '#e0b341',
    desc: 'Draw +1 extra card on Turn 1 of each combat.',
  },
  {
    id: 'ash_hourglass',
    name: 'Ash Hourglass',
    rarity: 'uncommon',
    glyph: '⏳',
    color: '#d67e36',
    desc: 'Whenever you Kindle a card, gain 4 Block.',
  },
  {
    id: 'scholar_lens',
    name: 'Scholar Lens',
    rarity: 'uncommon',
    glyph: '🔎',
    color: '#4ea1b8',
    desc: 'Attacks deal +2 extra damage to Vulnerable foes.',
  },
  {
    id: 'wax_medallion',
    name: 'Wax Medallion',
    rarity: 'rare',
    glyph: '🏵',
    color: '#c43b3b',
    desc: 'Start of turn: if you have 0 Block, gain 4 Block.',
  },
  {
    id: 'ember_monocle',
    name: 'Ember Monocle',
    rarity: 'rare',
    glyph: '◉',
    color: '#eb6c23',
    desc: 'Burn ticks deal +2 extra damage to enemies.',
  },
  {
    id: 'first_quill',
    name: 'First Quill',
    rarity: 'rare',
    glyph: '🪶',
    color: '#e8c468',
    desc: 'Every 4 cards played in combat: 5 dmg to ALL foes.',
  },
];

const RELIC_MAP = new Map(RELIC_DEFS.map((r) => [r.id, r]));

export function getRelicDef(id) {
  return RELIC_MAP.get(id);
}

export function hasRelic(relicIds, id) {
  return relicIds.includes(id);
}

export function rollRelic(rng, ownedIds, preferRare = false) {
  const available = RELIC_DEFS.filter(
    (r) => r.rarity !== 'starter' && !ownedIds.includes(r.id),
  );
  if (!available.length) return null;
  if (preferRare) {
    const high = available.filter((r) => r.rarity !== 'common');
    if (high.length) return rng.pick(high).id;
  }
  return rng.pick(available).id;
}

export function rollShopRelics(rng, ownedIds, count = 2) {
  const pool = rng.shuffle(
    RELIC_DEFS.filter((r) => r.rarity !== 'starter' && !ownedIds.includes(r.id)),
  );
  return pool.slice(0, count).map((r) => ({
    relicId: r.id,
    price: r.rarity === 'rare' ? 145 : r.rarity === 'uncommon' ? 120 : 95,
    sold: false,
  }));
}
