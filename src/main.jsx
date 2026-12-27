import React, { Fragment, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { createPortal } from 'react-dom';
import '../layout.css';
import { changelogEntries } from './changelog';

const ADVENTURE_AREAS = ['field', 'cave', 'desert', 'peaks', 'forest', 'tower'];
const AREA_NAMES = { base: 'Home Base', field: 'Goblin Caves', cave: 'Rocky Pass', desert: 'Desert', peaks: 'Frozen Peaks', forest: 'Whispering Forest', tower: 'The Tower' };
const AREA_LEVELS = { field: 1, cave: 1, desert: 5, peaks: 7, forest: 9, tower: 10 };
const worldRoute = ['base', 'field', 'desert', 'peaks', 'forest', 'tower'];
function areaNeighbor(area, direction) {
  if (area === 'cave') return direction === 'right' ? 'base' : null;
  const index = worldRoute.indexOf(area);
  if (index < 0) return null;
  return worldRoute[index + (direction === 'right' ? 1 : -1)] || null;
}

function areaAccessMessage(game, area) {
  if (area === 'cave' && ((game.level || 1) < 5 || !game.tutorial?.renRockTalked)) return 'Reach level 5 and speak with Ren to unlock Rocky Pass.';
  if (area === 'tower' && !game.tutorial?.renTowerTalked) return 'Speak with Ren to unlock the Tower.';
  if ((game.level || 1) < (AREA_LEVELS[area] || 1)) return `Reach level ${AREA_LEVELS[area]} to enter ${AREA_NAMES[area]}.`;
  const tutorial = game.tutorial || {};
  if (area !== 'base' && !tutorial.skipped && !tutorial.overviewSeen && !tutorial.completed && (!tutorial.deckOpened || !tutorial.merchant || !tutorial.bought)) return 'Complete the deck and merchant guide steps first.';
  return '';
}
const random = (max) => Math.floor(Math.random() * max) + 1;
const shopCards = [
  { role: 'slash', value: 9, price: 70, rarity: 'uncommon' },
  { role: 'charge', value: 11, price: 60 },
  { role: 'jab', value: 4, price: 45 }, { role: 'bash', value: 5, price: 50 }, { role: 'nick', value: 3, price: 40 },
  { role: 'zap', value: 6, price: 50 }, { role: 'heal', value: 12, price: 55 }, { role: 'frost', value: 5, price: 70, rarity: 'uncommon' }, { role: 'spark', value: 2, price: 80, rarity: 'rare' },
  { role: 'fireball', value: 5, price: 60 },
  { role: 'soul', value: 6, price: 95, rarity: 'rare' }, { role: 'blk', value: 5, price: 45 },
  { role: 'str', value: 2, price: 55 },
  { role: 'rock_sling', value: 2, price: 75, rarity: 'uncommon' },
  { role: 'poison_breath', value: 2, price: 90, rarity: 'rare' },
  { role: 'lightning_cloud', value: 5, price: 175, rarity: 'epic' },
  { role: 'shadow_duo', value: 3, price: 200, rarity: 'legendary' },
  { role: 'focus', value: 1, price: 70, rarity: 'uncommon' },
  { role: 'triple_cut', value: 3, price: 75, rarity: 'uncommon' },
  { role: 'sweeping_blade', value: 5, price: 75, rarity: 'uncommon' },
  { role: 'blade_storm', value: 3, price: 95, rarity: 'rare' },
  { role: 'ember_shield', value: 15, price: 95, rarity: 'rare' },
  { role: 'spiral_orb', value: 15, price: 60 },
  { role: 'water_dance', value: 10, price: 95, rarity: 'rare' },
  { role: 'black_fist', value: 20, price: 180, rarity: 'epic' },
  { role: 'rubber_barrage', value: 4, hits: 4, price: 190, rarity: 'epic' },
  { role: 'quick_slash', value: 3, price: 50 },
  { role: 'twin_fang', value: 4, price: 55 },
  { role: 'decoy_log', value: 11, price: 75, rarity: 'uncommon' },
  { role: 'judgement_chain', value: 5, price: 185, rarity: 'epic' },
  { role: 'elastic_gum', value: 5, price: 95, rarity: 'rare' },
  { role: 'spark_palm', value: 7, price: 75, rarity: 'uncommon' },
  { role: 'beast_tails', value: 1, price: 200, rarity: 'legendary' },
  { role: 'sand_coffin', value: 12, price: 185, rarity: 'epic' },
];
const retiredCards = new Set(['parry', 'flurry', 'other', 'redraw', 'headbutt', 'stomp', 'erg']);
const specialCatalog = [
  { role: 'drill', name: 'Drill', icon: '🔩', description: 'Miner works 50% faster.', price: 160 },
  { role: 'clover', name: 'Four Leaf Clover', icon: '🍀', description: 'Triples miner luck.', price: 200 },
  { role: 'cart', name: 'Cart', icon: '🛒', description: 'Miner storage +20.', price: 240 },
  { role: 'dynamite', name: 'Dynamite', icon: '🧨', description: 'Miner finds twice as much ore.', price: 500 },
  { role: 'crate', name: 'Crate', icon: '📦', description: 'Farmer storage +10.', price: 120, target: 'farmer' },
  { role: 'sun_charm', name: 'Sun Charm', icon: '☀️', description: 'Farmer works 50% faster.', price: 250, target: 'farmer' },
  { role: 'compost', name: 'Compost', icon: '🌱', description: 'Farmer harvests twice as many crops.', price: 500, target: 'farmer' },
];
const rollSpecialStock = () => shuffle(specialCatalog.map(card => card.role)).slice(0, 4);
const specialInfo = role => specialCatalog.find(item => item.role === role);
function knownCardRoles(game, extra = []) {
  const miners = [game.miner, game.miner2, ...Object.values(game.extraMiners || {})];
  const owned = [...(game.cards || []), ...(game.specialCards || []), ...miners.flatMap(miner => miner?.specialSlots || []).filter(Boolean), ...(game.farmers || []).flatMap(farmer => farmer?.specialSlots || []).filter(Boolean), ...extra];
  return [...new Set([...(game.collectedCardRoles || []), ...owned.map(card => card.role).filter(Boolean)])];
}

const cardRarity = card => card.rarity || shopCards.find(item => item.role === card.role)?.rarity || specialInfo(card.role)?.rarity || 'common';
const rarityClass = card => `rarity-${cardRarity(card)}`;
const PACK_SPECIAL_CHANCE = .05;
const PACKS = { standard: { price: 150, min: 1, max: 3, odds: { common: 60, uncommon: 25, rare: 12, epic: 3 } }, premium: { price: 300, min: 3, max: 5, odds: { common: 40, uncommon: 30, rare: 20, epic: 8, legendary: 2 } } };
const PACK_RARITY_WEIGHTS = PACKS.premium.odds;
const specialLevel = card => Math.max(1, Math.floor(card?.level || 1));
const minerCard = (miner, role) => (miner?.specialSlots || []).find(card => card?.role === role);
const minerCardCount = (miner, role) => minerCard(miner, role) ? 1 : 0;
const minerDrillMultiplier = miner => { const card = minerCard(miner, 'drill'); return card ? Math.min(2, 1.5 + .05 * (specialLevel(card) - 1)) : 1; };
const minerYield = miner => { const card = minerCard(miner, 'dynamite'); return card ? Math.min(5, specialLevel(card) + 1) : 1; };
const specialMaxLevel = card => ['drill', 'sun_charm'].includes(card.role) ? 11 : ['compost', 'dynamite'].includes(card.role) ? 4 : null;
const minerCapacity = miner => { const card = minerCard(miner, 'cart'); return (miner?.capacity || 0) + (card ? 20 + 5 * (specialLevel(card) - 1) : 0); };
const specialCardDescription = card => card.role === 'crate' ? `Farmer storage +${10 + 5 * (specialLevel(card) - 1)}.` : card.role === 'sun_charm' ? `Farmer works ${Math.min(100, 50 + 5 * (specialLevel(card) - 1))}% faster.` : card.role === 'compost' ? `Farmer harvests ${Math.min(5, specialLevel(card) + 1)}× crops.` : card.role === 'dynamite' ? `Miner finds ${Math.min(5, specialLevel(card) + 1)}× ore.` : card.role === 'drill' ? `Miner works ${Math.min(100, 50 + 5 * (specialLevel(card) - 1))}% faster.` : card.role === 'cart' ? `Miner storage +${20 + 5 * (specialLevel(card) - 1)}.` : specialInfo(card.role)?.description || '';
const specialUpgradeCost = card => { const max = specialMaxLevel(card); if (specialLevel(card) >= 20 || (max && specialLevel(card) >= max)) return null; let cost = card.role === 'cart' || card.role === 'crate' ? 100 : card.role === 'drill' || card.role === 'sun_charm' ? 200 : ['compost', 'dynamite'].includes(card.role) ? 300 : null; if (cost === null) return null; for (let level = 1; level < specialLevel(card); level++) cost = Math.ceil(cost * 1.25); return specialLevel(card) >= 10 ? Math.ceil(cost * 2.5) : cost; };
const starterPrices = { punch: { value: 5, price: 40 }, kick: { value: 6, price: 45 } };
const CARD_PACK_PRICE = PACKS.standard.price;
const merchantCardAllowed = card => ['common', 'uncommon', 'rare', 'epic', 'legendary'].includes(cardRarity(card));
const rollMerchantStock = (random = Math.random) => { const ordinary = shopCards.filter(card => ['common', 'uncommon', 'rare'].includes(cardRarity(card))); const epic = shopCards.filter(card => cardRarity(card) === 'epic'); const legendary = shopCards.filter(card => cardRarity(card) === 'legendary'); return Array.from({ length: 4 }, (_, index) => { const roll = random(); const pool = roll < .001 ? legendary : roll < .051 ? epic : ordinary; return { ...pool[Math.floor(random() * pool.length)], stockId: `stock-${index}` }; }); };
const restoreMerchantStock = stock => stock.map((item, index) => { const card = shopCards.find(entry => entry.role === item.role && merchantCardAllowed(entry)); return card && { ...card, stockId: item.stockId ?? `stock-${index}` }; }).filter(Boolean);
const removeMerchantStock = (stock, item) => { const index = stock.findIndex(card => card.stockId === item.stockId); return index < 0 ? stock : stock.filter((_, i) => i !== index); };
const cardBuyPrice = card => {
  const base = shopCards.find(entry => entry.role === card.role) || starterPrices[card.role];
  if (!base) return 10;
  const factor = ['focus', 'other'].includes(card.role) ? 1 : Math.max(.2, card.value / base.value);
  const discount = ['common', 'uncommon', 'rare'].includes(cardRarity(card)) ? .6 : 1;
  return Math.max(5, Math.round(base.price * factor * discount / 5) * 5);
};
const merchantCardPrice = (card, game) => card.stockId === 'tutorial-slash' && !game.tutorial?.bought && !game.tutorial?.skipped ? 0 : shopPrice(game, cardBuyPrice(card));
const cardSellPrice = card => Math.floor(cardBuyPrice(card) / 2);
function purchaseMerchantCard(game, item) {
  const price = merchantCardPrice(item, game);
  if (!merchantCardAllowed(item) || game.gold < price || (item.stockId === 'tutorial-slash' && price !== 0)) return game;
  const card = { id: `${item.role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role: item.role, value: item.value, ...(item.hits ? { hits: item.hits } : {}), level: 1 };
  return { ...game, collectedCardRoles: knownCardRoles(game, [card]), gold: game.gold - price, tutorial: { ...game.tutorial, bought: game.tutorial?.bought || item.stockId === 'tutorial-slash' }, questProgress: { ...game.questProgress, cards: (game.questProgress?.cards || 0) + (price > 0 ? 1 : 0) }, cards: [...game.cards, card], draw: [...game.draw, card] };
}
function defaultTheme() { try { return localStorage.getItem('grimdraw-theme') === 'light' ? 'light' : 'dark'; } catch { return 'dark'; } }
const defaultCharacter = { name: 'bro', skin: '#e3bd93', shirt: '#6f9ec8', hasShirt: false };
const defaultControls = { a: 'a', d: 'd', w: 'w', s: 's', e: 'e', shift: 'shift' };
const controlLabels = { a: 'Move left', d: 'Move right', w: 'Jump', s: 'Crouch', e: 'Interact', shift: 'Sprint' };
const keyLabel = key => key === ' ' ? 'Space' : key === 'shift' ? 'Shift' : key.toUpperCase();
const enemyMoves = [
  { id: 'rend', name: 'Rending Slash', icon: '🪓', hits: 1, factor: 1 },
  { id: 'claw', name: 'Claw', icon: '🐾', hits: 2, factor: .55 },
  { id: 'stomp', name: 'Stomp', icon: '🦶', hits: 1, factor: 1.25 },
  { id: 'bite', name: 'Bite', icon: '🦷', hits: 1, factor: .9 },
];
const desertEnemyMoves = {
  scorpion: [
    { id: 'desert_sting', name: 'Dune Sting', icon: '🦂', hits: 1, factor: 1.4 },
    { id: 'desert_pincers', name: 'Pincer Crush', icon: '🦀', hits: 2, factor: .8 },
  ],
  mummy: [
    { id: 'desert_wrap', name: 'Ancient Grasp', icon: '🧟', hits: 1, factor: 1.45 },
    { id: 'desert_curse', name: 'Tomb Curse', icon: '🏺', hits: 2, factor: .75 },
  ],
  sandworm: [
    { id: 'desert_maw', name: 'Dune Devour', icon: '🪱', hits: 1, factor: 1.8 },
    { id: 'desert_burrow', name: 'Sandquake', icon: '🪨', hits: 2, factor: .95 },
  ],
};
const towerEnemyMoves = { tower_guard: [{ id: 'tower_thrust', name: 'Sentinel Thrust', icon: '🗡️', hits: 1, factor: 1.1 }, { id: 'tower_jab', name: 'Jab', icon: '👊', hits: 1, factor: .85 }, { id: 'tower_sweep', name: 'Halberd Sweep', icon: '⚔️', hits: 2, factor: .58 }], tower_knight: [{ id: 'tower_cleave', name: 'Royal Cleave', icon: '⚔️', hits: 1, factor: 1.3 }, { id: 'tower_slash', name: 'Slash', icon: '⚔️', hits: 1, factor: 1 }, { id: 'tower_barrage', name: 'Knight Barrage', icon: '⚔️', hits: 3, factor: .45 }] };
function rollEnemyMove(power, type, area) {
  const pool = area === 'tower' ? towerEnemyMoves[type] || enemyMoves : area === 'desert' ? desertEnemyMoves[type] || enemyMoves : enemyMoves;
  const move = pool[Math.floor(Math.random() * pool.length)];
  const originalDamage = Math.max(1, Math.round((power + Math.floor(Math.random() * 6)) * move.factor));
  return { ...move, damage: ['desert', 'peaks', 'forest'].includes(area) ? Math.max(1, Math.round(originalDamage * .6)) : originalDamage };
}

function advanceCaveMiner(current, full, center = 50) {
  if (!current) return full ? { x: 101, phase: 'hidden', moving: false } : { x: center, phase: 'working', target: null, pause: 0, moving: false };
  if (full) {
    if (current.phase === 'hidden') return current;
    const x = Math.min(101, current.x + .55);
    return { ...current, x, phase: x >= 101 ? 'hidden' : 'leaving', moving: x < 101, facing: 'right' };
  }
  const worker = current.phase === 'hidden' || current.phase === 'leaving' ? { x: center, phase: 'working', target: null, pause: 0, moving: false } : current;
  if (worker.pause > 0) return { ...worker, pause: worker.pause - 1, moving: false };
  if (worker.target == null || Math.abs(worker.target - worker.x) < .03) return { ...worker, target: center - 2 + Math.random() * 4, pause: 5 + Math.floor(Math.random() * 13), moving: false, phase: 'working' };
  const delta = worker.target - worker.x;
  return { ...worker, x: worker.x + Math.sign(delta) * Math.min(Math.abs(delta), .07), moving: true, facing: delta < 0 ? 'left' : 'right', phase: 'working' };
}
function advanceCampMiner(current, center = 17) {
  if (current.phase === 'entering') {
    const x = Math.min(center, current.x + .55);
    return x >= center ? { ...current, x, phase: 'waiting', moving: false, pause: 8, facing: 'right' } : { ...current, x, moving: true, facing: 'right' };
  }
  if (current.phase === 'leaving') {
    const x = Math.max(-5, current.x - .55);
    return x <= -5 ? { ...current, x, phase: 'hidden', moving: false, facing: 'left' } : { ...current, x, moving: true, facing: 'left' };
  }
  if (current.phase !== 'waiting') return current;
  if (current.pause > 0) return { ...current, pause: current.pause - 1, moving: false };
  if (current.target == null || Math.abs(current.target - current.x) < .03) return { ...current, target: center - 2 + Math.random() * 4, pause: 6 + Math.floor(Math.random() * 13), moving: false };
  const distance = current.target - current.x;
  return { ...current, x: current.x + Math.sign(distance) * Math.min(Math.abs(distance), .07), moving: true, facing: distance < 0 ? 'left' : 'right' };
}
function moveAreaEnemy(enemy, { area, playerX, closestId, canChase }) {
  if (area === 'cave' && enemy.type === 'golem') return enemy.moving ? { ...enemy, moving: false } : enemy;
  const distance = playerX - enemy.x;
  const chasing = enemy.id === closestId && canChase && Math.abs(distance) < 14;
  const direction = enemy.x <= 16 ? 1 : enemy.x >= 91 ? -1 : enemy.direction;
  const speed = enemy.type === 'skeleton' ? 1.25 : 1;
  const step = chasing ? Math.sign(distance) * Math.min(Math.abs(distance), .48 * speed) : direction * .18 * speed;
  const x = Math.max(10, Math.min(92, enemy.x + step));
  return { ...enemy, direction, facing: x < enemy.x ? 'left' : x > enemy.x ? 'right' : enemy.facing, moving: x !== enemy.x, x };
}
const npcIdleLines = ['Nice day, isn’t it?', 'Need something?', 'Hello there!', 'Taking a break?', 'Stay safe out there.', 'Good to see you.'];
function NpcEye({ x, playerX, facing = 'right', brow = '#513b32', playerMoving = false, busy = false, worker = false }) {
  const near = Math.abs(playerX - x) <= 5;
  const [staring, setStaring] = useState(false);
  useEffect(() => { setStaring(false); if (!near || busy) return; const timer = setTimeout(() => setStaring(true), 2000); return () => clearTimeout(timer); }, [near, busy]);
  const direction = staring ? (playerX < x ? 'left' : 'right') : facing;
  const [line, setLine] = useState(null);
  useEffect(() => {
    setLine(null);
    if (!near || playerMoving || busy) return;
    let interval;
    const timer = setTimeout(() => { setLine(npcIdleLines[Math.floor(Math.random() * npcIdleLines.length)]); interval = setInterval(() => setLine(npcIdleLines[Math.floor(Math.random() * npcIdleLines.length)]), 9000); }, 5000);
    return () => { clearTimeout(timer); clearInterval(interval); };
  }, [near, playerMoving, busy]);
  return <><span className={`ren-eye ren-eye-${direction} ${staring ? 'npc-eye-looking' : worker ? 'npc-eye-ground' : 'npc-eye-idle'}`} style={{ '--brow-color': brow }} aria-hidden="true" />{line && near && !playerMoving && !busy && <span className="npc-idle-bubble" key={line}>{line}</span>}</>;
}
function PlayerEye({ game, facing = 'right' }) {
  return <span className={`ren-eye player-eye ren-eye-${facing}`} style={{ '--npc-skin': game.character?.skin || defaultCharacter.skin, '--brow-color': game.character?.eyebrowColor || '#181519', '--pupil-color': game.character?.eyeColor || '#181519' }} aria-hidden="true" />;
}
const npcProximity = new Map();
function pauseNearPlayer(state, playerX, id) {
  if (!state || !Number.isFinite(state.x) || Math.abs(state.x - playerX) > 5 || state.phase === 'hidden') { npcProximity.delete(id); return null; }
  if (!npcProximity.has(id)) npcProximity.set(id, Date.now());
  if (Date.now() - npcProximity.get(id) < 2000) return null;
  const facing = playerX < state.x ? 'left' : 'right';
  return { ...state, moving: false, facing, direction: facing };
}
function EnemyFigure() { return <><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></>; }
function PixelGlyph({ symbol, size = 20 }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.setTransform(size / 20, 0, 0, size / 20, 0, 0);
    ctx.clearRect(0, 0, 20, 20);
    ctx.font = '16px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 10, 11, 19);
  }, [symbol, size]);
  return <canvas className="pixel-glyph" ref={ref} width={size} height={size} aria-hidden="true" />;
}
function EnemyMoveIcon({ move }) {
  if (move.icon === '🌪️') move = { ...move, icon: '⚔️' };
  return ['tower_thrust', 'tower_sweep', 'tower_cleave'].includes(move.id) ? <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#344352" d="M2 13h3v-2h2V9h2V7h2V5h2V2h2v5h-2v2h-2v2H9v2H7v2H4v1H1v-2z"/><path fill="#d5e5ee" d="M5 12h2v-2h2V8h2V6h2V3h1v3h-2v2h-2v2H8v2H6v2H4v-1z"/><path fill="#e3b65d" d="M2 10h2v1h2v2H4v2H2v-2H1v-2h1z"/>{move.id === 'tower_cleave' && <path fill="#e9aa55" d="M1 4h3v1H1zm2-2h4v1H3zm0 4h2v1H3z"/>}{move.id === 'tower_sweep' && <path fill="#8ed6ed" d="M1 6h3v1H1zm0 2h4v1H1z"/>}</svg> : <PixelGlyph symbol={move.icon} />;
}
function EnemyCard({ move }) {
  return <><span className="enemy-card-mark">☠</span><span className="card-title">{move.name}</span><span className="card-art"><EnemyMoveIcon move={move} /></span><span className="card-description">{move.hits > 1 ? `${move.damage} damage × ${move.hits}` : `Deal ${move.damage} damage`}</span></>;
}

function EnemyAttackAnimation({ move, hit = 0, exiting = false, enemyIndex = 0 }) {
  const artRef = useRef(null);
  const animationRef = useRef(null);
  useLayoutEffect(() => {
    const card = document.querySelector(`[data-enemy-index="${enemyIndex}"] .group-intent-card`);
    const target = animationRef.current;
    if (!card || !target) return;
    const origin = card.getBoundingClientRect(), dest = target.getBoundingClientRect();
    target.style.setProperty('--intent-x', `${origin.left + origin.width / 2 - (dest.left + dest.width / 2)}px`);
    target.style.setProperty('--intent-y', `${origin.top + origin.height / 2 - (dest.top + dest.height / 2)}px`);
  }, [enemyIndex]);
  useEffect(() => {
    if (!hit || !artRef.current?.animate || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const animation = artRef.current.animate([
      { transform: 'translate(0, 0) rotate(0)' },
      { transform: 'translate(5px, -3px) rotate(12deg)' },
      { transform: 'translate(-14px, 4px) rotate(-22deg)' },
      { transform: 'translate(4px, -2px) rotate(8deg)' },
      { transform: 'translate(0, 0) rotate(0)' },
    ], { duration: 480, easing: 'steps(5, end)' });
    return () => animation.cancel();
  }, [hit]);
  return <div ref={animationRef} className={`enemy-card-animation ${exiting ? 'is-exiting' : 'is-entering'}`} role="status" aria-label={`Enemy uses ${move.name}`}><span className="enemy-action-icon"><span ref={artRef} className="enemy-action-art" data-hit={hit}><EnemyMoveIcon move={move} /></span>{hit > 0 && <span key={hit} className="enemy-attack-hit-effect" aria-hidden="true">✦</span>}</span></div>;
}

const gearCatalog = [
  { id: 'helmet', name: 'Iron Helmet', icon: '🪖', slot: 'Helmet', block: 1, price: 30 },
  { id: 'chest', name: 'Iron Chestplate', icon: '🥋', slot: 'Chest', block: 2, price: 45 },
  { id: 'legs', name: 'Iron Legguards', icon: '👖', slot: 'Legs', block: 1, price: 30 },
  ...['copper', 'gold', 'diamond'].flatMap((material, rank) => ['Helmet', 'Chest', 'Legs'].map(slot => ({ id: `${material}_${slot.toLowerCase()}`, name: `${material[0].toUpperCase() + material.slice(1)} ${slot === 'Chest' ? 'Chestplate' : slot === 'Legs' ? 'Legguards' : 'Helmet'}`, slot, material, block: (slot === 'Chest' ? 2 : 1) + rank, price: [25, 80, 150][rank] + (slot === 'Chest' ? 15 : 0) }))),
  { id: 'relic', name: 'Amber Relic', slot: 'Relic', price: 370, effects: { amber: 1 }, description: 'Card attack and block +25%.' },
  { id: 'blood_ring', name: 'Blood Ring', slot: 'Relic', price: 330, description: 'Heal 10% of maximum health each turn.' },
  { id: 'battery', name: 'Old Battery', slot: 'Relic', price: 700, description: '+2 energy each turn.' },
  { id: 'lucky_coin', name: 'Lucky Coin', slot: 'Relic', price: 800, description: 'Gain 50% more fight gold.' },
  { id: 'snake_fang', name: 'Snake Fang', slot: 'Relic', price: 270, description: 'Each damaging card hit has a 50% chance to poison.' },
  { id: 'pet_satchel', name: 'Pet Satchel', slot: 'Relic', price: 600, effects: { pet_satchel: 1 }, description: '+3 pet collection capacity.' },
  { id: 'scholars_deck', name: "Scholar's Deck", slot: 'Relic', price: 450, effects: { scholars_deck: 1 }, description: 'Draw 2 extra cards each turn.' },
  { id: 'warm_nest', name: 'Warm Nest', slot: 'Relic', price: 200, effects: { warm_nest: 1 }, description: 'Eggs incubate 50% faster while equipped.' },
  { id: 'vest', name: 'Guardian Vest', slot: 'Relic', price: 350, effects: { vest: 1 }, description: 'Enemy attacks deal 25% less damage.' },
  { id: 'widows_ring', name: "Widow's Ring", slot: 'Relic', price: 600, effects: { widows_ring: 1 }, description: 'Card attacks deal 50% more damage below 40% health.' },
  { id: 'silk_purse', name: 'Silk Purse', slot: 'Relic', price: 1000, effects: { silk_purse: 1 }, description: 'Merchant and pet keeper prices are 20% lower.' },
].map(item => item.slot === 'Relic' ? item : { ...item, material: item.material || 'iron', block: 0, reduction: ({ copper: 5, iron: 8, gold: 12, diamond: 15 })[item.material || 'iron'], description: `Reduce enemy attack damage by ${{ copper: 5, iron: 8, gold: 12, diamond: 15 }[item.material || 'iron']}%.` });
const cropCatalog = [
  { id: 'wheat', name: 'Wheat', value: 18, color: '#d9b45b' },
  { id: 'carrot', name: 'Carrot', value: 30, color: '#e98b39' },
  { id: 'pumpkin', name: 'Pumpkin', value: 53, color: '#df7734' },
];
const junkCatalog = [
  { id: 'bent_coin', name: 'Bent Coin', icon: '🔩', value: 8 },
  { id: 'old_boot', name: 'Worn Boot', icon: '🥾', value: 12 },
  { id: 'rusty_cog', name: 'Rusty Cog', icon: '⚙️', value: 18 },
  { id: 'odd_gem', name: 'Chipped Gem', icon: '💠', value: 25 },
  { id: 'copper_ore', name: 'Copper Ore', icon: '🪨', value: 15 },
  { id: 'iron_ore', name: 'Iron Ore', icon: '⚙️', value: 30 },
  { id: 'gold_ore', name: 'Gold Ore', icon: '✨', value: 55 },
  { id: 'diamond_ore', name: 'Diamond', icon: '💎', value: 120 },
];
const oreIds = new Set(['copper_ore', 'iron_ore', 'gold_ore', 'diamond_ore']);
function sellVendorItem(game, index, vendor) {
  if (!Number.isInteger(index) || index < 0 || index >= game.backpack.length) return game;
  const item = inventoryItem(game.backpack[index], game);
  if (!item || item.kind !== 'junk' || (vendor === 'blacksmith' ? !oreIds.has(item.id) : vendor === 'merchant' ? oreIds.has(item.id) : true)) return game;
  return { ...game, gold: game.gold + item.value, backpack: game.backpack.filter((_, i) => i !== index) };
}
function sellAllVendorItems(game, vendor) {
  if (!['merchant', 'blacksmith'].includes(vendor)) return game;
  let value = 0;
  const backpack = game.backpack.filter(type => { const item = inventoryItem(type, game); const eligible = item?.kind === 'junk' && (vendor === 'blacksmith' ? oreIds.has(item.id) : !oreIds.has(item.id)); if (eligible) value += item.value; return !eligible; });
  return value ? { ...game, gold: game.gold + value, backpack } : game;
}
const chestGoldReward = (game, chest) => Math.round(chest.gold * (1 + .1 * Math.max(0, (game.skills?.gold || 0) - 1)));
function awardChest(game, chest, egg = null) {
  return { ...game, gold: game.gold + chestGoldReward(game, chest), questProgress: { ...game.questProgress, chests: (game.questProgress?.chests || 0) + 1 }, eggs: egg ? [...game.eggs, egg] : game.eggs };
}
function inventoryItem(type, game) {
  if (type?.startsWith('crop:')) { const crop = cropCatalog.find(item => item.id === type.slice(5)); return crop && { ...crop, kind: 'crop', description: `Sell to Lily for ${crop.value} gold.` }; }
  if (type?.startsWith('gear:')) { const item = gearById(game, type.slice(5)); return item && { ...item, kind: 'gear', description: item.slot === 'Relic' ? relicDescription(item) : item.description || `${item.slot} · ${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}` }; }
  if (type?.startsWith('junk:')) { const item = junkCatalog.find(entry => entry.id === type.slice(5)); return item && { ...item, kind: 'junk', description: `Sell to the ${oreIds.has(item.id) ? 'blacksmith' : 'merchant'} for ${item.value} gold.` }; }
  return null;
}
function trashInventoryItem(game, target) {
  if (!target) return game;
  if (target.kind === 'egg') {
    const egg = game.eggs[target.index];
    if (!egg || egg.id !== target.id) return game;
    return { ...game, eggs: game.eggs.filter((_, index) => index !== target.index) };
  }
  const entry = game.backpack[target.index];
  if (entry !== target.entry) return game;
  const backpack = game.backpack.filter((_, index) => index !== target.index);
  if (!entry.startsWith('gear:')) return { ...game, backpack };
  const id = entry.slice(5);
  if (game.equipment.includes(id)) return game;
  return { ...game, backpack, ownedGear: game.ownedGear.filter(gearId => gearId !== id), fusedRelics: (game.fusedRelics || []).filter(item => item.id !== id) };
}
const enemyColors = { goblin: '#69b44b', skeleton: '#a1cb86', spider: '#a160ba', golem: '#918b80', rockling: '#a0917b', scorpion: '#c58344', mummy: '#d6c69c', sandworm: '#bf854f', icegolem: '#80bed0', penguin: '#506c80', yeti: '#d7e7ed', jester: '#aa5875', werewolf: '#80657e', mossgolem: '#627e54', tower_guard: '#9aa5b2', tower_knight: '#7486a2' };
function createEnemies(area = 'field', playerLevel = 1) {
  const typesByArea = {
    tower: [{ name: 'Tower Guard', type: 'tower_guard', level: 20, scale: 1.05 }, { name: 'Tower Knight', type: 'tower_knight', level: 20, scale: 1.2 }, { name: 'Tower Guard', type: 'tower_guard', level: 20, scale: 1.05 }],
    field: [{ name: 'Goblin', type: 'goblin', level: 1, scale: .85 }, { name: 'Skeleton', type: 'skeleton', level: 1, scale: 1 }, { name: 'Spider', type: 'spider', level: 1, scale: 1.1 }],
    cave: [{ name: 'Stone Golem', type: 'golem', scale: 1.15 }, { name: 'Rockling', type: 'rockling', scale: .85 }],
    desert: [{ name: 'Scorpion', type: 'scorpion', level: 8, scale: 1 }, { name: 'Mummy', type: 'mummy', level: 7, scale: 1 }, { name: 'Sand Worm', type: 'sandworm', level: 10, scale: 1.6 }],
    peaks: [{ name: 'Ice Golem', type: 'icegolem', level: 12, scale: 1.2 }, { name: 'Penguin Knight', type: 'penguin', level: 10, scale: .9 }, { name: 'Yeti', type: 'yeti', level: 15, scale: 1.6, elite: true }],
    forest: [{ name: 'Cursed Jester', type: 'jester', level: 18, scale: 1 }, { name: 'Werewolf', type: 'werewolf', level: 17, scale: 1.2 }, { name: 'Moss Golem', type: 'mossgolem', level: 20, scale: 1.5, elite: true }],
  };
  const types = typesByArea[area] || typesByArea.field;
  const selected = area === 'tower' ? types : ['desert', 'peaks', 'forest'].includes(area) ? [...shuffle(types), ...Array.from({ length: 2 }, () => types[Math.floor(Math.random() * types.length)])] : Array.from({ length: area === 'cave' ? 3 : 5 + Math.floor(Math.random() * 2) }, () => types[Math.floor(Math.random() * types.length)]);
  return selected.map((type, index) => {
    const x = 23 + index * (62 / (selected.length - 1)) + (Math.random() - .5) * 8;
    return { ...type, color: enemyColors[type.type], id: index, level: type.level ?? playerLevel + 2 + Math.floor(Math.random() * 2), x, spawnX: x, direction: Math.random() < .5 ? -1 : 1, scale: type.scale * (.9 + Math.random() * .2) };
  });
}
function createTowerFloor(floor = 1, playerLevel = 1) {
  const base = createEnemies('tower', playerLevel);
  const enemies = floor > 1 ? [...base, { ...base[0], id: 3, x: 68, spawnX: 68 }] : base;
  return { roster: enemies.map(enemy => ({ ...enemy, level: 19 + floor })), defeatedUntil: {}, rosterVersion: 2, towerFloorVersion: 1, floor };
}
function towerFloorCleared(area) {
  return !!(area?.towerFloorVersion && area.roster?.length && area.roster.every(enemy => area.defeatedUntil?.[enemy.id] != null));
}
function expandAreaRoster(areaId, area, playerLevel, rockyCleared = false) {
  if (!area) return area;
  const roster = Array.isArray(area.roster) ? area.roster : [];
  if (areaId === 'cave') {
    if (!roster.length || rockyCleared) return area.rosterVersion >= 2 ? area : { ...area, rosterVersion: 2 };
    if (roster.length > 3) {
      const kept = roster.slice(0, 3);
      // Keep some undefeated opposition when older saves had already killed the first three.
      if (kept.every(enemy => area.defeatedUntil?.[enemy.id] != null)) {
        const remaining = roster.find(enemy => area.defeatedUntil?.[enemy.id] == null);
        if (remaining) kept[2] = remaining;
      }
      return { ...area, roster: kept, rosterVersion: 2 };
    }
    if (area.rosterVersion >= 2) return area;
    let nextId = Math.max(-1, ...roster.map(enemy => Number.isFinite(enemy.id) ? enemy.id : -1)) + 1;
    const extras = createEnemies(areaId, playerLevel).slice(0, 3 - roster.length).map(enemy => ({ ...enemy, id: nextId++ }));
    return { ...area, roster: [...roster, ...extras], rosterVersion: 2 };
  }
  if (area.rosterVersion >= 2) return area;
  if (!roster.length) return { ...area, rosterVersion: 2 };
  let nextId = Math.max(-1, ...roster.map(enemy => Number.isFinite(enemy.id) ? enemy.id : -1)) + 1;
  const extras = createEnemies(areaId, playerLevel).slice(-2).map(enemy => ({ ...enemy, id: nextId++ }));
  return { ...area, roster: [...roster, ...extras], rosterVersion: 2 };
}
const CHEST_INTERVAL = 10 * 60 * 1000;
function createChests(area = 'field', random = Math.random, count = 1 + Math.floor(random() * 3)) {
  if (area === 'tower' || !ADVENTURE_AREAS.includes(area)) return [];
  return Array.from({ length: Math.min(3, Math.max(1, count)) }, (_, index) => {
    const roll = random();
    if (roll >= .06) return null;
    const rare = roll < .01;
    return { id: `${area}-${index}`, x: 18 + Math.floor(random() * 69), ...(area === 'cave' ? { direction: 'left' } : {}), rare, gold: (rare ? 60 : 12) + Math.floor(random() * (rare ? 31 : 16)), opened: false };
  }).filter(Boolean);
}
function updateChestArea(area, state, now = Date.now(), random = Math.random) {
  if (area === 'tower') return state || { capacity: 1, chests: [{ id: 'tower-reward', x: 81, gold: 150 + Math.floor(random() * 101), rare: true, opened: false }], nextRollAt: null };
  if (!ADVENTURE_AREAS.includes(area)) return { capacity: 0, chests: [], nextRollAt: null };
  if (!state) { const capacity = 1 + Math.floor(random() * 3); return { capacity, chests: createChests(area, random, capacity), nextRollAt: now + CHEST_INTERVAL }; }
  let { capacity = 3, chests = [], nextRollAt = now + CHEST_INTERVAL } = state;
  capacity = Math.max(1, Math.min(3, capacity));
  while (nextRollAt <= now) {
    const occupied = new Set(chests.filter(chest => !chest.opened).map(chest => chest.id));
    const rolled = createChests(area, random, capacity);
    chests = [...chests.filter(chest => !chest.opened), ...rolled.filter(chest => !occupied.has(chest.id))];
    nextRollAt += CHEST_INTERVAL;
  }
  return { capacity, chests, nextRollAt };
}
function enemiesGuarding(chest, enemies, area) {
  if (area === 'tower') return enemies.length;
  return enemies.filter(enemy => chest.direction === 'left' ? (enemy.spawnX ?? enemy.x) > chest.x : (enemy.spawnX ?? enemy.x) < chest.x).length;
}
const petNames = {
  common: ['Moss', 'Pebble', 'Pip', 'Clover', 'Twig', 'Biscuit', 'Dewdrop', 'Puddle', 'Soot', 'Acorn'],
  uncommon: ['Fern', 'Flint', 'Wisp', 'Mallow', 'Bramble', 'Cinder', 'Dapple', 'Poppy', 'Sprig', 'Dusk'],
  rare: ['Ember', 'Nimbus', 'Rune', 'Echo', 'Thistle', 'Fable', 'Glint', 'Rook', 'Lumen', 'Zephyr'],
  epic: ['Nyx', 'Quartz', 'Mistral', 'Sable', 'Violet', 'Comet', 'Hollow', 'Orchid', 'Tempest', 'Runeheart'],
  legendary: ['Solstice', 'Aether', 'Vesper', 'Aurora', 'Drakon', 'Mythos', 'Celestia', 'Eclipse', 'Arcadia', 'Starfall'],
  mythical: ['Astralyn', 'Chronos', 'Everflame'],
};
const petIcons = ['🦊', '🐢', '🐱', '🐸', '🐦', '🐺', '🦉', '🐉', '🐰', '🦎'];
const petTraitKeys = ['attack', 'block', 'heal', 'stunChance', 'weakenPercent', 'turnGold', 'drain', 'energyChance', 'drawChance', 'xpPercent', 'attackPercent'];
const chanceTraitKeys = ['stunChance', 'energyChance', 'drawChance'];
function capPetChanceTraits(pet) {
  if (!pet || !chanceTraitKeys.some(key => (pet[key] || 0) > 50)) return pet;
  return { ...pet, ...Object.fromEntries(chanceTraitKeys.filter(key => (pet[key] || 0) > 50).map(key => [key, 50])) };
}
function capSavedPetChances(game) {
  let changed = false;
  const pets = (game.pets || []).map(pet => { const next = capPetChanceTraits(pet); changed ||= next !== pet; return next; });
  const eggs = (game.eggs || []).map(egg => {
    if (!egg || typeof egg !== 'object' || !egg.offspring) return egg;
    const offspring = capPetChanceTraits(egg.offspring);
    if (offspring === egg.offspring) return egg;
    changed = true;
    return { ...egg, offspring };
  });
  return changed ? { ...game, pets, eggs } : game;
}
const petTraitValues = {
  common: { attack: 2, block: 2, heal: 2, stunChance: 10, weakenPercent: 5, turnGold: 1, drain: 3, energyChance: 10, drawChance: 25, xpPercent: 10, attackPercent: 20 },
  uncommon: { attack: 3, block: 3, heal: 2, stunChance: 12, weakenPercent: 6, turnGold: 1, drain: 3, energyChance: 12, drawChance: 28, xpPercent: 12, attackPercent: 22 },
  rare: { attack: 4, block: 4, heal: 3, stunChance: 15, weakenPercent: 8, turnGold: 2, drain: 4, energyChance: 15, drawChance: 30, xpPercent: 15, attackPercent: 25 },
  epic: { attack: 6, block: 6, heal: 4, stunChance: 18, weakenPercent: 10, turnGold: 3, drain: 5, energyChance: 18, drawChance: 35, xpPercent: 18, attackPercent: 28 },
  legendary: { attack: 8, block: 8, heal: 5, stunChance: 20, weakenPercent: 12, turnGold: 3, drain: 6, energyChance: 20, drawChance: 40, xpPercent: 20, attackPercent: 30 },
  mythical: { attack: 10, block: 10, heal: 7, stunChance: 25, weakenPercent: 15, turnGold: 5, drain: 8, energyChance: 25, drawChance: 50, xpPercent: 25, attackPercent: 40 },
};
const petTraitWeights = {
  common: [12, 12, 10, 6, 6, 8, 7, 6, 7, 6, 6],
  uncommon: [12, 12, 10, 7, 7, 8, 8, 7, 8, 7, 7],
  rare: [12, 12, 10, 8, 8, 8, 8, 8, 9, 8, 8],
  epic: [12, 12, 10, 9, 9, 8, 9, 9, 10, 9, 9],
  legendary: [12, 12, 10, 10, 10, 8, 10, 10, 11, 10, 10],
  mythical: [12, 12, 10, 10, 10, 8, 10, 10, 12, 10, 10],
};
function rollPetTrait(rarity, available, random = Math.random) {
  const weights = petTraitWeights[rarity] || petTraitWeights.common;
  const total = available.reduce((sum, key) => sum + weights[petTraitKeys.indexOf(key)], 0);
  let roll = random() * total;
  return available.find(key => (roll -= weights[petTraitKeys.indexOf(key)]) < 0) || available.at(-1);
}
const petCatalog = Object.entries(petNames).flatMap(([rarity, names]) => names.map((name, index) => ({ id: `${rarity}-${index}`, name, rarity, icon: petIcons[index], randomTrait: true })));

// Appearance is derived from the pet's identity, so older saves gain an appearance
// without changing their stats or requiring a save migration.
function petAppearance(pet) {
  if (pet?.appearance) {
    const appearance = pet.appearance;
    // Preserve existing saved colors and recover both parent colors from older mixes.
    const colors = appearance.colors?.length ? appearance.colors : appearance.mixed
      ? [appearance.inherited ?? appearance.primary, appearance.accent ?? appearance.primary]
      : [appearance.primary];
    return { ...appearance, colors };
  }
  if (pet?.parents?.length === 2) {
    const parents = pet.parents.map((parent, index) => {
      const name = typeof parent === 'string' ? parent : parent.name;
      return { ...(petCatalog.find(candidate => candidate.name === name) || { name, icon: index ? '🐾' : pet.icon }), ...(typeof parent === 'object' ? parent : {}) };
    });
    return mixedPetAppearance(parents[0], parents[1]);
  }
  const catalogPet = petCatalog.find(candidate => candidate.id === pet?.id || candidate.name === pet?.name);
  const species = Math.max(0, petIcons.indexOf(pet?.icon || catalogPet?.icon));
  const tier = Object.keys(petNames).indexOf(catalogPet?.rarity || pet?.rarity);
  const ordinal = Math.max(0, tier) * 10 + species;
  let hash = 0;
  for (const character of String(pet?.instanceId || '')) hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0;
  const primary = (ordinal * 47 + 22 + hash % 360) % 360;
  return { species, feature: species, primary, accent: (ordinal * 83 + 135 + Math.floor(hash / 360)) % 360, colors: [primary], mixed: false };
}
function mixedPetAppearance(first, second) {
  const a = petAppearance(first), b = petAppearance(second);
  const colors = [...a.colors, ...b.colors];
  return { species: a.species, feature: b.species, primary: colors[0], accent: colors[1], inherited: a.primary, colors, mixed: true };
}
function PetIcon({ pet }) {
  const colors = petAppearance(pet).colors;
  const gradientId = `pet-head-${React.useId().replace(/[^a-zA-Z0-9_-]/g, '')}`;
  // Keep every inherited color in the saved palette; blend later generations
  // into the available solid body parts when there are more than four colors.
  const partHue = index => {
    const group = colors.filter((_, i) => i % 4 === index);
    if (!group.length) return colors[index % colors.length];
    if (group.length === 1) return group[0];
    const radians = group.map(hue => hue * Math.PI / 180);
    return (Math.atan2(radians.reduce((sum, value) => sum + Math.sin(value), 0), radians.reduce((sum, value) => sum + Math.cos(value), 0)) * 180 / Math.PI + 360) % 360;
  };
  // Each part stays one solid color, gently mixed with a neighboring inherited hue.
  const blendedHue = index => {
    const base = partHue(index);
    if (colors.length < 2) return base;
    const other = partHue((index + 1) % Math.min(colors.length, 4));
    const difference = ((other - base + 540) % 360) - 180;
    return (base + difference * .2 + 360) % 360;
  };
  const head = blendedHue(0), body = blendedHue(colors.length > 1 ? 1 : 0);
  const left = blendedHue(colors.length > 2 ? 2 : 0), right = blendedHue(colors.length > 3 ? 3 : colors.length > 1 ? 1 : 0);
  return <svg className="pet-pixel-icon" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true">
    {colors.length > 1 && <defs><linearGradient id={gradientId} x1="0%" y1="0%" x2="100%" y2="0%">{colors.map((hue, index) => <stop key={index} offset={`${index * 100 / (colors.length - 1)}%`} stopColor={`hsl(${hue}, 53%, 57%)`} />)}</linearGradient></defs>}
    <path d="M6 7V5h3v2z" fill={`hsl(${left}, 46%, 49%)`} stroke="#302936" strokeWidth="1" />
    <path d="M15 7V5h3v2z" fill={`hsl(${right}, 46%, 49%)`} stroke="#302936" strokeWidth="1" />
    <path d="M7 19h3v4H7z" fill={`hsl(${left}, 43%, 34%)`} stroke="#302936" strokeWidth="1" />
    <path d="M14 19h3v4h-3z" fill={`hsl(${right}, 43%, 34%)`} stroke="#302936" strokeWidth="1" />
    <path d="M7 16h10v4H7z" fill={`hsl(${body}, 48%, 46%)`} stroke="#302936" strokeWidth="1" />
    <path d="M6 7h12v10H6z" fill={colors.length > 1 ? `url(#${gradientId})` : `hsl(${head}, 53%, 57%)`} stroke="#302936" strokeWidth="1" />
  </svg>;
}

const petTraitLines = pet => pet.randomTrait ? [{ key: 'random', text: 'One random trait' }] : [
  ['attack', pet.attack && `Damage ${pet.attack} each turn`],
  ['block', pet.block && `Block ${pet.block} each turn`],
  ['heal', pet.heal && `Heal ${pet.heal} HP each turn`],
  ['stunChance', pet.stunChance && `${pet.stunChance}% chance to stun`],
  ['weakenPercent', pet.weakenPercent && `Enemy damage −${pet.weakenPercent}%`],
  ['turnGold', pet.turnGold && `Gold +${pet.turnGold} each turn`],
  ['drain', pet.drain && `Drain ${pet.drain} HP each turn`],
  ['energyChance', pet.energyChance && `${pet.energyChance}% chance +1 energy`],
  ['drawChance', pet.drawChance && `${pet.drawChance}% chance +1 card`],
  ['xpPercent', pet.xpPercent && `XP +${pet.xpPercent}% per fight`],
  ['attackPercent', pet.attackPercent && `Attack damage +${pet.attackPercent}%`],
].filter(([, text]) => text).map(([key, text]) => ({ key, text }));
const petAbility = pet => petTraitLines(pet).map(trait => trait.text).join(' · ') || 'No ability';
const isDudPet = pet => !!pet?.parents && !pet.randomTrait && !petTraitKeys.some(key => (pet[key] || 0) > 0);
const petDisplayRarity = pet => { if (isDudPet(pet)) return 'Dud'; const count = petTraitKeys.filter(key => pet[key] > 0).length; return pet.parents && count > 6 ? 'Unique' : pet.rarity || 'pet'; };
const isUniquePet = pet => petDisplayRarity(pet) === 'Unique';
const petGeneration = pet => Number.isInteger(pet?.generation) ? Math.max(0, pet.generation) : (pet?.parents?.length ? 1 : 0);
// Pet XP is cumulative; equipped pets earn the fight's XP once per victory.
const PET_AGE_THRESHOLDS = [0, 100, 300, 600];
const PET_AGE_NAMES = ['Hatchling', 'Young', 'Adult', 'Prime'];
function petAgeIndex(pet) { const xp = Math.max(0, Number(pet?.xp) || 0); return PET_AGE_THRESHOLDS.reduce((age, threshold, index) => xp >= threshold ? index : age, 0); }
function petPotentialBonus(pet) {
  if (Number.isFinite(pet?.potentialBonus)) return Math.max(15, Math.min(35, pet.potentialBonus));
  // Older saves have no roll; derive a stable value without changing their data.
  const identity = String(pet?.instanceId || pet?.id || pet?.name || 'pet');
  let hash = 0; for (const character of identity) hash = (Math.imul(hash, 31) + character.charCodeAt(0)) >>> 0;
  return 15 + hash % 21;
}
function petPotentialTraits(pet) {
  const bonus = 1 + petPotentialBonus(pet) / 100;
  return Object.fromEntries(petTraitKeys.map(key => {
    const value = Math.max(0, Number(pet?.potentialTraits?.[key] ?? pet?.[key]) || 0);
    const potential = pet?.potentialTraits ? value : value ? Math.max(1, Math.ceil(value * bonus - 1e-9)) : 0;
    return [key, chanceTraitKeys.includes(key) ? Math.min(50, potential) : potential];
  }));
}
function petEffectiveTraits(pet) {
  if (pet?.randomTrait) return pet;
  const multiplier = [0.5, 0.75, 1, 1.1][petAgeIndex(pet)];
  const potentialTraits = petPotentialTraits(pet);
  const stats = Object.fromEntries(petTraitKeys.map(key => {
    const potential = potentialTraits[key];
    const effective = potential ? Math.max(1, Math.round(potential * multiplier)) : 0;
    return [key, chanceTraitKeys.includes(key) ? Math.min(50, effective) : effective];
  }));
  return { ...pet, ...stats };
}
function awardPetXp(game, amount) {
  const indexes = new Set(equippedPetIndexes(game).filter(index => index !== null));
  if (!indexes.size || amount <= 0) return game;
  return { ...game, pets: game.pets.map((pet, index) => indexes.has(index) ? { ...pet, xp: (pet.xp || 0) + amount } : pet) };
}
const petSlotCount = game => Math.max(1, Math.min(3, game.petSlots || 1));
function equippedPetIndexes(game) {
  const slots = Array.isArray(game.activePets) ? game.activePets : [game.activePet ?? null];
  return Array.from({ length: petSlotCount(game) }, (_, slot) => Number.isInteger(slots[slot]) && game.pets?.[slots[slot]] ? slots[slot] : null);
}
const equippedPets = game => equippedPetIndexes(game).map((index, slot) => index == null ? null : { pet: petEffectiveTraits(game.pets[index]), index, slot }).filter(Boolean);
function activePet(game) {
  const pets = equippedPets(game);
  if (!pets.length) return null;
  const total = {};
  for (const { pet } of pets) for (const key of petTraitKeys) total[key] = (total[key] || 0) + (pet[key] || 0);
  total.weakenPercent = Math.min(50, total.weakenPercent || 0);
  total.attackPercent = Math.min(100, total.attackPercent || 0);
  return total;
}
function equipPetInSlot(game, slot, index) {
  if (!Number.isInteger(slot) || slot < 0 || slot >= petSlotCount(game) || (index != null && (!Number.isInteger(index) || !game.pets?.[index]))) return game;
  const slots = equippedPetIndexes(game);
  if (index != null && slots.some((value, i) => i !== slot && value === index)) return game;
  slots[slot] = index;
  return { ...game, activePets: slots, activePet: slots[0] };
}
const petEnemyMultiplier = game => Math.max(0, 1 - (activePet(game)?.weakenPercent || 0) / 100) * (hasRelic(game, 'vest') ? .75 : 1) * Math.max(0, 1 - (game.equipment || []).reduce((sum, id) => sum + (gearById(game, id)?.reduction || 0), 0) / 100);
function petCue(type, amount, sequence = 0) { return { type, amount, sequence, block: type === 'block' ? amount : 0, attack: type === 'attack' || type === 'drain' ? amount : 0 }; }
function applyPetTurnCue(game, cue) {
  if (!cue) return game;
  if (cue.type === 'block') return { ...game, block: game.block + cue.amount };
  if (cue.type === 'heal') return { ...game, health: Math.min(game.maxHealth, game.health + cue.amount) };
  if (cue.type === 'gold') return { ...game, gold: game.gold + cue.amount };
  if (cue.type === 'energy') return { ...game, energy: game.energy + cue.amount };
  if (cue.type === 'draw') return { ...game, petExtraHand: 1 };
  return game;
}
function startPlayerTurn(game) {
  const healed = hasRelic(game, 'blood_ring') ? Math.min(game.maxHealth - game.health, Math.ceil(game.maxHealth * .1)) : 0;
  const cues = []; let energyAwarded = false, drawAwarded = false;
  let projectedHealth = Math.min(game.maxHealth, game.health + healed);
  for (const { pet, slot } of equippedPets(game)) {
    const add = (type, amount) => { if (amount > 0) cues.push({ ...petCue(type, amount), slot }); };
    add('block', Math.max(0, pet.block || 0));
    const heal = Math.min(Math.max(0, pet.heal || 0), game.maxHealth - projectedHealth);
    add('heal', heal); projectedHealth += heal; add('gold', pet.turnGold || 0);
    if (!energyAwarded && pet.energyChance && Math.random() * 100 < pet.energyChance) { energyAwarded = true; add('energy', 1); }
    if (!drawAwarded && pet.drawChance && Math.random() * 100 < pet.drawChance) { drawAwarded = true; add('draw', 1); }
  }
  game = { ...game, petExtraHand: 0, block: game.block + (game.beastBlock || 0), health: Math.min(game.maxHealth, game.health + healed) };
  if (cues.length) return { ...game, phase: 'pet-block', petCue: { ...cues[0], sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: cues.slice(1) };
  return drawCards({ ...game, phase: 'player', petCue: null, petCueQueue: [] }, handLimit(game));
}
function finishPetBlock(game) {
  if (game.phase !== 'pet-block' || game.result) return game;
  game = applyPetTurnCue(game, game.petCue);
  const [next, ...rest] = game.petCueQueue || [];
  if (next) return { ...game, petCue: { ...next, sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: rest };
  return drawCards({ ...game, phase: 'player', petCue: null, petCueQueue: [] }, handLimit(game));
}
function startPetAttack(game) {
  const cues = [];
  for (const { pet, slot } of equippedPets(game)) {
    if (pet.attack > 0) cues.push({ ...petCue('attack', pet.attack), slot });
    if (pet.drain > 0) cues.push({ ...petCue('drain', pet.drain), slot });
    if (pet.stunChance && Math.random() * 100 < pet.stunChance) cues.push({ ...petCue('stun', 1), slot });
  }
  return cues.length ? { ...game, phase: 'pet-attack', petCue: { ...cues[0], sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: cues.slice(1) } : startShadowAttack({ ...game, petCue: null, petCueQueue: [] });
}
function resolvePetAttack(game) {
  if (game.phase !== 'pet-attack' || game.result) return game;
  const cue = game.petCue;
  const damage = cue && ['attack', 'drain'].includes(cue.type) ? Math.min(game.enemyHealth, cue.amount) : 0;
  let next = { ...game, enemyHealth: game.enemyHealth - damage, enemyDamage: damage || game.enemyDamage, enemyHit: game.enemyHit + (damage > 0 ? 1 : 0), health: Math.min(game.maxHealth, game.health + (cue?.type === 'drain' ? damage : 0)), stunTurns: cue?.type === 'stun' ? Math.max(game.stunTurns || 0, 1) : game.stunTurns };
  if (next.battleEnemies?.length) {
    next = { ...next, battleEnemies: updateEnemy(next.battleEnemies, next.targetEnemy ?? 0, next) };
    if (next.enemyHealth <= 0) { next = finishGroupHit(next, next.targetEnemy ?? 0, true); if (next.phase === 'pet-victory') return next; }
  } else if (next.enemyHealth <= 0) return { ...awardVictory(next), result: null, phase: 'pet-victory' };
  const [following, ...rest] = game.petCueQueue || [];
  if (following) return { ...next, petCue: { ...following, sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: rest };
  return startShadowAttack({ ...next, petCue: null, petCueQueue: [] });
}
function startShadowAttack(game) {
  if (game.shadowTurns > 0 && game.shadowAttacks?.length) return { ...game, phase: 'shadow-attack', shadowCue: (game.shadowCue || 0) + 1 };
  const next = { ...game, phase: 'enemy', shadowAttacks: [], enemyTurnIndex: 0, enemyAttackStep: 0, enemyAttackLanded: 0 };
  const first = next.battleEnemies?.length ? nextLivingEnemy(next.battleEnemies) : -1;
  return first >= 0 ? projectEnemy({ ...next, enemyTurnIndex: first }, next.battleEnemies[first]) : next;
}
function resolveShadowAttack(game) {
  if (game.phase !== 'shadow-attack' || game.result) return game;
  const [attack, ...rest] = game.shadowAttacks || [];
  if (game.battleEnemies?.length && typeof attack === 'object') { const index = game.battleEnemies.findIndex(enemy => enemy.enemyAppearance?.id === attack.targetId && enemy.enemyHealth > 0); if (index < 0) return startShadowAttack({ ...game, shadowAttacks: rest }); game = projectEnemy({ ...game, targetEnemy: index }, game.battleEnemies[index]); }
  const damage = Math.min(game.enemyHealth, (typeof attack === 'object' ? attack.damage : attack) || 0);
  const next = { ...game, enemyHealth: game.enemyHealth - damage, enemyDamage: damage, enemyHit: game.enemyHit + (damage > 0 ? 1 : 0), shadowAttacks: rest };
  if (next.battleEnemies?.length) { const finished = finishGroupHit(next, next.targetEnemy ?? 0, true); return finished.phase === 'pet-victory' ? finished : startShadowAttack(finished); }
  if (next.enemyHealth <= 0) return { ...awardVictory(next), result: null, phase: 'pet-victory' };
  return startShadowAttack(next);
}
const petCueVisuals = { block: ['🛡', 'block'], heal: ['✚', 'HP'], gold: ['✦', 'gold'], energy: ['ϟ', 'energy'], draw: ['▤', 'card'], weaken: ['☁', 'enemy damage'], power: ['⚔', 'attack damage'], attack: ['✦', 'damage'], drain: ['♥', 'life drain'], stun: ['✹', 'stunned'], xp: ['✧', 'XP'] };
function BattlePet({ pet, cue }) {
  const [icon, label] = petCueVisuals[cue?.type] || ['', ''];
  return <div style={{ '--pet-age-scale': 0.7 + petAgeIndex(pet) * 0.1 }} className={`battle-pet ${pet.rarity === 'mythical' ? 'battle-pet-mythical' : ''}`} aria-label={`Active pet ${pet.name}`}>
    <span key={cue?.sequence || 'idle'} className={`battle-pet-sprite ${cue ? `pet-acting pet-effect-${cue.type} ${cue.block ? 'pet-blocking' : ''} ${cue.attack ? 'pet-attacking' : ''}` : ''}`}><span className={cue ? "pet-feedback" : undefined}><PetIcon pet={pet} /></span>{cue && <span className={`pet-trait-symbol pet-trait-${cue.type}`} aria-hidden="true">{icon}</span>}</span>
    <span>{pet.name}</span>{cue && <span key={`cue-${cue.sequence}`} className={`pet-action-cue pet-cue-${cue.type}`} role="status">{cue.type === 'stun' ? label : `${['attack', 'drain'].includes(cue.type) ? '−' : cue.type === 'weaken' ? '−' : '+'}${cue.amount}${['weaken', 'power', 'xp'].includes(cue.type) ? '%' : ''} ${label}`}</span>}
  </div>;
}

function StatsTooltip({ title, lines }) {
  return <span className="stats-tooltip" role="tooltip"><strong>{title}</strong>{lines.filter(Boolean).map((line, index) => <span key={index}>{line}</span>)}</span>;
}
function PetCard({ pet, active = false }) {
  const displayRarity = petDisplayRarity(pet), unique = displayRarity === 'Unique';
  return <span className={`pet-card-face pet-card-${isDudPet(pet) ? 'dud' : pet.rarity || 'common'} ${pet.parents ? 'pet-card-bred' : ''} ${unique ? 'pet-card-unique' : ''}`}>
    <span className="pet-card-name">{pet.name}</span>
    <span className="pet-card-icon" style={{ scale: 0.8 + petAgeIndex(pet) * 0.1 }}>{isDudPet(pet) ? <PixelGlyph symbol="💩" size={8} /> : <PetIcon pet={pet} />}</span>
    <span className="pet-card-rarity">{displayRarity}</span>
    {petGeneration(pet) >= 1 && <span className="pet-card-generation">Gen {petGeneration(pet)}</span>}
    {active && <span className="pet-card-equipped">Equipped</span>}
  </span>;
}

const eggCatalog = [
  { id: 'common', name: 'Common Egg', icon: '🥚', price: 100, chances: { common: 75, uncommon: 20, rare: 5 } },
  { id: 'uncommon', name: 'Uncommon Egg', icon: '🥚', price: 150, chances: { common: 30, uncommon: 50, rare: 18, epic: 2 } },
  { id: 'rare', name: 'Rare Egg', icon: '🥚', price: 300, chances: { common: 10, uncommon: 20, rare: 55, epic: 12, legendary: 3 } },
  { id: 'epic', name: 'Epic Egg', icon: '🥚', price: 500, chances: { uncommon: 5, rare: 20, epic: 60, legendary: 14, mythical: 1 } },
  { id: 'legendary', name: 'Legendary Egg', icon: '🥚', price: 1000, chances: { rare: 5, epic: 20, legendary: 70, mythical: 5 } },
  { id: 'mythical', name: 'Mythical Egg', icon: '🥚', price: 400, chances: { mythical: 100 } },
];
const normalizeEgg = egg => { const id = typeof egg === 'object' && egg !== null ? egg.type : egg; return ({ forest: 'common', mystic: 'rare' })[id] || id; };
const eggInfo = id => eggCatalog.find(egg => egg.id === normalizeEgg(id));
const eggDuration = { common: 60000, uncommon: 120000, rare: 180000, epic: 240000, legendary: 300000, mythical: 600000 };
let eggSerial = 0;
const eggGeneration = egg => isBredEgg(egg) ? Math.max(0, Number.isInteger(egg.offspring?.generation) ? egg.offspring.generation : Math.max(0, ...egg.parents.map(petGeneration)) + 1) : 0;
// Mixed eggs keep their existing 50% incubation penalty, plus 10% per offspring generation.
const eggIncubationDuration = egg => Math.round((eggDuration[normalizeEgg(egg)] || eggDuration.common) * (isBredEgg(egg) ? 1.5 * (1 + .1 * eggGeneration(egg)) : 1));
const makeEgg = (egg, now = Date.now()) => ({ ...(typeof egg === 'object' ? egg : { type: egg }), id: `egg-${now}-${++eggSerial}-${Math.random().toString(36).slice(2, 10)}`, createdAt: now, readyAt: now + eggIncubationDuration(egg) });
function updateMythicalEggTimers(game, now = Date.now()) {
  let changed = false;
  const eggs = (game.eggs || []).map(egg => {
    if (!egg || typeof egg !== 'object' || normalizeEgg(egg) !== 'mythical' || !egg.readyAt || egg.readyAt <= now) return egg;
    const timestamp = Number(egg.createdAt ?? /^egg-(\d+)-/.exec(egg.id || '')?.[1]);
    const origin = Number.isFinite(timestamp) && timestamp > 0 && timestamp <= now ? timestamp : now;
    const limit = origin + eggIncubationDuration(egg);
    if (egg.readyAt <= limit) return egg;
    changed = true;
    return { ...egg, readyAt: limit };
  });
  return changed ? { ...game, eggs } : game;
}
const eggReady = (egg, now = Date.now()) => typeof egg === 'string' || !egg?.readyAt || now >= egg.readyAt;
const eggName = egg => isBredEgg(egg) && egg.parents.length === 2 ? `${(egg.offspring || combinePetTraits(...egg.parents)).name} Egg` : eggInfo(egg)?.name || 'Egg';
const earlyHatchCost = (egg, now = Date.now()) => Math.max(0, Math.round(Math.ceil(((egg?.readyAt || 0) - now) / 1000) / 10) * 10);
const eggWait = (egg, now = Date.now()) => { const remaining = Math.max(0, Math.ceil(((egg?.readyAt || 0) - now) / 1000)); return eggReady(egg, now) ? 'Ready' : `${Math.floor(remaining / 60)}:${String(remaining % 60).padStart(2, '0')}`; };
const eggTiers = ['common', 'uncommon', 'rare', 'epic', 'legendary', 'mythical'];
const pairOdds = (first, second) => {
  if (![first, second].every(type => eggTiers.slice(0, 4).includes(type))) return null;
  const types = [first, second].sort();
  if (types[0] === 'common' && types[1] === 'common') return { common: 80, rare: 20, legendary: 0 };
  if (types[0] === 'rare' && types[1] === 'rare') return { common: 0, rare: 70, legendary: 30 };
  if (types[0] === 'common' && types[1] === 'rare') return { common: 30, rare: 60, legendary: 10 };
  const higher = Math.max(eggTiers.indexOf(first), eggTiers.indexOf(second));
  const lower = Math.min(eggTiers.indexOf(first), eggTiers.indexOf(second));
  if (higher === lower) return { [eggTiers[higher]]: 70, [eggTiers[higher + 1]]: 30 };
  return { [eggTiers[lower]]: 30, [eggTiers[higher]]: 60, [eggTiers[higher + 1]]: 10 };
};
function rollPairRarity(first, second, random = Math.random) {
  const odds = pairOdds(first, second); if (!odds) return null;
  let roll = random() * 100;
  return eggTiers.find(rarity => (roll -= odds[rarity] || 0) < 0) || Object.keys(odds).at(-1);
}
const isBredEgg = egg => typeof egg === 'object' && egg !== null && Array.isArray(egg.parents);
function combinePetTraits(first, second, multiplier = 1.05) {
  return capPetChanceTraits({ name: `${first.name.slice(0, Math.ceil(first.name.length / 2))}${second.name.slice(Math.floor(second.name.length / 2))}`, icon: first.icon || second.icon || '🐾', appearance: mixedPetAppearance(first, second), generation: Math.max(petGeneration(first), petGeneration(second)) + 1, ...Object.fromEntries(petTraitKeys.map(key => [key, Math.max(0, Math.ceil(((first[key] || 0) + (second[key] || 0)) * multiplier - 1e-9))])) });
}

function breedingOdds(first, second) {
  if (first.rarity === 'legendary' && second.rarity === 'legendary') return { mythical: 10, legendary: 90 };
  const odds = pairOdds(first.rarity || 'common', second.rarity || 'common');
  if (odds) return odds;
  const tiers = eggTiers;
  const rarity = tiers[Math.max(tiers.indexOf(first.rarity || 'common'), tiers.indexOf(second.rarity || 'common'))];
  return rarity ? { [rarity]: 100 } : null;
}
function breedEgg(first, second, random = Math.random) {
  const odds = breedingOdds(first, second);
  if (!odds) return null;
  let roll = random() * 100;
  const type = Object.keys(odds).find(rarity => (roll -= odds[rarity]) < 0) || Object.keys(odds).at(-1);
  if (!type) return null;
  const parents = [first, second].map(pet => ({ name: pet.name, instanceId: pet.instanceId || null, icon: pet.icon || '🐾', appearance: petAppearance(pet), generation: petGeneration(pet), rarity: pet.rarity || 'common', ...petPotentialTraits(pet) }));
  const legendaryPairMythical = type === 'mythical' && parents.every(parent => parent.rarity === 'legendary');
  const inherited = parents.map(parent => ({ ...parent, ...Object.fromEntries(petTraitKeys.map(key => [key, parent[key] > 0 && random() < .7 ? parent[key] : 0])) }));
  const availableTraits = parents.reduce((total, parent) => total + petTraitKeys.filter(key => parent[key] > 0).length, 0);
  const inheritedTraits = inherited.reduce((total, parent) => total + petTraitKeys.filter(key => parent[key] > 0).length, 0);
  const inheritanceScore = availableTraits ? Math.round(100 * inheritedTraits / availableTraits) : 0;
  const boost = 5 + Math.floor(random() * 11);
  const offspring = combinePetTraits(...inherited, 1 + boost / 100);
  if (legendaryPairMythical) {
    const unused = petTraitKeys.filter(key => !offspring[key]);
    const options = unused.length ? unused : petTraitKeys;
    const extra = options[Math.floor(random() * options.length)];
    offspring[extra] = (offspring[extra] || 0) + petTraitValues.mythical[extra];
  }
  const capped = capPetChanceTraits(offspring);
  return { type, parents, inheritanceScore, offspring: { ...capped, potentialTraits: Object.fromEntries(petTraitKeys.map(key => [key, capped[key] || 0])), breedBoost: boost } };
}
function rollPet(id) {
  if (isBredEgg(id) && id.parents.length === 2) {
    const offspring = id.offspring || combinePetTraits(...id.parents);
    const count = petTraitKeys.filter(key => offspring[key] > 0).length;
    const rarity = eggTiers[Math.max(0, Math.min(eggTiers.length - 1, count - 1))];
    return { ...capPetChanceTraits(offspring), appearance: offspring.appearance || mixedPetAppearance(...id.parents), rarity, parents: id.parents.map(parent => parent.instanceId ? { name: parent.name, instanceId: parent.instanceId } : parent.name) };
  }
  const egg = eggInfo(id) || eggCatalog[0]; let roll = Math.random() * 100;
  const rarity = eggTiers.find(tier => (roll -= (egg.chances[tier] || 0)) < 0) || 'legendary';
  const pets = petCatalog.filter(pet => pet.rarity === rarity);
  const { randomTrait, ...pet } = pets[Math.floor(Math.random() * pets.length)];
  const traits = [...petTraitKeys], chosen = {};
  const count = Math.max(1, eggTiers.indexOf(egg.id) + 1);
  for (let i = 0; i < count; i++) { const trait = rollPetTrait(rarity, traits); traits.splice(traits.indexOf(trait), 1); chosen[trait] = petTraitValues[rarity][trait]; }
  const hue = Math.floor(Math.random() * 360);
  return { ...pet, ...chosen, appearance: { ...petAppearance(pet), primary: hue, colors: [hue] } };
}
const parentsNames = parents => parents.map(parent => parent.name);
const storageUsed = game => (game.backpack?.length || 0) + (game.eggs?.length || 0);
const gearOres = { helmet: { iron_ore: 3 }, chest: { iron_ore: 4 }, legs: { iron_ore: 3 } };
for (const material of ['copper', 'gold', 'diamond']) for (const slot of ['helmet', 'chest', 'legs']) gearOres[`${material}_${slot}`] = { [`${material}_ore`]: slot === 'chest' ? 4 : 3 };
const oreCount = (game, id) => (game.backpack || []).filter(item => item === `junk:${id}`).length;
const armorPriceRanges = { copper: [150, 200], iron: [250, 400], gold: [500, 700], diamond: [800, 1000] };
const armorPrice = (game, item) => game.blacksmith?.prices?.[item.id] ?? Math.round(((armorPriceRanges[item.material || 'iron'][0] + armorPriceRanges[item.material || 'iron'][1]) / 2) / 10) * 10;
function forgePurchaseStatus(game, item, method = 'buy') {
  if (!item || ![...(game.blacksmith?.stock || []), ...(game.blacksmith?.relicStock || gearCatalog.filter(gear => gear.slot === 'Relic').map(gear => gear.id))].includes(item.id)) return 'unavailable';
  if (game.ownedGear.includes(item.id)) return 'owned';
  if (method === 'craft' && item.slot === 'Relic') return 'unavailable';
  const ores = method === 'craft' && item.slot !== 'Relic' ? gearOres[item.id] || {} : {};
  if (Object.entries(ores).some(([id, count]) => oreCount(game, id) < count)) return 'ores';
  const consumed = Object.values(ores).reduce((sum, count) => sum + count, 0);
  if (storageUsed(game) - consumed + 1 > game.bagCapacity) return 'space';
  if (method !== 'craft' && game.gold < (item.slot === 'Relic' ? item.price : armorPrice(game, item))) return 'gold';
  return 'ready';
}
function buyBlacksmithGear(game, id, method = 'buy') {
  const item = gearCatalog.find(entry => entry.id === id);
  if (forgePurchaseStatus(game, item, method) !== 'ready') return game;
  const remaining = method === 'craft' ? { ...(gearOres[id] || {}) } : {};
  const backpack = game.backpack.filter(entry => { if (!entry.startsWith('junk:')) return true; const ore = entry.slice(5); if (!remaining[ore]) return true; remaining[ore]--; return false; });
  return { ...game, gold: game.gold - (method === 'craft' ? 0 : item.slot === 'Relic' ? item.price : armorPrice(game, item)), ownedGear: [...game.ownedGear, id], backpack: [...backpack, `gear:${id}`] };
}

const breedCost = pets => { const base = pets.reduce((sum, pet) => sum + (({ common: 30, uncommon: 50, rare: 80, epic: 140, legendary: 200, mythical: 400 })[pet.rarity] || 30), 0); const traits = pets.reduce((sum, pet) => sum + petTraitKeys.filter(key => (pet[key] || 0) > 0).length, 0); return Math.ceil(base * (1 + traits * .1) - 1e-9); };
function canBreedTogether(first, second) {
  if (!first || !second || petAgeIndex(first) < 2 || petAgeIndex(second) < 2 || first === second || first.bred || second.bred || isDudPet(first) || isDudPet(second)) return false;
  const hasParent = (child, parent) => Array.isArray(child.parents) && child.parents.some(ancestor => typeof ancestor === 'object' && ancestor?.instanceId && parent.instanceId ? ancestor.instanceId === parent.instanceId : (typeof ancestor === 'string' ? ancestor : ancestor?.name) === parent.name);
  return !hasParent(first, second) && !hasParent(second, first) && !!breedingOdds(first, second);
}
function breedPetsInGame(game, indexes, egg) {
  if (indexes.length !== 2 || indexes[0] === indexes[1]) return game;
  const parents = indexes.map(index => game.pets[index]);
  if (!egg || !canBreedTogether(parents[0], parents[1]) || game.gold < shopPrice(game, breedCost(parents)) || storageUsed(game) >= game.bagCapacity) return game;
  return { ...game, gold: game.gold - shopPrice(game, breedCost(parents)), eggs: [...game.eggs, makeEgg(egg)], pets: game.pets.map((pet, index) => indexes.includes(index) ? { ...pet, bred: true } : pet) };
}
function rollPackCard(index, random = Math.random, packType = 'standard') {
  const pack = PACKS[packType] || PACKS.standard;
  let roll = random() * 100;
  const rarity = Object.entries(pack.odds).find(([, weight]) => (roll -= weight) < 0)?.[0] || 'common';
  const special = rarity === 'common' && random() < PACK_SPECIAL_CHANCE;
  const catalog = special ? specialCatalog.filter(card => cardRarity(card) === rarity) : shopCards.filter(card => cardRarity(card) === rarity);
  const selected = catalog[Math.floor(random() * catalog.length)];
  return { id: `pack-${Date.now()}-${index}-${random().toString(36).slice(2, 8)}`, role: selected.role, ...(special ? { kind: 'special' } : { value: selected.value, ...(selected.hits ? { hits: selected.hits } : {}), level: 1 }) };
}
const cardPackHasMythicalEgg = (random = Math.random) => random() < .01;
function createCardPack(packType = 'standard', random = Math.random) {
  const pack = PACKS[packType] || PACKS.standard;
  const count = pack.min + Math.floor(random() * (pack.max - pack.min + 1));
  return Array.from({ length: count }, (_, index) => rollPackCard(index, random, packType));
}
function addPackToGame(game, cards, packType = 'standard') {
  const price = shopPrice(game, (PACKS[packType] || PACKS.standard).price);
  if (game.gold < price || game.pendingPack?.length) return game;
  return { ...game, collectedCardRoles: knownCardRoles(game, cards), gold: game.gold - price, pendingPack: [...cards], questProgress: { ...game.questProgress, cards: (game.questProgress?.cards || 0) + cards.length } };
}
const needsCardSaleConfirmation = cards => cards.some(card => cardRarity(card) !== 'common');
const needsPackSaleConfirmation = cards => cards.some(card => cardRarity(card) === 'legendary');
const packCardSalePrice = card => card.kind === 'special' ? Math.floor((specialInfo(card.role)?.price || 0) / 2) : cardSellPrice(card);
function resolvePackCards(game, ids, action) {
  if (!['collect', 'sell'].includes(action)) return game;
  const selected = (game.pendingPack || []).filter(card => ids.includes(card.id));
  if (!selected.length) return game;
  const pendingPack = game.pendingPack.filter(card => !ids.includes(card.id));
  if (action === 'sell') return { ...game, pendingPack, gold: game.gold + selected.reduce((sum, card) => sum + packCardSalePrice(card), 0) };
  const battle = selected.filter(card => card.kind !== 'special'), special = selected.filter(card => card.kind === 'special');
  return { ...game, collectedCardRoles: knownCardRoles(game, selected), pendingPack, cards: [...game.cards, ...battle], draw: [...game.draw, ...battle], specialCards: [...(game.specialCards || []), ...special] };
}
const eggSalePrice = egg => { const base = (eggInfo(egg)?.price || 0) * .2; const traits = isBredEgg(egg) ? petTraitKeys.filter(key => ((egg.offspring || combinePetTraits(...egg.parents))[key] || 0) > 0).length : 0; return Math.round(base * (traits > 1 ? 1 + .2 * traits : 1)); };
function sellEggFromGame(game, index) {
  if (!Number.isInteger(index) || index < 0 || index >= game.eggs.length || !eggInfo(game.eggs[index])) return game;
  return { ...game, eggs: game.eggs.filter((_, i) => i !== index), gold: game.gold + eggSalePrice(game.eggs[index]) };
}
const petSalePrice = pet => { if (isDudPet(pet)) return 0; const base = ({ common: 20, uncommon: 40, rare: 60, epic: 100, legendary: 150, mythical: 250 })[pet.rarity] || 20; const traits = petTraitKeys.filter(key => (pet[key] || 0) > 0).length; return Math.round(base * (traits > 1 ? 1 + .2 * traits : 1)); };
function sellPetFromGame(game, index) {
  const pet = game.pets[index];
  if (!pet) return game;
  const price = petSalePrice(pet);
  const activePet = game.activePet === index ? null : game.activePet != null && game.activePet > index ? game.activePet - 1 : game.activePet;
  const activePets = Array.isArray(game.activePets) ? game.activePets.map(value => value === index ? null : value != null && value > index ? value - 1 : value) : undefined;
  return { ...game, gold: game.gold + price, pets: game.pets.filter((_, i) => i !== index), activePet, activePets };
}

const eggForPurchase = id => id === 'legendary' && Math.random() < .1 ? 'mythical' : id;
const randomEgg = () => Math.random() < .10 ? 'rare' : 'common';
const rollEggPackType = (random = Math.random) => { const roll = random(); return roll < .45 ? 'common' : roll < .70 ? 'uncommon' : roll < .87 ? 'rare' : roll < .96 ? 'epic' : roll < .99 ? 'legendary' : 'mythical'; };
function resolveEggPack(game, keepIds) {
  const pending = new Set(game.pendingEggPack || []);
  if (!pending.size) return game;
  const keep = new Set(keepIds);
  const sold = game.eggs.filter(egg => pending.has(egg.id) && !keep.has(egg.id));
  return { ...game, eggs: game.eggs.filter(egg => !pending.has(egg.id) || keep.has(egg.id)), gold: game.gold + sold.reduce((total, egg) => total + eggSalePrice(egg), 0), pendingEggPack: [] };
}
function resolveEggPackItem(game, id, action) {
  if (!['collect', 'sell'].includes(action) || !(game.pendingEggPack || []).includes(id)) return game;
  const egg = (game.eggs || []).find(item => item.id === id);
  if (!egg) return game;
  return { ...game, pendingEggPack: game.pendingEggPack.filter(item => item !== id), ...(action === 'sell' ? { eggs: game.eggs.filter(item => item.id !== id), gold: game.gold + eggSalePrice(egg) } : {}) };
}
const petCapacityUpgradeCost = capacity => Math.ceil(300 * 1.5 ** Math.max(0, (capacity || 3) - 3));
const EGG_SHOP_INTERVAL = 180000, EGG_PACK_PRICE = 290;
function refreshEggShop(game, now = Date.now(), random = Math.random) {
  if (game.eggShop?.refreshAt > now) return game;
  const rollStock = slot => {
    const roll = random();
    const thresholds = slot === 1 ? [.40, .70, .90, .98] : [.50, .80, .95, .99];
    return roll < thresholds[0] ? 'common' : roll < thresholds[1] ? 'uncommon' : roll < thresholds[2] ? 'rare' : roll < thresholds[3] ? 'epic' : 'legendary';
  };
  return { ...game, eggShop: { stock: Array.from({ length: 3 }, (_, slot) => rollStock(slot)), sold: [], packSold: false, refreshAt: now + EGG_SHOP_INTERVAL } };
}
function purchaseEgg(game, id, now = Date.now(), random = Math.random, slot = null) {
  const egg = eggInfo(id), stock = game.eggShop?.stock || [], sold = game.eggShop?.sold || [];
  const index = slot ?? stock.findIndex((type, i) => type === id && !sold.includes(i) && !sold.includes(type));
  if (!egg || !game.eggShop || game.eggShop.refreshAt <= now || stock[index] !== id || sold.includes(index) || sold.includes(id) || game.gold < shopPrice(game, egg.price) || storageUsed(game) >= game.bagCapacity) return game;
  const type = id === 'legendary' && random() < .1 ? 'mythical' : id;
  return { ...game, gold: game.gold - shopPrice(game, egg.price), eggs: [...game.eggs, makeEgg(type, now)], eggShop: { ...game.eggShop, sold: [...sold, index] } };
}
function purchaseEggPack(game, now = Date.now(), random = Math.random) {
  if (!game.eggShop || game.eggShop.refreshAt <= now || game.eggShop.packSold || game.gold < shopPrice(game, EGG_PACK_PRICE) || storageUsed(game) + 3 > game.bagCapacity || game.pendingEggPack?.length) return game;
  const eggs = Array.from({ length: 3 }, () => makeEgg(rollEggPackType(random), now));
  return { ...game, gold: game.gold - shopPrice(game, EGG_PACK_PRICE), eggs: [...game.eggs, ...eggs], pendingEggPack: eggs.map(egg => egg.id), eggPackReadyAt: game.eggShop.refreshAt, eggShop: { ...game.eggShop, packSold: true } };
}
function BreedPreview({ parents, game, onClose, onBreed }) {
  const [example, setExample] = useState(() => ({ egg: breedEgg(...parents), sequence: 0 }));
  useEffect(() => {
    setExample(current => ({ egg: breedEgg(...parents), sequence: current.sequence + 1 }));
    const timer = setInterval(() => setExample(current => ({ egg: breedEgg(...parents), sequence: current.sequence + 1 })), 3200);
    return () => clearInterval(timer);
  }, [parents[0], parents[1]]);
  const price = shopPrice(game, breedCost(parents));
  const unavailable = storageUsed(game) >= game.bagCapacity || game.gold < price;
  const parentTraits = parents.map(pet => petTraitLines(petEffectiveTraits(pet)));
  const matching = new Set(parentTraits[0].filter(trait => parentTraits[1].some(other => other.key === trait.key)).map(trait => trait.key));
  const exampleTraits = example.egg?.offspring ? petTraitLines(petEffectiveTraits(example.egg.offspring)) : [];
  const previewDensity = Math.max(...parentTraits.map(traits => traits.length), exampleTraits.length);
  return <div className="egg-picker-backdrop breed-preview-backdrop" onClick={onClose}><section className={`egg-picker-panel breed-preview breed-preview-simple ${previewDensity > 6 ? 'breed-preview-compact' : ''} ${previewDensity > 9 ? 'breed-preview-dense' : ''}`} role="dialog" aria-modal="true" aria-labelledby="breed-preview-title" onClick={event => event.stopPropagation()}>
    <div className="modal-heading"><div><h3 id="breed-preview-title">Breeding preview</h3>{matching.size > 0 && <span className="breed-match-legend"><span aria-hidden="true">◆</span> Matching traits can combine</span>}</div><button className="close-button" aria-label="Close breeding preview" onClick={onClose}>×</button></div>
    <div className="breed-trait-flow">{parents.map((pet, index) => <Fragment key={index}>{index === 1 && <section className="breed-example" aria-label="Example possible hatchling traits"><span className="breed-example-egg" aria-hidden="true"><EggIcon egg={example.egg || 'common'} /></span><h4>Possible traits</h4><small>Example · results vary</small><div className="breed-example-traits" key={example.sequence}>{exampleTraits.length ? exampleTraits.map((trait, index) => (index + example.sequence) % 3 === 0 ? <span className="breed-trait-mystery" key={trait.key} aria-label="Mystery trait">? ? ?</span> : <span className={`pet-trait-${trait.key}`} key={trait.key}>{trait.text}</span>) : <span>No traits</span>}</div></section>}<section className={`breed-parent breed-parent-${index + 1}`}><h4>{pet.name}</h4><ul>{parentTraits[index].map(trait => <li className={`breed-trait-row pet-trait-${trait.key} ${matching.has(trait.key) ? 'breed-trait-match' : ''}`} key={trait.key} aria-label={`${trait.text}${matching.has(trait.key) ? ', matching trait can combine' : ''}`}>{index === 1 && <span className="breed-trait-arrow" aria-hidden="true">←</span>}<span className="breed-trait-text">{trait.text}</span>{matching.has(trait.key) && <span className="breed-match-mark" aria-hidden="true">◆</span>}{index === 0 && <span className="breed-trait-arrow" aria-hidden="true">→</span>}</li>)}</ul></section></Fragment>)}</div>
    {unavailable && <p className="breed-preview-warning" role="status">{storageUsed(game) >= game.bagCapacity ? 'Make room in your inventory for an egg.' : 'Not enough gold.'}</p>}
    <div className="breed-preview-actions"><button onClick={onClose}>Back</button><button disabled={unavailable} onClick={onBreed}>Breed · {price} gold</button></div>
  </section></div>;
}
function PetKeeper({ game, petTab, setPetTab, breedSelection, setBreedSelection, petReveal, buyEgg, buyEggPack = () => {}, hatchEgg, setGame, breedPets, sellPet, sellEgg, now = Date.now() }) {
  const [petSaleConfirm, setPetSaleConfirm] = useState(null);
  const [breedPreviewOpen, setBreedPreviewOpen] = useState(false);
  const stock = game.eggShop?.stock || [];
  const remaining = Math.max(0, Math.ceil(((game.eggShop?.refreshAt || now) - now) / 1000));
  const cooldown = game.eggShop?.packSold ? remaining : 0;
  const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return <div className="pet-menu"><div className="pet-tabs" role="tablist" aria-label="Pet keeper sections">{[{ id: 'buy', label: 'Buy Egg' }, { id: 'breed', label: 'Breed' }, { id: 'sell', label: 'Sell' }].map(tab => <button key={tab.id} role="tab" aria-selected={petTab === tab.id} onClick={() => { setPetTab(tab.id); setBreedSelection([]); }}>{tab.label}</button>)}</div>{petTab === 'buy' ? <><h3>Buy eggs</h3><p className="deck-note">New stock in {clock(remaining)}</p><div className="shop-grid egg-shop-grid">{stock.map((id, slot) => { const egg = eggInfo(id); if (!egg) return null; const sold = (game.eggShop?.sold || []).includes(slot) || (game.eggShop?.sold || []).includes(id); return <div className={`shop-item egg-shop-card egg-${egg.id}`} key={slot}><span className="pet-egg-icon" aria-hidden="true"><EggIcon egg={egg.id} /></span><strong>{egg.name}</strong><button disabled={sold || game.gold < shopPrice(game, egg.price) || storageUsed(game) >= game.bagCapacity} onClick={() => buyEgg(egg.id, slot)}>{sold ? 'Sold out' : `Buy · ${shopPrice(game, egg.price)} gold`}</button></div>; })}</div><div className="egg-shop-footer"><button className="egg-pack-button" disabled={game.gold < shopPrice(game, EGG_PACK_PRICE) || storageUsed(game) + 3 > game.bagCapacity || !!game.pendingEggPack?.length || cooldown > 0} onClick={buyEggPack}><span className="egg-pack-art" aria-hidden="true"><EggIcon egg="common" /><EggIcon egg="rare" /><EggIcon egg="legendary" /><b>?</b></span><span>Egg pack · 3 eggs<strong>{cooldown ? `Sold out · ${clock(cooldown)}` : `${shopPrice(game, EGG_PACK_PRICE)} gold`}</strong></span></button></div></> : petTab === 'breed' ? <><h3>Breed pets</h3><p>{breedSelection.length}/2 selected</p><p className="breed-eligibility-note">Only Adult or Prime pets that have not bred are shown. Duds cannot breed, and pets cannot breed with a parent.</p>{breedSelection.length === 2 && (() => { const parents = breedSelection.map(index => game.pets[index]); const odds = parents.every(Boolean) && breedingOdds(...parents); return odds && <p className="egg-fusion-odds">{Object.entries(odds).filter(([, chance]) => chance).map(([rarity, chance]) => `${chance}% ${rarity}`).join(' · ')}</p>; })()}<div className="breed-pets">{game.pets.map((pet, index) => ({ pet, index })).filter(({ pet }) => !pet.bred && !isDudPet(pet) && petAgeIndex(pet) >= 2).map(({ pet, index }) => <button className="breed-pet-button" key={`${pet.name}-${index}`} disabled={!!pet.bred || isDudPet(pet)} aria-pressed={breedSelection.includes(index)} onClick={() => { const next = breedSelection.includes(index) ? breedSelection.filter(item => item !== index) : breedSelection.length < 2 ? [...breedSelection, index] : [breedSelection[1], index]; setBreedSelection(next); setBreedPreviewOpen(next.length === 2); }}><PetCard pet={pet} active={breedSelection.includes(index)} />{pet.bred ? <span>Already bred</span> : isDudPet(pet) ? <span>Cannot breed</span> : null}</button>)}</div>{game.pets.filter(pet => !pet.bred && !isDudPet(pet)).length < 2 && <p>You need two available pets to breed.</p>}{breedSelection.length === 2 && !canBreedTogether(game.pets[breedSelection[0]], game.pets[breedSelection[1]]) && <p className="deck-note" role="status">A pet cannot breed with its parent. Choose another pair.</p>}<button disabled={breedSelection.length !== 2 || !canBreedTogether(game.pets[breedSelection[0]], game.pets[breedSelection[1]])} onClick={() => setBreedPreviewOpen(true)}>Review breeding</button>{breedPreviewOpen && breedSelection.length === 2 && canBreedTogether(game.pets[breedSelection[0]], game.pets[breedSelection[1]]) && <BreedPreview parents={breedSelection.map(index => game.pets[index])} game={game} onClose={() => setBreedPreviewOpen(false)} onBreed={() => { breedPets(); setBreedPreviewOpen(false); }} />}</> : petTab === 'sell' ? <><h3>Sell eggs</h3>{game.eggs.length ? <div className="egg-actions">{game.eggs.map((egg, index) => <div key={index}><span className="egg-sale-name"><EggIcon egg={egg} /> {eggName(egg)}</span><button onClick={() => sellEgg(index)}>Sell · {eggSalePrice(egg)} gold</button></div>)}</div> : <p>No eggs to sell.</p>}<h3>Sell pets</h3><div className="pet-sale-grid">{game.pets.map((pet, index) => <div className="pet-sale" key={`${pet.name}-${index}`}><PetCard pet={pet} /><span className="pet-sale-equipped" aria-hidden={!equippedPetIndexes(game).includes(index)}>{equippedPetIndexes(game).includes(index) ? `Equipped · Slot ${equippedPetIndexes(game).indexOf(index) + 1}` : "\u00a0"}</span><button onClick={() => (!isDudPet(pet) && (['epic', 'legendary', 'mythical'].includes(pet.rarity) || isUniquePet(pet))) ? setPetSaleConfirm({ index, pet }) : sellPet(index)}>Sell · {petSalePrice(pet)} gold</button></div>)}</div>{!game.pets.length && <p>No pets to sell.</p>}</> : null}{petSaleConfirm && <div className="egg-picker-backdrop"><section className="egg-picker-panel inventory-trash-confirm" role="alertdialog" aria-modal="true" aria-label="Confirm pet sale"><h3>Sell {petSaleConfirm.pet.name}?</h3><p>Sell this {petDisplayRarity(petSaleConfirm.pet)} pet for {petSalePrice(petSaleConfirm.pet)} gold?</p><div><button onClick={() => setPetSaleConfirm(null)}>Cancel</button><button onClick={() => { if (game.pets[petSaleConfirm.index] === petSaleConfirm.pet) sellPet(petSaleConfirm.index); setPetSaleConfirm(null); }}>Sell pet</button></div></section></div>}</div>;
}
function PetInfo() {
  return <div className="pet-info-guide"><h3>Pet collection &amp; chances</h3>
    <section className="pet-info-section"><h4>Hatching</h4><div className="pet-info-times"><span>Common <strong>1 min</strong></span><span>Uncommon <strong>2 min</strong></span><span>Rare <strong>3 min</strong></span><span>Epic <strong>4 min</strong></span><span>Legendary <strong>5 min</strong></span><span>Mythical <strong>10 min</strong></span></div><p>Mixed eggs take <strong>50% longer</strong>, plus <strong>10% per generation</strong>. Hatch from your inventory or pay to hatch early.</p></section>
    <section className="pet-info-section"><h4>Egg packs · 290 gold</h4><p><strong>45%</strong> common · <strong>25%</strong> uncommon · <strong>17%</strong> rare · <strong>9%</strong> epic · <strong>3%</strong> legendary · <strong>1%</strong> mythical. Legendary egg purchases have a <strong>10% chance</strong> to be mythical.</p></section>
    <section className="pet-info-section"><h4>Breeding</h4><p>Each pet can breed <strong>once</strong>, never with a parent; parents remain in your collection. Each parent trait has an <strong>70% chance</strong> of inheritance. Matching inherited traits <strong>combine</strong>; the changing preview shows examples, not guaranteed results. A pet with no inherited traits is a <strong>Dud</strong> and cannot breed. Inherited parent potentials receive a <strong>5–15% boost</strong>, rounded up. Each parent trait adds <strong>10%</strong> to breeding cost.</p><p>Two legendary pets have a <strong>10% chance</strong> for a mythical egg with an <strong>extra trait</strong>.</p><details className="pet-info-details"><summary>Breeding egg rarity chances</summary><div className="breeding-odds-list">{eggTiers.flatMap((first, index) => eggTiers.slice(index).map(second => { const odds = breedingOdds({ rarity: first }, { rarity: second }); return <p key={`${first}-${second}`}><strong>{first} + {second}</strong> → {Object.entries(odds || {}).filter(([, chance]) => chance).map(([rarity, chance]) => `${chance}% ${rarity}`).join(' · ')}</p>; }))}</div></details></section>
    <section className="pet-info-section"><h4>Pet growth</h4><p>Equipped pets gain XP from victories: <strong>100</strong> XP for Young, <strong>300</strong> for Adult and <strong>600</strong> for Prime. Each age unlocks a slot for future pet cards.</p></section><section className="pet-info-section"><h4>Traits &amp; collection</h4><p>Chance traits are capped at <strong>50%</strong>. Together, equipped pets can grant at most <strong>+1 energy</strong> and <strong>+1 card</strong> per turn, <strong>+100% attack damage</strong>, and <strong>50% enemy damage reduction</strong>. A mythical egg from two legendary parents gains an extra trait. Eggs give <strong>1–6 traits</strong>, increasing with egg rarity. Bred pets with more than six traits are <strong>Unique</strong>. Stronger rarities have better values. Selling an equipped pet unequips it.</p></section>
    <details className="pet-info-details"><summary>Trait chances by pet rarity</summary>{eggTiers.map(rarity => { const weights = petTraitWeights[rarity], total = weights.reduce((sum, weight) => sum + weight, 0); return <div className="pet-rarity-group" key={rarity}><div className="pet-rarity-heading"><strong>{rarity}</strong></div><div className="pet-trait-odds">{petTraitKeys.map((key, index) => <span key={key}>{petTraitLines({ [key]: petTraitValues[rarity][key] })[0].text} · {(100 * weights[index] / total).toFixed(1)}%</span>)}</div></div>; })}<p>Egg rarity determines how many different traits are rolled; displayed odds are for the first trait.</p></details><h4 className="pet-info-chances-title">Pet chances by egg</h4>{eggCatalog.map(egg => <details className={`pet-info-details info-${egg.id}`} key={egg.id}><summary>{egg.name} · view chances</summary>{eggTiers.filter(rarity => egg.chances[rarity]).map(rarity => <div className={`pet-rarity-group rarity-${rarity}`} key={rarity}><div className="pet-rarity-heading"><strong>{rarity}</strong><span>{egg.chances[rarity] || 0}% total · {Number(((egg.chances[rarity] || 0) / (rarity === 'mythical' ? 3 : 10)).toFixed(2))}% each</span></div><div className="pet-chance-grid">{petCatalog.filter(pet => pet.rarity === rarity).map(pet => <div className="pet-shop-card" key={pet.id}><PetCard pet={pet} /></div>)}</div></div>)}</details>)}
  </div>;
}
const questCatalog = [
  { id: 'level_2', name: 'Reach level 3 · Unlock the Upgrader', target: 3, levelTarget: 3, gold: 100 },
  { id: 'level_3', name: 'Reach level 4 · Unlock the Blacksmith', target: 4, levelTarget: 4, gold: 200 },
  { id: 'level_4', name: 'Reach level 5 · Unlock the Petkeeper', target: 5, levelTarget: 5, gold: 250 },
  { id: 'skeleton', name: 'Defeat 5 skeletons', target: 5, gold: 100 },
  { id: 'spider', name: 'Defeat 10 spiders', target: 10, gold: 200 },
  { id: 'cards', name: 'Buy 10 cards', target: 10, gold: 350 },
  { id: 'rock_clear', name: 'Clear Rocky Pass · Find the miner', target: 1, gold: 500 },
  { id: 'forest_clear', name: 'Clear Whispering Forest · Find Lily', target: 1, gold: 500 },
  { id: 'goblin', name: 'Defeat 4 goblins', target: 4, gold: 90 },
  { id: 'scorpion', name: 'Defeat 3 scorpions', target: 3, gold: 180 },
  { id: 'chests', name: 'Open 3 treasure chests', target: 3, gold: 120 },
  { id: 'ores', name: 'Collect 8 ores from miners', target: 8, gold: 140 },
  { id: 'enemies', name: 'Defeat 10 enemies', target: 10, gold: 175 },
];
const LEVEL_QUESTS = ['level_2', 'level_3', 'level_4'];
const QUEST_REFRESH_MS = 5 * 60 * 1000;
const initialQuestsComplete = game => LEVEL_QUESTS.every(id => game.questClaimed?.[id]);
const randomQuestIds = () => questCatalog.filter(quest => !quest.levelTarget && !['rock_clear', 'forest_clear'].includes(quest.id)).map(quest => quest.id);
function questProgressValue(game, quest) {
  if (quest.levelTarget) return game.level || 1;
  return Math.max(0, (game.questProgress?.[quest.id] || 0) - (['rock_clear', 'forest_clear'].includes(quest.id) ? 0 : (game.questBaselines?.[quest.id] || 0)));
}
function refillQuestSlots(game) {
  const eligible = randomQuestIds().filter(id => !game.questClaimed?.[id]);
  const active = [...new Set(game.quests || [])].filter(id => eligible.includes(id)).slice(0, 3);
  return [...active, ...shuffle(eligible.filter(id => !active.includes(id))).slice(0, 3 - active.length)];
}
function refreshQuests(game, now = Date.now()) {
  if (!initialQuestsComplete(game) || (game.questRefreshAt && now < game.questRefreshAt)) return game;
  const eligible = randomQuestIds();
  const current = [...new Set(game.quests || [])].filter(id => eligible.includes(id) && !game.questClaimed?.[id]).slice(0, 3);
  // Retain earned rewards on refresh; preserve legacy in-progress quests on first initialization.
  const retained = game.questRefreshAt ? current.filter(id => { const quest = questCatalog.find(item => item.id === id); return questProgressValue(game, quest) >= quest.target; }) : current;
  const fresh = shuffle(eligible.filter(id => !current.includes(id) && !retained.includes(id)));
  const fallback = shuffle(eligible.filter(id => !retained.includes(id) && !fresh.includes(id)));
  const quests = [...retained, ...fresh, ...fallback].slice(0, 3);
  const questBaselines = { ...game.questBaselines }, questClaimed = { ...game.questClaimed }, notified = { ...game.notified };
  for (const id of quests) if (!retained.includes(id)) {
    questBaselines[id] = game.questProgress?.[id] || 0;
    delete questClaimed[id]; delete notified[`quest:${id}`];
  }
  return { ...game, quests, questBaselines, questClaimed, notified, questRefreshAt: now + QUEST_REFRESH_MS };
}
function claimQuestInGame(game, id) {
  const quest = activeQuests(game).find(item => item.id === id);
  if (!quest || game.questClaimed?.[id] || questProgressValue(game, quest) < quest.target) return game;
  const claimed = { ...game, gold: game.gold + quest.gold, questClaimed: { ...game.questClaimed, [id]: true }, quests: (game.quests || []).filter(questId => questId !== id) };
  return initialQuestsComplete(claimed) && !claimed.questRefreshAt ? refreshQuests(claimed) : claimed;
}
function activeQuests(game) {
  const initial = LEVEL_QUESTS.filter(id => !game.questClaimed?.[id]);
  const story = [...(game.tutorial?.renRockTalked ? ['rock_clear'] : []), ...(game.tutorial?.renLilyTalked ? ['forest_clear'] : [])];
  const ids = initial.length ? [...initial, ...story] : [...new Set([...story, ...(game.quests || [])])];
  return ids.filter(id => !game.questClaimed?.[id]).map(id => questCatalog.find(quest => quest.id === id)).filter(Boolean);
}
function questReady(game) {
  return activeQuests(game).some(quest => questProgressValue(game, quest) >= quest.target);
}
const renNewsKind = game => { if (!(game.tutorial?.completed || game.tutorial?.overviewSeen || game.tutorial?.skipped)) return null; if (game.level >= 11 && !game.tutorial?.renTowerTalked) return 'tower'; if (game.questClaimed?.rock_clear && !game.tutorial?.renLilyTalked) return 'lily'; return game.level >= 5 && !game.tutorial?.renRockTalked ? 'rock' : null; };
const renHasNews = game => !!renNewsKind(game);
function QuestButton({ game, open }) {
  return <button className="inventory-control quest-button" onClick={open} aria-label="Open quests"><span className="control-label">Quests</span><span className="control-icon"><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#604433" d="M3 1h10v2h1v11h-2v1H2v-2H1V2h2z"/><path fill="#e6ca91" d="M3 2h9v11H3z"/><path fill="#a7794b" d="M5 5h5v1H5zm0 3h5v1H5zm0 3h3v1H5z"/></svg></span>{questReady(game) && <span className="quest-button-ready" aria-label="Quest reward ready">!</span>}</button>;
}
function TutorialClickArrow() { return <span className="tutorial-click-arrow" aria-hidden="true">▼</span>; }
function QuestMenu({ game, claimQuest, now = Date.now() }) {
  const quests = activeQuests(game);
  const seconds = Math.max(0, Math.ceil(((game.questRefreshAt || now) - now) / 1000));
  return <div className="quest-list">{initialQuestsComplete(game) && game.questRefreshAt && <p>New quests in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} · Completed quests stay until claimed.</p>}{quests.length ? quests.map(quest => { const progress = questProgressValue(game, quest), ready = progress >= quest.target; return <div className={`quest-entry ${ready ? 'quest-entry-ready' : ''}`} key={quest.id}><strong>{quest.name}</strong><span>{Math.min(progress, quest.target)}/{quest.target}{quest.gold ? ` · ${quest.gold} gold` : ' · Find Lily'}</span><button disabled={!ready} onClick={() => claimQuest(quest.id)}>Claim</button></div>; }) : <p>New quests arrive at the next refresh.</p>}</div>;
}
const skillCatalog = [
  { id: 'drain', name: 'Blood path', levels: ['Drain 5 health per hit', 'Drain 10 health per hit', 'Drain 15 health per hit'] },
  { id: 'gold', name: 'Fortune path', levels: ['+10% fight gold', '+20% fight gold; +10% chest gold', '+30% fight gold; +20% chest gold'] },
  { id: 'energy', name: 'Energy path', levels: ['+1 energy each turn', '+2 energy each turn', '+3 energy each turn'] },
  { id: 'attack', name: 'Power path', levels: ['+5% card damage', '+10% card damage; +1 block on attack', '+15% card damage; +2 block on attack'] },
  { id: 'hand', name: 'Hand path', levels: ['+1 card in hand', '+2 cards in hand', '+3 cards in hand'] },
];
const allGear = game => [...gearCatalog, ...(game?.fusedRelics || [])];
const gearById = (game, id) => allGear(game).find(item => item.id === id);
const relicEffects = item => {
  if (!item) return {};
  const effects = { ...(item.effects || {}) };
  if (['blood_ring', 'battery', 'lucky_coin', 'snake_fang'].includes(item.id) && effects[item.id] == null) effects[item.id] = 2;
  return effects;
};
const relicStrength = (game, id) => (game.equipment || []).reduce((sum, gearId) => sum + (relicEffects(gearById(game, gearId))[id] || 0), 0);
const skillCost = (id, rank) => 2 * (id === 'energy' ? 2 ** rank + 1 : rank + 1);
const skillNoticeVersion = game => game.skillNoticeVersion ?? (game.skillPoints > 0 ? 1 : 0);
const hasAffordableSkill = game => (game.level || 1) >= 5 && skillCatalog.some(skill => { const rank = game.skills?.[skill.id] || 0; return rank < skill.levels.length && (game.skillPoints || 0) >= skillCost(skill.id, rank); });
const showSkillNotice = game => hasAffordableSkill(game) && skillNoticeVersion(game) > (game.skillNoticeSeenAt ?? 0);
const acknowledgeSkillNotice = game => ({ ...game, skillNoticeSeenAt: skillNoticeVersion(game) });
const minerLocation = (miner, scene, cleared) => {
  const full = miner?.recruited && miner.ores.length >= minerCapacity(miner);
  if (scene === 'base' && full) return 'base';
  if (scene === 'cave' && (miner?.recruited ? !full : cleared)) return 'cave';
  return null;
};
function progressUpdates(game, now = Date.now()) {
  const pending = [], flags = {};
  for (const quest of activeQuests(game)) {
    const key = `quest:${quest.id}`;
    if (questProgressValue(game, quest) >= quest.target && !game.questClaimed?.[quest.id] && !game.notified?.[key]) { pending.push(`Quest complete: ${quest.name}. Open Quests to claim your reward.`); flags[key] = true; }
  }
  for (const area of ['desert', 'peaks', 'forest', 'tower']) {
    const key = `area:${area}`;
    if (game.level >= AREA_LEVELS[area] && !game.notified?.[key]) { pending.push(`New area unlocked: ${AREA_NAMES[area]}!`); flags[key] = true; }
  }
  for (const egg of game.eggs || []) { const key = `egg:${egg.id}`; if (egg?.id && eggReady(egg, now) && !game.notified?.[key]) { pending.push(`${eggName(egg)} is ready to hatch in your inventory!`); flags[key] = true; } }
  return { pending, flags };
}
const hasRelic = (game, id) => relicStrength(game, id) > 0;
const shopPrice = (game, price) => hasRelic(game, 'silk_purse') ? Math.ceil(price * .8) : price;
const petCollectionCapacity = game => (game.petCapacity || 3) + (hasRelic(game, 'pet_satchel') ? 3 : 0);
function syncNestEggs(game, now = Date.now()) {
  const boosted = hasRelic(game, 'warm_nest'); let changed = false;
  const eggs = (game.eggs || []).map(egg => {
    if (!egg || typeof egg !== 'object' || !egg.readyAt || egg.readyAt <= now || !!egg.nestBoosted === boosted) return egg;
    changed = true;
    return { ...egg, readyAt: now + (egg.readyAt - now) * (boosted ? 1 / 1.5 : 1.5), nestBoosted: boosted };
  });
  return changed ? { ...game, eggs } : game;
}
const randomizedRound = value => Math.floor(value) + (Math.random() < value % 1 ? 1 : 0);
const gearBonus = (game, stat) => (game.equipment || []).reduce((sum, id) => sum + (gearById(game, id)?.[stat] || 0), 0);
const relicDescription = item => (item.id.startsWith('fused-') ? '' : item.description) || [item.attack ? `+${item.attack} attack` : '', item.block ? `+${item.block} block` : '', ...Object.entries(relicEffects(item)).map(([id, value]) => `${gearCatalog.find(entry => entry.id === id)?.name || id} ×${Number(value.toFixed(2))}`)].filter(Boolean).join(' · ') || item.description || 'Relic';

function shuffle(cards) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function equipGearInGame(game, id) {
  if (!game.ownedGear.includes(id)) return game;
  const item = gearById(game, id);
  if (!item) return game;
  const equipped = game.equipment.includes(id);
  if (equipped && storageUsed(game) >= game.bagCapacity) return game;
  if (item.slot === 'Relic' && !equipped) {
    const equippedRelics = game.equipment.filter(gearId => gearById(game, gearId)?.slot === 'Relic');
    if (equippedRelics.length >= game.relicSlots) return game;
    return { ...game, equipment: [...game.equipment, id], backpack: game.backpack.filter(entry => entry !== `gear:${id}`) };
  }
  const replaced = game.equipment.filter(gearId => gearById(game, gearId)?.slot === item.slot);
  const equipment = game.equipment.filter(gearId => !replaced.includes(gearId));
  const backpack = game.backpack.filter(entry => entry !== `gear:${id}`);
  return { ...game, equipment: equipped ? game.equipment.filter(gearId => gearId !== id) : [...equipment, id], backpack: equipped ? [...game.backpack, `gear:${id}`] : [...backpack, ...replaced.map(gearId => `gear:${gearId}`)] };
}
// Keep explicit relic positions separately from the compact equipment list.
function relicAssignments(game) {
  const count = Math.max(1, Math.min(3, game.relicSlots || 1));
  const equipped = (game.equipment || []).filter(id => gearById(game, id)?.slot === 'Relic');
  const seen = new Set();
  const slots = Array.from({ length: count }, (_, index) => {
    const id = game.relicAssignments?.[index];
    if (!id || !equipped.includes(id) || seen.has(id)) return null;
    seen.add(id); return id;
  });
  for (const id of equipped) if (!seen.has(id)) { const empty = slots.indexOf(null); if (empty >= 0) { slots[empty] = id; seen.add(id); } }
  return slots;
}
function moveGearToEquipment(game, source, target) {
  if (!source || !target || !['Helmet', 'Chest', 'Legs', 'Relic'].includes(target.slot)) return game;
  const entry = source.kind === 'item' ? game.backpack?.[source.index] : null;
  const id = source.kind === 'item' && entry === source.entry && entry?.startsWith('gear:') ? entry.slice(5) : source.kind === 'equipped' ? source.id : null;
  const item = id && gearById(game, id);
  if (!item || item.slot !== target.slot || !game.ownedGear.includes(id)) return game;
  const equipped = game.equipment.includes(id);
  if (source.kind === 'equipped' ? !equipped : equipped) return game;
  const relics = relicAssignments(game);
  if (target.slot === 'Relic') {
    if (!Number.isInteger(target.index) || target.index < 0 || target.index >= relics.length) return game;
    const from = relics.indexOf(id), replaced = relics[target.index];
    if (from === target.index) return game;
    if (from >= 0) relics[from] = replaced || null;
    relics[target.index] = id;
    const equipment = game.equipment.filter(gearId => gearById(game, gearId)?.slot !== 'Relic');
    const backpack = [...game.backpack];
    if (source.kind === 'item') { backpack.splice(source.index, 1); if (replaced) backpack.push(`gear:${replaced}`); }
    return { ...game, equipment: [...equipment, ...relics.filter(Boolean)], relicAssignments: relics, backpack };
  }
  if (source.kind === 'equipped') return game;
  const replaced = game.equipment.filter(gearId => gearById(game, gearId)?.slot === target.slot);
  const backpack = [...game.backpack]; backpack.splice(source.index, 1); backpack.push(...replaced.map(gearId => `gear:${gearId}`));
  return { ...game, equipment: [...game.equipment.filter(gearId => !replaced.includes(gearId)), id], backpack };
}
function moveToInventorySlot(game, source, targetIndex) {
  if (!source || !Number.isInteger(targetIndex) || targetIndex < 0 || targetIndex >= Math.max(storageUsed(game), game.bagCapacity)) return game;
  if (source.kind === 'equipped') {
    const item = gearById(game, source.id);
    if (!item || !game.equipment.includes(source.id)) return game;
    const targetEntry = game.backpack[targetIndex], targetItem = targetEntry && inventoryItem(targetEntry, game);
    if (targetItem?.kind === 'gear' && targetItem.slot === item.slot) return moveGearToEquipment(game, { kind: 'item', index: targetIndex, entry: targetEntry }, { slot: item.slot, index: item.slot === 'Relic' ? relicAssignments(game).indexOf(source.id) : undefined });
    if (targetIndex < storageUsed(game) || storageUsed(game) >= game.bagCapacity) return game;
    const relics = relicAssignments(game).map(id => id === source.id ? null : id);
    return { ...game, equipment: game.equipment.filter(id => id !== source.id), relicAssignments: relics, backpack: [...game.backpack, `gear:${source.id}`] };
  }
  if (source.kind === 'item' && game.backpack[source.index] === source.entry && targetIndex < game.backpack.length && targetIndex !== source.index) {
    const backpack = [...game.backpack]; const [item] = backpack.splice(source.index, 1); backpack.splice(targetIndex, 0, item); return { ...game, backpack };
  }
  if (source.kind === 'egg' && game.eggs[source.index]?.id === source.id) {
    const eggIndex = targetIndex - game.backpack.length;
    if (eggIndex < 0 || eggIndex >= game.eggs.length || eggIndex === source.index) return game;
    const eggs = [...game.eggs]; const [egg] = eggs.splice(source.index, 1); eggs.splice(eggIndex, 0, egg); return { ...game, eggs };
  }
  return game;
}
const nearTent = position => Math.abs(position - 47) <= 7 && position < 50;
const newMiner = () => ({ recruited: false, ores: [], capacity: 5, speed: 0, luck: 0, cardSlotCount: 1, nextMineAt: null, rateVersion: 2 });
const minerSlotCount = miner => Math.min(3, Math.max(1, miner?.cardSlotCount || 1, ...(miner?.specialSlots || []).map((card, index) => card ? index + 1 : 1)));
function buyMinerCardSlot(game, key) { const miner = getMiner(game, key); if (!miner?.recruited) return game; const count = minerSlotCount(miner), cost = count === 1 ? 500 : 1000; if (count >= 3 || game.gold < cost) return game; return putMiner({ ...game, gold: game.gold - cost }, key, { ...miner, cardSlotCount: count + 1 }); }
const minerKey = number => number === 1 ? 'miner' : `miner${number}`;
const minerNumber = key => key === 'miner' ? 1 : Number(/^miner([1-9][0-9]*)$/.exec(key)?.[1] || 0);
const getMiner = (game, key) => key === 'miner' || key === 'miner2' ? game[key] : game.extraMiners?.[key];
const putMiner = (game, key, worker) => key === 'miner' || key === 'miner2' ? { ...game, [key]: worker } : { ...game, extraMiners: { ...game.extraMiners, [key]: worker } };
const hiredMinerKeys = game => ['miner', 'miner2', ...Object.keys(game.extraMiners || {}).sort((a, b) => minerNumber(a) - minerNumber(b))].filter(key => getMiner(game, key)?.recruited);
const minerHome = key => ({ 1: 50, 2: 27 }[minerNumber(key)] ?? [70, 14, 82, 38, 61, 20][(minerNumber(key) - 3) % 6]);
const minerSkin = key => ['#bd8b68', '#81583f', '#e0b88e', '#a16d4e', '#d19a75', '#704a38'][(minerNumber(key) - 1) % 6];
const minerTimer = (miner, now) => { if (!miner?.recruited) return 'Not hired'; if (miner.ores.length >= minerCapacity(miner)) return 'Full'; if (!miner.nextMineAt) return 'Waiting'; const seconds = Math.max(0, Math.ceil((miner.nextMineAt - now) * minerDrillMultiplier(miner) / (1 - Math.min(3, miner.speed || 0) * .15) / 1000)); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; };
const minerInterval = (speed = 0, drills = 0, multiplier = 1.5 ** drills) => Math.round((120000 + Math.random() * 180000) * (1 - speed * .15) / (1.5 * multiplier));
function collectMinerOres(game, now = Date.now(), key = 'miner') {
  const miner = getMiner(game, key);
  if (!miner) return game;
  const free = Math.max(0, game.bagCapacity - storageUsed(game));
  const taken = miner.ores.slice(0, free);
  if (!taken.length) return game;
  const ores = miner.ores.slice(taken.length);
  return putMiner({ ...game, backpack: [...game.backpack, ...taken.map(id => `junk:${id}`)], questProgress: { ...game.questProgress, ores: (game.questProgress?.ores || 0) + taken.length } }, key, { ...miner, ores, nextMineAt: ores.length >= minerCapacity(miner) ? null : miner.nextMineAt || now + minerInterval(miner.speed, 0, minerDrillMultiplier(miner)) });
}
function nearbyMinerWithOres({ game, scene, position, caveMiners = {}, campMiner = {}, campMiner2 = {}, extraCampMiners = {} }) {
  if (!['base', 'cave'].includes(scene)) return null;
  return hiredMinerKeys(game).map(key => {
    const miner = getMiner(game, key);
    if (!miner?.ores?.length) return null;
    if (scene === 'base') {
      const visual = key === 'miner' ? campMiner : key === 'miner2' ? campMiner2 : extraCampMiners[key];
      return visual?.phase === 'waiting' ? { key, x: visual.x } : null;
    }
    const visual = caveMiners[key];
    if (visual?.phase === 'hidden' || (!visual && miner.ores.length >= minerCapacity(miner))) return null;
    return { key, x: visual?.x ?? minerHome(key) };
  }).filter(worker => worker && Math.abs(position - worker.x) <= 4).sort((a, b) => Math.abs(position - a.x) - Math.abs(position - b.x))[0] || null;
}
function hireMiner(game, key, now = Date.now()) {
  const number = minerNumber(key), hired = hiredMinerKeys(game).length;
  const worker = getMiner(game, key) || newMiner(), cost = number * 100;
  if (!number || number !== hired + 1 || worker.recruited || game.gold < cost || (number > 1 && (!game.miner?.recruited || game.level < number))) return game;
  return putMiner({ ...game, gold: game.gold - cost }, key, { ...worker, recruited: true, rateVersion: 2, nextMineAt: now + minerInterval(worker.speed, 0, minerDrillMultiplier(worker)) });
}
function upgradeMinerInGame(game, key, stat, now = Date.now()) {
  if (!minerNumber(key) || !['capacity', 'speed', 'luck'].includes(stat)) return game;
  const worker = getMiner(game, key); if (!worker?.recruited) return game;
  const rank = worker[stat], cost = stat === 'capacity' ? 100 + (rank - 5) * 40 : 150 + rank * 75;
  if (game.gold < cost || (stat !== 'capacity' && rank >= 3) || (stat === 'capacity' && rank >= 20)) return game;
  const updated = { ...worker, [stat]: rank + 1 };
  if (stat === 'capacity' && !updated.nextMineAt && updated.ores.length < minerCapacity(updated)) updated.nextMineAt = now + minerInterval(updated.speed, 0, minerDrillMultiplier(updated));
  if (stat === 'speed' && updated.nextMineAt > now) updated.nextMineAt = now + Math.round((updated.nextMineAt - now) * (1 - updated.speed * .15) / (1 - worker.speed * .15));
  return putMiner({ ...game, gold: game.gold - cost }, key, updated);
}
function setMinerSpecialCard(game, key, slot, cardId, now = Date.now()) {
  const miner = getMiner(game, key); if (!miner?.recruited || !Number.isInteger(slot) || slot < 0 || slot >= minerSlotCount(miner)) return game;
  const slots = Array.from({ length: minerSlotCount(miner) }, (_, index) => miner.specialSlots?.[index] || null);
  const previous = slots[slot];
  const card = cardId ? (game.specialCards || []).find(item => item.id === cardId && specialInfo(item.role) && specialInfo(item.role).target !== 'farmer') : null;
  if ((cardId && !card) || (!cardId && !previous) || (card && slots.some((other, index) => index !== slot && other?.role === card.role))) return game;
  const oldMultiplier = minerDrillMultiplier(miner);
  slots[slot] = card;
  const updated = { ...miner, cardSlotCount: minerSlotCount(miner), specialSlots: slots };
  const newMultiplier = minerDrillMultiplier(updated);
  if (updated.ores.length >= minerCapacity(updated)) updated.nextMineAt = null;
  else if (!updated.nextMineAt) updated.nextMineAt = now + minerInterval(updated.speed, 0, newMultiplier);
  else if (updated.nextMineAt > now && oldMultiplier !== newMultiplier) updated.nextMineAt = now + Math.round((updated.nextMineAt - now) * oldMultiplier / newMultiplier);
  const available = (game.specialCards || []).filter(item => item.id !== cardId);
  return putMiner({ ...game, specialCards: previous ? [...available, previous] : available }, key, updated);
}
function upgradeSpecialCard(game, id, now = Date.now()) {
  const keys = ['miner', 'miner2', ...Object.keys(game.extraMiners || {})];
  const owner = keys.find(key => getMiner(game, key)?.specialSlots?.some(card => card?.id === id));
  const worker = owner && getMiner(game, owner);
  const farmerIndex = (game.farmers || []).findIndex(farmer => farmer.specialSlots?.some(card => card?.id === id));
  const farmer = farmerIndex >= 0 ? game.farmers[farmerIndex] : null;
  const card = worker ? worker.specialSlots.find(item => item?.id === id) : farmer ? farmer.specialSlots.find(item => item?.id === id) : (game.specialCards || []).find(item => item.id === id);
  const cost = card && specialUpgradeCost(card);
  if (!cost || game.gold < cost) return game;
  const upgraded = { ...card, level: specialLevel(card) + 1 };
  if (farmer) { const changed = adjustFarmerSchedule(farmer, { ...farmer, specialSlots: farmer.specialSlots.map(item => item?.id === id ? upgraded : item) }, now); return { ...game, gold: game.gold - cost, farmers: game.farmers.map((item, i) => i === farmerIndex ? changed : item) }; }
  if (!worker) return { ...game, gold: game.gold - cost, specialCards: game.specialCards.map(item => item.id === id ? upgraded : item) };
  const updated = { ...worker, specialSlots: worker.specialSlots.map(item => item?.id === id ? upgraded : item) };
  const oldMultiplier = minerDrillMultiplier(worker), newMultiplier = minerDrillMultiplier(updated);
  if (updated.nextMineAt > now && oldMultiplier !== newMultiplier) updated.nextMineAt = now + Math.round((updated.nextMineAt - now) * oldMultiplier / newMultiplier);
  else if (!updated.nextMineAt && updated.ores.length < minerCapacity(updated)) updated.nextMineAt = now + minerInterval(updated.speed, 0, newMultiplier);
  return putMiner({ ...game, gold: game.gold - cost }, owner, updated);
}
function buySpecialCard(game, role) {
  const item = specialInfo(role);
  if (!item || !(game.specialStock || []).includes(role) || game.gold < shopPrice(game, item.price)) return game;
  const card = { id: `special-${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role };
  return { ...game, collectedCardRoles: knownCardRoles(game, [card]), gold: game.gold - shopPrice(game, item.price), specialStock: game.specialStock.filter(entry => entry !== role), specialCards: [...(game.specialCards || []), card], questProgress: { ...game.questProgress, cards: (game.questProgress?.cards || 0) + 1 } };
}
function advanceMiner(miner, now) {
  if (!miner?.recruited || !miner.nextMineAt || now < miner.nextMineAt || miner.ores.length >= minerCapacity(miner)) return miner;
  let next = miner.nextMineAt; const ores = [...miner.ores];
  while (next <= now && ores.length < minerCapacity(miner)) {
    const rawRoll = Math.random() + miner.luck * .07;
    const roll = 1 - (1 - rawRoll) / (3 ** minerCardCount(miner, 'clover'));
    const diamond = Math.random() < Math.min(.05, .005 * (1 + miner.luck * .25) * 3 ** minerCardCount(miner, 'clover'));
    const ore = diamond ? 'diamond_ore' : roll > .9 ? 'gold_ore' : roll > .55 ? 'iron_ore' : 'copper_ore';
    ores.push(...Array(Math.min(minerYield(miner), minerCapacity(miner) - ores.length)).fill(ore));
    next += minerInterval(miner.speed, 0, minerDrillMultiplier(miner));
  }
  return { ...miner, ores, nextMineAt: ores.length >= minerCapacity(miner) ? null : next };
}
function hireMinerCollector(game, now = Date.now()) {
  if (!game.miner?.recruited || game.minerCollectorHired || game.gold < 500) return game;
  return { ...game, gold: game.gold - 500, minerCollectorHired: true, minerCollectorHiredAt: now, minerCollectorGold: 0 };
}
function advanceMinersWithCollector(game, now) {
  if (!game.minerCollectorHired) return game;
  let result = game, gold = 0, count = 0;
  for (const key of hiredMinerKeys(game)) {
    let worker = getMiner(result, key), changed = false, steps = 0;
    while (steps++ < 10000) {
      if (worker.ores.length >= minerCapacity(worker)) {
        gold += worker.ores.reduce((sum, id) => sum + (junkCatalog.find(item => item.id === id)?.value || 0), 0);
        count += worker.ores.length;
        const at = Math.min(now, Math.max(game.minerCollectorHiredAt || 0, worker.nextMineAt || now));
        worker = { ...worker, ores: [], nextMineAt: at + minerInterval(worker.speed, 0, minerDrillMultiplier(worker)) };
        changed = true;
      }
      if (!worker.nextMineAt || worker.nextMineAt > now) break;
      const at = worker.nextMineAt;
      worker = advanceMiner(worker, at);
      if (worker.ores.length >= minerCapacity(worker)) worker = { ...worker, nextMineAt: at };
      changed = true;
    }
    if (changed) result = putMiner(result, key, worker);
  }
  return result === game ? game : { ...result, gold: result.gold + gold, minerCollectorGold: (result.minerCollectorGold || 0) + gold, questProgress: { ...result.questProgress, ores: (result.questProgress?.ores || 0) + count } };
}
const newFarmer = () => ({ crops: [], capacity: 5, speed: 0, luck: 0, cardSlotCount: 1, specialSlots: [], nextHarvestAt: null });
const farmerCard = (farmer, role) => (farmer?.specialSlots || []).find(card => card?.role === role);
const farmerCapacity = farmer => (farmer?.capacity || 0) + (farmerCard(farmer, 'crate') ? 10 + 5 * (specialLevel(farmerCard(farmer, 'crate')) - 1) : 0);
const farmerMultiplier = farmer => farmerCard(farmer, 'sun_charm') ? Math.min(2, 1.5 + .05 * (specialLevel(farmerCard(farmer, 'sun_charm')) - 1)) : 1;
const farmerYield = farmer => farmerCard(farmer, 'compost') ? Math.min(5, specialLevel(farmerCard(farmer, 'compost')) + 1) : 1;
const farmerSlotCount = farmer => Math.max(1, Math.min(3, farmer?.cardSlotCount || 1));
const farmerInterval = (speed, multiplier = 1) => Math.round(120000 * (1 - Math.min(3, speed || 0) * .15) / multiplier);
function adjustFarmerSchedule(previous, updated, now) {
  const oldMultiplier = farmerMultiplier(previous), nextMultiplier = farmerMultiplier(updated);
  if (updated.crops.length >= farmerCapacity(updated)) return { ...updated, nextHarvestAt: null };
  if (!updated.nextHarvestAt) return { ...updated, nextHarvestAt: now + farmerInterval(updated.speed, nextMultiplier) };
  if (updated.nextHarvestAt > now && oldMultiplier !== nextMultiplier) return { ...updated, nextHarvestAt: now + Math.round((updated.nextHarvestAt - now) * oldMultiplier / nextMultiplier) };
  return updated;
}
function setFarmerSpecialCard(game, farmerIndex, slot, cardId, now = Date.now()) {
  const farmer = game.farmers?.[farmerIndex]; if (!farmer || !Number.isInteger(slot) || slot < 0 || slot >= farmerSlotCount(farmer)) return game;
  const slots = Array.from({ length: farmerSlotCount(farmer) }, (_, i) => farmer.specialSlots?.[i] || null), previous = slots[slot];
  const card = cardId ? (game.specialCards || []).find(item => item.id === cardId && specialInfo(item.role)?.target === 'farmer') : null;
  if ((cardId && !card) || (!cardId && !previous) || (card && slots.some((other, i) => i !== slot && other?.role === card.role))) return game;
  slots[slot] = card; const updated = adjustFarmerSchedule(farmer, { ...farmer, specialSlots: slots }, now);
  const available = (game.specialCards || []).filter(item => item.id !== cardId);
  return { ...game, specialCards: previous ? [...available, previous] : available, farmers: game.farmers.map((item, i) => i === farmerIndex ? updated : item) };
}
function buyFarmerCardSlot(game, farmerIndex) {
  const farmer = game.farmers?.[farmerIndex]; if (!farmer) return game; const count = farmerSlotCount(farmer), cost = count === 1 ? 500 : 1000;
  if (count >= 3 || game.gold < cost) return game;
  return { ...game, gold: game.gold - cost, farmers: game.farmers.map((item, i) => i === farmerIndex ? { ...farmer, cardSlotCount: count + 1 } : item) };
}
function hireFarmer(game, now = Date.now()) {
  const farmers = game.farmers || [], number = farmers.length + 1, cost = number * 100;
  if (!forestCleared(game) || !game.tutorial?.lilyIntroduced || number > game.level || game.gold < cost) return game;
  return { ...game, gold: game.gold - cost, farmers: [...farmers, { ...newFarmer(), nextHarvestAt: now + farmerInterval(0) }] };
}
function advanceFarmer(worker, now, random = Math.random) {
  if (!worker?.nextHarvestAt || now < worker.nextHarvestAt || worker.crops.length >= farmerCapacity(worker)) return worker;
  let next = worker.nextHarvestAt; const crops = [...worker.crops];
  while (next <= now && crops.length < farmerCapacity(worker)) {
    const roll = Math.min(.999, random() + (worker.luck || 0) * .07);
    const crop = roll >= .85 ? 'pumpkin' : roll >= .55 ? 'carrot' : 'wheat';
    crops.push(...Array(Math.min(farmerYield(worker), farmerCapacity(worker) - crops.length)).fill(crop));
    next += farmerInterval(worker.speed, farmerMultiplier(worker));
  }
  return { ...worker, crops, nextHarvestAt: crops.length >= farmerCapacity(worker) ? null : next };
}
function hireCollector(game, now = Date.now()) {
  if (game.collectorHired || !game.tutorial?.lilyIntroduced || game.gold < 500) return game;
  return { ...game, gold: game.gold - 500, collectorHired: true, collectorHiredAt: now, collectorGold: 0 };
}
function advanceFarmWithCollector(game, now, random = Math.random) {
  if (!game.collectorHired) return game;
  let gold = 0, changed = false;
  const farmers = (game.farmers || []).map(original => {
    let worker = original, steps = 0;
    while (steps++ < 10000) {
      if (worker.crops.length >= farmerCapacity(worker)) {
        gold += worker.crops.reduce((sum, id) => sum + (cropCatalog.find(crop => crop.id === id)?.value || 0), 0);
        const collectedAt = Math.min(now, Math.max(game.collectorHiredAt || 0, worker.nextHarvestAt || now));
        worker = { ...worker, crops: [], nextHarvestAt: collectedAt + farmerInterval(worker.speed, farmerMultiplier(worker)) };
        changed = true;
      }
      if (!worker.nextHarvestAt || worker.nextHarvestAt > now) break;
      const at = worker.nextHarvestAt;
      worker = advanceFarmer(worker, at, random);
      if (worker.crops.length >= farmerCapacity(worker)) worker = { ...worker, nextHarvestAt: at };
      changed = true;
    }
    return worker;
  });
  return changed ? { ...game, farmers, gold: game.gold + gold, collectorGold: (game.collectorGold || 0) + gold } : game;
}
function collectFarmerCrops(game, index, now = Date.now()) {
  const worker = game.farmers?.[index], free = Math.max(0, game.bagCapacity - storageUsed(game));
  if (!worker || !worker.crops.length || !free) return game;
  const taken = worker.crops.slice(0, free), crops = worker.crops.slice(taken.length);
  const updated = { ...worker, crops, nextHarvestAt: crops.length >= farmerCapacity(worker) ? null : worker.nextHarvestAt || now + farmerInterval(worker.speed, farmerMultiplier(worker)) };
  return { ...game, backpack: [...game.backpack, ...taken.map(id => `crop:${id}`)], farmers: game.farmers.map((item, i) => i === index ? updated : item) };
}
function upgradeFarmer(game, index, stat, now = Date.now()) {
  const worker = game.farmers?.[index]; if (!worker || !['capacity', 'speed', 'luck'].includes(stat)) return game;
  const rank = worker[stat] || 0, maxed = stat === 'capacity' ? rank >= 20 : rank >= 3;
  const cost = stat === 'capacity' ? 100 + (rank - 5) * 40 : 150 + rank * 75;
  if (maxed || game.gold < cost) return game;
  const updated = { ...worker, [stat]: rank + 1 };
  if (stat === 'capacity' && !updated.nextHarvestAt) updated.nextHarvestAt = now + farmerInterval(updated.speed, farmerMultiplier(updated));
  if (stat === 'speed' && updated.nextHarvestAt > now) updated.nextHarvestAt = now + Math.round((updated.nextHarvestAt - now) * farmerInterval(updated.speed, farmerMultiplier(updated)) / farmerInterval(worker.speed, farmerMultiplier(worker)));
  return { ...game, gold: game.gold - cost, farmers: game.farmers.map((item, i) => i === index ? updated : item) };
}
function sellCrops(game, index = null) {
  const sold = game.backpack.map((entry, i) => ({ entry, i, item: inventoryItem(entry, game) })).filter(row => row.item?.kind === 'crop' && (index === null || row.i === index));
  if (!sold.length) return game;
  const indexes = new Set(sold.map(row => row.i));
  return { ...game, gold: game.gold + sold.reduce((sum, row) => sum + row.item.value, 0), backpack: game.backpack.filter((_, i) => !indexes.has(i)) };
}
const ENEMY_RESPAWN_MS = 120000;
const BLACKSMITH_RESTOCK_MS = 60000;
function rollBlacksmithStock(previous = []) {
  return shuffle(gearCatalog.filter(item => item.slot !== 'Relic' && !previous.includes(item.id))).slice(0, 3).map(item => item.id);
}
function newBlacksmith(previous = [], now = Date.now()) {
  const stock = rollBlacksmithStock(previous);
  const relicStock = shuffle(gearCatalog.filter(item => item.slot === 'Relic')).slice(0, 3).map(item => item.id);
  const prices = Object.fromEntries(stock.map(id => { const item = gearCatalog.find(gear => gear.id === id); const [low, high] = armorPriceRanges[item.material || 'iron']; return [id, Math.round((low + Math.random() * (high - low)) / 10) * 10]; }));
  return { stock, relicStock, prices, lastOffered: stock, refreshAt: now + BLACKSMITH_RESTOCK_MS };
}
function visibleAreaEnemies(area, now = Date.now()) {
  return (area?.roster || []).filter(enemy => (area.defeatedUntil?.[enemy.id] || 0) <= now);
}
const rockyPassCleared = game => !!(game?.questProgress?.rock_clear || game?.questClaimed?.rock_clear || game?.miner?.recruited || game?.miner2?.recruited);
const forestCleared = game => !!(game?.questProgress?.forest_clear || game?.questClaimed?.forest_clear);
const areaEnemiesForGame = (game, areaId, area, now = Date.now()) => (areaId === 'cave' && rockyPassCleared(game)) || (areaId === 'forest' && forestCleared(game)) ? [] : visibleAreaEnemies(area, now);
function reenterTowerFloor(area) {
  return { ...area, defeatedUntil: {} };
}
function reenterArea(area, now = Date.now()) {
  return { ...area, defeatedUntil: Object.fromEntries(Object.entries(area.defeatedUntil || {}).filter(([, until]) => until > now)) };
}
const freshBattleDeck = game => ({ hand: [], discard: [], draw: shuffle(game.cards) });
const handLimit = game => 3 + Math.max(0, Math.min(3, game.skills?.hand || 0)) + Math.max(0, Number(game.petExtraHand) || 0) + (hasRelic(game, 'scholars_deck') ? 2 : 0);
function drawCards(game, count) {
  count = Math.min(count, handLimit(game));
  let draw = [...game.draw], discard = [...game.discard], hand = [...game.hand];
  while (hand.length < count && (draw.length || discard.length)) {
    if (!draw.length) { draw = shuffle(discard); discard = []; }
    hand.push(draw.pop());
  }
  return { ...game, draw, discard, hand };
}
const jumpArcHeight = progress => 90 * Math.sin(Math.PI * Math.max(0, Math.min(1, progress)));
function encounterEnemyCount(game, available) {
  const tutorial = game.tutorial || {};
  if (!tutorial.skipped && !tutorial.completed && !tutorial.overviewSeen && !tutorial.won) return Math.min(available, 1);
  const roll = Math.random();
  return Math.min(available, game.encounterArea === 'field' ? (roll < .5 ? 1 : 2) : game.towerEncounter ? (roll < .5 ? 2 : roll < .9 ? 3 : 4) : (roll < .15 ? 1 : roll < .6 ? 2 : 3));
}
function makeEnemyStats(level, type, area) {
  const baseHealth = Math.ceil((level === 1 ? 48 + Math.floor(Math.random() * 13) : 80 + level * 15 + Math.floor(Math.random() * 21)) / 2);
  const enemyMaxHealth = area === 'field' ? Math.ceil(baseHealth / 2) : area === 'cave' ? Math.ceil(baseHealth * .75) : ['desert', 'peaks', 'forest'].includes(area) ? Math.ceil(baseHealth * .6) : baseHealth;
  const basePower = level === 1 ? 3 + Math.floor(Math.random() * 3) : 6 + level * 2 + Math.floor(Math.random() * 5);
  const enemyPower = area === 'cave' ? Math.max(1, Math.ceil(basePower * .75)) : basePower;
  return { enemyMaxHealth, enemyHealth: enemyMaxHealth, enemyPower, enemyMove: rollEnemyMove(enemyPower, type, area) };
}
function newGame(level = 1, previousCards = null, gold = 70, backpack = [], crew = [], progress = {}) {
  const starterPool = [ { role: 'punch', value: 5 }, { role: 'kick', value: 6 } ];
  const retained = previousCards?.filter(card => !retiredCards.has(card.role));
  const cards = retained ? (retained.length ? retained : [{ role: 'punch', value: 5, id: 'starter-fallback', level: 1 }]) : [...Array.from({ length: 3 }, (_, index) => ({ ...starterPool[Math.floor(Math.random() * starterPool.length)], id: `starter-${index}`, level: 1 })), ...Array.from({ length: 2 }, (_, index) => ({ role: 'blk', value: 5, id: `starter-block-${index}`, level: 1 }))];
  const enemyStats = makeEnemyStats(level);
  const maxHealth = 100 + (level - 1) * 10;
  return { level, collectedCardRoles: knownCardRoles(progress, cards), powerProgressVersion: 1, cardSetVersion: 1, cardBalanceVersion: 1, skillProgressVersion: 1, tutorialGrantVersion: 1, fusedRelics: progress.fusedRelics || [], relicSlots: progress.relicSlots || 1, relicAssignments: progress.relicAssignments, petSlots: petSlotCount(progress), activePets: progress.activePets, farmers: progress.farmers || [], collectorHired: !!progress.collectorHired, collectorHiredAt: progress.collectorHiredAt || null, collectorGold: progress.collectorGold || 0, minerCollectorHired: !!progress.minerCollectorHired, minerCollectorHiredAt: progress.minerCollectorHiredAt || null, minerCollectorGold: progress.minerCollectorGold || 0, chestAreas: progress.chestAreas || {}, miner: progress.miner || newMiner(), miner2: progress.miner2 || newMiner(), extraMiners: progress.extraMiners || {}, specialCards: progress.specialCards || [], specialStock: progress.specialStock ?? rollSpecialStock(), skillsIntroduced: !!progress.skillsIntroduced, notified: progress.notified || {}, worldAreas: progress.worldAreas || {}, defeatCounts: progress.defeatCounts || {}, blacksmith: progress.blacksmith || newBlacksmith(), character: progress.character || defaultCharacter, xp: progress.xp || 0, metNpcs: progress.metNpcs || {}, introducedNpcs: progress.introducedNpcs || { Merchant: true }, reward: null, rewardStage: 0, rewardXpIndex: 0, upgradeCount: progress.upgradeCount || 0, gold, backpack: backpack.filter(item => !['health', 'energy', 'poison'].includes(item)), bagCapacity: Math.min(25, progress.bagCapacity || 10), crew, eggs: progress.eggs || [], pets: progress.pets || [], petCapacity: progress.petCapacity || 3, eggShop: progress.eggShop || null, eggPackReadyAt: progress.eggPackReadyAt || 0, skillPoints: progress.skillPoints ?? 0, skillNoticeVersion: skillNoticeVersion(progress), skillNoticeSeenAt: progress.skillNoticeSeenAt ?? 0, skills: progress.skills || {}, quests: progress.quests || [], questBaselines: progress.questBaselines || {}, questRefreshAt: progress.questRefreshAt || null, questProgress: progress.questProgress || {}, questClaimed: progress.questClaimed || {}, activePet: progress.activePet ?? null, ownedGear: progress.ownedGear || [], equipment: progress.equipment || [], tutorial: progress.tutorial || {}, maxHealth, health: maxHealth, block: 0, energy: 3 + randomizedRound(relicStrength(progress, 'battery')) + (progress.skills?.energy || 0), power: level, weakTurns: 0, parry: 0, focused: false, ...enemyStats, healthRebalance: 1, burn: [], poison: [], lightning: [], shadowTurns: 0, shadowUsed: false, beastUsed: false, beastBlock: 0, elasticBonus: 0, elasticAttacks: 0, stunTurns: 0, shadowAttacks: [], shadowCue: 0, cards, draw: shuffle(cards), discard: [], hand: [], phase: 'player', result: null, playerHit: 0, enemyHit: 0, playerDamage: 0, enemyDamage: 0 };
}
function defeatPlayer(game) {
  if (game.result === 'You lost!') return game;
  const loss = Math.floor(Math.max(0, game.gold) * .2);
  return { ...game, gold: game.gold - loss, defeatGoldLoss: loss, result: 'You lost!', phase: 'finished' };
}
function recoverDefeatedPlayer(game) {
  if (game.result !== 'You lost!') return game;
  const recovered = newGame(game.level, game.cards, game.gold, game.backpack, game.crew, game);
  return { ...recovered, health: Math.max(1, Math.ceil(recovered.maxHealth * .25)) };
}
const xpNeeded = level => level <= 10 ? 100 + (level - 1) * 25 + Math.max(0, level - 4) * 25 : Math.ceil(475 * 1.25 ** (level - 10));
function awardVictory(game, awardCompanionXp = true) {
  const enemyType = game.enemyAppearance?.type;
  const priorDefeats = enemyType ? (game.defeatCounts?.[enemyType] || 0) : 0;
  const rewardFactor = Math.max(.1, 1 - Math.min(priorDefeats, 9) * .1);
  const xpFactor = Math.max(.5, 1 - Math.min(priorDefeats, 10) * .05);
  const enemyLevel = game.enemyAppearance?.level || 1;
  const baseXp = 35 + enemyLevel * 10 + Math.floor(Math.random() * (10 + enemyLevel * 2));
  const gained = Math.max(1, Math.round(baseXp * xpFactor * (priorDefeats === 0 && enemyLevel > 2 ? 1.5 : 1) * (1 + (activePet(game)?.xpPercent || 0) / 100)));
  const baseGold = 28 + Math.floor(Math.random() * 20) + (game.enemyAppearance?.area === 'cave' ? 10 : Math.max(0, (AREA_LEVELS[game.enemyAppearance?.area] || 1) - 1) * 4);
  const gold = Math.max(1, Math.round(baseGold * rewardFactor * (['forest', 'tower'].includes(game.enemyAppearance?.area) ? 1.25 : 1) * (1 + (.25 * relicStrength(game, 'lucky_coin')) + .1 * (game.skills?.gold || 0))));
  let egg = Math.random() < .04 && storageUsed(game) < game.bagCapacity ? makeEgg(randomEgg()) : null;
  const threshold = xpNeeded(game.level);
  const total = game.xp + gained;
  let remainingXp = total, gainedLevels = 0; while (remainingXp >= xpNeeded(game.level + gainedLevels)) { remainingXp -= xpNeeded(game.level + gainedLevels); gainedLevels++; }
  const leveled = gainedLevels > 0;
  const skillPointsGained = game.level < 5 ? (game.level + gainedLevels >= 5 ? 2 + game.level + gainedLevels - 5 : 0) : gainedLevels;
  const skillPoints = game.level < 5 ? skillPointsGained : (game.skillPoints || 0) + skillPointsGained;
  if (awardCompanionXp) game = awardPetXp(game, gained);
  const dropped = storageUsed(game) + (egg ? 1 : 0) < game.bagCapacity && Math.random() < .12 ? junkCatalog[Math.floor(Math.random() * junkCatalog.length)] : null;
  const questId = enemyType;
  const areaId = game.enemyAppearance?.area;
  const area = game.worldAreas?.[areaId];
  const worldAreas = area && game.enemyAppearance?.id != null ? { ...game.worldAreas, [areaId]: { ...area, defeatedUntil: { ...area.defeatedUntil, [game.enemyAppearance.id]: (areaId === 'tower' ? 8640000000000000 : Date.now() + ENEMY_RESPAWN_MS) } } } : game.worldAreas;
  const clearedRocky = areaId === 'cave' && area?.roster?.length && area.roster.every(enemy => worldAreas.cave.defeatedUntil?.[enemy.id] != null);
  const clearedForest = areaId === 'forest' && area?.roster?.length && area.roster.every(enemy => worldAreas.forest.defeatedUntil?.[enemy.id] != null);
  return { ...game, worldAreas, defeatCounts: enemyType ? { ...game.defeatCounts, [enemyType]: priorDefeats + 1 } : game.defeatCounts, eggs: egg ? [...game.eggs, egg] : game.eggs, questProgress: { ...game.questProgress, enemies: (game.questProgress?.enemies || 0) + 1, ...(questId ? { [questId]: (game.questProgress?.[questId] || 0) + 1 } : {}), ...(clearedRocky ? { rock_clear: 1 } : {}), ...(clearedForest ? { forest_clear: 1 } : {}) }, skillPoints, skillNoticeVersion: skillNoticeVersion(game) + skillPointsGained, backpack: dropped ? [...game.backpack, `junk:${dropped.id}`] : game.backpack, level: game.level + gainedLevels, power: (game.power ?? game.level ?? 1) + gainedLevels, maxHealth: game.maxHealth + gainedLevels * 10, xp: remainingXp, gold: game.gold + gold, result: 'You win!', phase: 'finished', rewardStage: 0, rewardXpIndex: 0, reward: { gained, oldXp: game.xp, threshold, oldLevel: game.level, leveled, skillPointsGained, gold, junk: dropped, egg, reduction: Math.min(priorDefeats, 10) * 5, firstBonus: priorDefeats === 0 && enemyLevel > 2 } };
}
const cardInfo = {
  slash: { icon: '⚔️', name: 'Slash', description: 'Deal damage', cost: 1 },
  punch: { icon: '👊', name: 'Punch', description: 'Deal damage', cost: 1 },
  kick: { icon: '🦶', name: 'Kick', description: 'Deal damage', cost: 1 },
  jab: { name: 'Jab', description: 'Deal damage', cost: 1 },
  bash: { name: 'Bash', description: 'Deal damage', cost: 1 },
  nick: { name: 'Nick', description: 'Deal damage', cost: 1 },
  headbutt: { icon: '🤕', name: 'Headbutt', description: 'Deal heavy damage', cost: 2 },
  charge: { icon: '🐂', name: 'Charge', description: 'Deal damage', cost: 2 },
  parry: { icon: '🛡️', name: 'Parry', description: 'Block and reflect the next attack', cost: 2 },
  zap: { icon: '⚡', name: 'Zap', description: 'Deal magic damage', cost: 1 },
  heal: { icon: '💚', name: 'Heal', description: 'Restore health', cost: 1 },
  frost: { icon: '❄️', name: 'Frost', description: 'Deal damage and weaken the enemy for 1 turn', cost: 1 },
  spark: { icon: '✨', name: 'Spark', description: 'Deal magic damage', cost: 0 },
  focus: { name: 'Focus', description: 'Draw cards', cost: 0 },
  triple_cut: { name: 'Triple Cut', description: 'Deal damage three times', cost: 1 },
  sweeping_blade: { name: 'Sweeping Blade', description: 'Damage all enemies', cost: 1 },
  blade_storm: { name: 'Blade Storm', description: 'Strike all enemies repeatedly', cost: 2 },
  ember_shield: { name: 'Ember Shield', description: 'Gain block', cost: 1 },
  spiral_orb: { name: 'Spiral Orb', description: 'Deal damage', cost: 2 },
  water_dance: { name: 'Water Dance', description: 'Deal damage and draw a card', cost: 1 },
  black_fist: { name: 'Black Fist', description: 'Deal damage and weaken for one turn', cost: 1 },
  rubber_barrage: { name: 'Rubber Barrage', description: 'Strike all enemies repeatedly', cost: 2 },
  quick_slash: { name: 'Quick Slash', description: 'Deal damage', cost: 0 },
  twin_fang: { name: 'Twin Fang', description: 'Deal damage twice', cost: 2 },
  decoy_log: { name: 'Decoy Log', description: 'Gain block', cost: 0 },
  judgement_chain: { name: 'Judgement Chain', description: 'Deal damage and stop the enemy for 2 turns', cost: 2 },
  elastic_gum: { name: 'Elastic Gum', description: 'Increase the next 3 attacks', cost: 1 },
  spark_palm: { name: 'Spark Palm', description: 'Deal damage and weaken for 1 turn', cost: 1 },
  beast_tails: { name: 'Beast Tails', description: 'Gain energy and block each turn; once per battle', cost: 3 },
  sand_coffin: { name: 'Sand Coffin', description: 'Deal damage and stun for 1 turn', cost: 2 },
  flurry: { icon: '⚔️', name: 'Flurry', description: 'Strike three times', cost: 2 },
  fireball: { icon: '🔥', name: 'Fireball', description: 'Damage and burn', cost: 2 },
  soul: { icon: '🩸', name: 'Soul Drain', description: 'Damage and heal', cost: 2 },
  blk: { icon: '🔰', name: 'Block', description: 'Gain block', cost: 1 },
  str: { icon: '💪', name: 'Strength', description: 'Increase attack power', cost: 1 },
  rock_sling: { icon: '🪨', name: 'Rock Sling', description: 'Strike multiple times', cost: 1 },
  poison_breath: { icon: '☠️', name: 'Poison Breath', description: 'Poison for 2 turns', cost: 2 },
  lightning_cloud: { icon: '🌩️', name: 'Lightning Cloud', description: 'Lightning for 2 turns', cost: 1 },
  shadow_duo: { icon: '👥', name: 'Shadow Duo', description: 'Summon a mimic for 3 turns; once per battle', cost: 3 },
  other: { icon: '↪', name: 'Redraw', description: 'Draw a new hand', cost: 1 },
};
const cardCost = card => cardInfo[card.role]?.cost ?? 1;
function cardLevel(card) {
  if (Number.isInteger(card.level) && card.level >= 1) return card.level;
  const base = shopCards.find(item => item.role === card.role) || starterPrices[card.role];
  if (!base || card.role === 'other') return 1;
  let value = base.value, level = 1;
  while (value < card.value && level < 50) { const next = Math.ceil(value * 1.25); if (next <= value) break; value = next; level++; }
  return level;
}
function cardUpgradeCost(card) {
  if (cardLevel(card) >= 20) return null;
  const power = card.role === 'parry' ? card.value / 10 : card.value;
  const rarityRank = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 }[cardRarity(card)] ?? 0;
  const base = 10 + cardCost(card) * 7 + Math.min(power, 80) * 1.4 + (cardLevel(card) - 1) * 12;
  return Math.max(5, Math.ceil(base * 1.25 * 1.2 ** rarityRank * (cardLevel(card) >= 10 ? 2.5 : 1) / 5) * 5);
}

const newAttackRoles = ['triple_cut', 'sweeping_blade', 'blade_storm', 'spiral_orb', 'water_dance', 'black_fist', 'rubber_barrage', 'quick_slash', 'twin_fang', 'judgement_chain', 'spark_palm', 'sand_coffin'];
const cardHits = card => card.role === 'triple_cut' ? 3 : card.role === 'twin_fang' ? 2 : card.role === 'blade_storm' ? card.value : card.role === 'rubber_barrage' ? (card.hits ?? 4) : card.role === 'rock_sling' ? card.value : card.role === 'flurry' ? 3 : 1;
const upgradeValue = card => ['rock_sling', 'focus', 'blade_storm'].includes(card.role) ? card.value + 1 : Math.ceil(card.value * 1.25);
const powerDamageBonus = power => Math.floor(Math.max(0, power || 0) / 5);
function attackDamagePerHit(game, card) {
  const base = (card.role === 'rock_sling' ? 6 : card.role === 'blade_storm' ? 4 : card.value) + (['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge'].includes(card.role) ? powerDamageBonus(game.power) + gearBonus(game, 'attack') : 0);
  return Math.max(0, Math.ceil(base * (game.focused ? 2 : 1) * (1 + .05 * (game.skills?.attack || 0)) * (1 + (activePet(game)?.attackPercent || 0) / 100) * (hasRelic(game, 'amber') ? 1.25 : 1) * (hasRelic(game, 'widows_ring') && game.health < game.maxHealth * .4 ? 1.5 : 1) + (game.elasticAttacks > 0 ? game.elasticBonus : 0)));
}
function previewEnemyHit(game, enemy, card, index, hit) {
  if (!card || cardHits(card) <= 1 || !(allEnemyRoles.has(card.role) || index === (game.targetEnemy || 0)) || enemy.enemyHealth <= 0) return null;
  const damage = attackDamagePerHit(game, card);
  if (!damage) return null;
  const effectiveHits = Math.min(hit + 1, Math.ceil(enemy.enemyHealth / damage));
  const before = Math.max(0, enemy.enemyHealth - damage * (effectiveHits - 1));
  const applied = Math.min(before, damage);
  return { health: Math.max(0, enemy.enemyHealth - damage * (hit + 1)), damage: applied, hit: (enemy.enemyHit || 0) + effectiveHits };
}
// Remember multi-hit animations already shown until a new hit replaces them.
// Clearing this on the next card remounts old floating damage on every enemy.
function prepareSettledHits(previous, game, card) {
  const settled = { ...previous };
  const enemies = game.battleEnemies?.length ? game.battleEnemies : [readEnemy(game)];
  if (cardHits(card) > 1) enemies.forEach((enemy, index) => {
    if (previewEnemyHit(game, enemy, card, index, 0)) settled[enemy.enemyAppearance?.id ?? index] = (enemy.enemyHit || 0) + 1;
  });
  return settled;
}
function resolveSingleBattleCard(previous, card) {
      if (previous.result || previous.phase !== 'player' || previous.energy < cardCost(card) || ((card.role === 'shadow_duo' && previous.shadowUsed) || (card.role === 'beast_tails' && previous.beastUsed)) || !previous.hand.some(item => item.id === card.id)) return previous;
      const once = ['shadow_duo', 'beast_tails'].includes(card.role);
      let next = { ...previous, tutorial: { ...previous.tutorial, played: true }, hand: previous.hand.filter(item => once ? item.role !== card.role : item.id !== card.id), draw: once ? previous.draw.filter(item => item.role !== card.role) : previous.draw, discard: once ? previous.discard.filter(item => item.role !== card.role) : [...previous.discard, card] };
      if (['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul', 'frost', 'rock_sling', ...newAttackRoles].includes(card.role)) {
        const hits = cardHits(card);
        const amount = attackDamagePerHit(previous, card);
        let totalDamage = 0; const hitDamage = [];
        for (let i = 0; i < hits; i++) {
          const damage = Math.min(next.enemyHealth, Math.ceil(amount));
          next.enemyHealth -= damage;
          totalDamage += damage;
          if (damage > 0) hitDamage.push(damage);
          if (damage > 0 && next.skills?.drain) next.health = Math.min(next.maxHealth, next.health + 5 * next.skills.drain);
          if (damage > 0 && hasRelic(next, 'snake_fang') && Math.random() < Math.min(1, .25 * relicStrength(next, 'snake_fang'))) next.poison = [...next.poison, { value: 2, turns: 3 }];
        }
        if (previous.elasticAttacks > 0) next.elasticAttacks = previous.elasticAttacks - 1;
        if (totalDamage > 0 && (next.skills?.attack || 0) >= 2) next.block += next.skills.attack - 1;
        if (previous.shadowTurns > 0 && totalDamage > 0) next.shadowAttacks = [...(previous.shadowAttacks || []), ...hitDamage];
        next.enemyDamage = totalDamage;
        next.enemyHit += totalDamage > 0 ? 1 : 0;
        if (card.role === 'fireball') next.burn = [...next.burn, { value: card.value, turns: 3 }];
        if (card.role === 'soul') next.health = Math.min(next.maxHealth, next.health + totalDamage);
      }
      next.focused = false;
      if (card.role === 'focus' || card.role === 'water_dance') next = drawCards(next, next.hand.length + (card.role === 'focus' ? card.value : 1));
      if (card.role === 'black_fist' || card.role === 'spark_palm') next.weakTurns = Math.max(next.weakTurns || 0, 1);
      if (card.role === 'ember_shield' || card.role === 'decoy_log') next.block += Math.ceil((card.value + gearBonus(next, 'block')) * (hasRelic(next, 'amber') ? 1.25 : 1));
      if (card.role === 'elastic_gum') { next.elasticBonus = card.value; next.elasticAttacks = 3; }
      if (card.role === 'judgement_chain') next.stunTurns = (next.stunTurns || 0) + 2;
      if (card.role === 'sand_coffin') next.stunTurns = (next.stunTurns || 0) + 1;
      if (card.role === 'beast_tails') { next.beastUsed = true; next.beastBlock = card.value; }
      if (card.role === 'lightning_cloud') next.lightning = [...(next.lightning || []), { value: card.value, turns: 2 }];
      if (card.role === 'poison_breath') next.poison = [...next.poison, { value: card.value, turns: 2 }];
      if (card.role === 'shadow_duo') { next.shadowTurns = 3; next.shadowUsed = true; next.shadowAttacks = []; }
      if (card.role === 'parry') next.parry = card.value;
      if (card.role === 'heal') next.health = Math.min(next.maxHealth, next.health + card.value);
      if (card.role === 'frost') next.weakTurns = Math.max(next.weakTurns || 0, 1);
      if (card.role === 'blk') next.block += Math.ceil(2 * (card.value + gearBonus(next, 'block')) * (hasRelic(next, 'amber') ? 1.25 : 1));
      if (card.role === 'str') next.power += card.value;
      next.energy -= cardCost(card);
      if (card.role === 'other') next = drawCards({ ...next, discard: [...next.discard, ...next.hand], hand: [] }, 5);
      if (next.enemyHealth <= 0 && !previous.groupDeferred) return awardVictory(next);
      return next;
}

function resolveSingleEnemyTurn(previous) {
  if (previous.phase !== 'enemy' || previous.result) return previous;
  const step = previous.enemyAttackStep || 0;
  let next = previous;
  if (!step) {
    const effects = [...previous.burn, ...previous.poison, ...(previous.lightning || [])];
    const dotDamage = Math.min(previous.enemyHealth, effects.reduce((sum, effect) => sum + effect.value, 0));
    const tick = list => list.map(effect => ({ ...effect, turns: effect.turns - 1 })).filter(effect => effect.turns > 0);
    next = { ...previous, petCue: null, enemyHealth: previous.enemyHealth - dotDamage, enemyDamage: dotDamage || previous.enemyDamage, enemyHit: previous.enemyHit + (dotDamage > 0 ? 1 : 0), burn: tick(previous.burn), poison: tick(previous.poison), lightning: tick(previous.lightning || []), shadowTurns: previous.groupDeferred ? previous.shadowTurns : Math.max(0, (previous.shadowTurns || 0) - 1) };
    if (next.enemyHealth <= 0) return previous.groupDeferred ? { ...next, playerDamage: 0, phase: 'impact', enemyAttackStep: 0, enemyAttackLanded: 0 } : awardVictory(next);
    if (previous.stunTurns > 0) return { ...next, stunTurns: previous.stunTurns - 1, weakTurns: Math.max(0, (previous.weakTurns || 0) - 1), block: previous.groupDeferred ? previous.block : 0, parry: 0, playerDamage: 0, phase: 'impact', enemyAttackStep: 0, enemyAttackLanded: 0 };
  }
  const hits = Math.max(1, previous.enemyMove.hits || 1);
  const attack = Math.floor(previous.enemyMove.damage * (previous.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(previous));
  const reflected = previous.parry ? Math.min(next.enemyHealth, Math.floor(attack * previous.parry * (step + 1) / 100) - Math.floor(attack * previous.parry * step / 100)) : 0;
  const absorbed = previous.parry ? attack : Math.min(previous.block, attack);
  const health = Math.max(0, previous.health - (attack - absorbed));
  const lastHit = step + 1 >= hits || health <= 0 || next.enemyHealth - reflected <= 0;
  const result = { ...next, enemyHealth: next.enemyHealth - reflected, enemyHit: next.enemyHit + (reflected > 0 ? 1 : 0), enemyDamage: reflected || next.enemyDamage, health, block: lastHit && !previous.groupDeferred ? 0 : Math.max(0, previous.block - absorbed), parry: lastHit ? 0 : previous.parry, weakTurns: lastHit ? Math.max(0, (previous.weakTurns || 0) - 1) : previous.weakTurns, playerHit: previous.playerHit + (health < previous.health ? 1 : 0), playerDamage: previous.health - health, phase: lastHit ? 'impact' : 'enemy', enemyAttackStep: lastHit ? 0 : step + 1, enemyAttackLanded: step + 1 };
  return result.enemyHealth <= 0 && !previous.groupDeferred ? awardVictory(result) : result;
}

// Each combatant owns its health, intent and status effects; the scalar fields
// mirror the selected combatant for compatibility with older saves and effects.
const enemyFields = ['enemyAppearance', 'enemyHealth', 'enemyMaxHealth', 'enemyPower', 'enemyMove', 'weakTurns', 'stunTurns', 'burn', 'poison', 'lightning', 'enemyHit', 'enemyDamage'];
const readEnemy = game => Object.fromEntries(enemyFields.map(key => [key, game[key]]));
const projectEnemy = (game, enemy) => ({ ...game, ...enemy });
const updateEnemy = (enemies, index, game) => enemies.map((enemy, i) => i === index ? { ...enemy, ...readEnemy(game) } : enemy);
const nextLivingEnemy = (enemies, start = 0) => enemies.findIndex((enemy, index) => index >= start && enemy.enemyHealth > 0);
function selectBattleEnemy(game, index) {
  if (!game.battleEnemies?.[index] || game.battleEnemies[index].enemyHealth <= 0 || game.phase !== 'player') return game;
  return projectEnemy({ ...game, targetEnemy: index }, game.battleEnemies[index]);
}
function selectTutorialTarget(game, index) {
  if (game.phase !== 'player') return game;
  const enemy = game.battleEnemies?.length ? game.battleEnemies[index] : index === 0 ? readEnemy(game) : null;
  if (!enemy || enemy.enemyHealth <= 0) return game;
  const selected = selectBattleEnemy(game, index);
  return game.tutorial?.skipped || game.tutorial?.targetExplained ? selected : { ...selected, tutorial: { ...selected.tutorial, targetExplained: true } };
}
function awardGroupVictory(game) {
  const enemies = game.battleEnemies || [];
  let result = { ...game }, gained = 0, gold = 0, skillPointsGained = 0, junk = null, egg = null;
  const oldLevel = game.level, oldXp = game.xp, threshold = xpNeeded(oldLevel);
  for (const enemy of enemies) {
    result = awardVictory(projectEnemy({ ...result, result: null }, enemy), false);
    gained += result.reward.gained; gold += result.reward.gold; skillPointsGained += result.reward.skillPointsGained || 0;
    junk = result.reward.junk || junk; egg = result.reward.egg || egg;
  }
  result = awardPetXp(result, gained);
  const bonusGold = Math.round(gold * .25 * Math.max(0, enemies.length - 1));
  gold += bonusGold;
  return { ...result, gold: result.gold + bonusGold, battleEnemies: enemies, reward: { ...result.reward, gained, gold, oldLevel, oldXp, threshold, leveled: result.level > oldLevel, skillPointsGained, junk, egg } };
}
function finishGroupHit(game, index, delayed = false) {
  const enemies = updateEnemy(game.battleEnemies, index, game);
  const selected = enemies[game.targetEnemy]?.enemyHealth > 0 ? game.targetEnemy : nextLivingEnemy(enemies);
  if (selected < 0) { const won = awardGroupVictory({ ...game, battleEnemies: enemies }); return delayed ? { ...won, result: null, phase: 'pet-victory' } : won; }
  return projectEnemy({ ...game, battleEnemies: enemies, targetEnemy: selected }, enemies[selected]);
}
const allEnemyRoles = new Set(['sweeping_blade', 'blade_storm', 'rubber_barrage']);
function resolveBattleCard(previous, card) {
  if (!previous.battleEnemies?.length) return resolveSingleBattleCard(previous, card);
  const target = previous.targetEnemy ?? 0;
  if (previous.battleEnemies[target]?.enemyHealth <= 0) return previous;
  const targets = allEnemyRoles.has(card.role) ? previous.battleEnemies.map((enemy, index) => enemy.enemyHealth > 0 ? index : -1).filter(index => index >= 0) : [target];
  let current = previous, enemies = previous.battleEnemies;
  for (const index of targets) {
    const projected = projectEnemy({ ...current, groupDeferred: true, energy: previous.energy, phase: previous.phase, hand: previous.hand, draw: previous.draw, discard: previous.discard, focused: previous.focused, elasticAttacks: previous.elasticAttacks }, enemies[index]);
    const hit = resolveSingleBattleCard(projected, card);
    if (hit === projected) return previous;
    enemies = updateEnemy(enemies, index, hit);
    const oldCount = current.shadowAttacks?.length || 0;
    const shadowAttacks = (hit.shadowAttacks || []).map((attack, i) => i >= oldCount && typeof attack === 'number' ? { damage: attack, targetId: enemies[index].enemyAppearance?.id } : attack);
    current = { ...hit, shadowAttacks };
  }
  const selected = enemies[target]?.enemyHealth > 0 ? target : nextLivingEnemy(enemies);
  if (selected < 0) return awardGroupVictory({ ...current, groupDeferred: false, battleEnemies: enemies });
  return projectEnemy({ ...current, groupDeferred: false, battleEnemies: enemies, targetEnemy: selected }, enemies[selected]);
}
function resolveEnemyTurn(previous) {
  if (!previous.battleEnemies?.length) return resolveSingleEnemyTurn(previous);
  const index = nextLivingEnemy(previous.battleEnemies, previous.enemyTurnIndex || 0);
  if (index < 0) return { ...previous, phase: 'drawing', block: 0 };
  const enemy = previous.battleEnemies[index];
  const result = resolveSingleEnemyTurn(projectEnemy({ ...previous, groupDeferred: true }, enemy));
  const enemies = updateEnemy(previous.battleEnemies, index, result);
  if (nextLivingEnemy(enemies) < 0) return awardGroupVictory({ ...result, battleEnemies: enemies, groupDeferred: false });
  return { ...result, groupDeferred: false, battleEnemies: enemies, enemyTurnIndex: index };
}
function advanceEnemyQueue(game) {
  if (!game.battleEnemies?.length) return { ...game, phase: 'drawing', petCue: null };
  const next = nextLivingEnemy(game.battleEnemies, (game.enemyTurnIndex || 0) + 1);
  if (next >= 0) return projectEnemy({ ...game, phase: 'enemy', enemyTurnIndex: next, enemyAttackStep: 0, enemyAttackLanded: 0, petCue: null }, game.battleEnemies[next]);
  const target = game.battleEnemies[game.targetEnemy]?.enemyHealth > 0 ? game.targetEnemy : nextLivingEnemy(game.battleEnemies);
  return projectEnemy({ ...game, phase: 'drawing', block: 0, petCue: null, targetEnemy: target, enemyTurnIndex: 0, shadowTurns: Math.max(0, (game.shadowTurns || 0) - 1) }, game.battleEnemies[target]);
}
function refreshGroupIntents(game) {
  if (!game.battleEnemies?.length) return { ...game, enemyMove: rollEnemyMove(game.enemyPower, game.enemyAppearance?.type, game.enemyAppearance?.area), enemyPower: game.enemyPower + 1 };
  const enemies = game.battleEnemies.map(enemy => enemy.enemyHealth > 0 ? { ...enemy, enemyMove: rollEnemyMove(enemy.enemyPower, enemy.enemyAppearance?.type, enemy.enemyAppearance?.area), enemyPower: enemy.enemyPower + 1 } : enemy);
  return projectEnemy({ ...game, battleEnemies: enemies, enemyTurnIndex: 0 }, enemies[game.targetEnemy]);
}
function migrateEnemyMove(move) {
  if (!move) return move;
  if (move.id === 'tower_rush') return { ...move, id: 'tower_barrage', name: 'Knight Barrage', icon: '⚔️' };
  return move.icon === '🌪️' ? { ...move, icon: move.id === 'desert_burrow' ? '🪨' : '⚔️' } : move;
}
function migrateGame(game) {
  const migrate = cards => cards.filter(card => !retiredCards.has(card.role)).map(card => {
    const migrated = { ...card, role: ({ atk: 'slash', pierce: 'slash', burn: 'fireball', leech: 'soul' })[card.role] || card.role, value: card.role === 'pierce' || (card.role === 'slash' && card.value < 9) ? 9 : card.value };
    if (!game.cardSetVersion && migrated.role === 'focus') return { ...migrated, value: 1, level: 1 };
    if (cardRarity(migrated) === 'common') { const base = shopCards.find(item => item.role === migrated.role) || starterPrices[migrated.role]; return base ? { ...migrated, value: base.value, level: 1 } : { ...migrated, level: 1 }; }
    if (!game.cardBalanceVersion && ['frost', 'blk'].includes(migrated.role)) {
      let oldValue = migrated.role === 'frost' ? 3 : 7, inferredLevel = 1;
      while (oldValue < migrated.value && inferredLevel < 50) { oldValue = Math.ceil(oldValue * 1.25); inferredLevel++; }
      const level = Number.isInteger(card.level) && card.level >= 1 ? card.level : inferredLevel;
      let value = 5; for (let i = 1; i < level; i++) value = Math.ceil(value * 1.25);
      return { ...migrated, level, value };
    }
    return { ...migrated, level: cardLevel(migrated) };
  });
  const migratedCards = migrate(game.cards);
  const fallback = migratedCards.length ? null : { role: 'punch', value: 5, id: 'starter-fallback', level: 1 };
  const available = cards => migrate(cards).filter(card => !(card.role === 'shadow_duo' && game.shadowUsed) && !(card.role === 'beast_tails' && game.beastUsed));
  const loadedHand = fallback && game.phase === 'player' ? [fallback] : available(game.hand);
  const loadedDraw = fallback ? (game.phase === 'player' ? [] : [fallback]) : available(game.draw);
  const hand = loadedHand.slice(0, handLimit(game));
  const draw = [...loadedDraw, ...loadedHand.slice(handLimit(game))];
  const oldMiner = game.miner;
  const now = Date.now();
  const miner = oldMiner && oldMiner.rateVersion !== 2 ? { ...oldMiner, rateVersion: 2, nextMineAt: oldMiner.nextMineAt > now ? now + Math.round((oldMiner.nextMineAt - now) / 1.5) : oldMiner.nextMineAt } : oldMiner;
  const equipment = (game.equipment || []).filter(id => id !== 'weapon' && id !== 'shield');
  const backpack = (game.backpack || []).filter(item => !['health', 'energy', 'poison'].includes(item));
  for (const id of game.ownedGear || []) if (gearById(game, id) && !equipment.includes(id) && !backpack.includes(`gear:${id}`)) backpack.push(`gear:${id}`);
  return { fusedRelics: [], relicSlots: 1, notified: {}, worldAreas: {}, defeatCounts: {}, character: defaultCharacter, petCapacity: 3, skills: {}, questProgress: {}, questClaimed: {}, maxHealth: 100 + (game.level - 1) * 10, burn: [], poison: [], crew: [], eggs: [], pets: [], activePet: null, ownedGear: [], xp: 0, metNpcs: {}, reward: null, rewardStage: 0, ...game, collectedCardRoles: knownCardRoles(game, migratedCards), quests: game.quests || [], questBaselines: game.questBaselines || {}, questRefreshAt: game.questRefreshAt || null, blacksmith: game.blacksmith ? { ...game.blacksmith, refreshAt: Math.min(game.blacksmith.refreshAt || 0, Date.now() + BLACKSMITH_RESTOCK_MS) } : newBlacksmith(), power: game.powerProgressVersion ? (game.power ?? game.level ?? 1) : Math.max(game.power || 1, game.level || 1), powerProgressVersion: 1, cardSetVersion: 1, cardBalanceVersion: 1, skillProgressVersion: 1, tutorialGrantVersion: 1, gold: !game.tutorialGrantVersion && game.level === 1 && game.tutorial && !game.tutorial.skipped && !game.tutorial.bought ? Math.max(game.gold || 0, 70) : game.gold, skillPoints: !game.skillProgressVersion && (game.level || 1) >= 5 && !game.skillsIntroduced ? Math.min(game.skillPoints ?? 0, 2 + Math.max(0, game.level - 5)) : (game.skillPoints ?? 0), farmers: game.farmers || [], miner: miner || newMiner(), miner2: game.miner2 || newMiner(), extraMiners: game.extraMiners || {}, specialCards: game.specialCards || [], specialStock: (game.specialStock?.length > 4 ? shuffle(game.specialStock).slice(0, 4) : game.specialStock ?? rollSpecialStock()),  enemyMaxHealth: game.healthRebalance ? (game.enemyMaxHealth || 100) : Math.ceil((game.enemyMaxHealth || 100) / 2), enemyHealth: game.healthRebalance ? game.enemyHealth : Math.ceil(game.enemyHealth / 2), healthRebalance: 1, battleEnemies: game.battleEnemies?.map(enemy => ({ ...enemy, enemyMove: migrateEnemyMove(enemy.enemyMove) })), enemyMove: game.enemyAppearance?.area === 'desert' && desertEnemyMoves[game.enemyAppearance?.type] && !desertEnemyMoves[game.enemyAppearance.type].some(move => move.id === game.enemyMove?.id) ? rollEnemyMove(game.enemyPower || game.enemyAttack || 10, game.enemyAppearance.type, 'desert') : migrateEnemyMove(game.enemyMove) || { ...enemyMoves[0], damage: game.enemyAttack || 10 }, parry: 0, focused: false, cards: fallback ? [fallback] : migratedCards, hand, draw, discard: available(game.discard), equipment, backpack, introducedNpcs: game.introducedNpcs || { Merchant: true, Upgrade: game.level >= 2, Blacksmith: game.level >= 3, Pets: game.level >= 4 }, tutorial: { ...game.tutorial, deckOpened: game.tutorial?.deckOpened || !!game.tutorial?.leftHouse, deckClosed: game.tutorial?.deckClosed || !!(game.tutorial?.merchant || game.tutorial?.bought || game.tutorial?.explored || game.tutorial?.won) }, bagCapacity: Math.min(25, Math.max(game.bagCapacity || 10, backpack.length + (game.eggs?.length || 0))) };
}
function cardCollectionCatalog() {
  const rarityOrder = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
  return [...Object.entries(starterPrices).map(([role, card]) => ({ ...card, role })), ...shopCards, ...specialCatalog.map(card => ({ ...card, kind: 'special' }))].sort((a, b) => (rarityOrder[cardRarity(a)] ?? 0) - (rarityOrder[cardRarity(b)] ?? 0));
}
function CardCollection({ game }) {
  const catalog = cardCollectionCatalog();
  const known = new Set(knownCardRoles(game));
  return <section className="card-collection" aria-label="Card collection"><p className="deck-note">Discovered {catalog.filter(card => known.has(card.role)).length} / {catalog.length}</p><div className="deck-list">{catalog.map(card => { const discovered = known.has(card.role); return <div className={`card deck-card ${card.kind === 'special' ? 'special-type' : card.role} ${rarityClass(card)} ${discovered ? '' : 'collection-locked'}`} key={`${card.kind || 'battle'}-${card.role}`} aria-label={`${card.name || cardInfo[card.role]?.name || card.role}${discovered ? ', discovered' : ', not discovered'}`}>{card.kind === 'special' ? <SpecialCardFace card={card} /> : <CardFace card={{ ...card, level: 1 }} />}</div>; })}</div></section>;
}
function CardDescription({ text, children }) {
  const boxRef = useRef(null), textRef = useRef(null);
  const initialSize = text.length > 55 ? 5.5 : text.length > 40 ? 6.5 : 8;
  useLayoutEffect(() => {
    const box = boxRef.current, content = textRef.current;
    if (!box || !content || text.length <= 24) return;
    let active = true;
    const fit = () => {
      if (!active || !box.clientWidth || !box.clientHeight) return;
      const style = window.getComputedStyle(box);
      const availableHeight = box.clientHeight - parseFloat(style.paddingTop || 0) - parseFloat(style.paddingBottom || 0);
      let size = initialSize;
      content.style.fontSize = `${size}px`;
      while (size > 4 && (content.scrollHeight > availableHeight || content.scrollWidth > box.clientWidth)) {
        size = Math.max(4, size - .25);
        content.style.fontSize = `${size}px`;
      }
    };
    fit();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    observer?.observe(box);
    document.fonts?.ready.then(fit);
    return () => { active = false; observer?.disconnect(); };
  }, [text, initialSize]);
  return <span ref={boxRef} className="card-description" style={{ fontSize: `${initialSize}px`, lineHeight: text.length > 40 ? 1.25 : 1.45 }}><span ref={textRef} className="card-description-text">{children || text}</span></span>;
}
function SpecialCardFace({ card }) {
  const info = specialInfo(card.role);
  if (!info) return null;
  return <><span className="card-title">{info.name}</span><span className={`card-level${specialLevel(card) >= 20 ? ' card-level-max' : ''}`}>{specialLevel(card)}</span><span className="card-art"><PixelGlyph symbol={info.icon} /></span><CardDescription text={specialCardDescription(card)} /><span className="special-card-tag">{info.target === 'farmer' ? 'FARMER' : 'MINER'}</span></>;
}
function OreFlight({ flight }) {
  return <div className="ore-flight-layer" aria-label={`${flight.ores.length} ores collected`}>{flight.ores.map((ore, index) => <span className="ore-flight" key={`${flight.id}-${index}`} style={{ '--ore-from': `${flight.from}%`, '--ore-to': `${flight.to}%`, animationDelay: `${index * 90}ms` }}><OreIcon type={ore} /></span>)}</div>;
}
function MerchantInfo() {
  return <section className="merchant-rarity-info"><h3>Card rarities</h3><p>Common: grey · Uncommon: green · Rare: blue · Epic: purple · Legendary: gold.</p><p>Common cards cost 25–35 gold, uncommon 35–50, and rare 50–60. Each shop slot has a 5% chance of an Epic card and a 0.1% chance of a Legendary; other cards have equal chances. Cards sell for half their value.</p><h3>Card packs</h3><p>Standard · 150 gold · 1–3 cards: 60% common, 25% uncommon, 12% rare, 3% epic.</p><p>Premium · 300 gold · 3–5 cards: 40% common, 30% uncommon, 20% rare, 8% epic, 2% legendary.</p><p>Common draws have a 5% chance to be a special miner card.</p></section>;
}
function NpcHelp({ menu }) {
  const [open, setOpen] = useState(false);
  const descriptions = {
    Upgrade: 'Upgrade uncommon and higher battle cards or special miner cards. Each upgrade raises the next price. Use the Slots tab to expand inventory and relic capacity.',
    Blacksmith: 'Craft equipment with the pictured ores or buy it with gold. Relics cost only gold. Stock refreshes every minute. Sell ores in the Sell ores tab.',
    Miner: 'Miners gather ores over time. Collect nearby with F or from this menu. Hire and upgrade miners, and equip special cards to improve their work.',
  };
  return <><button className="npc-help-button" onClick={() => setOpen(true)} aria-label={`${menu} information`} title="Information">?</button>{open && <div className="npc-help-backdrop" onClick={() => setOpen(false)}><section className="npc-help-panel" role="dialog" aria-modal="true" aria-label={`${menu} information`} onClick={event => event.stopPropagation()}><button className="close-button" aria-label="Close information" onClick={() => setOpen(false)}>×</button>{menu === 'Merchant' ? <MerchantInfo /> : menu === 'Pets' ? <PetInfo /> : <><h3>{menu} information</h3><p><HighlightedDialogue text={descriptions[menu]} /></p></>}</section></div>}</>;
}
function SpecialShop({ game, setGame, secondsToRefresh }) {
  return <><h3>Special cards</h3><div className="deck-list shop-card-list">{specialCatalog.filter(item => (game.specialStock || []).includes(item.role)).map(item => <div className="upgrade-option shop-card-option" key={item.role}><div className={`card deck-card special-type ${rarityClass(item)}`}><SpecialCardFace card={item} /></div><button disabled={game.gold < shopPrice(game, item.price)} onClick={() => setGame(previous => buySpecialCard(previous, item.role))}>Buy · {shopPrice(game, item.price)} gold</button></div>)}</div>{!(game.specialStock || []).length && <p>Sold out until the next restock.</p>}</>;
}
function specialCardStat(card) {
  if (card.role === 'crate') return `+${10 + 5 * (specialLevel(card) - 1)} storage`;
  if (card.role === 'sun_charm') return `+${Math.min(100, 50 + 5 * (specialLevel(card) - 1))}% speed`;
  if (card.role === 'compost') return `×${Math.min(5, specialLevel(card) + 1)} crops`;
  if (card.role === 'dynamite') return `×${Math.min(5, specialLevel(card) + 1)} ore`;
  if (card.role === 'drill') return `+${Math.min(100, 50 + 5 * (specialLevel(card) - 1))}% speed`;
  if (card.role === 'cart') return `+${20 + 5 * (specialLevel(card) - 1)} storage`;
  return '×3 luck';
}
function SpecialUpgrades({ game, setGame }) {
  const [visibleIds, setVisibleIds] = useState([]);
  const cards = [...(game.specialCards || []).map(card => ({ card, location: 'In deck' })), ...hiredMinerKeys(game).flatMap(key => (getMiner(game, key)?.specialSlots || []).filter(Boolean).map(card => ({ card, location: `Miner ${minerNumber(key)}` }))), ...(game.farmers || []).flatMap((farmer, index) => (farmer.specialSlots || []).filter(Boolean).map(card => ({ card, location: `Farmer ${index + 1}` })))].filter(({ card }) => specialUpgradeCost(card) != null && (game.gold >= specialUpgradeCost(card) || visibleIds.includes(card.id)));
  useEffect(() => { setVisibleIds(previous => [...new Set([...previous, ...cards.map(({ card }) => card.id)])]); }, [game.gold, game.specialCards, game.farmers, game.miner, game.miner2, game.extraMiners]);
  return <><h3>Special card upgrades</h3>{cards.length ? <div className="deck-list">{cards.map(({ card, location }) => { const cost = specialUpgradeCost(card), next = { ...card, level: specialLevel(card) + 1 }; return <div className={`upgrade-option ${game.gold < cost ? 'upgrade-unaffordable' : ''}`} key={card.id}><div className={`card deck-card special-type ${rarityClass(card)}`}><SpecialCardFace card={card} /></div><div className="upgrade-details">{cost ? <><span className="upgrade-values"><strong>Lv {specialLevel(card)} → {specialLevel(card) + 1}</strong><span>{specialCardStat(card)} → {specialCardStat(next)}</span><small>{cost} gold{location !== 'In deck' ? ` · ${location}` : ''}</small></span><button aria-label={`Upgrade ${specialInfo(card.role)?.name} for ${cost} gold, from ${specialCardStat(card)} to ${specialCardStat(next)}`} disabled={game.gold < cost} onClick={() => { setGame(previous => upgradeSpecialCard(previous, card.id)); }}>+</button></> : <span className="upgrade-values"><strong>Lv {specialLevel(card)}</strong><span>{specialCardStat(card)}</span><small>{specialMaxLevel(card) && specialLevel(card) >= specialMaxLevel(card) ? 'Max level' : 'Not upgradable'}{location !== 'In deck' ? ` · ${location}` : ''}</small></span>}</div></div>; })}</div> : <p className="deck-note">No special cards to upgrade yet.</p>}</>;
}
function SpecialCardPicker({ cards, slot, onSelect, onClose, occupiedRoles = [], target = 'miner' }) {
  const available = cards.filter(item => specialInfo(item.role) && (specialInfo(item.role).target || 'miner') === target && !occupiedRoles.includes(item.role));
  return <div className="miner-card-picker-backdrop" onClick={onClose}><section className="miner-card-picker" role="dialog" aria-modal="true" aria-labelledby="miner-card-picker-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><h2 id="miner-card-picker-title">Choose a card · Slot {slot + 1}</h2><button className="close-button" aria-label="Close card selection" onClick={onClose}>×</button></div>{available.length ? <div className="miner-card-picker-grid">{available.map(card => <button key={card.id} className={`card deck-card special-type miner-card-choice ${rarityClass(card)}`} aria-label={`Equip ${specialInfo(card.role).name} in slot ${slot + 1}`} onClick={() => onSelect(card.id)}><SpecialCardFace card={card} /></button>)}</div> : <p>No compatible special cards available. A worker cannot equip two of the same card.</p>}</section></div>;
}
function MinerCardSlots({ game, minerKey: key, setGame }) {
  const miner = getMiner(game, key);
  const [pickerSlot, setPickerSlot] = useState(null);
  const cards = game.specialCards || [];
  useEffect(() => { if (pickerSlot === null) return; const closeOnEscape = event => { if (event.key === 'Escape') setPickerSlot(null); }; window.addEventListener('keydown', closeOnEscape); return () => window.removeEventListener('keydown', closeOnEscape); }, [pickerSlot]);
  const drills = minerCardCount(miner, 'drill'), clovers = minerCardCount(miner, 'clover'), carts = minerCardCount(miner, 'cart');
  return <section className="miner-card-slots"><h3>Special card slots</h3><div className="miner-card-slot-grid">{[0, 1, 2].map(index => { const card = miner?.specialSlots?.[index], info = card && specialInfo(card.role), unlocked = index < minerSlotCount(miner); const cost = index === 1 ? 500 : 1000; return <div className={`miner-card-slot ${unlocked ? '' : 'is-locked'}`} key={index}><strong>Slot {index + 1}</strong>{!unlocked ? <><small>Locked</small><button disabled={index !== minerSlotCount(miner) || game.gold < cost} onClick={() => setGame(previous => buyMinerCardSlot(previous, key))}>Unlock · {cost} gold</button></> : info ? <><span className="miner-equipped-card"><span className="inline-pixel"><PixelGlyph symbol={info.icon} /></span> {info.name}</span><small>{specialCardDescription(card)}</small><div className="miner-slot-actions"><button onClick={() => setPickerSlot(index)} aria-label={`Switch card in slot ${index + 1}`}>Switch</button><button onClick={() => setGame(previous => setMinerSpecialCard(previous, key, index, null))} aria-label={`Unequip ${info.name} from slot ${index + 1}`}>Unequip</button></div></> : <><small>Empty</small><button onClick={() => setPickerSlot(index)} aria-label={`Equip card in slot ${index + 1}`}>Choose card</button></>}</div>; })}</div>{(drills || clovers || carts) > 0 && <p className="miner-card-effects">Active: {[drills ? `${Number(minerDrillMultiplier(miner).toFixed(2))}× mining speed` : '', clovers ? `${3 ** clovers}× luck` : '', carts ? `+${minerCapacity(miner) - miner.capacity} storage` : ''].filter(Boolean).join(' · ')}</p>}{pickerSlot !== null && createPortal(<SpecialCardPicker cards={cards} slot={pickerSlot} occupiedRoles={(miner.specialSlots || []).filter((card, index) => index !== pickerSlot && card).map(card => card.role)} onClose={() => setPickerSlot(null)} onSelect={cardId => { setGame(previous => setMinerSpecialCard(previous, key, pickerSlot, cardId)); setPickerSlot(null); }} />, document.querySelector('main'))}</section>;
}

function CardPackReveal({ packSpin, packFrame, pendingCards = [], saleAnimation = null, onSaleAnimationEnd = () => {}, collect = () => {}, sellRemaining = () => {}, close = () => {} }) {
  const preview = [...shopCards, ...specialCatalog.map(card => ({ ...card, kind: 'special' }))];
  return <div className="pack-backdrop"><section className={`pack-panel multi-pack-panel summon-stage ${packSpin.done ? 'pack-reveal-complete' : ''}`} role="dialog" aria-modal="true" aria-label="Card pack reveal"><h2>{saleAnimation ? 'Selling cards…' : packSpin.done ? 'Choose your cards' : 'Opening pack…'}</h2>{packSpin.done && <p className="pack-choose-hint">{saleAnimation ? 'Selling remaining cards…' : 'Choose cards to keep · Remaining cards will be sold'}</p>}<div className="pack-card-row">{packSpin.cards.map((reward, index) => {
    const card = packSpin.done ? reward : preview[(packFrame + index * 5) % preview.length];
    const special = card.kind === 'special', pending = pendingCards.some(item => item.id === reward.id);
    const saleIndex = saleAnimation?.cards.findIndex(item => item.id === reward.id) ?? -1;
    const selling = saleIndex >= 0 && saleIndex === saleAnimation.index;
    const sold = saleIndex >= 0 && saleIndex < saleAnimation.index;
    if (sold) return <div className="pack-choice pack-choice-placeholder" key={reward.id || index} aria-hidden="true"><div className="card deck-card pack-card" /></div>;
    const name = (special ? specialInfo(card.role)?.name : cardInfo[card.role]?.name) || card.role;
    return <div className={`pack-choice ${packSpin.done && !pending && !selling ? 'pack-choice-resolved' : ''} ${selling ? 'pack-choice-selling' : ''}`} key={reward.id || index}>{selling && <span className="pack-sale-gold" role="status">+{packCardSalePrice(reward)} gold</span>}<div className={`card deck-card ${card.role} ${rarityClass(card)} ${special ? 'special-type' : ''} pack-card`} role="button" onAnimationEnd={event => { if (selling && event.target === event.currentTarget && event.animationName === 'pack-card-sold') onSaleAnimationEnd(reward.id); }} tabIndex={packSpin.done && pending && !saleAnimation ? 0 : -1} aria-disabled={!packSpin.done || !pending || !!saleAnimation} aria-label={`Collect ${name}`} onClick={() => { if (packSpin.done && pending && !saleAnimation) collect(reward.id); }} onKeyDown={event => { if (packSpin.done && pending && !saleAnimation && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); collect(reward.id); } }}>{special ? <SpecialCardFace card={card} /> : <CardFace card={card} />}</div></div>;
  })}</div>{packSpin.done && !saleAnimation && <button type="button" className="pack-next-arrow" aria-label={pendingCards.length ? 'Sell remaining cards and leave' : 'Leave card pack'} title={pendingCards.length ? `Sell remaining cards · ${pendingCards.reduce((sum, card) => sum + packCardSalePrice(card), 0)} gold` : 'Continue'} onClick={pendingCards.length ? sellRemaining : close}>→</button>}</section></div>;
}
function AttackIcon({ role }) {
  const designs = {
    jab: <><path fill="#4b2b25" d="M2 6h5V4h3v1h3v2h2v4h-2v2H8v-1H2z"/><path fill="#dc9c61" d="M3 7h5V5h2v1h3v2h1v2h-2v2H8v-1H3z"/><path fill="#ffe1ac" d="M8 6h2v1H8zM10 7h2v1h-2z"/></>,
    bash: <><path fill="#3c3130" d="M10 1h3v2h2v4h-2v2h-2v2H9v2H7v2H4v-3h2v-2h2V8h2z"/><path fill="#b38050" d="M11 2h2v2h1v2h-2v2h-2v2H8v2H6v2H5v-2h2v-2h2V8h2z"/><path fill="#ead3a0" d="M11 3h2v2h-2zM12 5h1v1h-1z"/></>,
    nick: <><path fill="#33333d" d="M11 1h3v4h-1v2h-2v2H9v2H7v2H5v2H2v-3h2v-2h2V8h2V6h2V4h1z"/><path fill="#b8d3df" d="M12 2h1v3h-1v2h-2v2H8v2H7V9h1V7h2V5h1V3h1z"/><path fill="#f1f8f3" d="M12 3h1v2h-1zM10 6h1v2h-1z"/><path fill="#b98a55" d="M4 11h3v2H5v1H3v-2h1z"/></>,
  };
  return <svg className="attack-pixel-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">{designs[role]}</svg>;
}
const newCardIcons = {
  decoy_log: <><path fill="#4c2c1b" d="M2 5h12v7H2zM4 3h8v2H4z"/><path fill="#ae7845" d="M3 6h10v5H3z"/><path fill="#6b4428" d="M5 6h2v1H5zM8 8h3v1H8zM4 10h2v1H4z"/><path fill="#eee0a6" d="M1 7h3v3H1z"/></>,
  judgement_chain: <><path fill="#aab7c9" d="M1 4h4v2H3v2H1zM4 6h4v2H6v2H4zM7 8h4v2H9v2H7zM10 10h4v2h-2v2h-2z"/><path fill="#fae9a0" d="M5 1h6v2H9v2H7V3H5z"/></>,
  elastic_gum: <><path fill="#b54772" d="M2 5h4v2h4V5h4v6h-4V9H6v2H2z"/><path fill="#ff9ebd" d="M3 6h2v3H3zM11 6h2v3h-2zM5 7h6v1H5z"/></>,
  spark_palm: <><path fill="#b88455" d="M5 2h2v5h1V1h2v6h1V3h2v6h1v3h-2v2H6v-1H4v-2H3V8h2z"/><path fill="#fbe36c" d="M2 1h2v2H3v2H1l1-2H1zM12 1h3v2h-2v2h-2l1-2h-1z"/></>,
  beast_tails: <><path fill="#744420" d="M6 12H4V9H2V5h2v3h2V4h2v7h1V7h2V3h2v5h-2v3H9v3H6z"/><path fill="#f4ab50" d="M3 5h1v3H3zM7 4h1v7H7zM12 3h1v5h-1z"/></>,
  sand_coffin: <><path fill="#684b36" d="M5 1h6v2h2v2h1v8h-2v2H4v-2H2V5h1V3h2z"/><path fill="#d7a55f" d="M5 3h6v2h1v7h-1v1H5v-1H4V5h1z"/><path fill="#f4d48b" d="M6 5h4v1H6zM5 8h6v1H5zM7 10h2v2H7z"/></>,
  focus: <><path fill="#9f8bd5" d="M7 1h2v3H7zM7 12h2v3H7zM1 7h3v2H1zM12 7h3v2h-3z"/><path fill="#efe5ff" d="M5 5h6v6H5z"/><path fill="#7255ac" d="M7 6h2v4H7zM6 7h4v2H6z"/></>,
  triple_cut: <><path fill="#93a9b6" d="M1 11h2V9h2V7h2V5h2V3h2V1h2v3h-2v2H9v2H7v2H5v2H3v2H1zM6 12h2v-2h2V8h2V6h2V4h1v4h-2v2h-2v2H9v2H6z"/><path fill="#fff1cd" d="M2 12h2v-2h2V8h2V6h2V4h2V2h1v2h-2v2H9v2H7v2H5v2H3v2H2z"/></>,
  sweeping_blade: <><path fill="#c5dce0" d="M2 2h2v2h1v2h1v2h2v1h3v1h3v2H9v-1H6V9H4V7H3V5H2z"/><path fill="#87623b" d="M11 11h3v2h1v2h-3v-2h-1z"/><path fill="#e3f5f5" d="M1 4h1v4h1v2h2v2h4v1H5v-1H3v-2H2V8H1z"/></>,
  blade_storm: <><path fill="#94c0d2" d="M6 1h4v2H6zM3 4h3v2H3zM10 4h3v2h-3zM1 8h4v2H1zM11 8h4v2h-4zM4 12h3v2H4zM9 12h3v2H9z"/><path fill="#f1f8fa" d="M7 4h2v2h2v4H9v2H7v-2H5V6h2z"/></>,
  ember_shield: <><path fill="#6c321c" d="M2 3l6 2 6-2v6l-2 4-4 2-4-2-2-4z"/><path fill="#e49239" d="M4 5l4 1 4-1v4l-1 3-3 1-3-1-1-3z"/><path fill="#ffe185" d="M8 6l2 3-1 3H7l-1-2z"/></>,
  spiral_orb: <><path fill="#533d9d" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"/><path fill="#b3a4ff" d="M5 3h6v2H7v2h4v4H5V9h4V8H5V5h2V4H5z"/></>,
  water_dance: <><path fill="#438fba" d="M7 1h2v2h2v2h1v2h1v3h-1v2h-2v1H6v-1H4v-2H3V7h1V5h1V3h2z"/><path fill="#a9edff" d="M7 4h2v2h1v2h1v2H9v1H6v-1H5V8h1V6h1z"/><path fill="#e8ffff" d="M6 7h1v2H6z"/></>,
  black_fist: <><path fill="#15121d" d="M3 5h2V3h2v1h1V2h2v2h1V3h2v3h2v5h-1v2h-2v2H6v-1H4v-2H2V7h1z"/><path fill="#484154" d="M4 6h2V5h1v2h1V4h1v3h1V5h1v3h2v3h-1v2H6v-2H4z"/><path fill="#71677d" d="M5 7h2v1H5zM8 7h2v1H8z"/></>,
  rubber_barrage: <><path fill="#713438" d="M1 2h4v3H1zM6 1h4v3H6zM11 2h4v3h-4zM2 7h4v3H2zM7 6h4v3H7zM12 7h3v3h-3z"/><path fill="#e98275" d="M2 3h2v1H2zM7 2h2v1H7zM12 3h2v1h-2zM3 8h2v1H3zM8 7h2v1H8zM13 8h1v1h-1z"/><path fill="#ffc1a3" d="M3 11h10v2H3zM5 14h6v1H5z"/></>,
  quick_slash: <><path fill="#f6e281" d="M10 1h4v2h-2v2h-2v2H8v2H6v2H4v2H1v-2h2V9h2V7h2V5h2V3h1z"/><path fill="#fff8cf" d="M11 2h2v1h-2V2zM9 4h2v1H9zM7 6h2v1H7zM5 8h2v1H5z"/></>,
  twin_fang: <><path fill="#a9c2be" d="M2 2h5v2H6v3H5v3H4v3H3V9H2zM9 2h5v7h-1v4h-1v-3h-1V7h-1V4H9z"/><path fill="#f4f5df" d="M3 3h3v2H5v3H4v2H3zM10 3h3v7h-1V8h-1V5h-1z"/></>,
};
function NewCardIcon({ role }) { return <svg className="attack-pixel-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">{newCardIcons[role]}</svg>; }
function hitInterval(index, count) {
  return count <= 2 ? 600 : Math.max(100, Math.round(600 * .8 ** index));
}
function attackHitSchedule(card) {
  const count = Math.max(1, cardHits(card));
  const offsets = [0];
  for (let index = 1; index < count; index++) offsets.push(offsets[index - 1] + hitInterval(index - 1, count));
  return offsets;
}
const attackAnimationDuration = card => {
  const count = cardHits(card);
  if (count <= 1) return 520;
  const offsets = attackHitSchedule(card);
  return offsets[offsets.length - 1] + hitInterval(count - 1, count) + 120;
};
function AttackHitEffects({ card, target = 0, count = 1, hit = 0 }) {
  const x = 38 + ((target + .5) / count) * 59;
  const duration = Math.min(500, hitInterval(hit, cardHits(card)));
  return <div className="hit-effects" style={{ left: `${x}%`, right: 'auto' }} aria-hidden="true"><span key={hit} className="hit-flash" style={{ animationDuration: `${duration}ms` }}>✦</span>{cardHits(card) > 1 && <strong className="hit-counter">HIT {hit + 1} / {cardHits(card)}</strong>}</div>;
}
function CardFace({ card, power = 0, blockBonus = 0, damageMultiplier = 1, battleGame = null }) {
  const info = cardInfo[card.role];
  const value = (card.role === 'blk' ? 2 * (card.value + blockBonus) : card.value) + (['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge'].includes(card.role) ? power : 0);
  const damage = Math.ceil(value * damageMultiplier);
  const newDamage = Math.ceil(card.value * damageMultiplier);
  const detail = card.role === 'decoy_log' ? `Gain ${card.value + blockBonus} block` : card.role === 'judgement_chain' ? `Deal ${newDamage} damage and stop enemy for 2 turns` : card.role === 'elastic_gum' ? `Next 3 attacks deal ${card.value} extra damage` : card.role === 'spark_palm' ? `Deal ${newDamage} damage and weaken for 1 turn` : card.role === 'beast_tails' ? `Gain 1 energy and ${card.value} block each turn. Once per battle.` : card.role === 'sand_coffin' ? `Deal ${newDamage} damage and stun for 1 turn` : card.role === 'focus' ? `Draw ${card.value} ${card.value === 1 ? 'card' : 'cards'}` : card.role === 'triple_cut' ? `Deal ${newDamage} damage 3 times` : card.role === 'sweeping_blade' ? `Deal ${newDamage} damage to all enemies` : card.role === 'blade_storm' ? `Deal ${Math.ceil(4 * damageMultiplier)} damage ${card.value} times to all enemies` : card.role === 'ember_shield' ? `Gain ${card.value + blockBonus} block` : card.role === 'spiral_orb' || card.role === 'quick_slash' ? `Deal ${newDamage} damage` : card.role === 'water_dance' ? `Deal ${newDamage} damage and draw 1 card` : card.role === 'black_fist' ? `Deal ${newDamage} damage and weaken for 1 turn` : card.role === 'rubber_barrage' ? `Deal ${newDamage} damage ${card.hits ?? 4} times to all enemies` : card.role === 'twin_fang' ? `Deal ${newDamage} damage 2 times` : card.role === 'rock_sling' ? `Deal ${Math.ceil(6 * damageMultiplier)} damage ${card.value} times` : card.role === 'poison_breath' ? `Poison: ${card.value} damage for 2 turns` : card.role === 'lightning_cloud' ? `Lightning: ${card.value} damage for 2 turns` : card.role === 'shadow_duo' ? 'Mimic attacks for 3 turns. Once per battle.' : ['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'headbutt', 'charge', 'zap', 'spark'].includes(card.role) ? `Deal ${damage} damage` : card.role === 'flurry' ? `Deal ${damage} damage 3 times` : card.role === 'fireball' ? `Deal ${damage} damage, burn ${value} for 3 turns` : card.role === 'soul' ? `Deal ${damage} damage and heal` : card.role === 'parry' ? `Block next attack, reflect ${value}%` : card.role === 'heal' ? `Heal ${value} health` : card.role === 'frost' ? `Deal ${Math.ceil(card.value * damageMultiplier)} damage. Enemy deals 25% less damage for 1 turn` : card.role === 'focus' ? 'Next card deals double damage' : card.role === 'blk' ? `Gain ${value} block` : card.role === 'str' ? `Gain ${value} power` : 'Discard your hand and draw 5 cards';
  const directAttack = ['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul', 'frost', 'rock_sling', ...newAttackRoles].includes(card.role);
  const actualDamage = battleGame && directAttack ? attackDamagePerHit(battleGame, card) : null;
  let shownDetail = actualDamage === null ? detail : detail.replace(/^(Deal )\d+/, `$1${actualDamage}`);
  if (battleGame && ['blk', 'ember_shield', 'decoy_log'].includes(card.role) && hasRelic(battleGame, 'amber')) shownDetail = shownDetail.replace(/^(Gain )(\d+)( block)/, (_, prefix, amount, suffix) => prefix + Math.ceil(Number(amount) * 1.25) + suffix);
  const highlighted = battleGame && directAttack && (battleGame.focused || (battleGame.elasticAttacks > 0 && battleGame.elasticBonus > 0) || (activePet(battleGame)?.attackPercent || 0) > 0 || hasRelic(battleGame, 'amber') || (hasRelic(battleGame, 'widows_ring') && battleGame.health < battleGame.maxHealth * .4));
  const damageParts = highlighted ? shownDetail.match(/^(Deal )(\d+)(.*)$/) : null;
  return <><span className="card-cost">{info.cost}</span><span className="card-title">{info.name}</span><span className={`card-level${cardLevel(card) >= 20 ? ' card-level-max' : ''}`}>{cardLevel(card)}</span><span className="card-art">{newCardIcons[card.role] ? <NewCardIcon role={card.role} /> : ['jab', 'bash', 'nick'].includes(card.role) ? <AttackIcon role={card.role} /> : <PixelGlyph symbol={info.icon} />}</span><CardDescription text={shownDetail}>{damageParts ? <>{damageParts[1]}<strong className="buffed-card-damage">{damageParts[2]}</strong>{damageParts[3]}</> : shownDetail}</CardDescription></>;
}
function xpRewardSegments(game) {
  const reward = game.reward || {}, startLevel = reward.oldLevel || game.level || 1;
  let level = startLevel, current = Math.max(0, reward.oldXp || 0), remaining = Math.max(0, reward.gained || 0);
  const segments = [];
  while (remaining >= xpNeeded(level) - current) {
    const maximum = xpNeeded(level), used = maximum - current;
    segments.push({ level, from: current, to: maximum, maximum, leveled: true });
    remaining -= used; level++; current = 0;
  }
  segments.push({ level, from: current, to: current + remaining, maximum: xpNeeded(level), leveled: false });
  return segments;
}
function XpRewardBar({ from, to, maximum }) {
  const max = Math.max(1, maximum);
  return <div className="xp-track" role="progressbar" aria-label="Experience toward next level" aria-valuemin={0} aria-valuemax={max} aria-valuenow={to}><div className="xp-fill" style={{ '--xp-from': `${100 * Math.max(0, from) / max}%`, '--xp-to': `${100 * Math.min(max, to) / max}%` }} /><span className="xp-numbers">{to} / {max}</span></div>;
}
const afterXpRewardStage = game => game.reward?.leveled ? 3 : 1;
function VictoryRewards({ game, setGame, continueExploring, returnFromVictory }) {
  const segments = xpRewardSegments(game), segmentIndex = Math.min(game.rewardXpIndex || 0, segments.length - 1), segment = segments[segmentIndex];
  const [growthQueue, setGrowthQueue] = useState(null);
  const [nextDestination, setNextDestination] = useState(null);
  function finishRewards(destination) {
    const gained = game.reward?.gained || 0;
    const growth = equippedPetIndexes(game).filter(index => index !== null).map(index => {
      const pet = game.pets[index], before = { ...pet, xp: Math.max(0, (pet.xp || 0) - gained) };
      return { pet, before };
    }).filter(({ pet, before }) => petAgeIndex(pet) > petAgeIndex(before));
    if (!growth.length) { destination(); return; }
    setNextDestination(() => destination); setGrowthQueue(growth);
  }
  if (growthQueue?.length) { const { pet, before } = growthQueue[0]; const oldTraits = petEffectiveTraits(before), newTraits = petEffectiveTraits(pet); return <div className="victory-backdrop"><section className="victory-panel pet-age-reward" role="dialog" aria-modal="true" aria-label={`${pet.name} grew up`}><h1>{pet.name} grew up!</h1><div className="pet-age-reward-icons"><span style={{ scale: .7 + petAgeIndex(before) * .1 }}><PetIcon pet={before} /></span><strong>→</strong><span style={{ scale: .7 + petAgeIndex(pet) * .1 }}><PetIcon pet={pet} /></span></div><p>{PET_AGE_NAMES[petAgeIndex(before)]} → {PET_AGE_NAMES[petAgeIndex(pet)]}</p><div className="pet-age-reward-stats">{petTraitLines(newTraits).map(trait => { const old = petTraitLines(oldTraits).find(item => item.key === trait.key); return <div className={`pet-trait-${trait.key}`} key={trait.key}>{old?.text || '—'} → {trait.text}</div>; })}</div><button onClick={() => { if (growthQueue.length > 1) setGrowthQueue(growthQueue.slice(1)); else { setGrowthQueue([]); nextDestination?.(); } }}>Continue →</button></section></div>; }
  return <div className="victory-backdrop"><section className="victory-panel" role="dialog" aria-modal="true" aria-label="Victory rewards" key={game.rewardStage}>{game.rewardStage === 0 ? <><h1>Victory!</h1><XpRewardBar from={segment.from} to={segment.to} maximum={segment.maximum} /><p>+{game.reward?.gained ?? 0} XP</p>{equippedPets(game).map(({ index }) => { const pet = game.pets[index], end = pet.xp || 0, start = Math.max(0, end - (game.reward?.gained || 0)), age = petAgeIndex({ xp: start }), base = PET_AGE_THRESHOLDS[age], next = PET_AGE_THRESHOLDS[age + 1]; return next ? <div className="reward-pet-xp" key={index}><small>{pet.name} · {PET_AGE_NAMES[age]}</small><XpRewardBar from={start - base} to={Math.min(next, end) - base} maximum={next - base} /></div> : <small>{pet.name} · Prime</small>; })}<button onClick={() => setGame(previous => ({ ...previous, rewardStage: afterXpRewardStage(previous) }))}>Next →</button></> : game.rewardStage === 3 ? <><p className="victory-kicker">LEVEL UP</p><h1>Level {segments[Math.min(segmentIndex + 1, segments.length - 1)].level}!</h1><p className="level-reward-stats">+10 max health · +1 power{segments[Math.min(segmentIndex + 1, segments.length - 1)].level === 5 ? ' · +2 skill points' : segments[Math.min(segmentIndex + 1, segments.length - 1)].level > 5 ? ' · +1 skill point' : ''}</p><button onClick={() => setGame(previous => ({ ...previous, rewardXpIndex: (previous.rewardXpIndex || 0) + 1, rewardStage: 4 }))}>Next →</button></> : game.rewardStage === 4 ? <><h1>Experience</h1><XpRewardBar from={segment.from} to={segment.to} maximum={segment.maximum} /><p>Level {segment.level}</p><button onClick={() => setGame(previous => ({ ...previous, rewardStage: segment.leveled ? 3 : 1 }))}>{segment.leveled ? 'Next →' : 'Next reward →'}</button></> : game.rewardStage === 1 ? <><p className="victory-kicker">BATTLE REWARD</p><h1>Gold earned!</h1><div className="reward-coin"><span className="gold-coin" aria-hidden="true" /></div><p className="reward-value">+{game.reward?.gold ?? 50} gold</p>{(game.reward?.junk || game.reward?.egg) ? <button onClick={() => setGame(previous => ({ ...previous, rewardStage: 2 }))}>Next reward →</button> : <div className="victory-choices"><button disabled={!game.tutorial.skipped && !game.tutorial.campfireIntroduced} title={!game.tutorial.skipped && !game.tutorial.campfireIntroduced ? 'Return to camp to continue the tutorial' : undefined} onClick={() => finishRewards(continueExploring)}>Continue exploring</button><button className="tutorial-return-button" onClick={() => finishRewards(returnFromVictory)}>{!game.tutorial.skipped && !game.tutorial.campfireIntroduced && <span className="tutorial-return-arrow" aria-hidden="true">▼</span>}Return to base</button></div>}</> : <><p className="victory-kicker">ITEM FOUND</p>{game.reward.junk && <><div className="reward-item-icon"><ItemIcon item={game.reward.junk} /></div><h1>{game.reward.junk.name}</h1><p>Added to inventory · Sell for {game.reward.junk.value} gold</p></>}{game.reward.egg && <><div className="reward-item-icon"><EggIcon egg={game.reward.egg} /></div><h1>{eggName(game.reward.egg)}</h1><p>Added to your eggs.</p></>}<div className="victory-choices"><button disabled={!game.tutorial.skipped && !game.tutorial.campfireIntroduced} title={!game.tutorial.skipped && !game.tutorial.campfireIntroduced ? 'Return to camp to continue the tutorial' : undefined} onClick={() => finishRewards(continueExploring)}>Continue exploring</button><button className="tutorial-return-button" onClick={() => finishRewards(returnFromVictory)}>{!game.tutorial.skipped && !game.tutorial.campfireIntroduced && <span className="tutorial-return-arrow" aria-hidden="true">▼</span>}Return to base</button></div></>}</section></div>;
}
function HealthBar({ label, health, enemy = false, dangerous = false, hit = 0, damage = 0, block = 0, maxHealth = 100, suppressHit = false }) {
  return <div className={`health ${enemy ? 'health-enemy' : 'health-player'} ${dangerous ? 'health-dangerous' : ''} ${!enemy && maxHealth > 0 && health / maxHealth <= .3 ? 'health-low' : ''}`}>
    {block > 0 && <span className="shield-badge" key={block} aria-label={`${block} block`}><span className="inline-pixel"><PixelGlyph symbol="🔰" /></span><strong>{block}</strong></span>}
    <div className="health-heading"><span>{label}</span></div>
    {hit > 0 && !suppressHit && <span key={`damage-${hit}`} className="damage-number" aria-label={`${damage} health lost`}>−{damage}</span>}
    <div key={hit} className={`health-track ${hit && !suppressHit ? 'health-hit' : ''}`} role="progressbar" aria-label={`${label} health`} aria-valuemin={0} aria-valuemax={maxHealth} aria-valuenow={health}>
      <div className="health-fill" style={{ width: `${Math.max(0, Math.min(100, health / maxHealth * 100))}%` }} /><span className="health-numbers" aria-hidden="true">{health} / {maxHealth}</span>
    </div>
  </div>;
}
function GoldHud({ gold, change }) {
  return <div className="gold-hud"><span className="gold-count" aria-label={`${gold} gold`}><span className="gold-coin" aria-hidden="true" /> {gold}</span>{change && <span key={change.id} className={`gold-change ${change.difference > 0 ? 'gain' : 'spend'}`} role="status" aria-label={`${change.difference > 0 ? 'Gained' : 'Spent'} ${Math.abs(change.difference)} gold`}>{change.difference > 0 ? '+' : '−'}{Math.abs(change.difference)}</span>}</div>;
}
const playerArmorColors = { iron: '#aab8c1', copper: '#c47b52', gold: '#e8bc43', diamond: '#a7e6ff' };
function PlayerLegs({ game }) {
  const leggings = (game.equipment || []).map(id => gearById(game, id)).find(gear => gear?.slot === 'Legs');
  const material = leggings ? leggings.material || 'iron' : null;
  return <span className={`pixel-legs${material ? ' player-armored-legs' : ''}${material === 'diamond' ? ' player-diamond-armor' : ''}`} style={material ? { '--armor-color': playerArmorColors[material] } : undefined} />;
}
function PlayerEquipment({ game }) {
  const equipment = (game.equipment || []).map(id => gearById(game, id)).filter(Boolean);
  const material = slot => { const item = equipment.find(gear => gear.slot === slot); return item ? item.material || 'iron' : null; };
  const colors = playerArmorColors;
  const helmet = material('Helmet'), chest = material('Chest');
  return <><span className="player-equipment-overlay" aria-hidden="true">{helmet && <span className={`player-equipped-helmet ${helmet === 'diamond' ? 'player-diamond-armor' : ''}`} style={{ '--armor-color': colors[helmet] }} />}{chest && <span className={`player-equipped-chest ${chest === 'diamond' ? 'player-diamond-armor' : ''}`} style={{ '--armor-color': colors[chest] }} />}</span></>;
}
function BattlePlayerPortrait({ game, playingCard = null, hit = 0 }) {
  return <div className="battle-portrait player-portrait" aria-hidden="true"><div key={`${game.playerHit}-${playingCard?.id || 'idle'}-${playingCard && cardHits(playingCard) > 1 ? hit : 0}`} className={`battle-player-motion ${playingCard && (['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul', 'frost', 'rock_sling', ...newAttackRoles].includes(playingCard.role)) ? 'player-attack-motion' : (game.phase === 'impact' || game.phase === 'enemy' && game.enemyAttackStep > 0) && game.playerDamage > 0 ? 'player-hurt-motion' : ''}`} style={playingCard && cardHits(playingCard) > 1 ? { animationDuration: `${hitInterval(hit, cardHits(playingCard))}ms` } : undefined}><div className="pixel-character player-character battle-player-model"><span className="pixel-head" /><span className="pixel-body" /><PlayerLegs game={game} /><PlayerEquipment game={game} /></div></div></div>;
}
function BattleEnemies({ game, setGame, locked, playingCard = null, guideTarget = false, hit = 0, settledHits = {} }) {
  const enemies = game.battleEnemies?.length ? game.battleEnemies : [readEnemy(game)];
  return <section className={`battle-enemies ${enemies.length === 1 ? 'battle-single' : 'battle-group'}`} aria-label="Enemies">{enemies.map((enemy, index) => {
    const appearance = enemy.enemyAppearance || {}, alive = enemy.enemyHealth > 0;
    const selected = (game.targetEnemy || 0) === index;
    const acting = ['enemy', 'impact'].includes(game.phase) && (game.enemyTurnIndex || 0) === index;
    const move = enemy.enemyMove;
    const preview = previewEnemyHit(game, enemy, playingCard, index, hit);
    const enemyKey = appearance.id ?? index;
    const perHit = playingCard ? attackDamagePerHit(game, playingCard) : 0;
    const overkill = !!preview && perHit > 0 && hit >= Math.ceil(enemy.enemyHealth / perHit);
    const underAttack = !!playingCard && cardHits(playingCard) > 1 && alive && (allEnemyRoles.has(playingCard.role) || selected) && (['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul', 'frost', 'rock_sling', ...newAttackRoles].includes(playingCard.role));
    return <button key={appearance.id ?? index} data-enemy-index={index} className={`battle-enemy ${selected ? 'is-targeted' : ''} ${acting ? 'is-acting' : ''} ${!alive ? 'is-defeated' : ''}`} disabled={!alive || locked} aria-label={`${appearance.name || 'Enemy'}, level ${appearance.level || game.level}, ${enemy.enemyHealth} of ${enemy.enemyMaxHealth} health${selected ? ', selected target' : ''}`} aria-pressed={selected} onClick={() => setGame(previous => selectTutorialTarget(previous, index))}>
      {guideTarget && alive && selected && <span className="tutorial-target-arrow" aria-hidden="true">▼</span>}<span className="target-marker">{!alive ? 'DEFEATED' : acting ? 'ACTING' : selected ? 'TARGET' : 'SELECT'}</span>
      <span className="battle-portrait enemy-portrait" aria-hidden="true"><span key={`${enemy.enemyHit || 0}-${overkill ? `${playingCard.id}-overkill` : underAttack ? `${playingCard.id}-${hit}` : acting && game.phase === 'enemy' ? 'attack' : 'idle'}`} className={`battle-enemy-motion ${overkill ? 'enemy-overkill-motion' : underAttack ? 'enemy-recoil-motion' : acting && game.phase === 'enemy' && !enemy.stunTurns ? 'enemy-attack-motion' : enemy.enemyHit > 0 && settledHits[enemyKey] !== enemy.enemyHit ? 'enemy-hurt-motion' : ''}`} style={underAttack ? { animationDuration: `${hitInterval(hit, cardHits(playingCard))}ms` } : undefined}><span className="pixel-character npc-character enemy-character" style={{ '--enemy-color': enemyColors[appearance.type] || '#69b44b', '--npc-skin': enemyColors[appearance.type] || '#69b44b' }}><EnemyFigure />{appearance.type?.startsWith('tower_') && <><span className={`tower-helmet ${appearance.type}`} /><span className="tower-weapon tower-weapon-left" /></>}</span></span></span>
      <HealthBar label={`${appearance.name || 'Enemy'}${appearance.elite ? ' · Elite' : ''} · Lv ${appearance.level || game.level}`} health={preview ? preview.health : enemy.enemyHealth} enemy dangerous={(appearance.level || game.level) >= game.level + 2} hit={preview ? preview.hit : enemy.enemyHit} damage={preview ? preview.damage : enemy.enemyDamage} suppressHit={!preview && settledHits[enemyKey] === enemy.enemyHit} maxHealth={enemy.enemyMaxHealth || 100} />
      {alive && <span className="enemy-group-status">{enemy.stunTurns > 0 ? `Stunned · ${enemy.stunTurns}` : enemy.weakTurns > 0 ? `Weak · ${enemy.weakTurns}` : ''}{enemy.burn?.length ? ' 🔥' : ''}{enemy.poison?.length ? ' ☠' : ''}</span>}
      {alive && ['player', 'enemy', 'impact'].includes(game.phase) && (enemy.stunTurns > 0 ? <span className="group-intent">Skipping turn</span> : move && <span className={`card enemy-attack-card intent-card group-intent-card ${acting ? 'intent-spent' : ''}`}><EnemyCard move={{ ...move, damage: Math.floor(move.damage * (enemy.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(game)) }} /></span>)}
    </button>;
  })}</section>;
}
const SAVE_KEY = 'grimdraw-save-v1';
const AUTOSAVE_KEY = 'grimdraw-autosave-v1';
function autosaveMilestoneState(game) {
  const ids = items => (items || []).map((item, index) => String(item?.instanceId ?? item?.id ?? `${item?.role || item?.name || item}-${index}`));
  return { cards: ids(game.cards), specialCards: ids(game.specialCards), pets: ids(game.pets), eggs: ids(game.eggs), pendingPack: ids(game.pendingPack), pendingEggPack: ids(game.pendingEggPack), backpackCount: (game.backpack || []).length, minerCollectorGold: game.minerCollectorGold || 0, collectorGold: game.collectorGold || 0, chests: game.questProgress?.chests || 0, reward: game.reward, rewardStage: game.rewardStage, result: game.result };
}
function isAutosaveMilestone(previous, current) {
  if (!previous) return false;
  const acquired = key => current[key].some(id => !previous[key].includes(id));
  return ['cards', 'specialCards', 'pets', 'eggs', 'pendingPack'].some(acquired)
    || (previous.pendingPack.length > 0 && previous.pendingPack.join('\0') !== current.pendingPack.join('\0'))
    || (previous.pendingEggPack.length > 0 && previous.pendingEggPack.join('\0') !== current.pendingEggPack.join('\0'))
    || current.backpackCount > previous.backpackCount
    || current.minerCollectorGold > previous.minerCollectorGold || current.collectorGold > previous.collectorGold
    || current.chests > previous.chests
    || (!!current.reward && current.reward !== previous.reward)
    || (previous.reward && (current.rewardStage !== previous.rewardStage || !current.reward))
    || (current.result !== previous.result && (!!current.result || !!previous.result));
}

const AUTO_OPTION_KEY = 'grimdraw-autosave-enabled';
function autosaveEnabledByDefault() { try { return localStorage.getItem(AUTO_OPTION_KEY) !== 'false'; } catch { return true; } }
const slotKey = slot => `grimdraw-manual-slot-${slot}-v1`;
function loadSave(key = SAVE_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && saved.version === 1 && saved.game && Array.isArray(saved.game.cards) && Array.isArray(saved.game.hand) && Array.isArray(saved.game.draw) && Array.isArray(saved.game.discard) && ['base', ...ADVENTURE_AREAS, 'house', 'battle', 'encounter'].includes(saved.scene)) return saved;
  } catch { /* A missing or invalid save starts a fresh run. */ }
  return null;
}
function latestSavedGame() {
  return [AUTOSAVE_KEY, slotKey(1), slotKey(2), slotKey(3), SAVE_KEY]
    .map(key => loadSave(key))
    .filter(Boolean)
    .reduce((latest, save) => !latest || (Number.isFinite(save.savedAt) ? save.savedAt : 0) > (Number.isFinite(latest.savedAt) ? latest.savedAt : 0) ? save : latest, null);
}
function readSlot(slot) {
  const key = slotKey(slot);
  try {
    if (localStorage.getItem(key) !== null) return { key, save: loadSave(key) };
    if (slot === 1 && localStorage.getItem(SAVE_KEY) !== null) return { key: SAVE_KEY, save: loadSave(SAVE_KEY) };
  } catch { /* Storage may be unavailable. */ }
  return { key, save: null };
}
function PixelIcon({ type }) {
  return type === 'deck' ? <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#29212c" d="M2 1h10v2h2v12H4v-2H2z"/><path fill="#a88b73" d="M3 2h8v10H3z"/><path fill="#f4e3be" d="M5 4h8v10H5z"/><path fill="#ab574e" d="M8 7h2v2H8z"/></svg> : <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#29212c" d="M5 1h6v2h2v2h1v10H2V5h1V3h2z"/><path fill="#b57b4b" d="M5 4h6v1h2v9H3V5h2z"/><path fill="#e2b774" d="M5 2h6v2H5zM5 8h6v4H5z"/><path fill="#6b4936" d="M7 8h2v2H7z"/></svg>;
}
function GearIcon({ item }) {
  const newRelicColors = { pet_satchel: ['#8f6aab', '#e4b9ed'], scholars_deck: ['#477bb7', '#c6e5ff'], warm_nest: ['#b86b3e', '#ffe59b'], vest: ['#568b73', '#b6ead4'], widows_ring: ['#823c59', '#ff9bb4'], silk_purse: ['#bc9b42', '#fff0a4'] };
  if (newRelicColors[item.id]) { const [base, shine] = newRelicColors[item.id]; return <svg className="gear-pixel-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#322b32" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"/><path fill={base} d="M5 3h6v2h2v6h-2v2H5v-2H3V5h2z"/><path fill={shine} d="M5 4h5v2H5zm1 3h4v4H6z"/></svg>; }
  const legacyIcons = { '💎': 'relic', '💍': 'blood_ring', '🔋': 'battery', '🪙': 'lucky_coin', '🦷': 'snake_fang' };
  const slotIcons = { Helmet: 'helmet', Chest: 'chest', Legs: 'legs', Relic: 'relic' };
  const kind = ['helmet', 'chest', 'legs', 'relic', 'blood_ring', 'battery', 'lucky_coin', 'snake_fang'].includes(item.id) ? item.id : legacyIcons[item.icon] || slotIcons[item.slot] || 'relic';
  const designs = {
    helmet: <><path fill="#353e48" d="M5 1h6v1h2v2h1v9h-2v2H4v-2H2V4h1V2h2z"/><path fill="#9faeb8" d="M5 3h6v1h2v5H3V4h2z"/><path fill="#dce6e9" d="M5 3h5v1H5zM4 4h1v3H4z"/><path fill="#697b89" d="M3 9h10v3h-2v2H5v-2H3z"/><path fill="#26323b" d="M5 9h6v2H9v2H7v-2H5z"/></>,
    chest: <><path fill="#333e48" d="M3 2h3v1h4V2h3v2h2v4h-2v7H3V8H1V4h2z"/><path fill="#aab8c1" d="M3 4h2v1h6V4h2v1h1v2h-2v7H4V7H2V5h1z"/><path fill="#dce7eb" d="M4 4h2v2h4V4h2v2H4zM5 7h2v5H5z"/><path fill="#71828e" d="M9 7h2v6H9zM4 13h8v1H4z"/></>,
    legs: <><path fill="#343e48" d="M3 2h10v6h1v7H9v-5H7v5H2V8h1z"/><path fill="#aab9c2" d="M4 3h8v5h1v6h-3V9H6v5H3V8h1z"/><path fill="#dce7eb" d="M4 3h8v2H4zM4 8h1v5H4zM10 9h1v4h-1z"/><path fill="#738491" d="M6 5h4v1H6zM3 13h3v1H3zM10 13h3v1h-3z"/></>,
    relic: <><path fill="#624424" d="M6 1h4v2h2v2h2v6h-2v2h-2v2H6v-2H4v-2H2V5h2V3h2z"/><path fill="#d79238" d="M6 3h4v2h2v6h-2v2H6v-2H4V5h2z"/><path fill="#ffe398" d="M6 4h3v2H6zM5 6h1v3H5z"/><path fill="#a75f25" d="M10 7h1v4H9v1H7v-1h3z"/></>,
    blood_ring: <><path fill="#58402f" d="M5 1h6v2h2v3h-2v2H5V6H3V3h2zM4 7h2v1h4V7h2v2h1v4h-2v2H5v-2H3V9h1z"/><path fill="#d4a049" d="M5 8h1v1h4V8h1v1h1v4h-2v1H6v-1H4V9h1z"/><path fill="#8c2535" d="M5 3h6v3H9v1H7V6H5z"/><path fill="#ff8790" d="M6 3h3v1H6z"/></>,
    battery: <><path fill="#303e3b" d="M6 1h4v2h3v12H3V3h3z"/><path fill="#7da78a" d="M4 4h8v10H4z"/><path fill="#c7d6b4" d="M6 2h4v1H6zM5 5h1v7H5z"/><path fill="#f5d451" d="M8 5h2L8 9h2l-3 4 1-4H6z"/></>,
    lucky_coin: <><path fill="#76501c" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"/><path fill="#e7ae32" d="M5 3h6v1h2v2h1v4h-1v2h-2v1H5v-1H3v-2H2V6h1V4h2z"/><path fill="#ffe790" d="M5 3h5v1H5zM3 5h2v3H3z"/><path fill="#b5781e" d="M8 5h1v2h2v1H9v2H8V8H6V7h2z"/></>,
    snake_fang: <><path fill="#41364b" d="M3 2h9v2h2v4h-2v3h-2v3H8v1H5v-2h1v-2h1V8H5V7H3z"/><path fill="#d7cce6" d="M4 3h7v1h2v3h-2v3H9v3H7v-2h1V7H5V6H4z"/><path fill="#f7efff" d="M5 3h5v1H5zM9 8h1v2H9z"/><path fill="#9c72ba" d="M4 5h2v1H4zM10 5h2v2h-2z"/></>,
  };
  return <svg className={`gear-pixel-icon gear-material-${item.material || 'iron'}`} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true">{designs[kind]}</svg>;
}
const orePalettes = {
  copper_ore: ['#b85f36', '#f7ad6d', '#793e2d'],
  iron_ore: ['#9aafbd', '#e1ebed', '#5e7484'],
  gold_ore: ['#e2a72e', '#fff09a', '#9e691c'],
  diamond_ore: ['#45c9df', '#e2ffff', '#257f9b'],
};
function OreIcon({ type }) {
  const [ore, shine, dark] = orePalettes[type] || orePalettes.iron_ore;
  return <svg className="ore-pixel-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#29282d" d="M4 2h5v1h3v2h2v2h1v5h-2v2H4v-1H2v-2H1V7h1V5h2z"/><path fill="#69666c" d="M4 4h5v1h3v2h1v5h-2v1H4v-2H3V7h1z"/><path fill="#8a8588" d="M4 4h5v1H6v2H4zM3 9h1v2H3z"/><path fill={dark} d="M9 5h3v2h1v2h-2v2H8V9H6V7h2V6h1zM5 10h2v2H5z"/><path fill={ore} d="M9 5h2v2h1v2h-2v1H8V8H7V7h2zM4 10h2v2H4z"/><path fill={shine} d="M9 6h1v1H9zM8 7h1v1H8zM4 10h1v1H4z"/></svg>;
}
function EggIcon({ egg }) {
  const rarity = normalizeEgg(egg);
  const [shell, shade, shine] = ({ common: ['#e1ded3', '#a8aaa8', '#fffef0'], uncommon: ['#8ed787', '#50945b', '#e2ffdc'], epic: ['#c69bec', '#8053a5', '#f4e3ff'], rare: ['#8ecbea', '#5295bd', '#e2f8ff'], legendary: ['#f1c353', '#b47b27', '#fff4ad'], mythical: ['#c59be8', '#8155ad', '#f3ddff'] })[rarity] || ['#e1ded3', '#a8aaa8', '#fffef0'];
  const parentColors = { common: '#e1ded3', uncommon: '#8ed787', epic: '#c69bec', rare: '#8ecbea', legendary: '#f1c353', mythical: '#c59be8' };
  const firstColor = isBredEgg(egg) ? parentColors[egg.parents[0]?.rarity] || shell : shell;
  const secondColor = isBredEgg(egg) ? parentColors[egg.parents[1]?.rarity] || shell : shell;
  const traits = isBredEgg(egg) ? (egg.offspring || combinePetTraits(...egg.parents)) : null;
  const traitColors = { attack: '#f27d73', block: '#7bcaeb', heal: '#a7e890', stunChance: '#eacb6a', weakenPercent: '#bd92db', turnGold: '#f9c75d', drain: '#de729b', energyChance: '#80d9da', drawChance: '#a8d3ff', xpPercent: '#e6b5ff', attackPercent: '#ffb077' };
  const activeTraits = traits ? petTraitKeys.filter(key => traits[key] > 0) : [];
  const mixedColors = activeTraits.length > 2 ? activeTraits.slice(0, 4).map(key => traitColors[key]) : [];
  return <svg className={`egg-pixel-icon egg-icon-${rarity || 'common'} ${mixedColors.length ? 'egg-multitrait-glow' : ''} ${activeTraits.length > 3 ? 'egg-rainbow-glow' : ''}`} style={mixedColors.length ? { '--egg-glow-1': mixedColors[0], '--egg-glow-2': mixedColors[1], '--egg-glow-3': mixedColors[2], '--egg-glow-4': mixedColors[3] || mixedColors[0] } : undefined} viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#38343b" d="M6 1h4v1h2v2h1v2h1v5h-1v2h-2v2H5v-2H3v-2H2V6h1V4h1V2h2z"/><path fill={shade} d="M6 2h4v1h2v2h1v6h-1v2h-2v1H6v-1H4v-2H3V6h1V4h1V3h1z"/><path fill={firstColor} d="M6 2h3v1h2v2h1v5h-1v2H9v1H6v-1H5v-2H4V6h1V4h1z"/>{isBredEgg(egg) && <path fill={secondColor} d="M8 2h1v1h2v2h1v5h-1v2H9v1H8z"/>}{mixedColors.map((color, index) => <rect key={index} x={4 + index * (8 / mixedColors.length)} y="6" width={8 / mixedColors.length} height="5" fill={color} />)}<path fill={shine} d="M6 3h2v1H6zM5 4h1v3H5zM6 8h1v1H6z"/></svg>;
}
function InheritanceScore({ score }) {
  const [shown, setShown] = useState(0);
  useEffect(() => {
    const started = performance.now(), duration = 1700;
    let frame; const tick = now => { const progress = Math.min(1, (now - started) / duration); setShown(Math.round(score * (1 - (1 - progress) ** 3))); if (progress < 1) frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [score]);
  return <p className="inheritance-score" aria-label={`Trait inheritance ${score}%`}><span>Trait inheritance</span><strong aria-hidden="true">{shown}%</strong></p>;
}
function PetHatchReveal({ reveal, frame, close }) {
  const traits = reveal.done ? petTraitLines(petEffectiveTraits(reveal.pet)) : [];
  const half = Math.ceil(traits.length / 2), columns = [traits.slice(0, half), traits.slice(half)];
  return <div className="pack-backdrop"><section className="pack-panel pet-reveal-panel summon-stage" role="dialog" aria-modal="true" aria-label="Pet hatch reveal">
    <h2>{reveal.done ? 'Pet hatched!' : 'Hatching egg…'}</h2><div className="pet-hatch-layout">{[0, 1].map((side) => <Fragment key={side}>{side === 1 && <div className="pet-reveal-card"><PetCard pet={reveal.done ? reveal.pet : reveal.candidates[frame % reveal.candidates.length]} /></div>}<div className={`hatch-traits hatch-traits-${side ? 'right' : 'left'}`}>{columns[side].map((trait, index) => <span key={trait.key} className={`hatch-trait pet-trait-${trait.key}`} style={{ animationDelay: `${(side ? half + index : index) * .55}s` }}>{trait.text}</span>)}</div></Fragment>)}</div>
    {reveal.done && <><p>Added to your pet collection.</p><button onClick={close}>Continue</button></>}
  </section></div>;
}
function EggPackReveal({ eggs, pendingIds = [], saleAnimation = null, onSaleAnimationEnd = () => {}, collect = () => {}, sellRemaining = () => {}, close = () => {}, initialFrame = 0 }) {
  const [frame, setFrame] = useState(initialFrame);
  useEffect(() => { if (frame >= 22) return; const timer = setTimeout(() => setFrame(value => value + 1), 55); return () => clearTimeout(timer); }, [frame]);
  const complete = frame >= 22;
  return <div className="pack-backdrop"><section className="pack-panel egg-pack-reveal summon-stage" role="dialog" aria-modal="true" aria-label="Egg pack reveal"><h2>{saleAnimation ? 'Selling eggs…' : complete ? 'Choose your eggs' : 'Summoning eggs…'}</h2>{complete && <p className="pack-choose-hint">{saleAnimation ? 'Selling remaining eggs…' : 'Choose eggs to keep · Remaining eggs will be sold'}</p>}<div className="egg-pack-results">{eggs.map((egg, index) => {
    const pending = pendingIds.includes(egg.id), saleIndex = saleAnimation?.eggs.findIndex(item => item.id === egg.id) ?? -1;
    const selling = saleIndex >= 0 && saleIndex === saleAnimation.index, sold = saleIndex >= 0 && saleIndex < saleAnimation.index;
    if (sold) return <div className="pack-choice pack-choice-placeholder" key={egg.id} aria-hidden="true"><div className="egg-pack-choice egg-pack-placeholder"><span className="egg-pack-empty-icon" /><strong> </strong></div></div>;
    return <div className={`pack-choice ${complete && !pending && !selling ? 'pack-choice-resolved' : ''} ${selling ? 'pack-choice-selling' : ''}`} key={egg.id}>{selling && <span className="pack-sale-gold" role="status">+{eggSalePrice(egg)} gold</span>}<button type="button" className={`egg-pack-choice ${complete ? 'egg-summoned' : 'egg-summoning'}`} disabled={!complete || !pending || !!saleAnimation} aria-label={complete ? `Collect ${eggName(egg)}` : 'Summoning egg'} onAnimationEnd={event => { if (selling && event.target === event.currentTarget && event.animationName === 'pack-card-sold') onSaleAnimationEnd(egg.id); }} onClick={() => collect(egg.id)}><EggIcon egg={complete ? egg : eggTiers[(frame + index) % eggTiers.length]} /><strong>{complete ? eggName(egg) : '?'}</strong></button></div>;
  })}</div>{complete && !saleAnimation && <button type="button" className="pack-next-arrow" aria-label={pendingIds.length ? 'Sell remaining eggs and leave' : 'Leave egg pack'} title={pendingIds.length ? 'Sell remaining eggs' : 'Continue'} onClick={pendingIds.length ? sellRemaining : close}>→</button>}</section></div>;
}
function CropIcon({ item }) { return <svg className="crop-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#456b3e" d="M7 1h2v4h2V3h2v3h-2v1H8V5H6V3H4v2h2v2h1z"/><path fill="#3d3025" d="M4 6h8v2h1v5h-2v2H5v-2H3V8h1z"/><path fill={item.color} d="M5 7h6v1h1v4h-2v2H6v-2H4V8h1z"/><path fill="#ffe6a0" d="M5 8h2v1H5z"/></svg>; }
function ItemIcon({ item }) {
  if (item.kind === 'crop') return <CropIcon item={item} />;
  if (item.kind === 'gear') return <GearIcon item={item} />;
  if (orePalettes[item.id]) return <OreIcon type={item.id} />;
  return <PixelGlyph symbol={item.icon} />;
}
function ChestReward({ reward, onFinish }) {
  const card = reward.card, info = card && cardInfo[card.role];
  return <div className="chest-reward" role="status" aria-label={[`${reward.gold} gold`, reward.egg && eggName(reward.egg), info?.name].filter(Boolean).join(', ')} onAnimationEnd={event => { if (event.target === event.currentTarget) onFinish(); }}>
    <span className="chest-reward-entry chest-reward-gold"><span className="gold-coin" aria-hidden="true" /><strong>+{reward.gold} gold</strong></span>
    {reward.egg && <span className="chest-reward-entry chest-reward-item"><EggIcon egg={reward.egg} /><strong>{eggName(reward.egg)}</strong></span>}
    {card && <span className="chest-reward-entry chest-reward-item"><span className="chest-reward-icon">{newCardIcons[card.role] ? <NewCardIcon role={card.role} /> : ['jab', 'bash', 'nick'].includes(card.role) ? <AttackIcon role={card.role} /> : <PixelGlyph symbol={info?.icon || '🃏'} />}</span><strong>{info?.name || 'Card'}</strong></span>}
  </div>;
}
function InteractionPrompt({ visible, className, onClick, keyName, children }) {
  return <button className={`${className} interaction-prompt ${visible ? 'is-visible' : ''}`} disabled={!visible} tabIndex={visible ? 0 : -1} aria-hidden={!visible} onClick={onClick}><span className="prompt-key">{keyName}</span> · {children}</button>;
}
function NpcPrompt({ visible, name, label, keyName, onClick }) {
  const labels = { REN: ['Merchant', 'npc-title-merchant'], HAL: ['Upgrader', 'npc-title-upgrade'], AXEL: ['Blacksmith', 'npc-title-smith'] };
  return <>{labels[name] && <span className={`npc-job interaction-label ${visible ? 'is-visible' : ''} ${labels[name][1]}`}>{labels[name][0]}</span>}<span className={`npc-label interaction-label ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>{name}</span><InteractionPrompt visible={visible} className="npc-prompt" keyName={keyName} onClick={onClick}>{label}</InteractionPrompt></>;
}
const dialogueHighlights = /(A\s*\/\s*D|Shift|Space|ARROW(?:LEFT|RIGHT|UP|DOWN)|free|heal to full|good luck|\b[A-Z]\b|\b(?:deck|cards?|merchant|campfire|slash|controls?|energy|block|enemy intent|battle|explore|attack|attacks|trade|equipment|eggs?|companion|upgrade|stronger|settings|save|load|autosave|slots?|chests?|pets?)\b)/g;
function HighlightedDialogue({ text, length = text.length }) {
  let offset = 0;
  return text.split(dialogueHighlights).map((part, index) => {
    const start = offset;
    offset += part.length;
    const shown = part.slice(0, Math.max(0, length - start));
    if (!shown) return null;
    return index % 2 ? <mark className="dialogue-highlight" key={index}>{shown}</mark> : <React.Fragment key={index}>{shown}</React.Fragment>;
  });
}
const tutorialOverview = [
  'Remember, your cards are your tools in battle. Spend energy to play them.',
  'Every fight you win earns experience and gold. Keep going, and you will grow stronger.',
  'Come back to me whenever you need better cards. I can help you improve your deck.',
  'There is much to discover out there. Meet the others, explore, and find out what is happening. Good luck!',
];
function getTutorialStep({ game, scene, showDeck = false, menu = null, controls = defaultControls, autosave = true }) {
  const t = game.tutorial || {};
  if (t.skipped || t.overviewSeen || t.completed) return null;
  if (!t.deckOpened) return { id: 'deck-open', message: 'Let’s take a look at your cards. Open your deck to see what you can use.' };
  if (!t.deckClosed && !t.merchant) return { id: 'deck-close', message: showDeck ? 'These cards will help you attack and block in battle. Close your deck when you are ready.' : 'Let me show you your cards. Open your deck, then close it when you are ready.' };
  if (!t.merchant) return { id: 'merchant', message: `I have cards you can buy for gold. Come take a look! Walk with ${keyLabel(controls.a)} / ${keyLabel(controls.d)}, hold ${keyLabel(controls.shift)} to sprint, and press ${keyLabel(controls.e)} near me.` };
  if (!t.bought) return { id: 'buy', message: 'Take my Slash card for free. It will help you in a fight.' };
  if (menu === 'Merchant') return { id: 'shop-close', message: 'Good choice! Close my shop when you are ready to head out.' };
  if (!t.explored) return { id: 'explore', message: 'Follow that arrow to the right. Stay alert beyond camp.' };
  if (!t.won && !t.played && scene !== 'battle') return { id: 'enemy', message: 'There is an enemy ahead. Walk up to it when you are ready to fight.' };
  if (!t.won && !t.played) return { id: 'play', message: 'Try playing a card. The number in its corner is how much energy it costs.' };
  if (!t.won) return { id: 'win', message: 'You can do this! Use block and watch what each enemy plans to do.' };
  if (game.result === 'You win!') {
    const choices = game.rewardStage === 2 || (game.rewardStage === 1 && !game.reward?.junk && !game.reward?.egg);
    return { id: choices ? 'return' : 'rewards', message: choices ? 'Well done! Choose Return to base and meet me back at camp.' : 'You did it! Take a look at your rewards, then come back to camp.' };
  }
  if (scene !== 'base') return { id: 'return', message: 'Come back to camp when you are ready. I have a little more to show you.' };
  if (!t.campfireIntroduced && game.health < game.maxHealth) return { id: 'campfire', message: `You look hurt. Come to the campfire and press ${keyLabel(controls.e)} to rest and heal.` };
  if (!t.saveGuideSeen) return { id: 'save', message: autosave ? 'Press F at the tent to save to your autosave slot. Your progress also saves automatically.' : 'Press F at the tent to save to your autosave slot. Timed autosaving is off in Settings.', advance: true };
  if (!t.overviewSeen) { const index = Math.min(t.overviewStep || 0, tutorialOverview.length - 1); return { id: `overview-${index}`, message: tutorialOverview[index], advance: true }; }
  return null;
}
function AudioStartPrompt({ onClose, onEnable }) {
  const [paused, setPaused] = useState(false);
  const [fading, setFading] = useState(false);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (paused) { setFading(false); return; }
    let closeTimer;
    const timer = setTimeout(() => { setFading(true); closeTimer = setTimeout(() => closeRef.current(), 600); }, 10000);
    return () => { clearTimeout(timer); clearTimeout(closeTimer); };
  }, [paused]);
  return <aside className={`audio-start-prompt ${fading ? 'audio-prompt-fading' : ''}`} aria-label="Audio preference" onPointerEnter={() => setPaused(true)} onPointerLeave={event => setPaused(event.currentTarget.contains(document.activeElement))} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(':hover')) setPaused(false); }}><p>Audio is off by default. Turn it on?</p><button onClick={onClose}>Keep off</button><button onClick={onEnable}>Turn on</button></aside>;
}
function MainMenuControls({ page, setPage, hasSave, startNewGame, continueGame, openSlots, openOptions }) {
  if (page === 'play') return <div className="start-buttons" aria-label="Play menu"><button onClick={startNewGame}>New Game</button><button disabled={!hasSave} onClick={continueGame}>Continue Game</button><button onClick={() => openSlots('load')}>Load Game</button><button onClick={() => setPage('main')}>Back</button></div>;
  if (page === 'credits') return <div className="start-buttons credits-content" aria-label="Credits"><p>Created by Anthony Bekhet</p><a className="start-link" href="https://github.com/Antoni101/PortfolioWebsite" target="_blank" rel="noopener noreferrer">Portfolio</a><button onClick={() => setPage('main')}>Back</button></div>;
  return <div className="start-buttons" aria-label="Main menu options"><button onClick={() => setPage('play')}>Play</button><button onClick={openOptions}>Options</button><button onClick={() => setPage('credits')}>Credits</button></div>;
}
function GuideDialogue({ message, inBattle, aboveDialogue = false, onContinue, canContinue = false, onSkip }) {
  const [length, setLength] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? message.length : 0);
  useEffect(() => {
    if (length >= message.length) return;
    const timer = setTimeout(() => setLength(current => Math.min(message.length, current + 1)), 24);
    return () => clearTimeout(timer);
  }, [length, message]);
  useEffect(() => {
    function handleClick(event) {
      if (event.target instanceof Element && event.target.closest('.tutorial-skip-control')) return;
      if (length < message.length) { setLength(message.length); return; }
      if (canContinue) onContinue?.();
    }
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [length, message, canContinue, onContinue]);
  return <aside className={`guide-dialogue ${inBattle ? 'guide-battle' : ''} ${aboveDialogue ? 'guide-above-dialogue' : ''}`} aria-label="Guide dialogue">
    <div className="guide-heading"><strong>REN</strong><button className="tutorial-skip-control" onClick={onSkip}>Skip tutorial</button></div>
    <p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p>
    <span className="screen-reader-only" aria-live="polite">{message}</span>
    <span className="guide-continue">{length < message.length ? 'Click to show text' : canContinue ? 'Click anywhere to continue' : 'Complete this step to continue'}</span>
  </aside>;
}
const renTips = [
  'Keep an eye on an enemy’s intent before you spend your energy.',
  'Block can save you from a hard hit, but it fades after the enemy turn.',
  'Rest at the campfire whenever you need to recover your health.',
  'Your deck is stronger when you choose cards that work well together.',
  'You can choose which enemy to target before playing an attack.',
  'Some cards strike every enemy. Save them for a crowded fight.',
  'Check the tent for quests and claim the rewards you have earned.',
  'Hold Shift while moving if you need to sprint.',
  'Ores can be sold to the blacksmith or used to craft equipment.',
  'Remember to save at the tent. Autosave can help keep your progress safe.',
];
function pickRenTip(previous, random = Math.random) {
  const options = renTips.map((_, index) => index).filter(index => index !== previous);
  return options[Math.min(options.length - 1, Math.floor(random() * options.length))];
}
function RenDialogue({ game, lastTip = null, onClose, onFinish }) {
  const [page, setPage] = useState(0);
  const [tipIndex] = useState(() => pickRenTip(lastTip));
  const news = renNewsKind(game), hasNews = !!news;
  const name = game.character?.name || 'bro';
  const messages = news === 'tower' ? [
    `Beyond Whispering Forest stands the Tower, ${name}. It is said to rise without end.`,
    'Each floor holds stronger enemies and treasure. Keep improving your cards and skills before you venture inside.',
  ] : news === 'lily' ? [
    `Thank you for helping the miner, ${name}. Someone else needs our help: a girl named Lily is trapped in Whispering Forest.`,
    'Please clear the monsters from the forest and find her. Once she is safe, she may be able to help you.',
  ] : hasNews ? (rockyPassCleared(game) ? [
    `I heard you cleared Rocky Pass, ${name}. A miner had been hiding there from the monsters.`,
    'Thank you for making the path safe again. You may find him there if you go back.',
  ] : [
    `There is a rocky cave to the left of camp, ${name}. A miner took shelter there when the monsters moved in.`,
    'If you can clear the monsters from Rocky Pass, he might finally be able to come out. Please see if he is all right.',
  ]) : [renTips[tipIndex]];
  const message = messages[page] || messages[0];
  const [length, setLength] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? message.length : 0);
  useEffect(() => {
    if (length >= message.length) return;
    const timer = setTimeout(() => setLength(current => Math.min(message.length, current + 1)), 24);
    return () => clearTimeout(timer);
  }, [length, message]);
  function advance() {
    if (length < message.length) { setLength(message.length); return; }
    if (page + 1 < messages.length) { setLength(0); setPage(page + 1); } else onFinish(news, hasNews ? null : tipIndex);
  }
  return <div className="ren-dialogue-backdrop" onClick={advance}><section className="guide-dialogue ren-dialogue-panel" role="dialog" aria-modal="true" aria-label="Talk with Ren"><div className="guide-heading"><span className="dialogue-avatar dialogue-ren" aria-hidden="true" /><strong>REN</strong><button onClick={event => { event.stopPropagation(); onClose(hasNews ? null : tipIndex); }} aria-label="Close conversation">×</button></div><p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p><span className="screen-reader-only" aria-live="polite">{message}</span><button className="guide-continue ren-dialogue-next" type="button">{length < message.length ? 'Show text' : page + 1 < messages.length ? 'Next' : 'Close'}</button></section></div>;
}
function NpcDialogue({ name, message, onClose, actionLabel, actionDisabled, onAction }) {
  const [length, setLength] = useState(() => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches ? message.length : 0);
  useEffect(() => { if (length >= message.length) return; const timer = setTimeout(() => setLength(current => Math.min(message.length, current + 1)), 24); return () => clearTimeout(timer); }, [length, message]);
  function advance() { if (length < message.length) setLength(message.length); else if (!actionLabel) onClose(); }
  return <div className="ren-dialogue-backdrop" onClick={advance}><section className="guide-dialogue ren-dialogue-panel" role="dialog" aria-modal="true" aria-label={`${name} dialogue`}><div className="guide-heading"><span className={`dialogue-avatar dialogue-${name.toLowerCase()}`} aria-hidden="true" /><strong>{name.toUpperCase()}</strong><button onClick={event => { event.stopPropagation(); onClose(); }} aria-label="Close conversation">×</button></div><p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p><span className="screen-reader-only" aria-live="polite">{message}</span>{actionLabel && length >= message.length ? <button className="guide-continue ren-dialogue-next" disabled={actionDisabled} onClick={event => { event.stopPropagation(); onAction(); }}>{actionLabel}</button> : <button className="guide-continue ren-dialogue-next" type="button">{length < message.length ? 'Show text' : 'Close'}</button>}</section></div>;
}
const npcIntroductions = {
  Upgrade: { name: 'Hal', lines: ['Hello! I’m Hal, the camp’s upgrader.', 'Bring me cards and gold, and I can make those cards stronger.', 'I can also expand your inventory and equipment slots. Come see me whenever you are ready.'] },
  Blacksmith: { name: 'Axel', lines: ['I’m Axel, the blacksmith. Glad to meet you.', 'I craft armor from ores, or you can buy equipment outright with gold.', 'I also stock relics and buy ores. Stop by when you need better protection.'] },
  Joe: { name: 'Joe', lines: ['You cleared the monsters! I was hiding in the pass until it was safe.', 'I’m Joe, a miner. I can gather ores for you while you explore.', 'Recruit me for 100 gold and I’ll get to work. Talk to me whenever you want to collect or improve my mining.'] },
  Lily: { name: 'Lily', lines: ['You cleared the forest! Thank you for helping me reclaim my home.', 'You are welcome to farm this land. I can help you hire farmers and buy the crops they grow.', 'Visit me whenever you are ready to start farming.'] },
  Pets: { name: 'Petkeeper', lines: ['Hello! I look after the pets and eggs around here.', 'You can buy eggs from me, hatch them from your inventory, and bring your pets into battle.', 'Once your pets are adults, I can help them breed. Come see me when you are ready.'] },
};
function NpcIntroduction({ npc, onClose }) {
  const [page, setPage] = useState(0);
  const intro = npcIntroductions[npc];
  if (!intro) return null;
  return <NpcDialogue key={`${npc}-${page}`} name={intro.name} message={intro.lines[page]} onClose={() => page + 1 < intro.lines.length ? setPage(page + 1) : onClose()} />;
}
function ArrivalMarker({ active }) {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!active) { setInView(false); return; }
    let frame;
    const check = () => { const npc = document.querySelector('.base-scene .npc-arriving'), scene = document.querySelector('.base-scene'); if (npc && scene) { const a = npc.getBoundingClientRect(), b = scene.getBoundingClientRect(); setInView(a.right > b.left && a.left < b.right); } frame = requestAnimationFrame(check); };
    frame = requestAnimationFrame(check);
    return () => cancelAnimationFrame(frame);
  }, [active]);
  return active && !inView ? <span className="npc-arrival-edge" aria-label="New NPC arriving from the right">◀</span> : null;
}
const openingLines = name => [
  `You're awake... Easy now, ${name}. You were unconscious when I found you.`,
  "I'm Ren, a merchant. This camp is safe, but beyond it the world is full of dangerous creatures and forgotten places.",
  "I don't know how you got here. Stay close for now, and I'll show you how to defend yourself with cards.",
];
const openingPlayerName = value => value.trim().slice(0, 20) || 'bro';
function OpeningScene({ onName, onFinish }) {
  const [step, setStep] = useState(-1);
  const [name, setName] = useState('');
  const [chosenName, setChosenName] = useState('bro');
  const [length, setLength] = useState(0);
  const message = step < 0 ? "You can't remember your name. What should Ren call you?" : openingLines(chosenName)[step];
  useEffect(() => {
    if (length >= message.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setLength(message.length); return; }
    const timer = setTimeout(() => setLength(current => Math.min(message.length, current + 1)), 24);
    return () => clearTimeout(timer);
  }, [message, length]);
  function continueStory() {
    if (length < message.length) { setLength(message.length); return; }
    if (step + 1 < openingLines(chosenName).length) { setLength(0); setStep(step + 1); } else onFinish();
  }
  function chooseName(value) { const chosen = openingPlayerName(value); setChosenName(chosen); onName(chosen); setLength(0); setStep(0); }
  return <div className="opening-scene" onClick={step >= 0 ? continueStory : undefined}><section className="guide-dialogue opening-dialogue" role="dialog" aria-modal="true" aria-label={step < 0 ? 'Choose your name' : 'Ren speaks'}>
    <div className="guide-heading"><strong>{step < 0 ? '???' : 'REN'}</strong></div>
    <p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p><span className="screen-reader-only" aria-live="polite">{message}</span>
    {step < 0 ? <form className="opening-name-form" onSubmit={event => { event.preventDefault(); chooseName(name); }}><label htmlFor="opening-name">Your name</label><input id="opening-name" autoFocus maxLength={20} value={name} onChange={event => setName(event.target.value)} placeholder="bro" /><button type="submit">Continue</button><button type="button" onClick={() => chooseName('')}>Skip</button></form> : <button className="guide-continue" type="button">{length < message.length ? 'Show text' : 'Next'}</button>}
  </section></div>;
}
const areaImages = {
  base: '/maps/camp.jpg', field: '/maps/goblin_caves.jpg', cave: '/maps/rocks.png',
  desert: '/maps/desert.jpg', forest: '/maps/forest.png', peaks: '/maps/ice.avif', tower: '/maps/tower.png',
};
const cameraOffset = position => Math.max(-20, Math.min(20, (50 - position) * 1.4));
const isWorldArea = scene => scene === 'base' || ADVENTURE_AREAS.includes(scene);
function preloadAreaImage(area) {
  return new Promise(resolve => {
    const image = new Image(); let done = false;
    const finish = () => { if (done) return; done = true; clearTimeout(timeout); image.onload = null; image.onerror = null; resolve(); };
    const timeout = setTimeout(finish, 3000);
    image.onload = finish; image.onerror = finish; image.src = areaImages[area] || areaImages.base;
    if (image.complete && image.naturalWidth) finish();
  });
}
function AreaTransition({ transition }) {
  return <div className={`area-transition area-transition-${transition.phase} ${transition.silent ? 'area-transition-silent' : ''}`} role="status" aria-live="polite">{!transition.silent && <span>Loading {AREA_NAMES[transition.area] || 'area'}…</span>}</div>;
}
function SaveLoading({ phase }) {
  return <div className={`save-loading save-loading-${phase}`} role="status" aria-live="polite"><div className="save-loading-mark" aria-hidden="true">✦</div><strong>Loading game…</strong><span>Preparing your adventure</span></div>;
}
const fogPosition = position => Math.max(0, Math.min(100, 50 + (position - 50) * 1.4 + cameraOffset(position)));
function WorldFog({ position, relaxed = false }) {
  return <div className={`world-fog ${relaxed ? 'world-fog-relaxed' : ''}`} aria-hidden="true" style={{ '--fog-x': `${fogPosition(position)}%` }} />;
}
function EncounterTransition({ started, scene }) {
  if (!started || scene !== 'encounter') return null;
  return <div className="encounter-transition" role="status"><span><PixelGlyph symbol="⚔" /></span><strong>ENCOUNTER!</strong></div>;
}
function SceneryImage({ area, position = 50, preview = false }) {
  const ref = useRef(null);
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const image = new Image();
    let cancelled = false;
    image.onload = () => {
      if (cancelled) return;
      canvas.width = preview ? 100 : 160;
      canvas.height = Math.max(1, Math.round(canvas.width * image.naturalHeight / image.naturalWidth));
      const context = canvas.getContext('2d');
      if (!context) return;
      context.imageSmoothingEnabled = true;
      context.drawImage(image, 0, 0, canvas.width, canvas.height);
    };
    image.src = areaImages[area] || areaImages.base;
    return () => { cancelled = true; image.onload = null; };
  }, [area, preview]);
  return <canvas ref={ref} className={preview ? 'map-image' : 'scenery-image'} style={preview ? undefined : { '--scenery-offset': `${(50 - position) * 1.2}px` }} aria-hidden="true" />;
}
function MapPreview({ area }) { return <SceneryImage area={area} preview />; }

const skillIcons = { drain: '♥', gold: '◆', energy: '⚡', attack: '✦', hand: '▤' };
function learnSkillInGame(game, id) {
  if (game.level < 5 || !skillCatalog.some(skill => skill.id === id)) return game;
  const rank = game.skills?.[id] || 0, cost = skillCost(id, rank);
  return game.skillPoints < cost || rank >= 3 ? game : { ...game, skillPoints: game.skillPoints - cost, skills: { ...game.skills, [id]: rank + 1 } };
}
function SkillTree({ game, learnSkill }) {
  return <div className="skills-panel"><header className="skill-tree-heading"><div><span className="skill-eyebrow">YOUR PROGRESSION</span><h3>Skill paths</h3><p>Gain 2 points at level 5, then 1 each level. Unlock each path in order.</p></div><div className="skill-points"><strong>{game.skillPoints}</strong><span>POINTS<br />AVAILABLE</span></div></header><div className="skill-tree">{skillCatalog.map(skill => { const rank = game.skills?.[skill.id] || 0; return <section className={`skill-branch skill-${skill.id}`} key={skill.id}><div className="skill-branch-heading"><span className="skill-emblem" aria-hidden="true">{skillIcons[skill.id]}</span><div><strong>{skill.name}</strong><small>{rank === 3 ? 'Path complete' : `${rank} of 3 unlocked`}</small></div><span className="skill-rank">{rank}/3</span></div><div className="skill-path">{skill.levels.map((description, index) => { const cost = skillCost(skill.id, index), unlocked = rank > index, next = rank === index; return <button key={description} className={`skill-node ${unlocked ? 'skill-unlocked' : next ? 'skill-next' : 'skill-locked'}`} disabled={!next || game.skillPoints < cost} onClick={() => learnSkill(skill.id)}><span className="skill-node-rank">{unlocked ? '✓' : index + 1}</span><span className="skill-node-description">{description}</span><span className="skill-node-cost">{unlocked ? 'UNLOCKED' : `${cost} ${cost === 1 ? 'POINT' : 'POINTS'}`}</span></button>; })}</div></section>; })}</div></div>;
}
function buyCapacityUpgrade(game, kind) {
  if (kind === 'pet-capacity') { const cost = petCapacityUpgradeCost(game.petCapacity); return game.gold < cost || (game.petCapacity || 3) >= 5 ? game : { ...game, gold: game.gold - cost, petCapacity: (game.petCapacity || 3) + 1 }; }
  if (kind === 'storage') return game.gold < 40 || game.bagCapacity >= 25 ? game : { ...game, gold: game.gold - 40, bagCapacity: Math.min(25, game.bagCapacity + 5) };
  if (kind === 'relic') { const cost = game.relicSlots === 1 ? 300 : 500; return game.relicSlots >= 3 || game.gold < cost ? game : { ...game, gold: game.gold - cost, relicSlots: game.relicSlots + 1 }; }
  if (kind === 'pet') { const slots = petSlotCount(game), cost = slots === 1 ? 300 : 500; return slots >= 3 || game.gold < cost ? game : { ...game, gold: game.gold - cost, petSlots: slots + 1 }; }
  return game;
}
function UpgradeMenu({ game, upgradeTab, setUpgradeTab, setGame, upgradeCard, playingCard }) {
  const [visibleIds, setVisibleIds] = useState([]);
  useEffect(() => { setVisibleIds(previous => [...new Set([...previous, ...game.cards.filter(card => cardRarity(card) !== 'common' && !['other', 'shadow_duo'].includes(card.role) && cardUpgradeCost(card) != null && game.gold >= cardUpgradeCost(card)).map(card => card.id)])]); }, [game.gold, game.cards]);
  const relicCost = game.relicSlots === 1 ? 300 : 500;
  return <><div className="pet-tabs upgrade-tabs" role="tablist" aria-label="Upgrade sections"><button role="tab" aria-selected={upgradeTab === 'cards'} onClick={() => setUpgradeTab('cards')}>Cards</button><button role="tab" aria-selected={upgradeTab === 'special'} onClick={() => setUpgradeTab('special')}>Special cards</button><button role="tab" aria-selected={upgradeTab === 'slots'} onClick={() => setUpgradeTab('slots')}>Slots</button></div>{upgradeTab === 'cards' ? <><div className="deck-list">{game.cards.filter(card => cardRarity(card) !== 'common' && !['other', 'shadow_duo'].includes(card.role) && cardUpgradeCost(card) != null && (game.gold >= cardUpgradeCost(card) || visibleIds.includes(card.id))).map(card => <div className={`upgrade-option ${game.gold < cardUpgradeCost(card) ? 'upgrade-unaffordable' : ''}`} key={card.id}><div className={`card deck-card ${card.role} ${rarityClass(card)}`}><CardFace card={card} battleGame={game} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={1 + .05 * (game.skills?.attack || 0)} /></div><div className="upgrade-details">{(cardRarity(card) === 'common' || ['other', 'shadow_duo'].includes(card.role)) ? <span>Not upgradable</span> : <><span className="upgrade-values"><strong>Lv {cardLevel(card)} → {cardLevel(card) + 1}</strong><span>{card.role === 'rubber_barrage' ? `${card.value} × ${card.hits ?? 4} → ${upgradeValue(card)} × ${(card.hits ?? 4) + 1}` : `${card.role === 'blk' ? 2 * (card.value + gearBonus(game, 'block')) : card.value} → ${card.role === 'blk' ? 2 * (upgradeValue(card) + gearBonus(game, 'block')) : upgradeValue(card)}`}</span><small>{cardUpgradeCost(card)} gold</small></span><button aria-label={`Upgrade ${cardInfo[card.role].name} for ${cardUpgradeCost(card)} gold, from ${card.value} to ${(upgradeValue(card))}`} disabled={game.gold < cardUpgradeCost(card) || !!playingCard || (game.phase !== 'player' && !game.result)} onClick={() => { upgradeCard(card.id); }}>+</button></>}</div></div>)}</div></> : upgradeTab === 'special' ? <SpecialUpgrades game={game} setGame={setGame} /> : <div className="capacity-upgrades"><h3>Slot upgrades</h3><div className="capacity-grid"><article><span className="capacity-icon" aria-hidden="true"><PixelIcon type="inventory" /></span><h4>Inventory storage</h4><p>Hold more items and eggs.</p><strong>{game.bagCapacity}/25 slots</strong><button disabled={game.gold < 40 || game.bagCapacity >= 25} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'storage'))}>{game.bagCapacity >= 25 ? 'Maximum capacity' : '+5 slots · 40 gold'}</button></article><article><span className="capacity-icon" aria-hidden="true"><PixelGlyph symbol="💍" /></span><h4>Relic slots</h4><p>Equip more relics at once.</p><strong>{game.relicSlots}/3 slots</strong><button disabled={game.relicSlots >= 3 || game.gold < relicCost} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'relic'))}>{game.relicSlots >= 3 ? 'Maximum relic slots' : `+1 slot · ${relicCost} gold`}</button></article><article><span className="capacity-icon" aria-hidden="true"><PixelGlyph symbol="🐾" /></span><h4>Pet collection</h4><p>Hold more pets.</p><strong>{game.pets.length}/{petCollectionCapacity(game)}</strong><button disabled={(game.petCapacity || 3) >= 5 || game.gold < petCapacityUpgradeCost(game.petCapacity)} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'pet-capacity'))}>{(game.petCapacity || 3) >= 5 ? 'Maximum capacity' : `+1 capacity · ${petCapacityUpgradeCost(game.petCapacity)} gold`}</button></article><article><span className="capacity-icon" aria-hidden="true"><PixelGlyph symbol="🐾" /></span><h4>Pet slots</h4><p>Bring more pets into battle.</p><strong>{petSlotCount(game)}/3 slots</strong><button disabled={petSlotCount(game) >= 3 || game.gold < (petSlotCount(game) === 1 ? 300 : 500)} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'pet'))}>{petSlotCount(game) >= 3 ? 'Maximum pet slots' : `+1 slot · ${petSlotCount(game) === 1 ? 300 : 500} gold`}</button></article></div></div>}</>;
}
function VendorItemSales({ game, setGame, vendor }) {
  const items = game.backpack.map((type, index) => ({ item: inventoryItem(type, game), index })).filter(({ item }) => item?.kind === 'junk' && (vendor === 'blacksmith' ? oreIds.has(item.id) : !oreIds.has(item.id)));
  return <><h3>{vendor === 'blacksmith' ? 'Sell ores' : 'Sell junk'}</h3>{items.length ? <><button className="vendor-sell-all" onClick={() => setGame(previous => sellAllVendorItems(previous, vendor))}>Sell all · {items.reduce((sum, entry) => sum + entry.item.value, 0)} gold</button><div className="shop-grid merchant-item-grid">{items.map(({ item, index }) => <div className="shop-item" key={index}><strong><span className="inline-pixel"><ItemIcon item={item} /></span> {item.name}</strong><p>{item.description}</p><button onClick={() => setGame(previous => sellVendorItem(previous, index, vendor))}>Sell · {item.value} gold</button></div>)}</div></> : <p>{vendor === 'blacksmith' ? 'No ores to sell.' : 'No junk to sell.'}</p>}</>;
}
function BlacksmithMenu({ game, shopNow, setGame, initialTab = 'shop' }) {
  const [smithTab, setSmithTab] = useState(initialTab);
  const hasOres = (game.backpack || []).some(entry => entry?.startsWith('junk:') && oreIds.has(entry.slice(5)));
  const activeTab = smithTab === 'ores' && !hasOres ? 'shop' : smithTab;
  const remaining = Math.max(0, Math.ceil(((game.blacksmith?.refreshAt || 0) - (shopNow ?? Date.now())) / 1000));
  const ids = activeTab === 'relics' ? game.blacksmith.relicStock || gearCatalog.filter(item => item.slot === 'Relic').map(item => item.id) : game.blacksmith.stock.filter(id => gearCatalog.find(item => item.id === id)?.slot !== 'Relic');
  return <><div className="pet-tabs blacksmith-tabs" role="tablist" aria-label="Blacksmith sections"><button role="tab" aria-selected={activeTab === 'shop'} onClick={() => setSmithTab('shop')}>Equipment</button><button role="tab" aria-selected={activeTab === 'relics'} onClick={() => setSmithTab('relics')}>Relics</button>{hasOres && <button role="tab" aria-selected={activeTab === 'ores'} onClick={() => setSmithTab('ores')}>Sell ores</button>}</div><p className="smith-restock-timer" role="timer">Restock in {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</p>{activeTab === 'ores' ? <VendorItemSales game={game} setGame={setGame} vendor="blacksmith" /> : <div className="shop-grid smith-equipment-grid">{ids.map(id => gearCatalog.find(item => item.id === id)).filter(Boolean).map(item => { const buy = forgePurchaseStatus(game, item, 'buy'), craft = forgePurchaseStatus(game, item, 'craft'); return <div className="shop-item" key={item.id}><span className="smith-item-icon"><GearIcon item={item} /></span><strong>{item.name}</strong><p>{item.description}</p>{item.slot === 'Relic' ? <><strong>{item.price} gold</strong><button disabled={buy !== 'ready'} onClick={() => setGame(previous => buyBlacksmithGear(previous, item.id, 'buy'))}>{buy === 'owned' ? 'Owned' : 'Buy'}</button></> : <><div className="forge-ore-requirements">{Object.entries(gearOres[item.id] || {}).map(([ore, count]) => <span className={`forge-material ${oreCount(game, ore) < count ? 'ore-missing' : 'ore-ready'}`} key={ore}><OreIcon type={ore} /><small>{junkCatalog.find(entry => entry.id === ore)?.name} ×{count}</small></span>)}</div><div className="smith-item-actions"><button disabled={craft !== 'ready'} onClick={() => setGame(previous => buyBlacksmithGear(previous, item.id, 'craft'))}>{craft === 'owned' ? 'Owned' : 'Craft'}</button><button disabled={buy !== 'ready'} onClick={() => setGame(previous => buyBlacksmithGear(previous, item.id, 'buy'))}>Buy · {armorPrice(game, item)} gold</button></div></>}</div>; })}</div>}</>;
}
function MapMenu({ game, scene, tutorialAreasLocked, teleportTo }) {
  return <><p className="deck-note">Defeated enemies return after two minutes when you revisit. Rocky Pass and Whispering Forest stay clear once completed.</p><div className="map-destinations">{[{ id: 'base', icon: '⛺', name: 'Home Base', detail: 'Camp and merchants' }, { id: 'field', icon: '🌲', name: 'Goblin Caves', detail: 'Wandering enemies and chests' }, { id: 'cave', icon: '🪨', name: 'Rocky Pass', detail: 'Stronger rock enemies' }, { id: 'desert', name: 'Desert', level: 5 }, { id: 'peaks', name: 'Frozen Peaks', level: 7 }, { id: 'forest', name: 'Whispering Forest', level: 9 }, { id: 'tower', name: 'The Tower', level: 10, detail: 'A quiet place to explore' }].filter(area => area.id !== 'tower' || game.tutorial?.renTowerTalked).map(area => <button key={area.id} disabled={!!area.level && game.level < area.level} data-locked={area.id !== 'base' && area.id !== scene && tutorialAreasLocked} onClick={() => teleportTo(area.id)}><span className="map-preview"><MapPreview area={area.id} /></span><strong>{area.name}</strong><small>{area.level && game.level < area.level ? `Unlocks at level ${area.level}` : scene === area.id ? 'Current location' : area.id !== 'base' && tutorialAreasLocked ? 'Complete the opening guide' : area.detail || 'Explore this area'}</small></button>)}</div></>;
}
function PetPicker({ game, setGame, close, slot = 0 }) {
  const order = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythical: 5 };
  const slots = equippedPetIndexes(game);
  const pets = game.pets.map((pet, index) => ({ pet, index })).sort((a, b) => (petDisplayRarity(a.pet) === 'Devine' ? 7 : isUniquePet(a.pet) ? 6 : order[a.pet.rarity] ?? 0) - (petDisplayRarity(b.pet) === 'Devine' ? 7 : isUniquePet(b.pet) ? 6 : order[b.pet.rarity] ?? 0) || a.pet.name.localeCompare(b.pet.name));
  return <div className="inventory-picker-backdrop"><section className="inventory-picker-panel pet-picker-panel" role="dialog" aria-modal="true" aria-label="Choose a pet"><div className="modal-heading"><h3>Choose a pet · Slot {slot + 1}</h3><button className="close-button" aria-label="Close pet selection" onClick={close}>×</button></div><button className="pet-picker-none" onClick={() => { setGame(previous => equipPetInSlot(previous, slot, null)); close(); }}>No pet</button><div className="pet-picker-grid">{pets.map(({ pet, index }) => { const current = slots[slot] === index, elsewhere = slots.some((value, i) => i !== slot && value === index); return <button className="pet-picker-card" key={pet.instanceId || `${pet.name}-${index}`} aria-pressed={current} disabled={elsewhere} title={elsewhere ? 'Already equipped in another slot' : undefined} aria-label={`${pet.name}${current ? ', equipped' : elsewhere ? ', equipped in another slot' : ''}`} onClick={() => { setGame(previous => equipPetInSlot(previous, slot, index)); close(); }}><PetCard pet={pet} active={current} /></button>; })}</div>{!pets.length && <p className="deck-note">You have no pets yet.</p>}</section></div>;
}

function RelicPicker({ game, toggleGear, close }) {
  const relics = allGear(game).filter(item => item.slot === 'Relic' && game.ownedGear.includes(item.id));
  const full = game.equipment.filter(id => gearById(game, id)?.slot === 'Relic').length >= game.relicSlots;
  return <div className="inventory-picker-backdrop"><section className="inventory-picker-panel" role="dialog" aria-modal="true" aria-label="Choose relics"><div className="modal-heading"><h3>Relics</h3><button className="close-button" aria-label="Close relic selection" onClick={close}>×</button></div><div className="inventory-picker-list">{relics.map(item => { const equipped = game.equipment.includes(item.id); return <button className="inventory-picker-item stat-hover" key={item.id} disabled={equipped ? storageUsed(game) >= game.bagCapacity : full} onClick={() => toggleGear(item.id)}><GearIcon item={item} /><span><strong>{item.name}</strong><small>{equipped ? 'Unequip' : 'Equip'} · {relicDescription(item)}</small></span></button>; })}</div>{!relics.length && <p className="deck-note">No relics owned yet.</p>}</section></div>;
}
function hatchFailure(game, egg, now = Date.now(), allowEarly = false) {
  if (!eggInfo(egg)) return 'This egg is no longer available.';
  if (!eggReady(egg, now) && !allowEarly) return `This egg needs ${eggWait(egg, now)} before it can hatch.`;
  if (!eggReady(egg, now) && game.gold < earlyHatchCost(egg, now)) return `You need ${earlyHatchCost(egg, now)} gold to hatch this egg early.`;
  if (game.pets.length >= petCollectionCapacity(game)) return `Your pet capacity is full (${game.pets.length}/${petCollectionCapacity(game)}). Upgrade your capacity or sell a pet at the pet keeper.`;
  return '';
}
const petTraitExplanations = {
  attack: 'Deals damage to the targeted enemy after your turn.',
  block: 'Adds block before you play cards each turn.',
  heal: 'Restores health at the start of each turn.',
  stunChance: 'Chance to stun the targeted enemy after your turn.',
  weakenPercent: 'Reduces damage dealt by enemies while this pet is equipped.',
  turnGold: 'Gives you gold at the start of each turn.',
  drain: 'Damages the targeted enemy and heals you after your turn.',
  energyChance: 'Chance to gain one extra energy at the start of each turn.',
  drawChance: 'Chance to draw one extra card at the start of each turn.',
  xpPercent: 'Increases experience gained from victories.',
  attackPercent: 'Increases damage from your attack cards.'
};
function PetGrowthHelp() {
  const [open, setOpen] = useState(false);
  return <><button className="npc-help-button pet-growth-help-button" aria-label="Pet growth information" onClick={() => setOpen(true)}>?</button>{open && <div className="npc-help-backdrop" onClick={() => setOpen(false)}><section className="npc-help-panel pet-growth-help" role="dialog" aria-modal="true" aria-label="Pet growth information" onClick={event => event.stopPropagation()}><button className="close-button" aria-label="Close pet information" onClick={() => setOpen(false)}>×</button><h3>Pet growth</h3><p>Bring a pet into battle to earn <strong>XP</strong> and grow.</p><div className="pet-growth-help-ages"><span>Hatchling <b>50%</b></span><span>Young <b>75%</b></span><span>Adult <b>100%</b></span><span>Prime <b>110%</b></span></div><p>A pet’s traits grow stronger as it ages. Check its stats to see what changes at the next age. Chance traits cap at <strong>50%</strong>.</p><p>Young, Adult and Prime each unlock a slot for future pet cards.</p></section></div>}</>;
}
function PetDetails({ pet, onBack }) {
  const age = petAgeIndex(pet), xp = Math.max(0, pet.xp || 0), threshold = PET_AGE_THRESHOLDS[Math.min(age + 1, 3)];
  const traits = petTraitLines(petEffectiveTraits(pet));
  const nextTraits = age < 3 ? petTraitLines(petEffectiveTraits({ ...pet, xp: PET_AGE_THRESHOLDS[age + 1] })) : [];
  return <section className="pet-collection-detail"><button className="pet-detail-back" onClick={onBack}>← All pets</button><div className="pet-detail-layout"><div className="pet-detail-main"><div className="pet-collection-profile"><PetCard pet={pet} /><div className="pet-growth-progress"><h3>{pet.name}</h3><strong>{PET_AGE_NAMES[age]}</strong><div className="pet-xp-track" role="progressbar" aria-label="Pet experience" aria-valuemin={0} aria-valuemax={threshold} aria-valuenow={Math.min(xp, threshold)}><span style={{ width: `${Math.min(100, xp / threshold * 100)}%` }} /><b>{Math.min(xp, threshold)} / {threshold} XP</b></div><small>{age < 3 ? `Next: ${PET_AGE_NAMES[age + 1]}` : 'Maximum age'}</small></div></div>{age > 0 && <><h3>Pet card slots</h3><div className="pet-equipped-cards">{Array.from({ length: age }, (_, slot) => <div className="pet-card-slot" key={slot}><strong>Slot {slot + 1}</strong><span>＋</span><small>Pet cards coming soon</small></div>)}</div></>}</div><aside className="pet-detail-stats"><h3>Stats</h3>{traits.length ? traits.map(trait => <div className={`pet-stat-row pet-trait-${trait.key}`} tabIndex={0} key={trait.key}><span>{trait.text}</span><span className="pet-stat-help" role="tooltip">{petTraitExplanations[trait.key] || 'This is a pet trait.'}</span>{nextTraits.find(next => next.key === trait.key) && <small className="pet-next-trait">Next: {nextTraits.find(next => next.key === trait.key).text}</small>}</div>) : <p>No traits</p>}</aside></div><PetGrowthHelp /></section>;
}
function PetCollection({ game }) {
  const [selected, setSelected] = useState(null);
  const pet = selected == null ? null : game.pets[selected];
  if (pet) return <PetDetails pet={pet} onBack={() => setSelected(null)} />;
  return <section className="pet-collection"><h3>Pets · {game.pets.length}/{petCollectionCapacity(game)}</h3><p className="deck-note">Select a pet to view its age and card slots.</p><div className="pet-sale-grid">{game.pets.map((item, index) => <button className={`pet-collection-choice ${equippedPetIndexes(game).includes(index) ? 'pet-collection-equipped' : ''}`} key={item.instanceId || index} onClick={() => setSelected(index)}><PetCard pet={item} /><span>{PET_AGE_NAMES[petAgeIndex(item)]}</span></button>)}</div>{!game.pets.length && <p>No pets yet.</p>}<PetGrowthHelp /></section>;
}
function InventoryMenu({ game, inventoryTab, setInventoryTab, scene, learnSkill, toggleGear, setGame, playingCard, hatchEgg = () => {}, now = Date.now() }) {
  const [eggIndex, setEggIndex] = useState(null);
  const [hatchError, setHatchError] = useState('');
  const [petPicker, setPetPicker] = useState(null);
  const [trashMode, setTrashMode] = useState(false);
  const [trashTarget, setTrashTarget] = useState(null);
  const [trashNearby, setTrashNearby] = useState(false);
  const [inventoryHelp, setInventoryHelp] = useState(false);
  const trashRef = useRef(null);
  const draggedItem = useRef(null);
  const [dragging, setDragging] = useState(false);
  function useIconDragPreview(event) {
    const icon = event.currentTarget.querySelector('.gear-pixel-icon, .ore-pixel-icon, .egg-pixel-icon, .crop-icon, .pixel-glyph');
    if (icon && event.dataTransfer?.setDragImage) { const rect = icon.getBoundingClientRect(); event.dataTransfer.setDragImage(icon, rect.width / 2, rect.height / 2); }
    setDragging(true);
  }
  function nearTrash(event) {
    if (!trashRef.current || !['item', 'egg'].includes(draggedItem.current?.kind)) return false;
    const rect = trashRef.current.getBoundingClientRect(), margin = 35;
    return event.clientX >= rect.left - margin && event.clientX <= rect.right + margin && event.clientY >= rect.top - margin && event.clientY <= rect.bottom + margin;
  }
  const selectedEgg = eggIndex === null ? null : game.eggs[eggIndex];
  const inventorySize = Math.max(storageUsed(game), game.bagCapacity);
  const inventoryColumns = inventorySize <= 10 ? 3 : inventorySize <= 15 ? 4 : 5;
  const inventorySlotSize = inventorySize <= 10 ? 98 : inventorySize <= 15 ? 78 : inventorySize <= 20 ? 65 : 60;
  const [dropTarget, setDropTarget] = useState(null);
  function beginGearDrag(event, id) {
    draggedItem.current = { kind: 'equipped', id };
    useIconDragPreview(event);
    event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', id);
  }
  function dropOnEquipment(event, slot, index) {
    event.preventDefault(); event.stopPropagation();
    const source = draggedItem.current;
    if (scene !== 'battle' && source) setGame(previous => moveGearToEquipment(previous, source, { slot, index }));
    draggedItem.current = null; setDropTarget(null); setDragging(false);
  }
  function dropOnInventory(event, index) {
    event.preventDefault(); event.stopPropagation();
    const source = draggedItem.current;
    if (scene !== 'battle' && source) setGame(previous => moveToInventorySlot(previous, source, index));
    draggedItem.current = null; setDropTarget(null); setDragging(false);
  }
  return <><div className="inventory-tabs" role="tablist" aria-label="Inventory sections"><button role="tab" aria-selected={inventoryTab === 'items'} onClick={() => setInventoryTab('items')}>Inventory</button><button role="tab" aria-selected={inventoryTab === 'pets'} onClick={() => setInventoryTab('pets')}>Pets</button><button className={showSkillNotice(game) && inventoryTab !== 'skills' ? 'skills-tab-ready' : undefined} role="tab" aria-selected={inventoryTab === 'skills' && game.level >= 5} disabled={game.level < 5} title={game.level < 5 ? 'Skills unlock at level 5' : showSkillNotice(game) && inventoryTab !== 'skills' ? 'Skill upgrade available' : undefined} onClick={() => { setInventoryTab('skills'); setGame(acknowledgeSkillNotice); }}>{game.level < 5 ? 'Skills · Lv 5' : 'Skills'}{showSkillNotice(game) && inventoryTab !== 'skills' && <span className="skill-ready-marker" aria-label="Skill upgrade available">!</span>}</button></div>{inventoryTab === 'skills' && game.level >= 5 ? <SkillTree game={game} learnSkill={learnSkill} /> : inventoryTab === 'pets' ? <PetCollection game={game} setGame={setGame} /> : <><div className="inventory-summary">Level {game.level} · Health {game.maxHealth} · Power {game.power}</div><div className={`inventory-layout ${dragging ? 'inventory-drag-active' : ''}`} onDragOverCapture={event => { const nearby = nearTrash(event); setTrashNearby(nearby); if (nearby) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; } }} onDropCapture={event => { if (nearTrash(event)) { event.preventDefault(); event.stopPropagation(); setTrashTarget(draggedItem.current); draggedItem.current = null; setTrashNearby(false); setDragging(false); setDropTarget(null); } }}><div className="equipment-column"><h3>Equipment</h3><div className="rpg-equipment"><div className="inventory-avatar" aria-hidden="true"><span className="pixel-head" /><span className="pixel-body" /><PlayerLegs game={game} /><PlayerEquipment game={game} /></div>{['Helmet', 'Chest', 'Legs'].map(slot => {
  const item = allGear(game).find(gear => gear.slot === slot && game.equipment.includes(gear.id));
  const owned = !!item, equipped = !!item;
  return <div className={`equipment-slot stat-hover slot-${slot.toLowerCase()} ${equipped ? 'equipped' : ''} ${dropTarget === slot ? 'drag-over' : ''}`} key={slot} role="group" tabIndex={0} draggable={equipped && scene !== 'battle'} onDragStart={event => beginGearDrag(event, item.id)} onDragEnd={() => { draggedItem.current = null; setDropTarget(null); setDragging(false); }} onDragOver={event => { event.preventDefault(); setDropTarget(slot); }} onDragLeave={() => setDropTarget(null)} onDrop={event => dropOnEquipment(event, slot)} aria-label={`${slot}: ${owned ? item.name : 'empty'}`}><span>{owned ? <GearIcon item={item} /> : '＋'}</span><small>{slot}</small><em>{equipped ? 'Equipped' : 'Empty'}</em>{owned && <StatsTooltip title={item.name} lines={[item.description || `${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}`]} />}</div>;
})}<div className="relic-slots-stack" aria-label="Relic equipment">{Array.from({ length: Math.min(3, game.relicSlots || 1) }, (_, slot) => {
  const item = gearById(game, relicAssignments(game)[slot]);
  return <div key={slot} className={`equipment-slot stat-hover relic-stack-slot ${item ? 'equipped' : ''} ${dropTarget === `relic-${slot}` ? 'drag-over' : ''}`} role="group" tabIndex={0} draggable={!!item && scene !== 'battle'} onDragStart={event => beginGearDrag(event, item.id)} onDragEnd={() => { draggedItem.current = null; setDropTarget(null); setDragging(false); }} onDragOver={event => { event.preventDefault(); setDropTarget(`relic-${slot}`); }} onDragLeave={() => setDropTarget(null)} onDrop={event => dropOnEquipment(event, 'Relic', slot)} aria-label={`Relic slot ${slot + 1}: ${item?.name || 'empty'}`}>{item ? <GearIcon item={item} /> : <span aria-hidden="true">＋</span>}{item ? <small className="equipped-relic-name">{item.name}</small> : <><small>{game.relicSlots > 1 ? `Relic ${slot + 1}` : 'Relic'}</small><em>Empty</em></>}{item && <StatsTooltip title={item.name} lines={[relicDescription(item)]} />}</div>;
})}</div></div>{game.introducedNpcs?.Pets && <div className="equipment-pet-slot"><h3>Pets</h3><div className="equipment-pet-slots">{equippedPetIndexes(game).map((petIndex, slot) => { const pet = petIndex == null ? null : game.pets[petIndex]; return <button key={slot} className={`pet-slot-button stat-hover ${pet ? 'equipped' : ''}`} disabled={scene === 'battle'} onClick={() => setPetPicker(slot)} aria-label={pet ? `Change pet: ${pet.name}` : 'Choose a pet'}>{pet ? <><PetIcon pet={pet} /><small>{pet.name}</small><StatsTooltip title={pet.name} lines={petTraitLines(petEffectiveTraits(pet)).map(trait => trait.text)} /></> : <><span aria-hidden="true">＋</span><small>Empty</small></>}</button>; })}</div></div>}</div><div className="inventory-storage-columns"><section><div className="inventory-items-heading"><h3>Items · {storageUsed(game)}/{game.bagCapacity}</h3><button ref={trashRef} className={`inventory-trash ${trashMode || trashNearby ? 'is-active' : ''}`} aria-label="Trash an inventory item" aria-pressed={trashMode} title="Drag an item here to delete it, or click to select an item" onClick={() => setTrashMode(value => !value)} onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; }} onDrop={event => { event.preventDefault(); if (draggedItem.current && ['item', 'egg'].includes(draggedItem.current.kind)) setTrashTarget(draggedItem.current); draggedItem.current = null; setDragging(false); setDropTarget(null); }}><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#553c35" d="M5 1h6v2h3v2H2V3h3zm-2 5h10l-1 8H4z"/><path fill="#c5b2a0" d="M6 2h4v1H6zM3 4h10v1H3zm1 2h8l-1 7H5z"/><path fill="#78665d" d="M6 7h1v5H6zm3 0h1v5H9z"/></svg></button></div>{trashMode && <p className="inventory-trash-hint">Choose an item to trash.</p>}<div className="item-slots" style={{ '--inventory-columns': inventoryColumns, '--inventory-slot-size': `${inventorySlotSize}px` }}>{Array.from({ length: inventorySize }, (_, index) => { const item = inventoryItem(game.backpack[index], game), eggIndex = index - game.backpack.length, egg = game.eggs[eggIndex]; return <div className={`item-slot ${dropTarget === `inventory-${index}` ? 'drag-over' : ''}`} style={inventorySize % inventoryColumns && index === inventorySize - inventorySize % inventoryColumns ? { gridColumn: `${inventoryColumns - inventorySize % inventoryColumns + 1} / span 2` } : undefined} key={index} onDragOver={event => { event.preventDefault(); setDropTarget(`inventory-${index}`); }} onDragLeave={() => setDropTarget(null)} onDrop={event => dropOnInventory(event, index)}>{item ? <div className="potion-item" tabIndex={0} draggable onDragStart={event => { draggedItem.current = { kind: 'item', index, entry: game.backpack[index], name: item.name }; useIconDragPreview(event); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.name); }} onDragEnd={() => { draggedItem.current = null; setDragging(false); setDropTarget(null); setTrashNearby(false); }}><button className="item-use" onClick={() => { if (trashMode) setTrashTarget({ kind: 'item', index, entry: game.backpack[index], name: item.name }); }} aria-label={`${item.kind === 'gear' ? 'Drag to equip' : 'Inventory item'} ${item.name}`}><span className="inventory-item-icon" aria-hidden="true"><ItemIcon item={item} /></span><small style={{ fontSize: `${Math.max(5, Math.min(10, inventorySlotSize * 1.15 / item.name.length))}px` }}>{item.name}</small></button><span className="potion-tooltip" role="tooltip">{item.description}</span></div> : egg ? <div className="egg-inventory-slot"  draggable onDragStart={event => { draggedItem.current = { kind: 'egg', index: eggIndex, id: egg.id, name: eggName(egg) }; useIconDragPreview(event); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', eggName(egg)); }} onDragEnd={() => { draggedItem.current = null; setDragging(false); setDropTarget(null); setTrashNearby(false); }}><button className="egg-inventory" title={`${eggName(egg)} · ${eggWait(egg, now)}`} onClick={() => trashMode ? setTrashTarget({ kind: 'egg', index: eggIndex, id: egg.id, name: eggName(egg) }) : setEggIndex(eggIndex)}><EggIcon egg={egg} /><small>{eggName(egg)}</small><strong className={eggReady(egg, now) ? 'egg-ready-time' : ''}>{eggWait(egg, now)}</strong></button></div> : <span className="empty-slot" aria-label="Empty item slot" />}</div>; })}</div></section></div></div><button className="npc-help-button inventory-help-button" aria-label="Inventory information" onClick={() => setInventoryHelp(true)}>?</button>{inventoryHelp && <div className="npc-help-backdrop" onClick={() => setInventoryHelp(false)}><section className="npc-help-panel" role="dialog" aria-modal="true" aria-label="Inventory information" onClick={event => event.stopPropagation()}><button className="close-button" aria-label="Close information" onClick={() => setInventoryHelp(false)}>×</button><h3>Inventory</h3><p>Drag gear to its equipment slot to equip it, or back to the inventory to unequip it.</p><p>Drag an item near the trash to delete it. You will be asked to confirm.</p><p>Select a pet slot to choose a companion.</p></section></div>}</>}{trashTarget && <div className="egg-picker-backdrop"><section className="egg-picker-panel inventory-trash-confirm" role="alertdialog" aria-modal="true" aria-labelledby="trash-title"><h3 id="trash-title">Trash {trashTarget.name}?</h3><p>This item will be permanently removed.</p><div><button onClick={() => { setTrashTarget(null); setTrashMode(false); }}>Cancel</button><button className="trash-confirm-action" onClick={() => { setGame(previous => trashInventoryItem(previous, trashTarget)); setTrashTarget(null); setTrashMode(false); }}>Trash item</button></div></section></div>}{selectedEgg && <div className="egg-picker-backdrop"><section className="egg-picker-panel egg-hatch-panel" role="dialog" aria-modal="true" aria-label="Hatch egg"><EggIcon egg={selectedEgg} /><h3>{eggName(selectedEgg)}</h3><p>{eggReady(selectedEgg, now) ? 'Ready to hatch!' : `Hatches in ${eggWait(selectedEgg, now)}`}</p><button className="hatch-action" onClick={() => { const reason = hatchFailure(game, selectedEgg, now, true); if (reason) { setHatchError(reason); return; } hatchEgg(eggIndex, true); setEggIndex(null); }}>{eggReady(selectedEgg, now) ? 'Hatch egg' : `Hatch now · ${earlyHatchCost(selectedEgg, now)} gold`}</button><button className="hatch-close" onClick={() => setEggIndex(null)}>Close</button>{hatchError && <div className="hatch-error-backdrop"><div className="hatch-error" role="alertdialog" aria-modal="true" aria-label="Cannot hatch egg"><h3>Cannot hatch egg</h3><p>{hatchError}</p><button onClick={() => setHatchError('')}>OK</button></div></div>}</section></div>}{petPicker !== null && <PetPicker game={game} slot={petPicker} setGame={setGame} close={() => setPetPicker(null)} />}</>;
}
function MinerOverview({ game, now = Date.now() }) {
  const miners = hiredMinerKeys(game);
  return <div className="miner-overview">{miners.length ? miners.map(key => {
    const miner = getMiner(game, key), count = miner.ores.length, capacity = minerCapacity(miner), full = count >= capacity;
    const ores = [...new Set(miner.ores)];
    return <article className="miner-overview-card" key={key}><div className="miner-overview-heading"><strong>{key === 'miner' ? 'Joe' : `Miner ${minerNumber(key)}`}</strong><span className={full ? 'miner-overview-full' : ''}>{full ? 'At camp · Full' : 'Rocky Pass · Mining'}</span></div><div className="miner-overview-storage"><span>Storage</span><strong>{count} / {capacity}</strong></div><div className="miner-overview-track" role="progressbar" aria-label={`Miner ${minerNumber(key)} ore storage`} aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={count}><span style={{ width: `${Math.min(100, count / capacity * 100)}%` }} /></div><div className="miner-overview-details"><span>Next ore: {minerTimer(miner, now)}</span><span>Speed {miner.speed || 0} · Luck {miner.luck || 0}</span></div>{ores.length > 0 && <div className="miner-overview-ores">{ores.map(id => <span key={id}><OreIcon type={id} />{miner.ores.filter(ore => ore === id).length}× {junkCatalog.find(item => item.id === id)?.name || id}</span>)}</div>}</article>;
  }) : <p>No miners hired yet. Visit the miner in Rocky Pass to recruit one.</p>}</div>;
}
const farmerCenter = index => [24, 34, 65, 75, 84][index % 5];
function advanceFarmerMotion(state, center, random = Math.random) {
  if (!state) return { x: center, target: null, pause: 0, moving: false };
  if (state.pause > 0) return { ...state, pause: state.pause - 1, moving: false };
  if (state.target == null || Math.abs(state.target - state.x) < .03) return { ...state, target: center + (random() - .5) * 5, speed: .035 + random() * .08, pause: 5 + Math.floor(random() * 16), moving: false };
  const delta = state.target - state.x, step = Math.sign(delta) * Math.min(Math.abs(delta), state.speed || .06);
  return { ...state, x: state.x + step, moving: true, facing: step < 0 ? 'left' : 'right' };
}
function FarmerSlots({ game, farmerIndex, setGame }) {
  const farmer = game.farmers?.[farmerIndex], [pickerSlot, setPickerSlot] = useState(null);
  if (!farmer) return null;
  return <section className="miner-card-slots"><h3>Special card slots</h3><div className="miner-card-slot-grid">{[0, 1, 2].map(index => { const card = farmer.specialSlots?.[index], info = card && specialInfo(card.role), unlocked = index < farmerSlotCount(farmer), cost = index === 1 ? 500 : 1000; return <div className={`miner-card-slot ${unlocked ? '' : 'is-locked'}`} key={index}><strong>Slot {index + 1}</strong>{!unlocked ? <><small>Locked</small><button disabled={index !== farmerSlotCount(farmer) || game.gold < cost} onClick={() => setGame(previous => buyFarmerCardSlot(previous, farmerIndex))}>Unlock · {cost} gold</button></> : info ? <><span className="miner-equipped-card"><span className="inline-pixel"><PixelGlyph symbol={info.icon} /></span> {info.name}</span><small>{specialCardDescription(card)}</small><div className="miner-slot-actions"><button onClick={() => setPickerSlot(index)}>Switch</button><button onClick={() => setGame(previous => setFarmerSpecialCard(previous, farmerIndex, index, null))}>Unequip</button></div></> : <><small>Empty</small><button onClick={() => setPickerSlot(index)}>Choose card</button></>}</div>; })}</div>{pickerSlot !== null && createPortal(<SpecialCardPicker target="farmer" cards={game.specialCards || []} slot={pickerSlot} occupiedRoles={(farmer.specialSlots || []).filter((card, index) => index !== pickerSlot && card).map(card => card.role)} onClose={() => setPickerSlot(null)} onSelect={cardId => { setGame(previous => setFarmerSpecialCard(previous, farmerIndex, pickerSlot, cardId)); setPickerSlot(null); }} />, document.querySelector('main'))}</section>;
}
function farmerTimer(farmer, now) { if (!farmer.nextHarvestAt) return 'Full'; const seconds = Math.max(0, Math.ceil((farmer.nextHarvestAt - now) * 120000 / farmerInterval(farmer.speed, farmerMultiplier(farmer)) / 1000)); return `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`; }
function FarmerDetail({ game, farmerIndex, setGame, now = Date.now() }) {
  const farmer = game.farmers?.[farmerIndex]; if (!farmer) return <p>Farmer unavailable.</p>;
  return <div className="farmer-menu farmer-detail"><div className="farmer-summary"><div><h3>Farmer {farmerIndex + 1}</h3><p>{farmer.crops.length} / {farmerCapacity(farmer)} crops <span>·</span> {farmer.nextHarvestAt ? `Next harvest ${farmerTimer(farmer, now)}` : "Storage full"}</p><div className="farmer-progress" role="progressbar" aria-label="Crop storage" aria-valuemin={0} aria-valuemax={farmerCapacity(farmer)} aria-valuenow={farmer.crops.length}><span style={{ width: `${Math.min(100, farmer.crops.length / farmerCapacity(farmer) * 100)}%` }} /></div></div><button disabled={!farmer.crops.length || storageUsed(game) >= game.bagCapacity} onClick={() => setGame(previous => collectFarmerCrops(previous, farmerIndex))}>Collect crops</button></div><FarmerSlots game={game} farmerIndex={farmerIndex} setGame={setGame} /><h3>Farmer upgrades</h3><div className="miner-upgrade-buttons">{['capacity', 'speed', 'luck'].map(stat => { const rank = farmer[stat] || 0, cost = stat === 'capacity' ? 100 + (rank - 5) * 40 : 150 + rank * 75, maxed = stat === 'capacity' ? rank >= 20 : rank >= 3; return <button key={stat} disabled={maxed || game.gold < cost} onClick={() => setGame(previous => upgradeFarmer(previous, farmerIndex, stat))}>{stat === 'capacity' ? `Storage ${rank}` : `${stat} ${rank}/3`} · {maxed ? 'Max' : `${cost} gold`}</button>; })}</div></div>;
}
function FarmerOverview({ game, now = Date.now() }) {
  return <div className="miner-overview">{(game.farmers || []).map((farmer, index) => { const capacity = farmerCapacity(farmer), count = farmer.crops.length; return <article className="miner-overview-card" key={index}><div className="miner-overview-heading"><strong>Farmer {index + 1}</strong><span>{count >= capacity ? 'Full' : 'Growing crops'}</span></div><div className="miner-overview-storage"><span>Storage</span><strong>{count} / {capacity}</strong></div><div className="miner-overview-track" role="progressbar" aria-label={`Farmer ${index + 1} crop storage`} aria-valuemin={0} aria-valuemax={capacity} aria-valuenow={count}><span style={{ width: `${Math.min(100, count / capacity * 100)}%` }} /></div><div className="miner-overview-details"><span>Next harvest: {farmerTimer(farmer, now)}</span></div>{count > 0 && <div className="miner-overview-ores">{[...new Set(farmer.crops)].map(id => { const crop = cropCatalog.find(item => item.id === id); return crop && <span key={id}><CropIcon item={crop} />{farmer.crops.filter(item => item === id).length}× {crop.name}</span>; })}</div>}</article>; })}</div>;
}
function FarmerMenu({ game, setGame }) {
  const [tab, setTab] = useState('farmers');
  const farmers = game.farmers || [], nextCost = (farmers.length + 1) * 100;
  const crops = game.backpack.map((entry, index) => ({ item: inventoryItem(entry, game), index })).filter(row => row.item?.kind === 'crop');
  return <div className="farmer-menu"><div className="pet-tabs miner-tabs" role="tablist" aria-label="Lily's farm"><button role="tab" aria-selected={tab === 'farmers'} onClick={() => setTab('farmers')}>Farmers</button><button role="tab" aria-selected={tab === 'sell'} onClick={() => setTab('sell')}>Sell crops</button></div>{tab === 'farmers' ? <><h3>Farmers</h3><button disabled={farmers.length + 1 > game.level || game.gold < nextCost} onClick={() => setGame(previous => hireFarmer(previous))}>Hire farmer {farmers.length + 1} · {nextCost} gold{farmers.length + 1 > game.level ? ` · Level ${farmers.length + 1}` : ''}</button><p className="deck-note">Speak to a farmer in the forest to manage their work.</p><section className="collector-offer"><h3>Crop collector</h3><p>Gus collects and sells crops when a farmer’s storage is full.</p><button disabled={game.collectorHired || game.gold < 500} onClick={() => setGame(previous => hireCollector(previous))}>{game.collectorHired ? "Gus hired" : "Hire Gus · 500 gold"}</button></section></> : <><h3>Sell crops</h3>{crops.length ? <><button onClick={() => setGame(previous => sellCrops(previous))}>Sell all · {crops.reduce((sum, row) => sum + row.item.value, 0)} gold</button><div className="farmer-sale-list">{crops.map(({ item, index }) => <div key={index}><CropIcon item={item} /><strong>{item.name}</strong><button onClick={() => setGame(previous => sellCrops(previous, index))}>Sell · {item.value} gold</button></div>)}</div></> : <p>No crops to sell yet.</p>}</>}</div>;
}
function MinerMenu({ game, setGame, collectOres, upgradeMiner, selectedMiner = 'miner', setSelectedMiner = () => {}, minerTab = 'this', setMinerTab = () => {}, now = Date.now() }) {
  const miner = getMiner(game, selectedMiner) || newMiner();
  function hire(key) { setGame(previous => hireMiner(previous, key)); }
  if (!game.miner.recruited) return <div className="miner-dialogue"><p>There are rich veins in this pass. Hire me for 100 gold, and I’ll gather ores for you while you explore.</p><button disabled={game.gold < 100} onClick={() => hire('miner')}>Recruit · 100 gold</button></div>;
  return <div className="miner-dialogue"><div className="pet-tabs miner-tabs" role="tablist" aria-label="Miner sections"><button role="tab" aria-selected={minerTab === 'this'} onClick={() => setMinerTab('this')}>This miner</button><button role="tab" aria-selected={minerTab === 'all'} onClick={() => setMinerTab('all')}>All miners</button></div>{minerTab === 'all' ? <><h3>All miners</h3><div className="miner-collector-offer"><strong>Alice · Ore collector</strong><p>Automatically sells ore when a miner is full.</p><button disabled={game.minerCollectorHired || game.gold < 500} onClick={() => setGame(previous => hireMinerCollector(previous))}>{game.minerCollectorHired ? "Alice hired" : "Hire Alice · 500 gold"}</button></div>{[...hiredMinerKeys(game), minerKey(hiredMinerKeys(game).length + 1)].map(key => { const index = minerNumber(key) - 1, worker = getMiner(game, key) || newMiner(); return <div className="miner-list-entry" key={key}><strong>{index === 0 ? "Joe" : `Miner ${index + 1}`}</strong>{worker.recruited ? <><span>{worker.ores.length}/{minerCapacity(worker)} · {minerTimer(worker, now)}</span><button onClick={() => { setSelectedMiner(key); setMinerTab('this'); }}>View upgrades</button></> : <button disabled={game.level < index + 1 || game.gold < (index + 1) * 100} onClick={() => hire(key)}>{game.level < index + 1 ? `Level ${index + 1} · ${(index + 1) * 100} gold` : `Hire · ${(index + 1) * 100} gold`}</button>}</div>; })}</> : <><h3>{selectedMiner === 'miner' ? 'Joe' : `Miner ${minerNumber(selectedMiner)}`}</h3><p>Ores held: {miner.ores.length}/{minerCapacity(miner)} · {minerTimer(miner, now)} {miner.ores.length ? `· ${miner.ores.map(id => junkCatalog.find(item => item.id === id)?.name).join(', ')}` : ''}</p><button disabled={!miner.recruited || !miner.ores.length || storageUsed(game) >= game.bagCapacity} onClick={() => collectOres(selectedMiner)}>Collect ores</button><MinerCardSlots game={game} minerKey={selectedMiner} setGame={setGame} /><h3>Miner upgrades</h3><div className="miner-upgrade-buttons">{['capacity', 'speed', 'luck'].map(stat => { const rank = miner[stat]; const cost = stat === 'capacity' ? 100 + (rank - 5) * 40 : 150 + rank * 75; const maxed = stat === 'capacity' ? rank >= 20 : rank >= 3; return <button key={stat} disabled={!miner.recruited || maxed || game.gold < cost} onClick={() => upgradeMiner(stat, selectedMiner)}>{stat === 'capacity' ? `Storage ${rank}` : `${stat} ${rank}/3`} · {maxed ? 'Max' : `${cost} gold`}</button>; })}</div></>}</div>;
}

function App() {
  const [viewScale, setViewScale] = useState(() => Math.min(window.innerWidth / 960, window.innerHeight / 720) * 0.85);
  useEffect(() => {
    const resize = () => setViewScale(Math.min(window.innerWidth / 960, window.innerHeight / 720) * 0.85);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const [autosave, setAutosave] = useState(autosaveEnabledByDefault);
  const [saved, setSaved] = useState(() => autosaveEnabledByDefault() ? loadSave(AUTOSAVE_KEY) : null);
  const [game, setGame] = useState(() => {
    if (!saved?.game) return newGame();
    const restored = migrateGame(saved.game);
    if (!(saved.world?.shop?.refreshAt > Date.now())) restored.specialStock = rollSpecialStock();
    const area = ADVENTURE_AREAS.includes(saved.scene) ? saved.scene : saved.game.enemyAppearance?.area;
    if (area && !restored.worldAreas[area] && Array.isArray(saved.world?.enemies)) restored.worldAreas = { ...restored.worldAreas, [area]: { roster: saved.world.enemies, defeatedUntil: {} } };
    return restored;
  });
  useEffect(() => {
    if (![game.cards, game.hand, game.draw, game.discard].some(cards => cards.some(card => retiredCards.has(card.role) || (cardRarity(card) === 'common' && (cardLevel(card) > 1 || ((shopCards.find(item => item.role === card.role) || starterPrices[card.role]) && card.value !== (shopCards.find(item => item.role === card.role) || starterPrices[card.role]).value)))))) return;
    setGame(previous => migrateGame(previous));
  }, [game.cards, game.hand, game.draw, game.discard]);
  const collectorTotals = useRef({ miners: game.minerCollectorGold || 0, farmers: game.collectorGold || 0 });
  const [collectorCues, setCollectorCues] = useState({});
  useEffect(() => {
    const totals = { miners: game.minerCollectorGold || 0, farmers: game.collectorGold || 0 };
    const cues = {};
    for (const type of ['miners', 'farmers']) {
      const amount = totals[type] - collectorTotals.current[type];
      if (amount > 0) cues[type] = { amount, key: `${Date.now()}-${totals[type]}` };
    }
    collectorTotals.current = totals;
    if (Object.keys(cues).length) setCollectorCues(previous => ({ ...previous, ...cues }));
  }, [game.minerCollectorGold, game.collectorGold]);
  const [scene, setScene] = useState(() => saved?.scene === 'house' ? 'base' : saved?.scene || 'base');
  const [started, setStarted] = useState(false);
  const [choosingCharacter, setChoosingCharacter] = useState(false);
  const [mainMenuPage, setMainMenuPage] = useState('main');
  const [opening, setOpening] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('general');
  const [binding, setBinding] = useState(null);
  const [controls, setControls] = useState(() => { try { return { ...defaultControls, ...JSON.parse(localStorage.getItem('grimdraw-controls-v1') || '{}') }; } catch { return { ...defaultControls }; } });
  useEffect(() => { try { localStorage.setItem('grimdraw-controls-v1', JSON.stringify(controls)); } catch { /* Settings remain available for this session. */ } }, [controls]);
  useEffect(() => {
    if (!showSettings || !binding) return;
    const capture = event => {
      event.preventDefault(); event.stopPropagation();
      const key = event.key.toLowerCase();
      if (key === 'escape') { setBinding(null); return; }
      if (key.length !== 1 && !['shift', 'arrowleft', 'arrowright', 'arrowup', 'arrowdown'].includes(key)) return;
      setControls(previous => { const conflict = Object.keys(previous).find(action => previous[action] === key); return { ...previous, ...(conflict ? { [conflict]: previous[binding] } : {}), [binding]: key }; });
      setBinding(null);
    };
    window.addEventListener('keydown', capture, true);
    return () => window.removeEventListener('keydown', capture, true);
  }, [showSettings, binding]);
  const [areaTransition, setAreaTransition] = useState(null);
  const [saveLoading, setSaveLoading] = useState(null);
  const [newGameFade, setNewGameFade] = useState(null);
  const transitionRef = useRef(false);
  const transitioning = !!areaTransition || !!saveLoading || !!newGameFade;
  function changeScene(next, apply = () => {}, silent = false) {
    if (transitionRef.current) return;
    setWalking(false);
    jumpInProgress.current = false; setJumping(false); setJumpHeight(0);
    movementKeys.current = { a: false, d: false, shift: false };
    if (!started || !isWorldArea(next) || !(isWorldArea(scene) || scene === 'battle') || scene === next) { apply(); setScene(next); return; }
    transitionRef.current = true;
    setAreaTransition({ phase: 'cover', area: next, silent });
    const imageReady = preloadAreaImage(next);
    setTimeout(async () => {
      await imageReady;
      apply(); setScene(next);
      requestAnimationFrame(() => requestAnimationFrame(() => {
        setAreaTransition({ phase: 'reveal', area: next, silent });
        setTimeout(() => { transitionRef.current = false; setAreaTransition(null); }, 300);
      }));
    }, 250);
  }
  const [audioChoice, setAudioChoice] = useState(false);
  const [audioPrompt, setAudioPrompt] = useState(true);
  const menuAudio = useRef(null);
  const homeAudio = useRef(null);
  const fightAudio = useRef(null);
  const desertAudio = useRef(null);
  const activeTrack = !started ? 'menu' : scene === 'battle' || scene === 'encounter' ? 'fight' : scene === 'desert' ? 'desert' : 'home';
  function chooseAudio(enabled) {
    const audio = { menu: menuAudio, home: homeAudio, fight: fightAudio, desert: desertAudio }[activeTrack].current;
    if (enabled && audio) {
      if (audio.paused) audio.volume = 0;
      audio.play().catch(() => {});
    }
    setAudioChoice(enabled);
  }
  useEffect(() => {
    const tracks = { menu: menuAudio.current, home: homeAudio.current, fight: fightAudio.current, desert: desertAudio.current };
    const entries = Object.entries(tracks).filter(([, audio]) => audio).map(([name, audio]) => {
      const target = audioChoice && name === activeTrack ? 0.16 : 0;
      if (target && audio.paused) { audio.volume = 0; audio.play().catch(() => {}); }
      return { audio, target, initial: audio.volume };
    });
    let frame, startedAt;
    function fade(timestamp) {
      if (startedAt === undefined) startedAt = timestamp;
      const progress = Math.min(1, (timestamp - startedAt) / 900);
      entries.forEach(({ audio, target, initial }) => {
        audio.volume = Math.max(0, Math.min(1, initial + (target - initial) * progress));
        if (progress === 1 && target === 0) audio.pause();
      });
      if (progress < 1) frame = requestAnimationFrame(fade);
    }
    frame = requestAnimationFrame(fade);
    return () => cancelAnimationFrame(frame);
  }, [audioChoice, activeTrack]);
  const [position, setPosition] = useState(() => typeof saved?.position === 'number' ? Math.max(3, Math.min(91, saved.position)) : 12);
  const playerPositionRef = useRef(position);
  playerPositionRef.current = position;
  const [jumping, setJumping] = useState(false);
  const [jumpHeight, setJumpHeight] = useState(0);
  const jumpInProgress = useRef(false);
  useEffect(() => {
    if (!jumping) return;
    let frame, start;
    function animateJump(time) {
      if (start === undefined) start = time;
      const progress = Math.min(1, (time - start) / 1300);
      setJumpHeight(jumpArcHeight(progress));
      if (progress < 1) frame = requestAnimationFrame(animateJump);
      else { jumpInProgress.current = false; setJumpHeight(0); setJumping(false); }
    }
    frame = requestAnimationFrame(animateJump);
    return () => cancelAnimationFrame(frame);
  }, [jumping]);
  const [crouching, setCrouching] = useState(false);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState('right');
  const movementKeys = useRef({ a: false, d: false, shift: false });
  const [enemies, setEnemies] = useState(() => ((saved?.scene === 'cave' && rockyPassCleared(saved.game)) || (saved?.scene === 'forest' && forestCleared(saved.game))) ? [] : Array.isArray(saved?.world?.enemies) ? saved.world.enemies : createEnemies());
  const [chests, setChests] = useState(() => Array.isArray(saved?.world?.chests) ? saved.world.chests : createChests());
  const [chestReward, setChestReward] = useState(null);
  const claimedChests = useRef(new Set((saved?.world?.chests || []).filter(chest => chest.opened).map(chest => chest.id)));
  const [stock, setStock] = useState(() => {
    const shop = saved?.world?.shop;
    return Array.isArray(shop?.stock) && shop.refreshAt > Date.now() ? restoreMerchantStock(shop.stock) : rollMerchantStock();
  });
  const [shopRefreshAt, setShopRefreshAt] = useState(() => saved?.world?.shop?.refreshAt > Date.now() && Array.isArray(saved?.world?.shop?.stock) ? saved.world.shop.refreshAt : Date.now() + 180000);
  const safeUntil = useRef(0);
  useEffect(() => {
    const area = game.worldAreas?.[scene];
    if (!started || transitioning || !ADVENTURE_AREAS.includes(scene) || !area || (area.rosterVersion >= 2 && !(scene === 'cave' && area.roster?.length > 3 && !rockyPassCleared(game)))) return;
    const updated = expandAreaRoster(scene, area, game.level, rockyPassCleared(game));
    const previousIds = new Set((area.roster || []).map(enemy => enemy.id));
    const added = (updated.roster || []).filter(enemy => !previousIds.has(enemy.id));
    setGame(previous => previous.worldAreas?.[scene] !== area ? previous : { ...previous, worldAreas: { ...previous.worldAreas, [scene]: updated } });
    if (scene === 'cave') { const allowed = new Set((updated.roster || []).map(enemy => enemy.id)); setEnemies(previous => [...previous.filter(enemy => allowed.has(enemy.id)), ...added.filter(enemy => !previous.some(item => item.id === enemy.id))]); }
    else if (added.length) setEnemies(previous => [...previous, ...added.filter(enemy => !previous.some(item => item.id === enemy.id))]);
    if (added.length) safeUntil.current = Math.max(safeUntil.current, Date.now() + 2500);
  }, [started, transitioning, scene, game.worldAreas, game.level, game.questProgress, game.questClaimed, game.miner, game.miner2]);
  const [autosaving, setAutosaving] = useState(false);
  const [slotRevision, setSlotRevision] = useState(0);
  const autosaveSnapshot = useRef(null);
  autosaveSnapshot.current = { version: 1, game, scene, position, world: { enemies, chests, shop: { stock, refreshAt: shopRefreshAt } } };
  useEffect(() => {
    if (!autosave || !started || saveLoading) { setAutosaving(false); return; }
    let hideTimer;
    const save = () => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ ...autosaveSnapshot.current, savedAt: Date.now() }));
        setAutosaving(true); setSlotRevision(value => value + 1);
        clearTimeout(hideTimer); hideTimer = setTimeout(() => setAutosaving(false), 1500);
      } catch { setAutosaving(false); }
    };
    save();
    const timer = setInterval(save, 120000);
    return () => { clearInterval(timer); clearTimeout(hideTimer); };
  }, [autosave, started, saveLoading]);
  const previousMilestone = useRef(null);
  const milestoneSaveTimer = useRef(null);
  const milestoneIndicatorTimer = useRef(null);
  useLayoutEffect(() => {
    const current = autosaveMilestoneState(game);
    const shouldSave = autosave && started && !saveLoading && isAutosaveMilestone(previousMilestone.current, current);
    previousMilestone.current = current;
    if (!autosave || !started || saveLoading) { clearTimeout(milestoneSaveTimer.current); return; }
    if (!shouldSave) return;
    clearTimeout(milestoneSaveTimer.current);
    milestoneSaveTimer.current = setTimeout(() => {
      try {
        localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ ...autosaveSnapshot.current, savedAt: Date.now() }));
        setAutosaving(true); setSlotRevision(value => value + 1);
        clearTimeout(milestoneIndicatorTimer.current);
        milestoneIndicatorTimer.current = setTimeout(() => setAutosaving(false), 1500);
      } catch { /* Browser storage may be unavailable. */ }
    }, 1000);
  }, [game, autosave, started, saveLoading]);
  useEffect(() => () => { clearTimeout(milestoneSaveTimer.current); clearTimeout(milestoneIndicatorTimer.current); }, []);
  useEffect(() => { try { localStorage.setItem(AUTO_OPTION_KEY, String(autosave)); } catch { /* Browser storage may be unavailable. */ } }, [autosave]);
  useEffect(() => {
    if (['base', ...ADVENTURE_AREAS].includes(scene)) setGame(current => ({ ...current, hand: [], discard: [], draw: [...current.cards] }));
  }, [scene]);
  const [shopNow, setShopNow] = useState(Date.now);
  useEffect(() => { if (started && (!game.eggShop || game.eggShop.refreshAt <= shopNow)) setGame(previous => refreshEggShop(previous, shopNow)); }, [started, shopNow, game.eggShop]);
  const [harvestCues, setHarvestCues] = useState({});
  useEffect(() => {
    const timer = setInterval(() => setShopNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (started && game.bagCapacity > 25) setGame(previous => previous.bagCapacity > 25 ? { ...previous, bagCapacity: 25 } : previous);
  }, [started, game.bagCapacity]);
  useEffect(() => {
    if (started && game.specialStock?.length > 4) setGame(previous => previous.specialStock?.length > 4 ? { ...previous, specialStock: shuffle(previous.specialStock).slice(0, 4) } : previous);
  }, [started, game.specialStock]);
  useEffect(() => {
    if (shopNow < shopRefreshAt) return;
    setStock(rollMerchantStock());
    setGame(previous => ({ ...previous, specialStock: rollSpecialStock() }));
    setShopRefreshAt(Date.now() + 180000);
  }, [shopNow, shopRefreshAt]);
  useEffect(() => {
    if (!started || shopNow < (game.blacksmith?.refreshAt || 0)) return;
    setGame(previous => shopNow < (previous.blacksmith?.refreshAt || 0) ? previous : { ...previous, blacksmith: newBlacksmith(previous.blacksmith?.lastOffered || [], shopNow) });
  }, [started, shopNow, game.blacksmith?.refreshAt]);
  useEffect(() => {
    if (!started || !initialQuestsComplete(game) || (game.questRefreshAt && shopNow < game.questRefreshAt)) return;
    setGame(previous => refreshQuests(previous, shopNow));
  }, [started, shopNow, game.questRefreshAt, game.questClaimed]);
  useEffect(() => {
    if (!started) return;
    const { pending, flags } = progressUpdates(game, shopNow);
    if (pending.length) { setNotices(previous => [...previous, ...pending]); setGame(previous => ({ ...previous, notified: { ...previous.notified, ...flags } })); }
  }, [started, game.level, game.questProgress, game.questClaimed, game.quests, game.questBaselines, game.notified, game.eggs, shopNow]);
  useEffect(() => {
    const miner = game.miner;
    if (!started || game.minerCollectorHired || !miner?.recruited || !miner.nextMineAt || shopNow < miner.nextMineAt || miner.ores.length >= minerCapacity(miner)) return;
    setGame(previous => { const miner = advanceMiner(previous.miner, shopNow); return miner === previous.miner ? previous : { ...previous, miner }; });
  }, [started, shopNow, game.miner]);
  useEffect(() => {
    const worker = game.miner2;
    if (!started || game.minerCollectorHired || !worker?.recruited || !worker.nextMineAt || shopNow < worker.nextMineAt || worker.ores.length >= minerCapacity(worker)) return;
    setGame(previous => { const next = advanceMiner(previous.miner2, shopNow); return next === previous.miner2 ? previous : { ...previous, miner2: next }; });
  }, [started, shopNow, game.miner2]);
  useEffect(() => {
    if (!started || game.minerCollectorHired || !Object.keys(game.extraMiners || {}).some(key => { const worker = game.extraMiners[key]; return worker.recruited && worker.nextMineAt && shopNow >= worker.nextMineAt && worker.ores.length < minerCapacity(worker); })) return;
    setGame(previous => { let changed = false; const extraMiners = Object.fromEntries(Object.entries(previous.extraMiners || {}).map(([key, worker]) => { const next = advanceMiner(worker, shopNow); if (next !== worker) changed = true; return [key, next]; })); return changed ? { ...previous, extraMiners } : previous; });
  }, [started, shopNow, game.extraMiners]);
  useEffect(() => {
    if (!started || !game.minerCollectorHired || !hiredMinerKeys(game).some(key => { const miner = getMiner(game, key); return miner.ores.length >= minerCapacity(miner) || (miner.nextMineAt && miner.nextMineAt <= shopNow); })) return;
    setGame(previous => advanceMinersWithCollector(previous, shopNow));
  }, [started, shopNow, game.minerCollectorHired, game.miner, game.miner2, game.extraMiners]);
  useEffect(() => {
    if (!started || !(game.farmers || []).some(worker => (game.collectorHired && worker.crops.length >= farmerCapacity(worker)) || (worker.nextHarvestAt && shopNow >= worker.nextHarvestAt && worker.crops.length < farmerCapacity(worker)))) return;
    if (scene === 'forest') {
      const due = (game.farmers || []).flatMap((worker, index) => worker.nextHarvestAt && shopNow >= worker.nextHarvestAt && worker.crops.length < farmerCapacity(worker) ? [index] : []);
      if (due.length) {
        const cue = Date.now();
        setHarvestCues(previous => ({ ...previous, ...Object.fromEntries(due.map(index => [index, cue])) }));
        setTimeout(() => setHarvestCues(previous => { const next = { ...previous }; due.forEach(index => { if (next[index] === cue) delete next[index]; }); return next; }), 700);
      }
    }
    if (game.collectorHired) { setGame(previous => advanceFarmWithCollector(previous, shopNow)); return; }
    setGame(previous => { const farmers = (previous.farmers || []).map(worker => advanceFarmer(worker, shopNow)); return farmers.some((worker, i) => worker !== previous.farmers[i]) ? { ...previous, farmers } : previous; });
  }, [started, shopNow, game.farmers, game.collectorHired, scene]);
  useEffect(() => {
    const area = game.chestAreas?.[scene];
    if (!started || !area?.nextRollAt || shopNow < area.nextRollAt) return;
    const updated = updateChestArea(scene, area, shopNow);
    setGame(previous => ({ ...previous, chestAreas: { ...previous.chestAreas, [scene]: updated } }));
    setChests(updated.chests); claimedChests.current = new Set(updated.chests.filter(chest => chest.opened).map(chest => chest.id));
  }, [started, scene, shopNow, game.chestAreas]);
  useEffect(() => { if (started) setGame(previous => syncNestEggs(capSavedPetChances(updateMythicalEggTimers(previous, shopNow)), shopNow)); }, [started, shopNow, game.equipment]);
  const eligibleStock = stock.filter(merchantCardAllowed);
  const visibleStock = game.tutorial.bought || game.tutorial.skipped ? eligibleStock : [{ ...shopCards[0], stockId: 'tutorial-slash' }, ...eligibleStock.filter(item => item.role !== 'slash')].slice(0, 4);
  const secondsToRefresh = Math.max(0, Math.ceil((shopRefreshAt - shopNow) / 1000));
  const [npcs, setNpcs] = useState([
    { name: 'Merchant', x: 27, center: 27, cls: 'merchant-npc', label: 'Shop', skin: '#e3bd93' },
    { name: 'Upgrade', x: 35, center: 35, cls: 'upgrade-npc', label: 'Upgrade', skin: '#b77c55' },
    { name: 'Blacksmith', x: 65, center: 65, cls: 'blacksmith-npc', label: 'Shop', skin: '#815538' },
    { name: 'Pets', x: 73, center: 73, cls: 'recruiter-npc', label: 'Eggs & pets', skin: '#d39979' },
  ]);
  const [npcArrival, setNpcArrival] = useState(null);
  const [npcIntro, setNpcIntro] = useState(null);
  const [storyIntro, setStoryIntro] = useState(null);
  const [lilyX, setLilyX] = useState(50);
  const [lastRenTip, setLastRenTip] = useState(null);
  const [notices, setNotices] = useState([]);
  useEffect(() => { if (!notices.length) return; const timer = setTimeout(() => setNotices(previous => previous.slice(1)), 4000); return () => clearTimeout(timer); }, [notices]);
  const [campMiner, setCampMiner] = useState({ x: -5, target: null, pause: 0, moving: false, phase: 'hidden' });
  const [campMiner2, setCampMiner2] = useState({ x: -5, target: null, pause: 0, moving: false, phase: 'hidden' });
  const [caveMiners, setCaveMiners] = useState({});
  const [collectedOres, setCollectedOres] = useState(null);
  useEffect(() => { if (!collectedOres) return; const timer = setTimeout(() => setCollectedOres(null), 900 + collectedOres.ores.length * 90); return () => clearTimeout(timer); }, [collectedOres]);
  const [extraCampMiners, setExtraCampMiners] = useState({});
  const [selectedMiner, setSelectedMiner] = useState('miner');
  const [selectedFarmer, setSelectedFarmer] = useState(0);
  const [farmerMotion, setFarmerMotion] = useState([]);
  const [gusMotion, setGusMotion] = useState(null);
  const [aliceMotion, setAliceMotion] = useState(null);
  const [minerTab, setMinerTab] = useState('this');
  const [minerVisible, setMinerVisible] = useState(false);
  const [minerX, setMinerX] = useState(98);
  const [minerMoving, setMinerMoving] = useState(false);
  const eligibleNpcs = npcs.filter(npc => game.introducedNpcs?.[npc.name] || game.level >= ({ Merchant: 1, Upgrade: 3, Blacksmith: 4, Pets: 5 }[npc.name] || 1));
  const availableNpcs = eligibleNpcs.filter(npc => game.introducedNpcs?.[npc.name] || npcArrival === npc.name);
  const [showDeck, setShowDeck] = useState(false);
  const [deckTab, setDeckTab] = useState('battle');
  const [saveMessage, setSaveMessage] = useState('');
  const [slotMode, setSlotMode] = useState(null);
  const [slotConfirm, setSlotConfirm] = useState(null);
  const [menu, setMenu] = useState(null);
  const storyLock = started && !game.result && ((scene === 'cave' && rockyPassCleared(game) && !game.miner?.recruited && !game.tutorial?.joeIntroduced) || (scene === 'forest' && forestCleared(game) && !game.tutorial?.lilyIntroduced));
  const [workerNow, setWorkerNow] = useState(Date.now);
  const workerClockActive = started && ((['base', 'cave'].includes(scene) && hiredMinerKeys(game).length > 0) || (scene === 'forest' && (game.farmers || []).length > 0) || ['Miner', 'Miners', 'Farmer', 'Farmers'].includes(menu));
  useEffect(() => {
    if (!workerClockActive) return;
    setWorkerNow(Date.now());
    const timer = setInterval(() => setWorkerNow(Date.now()), 125);
    return () => clearInterval(timer);
  }, [workerClockActive]);
  useEffect(() => {
    if (!started || scene !== 'forest' || transitioning || menu || showDeck || showSettings || slotMode) return;
    const timer = setInterval(() => { setFarmerMotion(current => (game.farmers || []).map((_, index) => pauseNearPlayer(current[index], playerPositionRef.current, `farmer-${index}`) || advanceFarmerMotion(current[index], farmerCenter(index)))); setGusMotion(current => pauseNearPlayer(current, playerPositionRef.current, 'gus') || advanceFarmerMotion(current, 56)); }, 100);
    return () => clearInterval(timer);
  }, [started, scene, transitioning, menu, showDeck, showSettings, slotMode, game.farmers?.length]);
  useEffect(() => {
    if (!started || scene !== 'cave' || !game.minerCollectorHired || transitioning || menu || showDeck || showSettings || slotMode) return;
    const timer = setInterval(() => setAliceMotion(current => pauseNearPlayer(current, playerPositionRef.current, 'alice') || advanceFarmerMotion(current, 62)), 100);
    return () => clearInterval(timer);
  }, [started, scene, game.minerCollectorHired, transitioning, menu, showDeck, showSettings, slotMode]);
  const [areaWarning, setAreaWarning] = useState('');
  useEffect(() => {
    if (!areaWarning) return;
    const timer = setTimeout(() => setAreaWarning(''), 3000);
    return () => clearTimeout(timer);
  }, [areaWarning]);
  const [merchantTab, setMerchantTab] = useState('cards');
  const [upgradeTab, setUpgradeTab] = useState('cards');
  const [inventoryTab, setInventoryTab] = useState('items');
  useEffect(() => { if (menu === 'Inventory') setInventoryTab('items'); }, [menu]);
  const [petTab, setPetTab] = useState('buy');
  const [breedSelection, setBreedSelection] = useState([]);
  const [petReveal, setPetReveal] = useState(null);
  const [eggReveal, setEggReveal] = useState(null);
  const [eggPackReveal, setEggPackReveal] = useState(null);
  const [eggPackSale, setEggPackSale] = useState(null);
  const [eggSaleConfirm, setEggSaleConfirm] = useState(false);
  useEffect(() => { if (game.pendingEggPack?.length) setEggPackReveal(current => current || game.eggs.filter(egg => game.pendingEggPack.includes(egg.id))); }, [game.pendingEggPack]);
  const [cardPackBonusEgg, setCardPackBonusEgg] = useState(null);
  const showSkillsIntro = started && game.level >= 5 && !game.skillsIntroduced && ['base', ...ADVENTURE_AREAS].includes(scene) && !npcArrival && !npcIntro && !menu && !showDeck && !showSettings;
  const [petFrame, setPetFrame] = useState(0);
  useEffect(() => { if (!petReveal || petReveal.done) return; const timer = setInterval(() => setPetFrame(value => value + 1), 80); const finish = setTimeout(() => setPetReveal(current => current ? { ...current, done: true } : null), 2200); return () => { clearInterval(timer); clearTimeout(finish); }; }, [petReveal?.done, !!petReveal]);
  const [packSpin, setPackSpin] = useState(null);
  const [packSale, setPackSale] = useState(null);
  const [cardSaleConfirm, setCardSaleConfirm] = useState(null);
  const [packFrame, setPackFrame] = useState(0);
  useEffect(() => { if (!packSpin || packSpin.done) return; const timer = setInterval(() => setPackFrame(value => value + 1), 80); const finish = setTimeout(() => setPackSpin(current => current ? { ...current, done: true } : null), 2200); return () => { clearInterval(timer); clearTimeout(finish); }; }, [packSpin?.done, !!packSpin]);
  useEffect(() => {
    if (menu === 'Merchant') setMerchantTab('cards');
  }, [menu]);
  const [theme, setTheme] = useState(defaultTheme);
  useEffect(() => { try { localStorage.setItem('grimdraw-theme', theme); } catch {} document.body.style.background = theme === 'light' ? '#e6dfd2' : '#101116'; }, [theme]);
  const [playingCard, setPlayingCard] = useState(null);
  const [cardActionStarted, setCardActionStarted] = useState(false);
  const [attackHitIndex, setAttackHitIndex] = useState(0);
  const [settledAttackHits, setSettledAttackHits] = useState({});
  const [coinChange, setCoinChange] = useState(null);
  const previousGold = useRef(game.gold);
  const coinSequence = useRef(0);
  useEffect(() => {
    const difference = game.gold - previousGold.current;
    previousGold.current = game.gold;
    if (difference) setCoinChange({ difference, id: ++coinSequence.current });
  }, [game.gold]);
  useEffect(() => { if (!coinChange) return; const timer = setTimeout(() => setCoinChange(null), 1600); return () => clearTimeout(timer); }, [coinChange]);
  function talkToNpc(name) {
    setGame(previous => ({ ...previous, metNpcs: { ...previous.metNpcs, [name]: true } }));
    setMenu(name);
  }
  function healAtCampfire() {
    setGame(previous => ({ ...previous, health: previous.maxHealth, tutorial: previous.tutorial.campfirePrompt ? { ...previous.tutorial, campfireIntroduced: true } : previous.tutorial }));
  }
  function enterArea(area, fromRight = false) {
    const blocked = areaAccessMessage(game, area);
    if (blocked) { setAreaWarning(blocked); return false; }
    const oldArea = game.worldAreas?.[area];
    const storedArea = area === 'tower' && !oldArea?.towerFloorVersion ? createTowerFloor(1, game.level) : oldArea || { roster: createEnemies(area, game.level), defeatedUntil: {}, rosterVersion: 2 };
    const expanded = expandAreaRoster(area, storedArea, game.level, rockyPassCleared(game));
    const areaData = area === 'tower' ? reenterTowerFloor(expanded) : reenterArea(expanded);
    const nextEnemies = areaEnemiesForGame(game, area, areaData), chestArea = updateChestArea(area, game.chestAreas?.[area]), nextChests = chestArea.chests;
    changeScene(area, () => {
      setGame(previous => ({ ...previous, worldAreas: { ...previous.worldAreas, [area]: areaData }, chestAreas: { ...previous.chestAreas, [area]: chestArea } }));
      setEnemies(nextEnemies); setChests(nextChests); claimedChests.current = new Set();
      setPosition(area === 'cave' || fromRight ? 86 : 6); safeUntil.current = Date.now() + 1500;
    });
    return true;
  }
  function teleportTo(area) {
    if (area === scene) { setMenu(null); return; }
    const blocked = areaAccessMessage(game, area);
    if (blocked) { setAreaWarning(blocked); return; }
    setMenu(null);
    if (area === 'base') { changeScene('base', () => { setPosition(12); safeUntil.current = Date.now() + 1500; }); }
    else enterArea(area);
  }
  useEffect(() => {
    if (!started || scene !== 'tower' || game.worldAreas?.tower?.towerFloorVersion) return;
    const roster = createEnemies('tower', game.level);
    const area = { roster, defeatedUntil: {}, rosterVersion: 2, towerFloorVersion: 1, floor: 1 };
    const chestArea = updateChestArea('tower', null);
    setEnemies(roster); setChests(chestArea.chests);
    setGame(previous => ({ ...previous, worldAreas: { ...previous.worldAreas, tower: area }, chestAreas: { ...previous.chestAreas, tower: chestArea } }));
  }, [started, scene, game.worldAreas?.tower?.towerFloorVersion]);
  function enterNextTowerFloor() {
    if (scene !== 'tower' || enemies.length) return;
    const floor = (game.worldAreas?.tower?.floor || 1) + 1;
    const area = createTowerFloor(floor, game.level);
    const roster = area.roster;
    const chestArea = updateChestArea('tower', null);
    setGame(previous => ({ ...previous, worldAreas: { ...previous.worldAreas, tower: area }, chestAreas: { ...previous.chestAreas, tower: chestArea } }));
    setEnemies(roster); setChests(chestArea.chests); claimedChests.current = new Set();
    setPosition(6); safeUntil.current = Date.now() + 2000;
    setAreaWarning(`Tower · Floor ${floor}`);
  }
  function beginEncounter(enemy) {
    setSettledAttackHits({});
    setWalking(false);
    const companions = enemies.filter(item => item.id !== enemy?.id).sort((a, b) => Math.abs(a.x - enemy.x) - Math.abs(b.x - enemy.x));
    const count = encounterEnemyCount({ ...game, towerEncounter: scene === 'tower', encounterArea: scene }, enemies.length);
    const group = [enemy, ...companions.slice(0, Math.max(0, count - 1))].filter(Boolean).map(item => {
      const stats = makeEnemyStats(item.level || game.level, item.type, scene);
      const health = item.elite ? Math.ceil(stats.enemyMaxHealth * 1.4) : stats.enemyMaxHealth;
      return { ...stats, enemyHealth: health, enemyMaxHealth: health, enemyAppearance: { ...item, area: scene }, weakTurns: 0, stunTurns: 0, burn: [], poison: [], lightning: [], enemyHit: 0, enemyDamage: 0 };
    });
    if (!group.length) return;
    setGame(previous => startPlayerTurn(projectEnemy({ ...previous, block: 0, worldAreas: previous.worldAreas?.[scene] ? previous.worldAreas : { ...previous.worldAreas, [scene]: { roster: enemies, defeatedUntil: {} } }, tutorial: { ...previous.tutorial, battled: true }, energy: 3 + randomizedRound(relicStrength(previous, 'battery')) + (previous.skills?.energy || 0), parry: 0, focused: false, shadowTurns: 0, shadowUsed: false, beastUsed: false, beastBlock: 0, elasticBonus: 0, elasticAttacks: 0, shadowAttacks: [], ...freshBattleDeck(previous), battleEnemies: group, targetEnemy: 0, enemyTurnIndex: 0 }, group[0])));
    changeScene('encounter');
  }
  useEffect(() => {
    if (!started || transitioning || storyLock || npcArrival || showSkillsIntro || !['base', ...ADVENTURE_AREAS].includes(scene) || menu || showDeck || showSettings || slotMode) return;
    function move(event) {
      if (event.key.toLowerCase() === 't' && !event.repeat && scene === 'base') {
        const nearest = availableNpcs.reduce((best, npc) => !best || Math.abs(position - npc.x) < Math.abs(position - best.x) ? npc : best, null);
        if (nearest?.name === 'Merchant' && Math.abs(position - nearest.x) <= 4) { event.preventDefault(); setMenu('Ren'); return; }
      }
      if (event.key.toLowerCase() === 'f' && !event.repeat) {
        if (scene === 'base' && nearTent(position)) { event.preventDefault(); saveAtTent(); return; }
        const miner = nearbyMinerWithOres({ game, scene, position, caveMiners, campMiner, campMiner2, extraCampMiners });
        if (miner) { event.preventDefault(); if (storageUsed(game) >= game.bagCapacity) setAreaWarning('Inventory full — free a slot before collecting ores.'); else collectOres(miner.key); return; }
      }
      const key = Object.keys(controls).find(action => controls[action] === event.key.toLowerCase());
      if (!key) return;
      event.preventDefault();
      if (key === 'shift') movementKeys.current.shift = true;
      if (key === 'a' || key === 'd') {
        movementKeys.current[key] = true;
        setWalking(true);
        setFacing(key === 'a' ? 'left' : 'right');
      }
      if (key === 'w' && !event.repeat && !jumpInProgress.current) { jumpInProgress.current = true; setJumping(true); }
      if (key === 's') setCrouching(true);
      if (key === 'e' && !event.repeat) {
        if (scene === 'tower' && position >= 90 && enemies.length === 0) { enterNextTowerFloor(); return; }
        if (scene === 'base' && position >= 89) { enterArea('field'); }
        else if (scene === 'base' && position <= 5) { enterArea('cave'); }
        else if (scene === 'base' && nearTent(position)) { setMenu('Quests'); }
        else if (scene === 'base' && Object.entries(extraCampMiners).some(([key, worker]) => worker.phase === 'waiting' && Math.abs(position - worker.x) <= 4 && getMiner(game, key)?.ores.length >= minerCapacity(getMiner(game, key)))) { const [key] = Object.entries(extraCampMiners).filter(([id, worker]) => worker.phase === 'waiting' && Math.abs(position - worker.x) <= 4 && getMiner(game, id)?.ores.length >= minerCapacity(getMiner(game, id))).sort((a, b) => Math.abs(position - a[1].x) - Math.abs(position - b[1].x))[0]; openMiner(key); }
        else if (scene === 'base' && game.miner2?.recruited && game.miner2.ores.length >= minerCapacity(game.miner2) && campMiner2.phase === 'waiting' && Math.abs(position - campMiner2.x) <= 4) { openMiner('miner2'); }
        else if (scene === 'base' && game.miner?.recruited && game.miner.ores.length >= minerCapacity(game.miner) && campMiner.phase === 'waiting' && Math.abs(position - campMiner.x) <= 4) { openMiner('miner'); }
        else if (scene === 'base' && Math.abs(position - 53) <= 4) { healAtCampfire(); }
        else if (scene === 'base') { const npc = availableNpcs.reduce((best, item) => !best || Math.abs(position - item.x) < Math.abs(position - best.x) ? item : best, null); if (npc && Math.abs(position - npc.x) <= 4) talkToNpc(npc.name); }
        else if (ADVENTURE_AREAS.includes(scene)) { if (scene === 'cave' && game.minerCollectorHired && Math.abs(position - (aliceMotion?.x ?? 62)) <= 4) { setMenu('Alice'); return; } if (scene === 'forest' && forestCleared(game)) { const nearest = (game.farmers || []).map((_, index) => ({ index, x: farmerMotion[index]?.x ?? farmerCenter(index) })).reduce((best, farmer) => !best || Math.abs(position - farmer.x) < Math.abs(position - best.x) ? farmer : best, null); if (game.collectorHired && Math.abs(position - (gusMotion?.x ?? 56)) <= 4 && Math.abs(position - (gusMotion?.x ?? 56)) < Math.min(Math.abs(position - lilyX), nearest ? Math.abs(position - nearest.x) : Infinity)) { setMenu('Gus'); return; } if (nearest && Math.abs(position - nearest.x) <= 4 && Math.abs(position - nearest.x) < Math.abs(position - lilyX)) { openFarmer(nearest.index); return; } if (Math.abs(position - lilyX) <= 5) { setMenu('Lily'); return; } } const chest = chests.find(item => !item.opened && Math.abs(position - item.x) <= 5 && enemiesGuarding(item, enemies, scene) === 0); const enemy = enemies.find(item => Math.abs(position - item.x) <= 8); if (scene === 'cave' && caveWorkers.some(worker => Math.abs(position - worker.x) <= 5)) { const nearest = caveWorkers.reduce((best, worker) => !best || Math.abs(position - worker.x) < Math.abs(position - best.x) ? worker : best, null); openMiner(nearest.key); } else if (scene === 'cave' && minerVisible && !minerMoving && Math.abs(position - minerX) <= 5) openMiner('miner'); else if (chest) openChest(chest); else if (enemy) beginEncounter(enemy); }
      }
    }
    const release = event => { const key = Object.keys(controls).find(action => controls[action] === event.key.toLowerCase()); if (key === 's') setCrouching(false); if (key === 'shift') movementKeys.current.shift = false; if (key === 'a' || key === 'd') { movementKeys.current[key] = false; setWalking(movementKeys.current.a || movementKeys.current.d); } };
    window.addEventListener('keydown', move); window.addEventListener('keyup', release);
    return () => { window.removeEventListener('keydown', move); window.removeEventListener('keyup', release); };
  }, [started, transitioning, scene, position, enemies, chests, npcs, storyLock, lilyX, menu, showDeck, showSettings, slotMode, gusMotion, aliceMotion, game.collectorHired, game.minerCollectorHired, game.level, npcArrival, game.tutorial.deckOpened, game.tutorial.merchant, game.tutorial.bought, controls, minerVisible, minerMoving, minerX, campMiner.x, campMiner.phase, campMiner2.x, campMiner2.phase, caveMiners, extraCampMiners, game.miner, game.miner2, game.extraMiners, game.farmers, farmerMotion, showSkillsIntro, collectedOres]);
  useEffect(() => {
    if (!started || transitioning || storyLock || npcArrival || showSkillsIntro || !['base', ...ADVENTURE_AREAS].includes(scene) || menu || showDeck || showSettings || slotMode) {
      movementKeys.current = { a: false, d: false, shift: false };
      setWalking(false);
      return;
    }
    let frame, last;
    function step(time) {
      const elapsed = last === undefined ? 0 : Math.min(time - last, 50);
      last = time;
      const direction = Number(movementKeys.current.d) - Number(movementKeys.current.a);
      if (direction) setPosition(current => Math.max(3, Math.min(91, current + direction * elapsed * (movementKeys.current.shift ? .034 : .02))));
      frame = requestAnimationFrame(step);
    }
    frame = requestAnimationFrame(step);
    const clearKeys = () => { movementKeys.current = { a: false, d: false, shift: false }; setWalking(false); };
    window.addEventListener('blur', clearKeys);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('blur', clearKeys); };
  }, [started, transitioning, scene, menu, showDeck, showSettings, slotMode, npcArrival, showSkillsIntro, collectedOres, storyLock]);
  useEffect(() => {
    if (!started || transitioning || menu || showDeck || showSettings || slotMode || npcArrival || showSkillsIntro) return;
    const goingRight = position >= 89 && movementKeys.current.d;
    const goingLeft = position <= 5 && movementKeys.current.a && scene !== 'base';
    if (!goingRight && !goingLeft) return;
    const destination = areaNeighbor(scene, goingRight ? 'right' : 'left');
    if (!destination) return;
    if (destination === 'base') { changeScene('base', () => { setPosition(scene === 'cave' ? 6 : 86); safeUntil.current = Date.now() + 1500; }); }
    else enterArea(destination, goingLeft);
  }, [scene, started, transitioning, position, menu, showDeck, showSettings, slotMode, npcArrival, game.level, game.tutorial, showSkillsIntro]);
  useEffect(() => {
    if (!started || transitioning || npcArrival || scene !== 'base' || menu || showDeck || showSettings || slotMode) return;
    const timer = setInterval(() => setNpcs(current => current.map(npc => {
      const nearbyNpc = pauseNearPlayer(npc, playerPositionRef.current, npc.name);
      if (nearbyNpc) return nearbyNpc;
      if (npc.name === 'Merchant' && !(game.tutorial?.explored || game.tutorial?.skipped || game.tutorial?.completed || game.tutorial?.overviewSeen)) return { ...npc, moving: false, direction: playerPositionRef.current < npc.x ? 'left' : 'right' };
      if ((npc.pause || 0) > 0) return { ...npc, pause: npc.pause - 1, moving: false };
      if (npc.target == null || Math.abs(npc.target - npc.x) < .03) {
        return { ...npc, target: npc.center + (Math.random() - .5) * 5, speed: .035 + Math.random() * .105, pause: 5 + Math.floor(Math.random() * 16), moving: false };
      }
      const distance = npc.target - npc.x;
      const step = Math.sign(distance) * Math.min(Math.abs(distance), npc.speed || .06);
      return { ...npc, x: npc.x + step, moving: true, direction: step < 0 ? 'left' : 'right' };
    })), 100);
    return () => { clearInterval(timer); setNpcs(current => current.some(npc => npc.moving) ? current.map(npc => ({ ...npc, moving: false })) : current); };
  }, [started, transitioning, scene, menu, showDeck, showSettings, slotMode, npcArrival, game.tutorial]);
  const minerRecruited = !!game.miner?.recruited;
  const minerFull = !game.minerCollectorHired && minerRecruited && game.miner.ores.length >= minerCapacity(game.miner);
  useEffect(() => {
    setCampMiner(current => {
      if (!started || scene !== 'base') return current.phase === 'hidden' ? current : { ...current, phase: 'hidden', moving: false };
      if (minerFull && (current.phase === 'hidden' || current.phase === 'leaving')) return { ...current, x: current.phase === 'hidden' ? -5 : current.x, phase: 'entering', moving: true };
      if (!minerFull && (current.phase === 'entering' || current.phase === 'waiting')) return { ...current, phase: 'leaving', moving: true };
      return current;
    });
  }, [started, scene, minerFull]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'base' || campMiner.phase === 'hidden' || menu || showDeck || showSettings || slotMode || npcArrival) return;
    const timer = setInterval(() => setCampMiner(current => pauseNearPlayer(current, playerPositionRef.current, 'camp-miner') || advanceCampMiner(current)), 100);
    return () => clearInterval(timer);
  }, [started, transitioning, scene, campMiner.phase, menu, showDeck, showSettings, slotMode, npcArrival]);
  const miner2Full = !game.minerCollectorHired && !!game.miner2?.recruited && game.miner2.ores.length >= minerCapacity(game.miner2);
  useEffect(() => {
    setCampMiner2(current => {
      if (!started || scene !== 'base') return current.phase === 'hidden' ? current : { ...current, phase: 'hidden', moving: false };
      if (miner2Full && (current.phase === 'hidden' || current.phase === 'leaving')) return { ...current, x: current.phase === 'hidden' ? -5 : current.x, phase: 'entering', moving: true };
      if (!miner2Full && (current.phase === 'entering' || current.phase === 'waiting')) return { ...current, phase: 'leaving', moving: true };
      return current;
    });
  }, [started, scene, miner2Full]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'base' || campMiner2.phase === 'hidden' || menu || showDeck || showSettings || slotMode || npcArrival) return;
    const timer = setInterval(() => setCampMiner2(current => pauseNearPlayer(current, playerPositionRef.current, 'camp-miner2') || advanceCampMiner(current, 9)), 100);
    return () => clearInterval(timer);
  }, [started, transitioning, scene, campMiner2.phase, menu, showDeck, showSettings, slotMode, npcArrival]);
  const hiredKeys = hiredMinerKeys(game);
  const hiredKeySignature = hiredKeys.join(',');
  useEffect(() => {
    if (!started || scene !== 'cave') { setCaveMiners({}); return; }
    if (transitioning || menu || showDeck || showSettings || slotMode) return;
    const timer = setInterval(() => setCaveMiners(current => {
      const next = { ...current };
      for (const key of hiredKeySignature ? hiredKeySignature.split(',') : []) {
        const miner = getMiner(game, key);
        const full = miner.ores.length >= minerCapacity(miner);
        next[key] = pauseNearPlayer(next[key], playerPositionRef.current, `cave-${key}`) || advanceCaveMiner(next[key], full, minerHome(key));
      }
      return next;
    }), 100);
    return () => clearInterval(timer);
  }, [started, transitioning, scene, menu, showDeck, showSettings, slotMode, collectedOres, hiredKeySignature, game.miner, game.miner2, game.extraMiners]);
  useEffect(() => {
    if (!started || scene !== 'base') { setExtraCampMiners({}); return; }
    const timer = setInterval(() => setExtraCampMiners(current => {
      const next = { ...current };
      for (const [key, worker] of Object.entries(game.extraMiners || {})) {
        if (!worker.recruited) continue;
        const full = !game.minerCollectorHired && worker.ores.length >= minerCapacity(worker);
        let state = next[key] || { x: -5, target: null, pause: 0, moving: false, phase: 'hidden' };
        if (full && (state.phase === 'hidden' || state.phase === 'leaving')) state = { ...state, x: state.phase === 'hidden' ? -5 : state.x, phase: 'entering', moving: true };
        if (!full && (state.phase === 'entering' || state.phase === 'waiting')) state = { ...state, phase: 'leaving', moving: true };
        const center = [28, 35, 22, 40, 30, 24][(minerNumber(key) - 3) % 6];
        next[key] = !transitioning && !menu && !showDeck && !showSettings && !npcArrival ? (pauseNearPlayer(state, playerPositionRef.current, `camp-${key}`) || advanceCampMiner(state, center)) : state;
      }
      return next;
    }), 100);
    return () => clearInterval(timer);
  }, [started, scene, transitioning, menu, showDeck, showSettings, slotMode, npcArrival, game.extraMiners, game.minerCollectorHired]);
  const caveWorkers = hiredKeys.filter(key => { const worker = getMiner(game, key); return worker.ores.length < minerCapacity(worker); }).map(key => ({ key, x: caveMiners[key]?.x ?? minerHome(key) }));
  const rockyCleared = rockyPassCleared(game) || ((game.worldAreas?.cave?.roster?.length || 0) > 0 && enemies.length === 0);
  useEffect(() => {
    if (!started || game.result || minerLocation(game.miner, scene, rockyCleared) !== 'cave') {
      setMinerVisible(false); setMinerX(98); setMinerMoving(false); return;
    }
    if (minerRecruited) { setMinerVisible(true); setMinerX(50); setMinerMoving(false); return; }
    setMinerVisible(true); setMinerX(98); setMinerMoving(true);
    const target = game.tutorial?.joeIntroduced ? 50 : Math.max(5, Math.min(91, playerPositionRef.current + (playerPositionRef.current > 84 ? -4 : 4)));
    const begin = setTimeout(() => setMinerX(target), 50);
    const finish = setTimeout(() => { setMinerMoving(false); if (!game.tutorial?.joeIntroduced) setStoryIntro('Joe'); }, 4050);
    return () => { clearTimeout(begin); clearTimeout(finish); };
  }, [started, scene, game.result, rockyCleared, minerRecruited, minerFull]);
  useEffect(() => {
    if (!started || scene !== 'forest' || game.result || transitioning || !forestCleared(game) || game.tutorial?.lilyIntroduced) return;
    setLilyX(Math.max(5, Math.min(91, playerPositionRef.current + (playerPositionRef.current > 84 ? -4 : 4))));
    const timer = setTimeout(() => setStoryIntro('Lily'), 1800);
    return () => clearTimeout(timer);
  }, [started, scene, game.result, transitioning, game.questProgress?.forest_clear, game.questClaimed?.forest_clear, game.tutorial?.lilyIntroduced]);
  useEffect(() => {
    if (!started || scene !== 'base' || npcArrival || showSkillsIntro || menu || showDeck || showSettings || slotMode) return;
    const newcomer = eligibleNpcs.find(npc => !game.introducedNpcs?.[npc.name]);
    if (newcomer) { setNpcs(current => current.map(npc => npc.name === newcomer.name ? { ...npc, x: Math.min(91, Math.max(5, playerPositionRef.current + (playerPositionRef.current > 84 ? -5 : 5))), moving: false } : npc)); setNpcArrival(newcomer.name); }
  }, [started, scene, npcArrival, menu, showDeck, showSettings, slotMode, game.level, game.introducedNpcs, showSkillsIntro]);
  useEffect(() => {
    if (!npcArrival || scene !== 'base' || showSettings) return;
    const timer = setTimeout(() => {
      setGame(previous => ({ ...previous, introducedNpcs: { ...previous.introducedNpcs, [npcArrival]: true }, metNpcs: { ...previous.metNpcs, [npcArrival]: true } }));
      setNpcIntro(npcArrival);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 3000);
    return () => clearTimeout(timer);
  }, [npcArrival, scene, showSettings]);
  useEffect(() => {
    if (!started || game.tutorial?.skipped || game.tutorial?.overviewSeen || game.tutorial?.completed) return;
    const updates = {};
    if (scene === 'base' && game.tutorial.won && !game.tutorial.campfireIntroduced) { if (game.health >= game.maxHealth) updates.campfireIntroduced = true; else updates.campfirePrompt = true; }
    if (showDeck) updates.deckOpened = true;
    if (menu === 'Merchant') updates.merchant = true;
    if (ADVENTURE_AREAS.includes(scene) || scene === 'encounter') updates.explored = true;
    if (game.result === 'You win!') updates.won = true;
    if (Object.keys(updates).some(key => !game.tutorial[key])) setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, ...updates } }));
  }, [started, scene, menu, showDeck, game.result, game.tutorial, game.health, game.maxHealth]);
  useEffect(() => {
    if (!started || transitioning || !ADVENTURE_AREAS.includes(scene) || menu || showDeck || showSettings || slotMode) return;
    const timer = setInterval(() => setEnemies(current => {
      const mobile = current.filter(enemy => scene !== 'cave' || enemy.type !== 'golem');
      const closest = mobile.reduce((best, enemy) => !best || Math.abs(enemy.x - position) < Math.abs(best.x - position) ? enemy : best, null);
      return current.map(enemy => moveAreaEnemy(enemy, { area: scene, playerX: position, closestId: closest?.id, canChase: Date.now() >= safeUntil.current })); }), 100);
    return () => clearInterval(timer);
  }, [started, transitioning, scene, position, menu, showDeck, showSettings, slotMode]);
  useEffect(() => {
    if (!started || transitioning || !ADVENTURE_AREAS.includes(scene) || menu || showDeck || showSettings || slotMode || Date.now() < safeUntil.current) return;
    const enemy = enemies.find(item => Math.abs(position - item.x) <= 3);
    if (enemy) beginEncounter(enemy);
  }, [started, transitioning, scene, position, enemies, menu, showDeck, showSettings, slotMode]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'encounter') return;
    const timer = setTimeout(() => changeScene('battle'), 1500);
    return () => clearTimeout(timer);
  }, [started, transitioning, scene]);
  useEffect(() => {
    if (!playingCard) { setCardActionStarted(false); return; }
    setCardActionStarted(true);
    const hitTimers = attackHitSchedule(playingCard).slice(1).map((offset, index) => setTimeout(() => setAttackHitIndex(index + 1), offset));
    const timer = setTimeout(() => { resolveCard(playingCard); setPlayingCard(null); }, attackAnimationDuration(playingCard));
    return () => { hitTimers.forEach(clearTimeout); clearTimeout(timer); };
  }, [playingCard]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'pet-block' || game.result) return;
    const timer = setTimeout(() => setGame(previous => finishPetBlock(previous)), 850);
    return () => clearTimeout(timer);
  }, [started, transitioning, scene, game.phase, game.result, game.petCue?.sequence]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'pet-attack' || game.result) return;
    const timer = setTimeout(() => setGame(previous => resolvePetAttack(previous)), 800);
    return () => clearTimeout(timer);
  }, [started, transitioning, scene, game.phase, game.result, game.petCue?.sequence]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'shadow-attack' || game.result) return;
    const timer = setTimeout(() => setGame(previous => resolveShadowAttack(previous)), 650);
    return () => clearTimeout(timer);
  }, [started, transitioning, scene, game.phase, game.result, game.shadowCue]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'enemy' || game.result) return;
    const timer = setTimeout(() => setGame(previous => resolveEnemyTurn(previous)), game.enemyAttackStep ? 650 : 1500);
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, game.result, scene, game.enemyAttackStep, game.enemyTurnIndex]);
  // Resume battles saved during the former passive XP animation.
  useEffect(() => {
    if (scene === 'battle' && game.phase === 'pet-xp') setGame(previous => previous.phase === 'pet-xp' ? { ...previous, phase: 'finished', result: 'You win!', petCue: null, petXpQueue: [] } : previous);
  }, [scene, game.phase]);
  useEffect(() => {
    if (!started || scene !== 'battle' || game.phase !== 'pet-victory') return;
    const timer = setTimeout(() => setGame(previous => previous.phase === 'pet-victory' ? { ...previous, result: 'You win!', phase: 'finished' } : previous), 900);
    return () => clearTimeout(timer);
  }, [started, scene, game.phase]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'impact') return;
    const timer = setTimeout(() => setGame(previous => previous.phase !== 'impact' ? previous : previous.health <= 0 ? defeatPlayer(previous) : advanceEnemyQueue(previous)), 1100);
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, scene]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'drawing' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'drawing' || previous.result) return previous;
      return startPlayerTurn(refreshGroupIntents({ ...previous, energy: 3 + randomizedRound(relicStrength(previous, 'battery')) + (previous.skills?.energy || 0) + (previous.beastUsed ? 1 : 0) }));
    }), 900);
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, game.result, scene]);
  function playCard(card) {
    if (!playingCard && game.phase === 'player' && !game.result && game.energy >= cardCost(card) && !((card.role === 'shadow_duo' && game.shadowUsed) || (card.role === 'beast_tails' && game.beastUsed))) {
      setSettledAttackHits(previous => prepareSettledHits(previous, game, card)); setAttackHitIndex(0); setPlayingCard(card);
    }
  }
  function resolveCard(card) {
    setGame(previous => resolveBattleCard(previous, card));
  }
  useEffect(() => {
    if (!started || scene !== 'battle' || playingCard || game.result || game.phase !== 'player' || menu || showDeck || showSettings || slotMode || game.hand.some(card => cardCost(card) <= game.energy && !((card.role === 'shadow_duo' && game.shadowUsed) || (card.role === 'beast_tails' && game.beastUsed)))) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.result || previous.phase !== 'player' || previous.hand.some(card => cardCost(card) <= previous.energy && !((card.role === 'shadow_duo' && previous.shadowUsed) || (card.role === 'beast_tails' && previous.beastUsed)))) return previous;
      return startPetAttack({ ...previous, discard: [...previous.discard, ...previous.hand], hand: [] });
    }), 500);
    return () => clearTimeout(timer);
  }, [started, scene, playingCard, game.result, game.phase, game.energy, game.hand, menu, showDeck, showSettings, slotMode]);
  function upgradeCard(id) {
    setGame(previous => {
      const selected = previous.cards.find(card => card.id === id);
      if (!selected || cardLevel(selected) >= 20 || cardRarity(selected) === 'common' || ['other', 'shadow_duo'].includes(selected.role) || previous.gold < cardUpgradeCost(selected) || playingCard || (previous.phase !== 'player' && !previous.result)) return previous;
      const update = cards => cards.map(card => card.id === id ? { ...card, value: upgradeValue(card), ...(card.role === 'rubber_barrage' ? { hits: (card.hits ?? 4) + 1 } : {}), level: cardLevel(selected) + 1 } : card);
      return { ...previous, gold: previous.gold - cardUpgradeCost(selected), cards: update(previous.cards), hand: update(previous.hand), draw: update(previous.draw), discard: update(previous.discard) };
    });
  }
  function buyCard(item) {
    if (!merchantCardAllowed(item) || game.gold < merchantCardPrice(item, game) || !visibleStock.some(card => card.stockId === item.stockId)) return;
    setStock(previous => removeMerchantStock(previous, item));
    setGame(previous => purchaseMerchantCard(previous, item));
  }
  function sellCard(id, confirmed = false) {
    const card = game.cards.find(item => item.id === id);
    if (!card || game.cards.length <= 1) return;
    if (!confirmed && needsCardSaleConfirmation([card])) { setCardSaleConfirm({ kind: 'deck', ids: [id], cards: [card] }); return; }
    setGame(previous => {
      if (previous.cards.length <= 1 || !previous.cards.some(card => card.id === id)) return previous;
      const without = cards => cards.filter(card => card.id !== id);
      return { ...previous, gold: previous.gold + cardSellPrice(previous.cards.find(card => card.id === id)), cards: without(previous.cards), hand: without(previous.hand), draw: without(previous.draw), discard: without(previous.discard) };
    });
  }
  function finishCardPack() {
    setPackSale(null);
    setPackSpin(null);
    if (cardPackBonusEgg) { setEggReveal(cardPackBonusEgg); setCardPackBonusEgg(null); }
  }
  function sellPackCards(ids, confirmed = false, exitAfter = false) {
    const cards = (game.pendingPack || []).filter(card => ids.includes(card.id));
    if (!cards.length) return;
    if (!confirmed && needsPackSaleConfirmation(cards)) { setCardSaleConfirm({ kind: 'pack', ids, cards, exitAfter }); return; }
    if (exitAfter) setPackSale({ cards, index: 0 });
    else setGame(previous => resolvePackCards(previous, ids, 'sell'));
  }
  function confirmCardSale() {
    if (!cardSaleConfirm) return;
    if (cardSaleConfirm.kind === 'deck') sellCard(cardSaleConfirm.ids[0], true);
    else sellPackCards(cardSaleConfirm.ids, true, cardSaleConfirm.exitAfter);
    setCardSaleConfirm(null);
  }
  function finishEggPack() { setEggPackSale(null); setEggPackReveal(null); }
  function sellRemainingEggs(confirmed = false) {
    const eggs = (eggPackReveal || []).filter(egg => (game.pendingEggPack || []).includes(egg.id));
    if (!eggs.length) { finishEggPack(); return; }
    if (!confirmed && eggs.some(egg => normalizeEgg(egg) === 'legendary')) { setEggSaleConfirm(true); return; }
    setEggPackSale({ eggs, index: 0 });
  }
  function advanceEggPackSale(id) {
    if (!eggPackSale || eggPackSale.eggs[eggPackSale.index]?.id !== id) return;
    if (eggPackSale.index + 1 >= eggPackSale.eggs.length) finishEggPack();
    else setEggPackSale(current => current?.eggs[current.index]?.id === id ? { ...current, index: current.index + 1 } : current);
  }
  useEffect(() => {
    if (!eggPackSale) return;
    const egg = eggPackSale.eggs[eggPackSale.index];
    if (!egg) { finishEggPack(); return; }
    setGame(previous => resolveEggPackItem(previous, egg.id, 'sell'));
    const timer = setTimeout(() => advanceEggPackSale(egg.id), 700);
    return () => clearTimeout(timer);
  }, [eggPackSale]);
  function buyEgg(id, slot) { setGame(previous => purchaseEgg(previous, id, Date.now(), Math.random, slot)); }
  function buyEggPack() { setGame(previous => purchaseEggPack(previous)); }
  function hatchEgg(index, allowEarly = false) {
    const egg = game.eggs[index];
    if (hatchFailure(game, egg, Date.now(), allowEarly) || petReveal) return;
    const pet = { ...rollPet(egg), xp: 0, potentialBonus: 15 + Math.floor(Math.random() * 21), instanceId: `pet-${Date.now()}-${Math.random().toString(36).slice(2, 10)}` };
    setGame(previous => {
      if (previous.eggs[index] !== egg || hatchFailure(previous, egg, Date.now(), allowEarly)) return previous;
      const cost = earlyHatchCost(egg);
      const shouldEquip = !equippedPetIndexes(previous).some(value => value != null); const activePets = Array.isArray(previous.activePets) && shouldEquip ? [previous.pets.length, ...previous.activePets.slice(1)] : previous.activePets;
      return { ...previous, gold: previous.gold - cost, eggs: previous.eggs.filter((_, i) => i !== index), pets: [...previous.pets, pet], activePet: shouldEquip ? previous.pets.length : previous.activePet, activePets };
    });
    setPetFrame(0); setPetReveal({ pet, candidates: typeof egg === 'object' && egg.parents ? egg.parents : petCatalog, done: false });
  }
  function breedPets() {
    if (breedSelection.length !== 2 || breedSelection[0] === breedSelection[1]) return;
    const [first, second] = breedSelection.map(index => game.pets[index]);
    if (!canBreedTogether(first, second) || game.gold < shopPrice(game, breedCost([first, second])) || storageUsed(game) >= game.bagCapacity) return;
    const egg = breedEgg(first, second);
    const next = breedPetsInGame(game, breedSelection, egg);
    if (next === game) return;
    const obtained = next.eggs[next.eggs.length - 1], indexes = [...breedSelection], cost = shopPrice(game, breedCost([first, second]));
    setGame(previous => previous.pets[indexes[0]] !== first || previous.pets[indexes[1]] !== second || !canBreedTogether(first, second) || previous.gold < cost || storageUsed(previous) >= previous.bagCapacity ? previous : { ...previous, gold: previous.gold - cost, eggs: [...previous.eggs, obtained], pets: previous.pets.map((pet, index) => indexes.includes(index) ? { ...pet, bred: true } : pet) });
    setEggReveal(obtained); setBreedSelection([]);
  }
  function sellPet(index) {
    setGame(previous => sellPetFromGame(previous, index));
    setBreedSelection([]);
  }
  function sellEgg(index) {
    setGame(previous => sellEggFromGame(previous, index));
  }
  function buyPack(type = 'standard') {
    if (game.gold < shopPrice(game, PACKS[type].price) || packSpin || game.pendingPack?.length) return;
    const cards = createCardPack(type);
    const bonusEgg = cardPackHasMythicalEgg() ? makeEgg('mythical') : null;
    setGame(previous => { const result = addPackToGame(previous, cards, type); return result === previous || !bonusEgg ? result : { ...result, eggs: [...result.eggs, bonusEgg] }; });
    setCardPackBonusEgg(bonusEgg);
    setPackFrame(0); setPackSpin({ cards, done: false });
  }
  function advancePackSale(id) {
    if (!packSale || packSale.cards[packSale.index]?.id !== id) return;
    if (packSale.index + 1 >= packSale.cards.length) finishCardPack();
    else setPackSale(current => current?.cards[current.index]?.id === id ? { ...current, index: current.index + 1 } : current);
  }
  useEffect(() => {
    if (!packSale) return;
    const card = packSale.cards[packSale.index];
    if (!card) { finishCardPack(); return; }
    // Credit this card once, then wait for its fade to finish before moving on.
    setGame(previous => resolvePackCards(previous, [card.id], 'sell'));
    // Fall back if animations are interrupted or unavailable.
    const timer = setTimeout(() => advancePackSale(card.id), 700);
    return () => clearTimeout(timer);
  }, [packSale]);
  function learnSkill(id) {
    setGame(previous => learnSkillInGame(previous, id));
  }
  function claimQuest(id) {
    setGame(previous => claimQuestInGame(previous, id));
  }
  function toggleGear(id) {
    if (scene === 'battle') return;
    setGame(previous => equipGearInGame(previous, id));
  }
  function closeDeck() {
    setShowDeck(false);
    setGame(previous => previous.tutorial?.skipped || previous.tutorial?.deckClosed ? previous : { ...previous, tutorial: { ...previous.tutorial, deckOpened: true, deckClosed: true } });
  }
  function saveAtTent() {
    try {
      const snapshot = autosaveSnapshot.current;
      const savedGame = snapshot.game.tutorial?.won ? { ...snapshot.game, tutorial: { ...snapshot.game.tutorial, saveGuideSeen: true } } : snapshot.game;
      localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ ...snapshot, game: savedGame, savedAt: Date.now() }));
      if (savedGame !== snapshot.game) setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, saveGuideSeen: true } }));
      setSlotRevision(value => value + 1); setAreaWarning('Game saved.');
    } catch { setAreaWarning('Could not save: browser storage is unavailable.'); }
  }
  function openSlots(mode) {
    setSaveMessage('');
    setSlotConfirm(null);
    setSlotMode(mode);
  }
  function saveProgress(slot) {
    try {
      const savedGame = game.tutorial.won && scene === 'base' ? { ...game, tutorial: { ...game.tutorial, saveGuideSeen: true } } : game;
      localStorage.setItem(slotKey(slot), JSON.stringify({ version: 1, savedAt: Date.now(), game: savedGame, scene, position, world: { enemies, chests, shop: { stock, refreshAt: shopRefreshAt } } }));
      if (savedGame !== game) setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, saveGuideSeen: true } }));
      setSaveMessage(`Saved to slot ${slot}.`);
      setSlotRevision(value => value + 1);
      setSlotConfirm(null);
      return true;
    } catch { setSaveMessage('Could not save: browser storage is unavailable.'); return false; }
  }
  function deleteSlot(slot) {
    try {
      if (slot === 'auto') {
        localStorage.removeItem(AUTOSAVE_KEY);
        if (!started) { setSaved(null); setGame(newGame()); setScene('base'); setPosition(12); }
      } else {
        localStorage.removeItem(slotKey(slot));
        if (slot === 1) localStorage.removeItem(SAVE_KEY);
      }
      setSlotRevision(value => value + 1);
      setSlotConfirm(null);
      setSaveMessage(slot === 'auto' ? 'Autosave deleted. It will be recreated at the next autosave.' : `Slot ${slot} deleted.`);
    } catch { setSaveMessage('Could not delete the save.'); }
  }
  function restoreProgress(savedGame) {
    if (!savedGame) { setSaveMessage('No manual save found in this browser.'); return false; }
    setPlayingCard(null);
    const loadedGame = migrateGame(savedGame.game);
    if (!(savedGame.world?.shop?.refreshAt > Date.now())) loadedGame.specialStock = rollSpecialStock();
    const savedArea = ADVENTURE_AREAS.includes(savedGame.scene) ? savedGame.scene : savedGame.game.enemyAppearance?.area;
    if (savedArea && !loadedGame.worldAreas[savedArea] && Array.isArray(savedGame.world?.enemies)) loadedGame.worldAreas = { ...loadedGame.worldAreas, [savedArea]: { roster: savedGame.world.enemies, defeatedUntil: {} } };
    collectorTotals.current = { miners: loadedGame.minerCollectorGold || 0, farmers: loadedGame.collectorGold || 0 };
    setCollectorCues({});
    previousGold.current = loadedGame.gold;
    setCoinChange(null);
    setGame(loadedGame);
    setPackSpin(loadedGame.pendingPack?.length ? { cards: loadedGame.pendingPack, done: true } : null);
    setEggPackReveal(loadedGame.pendingEggPack?.length ? loadedGame.eggs.filter(egg => loadedGame.pendingEggPack.includes(egg.id)) : null);
    setCardSaleConfirm(null);
    setScene(savedGame.scene === 'house' ? 'base' : savedGame.scene);
    setPosition(typeof savedGame.position === 'number' ? Math.max(3, Math.min(91, savedGame.position)) : 12);
    const restoredEnemies = Array.isArray(savedGame.world?.enemies) ? savedGame.world.enemies : createEnemies();
    const restoredChests = Array.isArray(savedGame.world?.chests) ? savedGame.world.chests : createChests();
    setEnemies(((savedGame.scene === 'cave' && rockyPassCleared(loadedGame)) || (savedGame.scene === 'forest' && forestCleared(loadedGame))) ? [] : restoredEnemies);
    setChests(restoredChests);
    const restoredShop = savedGame.world?.shop;
    if (Array.isArray(restoredShop?.stock) && restoredShop.refreshAt > Date.now()) {
      setStock(restoreMerchantStock(restoredShop.stock));
      setShopRefreshAt(restoredShop.refreshAt);
    } else {
      setStock(rollMerchantStock());
      setShopRefreshAt(Date.now() + 180000);
    }
    claimedChests.current = new Set(restoredChests.filter(chest => chest.opened).map(chest => chest.id));
    setMenu(null);
    setShowDeck(false);
    safeUntil.current = Date.now() + 3000;
    setSaveMessage('Save loaded.');
    return true;
  }
  async function loadWithTransition(save) {
    if (!save || transitionRef.current) return;
    transitionRef.current = true;
    setWalking(false);
    movementKeys.current = { a: false, d: false, shift: false };
    setSaveLoading('cover');
    const area = isWorldArea(save.scene) ? save.scene : save.game.enemyAppearance?.area || 'base';
    try {
      await Promise.all([preloadAreaImage(area), new Promise(resolve => setTimeout(resolve, 2000))]);
      if (restoreProgress(save)) {
        setSlotMode(null); setShowSettings(false);
        if (!started) chooseAudio(audioChoice);
        setStarted(true);
        requestAnimationFrame(() => requestAnimationFrame(() => {
          setSaveLoading('reveal');
          setTimeout(() => { setSaveLoading(null); transitionRef.current = false; }, 400);
        }));
      } else { setSaveLoading(null); transitionRef.current = false; }
    } catch {
      setSaveLoading(null); transitionRef.current = false;
      setSaveMessage('Could not load this save. Please try again.');
    }
  }
  function startNewGame() {
    if (transitionRef.current) return;
    transitionRef.current = true;
    setNewGameFade('cover');
    setTimeout(() => {
      chooseAudio(audioChoice);
      const fresh = newGame();
      const eyeColors = ['#181519', '#344f71', '#536b49', '#745039'];
      const browColors = ['#181519', '#513b32', '#765940', '#b29b70'];
      fresh.character = { ...fresh.character, eyeColor: eyeColors[Math.floor(Math.random() * eyeColors.length)] || '#181519', eyebrowColor: browColors[Math.floor(Math.random() * browColors.length)] || '#181519' };
      previousGold.current = fresh.gold;
      setCoinChange(null);
      setSaved(null); setGame(fresh); setScene('base'); setPosition(12);
      setEnemies(createEnemies()); setChests(createChests()); claimedChests.current = new Set();
      setStock(rollMerchantStock()); setShopRefreshAt(Date.now() + 180000);
      safeUntil.current = 0; setMenu(null); setShowDeck(false); setPlayingCard(null);
      setNpcArrival(null); setNpcIntro(null); setPackSpin(null); setPetReveal(null);
      setSaveMessage(''); setChoosingCharacter(true); setNewGameFade('reveal');
      setTimeout(() => { setNewGameFade(null); transitionRef.current = false; }, 400);
    }, 400);
  }
  function startOpening() {
    if (transitionRef.current) return;
    transitionRef.current = true; setNewGameFade('cover');
    setTimeout(() => {
      setChoosingCharacter(false); setOpening(true); setNewGameFade('reveal');
      setTimeout(() => { setNewGameFade(null); transitionRef.current = false; }, 400);
    }, 400);
  }
  function finishOpening() {
    if (transitionRef.current) return;
    transitionRef.current = true; setNewGameFade('cover');
    setTimeout(() => {
      setNpcs(current => current.map(npc => npc.name === 'Merchant' ? { ...npc, x: Math.min(91, playerPositionRef.current + 5), moving: false, direction: 'left' } : npc));
      setStarted(true); setOpening(false); setNewGameFade('wake');
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 2400;
      setTimeout(() => { setNewGameFade(null); transitionRef.current = false; }, duration);
    }, 400);
  }
  function continueGame() {
    const latest = latestSavedGame();
    if (!latest) { setSaveMessage('No saved game found.'); return; }
    chooseAudio(audioChoice);
    previousGold.current = latest.game.gold;
    loadWithTransition(latest);
  }
  function openFarmer(index) { setSelectedFarmer(index); setMenu('Farmer'); }
  function openMiner(key) { setSelectedMiner(key); setMinerTab('this'); setMenu('Miner'); }
  function collectOres(key = selectedMiner) {
    const worker = getMiner(game, key);
    const taken = worker?.ores.slice(0, Math.max(0, game.bagCapacity - storageUsed(game))) || [];
    if (!taken.length) return;
    const origin = scene === 'base' ? (key === 'miner' ? campMiner.x : key === 'miner2' ? campMiner2.x : extraCampMiners[key]?.x) : caveMiners[key]?.x;
    setMenu(null);
    setGame(previous => collectMinerOres(previous, Date.now(), key));
    setCollectedOres({ ores: taken, from: origin ?? position, to: position, id: Date.now() });
  }
  function upgradeMiner(stat, key = selectedMiner) { setGame(previous => upgradeMinerInGame(previous, key, stat)); }
  function openChest(chest) {
    if (chest.opened || claimedChests.current.has(chest.id) || enemiesGuarding(chest, enemies, scene) > 0) return;
    claimedChests.current.add(chest.id);
    setChests(previous => previous.map(item => item.id === chest.id ? { ...item, opened: true } : item));
    const egg = scene !== 'tower' && storageUsed(game) < game.bagCapacity && Math.random() < .12 ? makeEgg(randomEgg()) : null;
    const rewardItem = scene === 'tower' ? shopCards.filter(item => ['common', 'uncommon', 'rare'].includes(cardRarity(item)))[Math.floor(Math.random() * shopCards.filter(item => ['common', 'uncommon', 'rare'].includes(cardRarity(item))).length)] : null;
    const rewardCard = rewardItem && { id: `tower-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role: rewardItem.role, value: rewardItem.value, ...(rewardItem.hits ? { hits: rewardItem.hits } : {}), level: 1 };
    setChestReward({ id: chest.id, scene, gold: chestGoldReward(game, chest), egg, card: rewardCard });
    setGame(previous => { let awarded = awardChest(previous, chest, egg); if (rewardCard) awarded = { ...awarded, cards: [...awarded.cards, rewardCard], draw: [...awarded.draw, rewardCard], collectedCardRoles: knownCardRoles(awarded, [rewardCard]) }; const state = previous.chestAreas?.[scene]; return state ? { ...awarded, chestAreas: { ...previous.chestAreas, [scene]: { ...state, chests: state.chests.map(item => item.id === chest.id ? { ...item, opened: true } : item) } } } : awarded; });
  }
  function continueExploring() {
    const defeatedId = game.enemyAppearance?.id;
    const fallback = defeatedId == null ? enemies.reduce((best, enemy) => !best || Math.abs(enemy.x - position) < Math.abs(best.x - position) ? enemy : best, null)?.id : defeatedId;
    changeScene(game.enemyAppearance?.area || 'field', () => {
      setEnemies(previous => ((game.enemyAppearance?.area === 'cave' && rockyPassCleared(game)) || (game.enemyAppearance?.area === 'forest' && forestCleared(game))) ? [] : previous.filter(enemy => !(game.battleEnemies?.length ? game.battleEnemies.some(member => member.enemyAppearance?.id === enemy.id) : enemy.id === fallback)));
      setGame(previous => ({ ...newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous), health: previous.health }));
      safeUntil.current = Date.now() + 2500;
    });
  }
  function returnFromVictory() {
    changeScene('base', () => {
      setGame(previous => ({ ...newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous), health: previous.health }));
      setPosition(12); safeUntil.current = Date.now() + 3000;
    });
  }
  function returnAfterDefeat() {
    changeScene('base', () => {
      setGame(previous => recoverDefeatedPlayer(previous));
      setPosition(12); safeUntil.current = Date.now() + 3000;
    }, true);
  }
  useEffect(() => {
    if (!started || scene !== 'battle' || game.result !== 'You lost!') return;
    const timer = setTimeout(returnAfterDefeat, 50);
    return () => clearTimeout(timer);
  }, [started, scene, game.result]);
  const tutorialAreasLocked = !game.tutorial.skipped && !game.tutorial.overviewSeen && !game.tutorial.completed && (!game.tutorial.deckOpened || !game.tutorial.merchant || !game.tutorial.bought);
  const actionsLocked = scene === 'battle' && !game.result && (game.phase !== 'player' || !!playingCard);
  const closestNpc = availableNpcs.reduce((best, npc) => !best || Math.abs(position - npc.x) < Math.abs(position - best.x) ? npc : best, null);
  const closestEnemy = enemies.reduce((best, enemy) => !best || Math.abs(position - enemy.x) < Math.abs(position - best.x) ? enemy : best, null);
  const quickCollectMiner = nearbyMinerWithOres({ game, scene, position, caveMiners, campMiner, campMiner2, extraCampMiners });
  const nearby = scene === 'base' ? (position >= 89 ? 'Explore' : position <= 5 ? 'Cave' : nearTent(position) ? 'Quests' : Math.abs(position - 53) <= 4 ? 'Campfire' : closestNpc && Math.abs(position - closestNpc.x) <= 4 ? closestNpc.name : null) : null;
  const currentTutorialStep = getTutorialStep({ game, scene, showDeck, menu, controls, autosave });
  const tutorialStep = currentTutorialStep;
  const tutorial = tutorialStep?.message || null;
  const tutorialContinue = tutorialStep?.advance ? () => setGame(previous => {
    const tutorial = { ...previous.tutorial };
    if (tutorialStep.id === 'target') tutorial.targetExplained = true;
    else if (tutorialStep.id === 'save') tutorial.saveGuideSeen = true;
    else if (tutorialStep.id.startsWith('overview-')) { const next = (tutorial.overviewStep || 0) + 1; tutorial.overviewStep = next; if (next >= tutorialOverview.length) { tutorial.overviewSeen = true; tutorial.completed = true; } }
    return { ...previous, tutorial };
  }) : undefined;

  return <main className={`theme-${theme} ${!started ? 'main-menu-open' : ''}`} style={{ '--view-scale': viewScale, '--player-skin': game.character?.skin || defaultCharacter.skin, '--player-shirt': game.character?.hasShirt ? game.character.shirt : (game.character?.skin || defaultCharacter.skin) }}>
    <audio ref={menuAudio} src="/audio/menu.mp3" loop preload="metadata" /><audio ref={homeAudio} src="/audio/home.mp3" loop preload="metadata" /><audio ref={fightAudio} src="/audio/fight.mp3" loop preload="metadata" /><audio ref={desertAudio} src="/audio/desert.mp3" loop preload="metadata" />
    <button className={`audio-icon-button ${started ? 'audio-in-game' : ''}`} onClick={() => { chooseAudio(!audioChoice); setAudioPrompt(false); }} aria-label={audioChoice ? 'Mute audio' : 'Enable audio'} aria-pressed={audioChoice}><svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />{audioChoice ? <path d="M15 8c2 2 2 6 0 8m2-11c4 4 4 10 0 14" fill="none" stroke="currentColor" strokeWidth="2" /> : <path d="M16 8l5 8m0-8l-5 8" fill="none" stroke="currentColor" strokeWidth="2" />}</svg></button>
    {audioPrompt && <AudioStartPrompt onClose={() => setAudioPrompt(false)} onEnable={() => { chooseAudio(true); setAudioPrompt(false); }} />}
    {started && scene === 'battle' && <div className={`battle-landscape zone-${game.enemyAppearance?.area || 'field'}`} aria-hidden="true"><div className="base-sky"><SceneryImage area={game.enemyAppearance?.area || 'field'} position={position} /><div className="base-ground" /></div></div>}
    {started && scene === 'battle' && <><section className="Playerstats" aria-label="Player stats">
      {game.shadowTurns > 0 && <div className={`shadow-mimic ${game.phase === 'shadow-attack' ? 'shadow-mimic-attacking' : ''}`} key={game.shadowCue} aria-label="Shadow mimic"><div className="pixel-character player-character"><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div><small>Shadow · {game.shadowTurns}</small></div>}<BattlePlayerPortrait game={game} playingCard={cardActionStarted ? playingCard : null} hit={attackHitIndex} />{equippedPets(game).map(({ pet, index, slot }) => <div className="battle-pet-slot" key={pet.instanceId || index} style={{ '--pet-slot': slot }}><BattlePet pet={pet} cue={game.petCue && (game.petCue.slot ?? 0) === slot ? game.petCue : null} /></div>)}<HealthBar label={game.character?.name || 'bro'} health={game.health} hit={game.playerHit} damage={game.playerDamage} block={game.block} maxHealth={game.maxHealth} />
    </section>
    <BattleEnemies game={game} setGame={setGame} guideTarget={tutorialStep?.id === 'target'} playingCard={cardActionStarted ? playingCard : null} hit={attackHitIndex} settledHits={settledAttackHits} locked={!!playingCard || !!game.result || game.phase !== 'player'} />
    </>}


    {started && ['base', ...ADVENTURE_AREAS].includes(scene) && <div className="area-health" role="progressbar" aria-label="Player health" aria-valuemin={0} aria-valuemax={game.maxHealth} aria-valuenow={game.health}><div className="area-health-fill" style={{ width: `${Math.max(0, Math.min(100, game.health / game.maxHealth * 100))}%` }} /><span>♥ {game.health} / {game.maxHealth}</span></div>}
    {started && notices.length > 0 && <div className="progress-notice" role="status">{notices[0]}</div>}
    {started && autosaving && <div className="autosave-indicator" role="status" aria-label="Autosaving"><span aria-hidden="true">↻</span> Saving</div>}
    {started && <GoldHud gold={game.gold} change={coinChange} />}
    {started && <div className="game-notes" tabIndex={0} aria-label="Game notes"><span>Work in progress</span></div>}
    {started && tutorial && !['Ren', 'Lily'].includes(menu) && !(menu === 'Miner' && !game.miner.recruited) && !npcIntro && !showSkillsIntro && !transitioning && <GuideDialogue key={tutorial} message={tutorial} inBattle={scene === 'battle'} onContinue={tutorialContinue} canContinue={!!tutorialStep?.advance} onSkip={() => setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, skipped: true, completed: true } }))} />}
    {!started && !opening && <section className={`start-screen ${choosingCharacter ? 'character-mode' : ''}`} aria-label={choosingCharacter ? 'Character editor' : 'Main menu'}>{choosingCharacter ? <div className="character-editor" aria-label="Character editor"><h2>Create your character</h2><div className="character-preview" aria-hidden="true"><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div><label>Skin tone <input type="color" aria-label="Skin tone" value={game.character?.skin || defaultCharacter.skin} onChange={event => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, skin: event.target.value } }))} /></label><label><input type="checkbox" checked={!!game.character?.hasShirt} onChange={event => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, hasShirt: event.target.checked } }))} /> Wear a shirt</label>{game.character?.hasShirt && <label>Shirt color <input type="color" aria-label="Shirt color" value={game.character.shirt || defaultCharacter.shirt} onChange={event => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, shirt: event.target.value } }))} /></label>}<div className="start-buttons"><button onClick={startOpening}>Start game</button><button onClick={() => setChoosingCharacter(false)}>Back</button></div></div> : <div className="start-content"><p>A CARD BATTLE ADVENTURE</p><h1>KageDraw</h1><p className="start-credit">By Anthony Bekhet</p><MainMenuControls page={mainMenuPage} setPage={setMainMenuPage} hasSave={!!latestSavedGame()} startNewGame={startNewGame} continueGame={continueGame} openSlots={openSlots} openOptions={() => setShowSettings(true)} />{saveMessage && <p role="status">{saveMessage}</p>}</div>}</section>}
    {opening && <OpeningScene onName={name => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, name } }))} onFinish={finishOpening} />}
    {newGameFade && <div className={`new-game-fade new-game-fade-${newGameFade}`} aria-hidden="true" />}
    {eggPackReveal && <EggPackReveal eggs={eggPackReveal} pendingIds={game.pendingEggPack || []} saleAnimation={eggPackSale} onSaleAnimationEnd={advanceEggPackSale} collect={id => setGame(previous => resolveEggPackItem(previous, id, 'collect'))} sellRemaining={() => sellRemainingEggs()} close={finishEggPack} /> }
    {eggSaleConfirm && <div className="card-sale-confirm-backdrop"><section className="card-sale-confirm" role="alertdialog" aria-modal="true" aria-label="Confirm egg sale"><h3>Sell remaining eggs?</h3><p>A Legendary egg will be sold.</p><div><button onClick={() => setEggSaleConfirm(false)}>Cancel</button><button onClick={() => { setEggSaleConfirm(false); sellRemainingEggs(true); }}>Sell eggs</button></div></section></div>}
    {eggReveal && <div className="pack-backdrop"><section className="pack-panel egg-obtained-panel summon-stage" role="dialog" aria-modal="true" aria-label="Egg obtained"><h2>Egg obtained!</h2><div className="egg-reveal-icon"><EggIcon egg={eggReveal} /></div><p>{eggName(eggReveal)}</p>{Number.isFinite(eggReveal.inheritanceScore) && <InheritanceScore score={eggReveal.inheritanceScore} />}<p>Hatches in {eggWait(eggReveal, shopNow)}</p><button onClick={() => setEggReveal(null)}>Continue</button></section></div>}
    {petReveal && <PetHatchReveal reveal={petReveal} frame={petFrame} close={() => setPetReveal(null)} />}
    {started && packSpin && <CardPackReveal packSpin={packSpin} packFrame={packFrame} pendingCards={game.pendingPack || []} saleAnimation={packSale} onSaleAnimationEnd={advancePackSale} collect={id => setGame(previous => resolvePackCards(previous, [id], 'collect'))} sell={id => sellPackCards([id])} sellRemaining={() => sellPackCards((game.pendingPack || []).map(card => card.id), false, true)} close={finishCardPack} />}
    {cardSaleConfirm && <div className="card-sale-confirm-backdrop"><section className="card-sale-confirm" role="alertdialog" aria-modal="true" aria-label="Confirm card sale"><h3>Sell these cards?</h3><p>{cardSaleConfirm.cards.map(card => (card.kind === 'special' ? specialInfo(card.role)?.name : cardInfo[card.role]?.name) || card.role).join(', ')}</p><p>{cardSaleConfirm.kind === 'pack' ? 'A Legendary card will be sold.' : 'This includes a card above common rarity.'}</p><div><button onClick={() => setCardSaleConfirm(null)}>Cancel</button><button onClick={confirmCardSale}>Sell cards</button></div></section></div>}
    {!started && <button className="changelog-button" onClick={() => setShowChangelog(true)} aria-label="Open changelog">Changelog</button>}
    {showChangelog && <div className="changelog-backdrop" onClick={() => setShowChangelog(false)}><section className="changelog-panel" role="dialog" aria-modal="true" aria-label="Changelog" onClick={event => event.stopPropagation()}><button className="close-button" aria-label="Close changelog" onClick={() => setShowChangelog(false)}>×</button><h2>Changelog</h2>{changelogEntries.map(entry => <section key={entry.version}><h3>{entry.version}</h3><small className="changelog-date">{entry.dateLabel || (entry.date ? <time dateTime={entry.date}>{entry.date}</time> : 'Date not recorded')}</small><ul>{entry.changes.map(change => <li key={change}>{change}</li>)}</ul></section>)}</section></div>}
    {showSkillsIntro && <NpcDialogue name="Skills unlocked" message="You reached level 5! Open Skills in your inventory to use your 2 points. You earn another point each level." onClose={() => setGame(previous => ({ ...previous, skillsIntroduced: true }))} />}
    {storyIntro && <NpcIntroduction npc={storyIntro} onClose={() => { const completed = storyIntro; setStoryIntro(null); setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, ...(completed === 'Joe' ? { joeIntroduced: true } : { lilyIntroduced: true }) } })); }} />}
    {npcIntro && <NpcIntroduction npc={npcIntro} onClose={() => { setNpcIntro(null); setNpcArrival(null); }} /> }
    {areaWarning && <div className="area-warning" role="status">{areaWarning}</div>}

    {menu === 'Ren' && <RenDialogue game={game} lastTip={lastRenTip} onClose={tip => { if (tip != null) setLastRenTip(tip); setMenu(null); }} onFinish={(news, tip) => { if (news) setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, ...(news === 'rock' || news === 'lily' ? { renRockTalked: true } : {}), ...(news === 'lily' ? { renLilyTalked: true } : {}), ...(news === 'tower' ? { renTowerTalked: true } : {}) } })); if (tip != null) setLastRenTip(tip); setMenu(null); }} />}
    {menu === 'Alice' && <NpcDialogue name="Alice" message={`I collect and sell ore when a miner is full. So far I’ve earned you ${game.minerCollectorGold || 0} gold.`} onClose={() => setMenu(null)} />}
    {menu === 'Gus' && <NpcDialogue name="Gus" message={`I collect and sell crops whenever a farmer’s storage is full, wherever you are. So far I’ve earned you ${game.collectorGold || 0} gold.`} onClose={() => setMenu(null)} />}
    {menu === 'Lily' && !game.tutorial?.lilyIntroduced && <NpcDialogue name="Lily" message="Thank you for clearing the monsters from my home. You are welcome to farm this land. Speak with me whenever you want to hire farmers or sell the crops they grow." onClose={() => setMenu(null)} actionLabel="Start farming" onAction={() => setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, lilyIntroduced: true } }))} />}
    {menu === 'Miner' && !game.miner.recruited && <NpcDialogue name="Joe" message="There are rich veins in this pass. Hire me for 100 gold, and I will gather ores for you while you explore." onClose={() => setMenu(null)} actionLabel="Recruit · 100 gold" actionDisabled={game.gold < 100} onAction={() => { setGame(previous => hireMiner(previous, 'miner')); setMenu(null); }} />}
    {menu && menu !== 'Ren' && menu !== 'Gus' && menu !== 'Alice' && !(menu === 'Lily' && !game.tutorial?.lilyIntroduced) && !(menu === 'Miner' && !game.miner.recruited) && <div key={menu} className={`modal-backdrop ${menu === 'Inventory' ? 'inventory-overlay' : ''}`} onClick={() => setMenu(null)}><section className={`deck-modal ${menu === 'Inventory' ? 'inventory-modal' : ''} ${menu === 'Merchant' ? 'merchant-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="menu-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="menu-title">{menu}</h2><p>{menu === 'Upgrade' ? 'Improve your cards and equipment capacity.' : menu === 'Merchant' ? '' : menu === 'Pets' ? `${game.pets.length} pets` : menu === 'Blacksmith' ? '' : menu === 'Map' ? 'Choose a destination.' : menu === 'Inventory' ? 'Equip your purchased gear.' : menu === 'Quests' || menu === 'Miner' || menu === 'Miners' || menu === 'Ren' || menu === 'Lily' || menu === 'Farmer' || menu === 'Farmers' ? '' : 'Use items from your backpack.'}</p></div><button className="close-button tutorial-click-anchor" aria-label="Close" onClick={() => setMenu(null)}>{tutorialStep?.id === 'shop-close' && menu === 'Merchant' && <TutorialClickArrow />}×</button></div>{menu === 'Lily' ? <FarmerMenu game={game} setGame={setGame} /> : menu === 'Farmer' ? <FarmerDetail game={game} farmerIndex={selectedFarmer} setGame={setGame} now={workerNow} /> : menu === 'Farmers' ? <FarmerOverview game={game} now={workerNow} /> : menu === 'Miners' ? <MinerOverview game={game} now={workerNow} /> : menu === 'Miner' ? <MinerMenu game={game} setGame={setGame} collectOres={collectOres} upgradeMiner={upgradeMiner} selectedMiner={selectedMiner} setSelectedMiner={setSelectedMiner} minerTab={minerTab} setMinerTab={setMinerTab} now={workerNow} /> : menu === 'Quests' ? <QuestMenu game={game} claimQuest={claimQuest} now={shopNow} /> : menu === 'Upgrade' ? <UpgradeMenu game={game} upgradeTab={upgradeTab} setUpgradeTab={setUpgradeTab} setGame={setGame} upgradeCard={upgradeCard} playingCard={playingCard} /> : menu === 'Pets' ? <PetKeeper game={game} petTab={petTab} setPetTab={setPetTab} breedSelection={breedSelection} setBreedSelection={setBreedSelection} petReveal={petReveal} buyEgg={buyEgg} buyEggPack={buyEggPack} hatchEgg={hatchEgg} setGame={setGame} breedPets={breedPets} sellPet={sellPet} sellEgg={sellEgg} now={shopNow} /> : menu === 'Blacksmith' ? <BlacksmithMenu game={game} shopNow={shopNow} setGame={setGame} />  : menu === 'Map' ? <MapMenu game={game} scene={scene} tutorialAreasLocked={tutorialAreasLocked} teleportTo={teleportTo} /> : menu === 'Inventory' ? <InventoryMenu game={game} inventoryTab={inventoryTab} setInventoryTab={setInventoryTab} scene={scene} learnSkill={learnSkill} toggleGear={toggleGear} setGame={setGame} playingCard={playingCard} hatchEgg={hatchEgg} now={shopNow} /> : menu === 'Merchant' ? <><div className="merchant-tabs" role="tablist" aria-label="Merchant sections">{[{ id: 'cards', icon: '🃏', label: 'Cards' }, { id: 'sell-items', icon: '💎', label: 'Sell junk' }, { id: 'sell-cards', icon: '📜', label: 'Sell cards' }].map(tab => <button key={tab.id} role="tab" aria-selected={merchantTab === tab.id} aria-controls={`merchant-panel-${tab.id}`} onClick={() => { setMerchantTab(tab.id); }}><PixelGlyph symbol={tab.icon} /><span>{tab.label}</span></button>)}</div><div className="merchant-content" tabIndex={0} role="tabpanel" id={`merchant-panel-${merchantTab}`}>{merchantTab === 'cards' ? <><h3>Cards for sale</h3><p className="deck-note">New stock in {Math.floor(secondsToRefresh / 60)}:{String(secondsToRefresh % 60).padStart(2, '0')}</p>{visibleStock.length ? <div className="deck-list shop-card-list">{visibleStock.map(item => <div className="upgrade-option shop-card-option" key={item.stockId}><div className={`card deck-card ${item.role} ${rarityClass(item)}`}><CardFace card={item} /></div><button className="tutorial-click-anchor" disabled={game.gold < merchantCardPrice(item, game)} onClick={() => buyCard(item)}>{tutorialStep?.id === 'buy' && item.role === 'slash' && <TutorialClickArrow />}{merchantCardPrice(item, game) === 0 ? 'Take · Free' : `Buy · ${merchantCardPrice(item, game)} gold`}</button></div>)}</div> : <p>Sold out until the next restock.</p>}<div className="merchant-special-section"><SpecialShop game={game} setGame={setGame} secondsToRefresh={secondsToRefresh} /></div><div className="card-pack-offer"><h3>Card packs</h3>{Object.entries(PACKS).map(([type, pack]) => <button key={type} className="card-pack-button" disabled={game.gold < shopPrice(game, pack.price) || !!packSpin} onClick={() => buyPack(type)}><span className="card-pack-art" aria-hidden="true"><i /><i /><i>?</i></span><span>{type === 'standard' ? 'Standard' : 'Premium'} · {pack.min}–{pack.max} cards<strong>{shopPrice(game, pack.price)} gold</strong></span></button>)}</div></> : merchantTab === 'sell-items' ? <VendorItemSales game={game} setGame={setGame} vendor="merchant" /> : <><h3>Sell cards</h3><div className="deck-list shop-card-list">{game.cards.map(card => <div className="upgrade-option shop-card-option" key={card.id}><div className={`card deck-card ${card.role} ${rarityClass(card)}`}><CardFace card={card} battleGame={game} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={1 + .05 * (game.skills?.attack || 0)} /></div><button disabled={game.cards.length <= 1} onClick={() => sellCard(card.id)}>Sell · {cardSellPrice(card)} gold</button></div>)}</div></>}</div></> : null}{(['Upgrade', 'Pets', 'Blacksmith', 'Miner'].includes(menu) || (menu === 'Merchant' && merchantTab === 'cards')) && <NpcHelp key={menu} menu={menu} />}</section></div>}
    <button className="settings-button" disabled={!started || actionsLocked || transitioning || !!npcArrival} onClick={() => setShowSettings(true)} aria-label="Open settings" title="Settings"><PixelGlyph symbol="⚙️" /></button>
    {showSettings && <div className="modal-backdrop" onClick={() => { setShowSettings(false); setBinding(null); }}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><h2 id="settings-title">Settings</h2><button className="close-button" aria-label="Close settings" onClick={() => setShowSettings(false)}>×</button></div><div className="settings-tabs" role="tablist" aria-label="Settings sections"><button role="tab" aria-selected={settingsTab === 'general'} onClick={() => { setSettingsTab('general'); setBinding(null); }}>General</button><button role="tab" aria-selected={settingsTab === 'controls'} onClick={() => setSettingsTab('controls')}>Controls</button></div>{settingsTab === 'controls' ? <div className="controls-settings"><p>Select a control, then press a key. Escape cancels. Keys already in use will swap.</p>{Object.keys(controlLabels).map(action => <div className="control-setting" key={action}><span>{controlLabels[action]}</span><button onClick={() => setBinding(action)} aria-label={`Change ${controlLabels[action]} key, currently ${keyLabel(controls[action])}`}>{binding === action ? 'Press a key…' : keyLabel(controls[action])}</button></div>)}<button className="theme-toggle" onClick={() => { setControls({ ...defaultControls }); setBinding(null); }}>Reset controls</button></div> : <><div className="setting-row"><div><strong>Appearance</strong><p>Choose your battle table.</p></div><button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}</button></div><div className="setting-row"><div><strong>Autosave</strong><p>Save immediately and every two minutes in this browser.</p></div><button className="theme-toggle" aria-pressed={autosave} onClick={() => setAutosave(value => !value)}>{autosave ? 'On' : 'Off'}</button></div><div className="setting-row"><div><strong>Manual save</strong><p>Save, load, or delete manual slots on this browser.</p></div><div className="save-controls"><button className="theme-toggle" disabled={actionsLocked || !started} onClick={() => openSlots('save')}>Save</button><button className="theme-toggle" disabled={actionsLocked} onClick={() => openSlots('load')}>Load</button></div></div>{saveMessage && <p className="save-message" role="status">{saveMessage}</p>}<div className="setting-row"><div><strong>Audio</strong><p>Enable music in the menu, home base, desert and battles.</p></div><button className="theme-toggle" aria-pressed={audioChoice === true} onClick={() => { chooseAudio(audioChoice !== true); setAudioPrompt(false); }}>{audioChoice === true ? 'On' : 'Off'}</button></div></>}</section></div>}
    {slotMode && <div className="modal-backdrop save-slots-backdrop" onClick={() => { setSlotMode(null); setSlotConfirm(null); }}><section className="settings-modal save-slots-modal" role="dialog" aria-modal="true" aria-labelledby="slots-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="slots-title">{slotMode === 'save' ? 'Save Game' : 'Load Game'}</h2><p>Choose a slot. Saves stay in this browser; autosave is separate.</p></div><button className="close-button" aria-label="Close save slots" onClick={() => { setSlotMode(null); setSlotConfirm(null); }}>×</button></div><div className="save-slot-list" key={slotRevision}>{(autosave || loadSave(AUTOSAVE_KEY)) && (() => { const save = loadSave(AUTOSAVE_KEY); return <div className="save-slot autosave-slot"><div className="slot-details"><strong>Autosave</strong><span>{save ? `Level ${save.game.level} · ${save.game.gold} gold · ${AREA_NAMES[save.scene] || (save.scene === 'house' ? 'Home Base' : save.scene)}` : 'Waiting for first autosave'}</span>{save && <small>{Number.isFinite(save.savedAt) ? new Date(save.savedAt).toLocaleString() : 'Previous autosave'} · updates every 2 minutes</small>}</div><div className="slot-actions">{slotMode === 'load' ? <button className="theme-toggle" disabled={!save} onClick={() => { loadWithTransition(save); }}>Load</button> : <span className="autosave-automatic">Automatic</span>}{save && <button className="slot-delete" onClick={() => { setSaveMessage(''); setSlotConfirm({ slot: 'auto', action: 'delete' }); }}>Delete</button>}</div>{slotConfirm?.slot === 'auto' && <div className="slot-confirm" role="alert"><span>Delete autosave? It will be recreated while autosave is on.</span><button onClick={() => deleteSlot('auto')}>Confirm</button><button onClick={() => setSlotConfirm(null)}>Cancel</button></div>}</div>; })()}{[1, 2, 3].map(slot => { const { save, key } = readSlot(slot); const date = Number.isFinite(save?.savedAt) ? new Date(save.savedAt).toLocaleString() : null; return <div className="save-slot" key={slot}><div className="slot-details"><strong>Slot {slot}</strong><span>{save ? `Level ${save.game.level} · ${save.game.gold} gold · ${AREA_NAMES[save.scene] || (save.scene === 'house' ? 'Home Base' : save.scene)}` : 'Empty'}</span>{save && <small>{date || (key === SAVE_KEY ? 'Previous manual save' : 'Saved game')}</small>}</div><div className="slot-actions"><button className="theme-toggle" disabled={slotMode === 'load' && !save} onClick={() => { setSaveMessage(''); if (slotMode === 'save') { if (save) setSlotConfirm({ slot, action: 'overwrite' }); else if (saveProgress(slot)) setSlotMode(null); } else loadWithTransition(save); }}>{slotMode === 'save' ? 'Save' : 'Load'}</button>{save && <button className="slot-delete" onClick={() => { setSaveMessage(''); setSlotConfirm({ slot, action: 'delete' }); }}>Delete</button>}</div>{slotConfirm?.slot === slot && <div className="slot-confirm" role="alert"><span>{slotConfirm.action === 'delete' ? 'Delete this save?' : 'Replace this save?'}</span><button onClick={() => { if (slotConfirm.action === 'delete') deleteSlot(slot); else if (saveProgress(slot)) setSlotMode(null); }}>Confirm</button><button onClick={() => setSlotConfirm(null)}>Cancel</button></div>}</div>; })}</div>{saveMessage && <p className="save-message" role="status">{saveMessage}</p>}</section></div>}
    {showDeck && <div className="modal-backdrop" onClick={closeDeck}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="deck-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="deck-title">Your deck</h2></div><button className="close-button tutorial-click-anchor" aria-label="Close deck" onClick={closeDeck}>{tutorialStep?.id === 'deck-close' && <TutorialClickArrow />}×</button></div><div className="pet-tabs deck-tabs" role="tablist" aria-label="Deck sections"><button role="tab" aria-selected={deckTab === 'battle'} onClick={() => setDeckTab('battle')}>Battle cards</button><button role="tab" aria-selected={deckTab === 'special'} onClick={() => setDeckTab('special')}>Special cards</button><button role="tab" aria-selected={deckTab === 'collection'} onClick={() => setDeckTab('collection')}>Collection</button></div>{deckTab === 'collection' ? <CardCollection game={game} /> : deckTab === 'battle' ? <div className="deck-list">{game.cards.map(card => <div className={`card deck-card ${card.role} ${rarityClass(card)}`} key={card.id}><CardFace card={card} battleGame={game} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={1 + .05 * (game.skills?.attack || 0)} /></div>)}</div> : <>{(game.specialCards || []).length ? <div className="deck-list">{game.specialCards.map(card => <div className={`card deck-card special-type ${rarityClass(card)}`} key={card.id}><SpecialCardFace card={card} /></div>)}</div> : <p className="deck-note">No unequipped special cards. Find them at the merchant.</p>}</>}</section></div>}
    {started && areaTransition && <AreaTransition transition={areaTransition} />}
    {saveLoading && <SaveLoading phase={saveLoading} />}
    <EncounterTransition started={started} scene={scene} />
    {started && ['base', ...ADVENTURE_AREAS, 'encounter'].includes(scene) && <section className={`base-scene zone-${scene === 'encounter' ? game.enemyAppearance?.area || 'field' : scene}`} aria-label={scene === 'base' ? 'Home base' : AREA_NAMES[scene === 'encounter' ? game.enemyAppearance?.area : scene] || 'Goblin Caves'}><div key={`${scene}-${scene === 'tower' ? game.worldAreas?.tower?.floor || 1 : ''}`} className="base-title"><strong>{scene === 'tower' ? `TOWER · FLOOR ${game.worldAreas?.tower?.floor || 1}` : scene === 'base' ? 'HOME BASE' : (AREA_NAMES[scene === 'encounter' ? game.enemyAppearance?.area : scene] || 'Goblin Caves').toUpperCase()}</strong></div><div className="base-sky" style={{ '--camera-offset': `${cameraOffset(position)}%` }}><SceneryImage area={scene === 'encounter' ? game.enemyAppearance?.area || 'field' : scene} position={position} />{scene === 'base' && <><InteractionPrompt visible={nearby === 'Explore'} className="explore-prompt" keyName={keyLabel(controls.e)} onClick={() => enterArea('field')}>{tutorialAreasLocked ? 'Goblin Caves (locked)' : 'Goblin Caves'}</InteractionPrompt><InteractionPrompt visible={nearby === 'Cave'} className="cave-prompt" keyName={keyLabel(controls.e)} onClick={() => enterArea('cave')}>{tutorialAreasLocked ? 'Rocky Pass (locked)' : 'Rocky Pass'}</InteractionPrompt></>}{scene === 'base' && <>{campMiner.phase !== 'hidden' && <div className={`pixel-character npc-character camp-miner ${campMiner.moving && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${campMiner.x}%`, '--npc-skin': '#bd8b68' }} aria-label="Miner at camp"><span className="miner-alert">{minerFull ? '!' : ''}</span>{minerFull && <span className="miner-storage">{game.miner.ores.length}/{minerCapacity(game.miner)} · {minerTimer(game.miner, workerNow)}</span>}<InteractionPrompt visible={minerFull && campMiner.phase === 'waiting' && Math.abs(position - campMiner.x) <= 5} className="npc-prompt" keyName={keyLabel(controls.e)} onClick={() => openMiner('miner')}>Joe</InteractionPrompt><span className="pixel-head" /><span className="miner-hat" aria-hidden="true" /><NpcEye x={campMiner.x} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={campMiner.facing} worker /><span className={`miner-pickaxe ${campMiner?.facing === 'left' ? 'pickaxe-left' : 'pickaxe-right'}`} aria-hidden="true" /><span className="pixel-body" /><span className="pixel-legs" /></div>}{campMiner2.phase !== 'hidden' && <div className={`pixel-character npc-character camp-miner miner-two ${campMiner2.moving && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${campMiner2.x}%`, '--npc-skin': '#81583f' }} aria-label="Miner 2 at camp"><span className="miner-alert">{miner2Full ? '!' : ''}</span>{miner2Full && <span className="miner-storage">{game.miner2.ores.length}/{minerCapacity(game.miner2)} · {minerTimer(game.miner2, workerNow)}</span>}<InteractionPrompt visible={miner2Full && campMiner2.phase === 'waiting' && Math.abs(position - campMiner2.x) <= 4} className="npc-prompt" keyName={keyLabel(controls.e)} onClick={() => openMiner('miner2')}>Miner 2</InteractionPrompt><span className="pixel-head" /><span className="miner-hat" aria-hidden="true" /><NpcEye x={campMiner2.x} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={campMiner2.facing} worker /><span className={`miner-pickaxe ${campMiner2?.facing === 'left' ? 'pickaxe-left' : 'pickaxe-right'}`} aria-hidden="true" /><span className="pixel-body" /><span className="pixel-legs" /></div>}{Object.entries(extraCampMiners).map(([key, worker]) => { const miner = getMiner(game, key); if (!miner || worker.phase === 'hidden') return null; const full = miner.ores.length >= minerCapacity(miner); return <div key={key} className={`pixel-character npc-character camp-miner miner-two ${worker.moving && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${worker.x}%`, '--npc-skin': minerSkin(key) }} aria-label={`Miner ${minerNumber(key)} at camp`}><span className="miner-alert">{full ? '!' : ''}</span>{full && <span className="miner-storage">{miner.ores.length}/{minerCapacity(miner)} · {minerTimer(miner, workerNow)}</span>}<InteractionPrompt visible={full && worker.phase === 'waiting' && Math.abs(position - worker.x) <= 4} className="npc-prompt" keyName={keyLabel(controls.e)} onClick={() => openMiner(key)}>Miner {minerNumber(key)}</InteractionPrompt><span className="pixel-head" /><span className="miner-hat" aria-hidden="true" /><NpcEye x={worker.x} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={worker.facing} worker /><span className={`miner-pickaxe ${worker?.facing === 'left' ? 'pickaxe-left' : 'pickaxe-right'}`} aria-hidden="true" /><span className="pixel-body" /><span className="pixel-legs" /></div>; })}<div className="camp-tent" aria-label="Tent"><span /></div>{questReady(game) && <span className="quest-ready-marker" role="img" aria-label="Quest reward ready to claim">!</span>}<InteractionPrompt visible={nearTent(position)} className="tent-quest-prompt" keyName={keyLabel(controls.e)} onClick={() => setMenu('Quests')}>Quests</InteractionPrompt><InteractionPrompt visible={nearTent(position)} className="tent-save-prompt" keyName="F" onClick={saveAtTent}>Save game</InteractionPrompt>{tutorialStep?.id === 'save' && !slotMode && !menu && <span className="tutorial-tent-arrow" aria-hidden="true">▼</span>}<div className="campfire" aria-label="Campfire"><span className="flame" /><span className="fire-logs" /><InteractionPrompt visible={nearby === 'Campfire'} className="campfire-prompt" keyName={keyLabel(controls.e)} onClick={healAtCampfire}>Heal to full</InteractionPrompt></div></>}{collectedOres && <OreFlight flight={collectedOres} />}<span className={`player-ground-shadow ${jumping ? 'shadow-jumping' : ''}`} style={{ left: `${position}%`, opacity: 1 - .55 * jumpHeight / 90, transform: `scale(${1 - .3 * jumpHeight / 90})` }} aria-hidden="true" /><div className={`pixel-character player-character ${newGameFade === 'wake' ? 'player-waking' : ''} ${jumping ? 'jumping' : ''} ${crouching ? 'crouching' : ''} ${walking ? 'walking' : ''} facing-${facing}`} style={{ left: `${position}%`, '--jump-height': `${jumpHeight}px` }} aria-label="Player"><span className="pixel-head" /><span className="pixel-body" /><PlayerLegs game={game} /><PlayerEquipment game={game} /></div>{scene === 'base' && <>{availableNpcs.map(({ name, x, cls, label, skin, moving, speed, direction }) => <div className={`pixel-character npc-character ${cls} ${npcArrival === name ? 'npc-arriving' : ''} ${moving || npcArrival === name ? 'npc-moving' : ''}`} style={{ left: `${x}%`, '--npc-skin': skin, '--walk-speed': `${Math.max(.28, .6 - (speed || .06) * 2)}s`, '--arrival-offset': `${(96 - x) * 9.6}px` }} key={name} aria-label={name}>{npcArrival === name && !npcIntro && <span className="npc-arrival-marker" aria-hidden="true">▼</span>}{name === 'Merchant' && tutorialStep?.id === 'merchant' && !menu && !showDeck && <span className="tutorial-world-arrow" aria-hidden="true">▼</span>}<NpcPrompt visible={nearby === name && !npcArrival} name={name === 'Merchant' ? 'REN' : name === 'Upgrade' ? 'HAL' : name === 'Blacksmith' ? 'AXEL' : name.toUpperCase()} label={label} keyName={keyLabel(controls.e)} onClick={() => talkToNpc(name)} />{name === 'Merchant' && <><InteractionPrompt visible={nearby === name && !npcArrival} className="npc-prompt ren-talk-prompt" keyName="T" onClick={() => setMenu('Ren')}>Talk</InteractionPrompt><span className={`ren-hair ${direction === 'left' ? 'ren-hair-left' : ''}`} aria-hidden="true" />{renHasNews(game) && <span className={`npc-news-marker ${nearby === name ? 'npc-news-near' : ''}`} role="img" aria-label="Ren wants to talk">!</span>}</>}<span className="pixel-head" /><NpcEye x={x} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={direction} brow={name === 'Pets' ? '#694b84' : name === 'Upgrade' ? '#726346' : '#513b32'} />{(name === 'Pets' || name === 'Upgrade') && <span className={`npc-unique-hair ${name === 'Pets' ? 'petkeeper-hair' : 'upgrader-hair'} ${direction === 'left' || npcArrival === name ? 'hair-right' : 'hair-left'}`} aria-hidden="true" />}{name === 'Blacksmith' && <><span className={`blacksmith-helmet ${direction === 'left' || npcArrival === name ? 'helmet-right' : 'helmet-left'}`} aria-hidden="true" /><span className={`blacksmith-sword ${direction === 'left' || npcArrival === name ? 'sword-left' : 'sword-right'}`} aria-hidden="true" /></>}<span className="pixel-body" /><span className="pixel-legs" /></div>)}</>}{scene === 'forest' && forestCleared(game) && (game.farmers || []).map((farmer, index) => { const motion = farmerMotion[index], x = motion?.x ?? farmerCenter(index), near = Math.abs(position - x) <= 4 && Math.abs(position - x) < Math.abs(position - lilyX); const nearest = (game.farmers || []).every((_, other) => other === index || Math.abs(position - x) <= Math.abs(position - (farmerMotion[other]?.x ?? farmerCenter(other)))); return <div className={`pixel-character npc-character farmer-character ${motion?.facing === 'left' ? 'facing-left' : 'facing-right'} ${harvestCues[index] ? 'farmer-harvesting' : ''} ${motion?.moving && !menu && !showDeck && !showSettings && !slotMode && !transitioning ? 'npc-moving' : ''}`} key={`farmer-${index}`} style={{ left: `${x}%`, '--walk-speed': `${Math.max(.28, .6 - (motion?.speed || .06) * 2)}s`, '--npc-skin': ['#b87e5d', '#d2a781', '#8c6049', '#d5ad8d', '#a87855'][index % 5] }} aria-label={`Farmer ${index + 1}`}><span className={`farmer-storage ${near && nearest ? 'farmer-storage-near' : ''}`} aria-label={`Farmer ${index + 1} storage ${farmer.crops.length} of ${farmerCapacity(farmer)}, next harvest ${farmerTimer(farmer, workerNow)}`}>{farmer.crops.length}/{farmerCapacity(farmer)} · {farmerTimer(farmer, workerNow)}</span><NpcPrompt visible={near && nearest} name={`FARMER ${index + 1}`} label="Talk" keyName={keyLabel(controls.e)} onClick={() => openFarmer(index)} /><span className="farmer-figure"><span className="farmer-hat" aria-hidden="true" /><span className="pixel-head" /><NpcEye x={x} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={motion?.facing} worker /><span className="pixel-body" /><span className="pixel-legs" /><span className="farmer-hoe" aria-hidden="true" /></span></div>; })}{scene === 'forest' && forestCleared(game) && game.collectorHired && <div className={`pixel-character npc-character farmer-character gus-character ${gusMotion?.facing === 'left' ? 'facing-left' : 'facing-right'} ${gusMotion?.moving && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${gusMotion?.x ?? 56}%`, '--npc-skin': '#a97454' }} aria-label="Gus"><NpcPrompt visible={Math.abs(position - (gusMotion?.x ?? 56)) <= 4} name="GUS" label="Talk" keyName={keyLabel(controls.e)} onClick={() => setMenu('Gus')} /><span className="farmer-hat" aria-hidden="true" /><span className="pixel-head" /><NpcEye x={gusMotion?.x ?? 56} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={gusMotion?.facing} /><span className="pixel-body" /><span className="pixel-legs" /></div>}{scene === 'forest' && forestCleared(game) && <div className="pixel-character npc-character lily-npc" style={{ left: `${lilyX}%`, '--npc-skin': '#d2a781' }} aria-label="Lily"><NpcPrompt visible={Math.abs(position - lilyX) <= 5} name="LILY" label={game.tutorial?.lilyIntroduced ? 'Farm' : 'Talk'} keyName={keyLabel(controls.e)} onClick={() => setMenu('Lily')} /><span className="lily-hair" aria-hidden="true" /><span className="pixel-head" /><NpcEye x={lilyX} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} brow="#d6aa37" /><span className="pixel-body" /><span className="pixel-legs" /></div>}{scene === 'cave' && game.minerCollectorHired && <div className={`pixel-character npc-character alice-character ${aliceMotion?.moving && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${aliceMotion?.x ?? 62}%`, '--npc-skin': '#d4a17f' }} aria-label="Alice"><NpcPrompt visible={Math.abs(position - (aliceMotion?.x ?? 62)) <= 4} name="ALICE" label="Talk" keyName={keyLabel(controls.e)} onClick={() => setMenu('Alice')} /><span className="alice-hair-back" aria-hidden="true" /><span className="pixel-head" /><span className="alice-hair-front" aria-hidden="true" /><NpcEye x={aliceMotion?.x ?? 62} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={aliceMotion?.facing} brow="#785496" /><span className="pixel-body" /><span className="pixel-legs" /></div>}{scene === 'tower' && <div className="tower-exit" style={{ left: '94%' }}><span className="tower-exit-door" /><InteractionPrompt visible={Math.abs(position - 94) <= 6 && enemies.length === 0} className="tower-exit-prompt" keyName={keyLabel(controls.e)} onClick={enterNextTowerFloor}>Next floor</InteractionPrompt></div>}{scene === 'cave' && (minerRecruited ? (!minerFull || (caveMiners.miner && caveMiners.miner.phase !== 'hidden')) : minerVisible) && <div className={`pixel-character npc-character rocky-miner ${minerRecruited ? 'miner-wandering' : ''} ${minerMoving || (minerRecruited && caveMiners.miner?.moving && !menu && !showDeck && !showSettings) ? 'npc-moving' : ''}`} style={{ left: `${minerRecruited ? caveMiners.miner?.x ?? 50 : minerX}%`, '--npc-skin': '#bd8b68' }} aria-label="Joe">{game.miner?.recruited && <span className="miner-storage" aria-label={`Miner storage ${game.miner.ores.length} of ${minerCapacity(game.miner)}`}>{game.miner.ores.length}/{minerCapacity(game.miner)} · {minerTimer(game.miner, workerNow)}</span>}<NpcPrompt visible={!minerMoving && caveMiners.miner?.phase !== 'leaving' && !minerFull && Math.abs(position - (minerRecruited ? caveMiners.miner?.x ?? 50 : minerX)) <= 5} name="JOE" label={minerRecruited ? 'Talk' : game.tutorial?.joeIntroduced ? 'Recruit' : 'Talk'} keyName={keyLabel(controls.e)} onClick={() => openMiner('miner')} /><span className="pixel-head" /><span className="miner-hat" aria-hidden="true" /><NpcEye x={minerRecruited ? caveMiners.miner?.x ?? 50 : minerX} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={caveMiners.miner?.facing} worker /><span className={`miner-pickaxe ${caveMiners.miner?.facing === 'left' ? 'pickaxe-left' : 'pickaxe-right'}`} aria-hidden="true" /><span className="pixel-body" /><span className="pixel-legs" /></div>}{scene === 'cave' && game.miner2?.recruited && (!miner2Full || (caveMiners.miner2 && caveMiners.miner2.phase !== 'hidden')) && <div className={`pixel-character npc-character rocky-miner miner-two miner-wandering ${caveMiners.miner2?.moving && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${caveMiners.miner2?.x ?? 27}%`, '--npc-skin': '#81583f' }} aria-label="Miner 2"><span className="miner-storage" aria-label={`Miner 2 storage ${game.miner2.ores.length} of ${minerCapacity(game.miner2)}, next ore ${minerTimer(game.miner2, workerNow)}`}>{game.miner2.ores.length}/{minerCapacity(game.miner2)} · {minerTimer(game.miner2, workerNow)}</span><NpcPrompt visible={!miner2Full && Math.abs(position - (caveMiners.miner2?.x ?? 27)) <= 5} name="MINER 2" label="Talk" keyName={keyLabel(controls.e)} onClick={() => openMiner('miner2')} /><span className="pixel-head" /><span className="miner-hat" aria-hidden="true" /><NpcEye x={caveMiners.miner2?.x ?? 27} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={caveMiners.miner2?.facing} worker /><span className={`miner-pickaxe ${caveMiners.miner2?.facing === 'left' ? 'pickaxe-left' : 'pickaxe-right'}`} aria-hidden="true" /><span className="pixel-body" /><span className="pixel-legs" /></div>}{scene === 'cave' && Object.entries(game.extraMiners || {}).map(([key, miner]) => { if (!miner.recruited || (miner.ores.length >= minerCapacity(miner) && (!caveMiners[key] || caveMiners[key].phase === 'hidden'))) return null; const worker = caveMiners[key], x = worker?.x ?? minerHome(key); return <div key={key} className={`pixel-character npc-character rocky-miner miner-two miner-wandering ${worker?.moving && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${x}%`, '--npc-skin': minerSkin(key) }} aria-label={`Miner ${minerNumber(key)}`}><span className="miner-storage">{miner.ores.length}/{minerCapacity(miner)} · {minerTimer(miner, workerNow)}</span><NpcPrompt visible={miner.ores.length < minerCapacity(miner) && Math.abs(position - x) <= 5} name={`MINER ${minerNumber(key)}`} label="Talk" keyName={keyLabel(controls.e)} onClick={() => openMiner(key)} /><span className="pixel-head" /><span className="miner-hat" aria-hidden="true" /><NpcEye x={x} playerX={position} playerMoving={walking} busy={!!(menu || showDeck || showSettings || transitioning)} facing={worker?.facing} worker /><span className={`miner-pickaxe ${worker?.facing === 'left' ? 'pickaxe-left' : 'pickaxe-right'}`} aria-hidden="true" /><span className="pixel-body" /><span className="pixel-legs" /></div>; })}{ADVENTURE_AREAS.includes(scene) && chests.map(chest => { const guards = enemiesGuarding(chest, enemies, scene); const near = Math.abs(position - chest.x) <= 5; return <div className={`treasure-chest ${chest.rare ? 'chest-rare' : ''} ${chest.opened ? 'chest-open' : ''}`} style={{ left: `${chest.x}%` }} key={chest.id} aria-label={chest.opened ? 'Opened chest' : 'Treasure chest'}><span className="chest-lid" /><span className="chest-body" /><span className="chest-lock" />{chestReward?.scene === scene && chestReward.id === chest.id && <ChestReward reward={chestReward} onFinish={() => setChestReward(current => current === chestReward ? null : current)} />}<span className={`chest-status interaction-label ${near && !chest.opened && guards ? 'is-visible' : ''}`} aria-hidden={!(near && !chest.opened && guards)}>Defeat {guards} {guards === 1 ? 'enemy' : 'enemies'} {scene === 'tower' ? 'on this floor' : 'ahead'}</span><InteractionPrompt visible={near && !chest.opened && !guards} className="chest-prompt" keyName={keyLabel(controls.e)} onClick={() => openChest(chest)}>Open chest</InteractionPrompt></div>; })}{(ADVENTURE_AREAS.includes(scene) || scene === 'encounter') && enemies.map(enemy => <div className={`pixel-character npc-character enemy-character ${enemy.moving && ADVENTURE_AREAS.includes(scene) && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${enemy.x}%`, scale: enemy.scale, '--enemy-color': enemyColors[enemy.type] || '#69b44b', '--npc-skin': enemyColors[enemy.type] || '#69b44b' }} key={enemy.id} aria-label={enemy.name}>{tutorialStep?.id === 'enemy' && closestEnemy?.id === enemy.id && <span className="tutorial-world-arrow" aria-hidden="true">▼</span>}{closestEnemy?.id === enemy.id && <span className={`enemy-label ${(enemy.level || game.level) >= game.level + 2 ? 'enemy-dangerous' : ''}`}>{enemy.name}{enemy.elite ? ' · ELITE' : ''} · Lv {enemy.level || game.level}</span>}<InteractionPrompt visible={ADVENTURE_AREAS.includes(scene) && Math.abs(position - enemy.x) <= 8} className="npc-prompt" keyName={keyLabel(controls.e)} onClick={() => beginEncounter(enemy)}>Fight</InteractionPrompt><EnemyFigure />{enemy.type?.startsWith('tower_') && <><span className={`tower-helmet ${enemy.type}`} /><span className={`tower-weapon ${enemy.facing === 'left' ? 'tower-weapon-left' : ''}`} /></>}</div>)}<div className="base-ground" /></div><ArrivalMarker active={!!npcArrival && !npcIntro} /><WorldFog position={position} relaxed={!!(game.tutorial?.completed || game.tutorial?.overviewSeen || game.tutorial?.skipped)} />{tutorialStep?.id === 'explore' && scene === 'base' && !menu && !showDeck && <div className="tutorial-exit-arrow" aria-hidden="true">▶</div>}{quickCollectMiner && !(scene === 'base' && nearTent(position)) && <div className="quick-collect-prompt" style={{ '--fog-x': `${fogPosition(position)}%` }} role="status"><span className="prompt-key">F</span> · Collect ores</div>}<div className="base-actions">{(rockyPassCleared(game) || hiredMinerKeys(game).length > 0) && ['base', ...ADVENTURE_AREAS].includes(scene) && <button className={`inventory-control ${collectorCues.miners ? 'collector-payout-button' : ''}`} disabled={!!npcArrival} onClick={() => setMenu('Miners')} aria-label="Open miner progress">{collectorCues.miners && <span key={collectorCues.miners.key} className="collector-payout" role="status" onAnimationEnd={event => { if (event.target === event.currentTarget) setCollectorCues(previous => previous.miners?.key === collectorCues.miners.key ? { ...previous, miners: null } : previous); }}><span className="collector-payout-item" aria-hidden="true">⛏</span>+{collectorCues.miners.amount} gold</span>}<span className="control-label">Miners</span><span className="control-icon"><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#4a3530" d="M2 1h9v1h2v2h1v3h-2V5h-2V4H8v2H7v2H6v2H5v2H4v2H1v-2h1v-2h1V8h1V6h1V4H2z"/><path fill="#b0bdc0" d="M3 2h8v1h2v3h-1V4h-2V3H6v1H3z"/><path fill="#d7e1d9" d="M4 2h6v1H4z"/><path fill="#b57b4b" d="M6 5h2v2H7v2H6v2H5v2H4v1H2v-2h1v-2h1V8h1V6h1z"/></svg></span></button>}{['base', ...ADVENTURE_AREAS].includes(scene) && <button className="inventory-control" disabled={!!npcArrival} onClick={() => setMenu('Map')} aria-label="Open map"><span className="control-label">Map</span><span className="control-icon"><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#4d3e33" d="M1 3h4V2h6v1h4v11h-4v1H5v-1H1z"/><path fill="#dfcb98" d="M2 4h3v9H2zm4-1h4v10H6zm5 1h3v9h-3z"/><path fill="#967951" d="M5 3h1v10H5zm5 0h1v10h-1z"/><path fill="#b34b45" d="M8 5h1v1h1v2H9v1H8V8H7V6h1z"/></svg></span></button>}<button className="inventory-control tutorial-click-anchor" onClick={() => setShowDeck(true)}>{tutorialStep?.id === 'deck-open' && <TutorialClickArrow />}<span className="control-label">Deck</span><span className="control-icon"><PixelIcon type="deck" /></span></button><button className="inventory-control" onClick={() => setMenu('Inventory')}><span className="control-label">Inventory</span><span className="control-icon"><PixelIcon type="inventory" /></span></button><QuestButton game={game} open={() => setMenu('Quests')} />{(game.farmers || []).length > 0 && <button className={`inventory-control ${collectorCues.farmers ? 'collector-payout-button' : ''}`} onClick={() => setMenu('Farmers')} aria-label="Open farmer progress">{collectorCues.farmers && <span key={collectorCues.farmers.key} className="collector-payout" role="status" onAnimationEnd={event => { if (event.target === event.currentTarget) setCollectorCues(previous => previous.farmers?.key === collectorCues.farmers.key ? { ...previous, farmers: null } : previous); }}><span className="collector-payout-item" aria-hidden="true">🌾</span>+{collectorCues.farmers.amount} gold</span>}<span className="control-label">Farmers</span><span className="control-icon"><CropIcon item={cropCatalog[0]} /></span></button>}</div></section>}
    {started && scene === 'battle' && <><button className="inventory-control battle-deck-button" disabled={actionsLocked} onClick={() => setShowDeck(true)}><span className="control-label">Deck</span><span className="control-icon"><PixelIcon type="deck" /></span></button>
    {!game.result && <div className="battle-energy" aria-label={`Energy ${game.energy}`}><span className="inline-pixel" aria-hidden="true"><PixelGlyph symbol="⚡" /></span> {game.energy}</div>}
    {!game.battleEnemies?.length && game.phase === 'player' && !game.result && game.stunTurns > 0 && <div className="enemy-intent"><span>Enemy stunned · skips turn</span></div>}
    {!game.battleEnemies?.length && game.phase === 'player' && !game.result && !game.stunTurns && <div className="enemy-intent" aria-label={`Enemy intends ${game.enemyMove.name}: ${Math.floor(game.enemyMove.damage * (game.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(game))} damage ${game.enemyMove.hits} times`}><span>Next attack</span><div className="card enemy-attack-card intent-card"><EnemyCard move={{ ...game.enemyMove, damage: Math.floor(game.enemyMove.damage * (game.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(game)) }} /></div></div>}
    {game.phase === 'enemy' && !game.result && game.stunTurns > 0 && <div className="turn-banner" role="status">Enemy stunned!</div>}
    {!game.result && ((game.phase === 'enemy' && !game.stunTurns) || (game.phase === 'impact' && game.enemyAttackLanded > 0)) && <EnemyAttackAnimation key={game.enemyTurnIndex || 0} enemyIndex={game.enemyTurnIndex || 0} move={game.enemyMove} hit={game.enemyAttackLanded || 0} exiting={game.phase === 'impact'} />}
    {game.phase === 'drawing' && !game.result && <div className="turn-banner" role="status">Your turn</div>}
    {playingCard && cardActionStarted && <div className={`play-animation play-${playingCard.role}`} style={cardHits(playingCard) > 1 ? { animationDuration: `${attackAnimationDuration(playingCard)}ms` } : undefined} aria-hidden="true"><div className={`card ${playingCard.role} ${rarityClass(playingCard)}`}><CardFace card={playingCard} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={(1 + .05 * (game.skills?.attack || 0)) * (game.focused ? 2 : 1) * (1 + (activePet(game)?.attackPercent || 0) / 100)} /></div>{['blk', 'parry', 'ember_shield', 'decoy_log'].includes(playingCard.role) && <span className="shield-effect"><PixelGlyph symbol="🔰" /></span>}</div>}

    {playingCard && cardActionStarted && cardHits(playingCard) > 1 && ['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul', 'frost', 'rock_sling', ...newAttackRoles].includes(playingCard.role) && (allEnemyRoles.has(playingCard.role) && game.battleEnemies?.length ? game.battleEnemies.map((enemy, index) => enemy.enemyHealth > 0 && <AttackHitEffects key={enemy.enemyAppearance?.id ?? index} card={playingCard} hit={attackHitIndex} target={index} count={game.battleEnemies.length} />) : <AttackHitEffects card={playingCard} hit={attackHitIndex} target={game.targetEnemy || 0} count={game.battleEnemies?.length || 1} />)}

    {game.result === 'You win!' && <VictoryRewards game={game} setGame={setGame} continueExploring={continueExploring} returnFromVictory={returnFromVictory} />}
    <div id="deck" aria-label="Your hand" style={{ '--hand-scale': Math.min(1, 5 / Math.max(1, game.hand.length)) }}>
      {game.hand.filter(card => card.id !== playingCard?.id).map((card, index) => <button style={{ animationDelay: `${index * 70}ms` }} key={card.id} className={`card ${card.role} ${rarityClass(card)}`} disabled={!!game.result || game.phase !== 'player' || !!playingCard || tutorialStep?.id === 'target' || game.energy < cardCost(card) || ((card.role === 'shadow_duo' && game.shadowUsed) || (card.role === 'beast_tails' && game.beastUsed))} onClick={() => playCard(card)} aria-label={`${cardInfo[card.role].name}: ${['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge'].includes(card.role) ? card.value + powerDamageBonus(game.power) + gearBonus(game, 'attack') : card.role === 'blk' ? 2 * (card.value + gearBonus(game, 'block')) : card.role === 'frost' ? card.value : card.role === 'other' ? 1 : card.value}. ${cardInfo[card.role].description}`}>
        {tutorialStep?.id === 'play' && !playingCard && game.phase === 'player' && game.hand.find(item => cardCost(item) <= game.energy && !(item.role === 'shadow_duo' && game.shadowUsed) && !(item.role === 'beast_tails' && game.beastUsed))?.id === card.id && <TutorialClickArrow />}<CardFace card={card} battleGame={game} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={(1 + .05 * (game.skills?.attack || 0)) * (game.focused ? 2 : 1) * (1 + (activePet(game)?.attackPercent || 0) / 100)} />
      </button>)}
    </div></>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
