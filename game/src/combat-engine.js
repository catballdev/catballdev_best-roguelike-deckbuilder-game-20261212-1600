// Ember Archive — Synchronous Combat & Run State Machine (pure logic, zero DOM).
// Implements 3 Energy, Draw 5, 72 Starting HP, Kindling (Burn 1 card/turn for +1 Energy),
// Burn/Weak/Vulnerable statuses, honest intents, relics, rewards, rest, shop, and events.

import { createRng } from './rng.js';
import {
  CARD_POOL,
  createCardInstance,
  createStarterDeck,
  getCardCost,
  getCardDef,
  getCardValues,
  resetCardUid,
  rollRewardCards,
  rollShopCards,
} from './cards-data.js';
import {
  buildEncounter,
  computeEnemyIntent,
  computeEnemyPhase,
} from './enemies-data.js';
import {
  hasRelic,
  rollRelic,
  rollShopRelics,
} from './relics.js';
import {
  generateActMap,
  getAvailableNodeIds,
  pickEvent,
} from './map-gen.js';

export const CONSTANTS = {
  START_HP: 72,
  START_GOLD: 95,
  BASE_ENERGY: 3,
  BASE_DRAW: 5,
  MAX_HAND: 9,
  REST_HEAL_RATIO: 0.30,
  BASE_REMOVE_COST: 75,
  REMOVE_COST_STEP: 25,
};

export function createRunState(seed = 2026) {
  resetCardUid();
  const rng = createRng(seed);
  const map = generateActMap(rng.fork('map'));
  return {
    seed: String(seed),
    rng,
    map,
    currentNodeId: null,
    visitedIds: [],
    floor: 0,
    hp: CONSTANTS.START_HP,
    maxHp: CONSTANTS.START_HP,
    gold: CONSTANTS.START_GOLD,
    deck: createStarterDeck(),
    relics: ['brass_lamp'],
    removeCost: CONSTANTS.BASE_REMOVE_COST,
    seenEvents: [],
    screen: 'map', // map | combat | reward | rest | shop | event | treasure | victory | defeat
    combat: null,
    reward: null,
    shop: null,
    event: null,
    treasure: null,
    stats: {
      combatsWon: 0,
      cardsPlayed: 0,
      cardsKindled: 0,
      damageDealt: 0,
      elitesSlain: 0,
    },
  };
}

export function enterMapNode(run, nodeId) {
  const avail = getAvailableNodeIds(run.map, run.currentNodeId);
  if (!avail.includes(nodeId)) return false;
  const node = run.map.byId.get(nodeId);
  node.visited = true;
  run.currentNodeId = nodeId;
  run.visitedIds.push(nodeId);
  run.floor = node.row + 1;

  const nodeRng = run.rng.fork(`floor_${run.floor}_${nodeId}`);

  if (node.type === 'battle' || node.type === 'elite' || node.type === 'boss') {
    const enemies = buildEncounter(run.floor, node.type, nodeRng);
    run.combat = startCombat(run, enemies, node.type, nodeRng);
    run.screen = 'combat';
    return true;
  }

  if (node.type === 'rest') {
    run.screen = 'rest';
    return true;
  }

  if (node.type === 'shop') {
    run.shop = {
      cards: rollShopCards(nodeRng),
      relics: rollShopRelics(nodeRng, run.relics, 2),
      removedThisVisit: false,
    };
    run.screen = 'shop';
    return true;
  }

  if (node.type === 'event') {
    const ev = pickEvent(nodeRng, run.seenEvents);
    run.seenEvents.push(ev.id);
    run.event = { def: ev, resolved: false, outcomeText: '' };
    run.screen = 'event';
    return true;
  }

  if (node.type === 'treasure') {
    const relicId = rollRelic(nodeRng, run.relics, false);
    const gold = nodeRng.int(35, 50);
    run.gold += gold;
    if (relicId) run.relics.push(relicId);
    run.treasure = { gold, relicId };
    run.screen = 'treasure';
    return true;
  }

  return false;
}

export function startCombat(run, enemies, roomType, rng) {
  const combatRng = rng || run.rng.fork(`combat_${run.floor}`);
  const drawPile = combatRng.shuffle(run.deck.map((c) => ({ ...c })));
  const combat = {
    roomType,
    rng: combatRng,
    turn: 1,
    energy: CONSTANTS.BASE_ENERGY,
    maxEnergy: CONSTANTS.BASE_ENERGY,
    block: 0,
    nextBlock: 0,
    burn: 0,
    weak: 0,
    vuln: 0,
    drawPile,
    hand: [],
    discardPile: [],
    exhaustPile: [],
    enemies,
    kindledThisTurn: false,
    kindledCount: 0,
    cardsPlayedThisTurn: 0,
    attacksPlayedThisTurn: 0,
    totalCardsPlayed: 0,
    extraDrawTriggered: false,
    firstKindleUsed: false,
    powers: {
      furnaceDmg: 0,
      furnaceBurn: 0,
      endTurnBlock: 0,
      thornsOnBlock: 0,
      drawEnergyOnce: 0,
      drawBlockOnce: 0,
    },
    selectedTarget: 0,
    status: 'ongoing', // ongoing | won | lost
    events: [],
  };

  // Start-of-combat relics
  if (hasRelic(run.relics, 'vellum_buckle')) {
    combat.block += 6;
    combat.events.push({ type: 'block', target: 'player', amount: 6, source: 'Vellum Buckle' });
  }
  if (hasRelic(run.relics, 'cinder_seal')) {
    for (let i = 0; i < combat.enemies.length; i++) {
      combat.enemies[i].burn += 2;
      combat.events.push({ type: 'burn', target: i, amount: 2 });
    }
  }
  if (hasRelic(run.relics, 'inkwell_charm')) {
    combat.energy += 1;
    combat.events.push({ type: 'energy', amount: 1, source: 'Inkwell Charm' });
  }

  const startDraw = CONSTANTS.BASE_DRAW + (hasRelic(run.relics, 'gilded_bookmark') ? 1 : 0);
  drawCards(combat, startDraw, false);
  return combat;
}

export function drawCards(combat, count, isExtraDraw = true) {
  let drawn = 0;
  for (let i = 0; i < count; i++) {
    if (combat.hand.length >= CONSTANTS.MAX_HAND) break;
    if (combat.drawPile.length === 0) {
      if (combat.discardPile.length === 0) break;
      combat.drawPile = combat.rng.shuffle(combat.discardPile);
      combat.discardPile = [];
      combat.events.push({ type: 'shuffle' });
    }
    const card = combat.drawPile.pop();
    combat.hand.push(card);
    drawn++;
  }
  if (drawn > 0) {
    combat.events.push({ type: 'draw', count: drawn });
    if (isExtraDraw && !combat.extraDrawTriggered && combat.powers.drawEnergyOnce > 0) {
      combat.extraDrawTriggered = true;
      combat.energy += combat.powers.drawEnergyOnce;
      combat.events.push({ type: 'energy', amount: combat.powers.drawEnergyOnce, source: 'Index Loop' });
      if (combat.powers.drawBlockOnce > 0) {
        combat.block += combat.powers.drawBlockOnce;
        combat.events.push({ type: 'block', target: 'player', amount: combat.powers.drawBlockOnce });
      }
    }
  }
  return drawn;
}

export function calcPlayerAttackDamage(run, combat, baseDmg, enemy) {
  let dmg = baseDmg;
  // Silver Nib: every 3rd Attack played this turn deals +4 damage
  if (hasRelic(run.relics, 'silver_nib') && (combat.attacksPlayedThisTurn + 1) % 3 === 0) {
    dmg += 4;
  }
  if (combat.weak > 0) {
    dmg = Math.floor(dmg * 0.75);
  }
  if (enemy && enemy.vuln > 0) {
    dmg = Math.floor(dmg * 1.5);
    if (hasRelic(run.relics, 'scholar_lens')) {
      dmg += 2;
    }
  }
  return Math.max(0, dmg);
}

export function previewEnemyDamage(combat, enemy, rawDmg) {
  let dmg = rawDmg + (enemy.strength || 0);
  if (enemy.weak > 0) {
    dmg = Math.floor(dmg * 0.75);
  }
  if (combat.vuln > 0) {
    dmg = Math.floor(dmg * 1.5);
  }
  return Math.max(0, dmg);
}

function dealDamageToEnemy(run, combat, enemyIdx, amount, isDirect = false) {
  const enemy = combat.enemies[enemyIdx];
  if (!enemy || enemy.hp <= 0) return 0;
  let remaining = amount;
  if (!isDirect && enemy.block > 0) {
    const blocked = Math.min(enemy.block, remaining);
    enemy.block -= blocked;
    remaining -= blocked;
  }
  if (remaining > 0) {
    enemy.hp = Math.max(0, enemy.hp - remaining);
    run.stats.damageDealt += remaining;
    enemy.hitFlash = 1;
    enemy.shake = 1;
  }
  combat.events.push({
    type: 'damage',
    target: enemyIdx,
    amount: remaining,
    blocked: amount - remaining,
    direct: isDirect,
  });

  if (enemy.hp > 0 && enemy.id === 'codex_wyrm') {
    const newPhase = computeEnemyPhase(enemy);
    if (newPhase !== enemy.phase) {
      enemy.phase = newPhase;
      enemy.intent = computeEnemyIntent(enemy);
      combat.events.push({ type: 'phase', target: enemyIdx, phase: newPhase });
    }
  }
  if (enemy.hp <= 0) {
    combat.events.push({ type: 'enemyDead', target: enemyIdx });
  }
  return remaining;
}

function getLivingEnemyIndices(combat) {
  const out = [];
  for (let i = 0; i < combat.enemies.length; i++) {
    if (combat.enemies[i].hp > 0) out.push(i);
  }
  return out;
}

function checkCombatOutcome(run, combat) {
  if (run.hp <= 0) {
    run.hp = 0;
    combat.status = 'lost';
    run.screen = 'defeat';
    combat.events.push({ type: 'defeat' });
    return 'lost';
  }
  if (getLivingEnemyIndices(combat).length === 0) {
    combat.status = 'won';
    run.stats.combatsWon++;
    if (combat.roomType === 'elite') run.stats.elitesSlain++;
    if (hasRelic(run.relics, 'brass_lamp')) {
      run.hp = Math.min(run.maxHp, run.hp + 5);
    }
    combat.events.push({ type: 'victory' });
    if (combat.roomType === 'boss') {
      run.screen = 'victory';
    } else {
      const rRng = run.rng.fork(`reward_${run.floor}_${run.stats.combatsWon}`);
      const isElite = combat.roomType === 'elite';
      const gold = isElite ? rRng.int(36, 48) : rRng.int(18, 26);
      run.gold += gold;
      const relicId = isElite ? rollRelic(rRng, run.relics, true) : null;
      if (relicId) run.relics.push(relicId);
      run.reward = {
        gold,
        relicId,
        cards: rollRewardCards(rRng, 3, isElite),
        picked: false,
      };
      run.screen = 'reward';
    }
    return 'won';
  }
  // Ensure selectedTarget stays on a living enemy
  if (!combat.enemies[combat.selectedTarget] || combat.enemies[combat.selectedTarget].hp <= 0) {
    combat.selectedTarget = getLivingEnemyIndices(combat)[0] ?? 0;
  }
  return 'ongoing';
}

export function canKindle(combat, handIndex) {
  return (
    combat &&
    combat.status === 'ongoing' &&
    !combat.kindledThisTurn &&
    handIndex >= 0 &&
    handIndex < combat.hand.length
  );
}

export function kindleCard(run, handIndex) {
  const combat = run.combat;
  if (!canKindle(combat, handIndex)) return false;

  combat.events = [];
  const [card] = combat.hand.splice(handIndex, 1);
  combat.exhaustPile.push(card);
  combat.kindledThisTurn = true;
  combat.kindledCount++;
  combat.energy += 1;
  run.stats.cardsKindled++;

  combat.events.push({
    type: 'kindle',
    card,
    handIndex,
    energyGain: 1,
  });

  if (hasRelic(run.relics, 'charred_ribbon') && !combat.firstKindleUsed) {
    combat.firstKindleUsed = true;
    drawCards(combat, 1, true);
  }
  if (hasRelic(run.relics, 'ash_hourglass')) {
    combat.block += 4;
    combat.events.push({ type: 'block', target: 'player', amount: 4, source: 'Ash Hourglass' });
  }
  if (combat.powers.furnaceDmg > 0) {
    for (const idx of getLivingEnemyIndices(combat)) {
      dealDamageToEnemy(run, combat, idx, combat.powers.furnaceDmg, false);
      if (combat.enemies[idx].hp > 0 && combat.powers.furnaceBurn > 0) {
        combat.enemies[idx].burn += combat.powers.furnaceBurn;
        combat.events.push({ type: 'burn', target: idx, amount: combat.powers.furnaceBurn });
      }
    }
  }

  checkCombatOutcome(run, combat);
  return true;
}

export function canPlayCard(combat, handIndex) {
  if (!combat || combat.status !== 'ongoing') return false;
  const card = combat.hand[handIndex];
  if (!card) return false;
  return getCardCost(card) <= combat.energy;
}

export function playCard(run, handIndex, targetIndex = null) {
  const combat = run.combat;
  if (!canPlayCard(combat, handIndex)) return false;

  combat.events = [];
  const card = combat.hand[handIndex];
  const def = getCardDef(card.id);
  const v = getCardValues(card);
  const cost = getCardCost(card);

  // Resolve target
  const living = getLivingEnemyIndices(combat);
  if (!living.length) return false;
  let tIdx = targetIndex !== null ? targetIndex : combat.selectedTarget;
  if (!combat.enemies[tIdx] || combat.enemies[tIdx].hp <= 0) {
    tIdx = living[0];
  }
  combat.selectedTarget = tIdx;

  // Spend energy and remove from hand
  combat.energy -= cost;
  combat.hand.splice(handIndex, 1);
  combat.events.push({ type: 'playCard', card, target: tIdx });

  let gainedBlock = 0;

  // Compute attack damage
  if (def.type === 'attack') {
    let baseDmg = v.damage || 0;
    if (v.blockDamage) baseDmg += combat.block;
    if (v.kindledDamage && combat.kindledThisTurn) baseDmg += v.kindledDamage;
    if (v.perBurned) baseDmg += v.perBurned * combat.exhaustPile.length;
    if (v.perPlayed) baseDmg += v.perPlayed * combat.cardsPlayedThisTurn;

    const hits = v.hits || 1;
    const targets = def.target === 'all' ? getLivingEnemyIndices(combat) : [tIdx];
    for (let h = 0; h < hits; h++) {
      for (const idx of targets) {
        if (combat.enemies[idx].hp <= 0) continue;
        const finalDmg = calcPlayerAttackDamage(run, combat, baseDmg, combat.enemies[idx]);
        dealDamageToEnemy(run, combat, idx, finalDmg, false);
      }
    }
    combat.attacksPlayedThisTurn++;
  }

  // Block effects
  if (v.block) gainedBlock += v.block;
  if (v.kindledBlock && combat.kindledThisTurn) gainedBlock += v.kindledBlock;
  if (v.attackIntentBlock) {
    const intent = combat.enemies[tIdx]?.intent;
    if (intent && intent.damage) gainedBlock += v.attackIntentBlock;
  }
  if (v.doubleBlock) gainedBlock += combat.block;
  if (gainedBlock > 0) {
    combat.block += gainedBlock;
    combat.events.push({ type: 'block', target: 'player', amount: gainedBlock });
    if (combat.powers.thornsOnBlock > 0) {
      const alive = getLivingEnemyIndices(combat);
      if (alive.length) {
        const randIdx = combat.rng.pick(alive);
        dealDamageToEnemy(run, combat, randIdx, combat.powers.thornsOnBlock, false);
      }
    }
  }
  if (v.nextBlock) {
    combat.nextBlock += v.nextBlock;
  }

  // Status applications (Burn, Weak, Vulnerable, Double Burn)
  const statusTargets = def.target === 'all' ? getLivingEnemyIndices(combat) : [tIdx];
  for (const idx of statusTargets) {
    const enemy = combat.enemies[idx];
    if (!enemy || enemy.hp <= 0) continue;
    if (v.burn) {
      enemy.burn += v.burn;
      combat.events.push({ type: 'burn', target: idx, amount: v.burn });
    }
    if (v.doubleBurn && enemy.burn > 0) {
      const add = enemy.burn;
      enemy.burn += add;
      combat.events.push({ type: 'burn', target: idx, amount: add });
    }
    if (v.weak) {
      enemy.weak += v.weak;
      combat.events.push({ type: 'status', target: idx, status: 'weak', amount: v.weak });
    }
    if (v.vuln) {
      enemy.vuln += v.vuln;
      combat.events.push({ type: 'status', target: idx, status: 'vuln', amount: v.vuln });
    }
  }

  // Hand burn from Ember Draft
  if (v.burnRandomHand && combat.hand.length > 0) {
    const burnIdx = combat.rng.int(0, combat.hand.length - 1);
    const [burned] = combat.hand.splice(burnIdx, 1);
    combat.exhaustPile.push(burned);
    combat.events.push({ type: 'kindle', card: burned, handIndex: burnIdx, energyGain: v.energy || 0 });
  }

  // Energy gains
  if (v.energy) {
    combat.energy += v.energy;
    combat.events.push({ type: 'energy', amount: v.energy });
  }
  if (v.chainEnergy && combat.cardsPlayedThisTurn >= 2) {
    combat.energy += v.chainEnergy;
    combat.events.push({ type: 'energy', amount: v.chainEnergy });
  }

  // Draw effects
  if (v.draw) {
    drawCards(combat, v.draw, true);
  }
  if (v.drawPerPlayed) {
    const count = Math.min(3, combat.cardsPlayedThisTurn);
    if (count > 0) drawCards(combat, count, true);
  }

  // Power card passive registration
  if (def.type === 'power') {
    if (v.furnaceDmg) {
      combat.powers.furnaceDmg += v.furnaceDmg;
      combat.powers.furnaceBurn += v.furnaceBurn || 0;
    }
    if (v.endTurnBlock) combat.powers.endTurnBlock += v.endTurnBlock;
    if (v.thornsOnBlock) combat.powers.thornsOnBlock += v.thornsOnBlock;
    if (v.drawEnergyOnce) {
      combat.powers.drawEnergyOnce += v.drawEnergyOnce;
      combat.powers.drawBlockOnce += v.drawBlockOnce || 0;
    }
  }

  // Card destination: Power (removed for combat), Exhaust, or Discard
  if (def.type === 'power') {
    combat.events.push({ type: 'power', card });
  } else if (def.exhaust) {
    combat.exhaustPile.push(card);
  } else {
    combat.discardPile.push(card);
  }

  combat.cardsPlayedThisTurn++;
  combat.totalCardsPlayed++;
  run.stats.cardsPlayed++;

  // First Quill relic: every 4 cards played deals 5 damage to all enemies
  if (hasRelic(run.relics, 'first_quill') && combat.totalCardsPlayed % 4 === 0) {
    for (const idx of getLivingEnemyIndices(combat)) {
      dealDamageToEnemy(run, combat, idx, 5, false);
    }
  }

  checkCombatOutcome(run, combat);
  return true;
}

export function endPlayerTurn(run) {
  const combat = run.combat;
  if (!combat || combat.status !== 'ongoing') return false;

  combat.events = [];

  // End-of-turn powers
  if (combat.powers.endTurnBlock > 0) {
    combat.block += combat.powers.endTurnBlock;
    combat.events.push({ type: 'block', target: 'player', amount: combat.powers.endTurnBlock });
  }

  // Player Burn tick (hits block first, then HP, decrements by 1)
  if (combat.burn > 0) {
    let dmg = combat.burn;
    if (combat.block > 0) {
      const b = Math.min(combat.block, dmg);
      combat.block -= b;
      dmg -= b;
    }
    if (dmg > 0) {
      run.hp = Math.max(0, run.hp - dmg);
      combat.events.push({ type: 'playerDamage', amount: dmg, source: 'Burn' });
    }
    combat.burn = Math.max(0, combat.burn - 1);
  }

  // Discard remaining hand
  while (combat.hand.length > 0) {
    combat.discardPile.push(combat.hand.pop());
  }

  if (checkCombatOutcome(run, combat) !== 'ongoing') return true;

  // Enemy turn: clear enemy block, execute honest intent, then tick enemy Burn
  for (let i = 0; i < combat.enemies.length; i++) {
    const enemy = combat.enemies[i];
    if (enemy.hp <= 0) continue;

    enemy.block = 0;
    const intent = enemy.intent;

    if (intent.block) {
      enemy.block += intent.block;
      combat.events.push({ type: 'enemyBlock', target: i, amount: intent.block });
    }
    if (intent.strength) {
      enemy.strength += intent.strength;
      combat.events.push({ type: 'enemyBuff', target: i, amount: intent.strength });
    }
    if (intent.damage) {
      const hits = intent.hits || 1;
      for (let h = 0; h < hits; h++) {
        let dmg = previewEnemyDamage(combat, enemy, intent.damage);
        const blocked = Math.min(combat.block, dmg);
        combat.block -= blocked;
        dmg -= blocked;
        if (dmg > 0) {
          run.hp = Math.max(0, run.hp - dmg);
        }
        combat.events.push({ type: 'playerDamage', from: i, amount: dmg, blocked });
      }
    }
    if (intent.burn) {
      combat.burn += intent.burn;
      combat.events.push({ type: 'playerStatus', status: 'burn', amount: intent.burn });
    }
    if (intent.weak) {
      combat.weak += intent.weak;
      combat.events.push({ type: 'playerStatus', status: 'weak', amount: intent.weak });
    }
    if (intent.vuln) {
      combat.vuln += intent.vuln;
      combat.events.push({ type: 'playerStatus', status: 'vuln', amount: intent.vuln });
    }

    // Enemy Burn ticks directly against enemy HP and decreases by 1
    if (enemy.hp > 0 && enemy.burn > 0) {
      const bonus = hasRelic(run.relics, 'ember_monocle') ? 2 : 0;
      const burnDmg = enemy.burn + bonus;
      dealDamageToEnemy(run, combat, i, burnDmg, true);
      enemy.burn = Math.max(0, enemy.burn - 1);
    }

    // Decrement enemy debuffs and advance deterministic pattern
    if (enemy.weak > 0) enemy.weak--;
    if (enemy.vuln > 0) enemy.vuln--;
    enemy.turnIndex++;
    if (enemy.hp > 0) {
      enemy.intent = computeEnemyIntent(enemy);
    }

    if (checkCombatOutcome(run, combat) !== 'ongoing') return true;
  }

  // Decrement player debuffs after enemy attacks resolved
  if (combat.weak > 0) combat.weak--;
  if (combat.vuln > 0) combat.vuln--;

  // Start next player turn
  combat.turn++;
  combat.block = combat.nextBlock;
  combat.nextBlock = 0;
  if (combat.block === 0 && hasRelic(run.relics, 'wax_medallion')) {
    combat.block += 4;
    combat.events.push({ type: 'block', target: 'player', amount: 4, source: 'Wax Medallion' });
  }
  combat.energy = combat.maxEnergy;
  combat.kindledThisTurn = false;
  combat.cardsPlayedThisTurn = 0;
  combat.attacksPlayedThisTurn = 0;
  combat.extraDrawTriggered = false;
  drawCards(combat, CONSTANTS.BASE_DRAW, false);
  combat.events.push({ type: 'newTurn', turn: combat.turn });

  return true;
}

// ---- POST-COMBAT & NON-COMBAT ACTIONS ----

export function pickRewardCard(run, idx) {
  if (!run.reward || run.reward.picked) return false;
  const card = run.reward.cards[idx];
  if (!card) return false;
  run.deck.push(card);
  run.reward.picked = true;
  run.screen = 'map';
  return true;
}

export function skipRewardCard(run) {
  if (!run.reward) return false;
  run.reward.picked = true;
  run.screen = 'map';
  return true;
}

export function applyRestHeal(run) {
  if (run.screen !== 'rest') return false;
  const heal = Math.round(run.maxHp * CONSTANTS.REST_HEAL_RATIO);
  run.hp = Math.min(run.maxHp, run.hp + heal);
  run.screen = 'map';
  return heal;
}

export function applyRestUpgrade(run, cardUid) {
  if (run.screen !== 'rest') return false;
  const card = run.deck.find((c) => c.uid === cardUid && !c.upgraded);
  if (!card) return false;
  card.upgraded = true;
  run.screen = 'map';
  return true;
}

export function buyShopCard(run, idx) {
  if (run.screen !== 'shop' || !run.shop) return false;
  const item = run.shop.cards[idx];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.deck.push(item.card);
  return true;
}

export function buyShopRelic(run, idx) {
  if (run.screen !== 'shop' || !run.shop) return false;
  const item = run.shop.relics[idx];
  if (!item || item.sold || run.gold < item.price) return false;
  run.gold -= item.price;
  item.sold = true;
  run.relics.push(item.relicId);
  return true;
}

export function removeShopCard(run, cardUid) {
  if (run.screen !== 'shop' || !run.shop || run.shop.removedThisVisit) return false;
  if (run.gold < run.removeCost || run.deck.length <= 5) return false;
  const idx = run.deck.findIndex((c) => c.uid === cardUid);
  if (idx === -1) return false;
  run.gold -= run.removeCost;
  run.removeCost += CONSTANTS.REMOVE_COST_STEP;
  run.shop.removedThisVisit = true;
  run.deck.splice(idx, 1);
  return true;
}

export function leaveShop(run) {
  if (run.screen !== 'shop') return false;
  run.screen = 'map';
  return true;
}

export function leaveTreasure(run) {
  if (run.screen !== 'treasure') return false;
  run.screen = 'map';
  return true;
}

export function resolveEventChoice(run, choiceIdx) {
  if (run.screen !== 'event' || !run.event || run.event.resolved) return false;
  const choice = run.event.def.choices[choiceIdx];
  if (!choice) return false;
  if (choice.minGold && run.gold < choice.minGold) return false;

  const eff = choice.effect;
  const notes = [];
  const evRng = run.rng.fork(`ev_${run.floor}_${choiceIdx}`);

  if (eff.gold) {
    run.gold = Math.max(0, run.gold + eff.gold);
    notes.push(eff.gold > 0 ? `+${eff.gold} Gold` : `${eff.gold} Gold`);
  }
  if (eff.hpDelta) {
    run.hp = Math.max(1, Math.min(run.maxHp, run.hp + eff.hpDelta));
    notes.push(eff.hpDelta > 0 ? `Healed ${eff.hpDelta} HP` : `Lost ${Math.abs(eff.hpDelta)} HP`);
  }
  if (eff.gainUncommonCard) {
    const uncommons = CARD_POOL.filter((c) => c.rarity === 'uncommon');
    const pick = evRng.pick(uncommons);
    run.deck.push(createCardInstance(pick.id, false));
    notes.push(`Gained ${pick.name}`);
  }
  if (eff.upgradeRandom) {
    const pool = run.deck.filter((c) => !c.upgraded);
    if (pool.length) {
      const c = evRng.pick(pool);
      c.upgraded = true;
      notes.push(`Upgraded ${getCardDef(c.id).name}+`);
    }
  }
  if (eff.removeStarter) {
    const idx = run.deck.findIndex((c) => c.id === 'ink_strike' || c.id === 'paper_ward');
    if (idx !== -1) {
      const [removed] = run.deck.splice(idx, 1);
      notes.push(`Removed ${getCardDef(removed.id).name}`);
    }
  }
  if (eff.gainRelic) {
    const rel = rollRelic(evRng, run.relics, false);
    if (rel) {
      run.relics.push(rel);
      notes.push('Relic tempered!');
    }
  }

  run.event.resolved = true;
  run.event.outcomeText = notes.join(' • ');
  return true;
}

export function leaveEvent(run) {
  if (run.screen !== 'event') return false;
  run.screen = 'map';
  return true;
}
