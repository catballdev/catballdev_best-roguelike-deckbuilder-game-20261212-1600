// Ember Archive — 8-Row Branching Act Map Generator & 4 Original Archive Events.
// Produces a connected, non-crossing DAG from Floor 1 (bottom) to Boss Floor 8 (top).

export const ROOM_META = {
  battle:   { label: 'Skirmish', icon: '⚔', color: '#c45b33', bg: '#3d1e15' },
  elite:    { label: 'Elite',    icon: '💀', color: '#d93829', bg: '#4a1414' },
  rest:     { label: 'Hearth',   icon: '🔥', color: '#e68c2e', bg: '#452811' },
  shop:     { label: 'Bindery',  icon: '🛒', color: '#d9b54a', bg: '#3e3314' },
  event:    { label: 'Archive',  icon: '?',  color: '#9568d4', bg: '#2c1c45' },
  treasure: { label: 'Reliquary',icon: '🎁', color: '#e0a938', bg: '#423010' },
  boss:     { label: 'Boss',     icon: '👑', color: '#f2522e', bg: '#571212' },
};

export const ARCHIVE_EVENTS = [
  {
    id: 'smoldering_scriptorium',
    title: 'Smoldering Scriptorium',
    body: 'Fallen folios crackle on a cedar reading table. Through the smoke, brass coins glint beside a scorched bookmark.',
    choices: [
      {
        label: 'Rummage the Ash Pile',
        detail: 'Gain 55 Gold. Lose 8 HP.',
        effect: { gold: 55, hpDelta: -8 },
      },
      {
        label: 'Salvage a Bookmark',
        detail: 'Gain a random Uncommon card.',
        effect: { gainUncommonCard: true },
      },
    ],
  },
  {
    id: 'gilded_reading_desk',
    title: 'Gilded Reading Desk',
    body: 'A silent archivist automaton extends a brass tray and an illuminated marginalia scroll.',
    choices: [
      {
        label: 'Offer Coin for Salve',
        detail: 'Pay 40 Gold. Heal 24 HP.',
        effect: { gold: -40, hpDelta: 24 },
        minGold: 40,
      },
      {
        label: 'Study the Marginalia',
        detail: 'Upgrade a random card in your deck.',
        effect: { upgradeRandom: true },
      },
    ],
  },
  {
    id: 'whispering_spine',
    title: 'The Whispering Spine',
    body: 'A giant ledger breathes hot ink. It demands a weak page from your bundle in exchange for silence.',
    choices: [
      {
        label: 'Tear Out a Starter Page',
        detail: 'Remove 1 Starter card. Lose 6 HP.',
        effect: { removeStarter: true, hpDelta: -6 },
      },
      {
        label: 'Slip Past Quietly',
        detail: 'Gain 22 Gold.',
        effect: { gold: 22 },
      },
    ],
  },
  {
    id: 'ember_brazier',
    title: 'Ember Brazier',
    body: 'A bronze lectern burns with blue flame, warming chilled ink and tempering relics dropped into its coals.',
    choices: [
      {
        label: 'Reach Into the Coals',
        detail: 'Gain 1 Relic. Lose 10 HP.',
        effect: { gainRelic: true, hpDelta: -10 },
      },
      {
        label: 'Warm Your Hands',
        detail: 'Heal 15 HP.',
        effect: { hpDelta: 15 },
      },
    ],
  },
];

export function pickEvent(rng, seenIds) {
  const unseen = ARCHIVE_EVENTS.filter((e) => !seenIds.includes(e.id));
  const pool = unseen.length ? unseen : ARCHIVE_EVENTS;
  return rng.pick(pool);
}

function assignRowTypes(rowIdx, colCount, rng) {
  if (rowIdx === 0) return Array(colCount).fill('battle');
  if (rowIdx === 6) return Array(colCount).fill('rest');
  if (rowIdx === 7) return ['boss'];

  if (rowIdx === 1) {
    const base = ['battle', 'event', 'battle', 'shop'];
    return rng.shuffle(base.slice(0, colCount));
  }
  if (rowIdx === 2) {
    const base = ['battle', 'shop', 'event', 'battle'];
    return rng.shuffle(base.slice(0, colCount));
  }
  if (rowIdx === 3) {
    const base = ['treasure', 'battle', 'event', 'rest'];
    return rng.shuffle(base.slice(0, colCount));
  }
  if (rowIdx === 4) {
    const base = ['elite', 'battle', 'shop', 'elite'];
    return rng.shuffle(base.slice(0, colCount));
  }
  // Row 5 (Floor 6)
  const base = ['battle', 'elite', 'event', 'shop'];
  return rng.shuffle(base.slice(0, colCount));
}

export function generateActMap(rng) {
  const rowCounts = [3, 4, 4, 4, 4, 3, 3, 1];
  const rows = [];

  for (let r = 0; r < rowCounts.length; r++) {
    const count = rowCounts[r];
    const types = assignRowTypes(r, count, rng);
    const rowNodes = [];
    for (let c = 0; c < count; c++) {
      // Normalized horizontal coordinate [0.14 .. 0.86] with gentle deterministic jitter
      const baseX = count === 1 ? 0.5 : 0.16 + (c / (count - 1)) * 0.68;
      const jitterX = r === 7 ? 0 : (rng.next() - 0.5) * 0.05;
      const jitterY = r === 7 || r === 0 ? 0 : (rng.next() - 0.5) * 0.018;
      rowNodes.push({
        id: `r${r}_c${c}`,
        row: r,
        col: c,
        type: types[c],
        x: Math.max(0.11, Math.min(0.89, baseX + jitterX)),
        y: 1 - (r + 0.5) / rowCounts.length + jitterY,
        next: [],
        prev: [],
        visited: false,
      });
    }
    rows.push(rowNodes);
  }

  // Connect adjacent rows cleanly without crossing edges.
  for (let r = 0; r < rows.length - 1; r++) {
    const cur = rows[r];
    const nxt = rows[r + 1];
    if (nxt.length === 1) {
      for (const a of cur) {
        a.next.push(nxt[0].id);
        nxt[0].prev.push(a.id);
      }
      continue;
    }

    // Step 1: monotonic spine mapping so every node in cur and nxt gets >=1 link
    for (let i = 0; i < cur.length; i++) {
      const targetIdx = Math.round((i / Math.max(1, cur.length - 1)) * (nxt.length - 1));
      const b = nxt[targetIdx];
      cur[i].next.push(b.id);
      b.prev.push(cur[i].id);
    }

    // Ensure every node in nxt has at least one incoming edge
    for (let j = 0; j < nxt.length; j++) {
      if (nxt[j].prev.length === 0) {
        const srcIdx = Math.round((j / Math.max(1, nxt.length - 1)) * (cur.length - 1));
        cur[srcIdx].next.push(nxt[j].id);
        nxt[j].prev.push(cur[srcIdx].id);
      }
    }

    // Step 2: add controlled branching edges that never cross existing edges
    for (let i = 0; i < cur.length; i++) {
      if (rng.next() > 0.52) continue;
      const curTargets = cur[i].next.map((id) => nxt.findIndex((n) => n.id === id));
      const minNext = Math.min(...curTargets);
      const maxNext = Math.max(...curTargets);
      const rightBound = i < cur.length - 1
        ? Math.min(...cur[i + 1].next.map((id) => nxt.findIndex((n) => n.id === id)))
        : nxt.length - 1;
      const leftBound = i > 0
        ? Math.max(...cur[i - 1].next.map((id) => nxt.findIndex((n) => n.id === id)))
        : 0;

      const options = [];
      if (maxNext + 1 <= rightBound) options.push(maxNext + 1);
      if (minNext - 1 >= leftBound) options.push(minNext - 1);
      if (options.length) {
        const pickIdx = rng.pick(options);
        const target = nxt[pickIdx];
        if (!cur[i].next.includes(target.id)) {
          cur[i].next.push(target.id);
          target.prev.push(cur[i].id);
        }
      }
    }
  }

  const byId = new Map();
  for (const row of rows) {
    for (const n of row) byId.set(n.id, n);
  }

  return { rows, byId };
}

export function getAvailableNodeIds(map, currentNodeId) {
  if (!currentNodeId) {
    return map.rows[0].map((n) => n.id);
  }
  const cur = map.byId.get(currentNodeId);
  return cur ? cur.next.slice() : [];
}
