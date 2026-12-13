// Ember Archive — 11 Original Paper-Beast Enemies (8 Normal + 2 Elites + 1 3-Phase Boss).
// Every enemy follows an honest, deterministic intent pattern table.

export const ENEMY_DEFS = [
  // ---- NORMAL ENEMIES (8, HP 28-48) ----
  {
    id: 'origami_crane',
    name: 'Origami Crane',
    tier: 'normal',
    hp: 32,
    shape: 'crane',
    palette: ['#f2e4c9', '#d4b483', '#b33c1f'],
    pattern: [
      { kind: 'attack', damage: 7, label: '7' },
      { kind: 'attackBlock', damage: 5, block: 5, label: '5' },
      { kind: 'attack', damage: 9, label: '9' },
    ],
  },
  {
    id: 'margin_moth',
    name: 'Margin Moth',
    tier: 'normal',
    hp: 28,
    shape: 'moth',
    palette: ['#efe1c6', '#c599d9', '#6e329e'],
    pattern: [
      { kind: 'attack', damage: 6, label: '6' },
      { kind: 'burnAttack', damage: 4, burn: 2, label: '4' },
      { kind: 'block', block: 7, label: '7' },
    ],
  },
  {
    id: 'cinder_wisp',
    name: 'Cinder Wisp',
    tier: 'normal',
    hp: 34,
    shape: 'wisp',
    palette: ['#fce2b8', '#f07b2c', '#b82a14'],
    pattern: [
      { kind: 'burn', burn: 3, label: '3' },
      { kind: 'attack', damage: 8, label: '8' },
      { kind: 'burnAttack', damage: 5, burn: 2, label: '5' },
    ],
  },
  {
    id: 'ink_squid',
    name: 'Ink Squid',
    tier: 'normal',
    hp: 38,
    shape: 'squid',
    palette: ['#dcd3c4', '#4e5d78', '#1d2230'],
    pattern: [
      { kind: 'debuffAttack', damage: 6, weak: 1, label: '6' },
      { kind: 'buffBlock', block: 7, strength: 1, label: '+1' },
      { kind: 'attack', damage: 10, label: '10' },
    ],
  },
  {
    id: 'papyrus_hound',
    name: 'Papyrus Hound',
    tier: 'normal',
    hp: 42,
    shape: 'hound',
    palette: ['#e9d6b3', '#b88d55', '#52321b'],
    pattern: [
      { kind: 'attack', damage: 8, label: '8' },
      { kind: 'debuffAttack', damage: 6, vuln: 1, label: '6' },
      { kind: 'attack', damage: 11, label: '11' },
    ],
  },
  {
    id: 'folio_beetle',
    name: 'Folio Beetle',
    tier: 'normal',
    hp: 44,
    shape: 'beetle',
    palette: ['#d8cbb2', '#2f7f91', '#1a424d'],
    pattern: [
      { kind: 'attackBlock', damage: 5, block: 9, label: '5' },
      { kind: 'attack', damage: 10, label: '10' },
      { kind: 'block', block: 11, label: '11' },
    ],
  },
  {
    id: 'scroll_serpent',
    name: 'Scroll Serpent',
    tier: 'normal',
    hp: 46,
    shape: 'serpent',
    palette: ['#f0dfc0', '#a65c37', '#4a2114'],
    pattern: [
      { kind: 'buffBlock', block: 6, strength: 2, label: '+2' },
      { kind: 'attack', damage: 9, label: '9' },
      { kind: 'multiAttack', damage: 5, hits: 2, label: '5×2' },
    ],
  },
  {
    id: 'quill_porcupine',
    name: 'Quill Porcupine',
    tier: 'normal',
    hp: 48,
    shape: 'porcupine',
    palette: ['#e5d5bc', '#735a47', '#2b1f18'],
    pattern: [
      { kind: 'attack', damage: 9, label: '9' },
      { kind: 'attackBlock', damage: 6, block: 8, label: '6' },
      { kind: 'attack', damage: 12, label: '12' },
    ],
  },

  // ---- ELITE ENEMIES (2, HP 70-90) ----
  {
    id: 'ember_drake',
    name: 'Ember Drake',
    tier: 'elite',
    hp: 74,
    shape: 'drake',
    palette: ['#f7dcb4', '#e05722', '#7a1c0e'],
    pattern: [
      { kind: 'attack', damage: 12, label: '12' },
      { kind: 'burnAttack', damage: 8, burn: 3, label: '8' },
      { kind: 'buffBlock', block: 10, strength: 2, label: '+2' },
      { kind: 'multiAttack', damage: 7, hits: 2, label: '7×2' },
    ],
  },
  {
    id: 'gilded_golem',
    name: 'Gilded Tome Golem',
    tier: 'elite',
    hp: 84,
    shape: 'golem',
    palette: ['#efe0ba', '#c89b3c', '#573c17'],
    pattern: [
      { kind: 'attackBlock', damage: 9, block: 12, label: '9' },
      { kind: 'attack', damage: 14, label: '14' },
      { kind: 'debuffAttack', damage: 9, weak: 2, label: '9' },
      { kind: 'attack', damage: 16, label: '16' },
    ],
  },

  // ---- BOSS (1, HP 160, 3 Phases) ----
  {
    id: 'codex_wyrm',
    name: 'The Codex Wyrm',
    tier: 'boss',
    hp: 160,
    shape: 'wyrm',
    palette: ['#f5e3bf', '#c93a1d', '#3b120e'],
    phases: [
      [
        { kind: 'attack', damage: 11, label: '11' },
        { kind: 'burnBlock', block: 12, burn: 3, label: '3' },
        { kind: 'multiAttack', damage: 7, hits: 2, label: '7×2' },
      ],
      [
        { kind: 'buffBlock', block: 14, strength: 2, label: '+2' },
        { kind: 'debuffAttack', damage: 13, weak: 1, label: '13' },
        { kind: 'multiAttack', damage: 8, hits: 2, label: '8×2' },
        { kind: 'burnAttack', damage: 9, burn: 3, label: '9' },
      ],
      [
        { kind: 'attack', damage: 16, label: '16' },
        { kind: 'debuffAttack', damage: 10, vuln: 2, label: '10' },
        { kind: 'multiAttack', damage: 9, hits: 2, label: '9×2' },
      ],
    ],
    pattern: [],
  },
];

const ENEMY_MAP = new Map(ENEMY_DEFS.map((e) => [e.id, e]));

export function getEnemyDef(id) {
  return ENEMY_MAP.get(id);
}

export function spawnEnemy(id, index = 0) {
  const def = ENEMY_MAP.get(id);
  const inst = {
    uid: `${id}_${index}`,
    id: def.id,
    name: def.name,
    tier: def.tier,
    shape: def.shape,
    palette: def.palette,
    hp: def.hp,
    maxHp: def.hp,
    block: 0,
    strength: 0,
    burn: 0,
    weak: 0,
    vuln: 0,
    turnIndex: 0,
    phase: 1,
    intent: null,
    hitFlash: 0,
    shake: 0,
  };
  inst.intent = computeEnemyIntent(inst);
  return inst;
}

export function computeEnemyPhase(enemy) {
  if (enemy.id !== 'codex_wyrm') return 1;
  if (enemy.hp <= 55) return 3;
  if (enemy.hp <= 108) return 2;
  return 1;
}

export function computeEnemyIntent(enemy) {
  const def = ENEMY_MAP.get(enemy.id);
  if (def.phases) {
    const ph = computeEnemyPhase(enemy);
    enemy.phase = ph;
    const table = def.phases[ph - 1];
    return { ...table[enemy.turnIndex % table.length] };
  }
  return { ...def.pattern[enemy.turnIndex % def.pattern.length] };
}

export function buildEncounter(floor, roomType, rng) {
  if (roomType === 'boss') {
    return [spawnEnemy('codex_wyrm', 0)];
  }
  if (roomType === 'elite') {
    if (rng.next() < 0.55) {
      return [spawnEnemy('ember_drake', 0), spawnEnemy('margin_moth', 1)];
    }
    return [spawnEnemy('gilded_golem', 0)];
  }
  // Normal encounters scale gently across floors 1-6.
  if (floor <= 1) {
    const early = [
      ['origami_crane'],
      ['margin_moth', 'margin_moth'],
      ['ink_squid'],
      ['cinder_wisp'],
    ];
    return rng.pick(early).map((id, i) => spawnEnemy(id, i));
  }
  if (floor <= 3) {
    const mid = [
      ['papyrus_hound'],
      ['folio_beetle'],
      ['origami_crane', 'cinder_wisp'],
      ['ink_squid', 'margin_moth'],
    ];
    return rng.pick(mid).map((id, i) => spawnEnemy(id, i));
  }
  const late = [
    ['scroll_serpent'],
    ['quill_porcupine'],
    ['papyrus_hound', 'margin_moth'],
    ['folio_beetle', 'cinder_wisp'],
    ['ink_squid', 'origami_crane'],
  ];
  return rng.pick(late).map((id, i) => spawnEnemy(id, i));
}
