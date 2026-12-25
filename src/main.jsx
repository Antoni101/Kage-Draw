import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../layout.css';

const random = (max) => Math.floor(Math.random() * max) + 1;
const shopCards = [
  { role: 'slash', value: 9, price: 10 },
  { role: 'headbutt', value: 14, price: 45 }, { role: 'charge', value: 11, price: 40 }, { role: 'parry', value: 80, price: 50 },
  { role: 'zap', value: 6, price: 30 }, { role: 'heal', value: 12, price: 40 }, { role: 'frost', value: 3, price: 45 }, { role: 'spark', value: 2, price: 30 }, { role: 'focus', value: 2, price: 45 },
  { role: 'flurry', value: 3, price: 50 }, { role: 'fireball', value: 5, price: 50 },
  { role: 'soul', value: 6, price: 50 }, { role: 'blk', value: 7, price: 30 },
  { role: 'str', value: 2, price: 35 }, { role: 'erg', value: 2, price: 45 },
  { role: 'other', value: 1, price: 50 },
];
const starterPrices = { punch: { value: 5, price: 15 }, kick: { value: 6, price: 20 }, stomp: { value: 7, price: 25 } };
const cardBuyPrice = card => {
  const base = shopCards.find(entry => entry.role === card.role) || starterPrices[card.role];
  if (!base) return 10;
  const factor = ['focus', 'other'].includes(card.role) ? 1 : Math.max(.2, card.value / base.value);
  return Math.max(5, Math.round(base.price * factor / 5) * 5);
};
const cardSellPrice = card => Math.max(5, Math.round(cardBuyPrice(card) / 10) * 5);
const defaultCharacter = { skin: '#e3bd93', shirt: '#6f9ec8', hasShirt: false };
const defaultControls = { a: 'a', d: 'd', w: 'w', s: 's', e: 'e', shift: 'shift' };
const controlLabels = { a: 'Move left', d: 'Move right', w: 'Jump', s: 'Crouch', e: 'Interact', shift: 'Sprint' };
const keyLabel = key => key === ' ' ? 'Space' : key === 'shift' ? 'Shift' : key.toUpperCase();
const enemyMoves = [
  { id: 'rend', name: 'Rending Slash', icon: '🪓', hits: 1, factor: 1 },
  { id: 'claw', name: 'Claw', icon: '🐾', hits: 2, factor: .55 },
  { id: 'stomp', name: 'Stomp', icon: '🦶', hits: 1, factor: 1.25 },
  { id: 'bite', name: 'Bite', icon: '🦷', hits: 1, factor: .9 },
];
function rollEnemyMove(power) {
  const move = enemyMoves[Math.floor(Math.random() * enemyMoves.length)];
  return { ...move, damage: Math.max(1, Math.round((power + Math.floor(Math.random() * 6)) * move.factor)) };
}
function PixelGlyph({ symbol }) {
  const ref = useRef(null);
  useEffect(() => {
    const ctx = ref.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 20, 20);
    ctx.font = '16px "Apple Color Emoji", "Segoe UI Emoji", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(symbol, 10, 11, 19);
  }, [symbol]);
  return <canvas className="pixel-glyph" ref={ref} width="20" height="20" aria-hidden="true" />;
}
function EnemyCard({ move }) {
  return <><span className="enemy-card-mark">☠</span><span className="card-title">{move.name}</span><span className="card-art"><PixelGlyph symbol={move.icon} /></span><span className="card-description">{move.hits > 1 ? `${move.damage} damage × ${move.hits}` : `Deal ${move.damage} damage`}</span></>;
}
const potions = {
  health: { name: 'Health potion', icon: '❤️', price: 20, description: 'Restore 30 health.' },
  energy: { name: 'Energy potion', icon: '⚡', price: 25, description: 'Gain 2 energy during your turn.' },
  poison: { name: 'Poison potion', icon: '☠️', price: 30, description: 'Deal 3 damage for 3 enemy turns.' },
};
const gearCatalog = [
  { id: 'helmet', name: 'Iron Helmet', icon: '🪖', slot: 'Helmet', block: 1, price: 30 },
  { id: 'chest', name: 'Iron Chestplate', icon: '🥋', slot: 'Chest', block: 2, price: 45 },
  { id: 'legs', name: 'Iron Legguards', icon: '👖', slot: 'Legs', block: 1, price: 30 },
  { id: 'relic', name: 'Amber Relic', icon: '💎', slot: 'Relic', attack: 1, block: 1, price: 45, description: '+1 attack and block.' },
  { id: 'blood_ring', name: 'Blood Ring', icon: '💍', slot: 'Relic', price: 65, description: 'Heal 1 health per damaging card hit.' },
  { id: 'battery', name: 'Old Battery', icon: '🔋', slot: 'Relic', price: 25, description: '+1 energy each turn.' },
  { id: 'lucky_coin', name: 'Lucky Coin', icon: '🪙', slot: 'Relic', price: 60, description: 'Gain 25% more fight gold.' },
  { id: 'snake_fang', name: 'Snake Fang', icon: '🦷', slot: 'Relic', price: 60, description: 'Each damaging card hit has a 25% chance to apply poison (2 damage per turn for 3 turns).' },
];
const junkCatalog = [
  { id: 'bent_coin', name: 'Bent Coin', icon: '🔩', value: 8 },
  { id: 'old_boot', name: 'Worn Boot', icon: '🥾', value: 12 },
  { id: 'rusty_cog', name: 'Rusty Cog', icon: '⚙️', value: 18 },
  { id: 'odd_gem', name: 'Chipped Gem', icon: '💠', value: 25 },
];
function inventoryItem(type) {
  if (potions[type]) return { ...potions[type], kind: 'potion' };
  if (type?.startsWith('gear:')) { const item = gearCatalog.find(entry => entry.id === type.slice(5)); return item && { ...item, kind: 'gear', description: item.description || `${item.slot} · ${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}` }; }
  if (type?.startsWith('junk:')) { const item = junkCatalog.find(entry => entry.id === type.slice(5)); return item && { ...item, kind: 'junk', description: `Sell to the merchant for ${item.value} gold.` }; }
  return null;
}
const enemyColors = { goblin: '#69b44b', skeleton: '#a1cb86', spider: '#a160ba', golem: '#918b80', rockling: '#a0917b' };
function createEnemies(area = 'field', playerLevel = 1) {
  const surfaceTypes = [
    { name: 'Goblin', type: 'goblin', color: '#69b44b', scale: .85 },
    { name: 'Skeleton', type: 'skeleton', color: '#a1cb86', scale: 1 },
    { name: 'Spider', type: 'spider', color: '#a160ba', scale: 1.1 },
  ];
  const rockTypes = [{ name: 'Stone Golem', type: 'golem', color: '#918b80', scale: 1.15 }, { name: 'Rockling', type: 'rockling', color: '#a0917b', scale: .85 }];
  const types = area === 'cave' ? rockTypes : surfaceTypes;
  const count = 3 + Math.floor(Math.random() * 2);
  return Array.from({ length: count }, (_, index) => {
    const type = types[Math.floor(Math.random() * types.length)];
    const x = 23 + index * (62 / (count - 1)) + (Math.random() - .5) * 8;
    return { ...type, id: index, level: area === 'cave' ? playerLevel + 2 + Math.floor(Math.random() * 2) : 1, x, spawnX: x, direction: Math.random() < .5 ? -1 : 1, scale: type.scale * (.9 + Math.random() * .2) };
  });
}
function createChests(area = 'field') {
  return area === 'cave' ? [{ id: 'cave-entry', x: 54, direction: 'left', gold: 20 + Math.floor(Math.random() * 11), opened: false }, { id: 'cave-depths', x: 12, direction: 'left', gold: 35 + Math.floor(Math.random() * 16), opened: false }] : [{ id: 'trail', x: 56, gold: 12 + Math.floor(Math.random() * 9), opened: false }, { id: 'far', x: 88, gold: 20 + Math.floor(Math.random() * 16), opened: false }];
}
function enemiesGuarding(chest, enemies) {
  return enemies.filter(enemy => chest.direction === 'left' ? (enemy.spawnX ?? enemy.x) > chest.x : (enemy.spawnX ?? enemy.x) < chest.x).length;
}
const eggCatalog = [
  { id: 'forest', name: 'Forest Egg', icon: '🥚', price: 40, pets: [ { name: 'Fox', icon: '🦊', attack: 4 }, { name: 'Turtle', icon: '🐢', block: 4 } ] },
  { id: 'mystic', name: 'Mystic Egg', icon: '🌟', price: 60, pets: [ { name: 'Dragon', icon: '🐉', attack: 6 }, { name: 'Owl', icon: '🦉', block: 6 } ] },
];
const hasRelic = (game, id) => (game.equipment || []).includes(id);
const gearBonus = (game, stat) => gearCatalog.filter(item => (game.equipment || []).includes(item.id)).reduce((sum, item) => sum + (item[stat] || 0), 0);
function shuffle(cards) {
  const result = [...cards];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function drawCards(game, count) {
  let draw = [...game.draw], discard = [...game.discard], hand = [...game.hand];
  while (hand.length < count && (draw.length || discard.length)) {
    if (!draw.length) { draw = shuffle(discard); discard = []; }
    hand.push(draw.pop());
  }
  return { ...game, draw, discard, hand };
}
function makeEnemyStats(level) {
  const enemyMaxHealth = Math.ceil((level === 1 ? 48 + Math.floor(Math.random() * 13) : 80 + level * 15 + Math.floor(Math.random() * 21)) / 2);
  const enemyPower = level === 1 ? 3 + Math.floor(Math.random() * 3) : 6 + level * 2 + Math.floor(Math.random() * 5);
  return { enemyMaxHealth, enemyHealth: enemyMaxHealth, enemyPower, enemyMove: rollEnemyMove(enemyPower) };
}
function newGame(level = 1, previousCards = null, gold = 10, backpack = [], crew = [], progress = {}) {
  const starterPool = [ { role: 'punch', value: 5 }, { role: 'kick', value: 6 }, { role: 'stomp', value: 7 } ];
  const cards = previousCards ?? Array.from({ length: 3 }, (_, index) => ({ ...starterPool[Math.floor(Math.random() * starterPool.length)], id: `starter-${index}` }));
  const enemyStats = makeEnemyStats(level);
  const maxHealth = 100 + (level - 1) * 10;
  return { level, character: progress.character || defaultCharacter, xp: progress.xp || 0, metNpcs: progress.metNpcs || {}, introducedNpcs: progress.introducedNpcs || { Merchant: true }, reward: null, rewardStage: 0, upgradeCount: progress.upgradeCount || 0, gold, backpack, bagCapacity: progress.bagCapacity || 10, crew, eggs: progress.eggs || [], pets: progress.pets || [], activePet: progress.activePet ?? null, ownedGear: progress.ownedGear || [], equipment: progress.equipment || [], tutorial: progress.tutorial || {}, maxHealth, health: maxHealth, block: 0, energy: 3 + (hasRelic(progress, 'battery') ? 1 : 0), power: level, weakTurns: 0, parry: 0, focused: false, ...enemyStats, healthRebalance: 1, burn: [], poison: [], cards, draw: shuffle(cards), discard: [], hand: [], phase: 'player', result: null, playerHit: 0, enemyHit: 0, playerDamage: 0, enemyDamage: 0 };
}
const xpNeeded = level => 100 + (level - 1) * 25;
function awardVictory(game) {
  const gained = 50;
  const baseGold = game.enemyAppearance?.area === 'cave' ? 38 + Math.floor(Math.random() * 16) : 28 + Math.floor(Math.random() * 20);
  const gold = hasRelic(game, 'lucky_coin') ? Math.round(baseGold * 1.25) : baseGold;
  const threshold = xpNeeded(game.level);
  const total = game.xp + gained;
  const leveled = total >= threshold;
  const dropped = game.backpack.length < game.bagCapacity && Math.random() < .25 ? junkCatalog[Math.floor(Math.random() * junkCatalog.length)] : null;
  return { ...game, backpack: dropped ? [...game.backpack, `junk:${dropped.id}`] : game.backpack, level: game.level + (leveled ? 1 : 0), xp: leveled ? total - threshold : total, gold: game.gold + gold, result: 'You win!', phase: 'finished', rewardStage: 0, reward: { gained, oldXp: game.xp, threshold, oldLevel: game.level, leveled, gold, junk: dropped } };
}
const cardInfo = {
  slash: { icon: '⚔️', name: 'Slash', description: 'Deal damage', cost: 1 },
  punch: { icon: '👊', name: 'Punch', description: 'Deal damage', cost: 1 },
  kick: { icon: '🦶', name: 'Kick', description: 'Deal damage', cost: 1 },
  stomp: { icon: '💥', name: 'Stomp', description: 'Deal damage', cost: 1 },
  headbutt: { icon: '🤕', name: 'Headbutt', description: 'Deal heavy damage', cost: 2 },
  charge: { icon: '🐂', name: 'Charge', description: 'Deal damage', cost: 2 },
  parry: { icon: '🛡️', name: 'Parry', description: 'Block and reflect the next attack', cost: 2 },
  zap: { icon: '⚡', name: 'Zap', description: 'Deal magic damage', cost: 1 },
  heal: { icon: '💚', name: 'Heal', description: 'Restore health', cost: 1 },
  frost: { icon: '❄️', name: 'Frost', description: 'Weaken the enemy', cost: 1 },
  spark: { icon: '✨', name: 'Spark', description: 'Deal magic damage', cost: 0 },
  focus: { icon: '🔮', name: 'Focus', description: 'Double the next card’s damage', cost: 1 },
  flurry: { icon: '⚔️', name: 'Flurry', description: 'Strike three times', cost: 2 },
  fireball: { icon: '🔥', name: 'Fireball', description: 'Damage and burn', cost: 2 },
  soul: { icon: '🩸', name: 'Soul Drain', description: 'Damage and heal', cost: 2 },
  blk: { icon: '🔰', name: 'Block', description: 'Gain block', cost: 1 },
  str: { icon: '💪', name: 'Strength', description: 'Increase attack power', cost: 1 },
  erg: { icon: '⚡', name: 'Energy', description: 'Gain energy', cost: 1 },
  other: { icon: '↪', name: 'Redraw', description: 'Draw a new hand', cost: 1 },
};
const cardCost = card => cardInfo[card.role]?.cost ?? 1;
function migrateGame(game) {
  const migrate = cards => cards.map(card => ({ ...card, role: ({ atk: 'slash', pierce: 'slash', burn: 'fireball', leech: 'soul' })[card.role] || card.role, value: card.role === 'pierce' || (card.role === 'slash' && card.value < 9) ? 9 : card.value }));
  const equipment = (game.equipment || []).filter(id => id !== 'weapon' && id !== 'shield');
  const backpack = [...(game.backpack || [])];
  for (const id of game.ownedGear || []) if (gearCatalog.some(item => item.id === id) && !equipment.includes(id) && !backpack.includes(`gear:${id}`)) backpack.push(`gear:${id}`);
  return { character: defaultCharacter, maxHealth: 100 + (game.level - 1) * 10, burn: [], poison: [], crew: [], eggs: [], pets: [], activePet: null, ownedGear: [], xp: 0, metNpcs: {}, reward: null, rewardStage: 0, ...game,  enemyMaxHealth: game.healthRebalance ? (game.enemyMaxHealth || 100) : Math.ceil((game.enemyMaxHealth || 100) / 2), enemyHealth: game.healthRebalance ? game.enemyHealth : Math.ceil(game.enemyHealth / 2), healthRebalance: 1, enemyMove: game.enemyMove || { ...enemyMoves[0], damage: game.enemyAttack || 10 }, cards: migrate(game.cards), hand: migrate(game.hand), draw: migrate(game.draw), discard: migrate(game.discard), equipment, backpack, introducedNpcs: game.introducedNpcs || { Merchant: true, Upgrade: game.level >= 2, Blacksmith: game.level >= 3, Pets: game.level >= 4 }, tutorial: { ...game.tutorial, deckOpened: game.tutorial?.deckOpened || !!game.tutorial?.leftHouse }, bagCapacity: Math.max(game.bagCapacity || 10, backpack.length) };
}
function CardFace({ card, power = 0, blockBonus = 0 }) {
  const info = cardInfo[card.role];
  const value = card.value + (['slash', 'punch', 'kick', 'stomp', 'flurry', 'headbutt', 'charge'].includes(card.role) ? power : card.role === 'blk' ? blockBonus : 0);
  const detail = ['slash', 'punch', 'kick', 'stomp', 'headbutt', 'charge', 'zap', 'spark'].includes(card.role) ? `Deal ${value} damage` : card.role === 'flurry' ? `Deal ${value} damage 3 times` : card.role === 'fireball' ? `Deal ${value} damage, burn ${value} for 3 turns` : card.role === 'soul' ? `Deal ${value} damage and heal` : card.role === 'parry' ? `Block next attack, reflect ${value}%` : card.role === 'heal' ? `Heal ${value} health` : card.role === 'frost' ? `Enemy deals 25% less damage for ${value} turns` : card.role === 'focus' ? 'Next card deals double damage' : card.role === 'blk' ? `Gain ${value} block` : card.role === 'str' ? `Gain ${value} power` : card.role === 'erg' ? `Gain ${value} energy` : 'Discard your hand and draw 5 cards';
  return <><span className="card-cost">{info.cost}</span><span className="card-title">{info.name}</span><span className="card-art"><PixelGlyph symbol={info.icon} /></span><span className="card-description">{detail}</span></>;
}
function HealthBar({ label, health, enemy = false, dangerous = false, hit = 0, damage = 0, block = 0, maxHealth = 100 }) {
  return <div className={`health ${enemy ? 'health-enemy' : 'health-player'} ${dangerous ? 'health-dangerous' : ''}`}>
    {block > 0 && <span className="shield-badge" key={block} aria-label={`${block} block`}><span className="inline-pixel"><PixelGlyph symbol="🛡" /></span><strong>{block}</strong></span>}
    <div className="health-heading"><span>{label}</span></div>
    {hit > 0 && <span key={`damage-${hit}`} className="damage-number" aria-label={`${damage} health lost`}>−{damage}</span>}
    <div key={hit} className={`health-track ${hit ? 'health-hit' : ''}`} role="progressbar" aria-label={`${label} health`} aria-valuemin={0} aria-valuemax={maxHealth} aria-valuenow={health}>
      <div className="health-fill" style={{ width: `${Math.max(0, Math.min(100, health / maxHealth * 100))}%` }} /><span className="health-numbers" aria-hidden="true">{health} / {maxHealth}</span>
    </div>
  </div>;
}
const SAVE_KEY = 'grimdraw-save-v1';
const AUTOSAVE_KEY = 'grimdraw-autosave-v1';
const AUTO_OPTION_KEY = 'grimdraw-autosave-enabled';
const slotKey = slot => `grimdraw-manual-slot-${slot}-v1`;
function loadSave(key = SAVE_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && saved.version === 1 && saved.game && Array.isArray(saved.game.cards) && Array.isArray(saved.game.hand) && Array.isArray(saved.game.draw) && Array.isArray(saved.game.discard) && ['base', 'field', 'cave', 'house', 'battle', 'encounter'].includes(saved.scene)) return saved;
  } catch { /* A missing or invalid save starts a fresh run. */ }
  return null;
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
const dialogueHighlights = /(A\s*\/\s*D|Shift|10 gold|heal to full|good luck|\b(?:E|deck|cards?|merchant|campfire|slash|controls?|energy|block|enemy intent|battle|explore|attack|attacks|potions?|trade|equipment|eggs?|companion|upgrade|stronger|settings|save|load|autosave|slots?|chests?|pets?)\b)/gi;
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
function GuideDialogue({ message, inBattle, aboveDialogue = false, onContinue }) {
  const [visible, setVisible] = useState(true);
  const [length, setLength] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches ? message.length : 0);
  useEffect(() => {
    if (length >= message.length) return;
    const timer = setTimeout(() => setLength(current => Math.min(message.length, current + 1)), 24);
    return () => clearTimeout(timer);
  }, [length, message]);
  if (!visible) return <button className={`guide-reopen ${inBattle ? 'guide-battle' : ''} ${aboveDialogue ? 'guide-above-dialogue' : ''}`} onClick={() => setVisible(true)}>Tutorial</button>;
  return <aside className={`guide-dialogue ${inBattle ? 'guide-battle' : ''} ${aboveDialogue ? 'guide-above-dialogue' : ''}`} aria-label="Guide dialogue">
    <div className="guide-heading"><strong>GUIDE</strong><button onClick={() => setVisible(false)} aria-label="Close guide">×</button></div>
    <p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p>
    <span className="screen-reader-only" aria-live="polite">{message}</span>
    <button className="guide-continue" onClick={() => length < message.length ? setLength(message.length) : onContinue ? onContinue() : setVisible(false)}>{length < message.length ? 'Show text' : onContinue ? 'Next' : 'Close'}</button>
  </aside>;
}
function MapPreview({ area }) {
  if (area === 'base') return <svg viewBox="0 0 80 48" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true"><path fill="#8bbbc8" d="M0 0h80v48H0z"/><path fill="#789c83" d="M0 28L14 16l12 10 15-17 16 17 11-10 12 12v20H0z"/><path fill="#63513f" d="M0 36h80v12H0z"/><path fill="#b28e61" d="M25 36l9-16 9 16z"/><path fill="#4b3531" d="M32 36l3-9 3 9z"/><path fill="#f48538" d="M51 36l2-7 2 4 2-5 3 8z"/></svg>;
  if (area === 'field') return <svg viewBox="0 0 80 48" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true"><path fill="#303347" d="M0 0h80v48H0z"/><path fill="#e2d1a6" d="M60 5h8v8h-8z"/><path fill="#242d38" d="M0 31l14-14 13 12 13-19 17 19 11-12 12 14v17H0z"/><path fill="#52473b" d="M0 37h80v11H0z"/><path fill="#456453" d="M18 37V24h5v13zm40 0V21h5v16z"/></svg>;
  return <svg viewBox="0 0 80 48" preserveAspectRatio="xMidYMid slice" shapeRendering="crispEdges" aria-hidden="true"><path fill="#403c3e" d="M0 0h80v48H0z"/><path fill="#28272b" d="M0 0h80v12L68 7l-8 12-9-13-9 9-8-10-12 14-9-13L0 14z"/><path fill="#5f5953" d="M0 37h80v11H0z"/><path fill="#918b80" d="M34 31v-9h4v-4h8v4h4v9h-3v6H37v-6z"/></svg>;
}
function App() {
  const [viewScale, setViewScale] = useState(() => Math.min(window.innerWidth / 960, window.innerHeight / 720) * 0.85);
  useEffect(() => {
    const resize = () => setViewScale(Math.min(window.innerWidth / 960, window.innerHeight / 720) * 0.85);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const [autosave, setAutosave] = useState(() => { try { return localStorage.getItem(AUTO_OPTION_KEY) === 'true'; } catch { return false; } });
  const [saved] = useState(() => { try { return localStorage.getItem(AUTO_OPTION_KEY) === 'true' ? loadSave(AUTOSAVE_KEY) : null; } catch { return null; } });
  const [game, setGame] = useState(() => saved?.game ? migrateGame(saved.game) : newGame());
  const [scene, setScene] = useState(() => saved?.scene === 'house' ? 'base' : saved?.scene || 'base');
  const [started, setStarted] = useState(false);
  const [choosingTutorial, setChoosingTutorial] = useState(false);
  const [choosingCharacter, setChoosingCharacter] = useState(false);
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
  const transitioning = false;
  function changeScene(next) {
    setWalking(false);
    movementKeys.current = { a: false, d: false, shift: false };
    setScene(next);
  }
  const [audioChoice, setAudioChoice] = useState(false);
  const [audioPrompt, setAudioPrompt] = useState(true);
  const menuAudio = useRef(null);
  const homeAudio = useRef(null);
  const fightAudio = useRef(null);
  const activeTrack = !started ? 'menu' : scene === 'battle' || scene === 'encounter' ? 'fight' : 'home';
  function chooseAudio(enabled) {
    const audio = { menu: menuAudio, home: homeAudio, fight: fightAudio }[activeTrack].current;
    if (enabled && audio) {
      if (audio.paused) audio.volume = 0;
      audio.play().catch(() => {});
    }
    setAudioChoice(enabled);
  }
  useEffect(() => {
    const tracks = { menu: menuAudio.current, home: homeAudio.current, fight: fightAudio.current };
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
  const [jumping, setJumping] = useState(false);
  const [crouching, setCrouching] = useState(false);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState('right');
  const movementKeys = useRef({ a: false, d: false, shift: false });
  const [enemies, setEnemies] = useState(() => Array.isArray(saved?.world?.enemies) ? saved.world.enemies : createEnemies());
  const [chests, setChests] = useState(() => Array.isArray(saved?.world?.chests) ? saved.world.chests : createChests());
  const claimedChests = useRef(new Set((saved?.world?.chests || []).filter(chest => chest.opened).map(chest => chest.id)));
  const [stock, setStock] = useState(() => {
    const shop = saved?.world?.shop;
    return Array.isArray(shop?.stock) && shop.refreshAt > Date.now() ? shop.stock.map(item => shopCards.find(card => card.role === item.role)).filter(Boolean) : shuffle(shopCards).slice(0, 4);
  });
  const [shopRefreshAt, setShopRefreshAt] = useState(() => saved?.world?.shop?.refreshAt > Date.now() && Array.isArray(saved?.world?.shop?.stock) ? saved.world.shop.refreshAt : Date.now() + 180000);
  const safeUntil = useRef(0);
  useEffect(() => {
    if (!autosave || !started || transitioning) return;
    try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ version: 1, game, scene, position, world: { enemies, chests, shop: { stock, refreshAt: shopRefreshAt } } })); } catch { /* Browser storage may be unavailable. */ }
  }, [autosave, started, transitioning, game, scene, position, chests, stock, shopRefreshAt]);
  useEffect(() => { try { localStorage.setItem(AUTO_OPTION_KEY, String(autosave)); } catch { /* Browser storage may be unavailable. */ } }, [autosave]);
  useEffect(() => {
    if (['base', 'field', 'cave'].includes(scene)) setGame(current => ({ ...current, hand: [], discard: [], draw: [...current.cards] }));
  }, [scene]);
  const [shopNow, setShopNow] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setShopNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (shopNow < shopRefreshAt) return;
    setStock(shuffle(shopCards).slice(0, 4));
    setShopRefreshAt(Date.now() + 180000);
  }, [shopNow, shopRefreshAt]);
  const visibleStock = game.tutorial.bought || game.tutorial.skipped ? stock : [shopCards[0], ...stock.filter(item => item.role !== 'slash')].slice(0, 4);
  const secondsToRefresh = Math.max(0, Math.ceil((shopRefreshAt - shopNow) / 1000));
  const [npcs, setNpcs] = useState([
    { name: 'Merchant', x: 27, center: 27, cls: 'merchant-npc', label: 'Shop', skin: '#e3bd93' },
    { name: 'Upgrade', x: 35, center: 35, cls: 'upgrade-npc', label: 'Upgrade', skin: '#e3bd93' },
    { name: 'Blacksmith', x: 65, center: 65, cls: 'blacksmith-npc', label: 'Shop', skin: '#e3bd93' },
    { name: 'Pets', x: 73, center: 73, cls: 'recruiter-npc', label: 'Eggs & pets', skin: '#e3bd93' },
  ]);
  const [npcArrival, setNpcArrival] = useState(null);
  const [npcIntro, setNpcIntro] = useState(null);
  const eligibleNpcs = npcs.filter(npc => game.level >= ({ Merchant: 1, Upgrade: 2, Blacksmith: 3, Pets: 4 }[npc.name] || 1));
  const availableNpcs = eligibleNpcs.filter(npc => game.introducedNpcs?.[npc.name] || npcArrival === npc.name);
  const [showDeck, setShowDeck] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [slotMode, setSlotMode] = useState(null);
  const [slotConfirm, setSlotConfirm] = useState(null);
  const [slotRevision, setSlotRevision] = useState(0);
  const [menu, setMenu] = useState(null);
  const [areaWarning, setAreaWarning] = useState('');
  useEffect(() => {
    if (!areaWarning) return;
    const timer = setTimeout(() => setAreaWarning(''), 3000);
    return () => clearTimeout(timer);
  }, [areaWarning]);
  const [merchantTab, setMerchantTab] = useState('cards');
  useEffect(() => {
    if (menu === 'Merchant') setMerchantTab('cards');
  }, [menu]);
  const [theme, setTheme] = useState(() => localStorage.getItem('grimdraw-theme') || 'dark');
  useEffect(() => { try { localStorage.setItem('grimdraw-theme', theme); } catch {} document.body.style.background = theme === 'light' ? '#e6dfd2' : '#101116'; }, [theme]);
  const [playingCard, setPlayingCard] = useState(null);
  const [coinChange, setCoinChange] = useState(null);
  const previousGold = useRef(game.gold);
  useEffect(() => {
    const difference = game.gold - previousGold.current;
    previousGold.current = game.gold;
    if (difference) setCoinChange({ difference, id: Date.now() });
  }, [game.gold]);
  function talkToNpc(name) {
    setGame(previous => ({ ...previous, metNpcs: { ...previous.metNpcs, [name]: true } }));
    setMenu(name);
  }
  function healAtCampfire() {
    setGame(previous => ({ ...previous, health: previous.maxHealth, tutorial: previous.tutorial.campfirePrompt ? { ...previous.tutorial, campfireIntroduced: true } : previous.tutorial }));
  }
  function enterArea(area) {
    if (tutorialAreasLocked) { setAreaWarning('Complete the deck and merchant guide steps first.'); return false; }
    setEnemies(createEnemies(area, game.level)); setChests(createChests(area)); claimedChests.current = new Set(); setPosition(area === 'cave' ? 89 : 5); safeUntil.current = Date.now() + 1500; changeScene(area);
    return true;
  }
  function teleportTo(area) {
    if (area === scene) { setMenu(null); return; }
    if (area !== 'base' && tutorialAreasLocked) { setAreaWarning('Complete the deck and merchant guide steps first.'); return; }
    setMenu(null);
    if (area === 'base') { setPosition(12); safeUntil.current = Date.now() + 1500; changeScene('base'); }
    else enterArea(area);
  }
  function beginEncounter(enemy) {
    setWalking(false);
    const enemyLevel = enemy?.level || game.level;
    setGame(previous => drawCards({ ...previous, tutorial: { ...previous.tutorial, battled: true }, ...makeEnemyStats(enemyLevel), energy: 3 + (hasRelic(previous, 'battery') ? 1 : 0), weakTurns: 0, parry: 0, focused: false, hand: [], discard: [], draw: shuffle(previous.cards), enemyAppearance: enemy ? { id: enemy.id, color: enemy.color, scale: enemy.scale, type: enemy.type, name: enemy.name, level: enemyLevel, area: scene } : null }, 5));
    changeScene('encounter');
  }
  useEffect(() => {
    if (!started || transitioning || npcArrival || !['base', 'field', 'cave'].includes(scene) || menu || showDeck || showSettings) return;
    function move(event) {
      const key = Object.keys(controls).find(action => controls[action] === event.key.toLowerCase());
      if (!key) return;
      event.preventDefault();
      if (key === 'shift') movementKeys.current.shift = true;
      if (key === 'a' || key === 'd') {
        movementKeys.current[key] = true;
        setWalking(true);
        setFacing(key === 'a' ? 'left' : 'right');
      }
      if (key === 'w' && !event.repeat) { setJumping(false); requestAnimationFrame(() => setJumping(true)); }
      if (key === 's') setCrouching(true);
      if (key === 'e' && !event.repeat) {
        if (scene === 'base' && position >= 89) { enterArea('field'); }
        else if (scene === 'base' && position <= 5) { enterArea('cave'); }
        else if (scene === 'base' && Math.abs(position - 53) <= 4) { healAtCampfire(); }
        else if (scene === 'base') { const npc = availableNpcs.reduce((best, item) => !best || Math.abs(position - item.x) < Math.abs(position - best.x) ? item : best, null); if (npc && Math.abs(position - npc.x) <= 4) talkToNpc(npc.name); }
        else if (scene === 'field' || scene === 'cave') { const chest = chests.find(item => !item.opened && Math.abs(position - item.x) <= 5 && enemiesGuarding(item, enemies) === 0); const enemy = enemies.find(item => Math.abs(position - item.x) <= 8); if (chest) openChest(chest); else if (enemy) beginEncounter(enemy); }
      }
    }
    const release = event => { const key = Object.keys(controls).find(action => controls[action] === event.key.toLowerCase()); if (key === 's') setCrouching(false); if (key === 'shift') movementKeys.current.shift = false; if (key === 'a' || key === 'd') { movementKeys.current[key] = false; setWalking(movementKeys.current.a || movementKeys.current.d); } };
    window.addEventListener('keydown', move); window.addEventListener('keyup', release);
    return () => { window.removeEventListener('keydown', move); window.removeEventListener('keyup', release); };
  }, [started, transitioning, scene, position, enemies, chests, npcs, menu, showDeck, showSettings, game.level, npcArrival, game.tutorial.deckOpened, game.tutorial.merchant, game.tutorial.bought, controls]);
  useEffect(() => {
    if (!started || npcArrival || !['base', 'field', 'cave'].includes(scene) || menu || showDeck || showSettings) {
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
  }, [started, scene, menu, showDeck, showSettings, npcArrival]);
  useEffect(() => {
    if (scene === 'field' && started && position <= 5 && movementKeys.current.a) { setPosition(86); changeScene('base'); }
    else if (scene === 'cave' && started && position >= 89 && movementKeys.current.d) { setPosition(6); changeScene('base'); }
  }, [scene, started, position]);
  useEffect(() => {
    if (!started || transitioning || npcArrival || scene !== 'base' || menu || showDeck || showSettings) return;
    let stopTimer;
    const timer = setInterval(() => {
      setNpcs(current => current.map(npc => {
        const x = Math.max(npc.center - 2, Math.min(npc.center + 2, npc.x + (Math.random() - .5) * 1.6));
        return { ...npc, x, moving: Math.abs(x - npc.x) > .001 };
      }));
      stopTimer = setTimeout(() => setNpcs(current => current.map(npc => npc.moving ? { ...npc, moving: false } : npc)), 300);
    }, 1100);
    return () => {
      clearInterval(timer);
      clearTimeout(stopTimer);
      setNpcs(current => current.some(npc => npc.moving) ? current.map(npc => ({ ...npc, moving: false })) : current);
    };
  }, [started, transitioning, scene, menu, showDeck, showSettings, npcArrival]);
  useEffect(() => {
    if (!started || scene !== 'base' || npcArrival || menu || showDeck || showSettings) return;
    const newcomer = eligibleNpcs.find(npc => !game.introducedNpcs?.[npc.name]);
    if (newcomer) setNpcArrival(newcomer.name);
  }, [started, scene, npcArrival, menu, showDeck, showSettings, game.level, game.introducedNpcs]);
  useEffect(() => {
    if (!npcArrival || scene !== 'base' || showSettings) return;
    const timer = setTimeout(() => {
      setGame(previous => ({ ...previous, introducedNpcs: { ...previous.introducedNpcs, [npcArrival]: true }, metNpcs: { ...previous.metNpcs, [npcArrival]: true } }));
      setNpcIntro(npcArrival);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 3000);
    return () => clearTimeout(timer);
  }, [npcArrival, scene, showSettings]);
  useEffect(() => {
    if (!started) return;
    const updates = {};
    if (scene === 'base' && (game.tutorial.battled || game.tutorial.played || game.tutorial.won) && !game.tutorial.campfireIntroduced) updates.campfirePrompt = true;
    if (showDeck) updates.deckOpened = true;
    if (menu === 'Merchant') updates.merchant = true;
    if (scene === 'field' || scene === 'cave' || scene === 'encounter') updates.explored = true;
    if (game.result === 'You win!') updates.won = true;
    if (Object.keys(updates).some(key => !game.tutorial[key])) setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, ...updates } }));
  }, [started, scene, menu, showDeck, game.result, game.tutorial]);
  useEffect(() => {
    if (!started || transitioning || !['field', 'cave'].includes(scene) || menu || showDeck || showSettings) return;
    const timer = setInterval(() => setEnemies(current => {
      const closest = current.reduce((best, enemy) => !best || Math.abs(enemy.x - position) < Math.abs(best.x - position) ? enemy : best, null);
      return current.map(enemy => {
      const distance = position - enemy.x;
      const chasing = enemy.id === closest?.id && Date.now() >= safeUntil.current && Math.abs(distance) < 14;
      const direction = enemy.x <= 16 ? 1 : enemy.x >= 91 ? -1 : enemy.direction;
      return { ...enemy, direction, x: Math.max(10, Math.min(92, enemy.x + (chasing ? Math.sign(distance) * Math.min(Math.abs(distance), .48) : direction * .18))) };
    }); }), 100);
    return () => clearInterval(timer);
  }, [started, transitioning, scene, position, menu, showDeck, showSettings]);
  useEffect(() => {
    if (!started || transitioning || !['field', 'cave'].includes(scene) || menu || showDeck || showSettings || Date.now() < safeUntil.current) return;
    const enemy = enemies.find(item => Math.abs(position - item.x) <= 3);
    if (enemy) beginEncounter(enemy);
  }, [started, transitioning, scene, position, enemies, menu, showDeck, showSettings]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'encounter') return;
    const timer = setTimeout(() => changeScene('battle'), 1500);
    return () => clearTimeout(timer);
  }, [started, transitioning, scene]);
  useEffect(() => {
    if (!playingCard) return;
    const timer = setTimeout(() => { resolveCard(playingCard); setPlayingCard(null); }, 450);
    return () => clearTimeout(timer);
  }, [playingCard]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'enemy' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'enemy' || previous.result) return previous;
      const pet = previous.pets[previous.activePet];
      const crewDamage = pet?.attack || 0;
      const effects = [...previous.burn, ...previous.poison];
      const dotDamage = Math.min(previous.enemyHealth, crewDamage + effects.reduce((sum, effect) => sum + effect.value, 0));
      const enemyHealth = previous.enemyHealth - dotDamage;
      const tick = list => list.map(effect => ({ ...effect, turns: effect.turns - 1 })).filter(effect => effect.turns > 0);
      const afterEffects = { ...previous, enemyHealth, enemyDamage: dotDamage > 0 ? dotDamage : previous.enemyDamage, enemyHit: previous.enemyHit + (dotDamage > 0 ? 1 : 0), burn: tick(previous.burn), poison: tick(previous.poison) };
      if (enemyHealth <= 0) return awardVictory(afterEffects);
      const availableBlock = previous.block + (pet?.block || 0);
      const totalAttack = Math.floor(previous.enemyMove.damage * (previous.weakTurns > 0 ? .75 : 1)) * previous.enemyMove.hits;
      const reflected = previous.parry ? Math.min(enemyHealth, Math.floor(totalAttack * previous.parry / 100)) : 0;
      const absorbed = previous.parry ? totalAttack : Math.min(availableBlock, totalAttack);
      const health = Math.max(0, previous.health - (totalAttack - absorbed));
      const result = { ...afterEffects, enemyHealth: enemyHealth - reflected, enemyHit: afterEffects.enemyHit + (reflected > 0 ? 1 : 0), enemyDamage: reflected || afterEffects.enemyDamage, health, block: previous.parry ? availableBlock : availableBlock - absorbed, parry: 0, weakTurns: Math.max(0, (previous.weakTurns || 0) - 1), playerHit: previous.playerHit + (health < previous.health ? 1 : 0), playerDamage: previous.health - health, phase: 'impact' };
      return result.enemyHealth <= 0 ? awardVictory(result) : result;
    }), 1500);
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, game.result, scene]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'impact') return;
    const timer = setTimeout(() => setGame(previous => previous.phase !== 'impact' ? previous : previous.health <= 0 ? { ...previous, result: 'You lost!', phase: 'finished' } : { ...previous, phase: 'drawing' }), 1100);
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, scene]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'drawing' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'drawing' || previous.result) return previous;
      return drawCards({ ...previous, energy: 3 + (hasRelic(previous, 'battery') ? 1 : 0), enemyMove: rollEnemyMove(previous.enemyPower), enemyPower: previous.enemyPower + 1, phase: 'player' }, 5);
    }), 900);
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, game.result, scene]);
  function playCard(card) {
    if (!playingCard && game.phase === 'player' && !game.result && game.energy >= cardCost(card)) setPlayingCard(card);
  }
  function resolveCard(card) {
    setGame(previous => {
      if (previous.result || previous.phase !== 'player' || previous.energy < cardCost(card) || !previous.hand.some(item => item.id === card.id)) return previous;
      let next = { ...previous, tutorial: { ...previous.tutorial, played: true }, hand: previous.hand.filter(item => item.id !== card.id), discard: [...previous.discard, card] };
      if (['slash', 'punch', 'kick', 'stomp', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul'].includes(card.role)) {
        const hits = card.role === 'flurry' ? 3 : 1;
        const amount = (card.value + (['slash', 'punch', 'kick', 'stomp', 'flurry', 'headbutt', 'charge'].includes(card.role) ? next.power + gearBonus(next, 'attack') : 0)) * (previous.focused ? 2 : 1);
        let totalDamage = 0;
        for (let i = 0; i < hits; i++) {
          const damage = Math.min(next.enemyHealth, amount);
          next.enemyHealth -= damage;
          totalDamage += damage;
          if (damage > 0 && hasRelic(next, 'blood_ring')) next.health = Math.min(next.maxHealth, next.health + 1);
          if (damage > 0 && hasRelic(next, 'snake_fang') && Math.random() < .25) next.poison = [...next.poison, { value: 2, turns: 3 }];
        }
        next.enemyDamage = totalDamage;
        next.enemyHit += totalDamage > 0 ? 1 : 0;
        if (card.role === 'fireball') next.burn = [...next.burn, { value: card.value, turns: 3 }];
        if (card.role === 'soul') next.health = Math.min(next.maxHealth, next.health + totalDamage);
      }
      next.focused = card.role === 'focus';
      if (card.role === 'parry') next.parry = card.value;
      if (card.role === 'heal') next.health = Math.min(next.maxHealth, next.health + card.value);
      if (card.role === 'frost') next.weakTurns = (next.weakTurns || 0) + card.value;
      if (card.role === 'blk') next.block += card.value + gearBonus(next, 'block');
      if (card.role === 'str') next.power += card.value;
      next.energy -= cardCost(card);
      if (card.role === 'erg') next.energy += card.value;
      if (card.role === 'other') next = drawCards({ ...next, discard: [...next.discard, ...next.hand], hand: [] }, 5);
      if (next.enemyHealth <= 0) return awardVictory(next);
      return next;
    });
  }
  useEffect(() => {
    if (!started || scene !== 'battle' || playingCard || game.result || game.phase !== 'player' || menu || showDeck || showSettings || game.hand.some(card => cardCost(card) <= game.energy)) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.result || previous.phase !== 'player' || previous.hand.some(card => cardCost(card) <= previous.energy)) return previous;
      return { ...previous, discard: [...previous.discard, ...previous.hand], hand: [], phase: 'enemy' };
    }), 500);
    return () => clearTimeout(timer);
  }, [started, scene, playingCard, game.result, game.phase, game.energy, game.hand, menu, showDeck, showSettings]);
  const upgradeCost = 30 + (game.upgradeCount || 0) * 10;
  function upgradeCard(id) {
    setGame(previous => {
      const selected = previous.cards.find(card => card.id === id);
      if (!selected || ['other', 'focus'].includes(selected.role) || previous.gold < 30 + (previous.upgradeCount || 0) * 10 || playingCard || (previous.phase !== 'player' && !previous.result)) return previous;
      const update = cards => cards.map(card => card.id === id ? { ...card, value: Math.ceil(card.value * 1.25) } : card);
      return { ...previous, gold: previous.gold - (30 + (previous.upgradeCount || 0) * 10), upgradeCount: (previous.upgradeCount || 0) + 1, cards: update(previous.cards), hand: update(previous.hand), draw: update(previous.draw), discard: update(previous.discard) };
    });
  }
  function buyCard(item) {
    if (game.gold < cardBuyPrice(item) || !visibleStock.some(card => card.role === item.role)) return;
    setStock(previous => previous.filter(card => card.role !== item.role));
    setGame(previous => {
      if (previous.gold < cardBuyPrice(item)) return previous;
      const card = { id: `${item.role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role: item.role, value: item.value };
      return { ...previous, gold: previous.gold - cardBuyPrice(item), tutorial: { ...previous.tutorial, bought: true }, cards: [...previous.cards, card], draw: [...previous.draw, card] };
    });
  }
  function sellCard(id) {
    setGame(previous => {
      if (previous.cards.length <= 1 || !previous.cards.some(card => card.id === id)) return previous;
      const without = cards => cards.filter(card => card.id !== id);
      return { ...previous, gold: previous.gold + cardSellPrice(previous.cards.find(card => card.id === id)), cards: without(previous.cards), hand: without(previous.hand), draw: without(previous.draw), discard: without(previous.discard) };
    });
  }
  function buyPotion(type) {
    setGame(previous => previous.gold < potions[type].price || previous.backpack.length >= previous.bagCapacity ? previous : { ...previous, gold: previous.gold - potions[type].price, backpack: [...previous.backpack, type] });
  }
  function toggleGear(id) {
    setGame(previous => {
      if (scene === 'battle' || !previous.ownedGear.includes(id)) return previous;
      const item = gearCatalog.find(entry => entry.id === id);
      if (!item) return previous;
      const equipped = previous.equipment.includes(id);
      if (equipped && previous.backpack.length >= previous.bagCapacity) return previous;
      const replaced = previous.equipment.filter(gearId => gearCatalog.find(gear => gear.id === gearId)?.slot === item.slot);
      const equipment = previous.equipment.filter(gearId => !replaced.includes(gearId));
      const backpack = previous.backpack.filter(entry => entry !== `gear:${id}`);
      return { ...previous, equipment: equipped ? equipment : [...equipment, id], backpack: equipped ? [...previous.backpack, `gear:${id}`] : [...backpack, ...replaced.map(gearId => `gear:${gearId}`)] };
    });
  }
  function sellInventoryItem(index) {
    setGame(previous => {
      const type = previous.backpack[index];
      const item = inventoryItem(type);
      if (!item || item.kind === 'potion') return previous;
      return { ...previous, gold: previous.gold + (item.kind === 'gear' ? Math.floor(item.price / 2) : item.value), backpack: previous.backpack.filter((_, i) => i !== index), ownedGear: item.kind === 'gear' ? previous.ownedGear.filter(id => id !== item.id) : previous.ownedGear };
    });
  }
  function usePotion(index) {
    setGame(previous => {
      const type = previous.backpack[index];
      if (!potions[type] || previous.result || playingCard || (scene === 'battle' && previous.phase !== 'player') || (type !== 'health' && scene !== 'battle') || (type === 'health' && previous.health >= previous.maxHealth)) return previous;
      const backpack = previous.backpack.filter((_, i) => i !== index);
      if (type === 'health') return { ...previous, backpack, health: Math.min(previous.maxHealth, previous.health + 30) };
      if (type === 'energy') return { ...previous, backpack, energy: previous.energy + 2 };
      return { ...previous, backpack, poison: [...previous.poison, { value: 3, turns: 3 }] };
    });
  }
  function openSlots(mode) {
    setSaveMessage('');
    setSlotConfirm(null);
    setSlotMode(mode);
  }
  function saveProgress(slot) {
    try {
      localStorage.setItem(slotKey(slot), JSON.stringify({ version: 1, savedAt: Date.now(), game, scene, position, world: { enemies, chests, shop: { stock, refreshAt: shopRefreshAt } } }));
      setSaveMessage(`Saved to slot ${slot}.`);
      setSlotRevision(value => value + 1);
      setSlotConfirm(null);
      return true;
    } catch { setSaveMessage('Could not save: browser storage is unavailable.'); return false; }
  }
  function deleteSlot(slot) {
    try {
      localStorage.removeItem(slotKey(slot));
      if (slot === 1) localStorage.removeItem(SAVE_KEY);
      setSlotRevision(value => value + 1);
      setSlotConfirm(null);
      setSaveMessage(`Slot ${slot} deleted.`);
    } catch { setSaveMessage('Could not delete the save.'); }
  }
  function restoreProgress(savedGame) {
    if (!savedGame) { setSaveMessage('No manual save found in this browser.'); return false; }
    setPlayingCard(null);
    setGame(migrateGame(savedGame.game));
    setScene(savedGame.scene === 'house' ? 'base' : savedGame.scene);
    setPosition(typeof savedGame.position === 'number' ? Math.max(3, Math.min(91, savedGame.position)) : 12);
    const restoredEnemies = Array.isArray(savedGame.world?.enemies) ? savedGame.world.enemies : createEnemies();
    const restoredChests = Array.isArray(savedGame.world?.chests) ? savedGame.world.chests : createChests();
    setEnemies(restoredEnemies);
    setChests(restoredChests);
    const restoredShop = savedGame.world?.shop;
    if (Array.isArray(restoredShop?.stock) && restoredShop.refreshAt > Date.now()) {
      setStock(restoredShop.stock.map(item => shopCards.find(card => card.role === item.role)).filter(Boolean));
      setShopRefreshAt(restoredShop.refreshAt);
    } else {
      setStock(shuffle(shopCards).slice(0, 4));
      setShopRefreshAt(Date.now() + 180000);
    }
    claimedChests.current = new Set(restoredChests.filter(chest => chest.opened).map(chest => chest.id));
    setMenu(null);
    setShowDeck(false);
    safeUntil.current = Date.now() + 3000;
    setSaveMessage('Save loaded.');
    return true;
  }
  function openChest(chest) {
    if (chest.opened || claimedChests.current.has(chest.id) || enemiesGuarding(chest, enemies) > 0) return;
    claimedChests.current.add(chest.id);
    setChests(previous => previous.map(item => item.id === chest.id ? { ...item, opened: true } : item));
    setGame(previous => ({ ...previous, gold: previous.gold + chest.gold }));
  }
  function continueExploring() {
    const defeatedId = game.enemyAppearance?.id;
    const fallback = defeatedId == null ? enemies.reduce((best, enemy) => !best || Math.abs(enemy.x - position) < Math.abs(best.x - position) ? enemy : best, null)?.id : defeatedId;
    setEnemies(previous => previous.filter(enemy => enemy.id !== fallback));
    setGame(previous => ({ ...newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous), health: previous.health }));
    safeUntil.current = Date.now() + 2500;
    changeScene(game.enemyAppearance?.area === 'cave' ? 'cave' : 'field');
  }
  function returnFromVictory() {
    setGame(previous => ({ ...newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous), health: previous.health }));
    setPosition(12);
    safeUntil.current = Date.now() + 3000;
    changeScene('base');
  }
  const sellableItems = game.backpack.map((type, index) => ({ item: inventoryItem(type), index })).filter(entry => entry.item && entry.item.kind !== 'potion');
  const tutorialAreasLocked = !game.tutorial.skipped && (!game.tutorial.deckOpened || !game.tutorial.merchant || !game.tutorial.bought);
  const actionsLocked = scene === 'battle' && !game.result && (game.phase !== 'player' || !!playingCard);
  const closestNpc = availableNpcs.reduce((best, npc) => !best || Math.abs(position - npc.x) < Math.abs(position - best.x) ? npc : best, null);
  const nearby = scene === 'base' ? (position >= 89 ? 'Explore' : position <= 5 ? 'Cave' : Math.abs(position - 53) <= 4 ? 'Campfire' : closestNpc && Math.abs(position - closestNpc.x) <= 4 ? closestNpc.name : null) : null;
  const tutorial = game.tutorial.skipped ? null : scene === 'base' && game.tutorial.campfirePrompt && !game.tutorial.campfireIntroduced ? `Rest at the campfire: walk up and press ${keyLabel(controls.e)} to heal to full.` : !game.tutorial.deckOpened ? 'Welcome to camp! Open your deck to see your cards.' : !game.tutorial.merchant ? `Visit the merchant. Walk with ${keyLabel(controls.a)} / ${keyLabel(controls.d)}, hold ${keyLabel(controls.shift)} to sprint, and press ${keyLabel(controls.e)}.` : !game.tutorial.bought ? 'Buy the 10 gold Slash card from the merchant.' : !game.tutorial.explored ? 'Travel right and explore beyond the base.' : !game.tutorial.played && scene !== 'battle' ? 'Walk up to an enemy to start a fight.' : !game.tutorial.played ? 'Play a card in battle. Its cost is in the corner.' : !game.tutorial.won ? 'Win a battle. Block attacks and watch enemy intent.' : game.result ? null : !game.tutorial.saveGuideSeen ? 'To save or load, open Settings with the gear, choose Save or Load, then select a slot. You can also turn on autosave there.' : !game.tutorial.overviewSeen ? 'Use the map to explore and fight enemies, level up and open chests. Trade cards and potions, equip gear, upgrade cards, hatch pets, and heal at camp. Good luck!' : null;
  const tutorialContinue = game.tutorial.won && !game.result && !(scene === 'base' && game.tutorial.campfirePrompt && !game.tutorial.campfireIntroduced) && (!game.tutorial.saveGuideSeen || !game.tutorial.overviewSeen) ? () => setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, [previous.tutorial.saveGuideSeen ? 'overviewSeen' : 'saveGuideSeen']: true } })) : undefined;

  return <main className={`theme-${theme} ${!started ? 'main-menu-open' : ''}`} style={{ '--view-scale': viewScale, '--player-skin': game.character?.skin || defaultCharacter.skin, '--player-shirt': game.character?.hasShirt ? game.character.shirt : (game.character?.skin || defaultCharacter.skin) }}>
    <audio ref={menuAudio} src="/audio/menu.mp3" loop preload="metadata" /><audio ref={homeAudio} src="/audio/home.mp3" loop preload="metadata" /><audio ref={fightAudio} src="/audio/fight.mp3" loop preload="metadata" />
    <button className={`audio-icon-button ${started ? 'audio-in-game' : ''}`} onClick={() => { chooseAudio(!audioChoice); setAudioPrompt(false); }} aria-label={audioChoice ? 'Mute audio' : 'Enable audio'} aria-pressed={audioChoice}><svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />{audioChoice ? <path d="M15 8c2 2 2 6 0 8m2-11c4 4 4 10 0 14" fill="none" stroke="currentColor" strokeWidth="2" /> : <path d="M16 8l5 8m0-8l-5 8" fill="none" stroke="currentColor" strokeWidth="2" />}</svg></button>
    {audioPrompt && <aside className="audio-start-prompt" aria-label="Audio preference"><p>Audio is off by default. Turn it on?</p><button onClick={() => setAudioPrompt(false)}>Keep off</button><button onClick={() => { chooseAudio(true); setAudioPrompt(false); }}>Turn on</button></aside>}
    {scene === 'battle' && <div className={`battle-landscape zone-${game.enemyAppearance?.area || 'field'}`} aria-hidden="true"><div className="base-sky"><div className="base-moon" /><div className="base-hills" /><div className="base-ground" /></div></div>}
    {scene === 'battle' && <><section className="Playerstats" aria-label="Player stats">
      <div className="battle-portrait player-portrait" aria-hidden="true"><span className="portrait-head" /><span className="portrait-body" /></div><HealthBar label="Player" health={game.health} hit={game.playerHit} damage={game.playerDamage} block={game.block} maxHealth={game.maxHealth} />
    </section>
    <section className="Enemystats" aria-label="Enemy stats">
      <div className="battle-portrait enemy-portrait" aria-hidden="true"><div className={`pixel-character enemy-character enemy-${game.enemyAppearance?.type || 'goblin'}`} style={{ '--enemy-color': enemyColors[game.enemyAppearance?.type] || '#69b44b' }}><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div></div><HealthBar label={`${game.enemyAppearance?.name || 'Enemy'} · Lv ${game.enemyAppearance?.level || game.level}`} health={game.enemyHealth} enemy dangerous={(game.enemyAppearance?.level || game.level) >= game.level + 2} hit={game.enemyHit} damage={game.enemyDamage} maxHealth={game.enemyMaxHealth || 100} /><div className="status-effects">{game.burn.length > 0 && <span><span className="inline-pixel"><PixelGlyph symbol="🔥" /></span> Burn: {game.burn.map(effect => `${effect.value} × ${effect.turns}`).join(', ')}</span>}{game.weakTurns > 0 && <span>Weak · {game.weakTurns} turns</span>}{game.parry > 0 && <span>Parry · {game.parry}%</span>}{game.focused && <span>Focused</span>}{game.poison.length > 0 && <span><span className="inline-pixel"><PixelGlyph symbol="☠️" /></span> Poison: {game.poison.map(effect => `${effect.value} × ${effect.turns}`).join(', ')}</span>}</div>
    </section>
    </>}


    {started && ['base', 'field', 'cave'].includes(scene) && <div className="area-health" role="progressbar" aria-label="Player health" aria-valuemin={0} aria-valuemax={game.maxHealth} aria-valuenow={game.health}><div className="area-health-fill" style={{ width: `${Math.max(0, Math.min(100, game.health / game.maxHealth * 100))}%` }} /><span>♥ {game.health} / {game.maxHealth}</span></div>}
    {started && <div className="gold-hud" aria-label={`${game.gold} gold`}><span className="gold-coin" aria-hidden="true" /> {game.gold}</div>}
    {started && ['base', 'field', 'cave'].includes(scene) && <button className="map-button" disabled={!!npcArrival} onClick={() => setMenu('Map')} aria-label="Open map" title="Open map"><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#4d3e33" d="M1 3h4V2h6v1h4v11h-4v1H5v-1H1z"/><path fill="#dfcb98" d="M2 4h3v9H2zm4-1h4v10H6zm5 1h3v9h-3z"/><path fill="#967951" d="M5 3h1v10H5zm5 0h1v10h-1z"/><path fill="#b34b45" d="M8 5h1v1h1v2H9v1H8V8H7V6h1z"/></svg></button>}
    {started && <div className="game-notes" tabIndex={0} aria-label="Game notes"><span>Save your progress in Settings</span><span>Work in progress</span></div>}
    {started && tutorial && !transitioning && <GuideDialogue key={tutorial} message={tutorial} inBattle={scene === 'battle'} onContinue={tutorialContinue} />}
    {!started && <section className="start-screen" aria-label="Main menu"><div className="start-content"><p>A CARD BATTLE ADVENTURE</p><h1>GRIMDRAW</h1><p className="start-credit">By Anthony Bekhet</p>{choosingCharacter ? <div className="character-editor" aria-label="Character editor"><h2>Create your character</h2><div className="character-preview" aria-hidden="true"><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div><label>Skin tone <input type="color" aria-label="Skin tone" value={game.character?.skin || defaultCharacter.skin} onChange={event => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, skin: event.target.value } }))} /></label><label><input type="checkbox" checked={!!game.character?.hasShirt} onChange={event => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, hasShirt: event.target.checked } }))} /> Wear a shirt</label>{game.character?.hasShirt && <label>Shirt color <input type="color" aria-label="Shirt color" value={game.character.shirt || defaultCharacter.shirt} onChange={event => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, shirt: event.target.value } }))} /></label>}<div className="start-buttons"><button onClick={() => { setChoosingCharacter(false); setChoosingTutorial(true); }}>Continue</button><button onClick={() => setChoosingCharacter(false)}>Back</button></div></div> : !choosingTutorial ? <div className="start-buttons"><button onClick={() => { chooseAudio(audioChoice); if (saved) { setStarted(true); changeScene(scene); } else setChoosingCharacter(true); }}>Start Game</button><button onClick={() => setShowSettings(true)}>Settings</button><button onClick={() => openSlots('load')}>Load Game</button><a className="start-link" href="https://github.com/Antoni101/PortfolioWebsite" target="_blank" rel="noopener noreferrer">About</a></div> : <div className="start-buttons" aria-label="Tutorial choice"><p>Would you like to play the tutorial?</p><button onClick={() => { setStarted(true); changeScene(scene); }}>Play tutorial</button><button onClick={() => { setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, skipped: true } })); setStarted(true); changeScene(scene); }}>Skip tutorial</button><button onClick={() => { setChoosingTutorial(false); setChoosingCharacter(true); }}>Back</button></div>}{saveMessage && <p role="status">{saveMessage}</p>}</div></section>}
    {npcIntro && <div className="npc-intro-overlay"><section className="npc-intro-panel" role="dialog" aria-modal="true" aria-label={`${npcIntro} introduction`}><strong>NEW AT CAMP · {npcIntro.toUpperCase()}</strong><p>{({ Upgrade: 'The card upgrader has arrived! Visit them to make your cards stronger.', Blacksmith: 'The blacksmith has arrived! Visit their shop for equipment.', Pets: 'The pet keeper has arrived! Buy and hatch eggs to find a companion.' })[npcIntro]}</p><button onClick={() => { setNpcIntro(null); setNpcArrival(null); }}>Continue</button></section></div>}
    {areaWarning && <div className="area-warning" role="status">{areaWarning}</div>}
    {coinChange && <div className={`coin-feedback ${coinChange.difference > 0 ? 'gain' : 'spend'}`} key={coinChange.id} role="status"><span className="gold-coin" aria-hidden="true" /><strong>{coinChange.difference > 0 ? '+' : '−'}{Math.abs(coinChange.difference)}</strong><span>{coinChange.difference > 0 ? 'Gold gained' : 'Gold spent'}</span></div>}
    {menu && <div key={menu} className={`modal-backdrop ${menu === 'Inventory' ? 'inventory-overlay' : ''}`} onClick={() => setMenu(null)}><section className={`deck-modal ${menu === 'Inventory' ? 'inventory-modal' : ''} ${menu === 'Merchant' ? 'merchant-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="menu-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="menu-title">{menu}</h2><p>{menu === 'Upgrade' ? `${game.gold} gold · upgrades increase card value by 25%` : menu === 'Merchant' ? '' : menu === 'Pets' ? `${game.gold} gold · ${game.pets.length} pets` : menu === 'Blacksmith' ? `${game.gold} gold` : menu === 'Map' ? 'Choose a destination.' : menu === 'Inventory' ? 'Equip your purchased gear.' : 'Use items from your backpack.'}</p></div><button className="close-button" aria-label="Close" onClick={() => setMenu(null)}>×</button></div>{menu === 'Upgrade' ? <><p className="deck-note">Each upgrade increases the card’s value by 25%. The price rises after each upgrade.</p><div className="deck-list">{game.cards.map(card => <div className="upgrade-option" key={card.id}><div className={`card deck-card ${card.role}`}><CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} /></div><div className="upgrade-details">{['other', 'focus'].includes(card.role) ? <span>Not upgradable</span> : <><span>{card.value} → {Math.ceil(card.value * 1.25)} · {upgradeCost} gold</span><button aria-label={`Upgrade ${cardInfo[card.role].name} for ${upgradeCost} gold, from ${card.value} to ${Math.ceil(card.value * 1.25)}`} disabled={game.gold < upgradeCost || !!playingCard || (game.phase !== 'player' && !game.result)} onClick={() => upgradeCard(card.id)}>+</button></>}</div></div>)}</div></> : menu === 'Pets' ? <><p className="deck-note">Buy an egg and hatch it for one of the two pets shown. Choose one active pet to help each enemy turn.</p><div className="shop-grid">{eggCatalog.map(egg => <div className="shop-item" key={egg.id}><strong><span className="inline-pixel"><PixelGlyph symbol={egg.icon} /></span> {egg.name}</strong><p>{egg.pets.map((pet, index) => <React.Fragment key={pet.name}>{index > 0 && ' or '}<span className="inline-pixel"><PixelGlyph symbol={pet.icon} /></span> {pet.name} ({pet.attack ? `${pet.attack} damage` : `${pet.block} block`})</React.Fragment>)}</p><button disabled={game.gold < egg.price} onClick={() => setGame(previous => previous.gold < egg.price ? previous : { ...previous, gold: previous.gold - egg.price, eggs: [...previous.eggs, egg.id] })}>Buy · {egg.price} gold</button></div>)}</div><h3>Your eggs</h3>{game.eggs.length ? game.eggs.map((id, index) => <button className="pet-action" key={index} onClick={() => { const egg = eggCatalog.find(item => item.id === id); const pet = egg.pets[Math.floor(Math.random() * egg.pets.length)]; setGame(previous => ({ ...previous, eggs: previous.eggs.filter((_, i) => i !== index), pets: [...previous.pets, pet], activePet: previous.activePet ?? previous.pets.length })); }}><span className="inline-pixel"><PixelGlyph symbol={eggCatalog.find(item => item.id === id)?.icon} /></span> Hatch {eggCatalog.find(item => item.id === id)?.name}</button>) : <p>No eggs yet.</p>}<h3>Your pets</h3>{game.pets.length ? game.pets.map((pet, index) => <button className="pet-action" key={index} onClick={() => setGame(previous => ({ ...previous, activePet: index }))}><span className="inline-pixel"><PixelGlyph symbol={pet.icon} /></span> {pet.name} · {pet.attack ? `+${pet.attack} damage` : `+${pet.block} block`} {game.activePet === index ? '· Active' : '· Select'}</button>) : <p>No pets hatched yet.</p>}</> : menu === 'Blacksmith' ? <><p className="deck-note">Gear bonuses apply to every attack or block card you play.</p><div className="shop-grid">{gearCatalog.map(item => <div className="shop-item" key={item.id}><strong><span className="inline-pixel"><PixelGlyph symbol={item.icon} /></span> {item.name}</strong><p>{item.description || `${item.slot} · ${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}`}</p><button disabled={game.gold < item.price || game.ownedGear.includes(item.id) || game.backpack.length >= game.bagCapacity} onClick={() => setGame(previous => previous.gold < item.price || previous.ownedGear.includes(item.id) || previous.backpack.length >= previous.bagCapacity ? previous : { ...previous, gold: previous.gold - item.price, ownedGear: [...previous.ownedGear, item.id], backpack: [...previous.backpack, `gear:${item.id}`] })}>{game.ownedGear.includes(item.id) ? 'Owned' : game.backpack.length >= game.bagCapacity ? 'Inventory full' : `Buy · ${item.price} gold`}</button></div>)}</div></>  : menu === 'Map' ? <><p className="deck-note">Traveling to a different enemy area creates a new set of enemies and chests.</p><div className="map-destinations">{[{ id: 'base', icon: '⛺', name: 'Home Base', detail: 'Camp and merchants' }, { id: 'field', icon: '🌲', name: 'Enemy Area', detail: 'Wandering enemies and chests' }, { id: 'cave', icon: '🪨', name: 'Cave', detail: 'Stronger rock enemies' }].map(area => <button key={area.id} data-locked={area.id !== 'base' && area.id !== scene && tutorialAreasLocked} onClick={() => teleportTo(area.id)}><span className="map-preview"><MapPreview area={area.id} /></span><strong>{area.name}</strong><small>{scene === area.id ? 'Current location' : area.id !== 'base' && tutorialAreasLocked ? 'Complete the opening guide' : area.detail}</small></button>)}</div></> : menu === 'Inventory' ? <><div className="inventory-summary">Level {game.level} · Health {game.maxHealth} · Power {game.level}</div><div className="inventory-layout"><div><h3>Equipment</h3><div className="rpg-equipment"><div className="inventory-avatar" aria-hidden="true"><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>{['Helmet', 'Chest', 'Legs', 'Relic'].map(slot => { const item = gearCatalog.find(gear => gear.slot === slot && game.equipment.includes(gear.id)) || gearCatalog.find(gear => gear.slot === slot && game.ownedGear.includes(gear.id)) || gearCatalog.find(gear => gear.slot === slot); return <button className={`equipment-slot slot-${slot.toLowerCase()} ${game.equipment.includes(item.id) ? 'equipped' : ''}`} key={item.id} disabled={!game.ownedGear.includes(item.id) || scene === 'battle' || (game.equipment.includes(item.id) && game.backpack.length >= game.bagCapacity)} title={game.ownedGear.includes(item.id) ? `${item.name}: ${item.description || `${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}`}` : `${item.slot}: empty`} onClick={() => toggleGear(item.id)}><span>{game.ownedGear.includes(item.id) ? <PixelGlyph symbol={item.icon} /> : '＋'}</span><small>{item.slot}</small><em>{game.equipment.includes(item.id) ? 'Equipped' : game.ownedGear.includes(item.id) ? 'Equip' : 'Empty'}</em></button>; })}</div>{scene === 'battle' && <p className="deck-note">Equipment can be changed outside battle.</p>}</div><div><h3>Items · {game.backpack.length}/{game.bagCapacity}</h3><div className="item-slots">{Array.from({ length: game.bagCapacity }, (_, index) => { const type = game.backpack[index]; const item = inventoryItem(type); return <div className="item-slot" key={index}>{item ? <div className="potion-item" tabIndex={0}><button className="item-use" disabled={item.kind === 'junk' || (item.kind === 'gear' ? scene === 'battle' : !!game.result || !!playingCard || (scene === 'battle' && game.phase !== 'player') || (type !== 'health' && scene !== 'battle') || (type === 'health' && game.health >= game.maxHealth))} onClick={() => item.kind === 'gear' ? toggleGear(item.id) : usePotion(index)} aria-label={`${item.kind === 'gear' ? 'Equip' : item.kind === 'junk' ? 'Junk' : 'Use'} ${item.name}`}>{item.kind === 'potion' ? <span className={`potion-bottle potion-${type}`} aria-hidden="true" /> : <span className="inventory-item-icon" aria-hidden="true"><PixelGlyph symbol={item.icon} /></span>}<small>{item.name}</small></button><span className="potion-tooltip" role="tooltip">{item.description}</span></div> : <span className="empty-slot" aria-label="Empty item slot" />}</div>; })}</div><button className="pet-action" disabled={game.gold < 40 || game.bagCapacity >= 30 || scene === 'battle'} onClick={() => setGame(previous => previous.gold < 40 || previous.bagCapacity >= 30 ? previous : { ...previous, gold: previous.gold - 40, bagCapacity: previous.bagCapacity + 5 })}>{game.bagCapacity >= 30 ? 'Maximum capacity' : 'Upgrade storage +5 slots · 40 gold'}</button></div></div></> : menu === 'Merchant' ? <><div className="merchant-tabs" role="tablist" aria-label="Merchant sections">{[{ id: 'cards', icon: '🃏', label: 'Cards' }, { id: 'potions', icon: '🧪', label: 'Potions' }, { id: 'sell-items', icon: '💎', label: 'Sell items' }, { id: 'sell-cards', icon: '📜', label: 'Sell cards' }].map(tab => <button key={tab.id} role="tab" aria-selected={merchantTab === tab.id} aria-controls={`merchant-panel-${tab.id}`} onClick={() => { setMerchantTab(tab.id); }}><PixelGlyph symbol={tab.icon} /><span>{tab.label}</span></button>)}</div><div className="merchant-content" tabIndex={0} role="tabpanel" id={`merchant-panel-${merchantTab}`}>{merchantTab === 'cards' ? <><h3>Cards for sale</h3><p className="deck-note">New stock in {Math.floor(secondsToRefresh / 60)}:{String(secondsToRefresh % 60).padStart(2, '0')}</p>{visibleStock.length ? <div className="deck-list shop-card-list">{visibleStock.map(item => <div className="upgrade-option shop-card-option" key={item.role}><div className={`card deck-card ${item.role}`}><CardFace card={item} /></div><button disabled={game.gold < cardBuyPrice(item)} onClick={() => buyCard(item)}>{`Buy · ${cardBuyPrice(item)} gold`}</button></div>)}</div> : <p>Sold out until the next restock.</p>}</> : merchantTab === 'potions' ? <><h3>Potions</h3><div className="potion-grid">{Object.entries(potions).map(([type, item]) => <div className="potion-item" key={type} tabIndex={0} aria-label={`${item.name}: ${item.description}`}><button className="potion-buy" disabled={game.gold < item.price || game.backpack.length >= game.bagCapacity} onClick={() => buyPotion(type)} aria-label={`Buy ${item.name} for ${item.price} gold`}><span className={`potion-bottle potion-${type}`} aria-hidden="true" /><strong>{item.name}</strong><span className="potion-price">{game.backpack.length >= game.bagCapacity ? 'Inventory full' : `${item.price} gold`}</span></button><span className="potion-tooltip" role="tooltip">{item.description}</span></div>)}</div></> : merchantTab === 'sell-items' ? <><h3>Sell inventory items</h3><p className="deck-note">Unequipped gear sells for half its purchase price. Junk sells for its listed value.</p>{sellableItems.length ? <><div className="shop-grid merchant-item-grid">{sellableItems.map(({ item, index }) => <div className="shop-item" key={index}><strong><span className="inline-pixel"><PixelGlyph symbol={item.icon} /></span> {item.name}</strong><p>{item.description}</p><button onClick={() => sellInventoryItem(index)}>Sell · {item.kind === 'gear' ? Math.floor(item.price / 2) : item.value} gold</button></div>)}</div></> : <p>No unequipped gear or junk to sell.</p>}</> : <><h3>Sell cards</h3><p className="deck-note">Card value depends on its strength. Keep at least one card in your deck.</p><div className="deck-list shop-card-list">{game.cards.map(card => <div className="upgrade-option shop-card-option" key={card.id}><div className={`card deck-card ${card.role}`}><CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} /></div><button disabled={game.cards.length <= 1} onClick={() => sellCard(card.id)}>Sell · {cardSellPrice(card)} gold</button></div>)}</div></>}</div></> : <><p className="deck-note">Health potions work anytime; energy and poison potions work during your turn in battle.</p>{game.backpack.length ? <div className="potion-grid">{game.backpack.map((type, index) => <div className="potion-item" key={index} tabIndex={0} aria-label={`${potions[type].name}: ${potions[type].description}`}><button className="potion-buy" disabled={!!game.result || !!playingCard || (scene === 'battle' && game.phase !== 'player') || (type !== 'health' && scene !== 'battle') || (type === 'health' && game.health >= game.maxHealth)} onClick={() => usePotion(index)} aria-label={`Use ${potions[type].name}`}><span className="potion-icon" aria-hidden="true"><PixelGlyph symbol={potions[type].icon} /></span><strong>{potions[type].name}</strong><span className="potion-price">Use</span></button><span className="potion-tooltip" role="tooltip">{potions[type].description}</span></div>)}</div> : <p>Your backpack is empty.</p>}</>}</section></div>}
    <button className="settings-button" disabled={!started || actionsLocked || transitioning || !!npcArrival} onClick={() => setShowSettings(true)} aria-label="Open settings" title="Settings"><PixelGlyph symbol="⚙️" /></button>
    {showSettings && <div className="modal-backdrop" onClick={() => { setShowSettings(false); setBinding(null); }}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><h2 id="settings-title">Settings</h2><button className="close-button" aria-label="Close settings" onClick={() => setShowSettings(false)}>×</button></div><div className="settings-tabs" role="tablist" aria-label="Settings sections"><button role="tab" aria-selected={settingsTab === 'general'} onClick={() => { setSettingsTab('general'); setBinding(null); }}>General</button><button role="tab" aria-selected={settingsTab === 'controls'} onClick={() => setSettingsTab('controls')}>Controls</button></div>{settingsTab === 'controls' ? <div className="controls-settings"><p>Select a control, then press a key. Escape cancels. Keys already in use will swap.</p>{Object.keys(controlLabels).map(action => <div className="control-setting" key={action}><span>{controlLabels[action]}</span><button onClick={() => setBinding(action)} aria-label={`Change ${controlLabels[action]} key, currently ${keyLabel(controls[action])}`}>{binding === action ? 'Press a key…' : keyLabel(controls[action])}</button></div>)}<button className="theme-toggle" onClick={() => { setControls({ ...defaultControls }); setBinding(null); }}>Reset controls</button></div> : <><div className="setting-row"><div><strong>Appearance</strong><p>Choose your battle table.</p></div><button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}</button></div><div className="setting-row"><div><strong>Autosave</strong><p>Automatically save and resume in this browser.</p></div><button className="theme-toggle" aria-pressed={autosave} onClick={() => setAutosave(value => !value)}>{autosave ? 'On' : 'Off'}</button></div><div className="setting-row"><div><strong>Manual save</strong><p>Save, load, or delete manual slots on this browser.</p></div><div className="save-controls"><button className="theme-toggle" disabled={actionsLocked || !started} onClick={() => openSlots('save')}>Save</button><button className="theme-toggle" disabled={actionsLocked} onClick={() => openSlots('load')}>Load</button></div></div>{saveMessage && <p className="save-message" role="status">{saveMessage}</p>}<div className="setting-row"><div><strong>Audio</strong><p>Enable music in the menu, home base and battles.</p></div><button className="theme-toggle" aria-pressed={audioChoice === true} onClick={() => { chooseAudio(audioChoice !== true); setAudioPrompt(false); }}>{audioChoice === true ? 'On' : 'Off'}</button></div></>}</section></div>}
    {slotMode && <div className="modal-backdrop save-slots-backdrop" onClick={() => { setSlotMode(null); setSlotConfirm(null); }}><section className="settings-modal save-slots-modal" role="dialog" aria-modal="true" aria-labelledby="slots-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="slots-title">{slotMode === 'save' ? 'Save Game' : 'Load Game'}</h2><p>Choose a slot. Saves stay in this browser; autosave is separate.</p></div><button className="close-button" aria-label="Close save slots" onClick={() => { setSlotMode(null); setSlotConfirm(null); }}>×</button></div><div className="save-slot-list" key={slotRevision}>{[1, 2, 3].map(slot => { const { save, key } = readSlot(slot); const date = Number.isFinite(save?.savedAt) ? new Date(save.savedAt).toLocaleString() : null; return <div className="save-slot" key={slot}><div className="slot-details"><strong>Slot {slot}</strong><span>{save ? `Level ${save.game.level} · ${save.game.gold} gold · ${save.scene === 'house' ? 'base' : save.scene}` : 'Empty'}</span>{save && <small>{date || (key === SAVE_KEY ? 'Previous manual save' : 'Saved game')}</small>}</div><div className="slot-actions"><button className="theme-toggle" disabled={slotMode === 'load' && !save} onClick={() => { setSaveMessage(''); if (slotMode === 'save') { if (save) setSlotConfirm({ slot, action: 'overwrite' }); else if (saveProgress(slot)) setSlotMode(null); } else if (restoreProgress(save)) { setSlotMode(null); setShowSettings(false); if (!started) chooseAudio(audioChoice); setStarted(true); } }}>{slotMode === 'save' ? 'Save' : 'Load'}</button>{save && <button className="slot-delete" onClick={() => { setSaveMessage(''); setSlotConfirm({ slot, action: 'delete' }); }}>Delete</button>}</div>{slotConfirm?.slot === slot && <div className="slot-confirm" role="alert"><span>{slotConfirm.action === 'delete' ? 'Delete this save?' : 'Replace this save?'}</span><button onClick={() => { if (slotConfirm.action === 'delete') deleteSlot(slot); else if (saveProgress(slot)) setSlotMode(null); }}>Confirm</button><button onClick={() => setSlotConfirm(null)}>Cancel</button></div>}</div>; })}</div>{saveMessage && <p className="save-message" role="status">{saveMessage}</p>}</section></div>}
    {showDeck && <div className="modal-backdrop" onClick={() => setShowDeck(false)}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="deck-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="deck-title">Your deck</h2></div><button className="close-button" aria-label="Close deck" onClick={() => setShowDeck(false)}>×</button></div><div className="deck-list">{game.cards.map(card => <div className={`card deck-card ${card.role}`} key={card.id}><CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} /></div>)}</div></section></div>}
    {scene === 'encounter' && <div className="encounter-transition" role="status"><span><PixelGlyph symbol="⚔" /></span><strong>ENCOUNTER!</strong></div>}
    {started && ['base', 'field', 'cave', 'encounter'].includes(scene) && <section className={`base-scene zone-${scene === 'encounter' ? game.enemyAppearance?.area || 'field' : scene}`} aria-label={scene === 'base' ? 'Home base' : scene === 'cave' || (scene === 'encounter' && game.enemyAppearance?.area === 'cave') ? 'Cave' : 'Enemy area'}><div className="base-sky"><div className="base-moon" style={{ transform: `translateX(${(position - 50) * -1}px)` }} /><div className="base-hills" style={{ transform: `translateX(${(position - 50) * -2}px)` }} /><div key={scene} className="base-title"><strong>{scene === 'base' ? 'HOME BASE' : scene === 'cave' || (scene === 'encounter' && game.enemyAppearance?.area === 'cave') ? 'THE CAVE' : 'ENEMY AREA'}</strong></div>{scene === 'base' && nearby === 'Explore' && <button className="explore-prompt" onClick={() => enterArea('field')}>{tutorialAreasLocked ? `${keyLabel(controls.e)} · Explore (locked)` : `${keyLabel(controls.e)} · Explore`}</button>}{scene === 'base' && nearby === 'Cave' && <button className="cave-prompt" onClick={() => enterArea('cave')}>{tutorialAreasLocked ? `${keyLabel(controls.e)} · Cave (locked)` : `${keyLabel(controls.e)} · Enter cave`}</button>}{scene === 'base' && <><div className="camp-tent" aria-label="Tent"><span /></div><div className="campfire" aria-label="Campfire"><span className="flame" /><span className="fire-logs" />{nearby === 'Campfire' && <button className="campfire-prompt" onClick={healAtCampfire}>{keyLabel(controls.e)} · Heal to full</button>}</div></>}<div className={`pixel-character player-character ${jumping ? 'jumping' : ''} ${crouching ? 'crouching' : ''} ${walking ? 'walking' : ''} facing-${facing}`} style={{ left: `${position}%` }} onAnimationEnd={event => { if (event.target === event.currentTarget) setJumping(false); }} aria-label="Player"><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>{scene === 'base' && <>{availableNpcs.map(({ name, x, cls, label, skin, moving }) => <div className={`pixel-character npc-character ${cls} ${npcArrival === name ? 'npc-arriving' : ''} ${moving || npcArrival === name ? 'npc-moving' : ''}`} style={{ left: `${x}%`, '--npc-skin': skin, '--arrival-offset': `${(96 - x) * 9.6}px` }} key={name} aria-label={name}>{nearby === name && !npcArrival && <span className="npc-label">{name.toUpperCase()}</span>}{nearby === name && !npcArrival && <button className="npc-prompt" onClick={() => talkToNpc(name)}>{keyLabel(controls.e)} · {label}</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>)}</>}{(scene === 'field' || scene === 'cave') && chests.map(chest => { const guards = enemiesGuarding(chest, enemies); const near = Math.abs(position - chest.x) <= 5; return <div className={`treasure-chest ${chest.opened ? 'chest-open' : ''}`} style={{ left: `${chest.x}%` }} key={chest.id} aria-label={chest.opened ? 'Opened chest' : 'Treasure chest'}><span className="chest-lid" /><span className="chest-body" /><span className="chest-lock" />{near && !chest.opened && (guards ? <span className="chest-status">Defeat {guards} {guards === 1 ? 'enemy' : 'enemies'} ahead</span> : <button className="chest-prompt" onClick={() => openChest(chest)}>{keyLabel(controls.e)} · Open chest</button>)}</div>; })}{(scene === 'field' || scene === 'cave' || scene === 'encounter') && enemies.map(enemy => <div className={`pixel-character enemy-character enemy-${enemy.type}`} style={{ left: `${enemy.x}%`, scale: enemy.scale, '--enemy-color': enemyColors[enemy.type] || '#69b44b' }} key={enemy.id} aria-label={enemy.name}><span className={`enemy-label ${(enemy.level || game.level) >= game.level + 2 ? 'enemy-dangerous' : ''}`}>{enemy.name} · Lv {enemy.level || game.level}</span>{(scene === 'field' || scene === 'cave') && Math.abs(position - enemy.x) <= 8 && <button className="npc-prompt" onClick={() => beginEncounter(enemy)}>{keyLabel(controls.e)} · Fight</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>)}<div className="base-ground" /></div><div className="base-actions"><button className="inventory-control" onClick={() => setShowDeck(true)}><span className="control-label">Deck</span><span className="control-icon"><PixelIcon type="deck" /></span></button><button className="inventory-control" onClick={() => setMenu('Inventory')}><span className="control-label">Inventory</span><span className="control-icon"><PixelIcon type="inventory" /></span></button></div></section>}
    {scene === 'battle' && <><button className="inventory-control battle-deck-button" disabled={actionsLocked} onClick={() => setShowDeck(true)}><span className="control-label">Deck</span><span className="control-icon"><PixelIcon type="deck" /></span></button><button className="inventory-control battle-backpack-button" disabled={actionsLocked} onClick={() => setMenu('Inventory')}><span className="control-label">Inventory</span><span className="control-icon"><PixelIcon type="inventory" /></span></button>
    {!game.result && <div className="battle-energy" aria-label={`Energy ${game.energy}`}><span className="inline-pixel" aria-hidden="true"><PixelGlyph symbol="⚡" /></span> {game.energy}</div>}
    {game.phase === 'player' && !game.result && <div className="enemy-intent" aria-label={`Enemy intends ${game.enemyMove.name}: ${Math.floor(game.enemyMove.damage * (game.weakTurns > 0 ? .75 : 1))} damage ${game.enemyMove.hits} times`}><span>Next attack</span><div className="card enemy-attack-card intent-card"><EnemyCard move={{ ...game.enemyMove, damage: Math.floor(game.enemyMove.damage * (game.weakTurns > 0 ? .75 : 1)) }} /></div></div>}
    {game.phase === 'enemy' && !game.result && <div className="enemy-card-animation" role="status" aria-label={`Enemy uses ${game.enemyMove.name}`}><div className="card enemy-attack-card enemy-action-card"><EnemyCard move={{ ...game.enemyMove, damage: Math.floor(game.enemyMove.damage * (game.weakTurns > 0 ? .75 : 1)) }} /></div></div>}
    {game.phase === 'drawing' && !game.result && <div className="turn-banner" role="status">Your turn</div>}
    {playingCard && <div className={`play-animation play-${playingCard.role}`} aria-hidden="true"><div className={`card ${playingCard.role}`}><CardFace card={playingCard} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} /></div>{['slash', 'punch', 'kick', 'stomp', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul'].includes(playingCard.role) && <span className="slash-effect">✦</span>}{['blk', 'parry'].includes(playingCard.role) && <span className="shield-effect">⬡</span>}</div>}

    {game.result === 'You win!' && <div className="victory-backdrop"><section className="victory-panel" role="dialog" aria-modal="true" aria-label="Victory rewards" key={game.rewardStage}><div className="victory-sparkles" aria-hidden="true">✦　✧　✦</div>{game.rewardStage === 0 ? <><p className="victory-kicker">VICTORY</p><h1>{game.reward?.leveled ? 'LEVEL UP!' : 'Experience gained!'}</h1><div className="xp-level">Level {game.reward?.oldLevel ?? game.level} {game.reward?.leveled && ` → ${game.level}`}</div><div className="xp-track" role="progressbar" aria-label="Experience gained" aria-valuemin={0} aria-valuemax={game.reward?.threshold || xpNeeded(game.level)} aria-valuenow={Math.min((game.reward?.oldXp || 0) + (game.reward?.gained || 0), game.reward?.threshold || xpNeeded(game.level))}><div className="xp-fill" style={{ '--xp-from': `${100 * (game.reward?.oldXp || 0) / (game.reward?.threshold || xpNeeded(game.level))}%`, '--xp-to': `${100 * Math.min((game.reward?.oldXp || 0) + (game.reward?.gained || 0), game.reward?.threshold || xpNeeded(game.level)) / (game.reward?.threshold || xpNeeded(game.level))}%` }} /></div><p>+{game.reward?.gained ?? 0} XP · {game.reward?.leveled ? `${game.xp} / ${xpNeeded(game.level)} XP to next level` : `${game.xp} / ${xpNeeded(game.level)} XP to next level`}</p>{game.reward?.leveled && <p>+10 max health · +1 base power</p>}<button onClick={() => setGame(previous => ({ ...previous, rewardStage: 1 }))}>Next reward →</button></> : game.rewardStage === 1 ? <><p className="victory-kicker">BATTLE REWARD</p><h1>Gold earned!</h1><div className="reward-coin"><span className="gold-coin" aria-hidden="true" /></div><p className="reward-value">+{game.reward?.gold ?? 50} gold</p>{game.reward?.junk ? <button onClick={() => setGame(previous => ({ ...previous, rewardStage: 2 }))}>Next reward →</button> : <div className="victory-choices"><button onClick={continueExploring}>Continue exploring</button><button onClick={returnFromVictory}>Return to base</button></div>}</> : <><p className="victory-kicker">ITEM FOUND</p><div className="reward-item-icon"><PixelGlyph symbol={game.reward.junk.icon} /></div><h1>{game.reward.junk.name}</h1><p>Added to inventory · Sell for {game.reward.junk.value} gold</p><div className="victory-choices"><button onClick={continueExploring}>Continue exploring</button><button onClick={returnFromVictory}>Return to base</button></div></>}</section></div>}
    {game.result === 'You lost!' && <div className="result" role="status"><h1>You lost!</h1><p>Give it another try.</p><button onClick={() => { setGame(newGame(1, null, 10, [], [], { character: game.character })); setPosition(12); safeUntil.current = Date.now() + 3000; changeScene('base'); }}>Start over</button></div>}
    <div id="deck" aria-label="Your hand">
      {game.hand.filter(card => card.id !== playingCard?.id).map(card => <button key={card.id} className={`card ${card.role}`} disabled={!!game.result || game.phase !== 'player' || !!playingCard || game.energy < cardCost(card)} onClick={() => playCard(card)} aria-label={`${cardInfo[card.role].name}: ${['slash', 'punch', 'kick', 'stomp', 'flurry', 'headbutt', 'charge'].includes(card.role) ? card.value + game.power + gearBonus(game, 'attack') : card.role === 'blk' ? card.value + gearBonus(game, 'block') : card.role === 'other' ? 1 : card.value}. ${cardInfo[card.role].description}`}>
        <CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} />
      </button>)}
    </div></>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
