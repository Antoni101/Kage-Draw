import React, { useEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../layout.css';

const random = (max) => Math.floor(Math.random() * max) + 1;
const shopCards = [
  { role: 'burn', name: 'Burn', value: 4, level: 2, price: 40, description: 'Deal 4 damage at the start of each enemy turn for 3 turns.' },
  { role: 'leech', name: 'Life Steal', value: 6, level: 3, price: 50, description: 'Deal 6 damage and heal for the damage dealt.' },
  { role: 'str', name: 'Strength', value: 2, level: 2, price: 35, description: 'Gain 2 power.' },
  { role: 'erg', name: 'Energy', value: 2, level: 3, price: 45, description: 'Gain 2 energy.' },
  { role: 'other', name: 'Redraw', value: 1, level: 4, price: 50, description: 'Discard your hand and draw 5 cards.' },
];
const potions = {
  health: { name: 'Health potion', icon: '❤️', price: 20, description: 'Restore 30 health.' },
  energy: { name: 'Energy potion', icon: '⚡', price: 25, description: 'Gain 2 energy during your turn.' },
  poison: { name: 'Poison potion', icon: '☠️', price: 30, description: 'Deal 3 damage for 3 enemy turns.' },
};
const gearCatalog = [
  { id: 'helmet', name: 'Iron Helmet', icon: '🪖', slot: 'Helmet', block: 1, price: 30 },
  { id: 'chest', name: 'Iron Chestplate', icon: '🥋', slot: 'Chest', block: 2, price: 45 },
  { id: 'legs', name: 'Iron Legguards', icon: '👖', slot: 'Legs', block: 1, price: 30 },
  { id: 'relic', name: 'Amber Relic', icon: '💎', slot: 'Relic', attack: 1, block: 1, price: 45 },
  { id: 'weapon', name: 'Iron Sword', icon: '⚔️', slot: 'Weapon', attack: 2, price: 45 },
  { id: 'shield', name: 'Iron Shield', icon: '🛡️', slot: 'Shield', block: 2, price: 45 },
];
const eggCatalog = [
  { id: 'forest', name: 'Forest Egg', icon: '🥚', price: 40, pets: [ { name: 'Fox', icon: '🦊', attack: 4 }, { name: 'Turtle', icon: '🐢', block: 4 } ] },
  { id: 'mystic', name: 'Mystic Egg', icon: '🌟', price: 60, pets: [ { name: 'Dragon', icon: '🐉', attack: 6 }, { name: 'Owl', icon: '🦉', block: 6 } ] },
];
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
function newGame(level = 1, previousCards = null, gold = 0, backpack = [], crew = [], progress = {}) {
  const cards = previousCards ?? [
    ...Array.from({ length: 5 }, (_, index) => ({ id: `atk-${index}`, role: 'atk', value: random(10) })),
    ...Array.from({ length: 3 }, (_, index) => ({ id: `blk-${index}`, role: 'blk', value: random(10) })),
  ];
  const enemyMaxHealth = 80 + level * 15 + Math.floor(Math.random() * 21);
  const enemyPower = 6 + level * 2 + Math.floor(Math.random() * 5);
  const maxHealth = 100 + (level - 1) * 10;
  return { level, gold, backpack, crew, eggs: progress.eggs || [], pets: progress.pets || [], activePet: progress.activePet ?? null, ownedGear: progress.ownedGear || [], equipment: progress.equipment || [], maxHealth, health: maxHealth, block: 0, energy: 3, power: level, enemyHealth: enemyMaxHealth, enemyMaxHealth, enemyAttack: enemyPower + Math.floor(Math.random() * 6), enemyPower, burn: [], poison: [], cards, draw: shuffle(cards), discard: [], hand: [], phase: 'player', result: null, playerHit: 0, enemyHit: 0, playerDamage: 0, enemyDamage: 0 };
}
const cardInfo = {
  atk: { icon: '💥', name: 'Attack', description: 'Deal damage' },
  blk: { icon: '🔰', name: 'Block', description: 'Gain block' },
  str: { icon: '💪', name: 'Strength', description: 'Increase attack power' },
  erg: { icon: '⚡', name: 'Energy', description: 'Gain energy' },
  other: { icon: '↪', name: 'Redraw', description: 'Draw a new hand' },
  burn: { icon: '🔥', name: 'Burn', description: 'Damage over time' },
  leech: { icon: '🩸', name: 'Life Steal', description: 'Damage and heal' },
};
function CardFace({ card, power = 0, blockBonus = 0, location }) {
  const info = cardInfo[card.role];
  const value = card.role === 'other' ? 1 : card.value + (card.role === 'atk' ? power : card.role === 'blk' ? blockBonus : 0);
  const detail = card.role === 'atk' ? `Deal ${value} damage` : card.role === 'blk' ? `Gain ${value} block` : card.role === 'str' ? `Gain ${value} power` : card.role === 'erg' ? `Gain ${value} energy` : card.role === 'burn' ? `Deal ${value} damage for 3 enemy turns` : card.role === 'leech' ? `Deal ${value} damage and heal` : 'Discard your hand and draw 5 cards';
  return <><span className="card-cost">{card.role === 'erg' ? '0' : '1'}</span><span className="card-title">{info.name}</span><span className="card-art">{info.icon}</span><span className="card-description">{detail}</span>{location && <span className="card-location">{location}</span>}</>;
}
function HealthBar({ label, health, enemy = false, hit = 0, damage = 0, block = 0, maxHealth = 100 }) {
  return <div className={`health ${enemy ? 'health-enemy' : 'health-player'}`}>
    {block > 0 && <span className="shield-badge" key={block} aria-label={`${block} block`}>🛡 <strong>{block}</strong></span>}
    <div className="health-heading"><span>{label}</span><strong>{health} <span>/ {maxHealth}</span></strong></div>
    {hit > 0 && <span key={`damage-${hit}`} className="damage-number" aria-label={`${damage} health lost`}>−{damage}</span>}
    <div key={hit} className={`health-track ${hit ? 'health-hit' : ''}`} role="progressbar" aria-label={`${label} health`} aria-valuemin={0} aria-valuemax={maxHealth} aria-valuenow={health}>
      <div className="health-fill" style={{ width: `${Math.max(0, Math.min(100, health / maxHealth * 100))}%` }} />
    </div>
  </div>;
}
const SAVE_KEY = 'grimdraw-save-v1';
const AUTOSAVE_KEY = 'grimdraw-autosave-v1';
const AUTO_OPTION_KEY = 'grimdraw-autosave-enabled';
function loadSave(key = SAVE_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && saved.version === 1 && saved.game && Array.isArray(saved.game.cards) && Array.isArray(saved.game.hand) && Array.isArray(saved.game.draw) && Array.isArray(saved.game.discard) && ['base', 'field', 'house', 'battle', 'encounter'].includes(saved.scene)) return saved;
  } catch { /* A missing or invalid save starts a fresh run. */ }
  return null;
}
function App() {
  const [viewScale, setViewScale] = useState(() => Math.min(window.innerWidth / 1280, window.innerHeight / 720));
  useEffect(() => {
    const resize = () => setViewScale(Math.min(window.innerWidth / 1280, window.innerHeight / 720));
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const [autosave, setAutosave] = useState(() => { try { return localStorage.getItem(AUTO_OPTION_KEY) === 'true'; } catch { return false; } });
  const [saved] = useState(() => { try { return localStorage.getItem(AUTO_OPTION_KEY) === 'true' ? loadSave(AUTOSAVE_KEY) : null; } catch { return null; } });
  const [game, setGame] = useState(() => saved?.game ? { maxHealth: 100 + (saved.game.level - 1) * 10, backpack: [], burn: [], poison: [], crew: [], eggs: [], pets: [], activePet: null, ownedGear: [], equipment: [], ...saved.game } : newGame());
  const [scene, setScene] = useState(() => saved?.scene || 'house');
  const [position, setPosition] = useState(() => typeof saved?.position === 'number' ? Math.max(3, Math.min(91, saved.position)) : 12);
  const [jumping, setJumping] = useState(false);
  const [crouching, setCrouching] = useState(false);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState('right');
  const [enemies, setEnemies] = useState(() => [
    { id: 1, x: 32, direction: 1, color: '#a65455', scale: .8 },
    { id: 2, x: 59, direction: -1, color: '#8273a2', scale: 1.05 },
    { id: 3, x: 83, direction: -1, color: '#72916b', scale: 1.25 },
  ].map(enemy => ({ ...enemy, color: ['#a65455', '#8273a2', '#72916b', '#b28a51', '#547e8e'][Math.floor(Math.random() * 5)], x: enemy.x + Math.random() * 6 - 3, scale: enemy.scale * (.85 + Math.random() * .3) })));
  const safeUntil = useRef(0);
  useEffect(() => {
    if (!autosave) return;
    try { localStorage.setItem(AUTOSAVE_KEY, JSON.stringify({ version: 1, game, scene, position })); } catch { /* Browser storage may be unavailable. */ }
  }, [autosave, game, scene, position]);
  useEffect(() => { try { localStorage.setItem(AUTO_OPTION_KEY, String(autosave)); } catch { /* Browser storage may be unavailable. */ } }, [autosave]);
  useEffect(() => {
    if (['base', 'field', 'house'].includes(scene)) setGame(current => ({ ...current, hand: [], discard: [], draw: [...current.cards] }));
  }, [scene]);
  const [showDeck, setShowDeck] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [saveMessage, setSaveMessage] = useState('');
  const [menu, setMenu] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('grimdraw-theme') || 'dark');
  useEffect(() => { localStorage.setItem('grimdraw-theme', theme); }, [theme]);
  const [playingCard, setPlayingCard] = useState(null);
  const [coinChange, setCoinChange] = useState(null);
  const previousGold = useRef(game.gold);
  useEffect(() => {
    const difference = game.gold - previousGold.current;
    previousGold.current = game.gold;
    if (difference) setCoinChange({ difference, id: Date.now() });
  }, [game.gold]);
  function beginEncounter(enemy) {
    setWalking(false);
    setGame(previous => drawCards({ ...previous, hand: [], discard: [], draw: shuffle(previous.cards), enemyAppearance: enemy ? { color: enemy.color, scale: enemy.scale } : null }, 5));
    setScene('encounter');
  }
  useEffect(() => {
    if (!['base', 'field', 'house'].includes(scene) || menu || showDeck || showSettings) return;
    function move(event) {
      const key = event.key.toLowerCase();
      if (!['w', 'a', 's', 'd', 'e'].includes(key)) return;
      event.preventDefault();
      if (key === 'a' || key === 'd') {
        setWalking(true); setFacing(key === 'a' ? 'left' : 'right');
        if (scene === 'base' && key === 'd' && position >= 89) { setPosition(5); setScene('field'); safeUntil.current = Date.now() + 1500; }
        else if (scene === 'field' && key === 'a' && position <= 5) { setPosition(86); setScene('base'); }
        else setPosition(current => Math.max(3, Math.min(91, current + (key === 'a' ? -2 : 2))));
      }
      if (key === 'w' && !event.repeat) { setJumping(false); requestAnimationFrame(() => setJumping(true)); }
      if (key === 's') setCrouching(true);
      if (key === 'e' && !event.repeat) {
        if (scene === 'base' && Math.abs(position - 12) <= 7) { setPosition(12); setScene('house'); }
        else if (scene === 'base' && Math.abs(position - 28) <= 6) setMenu('Merchant');
        else if (scene === 'base' && Math.abs(position - 43) <= 6) setMenu('Upgrade');
        else if (scene === 'base' && Math.abs(position - 60) <= 6) setMenu('Blacksmith');
        else if (scene === 'house' && Math.abs(position - 55) <= 8) setMenu('Pets');
        else if (scene === 'house' && position <= 18) { setPosition(12); setScene('base'); }
        else if (scene === 'field') { const enemy = enemies.find(item => Math.abs(position - item.x) <= 8); if (enemy) beginEncounter(enemy); }
      }
    }
    const release = event => { const key = event.key.toLowerCase(); if (key === 's') setCrouching(false); if (key === 'a' || key === 'd') setWalking(false); };
    window.addEventListener('keydown', move); window.addEventListener('keyup', release);
    return () => { window.removeEventListener('keydown', move); window.removeEventListener('keyup', release); };
  }, [scene, position, enemies, menu, showDeck, showSettings]);
  useEffect(() => {
    if (scene !== 'field' || menu || showDeck || showSettings) return;
    const timer = setInterval(() => setEnemies(current => current.map(enemy => {
      const distance = position - enemy.x;
      const chasing = Date.now() >= safeUntil.current && Math.abs(distance) < 14;
      const direction = enemy.x <= 16 ? 1 : enemy.x >= 91 ? -1 : enemy.direction;
      return { ...enemy, direction, x: Math.max(10, Math.min(92, enemy.x + (chasing ? Math.sign(distance) * Math.min(Math.abs(distance), .48) : direction * .18))) };
    })), 100);
    return () => clearInterval(timer);
  }, [scene, position, menu, showDeck, showSettings]);
  useEffect(() => {
    if (scene !== 'field' || menu || showDeck || showSettings || Date.now() < safeUntil.current) return;
    const enemy = enemies.find(item => Math.abs(position - item.x) <= 3);
    if (enemy) beginEncounter(enemy);
  }, [scene, position, enemies, menu, showDeck, showSettings]);
  useEffect(() => {
    if (scene !== 'encounter') return;
    const timer = setTimeout(() => setScene('battle'), 1500);
    return () => clearTimeout(timer);
  }, [scene]);
  useEffect(() => {
    if (!playingCard) return;
    const timer = setTimeout(() => { resolveCard(playingCard); setPlayingCard(null); }, 750);
    return () => clearTimeout(timer);
  }, [playingCard]);
  useEffect(() => {
    if (scene !== 'battle' || game.phase !== 'enemy' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'enemy' || previous.result) return previous;
      const pet = previous.pets[previous.activePet];
      const crewDamage = pet?.attack || 0;
      const effects = [...previous.burn, ...previous.poison];
      const dotDamage = Math.min(previous.enemyHealth, crewDamage + effects.reduce((sum, effect) => sum + effect.value, 0));
      const enemyHealth = previous.enemyHealth - dotDamage;
      const tick = list => list.map(effect => ({ ...effect, turns: effect.turns - 1 })).filter(effect => effect.turns > 0);
      const afterEffects = { ...previous, enemyHealth, enemyDamage: dotDamage, enemyHit: previous.enemyHit + (dotDamage > 0 ? 1 : 0), burn: tick(previous.burn), poison: tick(previous.poison) };
      if (enemyHealth <= 0) return { ...afterEffects, gold: previous.gold + 50, result: 'You win!', phase: 'finished' };
      const availableBlock = previous.block + (pet?.block || 0);
      const absorbed = Math.min(availableBlock, previous.enemyAttack);
      const health = Math.max(0, previous.health - (previous.enemyAttack - absorbed));
      const damage = previous.enemyAttack - absorbed;
      return { ...afterEffects, health, block: availableBlock - absorbed, playerHit: previous.playerHit + (health < previous.health ? 1 : 0), playerDamage: previous.health - health, phase: 'impact' };
    }), 2200);
    return () => clearTimeout(timer);
  }, [game.phase, game.result, scene]);
  useEffect(() => {
    if (scene !== 'battle' || game.phase !== 'impact') return;
    const timer = setTimeout(() => setGame(previous => previous.phase !== 'impact' ? previous : previous.health <= 0 ? { ...previous, result: 'You lost!', phase: 'finished' } : { ...previous, phase: 'drawing' }), 1800);
    return () => clearTimeout(timer);
  }, [game.phase, scene]);
  useEffect(() => {
    if (scene !== 'battle' || game.phase !== 'drawing' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'drawing' || previous.result) return previous;
      return drawCards({ ...previous, energy: 3, enemyAttack: Math.floor(Math.random() * 11) + previous.enemyPower, enemyPower: previous.enemyPower + 1, phase: 'player' }, 5);
    }), 1600);
    return () => clearTimeout(timer);
  }, [game.phase, game.result, scene]);
  function playCard(card) {
    if (!playingCard && game.phase === 'player' && !game.result) setPlayingCard(card);
  }
  function resolveCard(card) {
    setGame(previous => {
      if (previous.result || previous.phase !== 'player' || previous.energy <= 0 || !previous.hand.some(item => item.id === card.id)) return previous;
      let next = { ...previous, hand: previous.hand.filter(item => item.id !== card.id), discard: [...previous.discard, card] };
      if (card.role === 'atk') { next.enemyHealth = Math.max(0, next.enemyHealth - card.value - next.power - gearBonus(next, 'attack')); next.enemyDamage = previous.enemyHealth - next.enemyHealth; next.enemyHit += 1; }
      if (card.role === 'burn') next.burn = [...next.burn, { value: card.value, turns: 3 }];
      if (card.role === 'leech') { const damage = Math.min(next.enemyHealth, card.value); next.enemyHealth -= damage; next.enemyDamage = damage; next.enemyHit += 1; next.health = Math.min(next.maxHealth, next.health + damage); }
      if (card.role === 'blk') next.block += card.value + gearBonus(next, 'block');
      if (card.role === 'str') next.power += card.value;
      if (card.role === 'erg') next.energy += card.value;
      else next.energy -= 1;
      if (card.role === 'other') next = drawCards({ ...next, discard: [...next.discard, ...next.hand], hand: [] }, 5);
      if (next.enemyHealth <= 0) { next.gold += 50; next.result = 'You win!'; next.phase = 'finished'; }
      else if (next.energy <= 0 || next.hand.length === 0) {
        next.discard = [...next.discard, ...next.hand];
        next.hand = [];
        next.phase = 'enemy';
      }
      return next;
    });
  }
  function upgradeCard(id) {
    setGame(previous => {
      const selected = previous.cards.find(card => card.id === id);
      if (!selected || selected.role === 'other' || previous.gold < 30 || playingCard || (previous.phase !== 'player' && !previous.result)) return previous;
      const update = cards => cards.map(card => card.id === id ? { ...card, value: Math.ceil(card.value * 1.25) } : card);
      return { ...previous, gold: previous.gold - 30, cards: update(previous.cards), hand: update(previous.hand), draw: update(previous.draw), discard: update(previous.discard) };
    });
  }
  function buyCard(item) {
    setGame(previous => {
      if (previous.gold < item.price || previous.level < item.level) return previous;
      const card = { id: `${item.role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role: item.role, value: item.value };
      return { ...previous, gold: previous.gold - item.price, cards: [...previous.cards, card], draw: [...previous.draw, card] };
    });
  }
  function sellCard(id) {
    setGame(previous => {
      if (previous.cards.length <= 1 || !previous.cards.some(card => card.id === id)) return previous;
      const without = cards => cards.filter(card => card.id !== id);
      return { ...previous, gold: previous.gold + 15, cards: without(previous.cards), hand: without(previous.hand), draw: without(previous.draw), discard: without(previous.discard) };
    });
  }
  function buyPotion(type) {
    setGame(previous => previous.gold < potions[type].price ? previous : { ...previous, gold: previous.gold - potions[type].price, backpack: [...previous.backpack, type] });
  }
  function usePotion(index) {
    setGame(previous => {
      const type = previous.backpack[index];
      if (!type || previous.result || playingCard || (scene === 'battle' && previous.phase !== 'player') || (type !== 'health' && scene !== 'battle') || (type === 'health' && previous.health >= previous.maxHealth)) return previous;
      const backpack = previous.backpack.filter((_, i) => i !== index);
      if (type === 'health') return { ...previous, backpack, health: Math.min(previous.maxHealth, previous.health + 30) };
      if (type === 'energy') return { ...previous, backpack, energy: previous.energy + 2 };
      return { ...previous, backpack, poison: [...previous.poison, { value: 3, turns: 3 }] };
    });
  }
  function saveProgress() {
    try {
      localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, game, scene, position }));
      setSaveMessage('Progress saved in this browser.');
    } catch { setSaveMessage('Could not save: browser storage is unavailable.'); }
  }
  function restoreProgress() {
    const savedGame = loadSave();
    if (!savedGame) { setSaveMessage('No manual save found in this browser.'); return; }
    setPlayingCard(null);
    setGame({ maxHealth: 100 + (savedGame.game.level - 1) * 10, backpack: [], burn: [], poison: [], crew: [], eggs: [], pets: [], activePet: null, ownedGear: [], equipment: [], ...savedGame.game });
    setScene(savedGame.scene);
    setPosition(typeof savedGame.position === 'number' ? Math.max(3, Math.min(91, savedGame.position)) : 12);
    setMenu(null);
    setShowDeck(false);
    safeUntil.current = Date.now() + 3000;
    setSaveMessage('Manual save loaded.');
  }
  function fleeBattle() {
    setPlayingCard(null);
    setGame(previous => newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous));
    setPosition(12);
    safeUntil.current = Date.now() + 3000;
    setScene('base');
  }
  const actionsLocked = scene === 'battle' && !game.result && (game.phase !== 'player' || !!playingCard);
  const nearby = scene === 'base' ? (Math.abs(position - 12) <= 7 ? 'House' : Math.abs(position - 28) <= 6 ? 'Merchant' : Math.abs(position - 43) <= 6 ? 'Upgrade' : Math.abs(position - 60) <= 6 ? 'Blacksmith' : null) : scene === 'house' ? (position <= 18 ? 'Exit' : Math.abs(position - 55) <= 8 ? 'Pets' : null) : null;
  return <main className={`theme-${theme}`} style={{ '--view-scale': viewScale }}>
    {scene === 'battle' && <div className="battle-landscape" aria-hidden="true"><div className="base-sky"><div className="base-moon" /><div className="base-hills" /><div className="base-building"><div className="base-door" /></div><div className="base-ground" /></div></div>}
    {scene === 'battle' && <><section className="Playerstats" aria-label="Player stats">
      <div className="battle-portrait player-portrait" aria-hidden="true"><span className="portrait-head" /><span className="portrait-body" /></div><HealthBar label="Player" health={game.health} hit={game.playerHit} damage={game.playerDamage} block={game.block} maxHealth={game.maxHealth} /><div className="stats"><span>🔰 Block <strong>{game.block}</strong></span><span>⚡ Energy <strong>{game.energy}/3</strong></span><span>💪 Power <strong>{game.power}</strong></span><span>🐾 Pet <strong>{game.pets[game.activePet]?.name || 'None'}</strong></span><span>⚔️ Gear <strong>+{gearBonus(game, 'attack')} atk / +{gearBonus(game, 'block')} block</strong></span></div>
    </section>
    <section className="Enemystats" aria-label="Enemy stats">
      <div className="battle-portrait enemy-portrait" style={{ backgroundColor: game.enemyAppearance?.color }} aria-hidden="true"><span className="portrait-head" /><span className="portrait-body" /></div><HealthBar label="Enemy" health={game.enemyHealth} enemy hit={game.enemyHit} damage={game.enemyDamage} maxHealth={game.enemyMaxHealth || 100} /><div className="status-effects">{game.burn.length > 0 && <span>🔥 Burn: {game.burn.map(effect => `${effect.value} × ${effect.turns}`).join(', ')}</span>}{game.poison.length > 0 && <span>☠️ Poison: {game.poison.map(effect => `${effect.value} × ${effect.turns}`).join(', ')}</span>}</div>
    </section>
    </>}
    <div className="level-info"><strong>LEVEL {game.level} · <span className="gold-coin" aria-hidden="true">✦</span> {game.gold}</strong><span>Max health {game.maxHealth} · Base power {game.level}</span></div>

    {coinChange && <div className={`coin-feedback ${coinChange.difference > 0 ? 'gain' : 'spend'}`} key={coinChange.id} role="status"><span className="gold-coin">✦</span><strong>{coinChange.difference > 0 ? '+' : '−'}{Math.abs(coinChange.difference)}</strong><span>{coinChange.difference > 0 ? 'Gold gained' : 'Gold spent'}</span></div>}
    {menu && <div className="modal-backdrop" onClick={() => setMenu(null)}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="menu-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="menu-title">{menu}</h2><p>{menu === 'Upgrade' ? `${game.gold} gold · 30 gold per upgrade` : menu === 'Merchant' ? `${game.gold} gold` : menu === 'Pets' ? `${game.gold} gold · ${game.pets.length} pets` : menu === 'Blacksmith' ? `${game.gold} gold` : menu === 'Inventory' ? 'Equip your purchased gear.' : 'Use items from your backpack.'}</p></div><button className="close-button" aria-label="Close" onClick={() => setMenu(null)}>×</button></div>{menu === 'Upgrade' ? <><p className="deck-note">Increase a card’s base value by 25%, rounded up. Redraw has no numeric effect to upgrade.</p><div className="deck-list">{game.cards.map(card => <div className="upgrade-option" key={card.id}><div className={`card deck-card ${card.role}`}><CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} /></div><button disabled={card.role === 'other' || game.gold < 30 || !!playingCard || (game.phase !== 'player' && !game.result)} onClick={() => upgradeCard(card.id)}>{card.role === 'other' ? 'Not upgradable' : `Upgrade · 30 gold`}</button></div>)}</div></> : menu === 'Pets' ? <><p className="deck-note">Buy an egg and hatch it for one of the two pets shown. Choose one active pet to help each enemy turn.</p><div className="shop-grid">{eggCatalog.map(egg => <div className="shop-item" key={egg.id}><strong>{egg.icon} {egg.name}</strong><p>{egg.pets.map(pet => `${pet.icon} ${pet.name} (${pet.attack ? `${pet.attack} damage` : `${pet.block} block`})`).join(' or ')}</p><button disabled={game.gold < egg.price} onClick={() => setGame(previous => previous.gold < egg.price ? previous : { ...previous, gold: previous.gold - egg.price, eggs: [...previous.eggs, egg.id] })}>Buy · {egg.price} gold</button></div>)}</div><h3>Your eggs</h3>{game.eggs.length ? game.eggs.map((id, index) => <button className="pet-action" key={index} onClick={() => { const egg = eggCatalog.find(item => item.id === id); const pet = egg.pets[Math.floor(Math.random() * egg.pets.length)]; setGame(previous => ({ ...previous, eggs: previous.eggs.filter((_, i) => i !== index), pets: [...previous.pets, pet], activePet: previous.activePet ?? previous.pets.length })); }}>{eggCatalog.find(item => item.id === id)?.icon} Hatch {eggCatalog.find(item => item.id === id)?.name}</button>) : <p>No eggs yet.</p>}<h3>Your pets</h3>{game.pets.length ? game.pets.map((pet, index) => <button className="pet-action" key={index} onClick={() => setGame(previous => ({ ...previous, activePet: index }))}>{pet.icon} {pet.name} · {pet.attack ? `+${pet.attack} damage` : `+${pet.block} block`} {game.activePet === index ? '· Active' : '· Select'}</button>) : <p>No pets hatched yet.</p>}</> : menu === 'Blacksmith' ? <><p className="deck-note">Gear bonuses apply to every attack or block card you play.</p><div className="shop-grid">{gearCatalog.map(item => <div className="shop-item" key={item.id}><strong>{item.icon} {item.name}</strong><p>{item.slot} · {item.attack ? `+${item.attack} attack ` : ''}{item.block ? `+${item.block} block` : ''}</p><button disabled={game.gold < item.price || game.ownedGear.includes(item.id)} onClick={() => setGame(previous => previous.gold < item.price || previous.ownedGear.includes(item.id) ? previous : { ...previous, gold: previous.gold - item.price, ownedGear: [...previous.ownedGear, item.id] })}>{game.ownedGear.includes(item.id) ? 'Owned' : `Buy · ${item.price} gold`}</button></div>)}</div></> : menu === 'Inventory' ? <><p className="deck-note">Equip or unequip items bought from the blacksmith. Bonuses improve attack and block cards.</p><div className="shop-grid">{gearCatalog.map(item => <div className="shop-item" key={item.id}><strong>{item.icon} {item.slot}</strong><p>{game.ownedGear.includes(item.id) ? `${item.name} · ${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}` : 'Empty · Visit the blacksmith'}</p><button disabled={!game.ownedGear.includes(item.id)} onClick={() => setGame(previous => ({ ...previous, equipment: previous.equipment.includes(item.id) ? previous.equipment.filter(id => id !== item.id) : [...previous.equipment, item.id] }))}>{game.equipment.includes(item.id) ? 'Unequip' : 'Equip'}</button></div>)}</div></> : menu === 'Merchant' ? <><h3>Cards for sale</h3><div className="deck-list shop-card-list">{shopCards.map(item => <div className="upgrade-option shop-card-option" key={item.role}><div className={`card deck-card ${item.role} ${game.level < item.level ? 'locked-card' : ''}`}><CardFace card={item} /></div><button disabled={game.level < item.level || game.gold < item.price} onClick={() => buyCard(item)}>{game.level < item.level ? `Level ${item.level} required` : `Buy · ${item.price} gold`}</button>{game.level < item.level && <small>🔒 Locked</small>}</div>)}</div><h3>Potions</h3><div className="potion-grid">{Object.entries(potions).map(([type, item]) => <div className="potion-item" key={type} tabIndex={0} aria-label={`${item.name}: ${item.description}`}><button className="potion-buy" disabled={game.gold < item.price} onClick={() => buyPotion(type)} aria-label={`Buy ${item.name} for ${item.price} gold`}><span className="potion-icon" aria-hidden="true">{item.icon}</span><strong>{item.name}</strong><span className="potion-price">{item.price} gold</span></button><span className="potion-tooltip" role="tooltip">{item.description}</span></div>)}</div><h3>Sell cards · 15 gold each</h3><p className="deck-note">Keep at least one card in your deck.</p><div className="deck-list">{game.cards.map(card => <div className="upgrade-option" key={card.id}><div className={`card deck-card ${card.role}`}><CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} /></div><button disabled={game.cards.length <= 1} onClick={() => sellCard(card.id)}>Sell · 15 gold</button></div>)}</div></> : <><p className="deck-note">Health potions work anytime; energy and poison potions work during your turn in battle.</p>{game.backpack.length ? <div className="potion-grid">{game.backpack.map((type, index) => <div className="potion-item" key={index} tabIndex={0} aria-label={`${potions[type].name}: ${potions[type].description}`}><button className="potion-buy" disabled={!!game.result || !!playingCard || (scene === 'battle' && game.phase !== 'player') || (type !== 'health' && scene !== 'battle') || (type === 'health' && game.health >= game.maxHealth)} onClick={() => usePotion(index)} aria-label={`Use ${potions[type].name}`}><span className="potion-icon" aria-hidden="true">{potions[type].icon}</span><strong>{potions[type].name}</strong><span className="potion-price">Use</span></button><span className="potion-tooltip" role="tooltip">{potions[type].description}</span></div>)}</div> : <p>Your backpack is empty.</p>}</>}</section></div>}
    <button className="settings-button" disabled={actionsLocked} onClick={() => setShowSettings(true)} aria-label="Open settings">⚙ <span>Settings</span></button>
    {showSettings && <div className="modal-backdrop" onClick={() => setShowSettings(false)}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><h2 id="settings-title">Settings</h2><button className="close-button" aria-label="Close settings" onClick={() => setShowSettings(false)}>×</button></div><div className="setting-row"><div><strong>Appearance</strong><p>Choose your battle table.</p></div><button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}</button></div><div className="setting-row"><div><strong>Autosave</strong><p>Automatically save and resume in this browser.</p></div><button className="theme-toggle" aria-pressed={autosave} onClick={() => setAutosave(value => !value)}>{autosave ? 'On' : 'Off'}</button></div><div className="setting-row"><div><strong>Manual save</strong><p>Save or load a separate slot on this browser.</p></div><div className="save-controls"><button className="theme-toggle" disabled={actionsLocked} onClick={saveProgress}>Save</button><button className="theme-toggle" disabled={actionsLocked} onClick={restoreProgress}>Load</button></div></div>{saveMessage && <p className="save-message" role="status">{saveMessage}</p>}<div className="setting-row"><div><strong>Sound effects</strong><p>Attack sound and background music are currently unavailable.</p></div><button className="sound-toggle" disabled aria-label="Sound effects unavailable">Unavailable</button></div></section></div>}
    {showDeck && <div className="modal-backdrop" onClick={() => setShowDeck(false)}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="deck-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="deck-title">Your deck</h2><p>Card values and upgrades carry over between fights.</p></div><button className="close-button" aria-label="Close deck" onClick={() => setShowDeck(false)}>×</button></div><div className="deck-list">{game.cards.map(card => <div className={`card deck-card ${card.role}`} key={card.id}><CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} location={game.hand.some(item => item.id === card.id) ? 'In hand' : game.discard.some(item => item.id === card.id) ? 'Discard' : 'Draw pile'} /></div>)}</div><p className="deck-note">When the draw pile runs out, the discard pile is shuffled into it.</p></section></div>}
    {scene === 'encounter' && <div className="encounter-transition" role="status"><span>⚔</span><strong>ENCOUNTER!</strong></div>}
    {['base', 'field', 'house', 'encounter'].includes(scene) && <section className={`base-scene zone-${scene}`} aria-label={scene === 'house' ? 'Inside the house' : scene === 'base' ? 'Home base' : 'Enemy area'}><div className="base-sky"><div className="base-moon" /><div className="base-hills" /><div className="base-title"><strong>{scene === 'base' ? 'HOME BASE' : scene === 'house' ? 'THE HOUSE' : 'ENEMY AREA'}</strong><span>{scene === 'base' ? 'A/D to move · E to interact · Travel right for enemies' : scene === 'house' ? 'A/D to move · E to interact' : 'A/D to move · Return left for home'}</span></div>{scene === 'base' && <div className="base-building"><span>HOME</span><div className="base-door" />{nearby === 'House' && <button className="house-prompt" onClick={() => { setPosition(12); setScene('house'); }}>E · Enter house</button>}</div>}{scene === 'house' && <><div className="house-window" /><div className="house-table" />{nearby === 'Exit' && <button className="house-exit" onClick={() => { setPosition(12); setScene('base'); }}>E · Exit house</button>}</>}<div className={`pixel-character player-character ${jumping ? 'jumping' : ''} ${crouching ? 'crouching' : ''} ${walking ? 'walking' : ''} facing-${facing}`} style={{ left: `${position}%` }} onAnimationEnd={event => { if (event.target === event.currentTarget) setJumping(false); }} aria-label="Player"><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>{scene === 'base' && <>{[['Merchant', 28, 'merchant-npc', 'Shop'], ['Upgrade', 43, 'upgrade-npc', 'Upgrade'], ['Blacksmith', 60, 'blacksmith-npc', 'Shop']].map(([name, x, cls, label]) => <div className={`pixel-character npc-character ${cls}`} style={{ left: `${x}%` }} key={name} aria-label={name}><span className="npc-label">{name.toUpperCase()}</span>{nearby === name && <button className="npc-prompt" onClick={() => setMenu(name)}>E · {label}</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>)}</>}{scene === 'house' && <div className="pixel-character npc-character recruiter-npc" style={{ left: '55%' }} aria-label="Pet keeper"><span className="npc-label">PET KEEPER</span>{nearby === 'Pets' && <button className="npc-prompt" onClick={() => setMenu('Pets')}>E · Eggs & pets</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>}{(scene === 'field' || scene === 'encounter') && enemies.map(enemy => <div className="pixel-character enemy-character" style={{ left: `${enemy.x}%`, scale: enemy.scale, '--enemy-color': enemy.color }} key={enemy.id} aria-label="Enemy">{scene === 'field' && Math.abs(position - enemy.x) <= 8 && <button className="npc-prompt" onClick={() => beginEncounter(enemy)}>E · Fight</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div>)}<div className="base-ground" /></div><div className="base-actions"><button className="inventory-control" onClick={() => setShowDeck(true)}><span className="control-label">Deck</span><span className="control-icon" aria-hidden="true">🃏</span></button><button className="inventory-control" onClick={() => setMenu('Backpack')}><span className="control-label">Backpack</span><span className="control-icon" aria-hidden="true">🎒</span></button><button className="inventory-control" onClick={() => setMenu('Inventory')}><span aria-hidden="true">🛡️</span> Inventory</button><span>{autosave ? 'Autosave is on.' : 'Save your progress in Settings.'}</span></div></section>}
    {scene === 'battle' && <>{!game.result && <button className="flee-button" disabled={actionsLocked} onClick={fleeBattle} title="Flee to base" aria-label="Flee to base">↩</button>}<button className="inventory-control battle-deck-button" disabled={actionsLocked} onClick={() => setShowDeck(true)}><span className="control-label">Deck</span><span className="control-icon" aria-hidden="true">🃏</span></button><button className="inventory-control battle-backpack-button" disabled={actionsLocked} onClick={() => setMenu('Backpack')}><span className="control-label">Backpack</span><span className="control-icon" aria-hidden="true">🎒</span></button>
    {game.phase === 'enemy' && !game.result && <div className="enemy-card-animation" role="status" aria-label={`Enemy attacks for ${game.enemyAttack}`}><div className="card atk enemy-action-card"><CardFace card={{ role: 'atk', value: game.enemyAttack }} /></div></div>}
    {game.phase === 'drawing' && !game.result && <div className="turn-banner" role="status">Your turn</div>}
    {playingCard && <div className={`play-animation play-${playingCard.role}`} aria-hidden="true"><div className={`card ${playingCard.role}`}><CardFace card={playingCard} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} /></div>{playingCard.role === 'atk' && <span className="slash-effect">✦</span>}{playingCard.role === 'blk' && <span className="shield-effect">⬡</span>}</div>}

    {game.result && <div className="result" role="status"><h1>{game.result}</h1>{game.result === 'You win!' ? <><p>+50 gold coins</p><p>Next level: +10 max health and +1 base power.</p><button onClick={() => { setGame(newGame(game.level + 1, game.cards, game.gold, game.backpack, game.crew, game)); setPosition(12); safeUntil.current = Date.now() + 3000; setScene('base'); }}>Return to base</button></> : <><p>Give it another try.</p><button onClick={() => { setGame(newGame()); setPosition(12); safeUntil.current = Date.now() + 3000; setScene('base'); }}>Start over</button></>}</div>}
    <div id="deck" aria-label="Your hand">
      {game.hand.filter(card => card.id !== playingCard?.id).map(card => <button key={card.id} className={`card ${card.role}`} disabled={!!game.result || game.phase !== 'player' || !!playingCard} onClick={() => playCard(card)} aria-label={`${cardInfo[card.role].name}: ${card.role === 'atk' ? card.value + game.power + gearBonus(game, 'attack') : card.role === 'blk' ? card.value + gearBonus(game, 'block') : card.role === 'other' ? 1 : card.value}. ${cardInfo[card.role].description}`}>
        <CardFace card={card} power={game.power + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} />
      </button>)}
    </div></>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
