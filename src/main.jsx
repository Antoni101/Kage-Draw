import { createPlayTimers, isPhoneBrowser } from './phonePlay';
import React, { createContext, Fragment, useContext, useEffect, useLayoutEffect, useRef, useState, useCallback } from 'react';
import { createRoot } from 'react-dom/client';
import '../layout.css';
import { createFightMusic } from './fightMusic';
import { writeGameSave } from './savePreview';
import { changelogDays, gameVersion } from './changelog';
import { expeditionCardArt } from './expeditionCardArt';
import { armorSpriteColors, armorSprites, combatCardSprites, goldCoinSprite } from './combatPixelArt';
import { bossByType, expeditionBosses, expeditionBossMove, bossEquipment, moonPupSprite, MOON_PACK_SIZE } from './expeditionBosses';
import { axelHair, residentHairArt, residentPortraitArt, smithHammer, tillyApron } from './residentPortraitArt';
import { cardHoverChoices, footstepChoices, footstepCue, goldSoundChoices, goldSoundCue, playEffect, startCampAmbience } from './soundEffects';
import { goblinCavesAttackArt, goblinCavesAttackEffects } from './goblinCavesAttackArt';
import { legacyTowerAttackIds, towerAttackArt, towerAttackEffects, towerFigures } from './towerArt';

const ADVENTURE_AREAS = ['field', 'cave', 'desert', 'peaks', 'forest', 'tower'];
const AREA_NAMES = { base: 'Home Base', field: 'Goblin Caves', cave: 'Rocky Pass', desert: 'Desert', peaks: 'Frozen Peaks', forest: 'Whispering Forest', tower: 'The Tower' };
const fightTracks = typeof __FIGHT_TRACKS__ === 'undefined' ? [] : __FIGHT_TRACKS__;
const musicVolume = (track, volume) => volume / 100 * (track === 'fight' ? .72 : 1);
const ROUTE_AREAS = ['field', 'desert', 'peaks', 'forest'];
const AREA_ROOMS = 3;
const TOWER_FLOORS = 5;
const EDGE_SWEEP_MS = 2000;
const EDGE_WALK_MS = 420;
const EDGE_REVEAL_MS = 560;
const DOOR_BLEND_MS = 220;
const DOOR_REVEAL_MS = 230;
const AREA_TRAVEL_COVER_MS = 850;
const AREA_TRAVEL_REVEAL_MS = 700;
const TUTORIAL_STARTED_KEY = 'grimdraw-tutorial-started';
const hasRiftKey = game => !!(game.tutorial?.riftKey || game.tutorial?.skipped || game.tutorial?.completed);
const STARTING_GOLD = 70;
const TUTORIAL_FIGHT_GOLD = 56;
const rockyRescues = [
  { npc: 'Upgrade', name: 'Hal', gold: 75, foes: [{ type: 'rockling', health: 10 }],
    lines: ['Thanks for getting me out. I’m Hal. Bring me cards and gold back at camp and I can make your deck stronger.', 'Axel and Tilly are farther down the pass. Take this and keep going. I’ll head back to Pavel.'] },
  { npc: 'Blacksmith', name: 'Axel', gold: 100, foes: [{ type: 'rockling', health: 12 }, { type: 'golem', health: 15 }],
    lines: ['I owe you one. Axel, the camp blacksmith. I can set you up with armor and relics when you get back.', 'Tilly is in the next room. There’s a larger golem guarding her. I’ll tell Pavel you’re on your way.'] },
  { npc: 'Pets', name: 'Tilly', gold: 125, foes: [{ type: 'golem', health: 20, boss: true }],
    lines: ['You got all three of us out. Thank you. I’m Tilly. If you ever want to hatch an egg or train a pet, come see me at camp.', 'Let’s get back to Pavel. Once we’re home, you can head out through the eastern gate.'] },
];
const campResidents = [
    { name: 'Merchant', x: 21, center: 21, cls: 'merchant-npc', label: 'Shop', skin: '#cda47b' },
    { name: 'Upgrade', x: 33, center: 33, cls: 'upgrade-npc', label: 'Upgrade', skin: '#b77c55' },
    { name: 'Blacksmith', x: 66, center: 66, cls: 'blacksmith-npc', label: 'Shop', skin: '#815538' },
    { name: 'Pets', x: 80, center: 80, cls: 'recruiter-npc', label: 'Eggs & pets', skin: '#e4b398' },
  ];
const residentNames = { Merchant: 'Pavel', Upgrade: 'Hal', Blacksmith: 'Axel', Pets: 'Tilly' };
const blacksmithArmor = 'iron';
const tutorialGold = STARTING_GOLD + rockyRescues.reduce((gold, room) => gold + room.gold + room.foes.length * TUTORIAL_FIGHT_GOLD, 0);
const rockyRoom = game => game.tutorial?.rockyRoom || 1;
const expeditionUnlocked = game => game.level >= 5 && !!(game.tutorial?.completed || game.tutorial?.skipped);
const routeArea = route => route?.order[route.index];
const routeRoomCount = area => area === 'tower' ? TOWER_FLOORS : AREA_ROOMS;
const routeEnemyMultiplier = route => 1.25 ** route.index * 1.1 ** (route.index * (AREA_ROOMS - 1) + route.room - 1);
const routeHealthMultiplier = route => routeArea(route) === 'tower'
  ? 1.25 ** route.index * towerHealthMultiplier(route.room)
  : 1.25 ** route.index * 1.17 ** (route.index * AREA_ROOMS + route.room - 1);
const routeShards = route => route?.shards ?? route?.order.slice(0, route.index).filter(area => area !== 'tower') ?? [];
const routeGoldMultiplier = route => 1.2 ** (route.index * AREA_ROOMS + route.room - 1);
function createExpedition(firstArea) {
  const order = shuffle(ROUTE_AREAS.filter(area => area !== firstArea));
  if (ROUTE_AREAS.includes(firstArea)) order.unshift(firstArea);
  return { order: [...order, 'tower'], index: 0, room: 1, revealed: 0, won: false, shards: [] };
}
function nextRouteRoom(route) {
  if (route.won || !routeArea(route)) return route;
  if (route.room < routeRoomCount(routeArea(route))) return { ...route, room: route.room + 1 };
  if (routeArea(route) === 'tower') return route;
  return { ...route, index: route.index + 1, room: 1 };
}
const routeClearCount = route => route ? route.won ? AREA_ROOMS * ROUTE_AREAS.length + TOWER_FLOORS : route.index * AREA_ROOMS + route.room - 1 : 0;
const roomCleared = room => !!room?.roster?.length && room.roster.every(enemy => room.defeatedUntil?.[enemy.id] != null);
function areaAccessMessage(game, area) {
  if (area === 'base') return '';
  const tutorial = game.tutorial || {};
  if (area === 'cave') {
    if (tutorial.completed || tutorial.skipped || tutorial.briefingPending) return 'Rocky Pass is closed.';
    return tutorial.rescueBriefed && tutorial.bought ? '' : 'Take Pavel’s free card and speak with him about his friends.';
  }
  if (area !== routeArea(game.route)) return 'Clear the current room to continue.';
  if (tutorial.briefingPending) return 'Talk to Pavel at camp to learn about the expedition.';
  if (area === 'tower' && routeShards(game.route).length < ROUTE_AREAS.length) return 'Collect all four sun shards to open the Tower.';
  return expeditionUnlocked(game) ? '' : 'Reach level 5 and rescue Pavel’s friends in Rocky Pass to open the eastern gate.';
}
const random = (max) => Math.floor(Math.random() * max) + 1;
const shopCards = [
  { role: 'slash', value: 9, price: 70, rarity: 'uncommon' },
  { role: 'charge', value: 11, price: 60 },
  { role: 'jab', value: 4, price: 45 }, { role: 'bash', value: 13, price: 50 }, { role: 'nick', value: 1, price: 40 },
  { role: 'stab', value: 7, price: 50 },
  { role: 'sweep', value: 5, price: 55 },
  { role: 'aegis', value: 7, price: 95, rarity: 'rare' },
  { role: 'reaper', value: 12, price: 100, rarity: 'rare' },
  { role: 'tempest', value: 13, price: 185, rarity: 'epic' },
  { role: 'zap', value: 6, price: 50 }, { role: 'heal', value: 12, price: 55 }, { role: 'frost', value: 5, price: 70, rarity: 'uncommon' }, { role: 'spark', value: 12, price: 80, rarity: 'rare' },
  { role: 'fireball', value: 5, price: 60 },
  { role: 'soul', value: 6, price: 95, rarity: 'rare' }, { role: 'blk', value: 5, price: 45 },
  { role: 'str', value: 25, price: 75, rarity: 'uncommon' },
  { role: 'rock_sling', value: 2, price: 75, rarity: 'uncommon' },
  { role: 'poison_breath', value: 2, price: 90, rarity: 'rare' },
  { role: 'lightning_cloud', value: 5, price: 175, rarity: 'epic' },
  { role: 'shadow_duo', value: 3, price: 200, rarity: 'legendary' },
  { role: 'focus', value: 1, price: 70, rarity: 'uncommon' },
  { role: 'triple_cut', value: 3, price: 75, rarity: 'uncommon' },
  { role: 'sweeping_blade', value: 5, price: 75, rarity: 'uncommon' },
  { role: 'blade_storm', value: 3, price: 150, rarity: 'epic' },
  { role: 'ember_shield', value: 15, price: 95, rarity: 'rare' },
  { role: 'spiral_orb', value: 15, price: 60 },
  { role: 'water_dance', value: 10, price: 95, rarity: 'rare' },
  { role: 'black_fist', value: 20, price: 180, rarity: 'epic' },
  { role: 'rubber_barrage', value: 4, hits: 4, price: 200, rarity: 'legendary' },
  { role: 'twin_fang', value: 4, price: 55 },
  { role: 'decoy_log', value: 11, price: 75, rarity: 'uncommon' },
  { role: 'judgement_chain', value: 5, price: 185, rarity: 'epic' },
  { role: 'elastic_gum', value: 5, price: 95, rarity: 'rare' },
  { role: 'spark_palm', value: 7, price: 75, rarity: 'uncommon' },
  { role: 'beast_tails', value: 1, price: 200, rarity: 'legendary' },
  { role: 'sand_coffin', value: 12, price: 185, rarity: 'epic' },
  { role: 'soulreap', value: 12, price: 225, rarity: 'legendary' },
  { role: 'moonpiercer', value: 13, price: 95, rarity: 'rare' },
  { role: 'thorn_lash', value: 11, price: 100, rarity: 'rare' },
  { role: 'ember_jab', value: 8, price: 70, rarity: 'uncommon' },
  { role: 'mist_step', value: 1, price: 175, rarity: 'epic' },
  { role: 'stone_oath', value: 25, price: 80, rarity: 'uncommon' },
  { role: 'thorn_ward', value: 12, price: 95, rarity: 'rare' },
  { role: 'moonwell_sip', value: 35, price: 185, rarity: 'epic' },
  { role: 'stone_skin', value: 30, price: 190, rarity: 'epic' },
];
const retiredCards = new Set(['parry', 'flurry', 'other', 'redraw', 'headbutt', 'stomp', 'erg', 'quick_slash']);
function knownCardRoles(game, extra = []) {
  const owned = [...(game.cards || []), ...extra];
  return [...new Set([...(game.collectedCardRoles || []), ...owned.map(card => card.role)])].filter(role => role && !['drill', 'clover', 'dynamite', 'cart', 'crate', 'sun_charm', 'compost', 'horseshoe'].includes(role));
}

function markCardsSeen(game, cards) {
  const known = knownCardRoles(game, cards);
  return known.length === (game.collectedCardRoles || []).length ? game : { ...game, collectedCardRoles: known };
}

const hasUpdatedRarity = card => card.role === 'blade_storm' || card.role === 'rubber_barrage';
const cardRarity = card => (!hasUpdatedRarity(card) && card.rarity) || shopCards.find(item => item.role === card.role)?.rarity || 'common';
const rarityClass = card => `rarity-${cardRarity(card)}`;
const PACKS = { standard: { price: 150, min: 1, max: 3, odds: { common: 60, uncommon: 25, rare: 12, epic: 3 } }, premium: { price: 300, min: 3, max: 5, odds: { common: 40, uncommon: 30, rare: 20, epic: 8, legendary: 2 } } };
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
function createDeckCard({ role, value, hits }) {
  return { id: `${role}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, role, value, ...(hits ? { hits } : {}), level: 1 };
}
function purchaseMerchantCard(game, item) {
  const price = merchantCardPrice(item, game);
  if ((!expeditionUnlocked(game) && item.stockId !== 'tutorial-slash') || !merchantCardAllowed(item) || game.gold < price || (item.stockId === 'tutorial-slash' && price !== 0)) return game;
  const card = createDeckCard(item);
  return { ...game, collectedCardRoles: knownCardRoles(game, [card]), gold: game.gold - price, tutorial: { ...game.tutorial, bought: game.tutorial?.bought || item.stockId === 'tutorial-slash' }, questProgress: { ...game.questProgress, cards: (game.questProgress?.cards || 0) + (price > 0 ? 1 : 0) }, cards: [...game.cards, card], draw: [...game.draw, card] };
}
const pixelFonts = ['Grim Pixel', 'VT323', 'Pixelify Sans', 'Silkscreen', 'Tiny5'];
const gaitChoices = { classic: 'Classic', marching: 'March', springy: 'Spring', sneaking: 'Soft Step', bounding: 'Bound' };
const fontRanges = {
  fontWeight: { label: 'Font weight', min: 300, max: 700, step: 50, default: 450 },
  fontSize: { label: 'Font size', min: 80, max: 130, step: 5, default: 110 },
};
const GameTypography = createContext('');
const DOOR_EXIT_MS = 700;
const DOOR_ARRIVAL_MS = 690;
function battlePreferences() {
  const defaults = { shake: true, fast: false, music: 16, sound: 55, cardHover: 'cardHoverFlick', footstep: 'area', goldSound: 'Pouch', particles: true, showMusicTitle: false, font: 'Tiny5', dialogueFont: 'VT323', gait: 'classic',
    fontSize: fontRanges.fontSize.default, fontWeight: fontRanges.fontWeight.default, fontDefaultsVersion: 1 };
  const fontSetting = (key, value) => {
    const range = fontRanges[key];
    return Number.isFinite(value) ? Math.max(range.min, Math.min(range.max, value)) : range.default;
  };

  try {
    const saved = JSON.parse(localStorage.getItem('grimdraw-battle-preferences') || '{}');
    // Earlier versions saved the old defaults even when the sliders were untouched.
    const legacyFontDefaults = saved?.fontDefaultsVersion !== defaults.fontDefaultsVersion;
    const percent = (value, fallback) => Number.isFinite(value) ? Math.max(0, Math.min(100, value)) : fallback;
    return { shake: saved?.shake !== false, fast: !!saved?.fast, music: percent(saved?.music, defaults.music), sound: percent(saved?.sound, defaults.sound),
      cardHover: Object.hasOwn(cardHoverChoices, saved?.cardHover) ? saved.cardHover : defaults.cardHover,
      footstep: Object.hasOwn(footstepChoices, saved?.footstep) ? saved.footstep : defaults.footstep,
      goldSound: Object.hasOwn(goldSoundChoices, saved?.goldSound) ? saved.goldSound : defaults.goldSound,
      particles: saved?.particles !== false, showMusicTitle: saved?.showMusicTitle === true,
      font: pixelFonts.includes(saved?.font) ? saved.font : defaults.font,
      dialogueFont: pixelFonts.includes(saved?.dialogueFont) ? saved.dialogueFont : defaults.dialogueFont,
      gait: Object.hasOwn(gaitChoices, saved?.gait) ? saved.gait : defaults.gait,
      fontSize: fontSetting('fontSize', legacyFontDefaults && saved?.fontSize === 100 ? undefined : saved?.fontSize),
      fontWeight: fontSetting('fontWeight', legacyFontDefaults && saved?.fontWeight === 400 ? undefined : saved?.fontWeight),
      fontDefaultsVersion: defaults.fontDefaultsVersion };
  } catch { return defaults; }
}
const audioPreferenceKey = 'grimdraw-audio-enabled';
function savedAudioChoice() {
  try {
    const choice = localStorage.getItem(audioPreferenceKey);
    if (choice === 'true') return true;
    if (choice === 'false') return false;
  } catch {}
  return null;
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
const enemyPersonalities = {
  "goblin": {
    "attacks": [
      "Scrap Shiv",
      "Pocket Sand",
      "Sneaky Kicks"
    ],
    "lines": [
      "That gold looks heavy!",
      "You picked the wrong cave!",
      "My shiv is sharper!",
      "Catch me if you can!",
      "No refunds down here!"
    ]
  },
  "skeleton": {
    "attacks": [
      "Bone Saber",
      "Rib Rattle",
      "Skull Bash"
    ],
    "lines": [
      "I have a bone to pick.",
      "You look alive. How unfortunate.",
      "No nerves, no fear.",
      "My shift never ends.",
      "Try not to fall apart."
    ]
  },
  "spider": {
    "attacks": [
      "Silk Lash",
      "Fang Prick",
      "Eightfold Tap"
    ],
    "lines": [
      "Step into my web.",
      "Nowhere to scurry.",
      "The silk holds fast.",
      "I felt you coming.",
      "Such a restless little fly."
    ]
  },
  "golem": {
    "attacks": [
      "Granite Fist",
      "Boulder Drop",
      "Faultline"
    ],
    "lines": [
      "The mountain remembers.",
      "Stone does not hurry.",
      "You disturb my rest.",
      "Stand against the earth.",
      "I will outlast you."
    ]
  },
  "rockling": {
    "attacks": [
      "Pebble Pop",
      "Rolling Ram",
      "Gravel Flurry"
    ],
    "lines": [
      "Small rock. Big trouble.",
      "Ready to crumble?",
      "I roll with it.",
      "Watch your toes!",
      "This is my patch of stone."
    ]
  },
  "scorpion": {
    "attacks": [
      "Amber Sting",
      "Pincer Snap",
      "Needle Rush"
    ],
    "lines": [
      "Mind the tail.",
      "The dunes belong to me.",
      "One sting is enough.",
      "Your shadow gives you away.",
      "The sand hides sharp things."
    ]
  },
  "mummy": {
    "attacks": [
      "Linen Whip",
      "Sarcophagus Slam",
      "Burial Grasp"
    ],
    "lines": [
      "My rest was interrupted.",
      "The tomb calls you.",
      "Dust claims everything.",
      "Another trespasser.",
      "You cannot outrun the ages."
    ]
  },
  "sandworm": {
    "attacks": [
      "Dune Maw",
      "Burrow Burst",
      "Sand Teeth"
    ],
    "lines": [
      "The ground is hungry.",
      "I hear every footstep.",
      "You stand on my supper.",
      "The dunes are moving.",
      "Down into the sand."
    ]
  },
  "icegolem": {
    "attacks": [
      "Glacier Knuckle",
      "Icicle Fall",
      "Frost Fracture"
    ],
    "lines": [
      "Winter stands its ground.",
      "Your warmth will fade.",
      "The ice remembers.",
      "Frozen things do not yield.",
      "Hear the glacier crack."
    ]
  },
  "penguin": {
    "attacks": [
      "Floe Saber",
      "Beak Lunge",
      "Flipper Combo"
    ],
    "lines": [
      "For the frozen crown!",
      "En garde, warmblood!",
      "My footing is excellent.",
      "Honor on the ice!",
      "You shall not waddle past."
    ]
  },
  "yeti": {
    "attacks": [
      "Avalanche Palm",
      "Snowbound Crush",
      "Wild Hammering"
    ],
    "lines": [
      "This peak is mine.",
      "Your tracks end here.",
      "The snow heard you.",
      "Too loud, little climber.",
      "Let the mountain roar."
    ]
  },
  "jester": {
    "attacks": [
      "Joker Knife",
      "Crooked Scepter",
      "Laughing Blades"
    ],
    "lines": [
      "Pick a card. Bad choice!",
      "The punchline is you.",
      "A sharp sense of humor!",
      "Smile for the finale.",
      "One last trick!"
    ]
  },
  "werewolf": {
    "attacks": [
      "Moon Claw",
      "Silverless Bite",
      "Pack Frenzy"
    ],
    "lines": [
      "I caught your scent.",
      "The moon watches.",
      "You cannot hide your heartbeat.",
      "Run while you can.",
      "The hunt has begun."
    ]
  },
  "mossgolem": {
    "attacks": [
      "Root Knuckle",
      "Ancient Timber",
      "Briar Crush"
    ],
    "lines": [
      "Let the roots reclaim you.",
      "This grove will endure.",
      "Leave the green in peace.",
      "I carry a thousand seasons.",
      "The forest pushes back."
    ]
  },
  "tower_guard": {
    "attacks": [
      "Sentinel Thrust",
      "Iron Gate",
      "Halberd Sweep"
    ],
    "lines": [
      "No passage beyond me.",
      "Hold the line!",
      "The tower has no mercy.",
      "Show your steel.",
      "Your climb ends here."
    ]
  },
  "tower_knight": {
    "attacks": [
      "Royal Cleave",
      "Crown Splitter",
      "Knight Barrage"
    ],
    "lines": [
      "Kneel before the tower.",
      "A worthy challenger?",
      "My oath is unbroken.",
      "Steel answers steel.",
      "Earn your next step."
    ]
  }
};
const uniqueEnemyMoves = Object.fromEntries(Object.entries(enemyPersonalities).map(([type, entry], species) => [type, entry.attacks.map((name, index) => ({ id: `${type}_signature_${index}`, name, icon: "⚔", pixelAttack: true, species, variant: index, hits: [1, 1, 2][index], factor: [1, 1.15, .55][index] }))]));
const playerStatusTypes = {
  weaken: { label: 'Weakened', amount: 20, color: '#e2aaff' },
  poison: { label: 'Poisoned', amount: 4, color: '#a7ed77' },
  burn: { label: 'Burning', amount: 12, color: '#ffb161' },
  frostbite: { label: 'Frostbite', amount: 1, color: '#a1eaff' },
};
const enemyStatusCards = {
  goblin: ['Spite Powder', 'weaken', 2, 'M5 9h1V7h4v2h1v6H5zM6 3h4v2H6zM2 6h2v2H2zM12 4h2v2h-2z'],
  skeleton: ['Grave Rattle', 'weaken', 2, 'M3 2h3v3h4V2h3v5l-3 2v3h3v3h-3l-2-2-2 2H3v-3h3V9L3 7z'],
  spider: ['Venom Fang', 'poison', 4, 'M2 3h5v5H6v3H5v3H4V9H2zm7 0h5v6h-2v5h-1v-3h-1V8H9z'],
  golem: ['Quaking Weight', 'weaken', 2, 'M4 3h8v2h2v6h-3v2H4v-2H2V7h2zm1 11h3v2H5zm6 0h3v2h-3z'],
  rockling: ['Choking Grit', 'weaken', 2, 'M2 5h3v2H2zm6-3h4v3H8zm3 6h4v4h-4zM5 9h4v4H5zm-4 4h3v2H1z'],
  scorpion: ['Barbed Venom', 'poison', 3, 'M3 2h6v2h4v3h2v4h-2v2h-3v-2h2V7H8V5H3zM7 11h2v4H7z'],
  mummy: ['Tomb Miasma', 'poison', 4, 'M3 2h10v3H3zm0 5h10v3H3zm0 5h10v3H3zM1 5h2v2H1zm12 5h2v2h-2z'],
  sandworm: ['Scalding Sand', 'burn', 2, 'M7 1h2v3h2v3h2v3h2v4H1v-3h2V8h2V5h2zM3 1h2v2H3zm9 1h2v2h-2z'],
  icegolem: ['Glacier Grasp', 'frostbite', 2, 'M7 1h2v5h5v3H9v5H7V9H2V6h5zM2 2h2v2H2zm10 0h2v2h-2zM2 12h2v2H2zm10 0h2v2h-2z'],
  penguin: ['Rime Lance', 'frostbite', 2, 'M12 1h3v5h-2v3h-3v2H7v2H4v2H1v-3h2V9h3V6h3V3h3z'],
  yeti: ['Whiteout Roar', 'frostbite', 2, 'M1 3h9v2h3v2H5V5H1zm0 5h13v2H1zm4 4h10v2H5zm7-9h3v2h-3z'],
  jester: ['Hexed Grin', 'weaken', 2, 'M2 2h3v3h2v2h2V5h2V2h3v8H2zm2 10h8v2H4z'],
  werewolf: ['Fever Claw', 'poison', 3, 'M4 1h2v5H5v3H3V5h1zm4 2h2v5H9v3H7V7h1zm4 2h2v5h-1v3h-2V9h1z'],
  mossgolem: ['Spore Bloom', 'poison', 4, 'M6 1h4v3h4v5h-4v3H6V9H2V4h4zM1 12h3v3H1zm11 0h3v3h-3z'],
  tower_guard: ['Searing Seal', 'burn', 2, 'M3 2h10v2h2v9h-2v2H3v-2H1V4h2zm2 3v6h6V5z'],
  tower_knight: ['Cinder Brand', 'burn', 2, 'M7 1h2v2h3v3h2v8H2V9h2V6h3zm0 8v3h3V9z'],
};
const tutorialFinished = tutorial => !!(tutorial?.skipped || tutorial?.completed || tutorial?.overviewSeen);
const towerFloorsAboveFirst = (floor = 1) => Math.max(0, floor - 1);
const towerDamageMultiplier = floor => 1.05 ** towerFloorsAboveFirst(floor);
const towerGoldMultiplier = floor => 1.25 ** towerFloorsAboveFirst(floor);
const towerHealthMultiplier = floor => 1.75 ** towerFloorsAboveFirst(floor);
function rollEnemyMove(power, type, area, postTutorial = false, towerFloor = 1, routeScale) {
  const pool = uniqueEnemyMoves[type] || enemyMoves;
  const move = pool[Math.floor(Math.random() * pool.length)];
  const originalDamage = Math.max(1, Math.round((power + Math.floor(Math.random() * 6)) * move.factor));
  const multiplier = routeScale ?? (area === 'tower' ? towerDamageMultiplier(towerFloor) : area === 'field' && postTutorial ? 1.5 : ['desert', 'peaks', 'forest'].includes(area) ? .6 : 1);
  return { ...move, damage: Math.max(1, Math.round(originalDamage * multiplier)) };
}

function enemyCanSeePlayer(enemy, playerX) {
  const distance = playerX - enemy.x;
  const facingLeft = (enemy.facing || (enemy.direction < 0 ? 'left' : 'right')) === 'left';
  return Math.abs(distance) < 14 && (facingLeft ? distance <= 0 : distance >= 0);
}
function moveAreaEnemy(enemy, { area, playerX, closestId, canChase }) {
  if (area === 'cave' && enemy.type === 'golem') return enemy.moving ? { ...enemy, moving: false } : enemy;
  const distance = playerX - enemy.x;
  const chasing = enemy.id === closestId && canChase && enemyCanSeePlayer(enemy, playerX);
  const direction = enemy.x <= 16 ? 1 : enemy.x >= 91 ? -1 : enemy.direction;
  const speed = enemy.type === 'skeleton' ? 1.25 : 1;
  const step = chasing ? Math.sign(distance) * Math.min(Math.abs(distance), .48 * speed) : direction * .18 * speed;
  const x = Math.max(10, Math.min(92, enemy.x + step));
  return { ...enemy, direction, facing: x < enemy.x ? 'left' : x > enemy.x ? 'right' : enemy.facing, moving: x !== enemy.x, spotted: chasing, x };
}
const npcIdleLines = [
  'Nice day, isn’t it?', 'Need something?', 'Hello there!', 'Taking a break?',
  'Stay safe out there.', 'Good to see you.',
  'Did you find anything interesting out there?',
  'There’s room by the fire.',
  'You look like you’ve been traveling.',
  'I could use a cup of tea.',
  'Was that an owl, or did I imagine it?',
  'Careful where you step after dark.',
  'That fire could use another log.',
  'I’m glad someone’s keeping the paths clear.',
  'The wind changed while you were gone.',
  'Funny how quiet it gets between visits.',
  'Which trail are you taking next?',
  'Have you seen my spare mug?',
  'Do you think it’ll rain tonight?',
  'What’s the strangest thing you’ve found out there?',
  'Would you keep an eye on the fire for a minute?',
];
const CAMP_NOTICE_RANGE = 8;
const CAMP_STARE_COOLDOWN = 5 * 60 * 1000;
const campPatrols = {
  Merchant: { radius: 2.7, minPace: .075, maxPace: .18 },
  Upgrade: { radius: 2.5, minPace: .065, maxPace: .17 },
  Blacksmith: { radius: 3, minPace: .06, maxPace: .15 },
  Pets: { radius: 3, minPace: .09, maxPace: .22 },
};
const campExpressions = ['curious', 'startled', 'sleepy', 'skeptical'];
const campConversations = [
  ['Merchant', 'Upgrade', 'Did you see the edge on that new card, Hal?', 'I’ll have it sharpened by sundown.'],
  ['Merchant', 'Blacksmith', 'Axel, any use for this bent buckle?', 'Leave it with me. Good metal under all that rust.'],
  ['Merchant', 'Pets', 'Tilly, one of your eggs is humming.', 'That one does it when the fire gets low.'],
  ['Upgrade', 'Blacksmith', 'Can I borrow the small anvil?', 'Only if you bring it back this time, Hal.'],
  ['Blacksmith', 'Pets', 'One of your pets is sleeping in my apron.', 'I’ll trade you a clean apron for five more minutes.'],
];
const campRemarks = [
  ['Merchant', 'I found another coin under the firewood.'],
  ['Merchant', 'If the kettle whistles, that’s mine.'],
  ['Merchant', 'The road was quiet this morning.'],
  ['Upgrade', 'I finally sorted the spare cards.'],
  ['Upgrade', 'Someone borrowed my good sharpening stone.'],
  ['Blacksmith', 'The forge can wait till morning.'],
  ['Blacksmith', 'I could smell rain before I saw it.'],
  ['Blacksmith', 'Leave the dry wood for tonight.'],
  ['Pets', 'The little ones are finally asleep.'],
  ['Pets', 'I found paw prints in the flour again.'],
];
const campRestSpots = { sit: [50, 51.5, 57, 59], lie: [33, 35, 37, 39] };
function advanceCampResidents(residents, playerX, playerFacing, introduced, tutorial, now) {
  const merchantOnDuty = !(tutorial?.explored || tutorial?.skipped || tutorial?.completed || tutorial?.overviewSeen);
  const canRelax = npc => introduced?.[npc.name] && !(npc.name === 'Merchant' && merchantOnDuty);
  const besidePlayer = npc => Math.abs(npc.x - playerX) <= CAMP_NOTICE_RANGE;
  const eligible = residents.filter(npc => canRelax(npc) && besidePlayer(npc)
    && playerFacing === (playerX < npc.x ? 'right' : 'left')
    && !npc.rest && !(npc.standUntil > now) && !(npc.avoidUntil > now)
    && !(npc.stareCooldownUntil > now));
  // Keep the same partner until the player turns away, leaves, or the stare ends.
  const partner = eligible.find(npc => npc.stareSince != null)
    ?? eligible.reduce((closest, npc) => !closest || Math.abs(npc.x - playerX) < Math.abs(closest.x - playerX) ? npc : closest, null);
  const next = residents.map((npc, index) => {
    if (!canRelax(npc)) return npc.name === 'Merchant' ? { ...npc, moving: false, direction: playerX < npc.x ? 'left' : 'right' } : npc;
    if (npc.standUntil > now) return npc;
    if (npc.rest && (besidePlayer(npc) || npc.restUntil <= now)) {
      return { ...npc, rest: null, moving: false, expression: null, standUntil: now + 1100 };
    }
    if (npc.avoidUntil > now) {
      const distance = npc.avoidX - npc.x;
      const step = Math.sign(distance) * Math.min(Math.abs(distance), .19);
      return { ...npc, x: npc.x + step, moving: !!step, direction: step < 0 ? 'left' : step > 0 ? 'right' : npc.direction };
    }
    if (npc === partner) {
      const stareSince = npc.stareSince ?? now;
      const stareUntil = npc.stareUntil ?? now + 7000 + Math.random() * 3000;
      const stareEngaged = now - stareSince >= 2000;
      if (now >= stareUntil) {
        const away = playerX < npc.x ? 1 : -1;
        return {
          ...npc, stareSince: null, stareUntil: null, stareEngaged: false, stareCooldownUntil: now + CAMP_STARE_COOLDOWN,
          restTrip: null, chat: null, expression: null, avoidUntil: now + 6500,
          avoidX: Math.max(6, Math.min(88, npc.x + 9 * away)), moving: false,
        };
      }
      npc = { ...npc, stareSince, stareUntil, stareEngaged };
      if (stareEngaged) {
        const expression = npc.expressionUntil > now ? npc.expression : Math.random() < .007 ? 'curious' : null;
        return {
          ...npc, direction: playerX < npc.x ? 'left' : 'right', moving: false,
          restTrip: null, chat: null, expression,
          expressionUntil: expression && !(npc.expressionUntil > now) ? now + 1600 : npc.expressionUntil,
        };
      }
    } else if (npc.stareSince != null) {
      npc = {
        ...npc, stareSince: null, stareUntil: null, stareEngaged: false,
        stareCooldownUntil: npc.stareEngaged ? now + CAMP_STARE_COOLDOWN : npc.stareCooldownUntil,
      };
    }
    if (npc.chat?.until > now && !besidePlayer(npc)) return npc;
    if (npc.rest) return npc;
    const standing = npc.rest || npc.chat ? { ...npc, rest: null, chat: null, expression: null } : npc;
    if (standing.restTrip) {
      const { pose, x } = standing.restTrip;
      const distance = x - standing.x;
      if (Math.abs(distance) <= .14) return {
        ...standing, x, restTrip: null, rest: pose, moving: false,
        direction: x < 53 ? 'right' : 'left',
        restUntil: now + 6500 + Math.random() * 9500, expression: 'sleepy',
      };
      return { ...standing, x: standing.x + Math.sign(distance) * .14, moving: true, direction: distance < 0 ? 'left' : 'right' };
    }
    if (!besidePlayer(standing) && !standing.moving && !residents.some(other => other.rest || other.restTrip) && Math.random() < .001) {
      const pose = Math.random() < .65 ? 'sit' : 'lie';
      return { ...standing, restTrip: { pose, x: campRestSpots[pose][index] } };
    }
    const expression = standing.expressionUntil > now ? standing.expression : Math.random() < .002 ? campExpressions[Math.floor(Math.random() * campExpressions.length)] : null;
    const face = { expression, expressionUntil: expression && expression !== standing.expression ? now + 900 + Math.random() * 1000 : standing.expressionUntil };
    if ((standing.pause || 0) > 0) return { ...standing, ...face, pause: standing.pause - 1, moving: false };
    if (standing.target == null || Math.abs(standing.target - standing.x) < .03) {
      const { radius, minPace, maxPace } = campPatrols[standing.name];
      const localTarget = standing.center + (Math.random() * 2 - 1) * radius;
      const patrolTarget = Math.abs(localTarget - standing.x) >= .65 ? localTarget
        : standing.center + (standing.x < standing.center ? radius : -radius);
      // Keep conversation visits possible, then send the visitor back to its patch.
      const neighbors = residents.filter(other => other.name !== standing.name && canRelax(other));
      const visitorAtHome = Math.abs(standing.x - standing.center) <= radius;
      const host = visitorAtHome && neighbors.length && Math.random() < .025
        ? neighbors[Math.floor(Math.random() * neighbors.length)] : null;
      const target = host ? host.x + (standing.x < host.x ? -5 : 5) : patrolTarget;
      return {
        ...standing, ...face, target, speed: minPace + Math.random() * (maxPace - minPace),
        pause: 8 + Math.floor(Math.random() * 20), moving: false,
        direction: Math.random() < .5 ? 'left' : 'right',
      };
    }
    const distance = standing.target - standing.x;
    const step = Math.sign(distance) * Math.min(Math.abs(distance), standing.speed || .06);
    return { ...standing, ...face, x: standing.x + step, moving: true, direction: step < 0 ? 'left' : 'right' };
  });
  if (next.some(npc => npc.chat) || Math.random() >= .006) return next;
  const idle = next.filter(npc => canRelax(npc) && !npc.moving && npc.stareSince == null && !npc.rest && !npc.restTrip && !(npc.avoidUntil > now) && !(npc.standUntil > now) && !besidePlayer(npc)).sort((left, right) => left.x - right.x);
  const left = idle.find((npc, index) => {
    const right = idle[index + 1];
    return right && right.x - npc.x <= 8 && npc.direction === 'right' && right.direction === 'left';
  });
  if (!left) return next;
  const right = idle[idle.indexOf(left) + 1];
  const pair = [left.name, right.name];
  const conversation = campConversations.find(([first, second]) => pair.includes(first) && pair.includes(second));
  const remarks = campRemarks.filter(([speaker]) => pair.includes(speaker));
  const [speaker, remark] = remarks[Math.floor(Math.random() * remarks.length)];
  const exchange = conversation && Math.random() < .5 ? [[conversation[0], conversation[2]], [conversation[1], conversation[3]]] : [[speaker, remark]];
  return next.map(npc => {
    if (npc !== left && npc !== right) return npc;
    const turn = exchange.findIndex(([name]) => name === npc.name);
    return {
      ...npc, expression: turn === 0 ? 'curious' : 'skeptical',
      chat: { line: exchange[turn]?.[1], starts: now + Math.max(0, turn) * 2500, until: now + 2600 * exchange.length },
    };
  });
}

const residentBrow = name => name === 'Pets' ? '#89643c' : name === 'Upgrade' ? '#726346' : '#513b32';

function PixelEye({ facing, brow, looking = false }) {
  return <span className={`ren-eye ren-eye-${facing} ${looking ? 'npc-eye-looking' : 'npc-eye-idle'}`}
    style={{ '--brow-color': brow }} aria-hidden="true" />;
}
function ResidentFace({ name, facing, eye, expression = 'neutral' }) {
  const hair = residentHairArt[name];
  return <span className={`camp-resident-face expression-${expression}`}>
    <span className="pixel-head" />
    {name === 'Blacksmith' && <CombatSprite {...axelHair} className="axel-hair" />}
    {hair && <CombatSprite {...hair} className={`resident-hair ${name === 'Pets' ? 'tilly-hair' : ''} ${facing === 'left' ? 'resident-hair-left' : ''}`} />}
    {eye}
  </span>;
}
function ResidentPortrait({ name }) {
  const resident = residentPortraitArt[name] ? name : Object.keys(residentNames).find(id => residentNames[id] === name);
  const portrait = residentPortraitArt[resident];
  return portrait ? <span className="dialogue-avatar resident-portrait" data-resident={resident} aria-hidden="true">
    <CombatSprite {...portrait} className="resident-portrait-art" />
  </span> : null;
}
function NpcEye({ x, playerX, facing = 'right', brow = '#513b32', playerMoving = false, busy = false, playerFacing, renderFace, onSpeak }) {
  const { setTimeout, clearTimeout, setInterval, clearInterval } = useContext(PlayTimers);
  const noticeRange = renderFace ? CAMP_NOTICE_RANGE : 5;
  const greetingDelay = renderFace ? 3000 : 5000;
  const near = Math.abs(playerX - x) <= noticeRange;
  const [staring, setStaring] = useState(false);
  useEffect(() => { setStaring(false); if (!near || busy) return; const timer = setTimeout(() => setStaring(true), 2000); return () => clearTimeout(timer); }, [near, busy]);
  const direction = staring && !renderFace ? (playerX < x ? 'left' : 'right') : facing;
  const towardPlayer = playerX < x ? 'left' : 'right';
  const faceToFace = direction === towardPlayer && (!playerFacing || playerFacing !== towardPlayer);
  const [line, setLine] = useState(null);
  useEffect(() => {
    setLine(null);
    if (!near || !faceToFace || playerMoving || busy) return;
    function speak() {
      const nextLine = npcIdleLines[Math.floor(Math.random() * npcIdleLines.length)];
      setLine(nextLine);
      onSpeak?.(nextLine);
    }
    let interval;
    const timer = setTimeout(() => {
      speak();
      interval = setInterval(speak, 9000);
    }, greetingDelay);
    return () => { clearTimeout(timer); clearInterval(interval); };
  }, [near, faceToFace, playerMoving, busy, greetingDelay, onSpeak]);
  const eye = <PixelEye facing={direction} brow={brow} looking={staring && faceToFace} />;
  return <>{renderFace ? renderFace(eye) : eye}{line && near && faceToFace && !playerMoving && !busy && <NpcSpeechBubble className="npc-idle-bubble" key={line} text={line} />}</>;
}
function PlayerEye({ game, facing = 'right' }) {
  return <span className={`ren-eye player-eye ren-eye-${facing}`} style={{ '--npc-skin': game.character?.skin || defaultCharacter.skin, '--brow-color': game.character?.eyebrowColor || '#181519', '--pupil-color': game.character?.eyeColor || '#181519' }} aria-hidden="true" />;
}
function HeldArms({ kind, left, material }) {
  return <span className={`held-arms ${left ? 'held-arms-left' : ''}`} aria-hidden="true">
    <span className="character-arm arm-back"><ArmorShoulder material={material} /></span>
    <span className="character-arm arm-front"><ArmorShoulder material={material} />
      {kind === 'blacksmith-hammer' ? <CombatSprite {...smithHammer} className={kind} /> : <span className={kind} />}</span>
  </span>;
}
function EnemyFigure({ type = 'goblin', left = false, passGuardian = false }) {
  const boss = bossByType[type];
  if (type === 'wolf_pup') return <span className="enemy-figure enemy-pup" aria-hidden="true"><CombatSprite {...moonPupSprite} className="expedition-boss-sprite" /></span>;
  const towerFigure = towerFigures[type];
  if (towerFigure) return <span className={`enemy-figure${left ? ' enemy-figure-left' : ''}`} aria-hidden="true">
    <svg className="tower-enemy-sprite" data-tower-sprite={type} viewBox="0 0 32 40" shapeRendering="crispEdges">
      {Object.entries(towerFigure).map(([part, layers]) => <g className={`tower-sprite-${part}`} key={part}>
        {layers.map(([fill, path], index) => <path key={index} fill={fill} d={path} />)}
      </g>)}
    </svg>
  </span>;
  const model = boss?.baseFigure ?? type;
  const equipment = bossEquipment[passGuardian ? 'pass_guardian' : type];
  const crowned = type === 'goblin_king';
  const identity = Math.max(0, Object.keys(enemyPersonalities).indexOf(model));
  return <span className={`enemy-figure ${left ? 'enemy-figure-left' : ''} ${boss || passGuardian ? 'equipped-boss-figure' : ''} ${crowned ? 'goblin-king-figure' : ''}`}
    style={boss ? { '--enemy-color': enemyColors[model], '--npc-skin': enemyColors[model] } : undefined} aria-hidden="true">
    <span className="pixel-head" data-enemy-type={model}>
      <span className="enemy-ears" />
      <span className="enemy-eyes" style={{ '--eye-width': `${3 + identity % 3}px`, '--eye-tilt': `${identity % 2 ? -8 : 0}deg`, animationDelay: `${-identity * .37}s`, '--squint-delay': `${-identity * .61}s` }} />
      <span className="enemy-feature" />
      {equipment && type !== 'moon_wolf' && <CombatSprite {...equipment} className={crowned ? 'goblin-king-crown' : `boss-equipment ${passGuardian ? 'pass_guardian' : type}-equipment`} />}
    </span>
    <span className="pixel-body" data-enemy-type={model}>{type === 'moon_wolf' && <CombatSprite {...equipment} className="boss-equipment moon_wolf-equipment" />}</span>
    <span className="character-arm arm-back" aria-hidden="true" />
    <span className="character-arm arm-front" aria-hidden="true" />
    <span className="pixel-legs" />
  </span>;
}
function EnemyBattleLine({ type }) {
  const [speech] = useState(() => {
    const lines = enemyPersonalities[type]?.lines;
    if (!lines?.length || Math.random() >= .5) return null;
    return { line: lines[Math.floor(Math.random() * lines.length)], delay: 1 + Math.random() * 3 };
  });
  return speech && <span className="enemy-battle-line" style={{ animationDelay: `${speech.delay}s` }}>{speech.line}</span>;
}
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
const towerMoveId = move => legacyTowerAttackIds[move?.id] || move?.id;
const legacyKingCardIds = {
  goblin_king: 'goblin_king_cleave',
  summon: 'goblin_king_call',
  sacrifice: 'goblin_king_sacrifice',
};
const caveMoveId = move => legacyKingCardIds[move?.id] || move?.id;
function caveEnemyMove(move, appearance) {
  if (move?.id === 'minion-bite' && appearance?.type === 'goblin') return { ...move, id: 'goblin_minion_jab' };
  const blockId = `${appearance?.type}_block`;
  if (move?.id === 'enemy-block' && appearance?.area === 'field' && goblinCavesAttackArt[blockId]) return { ...move, id: blockId };
  return move;
}
function EnemyIconLayers({ art }) {
  return art.map(([color, path], index) => <path key={index} fill={color} d={path} />);
}
function EnemyMoveIcon({ move }) {
  const caveId = caveMoveId(move);
  const caveArt = goblinCavesAttackArt[caveId];
  const art = caveArt || towerAttackArt[towerMoveId(move)];
  if (art) return <svg viewBox="0 0 18 18" shapeRendering="crispEdges" aria-hidden="true" data-cave-card-art={caveArt ? caveId : undefined}>
    <EnemyIconLayers art={art} />
  </svg>;
  if (move.bossAbility && move.icon) return <PixelGlyph symbol={move.icon} />;
  if (move.guard) return <CombatSprite {...combatCardSprites.blk} className="combat-card-sprite" />;
  if (move.status) return <svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill={playerStatusTypes[move.status.kind].color} d={move.iconPath} /></svg>;
  if (move.pixelAttack) return <svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true"><path fill={`hsl(${move.species * 47 % 360}, 45%, 48%)`} d={['M4 19h4v-4h4v-4h4V7h4V2h-5v4h-4v4H7v4H4z','M4 5h16v4h-3v7h-3v6h-4v-6H7V9H4z','M2 4h3v8H2zm7-2h3v13H9zm7 2h3v8h-3zM5 15h12v5H5z'][move.variant]} /><path fill="#fff0c1" d={`M${3 + move.species % 7} 7h2v2h-2zm8 4h2v2h-2z`} /><path fill="#594132" d="M6 19h6v3H6z" /></svg>;
  return <PixelGlyph symbol={move.icon === '🌪️' ? '⚔️' : move.icon} />;
}
function EnemyCard({ move }) {
  const status = move.status;
  const effect = status?.kind === 'weaken' ? `−${status.amount}% attack` : status?.kind === 'frostbite' ? `−${status.amount} energy` : status ? `${status.amount} ${status.kind} damage/turn` : '';
  const description = move.bossAbility === 'howl' ? `Two attacks · ${move.damage} each` : move.bossAbility === 'summon' ? 'Summon a goblin' : move.bossAbility === 'sacrifice' ? 'Drain half a minion’s HP' : move.guard ? `Gain ${move.guard} block next turn` : status ? `${effect} · ${status.turns} turns` : move.hits > 1 ? `${move.damage} damage × ${move.hits}` : `Deal ${move.damage} damage`;
  const compact = description.split(/\s+/).filter(word => /\w/.test(word)).length > 2;
  return <><span className="enemy-card-mark">{move.guard ? '◆' : status ? '✦' : '☠'}</span><span className="card-title">{move.name}</span><span className="card-art"><EnemyMoveIcon move={move} /></span><span className={`card-description${compact ? ' enemy-description-compact' : ''}`}>{description}</span></>;
}

const CARD_FLIGHT_MS = 420;
const playerBodySelector = '.battle-player-model .pixel-body';
const playerHealthSelector = '.Playerstats .health-track';
const statusImpactDirections = [
  [-25, -18], [0, -32], [27, -20], [32, 0], [19, 23], [-8, 25], [-31, 15], [-35, -3],
];
function BattleCardFlight({ origin, target, className, children }) {
  const ref = useRef(null);
  useLayoutEffect(() => {
    const card = ref.current;
    const frame = card?.closest('main');
    const destination = frame?.querySelector(target);
    const source = typeof origin === 'string' ? frame?.querySelector(origin)?.getBoundingClientRect() : origin;
    if (!source || !destination || !frame.offsetWidth) return;
    const bounds = frame.getBoundingClientRect();
    const scale = bounds.width / frame.offsetWidth;
    if (!scale) return;
    const end = destination.getBoundingClientRect();
    const x = (source.left + source.width / 2 - bounds.left) / scale - frame.clientLeft;
    const y = (source.top + source.height / 2 - bounds.top) / scale - frame.clientTop;
    card.style.left = `${x}px`;
    card.style.top = `${y}px`;
    card.style.setProperty('--flight-x', `${(end.left + end.width / 2 - source.left - source.width / 2) / scale}px`);
    card.style.setProperty('--flight-y', `${(end.top + end.height / 2 - source.top - source.height / 2) / scale}px`);
    card.style.setProperty('--flight-start', Math.min(1, source.width / (scale * (card.firstElementChild?.offsetWidth || 135))));
    card.dataset.positioned = 'true';
  }, [origin, target]);
  return <div ref={ref} className="battle-card-flight" style={{ '--flight-duration': `calc(${CARD_FLIGHT_MS}ms * var(--fight-pace, 1))` }} aria-hidden="true">
    <div className={`card deck-card ${className}`}>{children}</div>
  </div>;
}
function CaveMoveImpact({ id }) {
  const { color, frames } = goblinCavesAttackEffects[id];
  return <svg className="cave-move-impact" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" data-cave-effect={id}>
    {frames.map(([x, y, size, trail], index) => <g className="cave-move-frame" key={index}>
      <path fill={color} d={trail} />
      <svg x={x} y={y} width={size} height={size} viewBox="0 0 18 18">
        <EnemyIconLayers art={goblinCavesAttackArt[id]} />
      </svg>
    </g>)}
  </svg>;
}
function EnemyAttackAnimation({ move, hit = 0, enemyIndex = 0 }) {
  const statusKind = move.status?.kind;
  const caveId = caveMoveId(move);
  const caveEffect = goblinCavesAttackEffects[caveId];
  const genericImpact = hit > 0 && !caveEffect;
  const hasTowerEffect = !!towerAttackEffects[towerMoveId(move)];
  const enemySelector = `[data-enemy-index="${enemyIndex}"]`;
  const target = move.guard ? `${enemySelector} .health-track` : caveEffect?.target === 'caster' ? `${enemySelector} .enemy-character` : playerBodySelector;
  return <div className="enemy-combat-cue" role="status" aria-label={`Enemy uses ${move.name}`}>
    {!hit && <BattleCardFlight origin={`${enemySelector} .group-intent-card`} target={target} className="enemy-attack-card">
      <EnemyCard move={move} />
    </BattleCardFlight>}
    {hit > 0 && caveEffect?.target === 'player' && <CaveMoveImpact key={`${caveId}-${hit}`} id={caveId} />}
    {genericImpact && statusKind && <span className="enemy-status-impact" style={{ '--status-color': playerStatusTypes[statusKind].color }} aria-hidden="true">
      {!hasTowerEffect && <i className="enemy-status-flash" />}
      {statusImpactDirections.map(([x, y]) => <i key={x} className="enemy-status-spark" style={{ '--spark-x': `${x}px`, '--spark-y': `${y}px` }} />)}
    </span>}
    {genericImpact && !statusKind && !hasTowerEffect && <span key={hit} className="enemy-attack-hit-effect" aria-hidden="true">✦</span>}
  </div>;
}
function PlayerCardFlight({ game, card, origin, replayDamage }) {
  const target = index => `[data-enemy-index="${index}"] .enemy-character :is(.pixel-body, .tower-enemy-sprite)`;
  const destinations = !targetsEnemy(card) ? [playerHealthSelector]
    : allEnemyRoles.has(card.role) && game.battleEnemies?.length
      ? game.battleEnemies.flatMap((enemy, index) => enemy.enemyHealth > 0 ? [target(index)] : [])
      : [target(game.targetEnemy || 0)];
  return destinations.map(destination => <BattleCardFlight key={destination} origin={origin} target={destination} className={`${card.role} ${rarityClass(card)}`}>
    <CardFace card={card} battleGame={game} replayDamage={replayDamage} blockBonus={gearBonus(game, 'block')} />
  </BattleCardFlight>);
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
  const eligible = item && (vendor === 'blacksmith' ? item.kind === 'junk' && oreIds.has(item.id)
    : vendor === 'merchant' && (item.kind === 'crop' || (item.kind === 'junk' && !oreIds.has(item.id))));
  if (!eligible) return game;
  return { ...game, gold: game.gold + item.value, backpack: game.backpack.filter((_, i) => i !== index) };
}
function sellAllVendorItems(game, vendor) {
  if (!['merchant', 'blacksmith'].includes(vendor)) return game;
  let value = 0;
  const backpack = game.backpack.filter(type => { const item = inventoryItem(type, game); const eligible = item && (vendor === 'blacksmith' ? item.kind === 'junk' && oreIds.has(item.id) : item.kind === 'crop' || (item.kind === 'junk' && !oreIds.has(item.id))); if (eligible) value += item.value; return !eligible; });
  return value ? { ...game, gold: game.gold + value, backpack } : game;
}
const chestGoldReward = (game, chest) => {
  const multiplier = chest.id === 'route-boss-reward' ? 2.5 : chest.id === 'tower-reward' ? towerGoldMultiplier(game.worldAreas?.tower?.floor) : 1;
  return Math.round(chest.gold * multiplier * (1 + .1 * Math.max(0, (game.skills?.gold || 0) - 1)));
};
function rollChestOre(game, egg, random = Math.random) {
  if (storageUsed(game) + (egg ? 1 : 0) >= game.bagCapacity || random() >= .25) return null;
  const ores = [...oreIds];
  return ores[Math.floor(random() * ores.length)];
}
function awardChest(game, chest, egg = null, ore = null) {
  const addOre = oreIds.has(ore) && storageUsed(game) + (egg ? 1 : 0) < game.bagCapacity;
  return { ...game, gold: game.gold + chestGoldReward(game, chest), questProgress: { ...game.questProgress, chests: (game.questProgress?.chests || 0) + 1 },
    eggs: egg ? [...game.eggs, egg] : game.eggs, backpack: addOre ? [...game.backpack, `junk:${ore}`] : game.backpack };
}
const chestRarityThresholds = {
  normal: [600, 870, 970, 995, 1000],
  rare: [350, 680, 900, 980, 1000],
};
const isRoomRewardChest = chest => ['route-room-reward', 'route-boss-reward', 'tower-reward'].includes(chest.id);
const offersChestCards = chest => isRoomRewardChest(chest) || chest.rare;

function rollChestCards(rare, random = Math.random) {
  const thresholds = chestRarityThresholds[rare ? 'rare' : 'normal'];
  const rarities = ['common', 'uncommon', 'rare', 'epic', 'legendary'];
  const cards = [];
  const stamp = Date.now();
  for (let index = 0; index < 3; index++) {
    const roll = random() * 1000;
    const rarity = rarities[thresholds.findIndex(threshold => roll < threshold)];
    const pool = shopCards.filter(card => cardRarity(card) === rarity);
    const unused = pool.filter(card => !cards.some(choice => choice.role === card.role));
    const options = unused.length ? unused : pool;
    cards.push({ ...options[Math.floor(random() * options.length)], id: `chest-${stamp}-${index}` });
  }
  return cards;
}

function chooseChestCard(game, id) {
  if (id === null && game.pendingChestCards?.length) return { ...game, pendingChestCards: [], pendingChestGold: 0, pendingChestOre: null, pendingChestId: null };
  const card = game.pendingChestCards?.find(choice => choice.id === id);
  if (!card) return game;
  return {
    ...game,
    pendingChestCards: [],
    pendingChestGold: 0,
    pendingChestOre: null, pendingChestId: null,
    cards: [...game.cards, card],
    draw: [...game.draw, card],
    questProgress: { ...game.questProgress, cards: (game.questProgress?.cards || 0) + 1 },
  };
}

function claimRoomChest(game, area, id, egg, cards = [], ore = null) {
  const stored = game.chestAreas?.[area];
  const chest = stored?.chests.find(item => item.id === id);
  if (!chest || chest.opened || game.pendingChestCards?.length || (offersChestCards(chest) && cards.length !== 3) || enemiesGuarding(chest, visibleAreaEnemies(game.worldAreas?.[area]), area)) return game;
  const awarded = awardChest(game, chest, egg, ore);
  const route = id === 'route-boss-reward' && routeArea(game.route) === area
    ? { ...game.route, revealed: Math.max(game.route.revealed, game.route.index + 2),
      shards: [...new Set([...routeShards(game.route), area])] }
    : game.route;
  const chests = stored.chests.map(item => item.id === id ? { ...item, opened: true } : item);
  return { ...markCardsSeen(awarded, cards), route, pendingChestCards: cards, pendingChestGold: cards.length ? chestGoldReward(game, chest) : 0,
    pendingChestOre: cards.length && awarded.backpack !== game.backpack ? ore : null, pendingChestId: cards.length ? id : null, chestAreas: { ...game.chestAreas, [area]: { ...stored, chests } } };
}
function inventoryItem(type, game) {
  if (type?.startsWith('crop:')) { const crop = cropCatalog.find(item => item.id === type.slice(5)); return crop && { ...crop, kind: 'crop', description: `Sell to Pavel for ${crop.value} gold.` }; }
  if (type?.startsWith('gear:')) { const item = gearById(game, type.slice(5)); return item && { ...item, kind: 'gear', description: item.slot === 'Relic' ? relicDescription(item) : item.description || `${item.slot} · ${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}` }; }
  if (type?.startsWith('junk:')) { const item = junkCatalog.find(entry => entry.id === type.slice(5)); return item && { ...item, kind: 'junk', description: `Sell to the ${oreIds.has(item.id) ? 'blacksmith' : 'merchant'} for ${item.value} gold.` }; }
  return null;
}
const canTrashInventoryTarget = target => !!target && (['item', 'egg'].includes(target.kind) || (target.kind === 'equipped' && target.id === 'copper_chest'));
function trashInventoryItem(game, target) {
  if (!canTrashInventoryTarget(target)) return game;
  if (target.kind === 'equipped') {
    if (!game.equipment.includes(target.id)) return game;
    return { ...game, equipment: game.equipment.filter(id => id !== target.id), ownedGear: game.ownedGear.filter(id => id !== target.id),
      backpack: game.backpack.filter(entry => entry !== `gear:${target.id}`) };
  }
  if (target.kind === 'egg') {
    const egg = game.eggs[target.index];
    if (!egg || egg.id !== target.id) return game;
    return { ...game, eggs: game.eggs.filter((_, index) => index !== target.index) };
  }
  const entry = game.backpack[target.index];
  if (!entry || entry !== target.entry) return game;
  const backpack = game.backpack.filter((_, index) => index !== target.index);
  if (!entry.startsWith('gear:')) return { ...game, backpack };
  const id = entry.slice(5);
  if (game.equipment.includes(id)) return game;
  return { ...game, backpack, ownedGear: game.ownedGear.filter(gearId => gearId !== id), fusedRelics: (game.fusedRelics || []).filter(item => item.id !== id) };
}
const enemyColors = { goblin: '#69b44b', skeleton: '#a1cb86', spider: '#a160ba', golem: '#918b80', rockling: '#a0917b', scorpion: '#c58344', mummy: '#d6c69c', sandworm: '#bf854f', icegolem: '#80bed0', penguin: '#506c80', yeti: '#d7e7ed', jester: '#aa5875', werewolf: '#80657e', mossgolem: '#627e54', tower_guard: '#9aa5b2', tower_knight: '#7486a2' };
const typesByArea = {
    tower: [{ name: 'Tower Guard', type: 'tower_guard', level: 20, scale: 1.05 }, { name: 'Tower Knight', type: 'tower_knight', level: 20, scale: 1.2 }, { name: 'Tower Guard', type: 'tower_guard', level: 20, scale: 1.05 }],
    field: [{ name: 'Goblin', type: 'goblin', level: 1, scale: .85 }, { name: 'Skeleton', type: 'skeleton', level: 1, scale: 1 }, { name: 'Spider', type: 'spider', level: 1, scale: 1.1 }],
    cave: [{ name: 'Stone Golem', type: 'golem', scale: 1.15 }, { name: 'Rockling', type: 'rockling', scale: .85 }],
    desert: [{ name: 'Scorpion', type: 'scorpion', level: 8, scale: 1 }, { name: 'Mummy', type: 'mummy', level: 7, scale: 1 }, { name: 'Sand Worm', type: 'sandworm', level: 10, scale: 1.6 }],
    peaks: [{ name: 'Ice Golem', type: 'icegolem', level: 12, scale: 1.2 }, { name: 'Penguin Knight', type: 'penguin', level: 10, scale: .9 }, { name: 'Yeti', type: 'yeti', level: 15, scale: 1.6, elite: true }],
    forest: [{ name: 'Cursed Jester', type: 'jester', level: 18, scale: 1 }, { name: 'Werewolf', type: 'werewolf', level: 17, scale: 1.2 }, { name: 'Moss Golem', type: 'mossgolem', level: 20, scale: 1.5, elite: true }],
  };
function createEnemies(area = 'field', playerLevel = 1) {
  if (area === 'cave') return createRockyRoom(1).roster;
  const types = typesByArea[area] || typesByArea.field;
  const selected = area === 'tower' ? types : ['desert', 'peaks', 'forest'].includes(area) ? [...shuffle(types), ...Array.from({ length: 2 }, () => types[Math.floor(Math.random() * types.length)])] : Array.from({ length: 5 + Math.floor(Math.random() * 2) }, () => types[Math.floor(Math.random() * types.length)]);
  return selected.map((type, index) => {
    const x = 23 + index * (62 / (selected.length - 1)) + (Math.random() - .5) * 8;
    return { ...type, color: enemyColors[type.type], id: index, level: type.level ?? playerLevel + 2 + Math.floor(Math.random() * 2), x, spawnX: x, direction: Math.random() < .5 ? -1 : 1, scale: type.scale * (.9 + Math.random() * .2) };
  });
}
function createRockyRoom(room) {
  const roster = rockyRescues[room - 1].foes.map(({ type, health, boss }, index) => {
    const base = typesByArea.cave.find(enemy => enemy.type === type);
    const x = 49 - index * 18;
    return { ...base, id: `rocky-${room}-${index}`, name: boss ? 'Pass Guardian' : base.name, level: boss ? 2 : 1,
      color: enemyColors[type], health, elite: !!boss, ...(boss && { scale: 1.3 }),
      x, spawnX: x, direction: 1 };
  });
  return { roster, defeatedUntil: {}, rosterVersion: 2, tutorialRoom: room };
}
function completeRockyRescue(game, room) {
  if (game.tutorial?.completed || game.tutorial?.rescueLesson !== 'done' || rockyRoom(game) !== room || game.worldAreas?.cave?.tutorialRoom !== room || !roomCleared(game.worldAreas.cave)) return game;
  const rescue = rockyRescues[room - 1];
  const last = room === rockyRescues.length;
  const level = last ? Math.max(5, game.level) : game.level;
  const maxHealth = game.maxHealth + 10 * (level - game.level);
  return { ...game, gold: game.gold + rescue.gold, introducedNpcs: { ...game.introducedNpcs, [rescue.npc]: true },
    level, power: Math.max(level, game.power || 0), maxHealth, health: last ? maxHealth : game.health,
    xp: level > game.level ? 0 : game.xp,
    skillPoints: level > game.level ? Math.max(2, game.skillPoints || 0) : game.skillPoints,
    tutorial: { ...game.tutorial, rescueLesson: undefined, rockyRoom: room + 1, ...(last && { briefingPending: true }) },
    worldAreas: { ...game.worldAreas, cave: last ? game.worldAreas.cave : createRockyRoom(room + 1) } };
}
function finishExpeditionBriefing(game) {
  if (!game.tutorial?.briefingPending) return game;
  return { ...game, tutorial: { ...game.tutorial,
    briefingPending: false, completed: true, overviewSeen: true, riftKey: true } };
}
function createTowerFloor(floor = 1, playerLevel = 1) {
  const base = createEnemies('tower', playerLevel);
  const enemies = floor > 1 ? [...base, { ...base[0], id: 3, x: 68, spawnX: 68 }] : base;
  return { roster: enemies.map(enemy => ({ ...enemy, level: 19 + floor })), defeatedUntil: {}, rosterVersion: 2, towerFloorVersion: 1, floor };
}
function towerFloorCleared(area) {
  return !!area?.towerFloorVersion && roomCleared(area);
}
function createRouteRoom(route, playerLevel) {
  const area = routeArea(route), room = route.room;
  const level = 1 + route.index * AREA_ROOMS + room - 1;
  const boss = expeditionBosses[area];
  if (boss && room === AREA_ROOMS) {
    const { type, name, color } = boss;
    const roster = [{ id: 'boss', type, name, color, boss: true, elite: true, scale: boss.worldScale ?? 1.85,
      level: level + 1, x: 61, spawnX: 61, direction: -1 }];
    return { roster, defeatedUntil: {}, rosterVersion: 3, routeRoom: room };
  }
  const roomState = area === 'tower' ? createTowerFloor(room, playerLevel)
    : { roster: createEnemies(area, playerLevel).slice(0, room + 1), defeatedUntil: {}, rosterVersion: 3 };
  return { ...roomState, rosterVersion: 3, routeRoom: room, roster: roomState.roster.slice(0, 3).map((enemy, index) => {
    const x = 28 + 25 * index;
    return { ...enemy, elite: false, level, x, spawnX: x, soloEncounter: true };
  }) };
}
function createRouteChestArea(route) {
  const area = routeArea(route);
  if (area === 'tower' && route.room < TOWER_FLOORS) return createTowerChestArea();
  if (area !== 'tower' && route.room === AREA_ROOMS) {
    return { chests: [{ id: 'route-boss-reward', x: 80, gold: 160 + 70 * route.index, rare: true, opened: false }], nextRollAt: null };
  }
  if (area === 'tower') return { chests: [], nextRollAt: null };
  return { chests: [{ id: 'route-room-reward', x: 81, gold: 20 + 5 * route.index, rare: false, opened: false }], nextRollAt: null };
}
function ensureRouteChest(route, stored) {
  if (!stored || !stored.chests.some(isRoomRewardChest)) {
    const reward = createRouteChestArea(route);
    if (!stored) return reward;
    return { ...stored, chests: [...stored.chests, ...reward.chests] };
  }
  return stored;
}
function routeExitReady(game) {
  const area = routeArea(game.route);
  const room = game.worldAreas?.[area];
  if (!area || game.route.won || room?.routeRoom !== game.route.room || !roomCleared(room)) return false;
  if (game.pendingChestCards?.length) return false;
  const reward = game.chestAreas?.[area]?.chests.find(isRoomRewardChest);
  return reward ? reward.opened : area === 'tower' ? game.route.room === TOWER_FLOORS : game.route.room < AREA_ROOMS;
}
function expandAreaRoster(areaId, area, playerLevel) {
  if (!area || areaId === 'cave') return area;
  const roster = Array.isArray(area.roster) ? area.roster : [];
  if (area.rosterVersion >= 2) return area;
  if (!roster.length) return { ...area, rosterVersion: 2 };
  let nextId = Math.max(-1, ...roster.map(enemy => Number.isFinite(enemy.id) ? enemy.id : -1)) + 1;
  const extras = createEnemies(areaId, playerLevel).slice(-2).map(enemy => ({ ...enemy, id: nextId++ }));
  return { ...area, roster: [...roster, ...extras], rosterVersion: 2 };
}
const CHEST_INTERVAL = 10 * 60 * 1000;
function createChests(area = 'field', random = Math.random, count = 1 + Math.floor(random() * 3)) {
  if (area === 'cave' || area === 'tower' || !ADVENTURE_AREAS.includes(area)) return [];
  return Array.from({ length: Math.min(3, Math.max(1, count)) }, (_, index) => {
    const roll = random();
    if (roll >= .06) return null;
    const rare = roll < .01;
    return { id: `${area}-${index}`, x: 18 + Math.floor(random() * 69), rare, gold: (rare ? 60 : 12) + Math.floor(random() * (rare ? 31 : 16)), opened: false };
  }).filter(Boolean);
}
function createTowerChestArea(baseGold = 150 + Math.floor(Math.random() * 101)) {
  return { capacity: 1, chests: [{ id: 'tower-reward', x: 81, gold: baseGold, rare: true, opened: false }], nextRollAt: null };
}
function updateChestArea(area, state, now = Date.now(), random = Math.random) {
  if (area === 'tower') return state || createTowerChestArea(150 + Math.floor(random() * 101));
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
  if (isRoomRewardChest(chest) || area === 'tower') return enemies.length;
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
const petTraitKeys = ['attack', 'block', 'heal', 'stunChance', 'weakenPercent', 'turnGold', 'drain', 'energyChance', 'drawChance', 'xpPercent', 'attackPercent', 'cleanseChance'];
const petChanceCaps = { stunChance: 50, energyChance: 50, drawChance: 50, cleanseChance: 90 };
function capPetChanceTraits(pet) {
  if (!pet) return pet;
  const cap = traits => Object.fromEntries(Object.entries(petChanceCaps).filter(([key, limit]) => traits?.[key] > limit));
  const base = cap(pet);
  const potential = cap(pet.potentialTraits);
  if (!Object.keys(base).length && !Object.keys(potential).length) return pet;
  return { ...pet, ...base, ...(pet.potentialTraits && { potentialTraits: { ...pet.potentialTraits, ...potential } }) };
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
  common: { attack: 2, block: 2, heal: 2, stunChance: 10, weakenPercent: 5, turnGold: 1, drain: 3, energyChance: 10, drawChance: 25, xpPercent: 10, attackPercent: 20, cleanseChance: 50 },
  uncommon: { attack: 3, block: 3, heal: 2, stunChance: 12, weakenPercent: 6, turnGold: 1, drain: 3, energyChance: 12, drawChance: 28, xpPercent: 12, attackPercent: 22, cleanseChance: 50 },
  rare: { attack: 4, block: 4, heal: 3, stunChance: 15, weakenPercent: 8, turnGold: 2, drain: 4, energyChance: 15, drawChance: 30, xpPercent: 15, attackPercent: 25, cleanseChance: 50 },
  epic: { attack: 6, block: 6, heal: 4, stunChance: 18, weakenPercent: 10, turnGold: 3, drain: 5, energyChance: 18, drawChance: 35, xpPercent: 18, attackPercent: 28, cleanseChance: 50 },
  legendary: { attack: 8, block: 8, heal: 5, stunChance: 20, weakenPercent: 12, turnGold: 3, drain: 6, energyChance: 20, drawChance: 40, xpPercent: 20, attackPercent: 30, cleanseChance: 50 },
  mythical: { attack: 10, block: 10, heal: 7, stunChance: 25, weakenPercent: 15, turnGold: 5, drain: 8, energyChance: 25, drawChance: 50, xpPercent: 25, attackPercent: 40, cleanseChance: 50 },
};
const petTraitWeights = {
  common: [12, 12, 10, 6, 6, 8, 7, 6, 7, 6, 6, 5],
  uncommon: [12, 12, 10, 7, 7, 8, 8, 7, 8, 7, 7, 5],
  rare: [12, 12, 10, 8, 8, 8, 8, 8, 9, 8, 8, 5],
  epic: [12, 12, 10, 9, 9, 8, 9, 9, 10, 9, 9, 5],
  legendary: [12, 12, 10, 10, 10, 8, 10, 10, 11, 10, 10, 5],
  mythical: [12, 12, 10, 10, 10, 8, 10, 10, 12, 10, 10, 5],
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
  const age = petAgeIndex(pet);
  const identity = String(pet.instanceId || pet.id || pet.name || 'pet');
  const variation = [...identity].reduce((hash, char) => (hash * 31 + char.charCodeAt(0)) >>> 0, 0) % 10;
  const bodies = ['M7 16h10v4H7z','M6 16h12v5H6z','M8 16h8v6H8z','M5 16h14v4H5z','M7 16h10v6H7z','M6 16h12v2h-2v4H8v-4H6z','M8 16h8v2h3v3H5v-3h3z','M5 16h14v2h-3v4H8v-4H5z','M6 16h12v6H6z','M7 16h10v2h2v3H5v-3h2z'];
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
    <path d={age ? bodies[variation] : bodies[0]} fill={`hsl(${body}, 48%, 46%)`} stroke="#302936" strokeWidth="1" />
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
  ['cleanseChance', pet.cleanseChance && `${pet.cleanseChance}% chance to clear your status each turn`],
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
    return [key, Math.min(petChanceCaps[key] ?? Infinity, potential)];
  }));
}
function petEffectiveTraits(pet) {
  if (pet?.randomTrait) return pet;
  const age = petAgeIndex(pet);
  const multiplier = [0.5, 0.75, 1, 1.1][age];
  const potentialTraits = petPotentialTraits(pet);
  const stats = Object.fromEntries(petTraitKeys.map(key => {
    const potential = potentialTraits[key];
    const effective = potential ? Math.max(1, Math.round(potential * multiplier)) : 0;
    if (key === 'cleanseChance') {
      const hatchling = pet.potentialTraits ? Math.min(50, Math.round(potential * .75)) : Math.min(potential, pet.cleanseChance || 0);
      return [key, Math.round(hatchling + (potential - hatchling) * age / 3)];
    }
    return [key, Math.min(petChanceCaps[key] ?? Infinity, effective)];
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
  total.cleanseChance = Math.max(...pets.map(({ pet }) => pet.cleanseChance || 0));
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
  if (cue.type === 'block') return applyPharaohBlockCurse({ ...game, block: game.block + cue.amount }, game.block);
  if (cue.type === 'heal') return { ...game, health: Math.min(game.maxHealth, game.health + cue.amount) };
  if (cue.type === 'gold') return { ...game, gold: game.gold + cue.amount };
  if (cue.type === 'energy') return { ...game, energy: game.energy + cue.amount };
  if (cue.type === 'draw') return { ...game, petExtraHand: 1 };
  return game;
}
function startPlayerTurn(game) {
  const stoneSkinTurns = Math.max(0, (game.stoneSkinTurns || 0) - 1);
  const expiredSkin = stoneSkinTurns ? 0 : game.stoneSkinBlock || 0;
  game = { ...game, emberShield: 0, emberReturnDamage: 0, stoneSkinTurns,
    stoneSkinBlock: stoneSkinTurns ? game.stoneSkinBlock || 0 : 0,
    block: Math.max(0, game.block - expiredSkin), thornWardTurns: Math.max(0, (game.thornWardTurns || 0) - 1) };
  const pets = equippedPets(game);
  const cues = [];
  const status = game.playerStatus;
  if (status?.turns > 0) {
    const cleanser = pets.reduce((best, pet) => (pet.pet.cleanseChance || 0) > (best?.pet.cleanseChance || 0) ? pet : best, null);
    if (cleanser && Math.random() * 100 < cleanser.pet.cleanseChance) {
      game = { ...game, playerStatus: null };
      cues.push({ ...petCue('cleanse', 1), slot: cleanser.slot });
    } else if (status.kind === 'frostbite') {
      game = { ...game, energy: Math.max(0, game.energy - status.amount) };
    } else if (status.kind === 'poison' || status.kind === 'burn') {
      const damage = Math.min(game.health, status.amount);
      game = { ...game, health: game.health - damage, playerDamage: damage, playerHit: game.playerHit + (damage > 0 ? 1 : 0) };
      if (damage > 0 && game.stoneSkinBlock) game = { ...game, block: Math.max(0, game.block - game.stoneSkinBlock), stoneSkinBlock: 0, stoneSkinTurns: 0 };
      if (game.health <= 0) return defeatPlayer(game);
    }
  }
  const healed = hasRelic(game, 'blood_ring') ? Math.min(game.maxHealth - game.health, Math.ceil(game.maxHealth * .1)) : 0;
  let energyAwarded = false, drawAwarded = false;
  let projectedHealth = Math.min(game.maxHealth, game.health + healed);
  for (const { pet, slot } of pets) {
    const add = (type, amount) => { if (amount > 0) cues.push({ ...petCue(type, amount), slot }); };
    add('block', Math.max(0, pet.block || 0));
    const heal = Math.min(Math.max(0, pet.heal || 0), game.maxHealth - projectedHealth);
    add('heal', heal); projectedHealth += heal; add('gold', pet.turnGold || 0);
    if (!energyAwarded && pet.energyChance && Math.random() * 100 < pet.energyChance) { energyAwarded = true; add('energy', 1); }
    if (!drawAwarded && pet.drawChance && Math.random() * 100 < pet.drawChance) { drawAwarded = true; add('draw', 1); }
  }
  game = { ...game, petExtraHand: 0, block: game.block + (game.beastBlock || 0), health: Math.min(game.maxHealth, game.health + healed) };
  if (cues.length) return { ...game, phase: 'pet-block', petCue: { ...cues[0], sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: cues.slice(1) };
  return drawBattleHand(game);
}
function finishPetBlock(game) {
  if (game.phase !== 'pet-block' || game.result) return game;
  game = applyPetTurnCue(game, game.petCue);
  if (game.result) return game;
  const [next, ...rest] = game.petCueQueue || [];
  if (next) return { ...game, petCue: { ...next, sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: rest };
  return drawBattleHand(game);
}
function drawBattleHand(game) {
  const livingBosses = (game.battleEnemies || []).filter(enemy => enemy.enemyHealth > 0).map(enemy => enemy.enemyAppearance.type);
  const result = drawCards({ ...game, phase: 'player', petCue: null, petCueQueue: [] },
    Math.max(1, handLimit(game) - Number(livingBosses.includes('sand_pharaoh'))));
  return { ...result, frozenCardId: livingBosses.includes('frost_giant') ? result.hand[0]?.id : null };
}
function endPlayerTurn(game) {
  if (game.phase !== 'player' || game.result) return game;
  return startPetAttack({ ...game, senzuTurns: Math.max(0, (game.senzuTurns || 0) - 1), discard: [...game.discard, ...game.hand], hand: [] });
}
function startPetAttack(game) {
  const status = game.playerStatus;
  if (status?.turns > 0) game = { ...game, playerStatus: status.keptThroughEnemyTurn
    ? { ...status, keptThroughEnemyTurn: false } : status.turns > 1 ? { ...status, turns: status.turns - 1 } : null };
  const cues = [];
  for (const { pet, slot } of equippedPets(game)) {
    if (pet.attack > 0) cues.push({ ...petCue('attack', pet.attack), slot });
    if (pet.drain > 0) cues.push({ ...petCue('drain', pet.drain), slot });
    if (pet.stunChance && Math.random() * 100 < pet.stunChance) cues.push({ ...petCue('stun', 1), slot });
  }
  return cues.length ? { ...game, phase: 'pet-attack', petCue: { ...cues[0], sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: cues.slice(1) } : startShadowAttack({ ...game, petCue: null, petCueQueue: [] });
}
const PET_ATTACK_MS = 800;
const PET_ATTACK_IMPACT_MS = 360;

function landPetAttack(game) {
  if (game.phase !== 'pet-attack' || game.result) return game;
  const cue = game.petCue;
  if (!cue || cue.landed) return game;
  const { damage, block } = enemyDamageThroughBlock(game, ['attack', 'drain'].includes(cue.type) ? cue.amount : 0);
  const healed = cue.type === 'drain' ? Math.min(Math.max(0, game.maxHealth - game.health), damage) : 0;
  const next = { ...game, petCue: { ...cue, landed: true, damage, healed }, enemyBlock: block, enemyHealth: game.enemyHealth - damage, enemyDamage: damage || game.enemyDamage, enemyHit: game.enemyHit + (damage > 0 ? 1 : 0), health: game.health + healed, stunTurns: cue.type === 'stun' ? Math.max(game.stunTurns || 0, 1) : game.stunTurns };
  if (next.battleEnemies?.length) {
    return settleFallenEnemies({ ...next, battleEnemies: updateEnemy(next.battleEnemies, next.targetEnemy ?? 0, next) });
  }
  return next.enemyHealth <= 0 ? settleSoloDefeat(next) : next;
}
function resolvePetAttack(game) {
  if (game.phase !== 'pet-attack' || game.result) return game;
  let next = landPetAttack(game);
  if (next.enemyHealth <= 0) {
    if (!next.battleEnemies?.length) return { ...awardVictory(next), result: null, phase: 'pet-victory' };
    next = finishGroupHit(next, next.targetEnemy ?? 0, true);
    if (next.phase === 'pet-victory') return next;
  }
  const [following, ...rest] = game.petCueQueue || [];
  if (following) return { ...next, petCue: { ...following, sequence: (game.petCue?.sequence || 0) + 1 }, petCueQueue: rest };
  return startShadowAttack({ ...next, petCue: null, petCueQueue: [] });
}
function startShadowAttack(game) {
  if (game.shadowTurns > 0 && game.shadowAttacks?.length) {
    const next = { ...game, phase: 'shadow-attack', shadowCue: (game.shadowCue || 0) + 1 };
    const replay = game.shadowAttacks[0];
    if (!replay?.card || !game.battleEnemies?.length || allEnemyRoles.has(replay.card.role)) return next;
    const target = shadowTarget(game.battleEnemies, replay);
    return target < 0 ? next : projectEnemy({ ...next, targetEnemy: target }, game.battleEnemies[target]);
  }
  const next = { ...game, phase: 'enemy', shadowAttacks: [], enemyTurnIndex: 0, enemyAttackStep: 0, enemyAttackLanded: 0, enemyDefenseReady: false, emberReturnDamage: 0 };
  const first = next.battleEnemies?.length ? nextLivingEnemy(next.battleEnemies) : -1;
  return readyEnemyDefense(first >= 0 ? projectEnemy({ ...next, enemyTurnIndex: first }, next.battleEnemies[first]) : next);
}
function shadowTarget(enemies, replay) {
  const original = replay.targetId != null
    ? enemies.findIndex(enemy => enemy.enemyAppearance?.id === replay.targetId)
    : replay.targetIndex ?? -1;
  if (enemies[original]?.enemyHealth > 0) return original;
  const following = nextLivingEnemy(enemies, original + 1);
  return following >= 0 ? following : nextLivingEnemy(enemies);
}
function resolveShadowAttack(game) {
  if (game.phase !== 'shadow-attack' || game.result) return game;
  const [attack, ...rest] = game.shadowAttacks || [];
  if (attack?.card) {
    const next = resolveBattleCard({ ...game, shadowAttacks: rest }, attack.card, attack);
    return next.result === 'You win!' ? { ...next, result: null, phase: 'pet-victory' } : startShadowAttack(next);
  }
  // Older in-progress battles can still contain individual damage entries.
  if (game.battleEnemies?.length && attack && typeof attack === 'object') {
    const index = shadowTarget(game.battleEnemies, attack);
    if (index < 0) return startShadowAttack({ ...game, shadowAttacks: rest });
    game = projectEnemy({ ...game, targetEnemy: index }, game.battleEnemies[index]);
  }
  const { damage, block } = enemyDamageThroughBlock(game, attack?.damage ?? (typeof attack === 'number' ? attack : 0));
  const next = { ...game, enemyBlock: block, enemyHealth: game.enemyHealth - damage, enemyDamage: damage, enemyHit: game.enemyHit + (damage > 0 ? 1 : 0), shadowAttacks: rest };
  if (next.battleEnemies?.length) { const finished = finishGroupHit(next, next.targetEnemy ?? 0, true); return finished.phase === 'pet-victory' ? finished : startShadowAttack(finished); }
  if (next.enemyHealth <= 0) return { ...awardVictory(next), result: null, phase: 'pet-victory' };
  return startShadowAttack(next);
}
const petCueVisuals = { block: ['🛡', 'block'], heal: ['✚', 'HP'], gold: ['✦', 'gold'], energy: ['ϟ', 'energy'], draw: ['▤', 'card'], weaken: ['☁', 'enemy damage'], power: ['⚔', 'attack damage'], attack: ['✦', 'damage'], drain: ['♥', 'life drain'], stun: ['✹', 'stunned'], xp: ['✧', 'XP'], cleanse: ['✦', 'Status cleared'] };
function BattlePet({ pet, cue, traveling = false }) {
  const [icon, label] = petCueVisuals[cue?.type] || ['', ''];
  return <div style={{ '--pet-age-scale': 0.7 + petAgeIndex(pet) * 0.1 }} className={`battle-pet ${pet.rarity === 'mythical' ? 'battle-pet-mythical' : ''}`} aria-label={`Active pet ${pet.name}`}>
    <span key={cue?.sequence || 'idle'} className={`battle-pet-sprite ${traveling ? 'pet-in-flight' : ''} ${cue ? `pet-acting pet-effect-${cue.type} ${cue.block ? 'pet-blocking' : ''} ${cue.attack ? 'pet-attacking' : ''}` : ''}`}><span className={cue ? "pet-feedback" : undefined}><PetIcon pet={pet} /></span>{cue && <span className={`pet-trait-symbol pet-trait-${cue.type}`} aria-hidden="true">{icon}</span>}</span>
    <span>{pet.name}</span>{cue && <span key={`cue-${cue.sequence}`} className={`pet-action-cue pet-cue-${cue.type}`} role="status">{['stun', 'cleanse'].includes(cue.type) ? label : `${['attack', 'drain'].includes(cue.type) ? '−' : cue.type === 'weaken' ? '−' : '+'}${cue.amount}${['weaken', 'power', 'xp'].includes(cue.type) ? '%' : ''} ${label}`}</span>}
  </div>;
}

function PetAttackFlight({ pet, cue, targetIndex }) {
  const flight = useRef(null);
  useLayoutEffect(() => {
    const node = flight.current;
    const frame = node.closest('main');
    const source = frame.querySelector(`[data-pet-slot="${cue.slot ?? 0}"] .battle-pet-sprite`);
    const target = frame.querySelector(`[data-enemy-index="${targetIndex}"] .pixel-body`);
    if (!source || !target || !frame.offsetWidth) return;
    const bounds = frame.getBoundingClientRect();
    const scale = bounds.width / frame.offsetWidth;
    if (!scale) return;
    const center = element => {
      const rect = element.getBoundingClientRect();
      return [(rect.left + rect.width / 2 - bounds.left) / scale - frame.clientLeft,
        (rect.top + rect.height / 2 - bounds.top) / scale - frame.clientTop];
    };
    const [x, y] = center(source);
    const [enemyX, enemyY] = center(target);
    const player = frame.querySelector(playerBodySelector);
    const [playerX, playerY] = player ? center(player) : [x, y];
    const direction = Math.sign(enemyX - x) || 1;
    node.style.left = `${x}px`;
    node.style.top = `${y}px`;
    node.style.setProperty('--pet-travel-x', `${enemyX - x - direction * 22}px`);
    node.style.setProperty('--pet-travel-y', `${enemyY - y}px`);
    node.style.setProperty('--pet-impact-x', `${enemyX - x}px`);
    node.style.setProperty('--pet-impact-y', `${enemyY - y}px`);
    node.style.setProperty('--pet-drain-x', `${playerX - enemyX}px`);
    node.style.setProperty('--pet-drain-y', `${playerY - enemyY}px`);
    node.style.setProperty('--pet-direction', direction);
    node.dataset.positioned = 'true';
  }, [cue.slot, targetIndex]);
  const label = cue.type === 'stun' ? 'Stunned' : !cue.damage ? 'Blocked' : cue.type === 'drain' ? `−${cue.damage} HP drained` : `−${cue.damage} damage`;
  return <div ref={flight} className={`pet-attack-flight pet-flight-${cue.type}`}
    style={{ '--pet-flight-time': `calc(${PET_ATTACK_MS}ms * var(--fight-pace, 1))`, '--pet-flight-scale': 0.7 + petAgeIndex(pet) * 0.1 }}>
    <span className="pet-flight-sprite" aria-hidden="true"><PetIcon pet={pet} /></span>
    {cue.landed && <div className="pet-flight-impact">
      <span className="pet-impact-label" role="status">{label}</span>
      <i className="pet-impact-flash" aria-hidden="true" />
      {statusImpactDirections.map(([x, y]) => <i className="pet-impact-spark" key={x} aria-hidden="true" style={{ '--spark-x': `${x}px`, '--spark-y': `${y}px` }} />)}
      {cue.type === 'drain' && cue.healed > 0 && <span className="pet-drain-orb" aria-hidden="true">♥</span>}
    </div>}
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
const rescueEgg = () => ({ ...makeEgg('rare'), readyAt: 0, tutorialGift: true });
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
  const inherited = parents.map(parent => ({ ...parent, ...Object.fromEntries(petTraitKeys.map(key => [key, parent[key] > 0 && random() < .9 ? parent[key] : 0])) }));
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
const inventoryCapacities = [9, 12, 16, 20, 25];
const maxBagCapacity = inventoryCapacities.at(-1);
const nextBagCapacity = capacity => inventoryCapacities.find(tier => tier > capacity);
function savedBagCapacity(capacity, used) {
  const stored = capacity === 10 ? 9 : capacity ?? inventoryCapacities[0];
  return inventoryCapacities.find(tier => tier >= Math.max(stored, used)) ?? maxBagCapacity;
}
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
  const catalog = shopCards.filter(card => cardRarity(card) === rarity);
  const selected = catalog[Math.floor(random() * catalog.length)];
  return { id: `pack-${Date.now()}-${index}-${random().toString(36).slice(2, 8)}`, role: selected.role, value: selected.value, ...(selected.hits ? { hits: selected.hits } : {}), level: 1 };
}
const cardPackHasMythicalEgg = (random = Math.random) => random() < .01;
function createCardPack(packType = 'standard', random = Math.random) {
  const pack = PACKS[packType] || PACKS.standard;
  const count = pack.min + Math.floor(random() * (pack.max - pack.min + 1));
  return Array.from({ length: count }, (_, index) => rollPackCard(index, random, packType));
}
function addPackToGame(game, cards, packType = 'standard') {
  const price = shopPrice(game, (PACKS[packType] || PACKS.standard).price);
  if (!expeditionUnlocked(game) || game.gold < price || game.pendingPack?.length) return game;
  return { ...game, gold: game.gold - price, pendingPack: [...cards], questProgress: { ...game.questProgress, cards: (game.questProgress?.cards || 0) + cards.length } };
}
const needsCardSaleConfirmation = cards => cards.some(card => cardRarity(card) !== 'common');
const needsPackSaleConfirmation = cards => cards.some(card => cardRarity(card) === 'legendary');
const packCardSalePrice = cardSellPrice;
function resolvePackCards(game, ids, action) {
  if (!['collect', 'sell'].includes(action)) return game;
  const selected = (game.pendingPack || []).filter(card => ids.includes(card.id));
  if (!selected.length) return game;
  const pendingPack = game.pendingPack.filter(card => !ids.includes(card.id));
  const revealed = markCardsSeen(game, game.pendingPack);
  if (action === 'sell') return { ...revealed, pendingPack, gold: game.gold + selected.reduce((sum, card) => sum + packCardSalePrice(card), 0) };
  return { ...revealed, pendingPack, cards: [...game.cards, ...selected], draw: [...game.draw, ...selected] };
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
const STARTING_PET_CAPACITY = 5;
const PET_CAPACITY_PER_UPGRADE = 5;
const basePetCapacity = game => game.petCapacity ?? STARTING_PET_CAPACITY;
const petCapacityUpgradeCost = (capacity = STARTING_PET_CAPACITY) =>
  Math.ceil(300 * 1.5 ** Math.max(0, Math.floor((capacity - STARTING_PET_CAPACITY) / PET_CAPACITY_PER_UPGRADE)));
function migratePetCapacity(game) {
  if (game.petCapacityVersion) return basePetCapacity(game);
  const previousUpgrades = Math.max(0, (game.petCapacity ?? 3) - 3);
  return STARTING_PET_CAPACITY + previousUpgrades * PET_CAPACITY_PER_UPGRADE;
}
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
function GoldPrice({ amount }) {
  return <span className="gold-price">{amount} gold</span>;
}
function PetKeeper({ game, petTab, setPetTab, breedSelection, setBreedSelection, petReveal, buyEgg, buyEggPack = () => {}, hatchEgg, setGame, breedPets, sellPet, sellEgg, now = Date.now() }) {
  const [petSaleConfirm, setPetSaleConfirm] = useState(null);
  const [breedPreviewOpen, setBreedPreviewOpen] = useState(false);
  const stock = game.eggShop?.stock || [];
  const remaining = Math.max(0, Math.ceil(((game.eggShop?.refreshAt || now) - now) / 1000));
  const cooldown = game.eggShop?.packSold ? remaining : 0;
  const clock = seconds => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  return <div className="pet-menu"><div className="pet-tabs" role="tablist" aria-label="Pet keeper sections">{[{ id: 'buy', label: 'Buy Egg' }, { id: 'breed', label: 'Breed' }, { id: 'sell', label: 'Sell' }].map(tab => <button key={tab.id} role="tab" aria-selected={petTab === tab.id} onClick={() => { setPetTab(tab.id); setBreedSelection([]); }}>{tab.label}</button>)}</div>{petTab === 'buy' ? <><h3>Buy eggs</h3><p className="deck-note">New stock in {clock(remaining)}</p><div className="shop-grid egg-shop-grid">{stock.map((id, slot) => { const egg = eggInfo(id); if (!egg) return null; const sold = (game.eggShop?.sold || []).includes(slot) || (game.eggShop?.sold || []).includes(id); return <div className={`shop-item egg-shop-card egg-${egg.id}`} key={slot}><span className="pet-egg-icon" aria-hidden="true"><EggIcon egg={egg.id} /></span><strong>{egg.name}</strong><button disabled={sold || game.gold < shopPrice(game, egg.price) || storageUsed(game) >= game.bagCapacity} onClick={() => buyEgg(egg.id, slot)}>{sold ? 'Sold out' : <>Buy · <GoldPrice amount={shopPrice(game, egg.price)} /></>}</button></div>; })}</div><div className="egg-shop-footer"><button className="egg-pack-button" disabled={game.gold < shopPrice(game, EGG_PACK_PRICE) || storageUsed(game) + 3 > game.bagCapacity || !!game.pendingEggPack?.length || cooldown > 0} onClick={buyEggPack}><span className="egg-pack-art" aria-hidden="true"><EggIcon egg="common" /><EggIcon egg="rare" /><EggIcon egg="legendary" /><b>?</b></span><span>Egg pack · 3 eggs<strong>{cooldown ? `Sold out · ${clock(cooldown)}` : `${shopPrice(game, EGG_PACK_PRICE)} gold`}</strong></span></button></div></> : petTab === 'breed' ? <><h3>Breed pets</h3><p>{breedSelection.length}/2 selected</p><p className="breed-eligibility-note">Only Adult or Prime pets that have not bred are shown. Duds cannot breed, and pets cannot breed with a parent.</p>{breedSelection.length === 2 && (() => { const parents = breedSelection.map(index => game.pets[index]); const odds = parents.every(Boolean) && breedingOdds(...parents); return odds && <p className="egg-fusion-odds">{Object.entries(odds).filter(([, chance]) => chance).map(([rarity, chance]) => `${chance}% ${rarity}`).join(' · ')}</p>; })()}<div className="breed-pets">{game.pets.map((pet, index) => ({ pet, index })).filter(({ pet }) => !pet.bred && !isDudPet(pet) && petAgeIndex(pet) >= 2).map(({ pet, index }) => <button className="breed-pet-button" key={`${pet.name}-${index}`} disabled={!!pet.bred || isDudPet(pet)} aria-pressed={breedSelection.includes(index)} onClick={() => { const next = breedSelection.includes(index) ? breedSelection.filter(item => item !== index) : breedSelection.length < 2 ? [...breedSelection, index] : [breedSelection[1], index]; setBreedSelection(next); setBreedPreviewOpen(next.length === 2); }}><PetCard pet={pet} active={breedSelection.includes(index)} />{pet.bred ? <span>Already bred</span> : isDudPet(pet) ? <span>Cannot breed</span> : null}</button>)}</div>{game.pets.filter(pet => !pet.bred && !isDudPet(pet)).length < 2 && <p>You need two available pets to breed.</p>}{breedSelection.length === 2 && !canBreedTogether(game.pets[breedSelection[0]], game.pets[breedSelection[1]]) && <p className="deck-note" role="status">A pet cannot breed with its parent. Choose another pair.</p>}<button disabled={breedSelection.length !== 2 || !canBreedTogether(game.pets[breedSelection[0]], game.pets[breedSelection[1]])} onClick={() => setBreedPreviewOpen(true)}>Review breeding</button>{breedPreviewOpen && breedSelection.length === 2 && canBreedTogether(game.pets[breedSelection[0]], game.pets[breedSelection[1]]) && <BreedPreview parents={breedSelection.map(index => game.pets[index])} game={game} onClose={() => setBreedPreviewOpen(false)} onBreed={() => { breedPets(); setBreedPreviewOpen(false); }} />}</> : petTab === 'sell' ? <><h3>Sell eggs</h3>{game.eggs.length ? <div className="egg-actions">{game.eggs.map((egg, index) => <div key={index}><span className="egg-sale-name"><EggIcon egg={egg} /> {eggName(egg)}</span><button onClick={() => sellEgg(index)}>Sell · {eggSalePrice(egg)} gold</button></div>)}</div> : <p>No eggs to sell.</p>}<h3>Sell pets</h3><div className="pet-sale-grid">{game.pets.map((pet, index) => <div className="pet-sale" key={`${pet.name}-${index}`}><PetCard pet={pet} /><span className="pet-sale-equipped" aria-hidden={!equippedPetIndexes(game).includes(index)}>{equippedPetIndexes(game).includes(index) ? `Equipped · Slot ${equippedPetIndexes(game).indexOf(index) + 1}` : "\u00a0"}</span><button onClick={() => (!isDudPet(pet) && (['epic', 'legendary', 'mythical'].includes(pet.rarity) || isUniquePet(pet))) ? setPetSaleConfirm({ index, pet }) : sellPet(index)}>Sell · {petSalePrice(pet)} gold</button></div>)}</div>{!game.pets.length && <p>No pets to sell.</p>}</> : null}{petSaleConfirm && <div className="egg-picker-backdrop"><section className="egg-picker-panel inventory-trash-confirm" role="alertdialog" aria-modal="true" aria-label="Confirm pet sale"><h3>Sell {petSaleConfirm.pet.name}?</h3><p>Sell this {petDisplayRarity(petSaleConfirm.pet)} pet for {petSalePrice(petSaleConfirm.pet)} gold?</p><div><button onClick={() => setPetSaleConfirm(null)}>Cancel</button><button onClick={() => { if (game.pets[petSaleConfirm.index] === petSaleConfirm.pet) sellPet(petSaleConfirm.index); setPetSaleConfirm(null); }}>Sell pet</button></div></section></div>}</div>;
}
function PetInfo() {
  return <div className="pet-info-guide"><h3>Pet collection &amp; chances</h3>
    <section className="pet-info-section"><h4>Hatching</h4><div className="pet-info-times"><span>Common <strong>1 min</strong></span><span>Uncommon <strong>2 min</strong></span><span>Rare <strong>3 min</strong></span><span>Epic <strong>4 min</strong></span><span>Legendary <strong>5 min</strong></span><span>Mythical <strong>10 min</strong></span></div><p>Mixed eggs take <strong>50% longer</strong>, plus <strong>10% per generation</strong>. Hatch from your inventory or pay to hatch early.</p></section>
    <section className="pet-info-section"><h4>Egg packs · 290 gold</h4><p><strong>45%</strong> common · <strong>25%</strong> uncommon · <strong>17%</strong> rare · <strong>9%</strong> epic · <strong>3%</strong> legendary · <strong>1%</strong> mythical. Legendary egg purchases have a <strong>10% chance</strong> to be mythical.</p></section>
    <section className="pet-info-section"><h4>Breeding</h4><p>Each pet can breed <strong>once</strong>, never with a parent; parents remain in your collection. Each parent trait has an <strong>90% chance</strong> of inheritance. Matching inherited traits <strong>combine</strong>; the changing preview shows examples, not guaranteed results. A pet with no inherited traits is a <strong>Dud</strong> and cannot breed. Inherited parent potentials receive a <strong>5–15% boost</strong>, rounded up. Each parent trait adds <strong>10%</strong> to breeding cost.</p><p>Two legendary pets have a <strong>10% chance</strong> for a mythical egg with an <strong>extra trait</strong>.</p><details className="pet-info-details"><summary>Breeding egg rarity chances</summary><div className="breeding-odds-list">{eggTiers.flatMap((first, index) => eggTiers.slice(index).map(second => { const odds = breedingOdds({ rarity: first }, { rarity: second }); return <p key={`${first}-${second}`}><strong>{first} + {second}</strong> → {Object.entries(odds || {}).filter(([, chance]) => chance).map(([rarity, chance]) => `${chance}% ${rarity}`).join(' · ')}</p>; }))}</div></details></section>
    <section className="pet-info-section"><h4>Pet growth</h4><p>Equipped pets gain XP from victories: <strong>100</strong> XP for Young, <strong>300</strong> for Adult and <strong>600</strong> for Prime. Each age unlocks a slot for future pet cards.</p></section><section className="pet-info-section"><h4>Traits &amp; collection</h4><p>Stun, extra energy and extra draw cap at <strong>50%</strong>. Cleanse starts at <strong>50%</strong> on a regular hatchling and caps at <strong>90%</strong>. Only your strongest equipped Cleanse rolls each turn. Together, equipped pets can grant at most <strong>+1 energy</strong> and <strong>+1 card</strong> per turn, <strong>+100% attack damage</strong>, and <strong>50% enemy damage reduction</strong>. A mythical egg from two legendary parents gains an extra trait. Eggs give <strong>1–6 traits</strong>, increasing with egg rarity. Bred pets with more than six traits are <strong>Unique</strong>. Stronger rarities have better values. Selling an equipped pet unequips it.</p></section>
    <details className="pet-info-details"><summary>Trait chances by pet rarity</summary>{eggTiers.map(rarity => { const weights = petTraitWeights[rarity], total = weights.reduce((sum, weight) => sum + weight, 0); return <div className="pet-rarity-group" key={rarity}><div className="pet-rarity-heading"><strong>{rarity}</strong></div><div className="pet-trait-odds">{petTraitKeys.map((key, index) => <span key={key}>{petTraitLines({ [key]: petTraitValues[rarity][key] })[0].text} · {(100 * weights[index] / total).toFixed(1)}%</span>)}</div></div>; })}<p>Egg rarity determines how many different traits are rolled; displayed odds are for the first trait.</p></details><h4 className="pet-info-chances-title">Pet chances by egg</h4>{eggCatalog.map(egg => <details className={`pet-info-details info-${egg.id}`} key={egg.id}><summary>{egg.name} · view chances</summary>{eggTiers.filter(rarity => egg.chances[rarity]).map(rarity => <div className={`pet-rarity-group rarity-${rarity}`} key={rarity}><div className="pet-rarity-heading"><strong>{rarity}</strong><span>{egg.chances[rarity] || 0}% total · {Number(((egg.chances[rarity] || 0) / (rarity === 'mythical' ? 3 : 10)).toFixed(2))}% each</span></div><div className="pet-chance-grid">{petCatalog.filter(pet => pet.rarity === rarity).map(pet => <div className="pet-shop-card" key={pet.id}><PetCard pet={pet} /></div>)}</div></div>)}</details>)}
  </div>;
}
const questCatalog = [
  { id: 'skeleton', name: 'Defeat 5 skeletons', target: 5, gold: 100 },
  { id: 'spider', name: 'Defeat 10 spiders', target: 10, gold: 200 },
  { id: 'cards', name: 'Buy 10 cards', target: 10, gold: 350 },
  { id: 'goblin', name: 'Defeat 4 goblins', target: 4, gold: 90 },
  { id: 'scorpion', name: 'Defeat 3 scorpions', target: 3, gold: 180 },
  { id: 'chests', name: 'Open 3 treasure chests', target: 3, gold: 120 },
  { id: 'enemies', name: 'Defeat 10 enemies', target: 10, gold: 175 },
];
const QUEST_REFRESH_MS = 5 * 60 * 1000;
const randomQuestIds = () => questCatalog.map(quest => quest.id);
function questProgressValue(game, quest) {
  if (quest.levelTarget) return game.level || 1;
  return Math.max(0, (game.questProgress?.[quest.id] || 0) - (game.questBaselines?.[quest.id] || 0));
}
function refillQuestSlots(game) {
  const eligible = randomQuestIds().filter(id => !game.questClaimed?.[id]);
  const active = [...new Set(game.quests || [])].filter(id => eligible.includes(id)).slice(0, 3);
  return [...active, ...shuffle(eligible.filter(id => !active.includes(id))).slice(0, 3 - active.length)];
}
function refreshQuests(game, now = Date.now()) {
  if (game.questRefreshAt && now < game.questRefreshAt) return game;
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
  return !claimed.questRefreshAt ? refreshQuests(claimed) : claimed;
}
function activeQuests(game) {
  const ids = [...new Set(game.quests || [])];
  return ids.filter(id => !game.questClaimed?.[id]).map(id => questCatalog.find(quest => quest.id === id)).filter(Boolean);
}
function questReady(game) {
  return activeQuests(game).some(quest => questProgressValue(game, quest) >= quest.target);
}
const merchantNewsKind = game => game.tutorial?.bought && !game.tutorial?.rescueBriefed && !game.tutorial?.completed && !game.tutorial?.skipped ? 'rescue' : null;
const merchantHasNews = game => !!(game.tutorial?.briefingPending || merchantNewsKind(game));
function QuestButton({ game, open }) {
  return <button className="inventory-control quest-button" onClick={open} aria-label="Open quests"><span className="control-label">Quests</span><span className="control-icon"><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#604433" d="M3 1h10v2h1v11h-2v1H2v-2H1V2h2z"/><path fill="#e6ca91" d="M3 2h9v11H3z"/><path fill="#a7794b" d="M5 5h5v1H5zm0 3h5v1H5zm0 3h3v1H5z"/></svg></span>{questReady(game) && <span className="quest-button-ready" aria-label="Quest reward ready">!</span>}</button>;
}
function TutorialClickArrow() { return <span className="tutorial-click-arrow" aria-hidden="true">▼</span>; }
function QuestMenu({ game, claimQuest, now = Date.now() }) {
  const quests = activeQuests(game);
  const seconds = Math.max(0, Math.ceil(((game.questRefreshAt || now) - now) / 1000));
  return <div className="quest-list">{game.questRefreshAt && <p>New quests in {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} · Completed quests stay until claimed.</p>}{quests.length ? quests.map(quest => { const progress = questProgressValue(game, quest), ready = progress >= quest.target; return <div className={`quest-entry ${ready ? 'quest-entry-ready' : ''}`} key={quest.id}><strong>{quest.name}</strong><span className="quest-entry-progress">{Math.min(progress, quest.target)}/{quest.target}</span><span>{quest.gold ? `${quest.gold} gold` : '—'}</span><button disabled={!ready} onClick={() => claimQuest(quest.id)}>Claim</button></div>; }) : <p>New quests arrive at the next refresh.</p>}</div>;
}
const skillCatalog = [
  { id: 'drain', name: 'Blood path', levels: ['Drain 5 health per hit', 'Drain 10 health per hit', 'Drain 15 health per hit'] },
  { id: 'gold', name: 'Fortune path', levels: ['+10% fight gold', '+20% fight gold; +10% chest gold', '+30% fight gold; +20% chest gold'] },
  { id: 'energy', name: 'Energy path', levels: ['+1 energy each turn', '+2 energy each turn', '+3 energy each turn'] },
  { id: 'attack', name: 'Power path', levels: ['+5% card damage', '+10% card damage; +1 block on attack', '+15% card damage; +2 block on attack'] },
  { id: 'hand', name: 'Hand path', levels: Array(3).fill('+1 card in hand') },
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
function progressUpdates(game, now = Date.now()) {
  const pending = [], flags = {};
  for (const quest of activeQuests(game)) {
    const key = `quest:${quest.id}`;
    if (questProgressValue(game, quest) >= quest.target && !game.questClaimed?.[quest.id] && !game.notified?.[key]) { pending.push(`Quest complete: ${quest.name}. Open Quests to claim your reward.`); flags[key] = true; }
  }
  for (const egg of game.eggs || []) { const key = `egg:${egg.id}`; if (egg?.id && eggReady(egg, now) && !game.notified?.[key]) { pending.push(`${eggName(egg)} is ready to hatch in your inventory!`); flags[key] = true; } }
  return { pending, flags };
}
const hasRelic = (game, id) => relicStrength(game, id) > 0;
const shopPrice = (game, price) => hasRelic(game, 'silk_purse') ? Math.ceil(price * .8) : price;
const petCollectionCapacity = game => basePetCapacity(game) + (hasRelic(game, 'pet_satchel') ? 3 : 0);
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
function visibleAreaEnemies(area) {
  return (area?.roster || []).filter(enemy => area.defeatedUntil?.[enemy.id] == null);
}
const freshBattleDeck = game => ({ hand: [], discard: [], draw: shuffle(game.cards) });
const handLimit = game => 4 + Math.max(0, Math.min(3, game.skills?.hand || 0)) + Math.max(0, Number(game.petExtraHand) || 0) + (hasRelic(game, 'scholars_deck') ? 2 : 0);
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
function encounterEnemyCount(game, available, nearbyCompanions = 0) {
  const tutorial = game.tutorial || {};
  if (!tutorial.skipped && !tutorial.completed && !tutorial.overviewSeen && !tutorial.won) return Math.min(available, 1);
  const roll = Math.random();
  const cap = game.encounterArea === 'field' ? 2 : game.towerEncounter ? 4 : 3;
  const rolledCount = game.encounterArea === 'field' ? (roll < .5 ? 1 : 2)
    : game.towerEncounter ? (roll < .5 ? 2 : roll < .9 ? 3 : 4)
    : (roll < .15 ? 1 : roll < .6 ? 2 : 3);
  return Math.min(available, cap, Math.max(rolledCount, 1 + nearbyCompanions));
}
function makeEnemyStats(level, type, area, postTutorial = false, towerFloor = 1, routeScale, healthScale = routeScale) {
  if (routeScale != null) {
    const enemyMaxHealth = Math.ceil((18 + Math.floor(Math.random() * 5)) * healthScale);
    const enemyPower = 4 + Math.floor(Math.random() * 3);
    return { enemyMaxHealth, enemyHealth: enemyMaxHealth, enemyPower, enemyMove: rollEnemyMove(enemyPower, type, area, postTutorial, towerFloor, routeScale) };
  }
  // Tower levels still govern XP. Floor scaling replaces their ordinary stat growth.
  const statLevel = area === 'tower' ? Math.max(1, level - towerFloorsAboveFirst(towerFloor)) : level;
  const baseHealth = Math.ceil((statLevel === 1 ? 48 + Math.floor(Math.random() * 13) : 80 + statLevel * 15 + Math.floor(Math.random() * 21)) / 2);
  const areaHealth = area === 'field' ? Math.ceil(baseHealth / 2) : area === 'cave' ? Math.ceil(baseHealth * .75) : ['desert', 'peaks', 'forest'].includes(area) ? Math.ceil(baseHealth * .6) : baseHealth;
  const healthMultiplier = area === 'tower' ? towerHealthMultiplier(towerFloor) : area === 'field' && postTutorial ? 1.5 : 1;
  const enemyMaxHealth = Math.ceil(areaHealth * healthMultiplier);
  const basePower = statLevel === 1 ? 3 + Math.floor(Math.random() * 3) : 6 + statLevel * 2 + Math.floor(Math.random() * 5);
  const enemyPower = area === 'cave' ? Math.max(1, Math.ceil(basePower * .75)) : basePower;
  return { enemyMaxHealth, enemyHealth: enemyMaxHealth, enemyPower, enemyMove: rollEnemyMove(enemyPower, type, area, postTutorial, towerFloor) };
}
function newGame(level = 1, previousCards = null, gold = 70, backpack = [], crew = [], progress = {}) {
  const starterRoles = ['blk', 'blk', 'blk', 'blk', 'jab', 'charge', 'nick', 'punch', 'kick'];
  const retained = previousCards?.filter(card => card.kind !== 'special' && !retiredCards.has(card.role));
  const cards = retained ? (retained.length ? retained : [{ role: 'punch', value: 5, id: 'starter-fallback', level: 1 }])
    : starterRoles.map((role, index) => ({ role, value: (shopCards.find(card => card.role === role) || starterPrices[role]).value, id: `starter-${index}`, level: 1 }));
  const enemyStats = makeEnemyStats(level);
  const maxHealth = 100 + (level - 1) * 10;
  return { level, runId: progress.runId, route: progress.route, collectedCardRoles: knownCardRoles(progress, cards), powerProgressVersion: 1, cardSetVersion: 1, cardBalanceVersion: 2, skillProgressVersion: 1, tutorialGrantVersion: 1, fusedRelics: progress.fusedRelics || [], relicSlots: progress.relicSlots || 1, relicAssignments: progress.relicAssignments, petSlots: petSlotCount(progress), activePets: progress.activePets, chestAreas: progress.chestAreas || {}, pendingChestCards: progress.pendingChestCards || [], pendingChestGold: progress.pendingChestGold || 0, pendingChestOre: progress.pendingChestOre || null, pendingChestId: progress.pendingChestId || null, skillsIntroduced: !!progress.skillsIntroduced, notified: progress.notified || {}, worldAreas: progress.worldAreas || {}, defeatCounts: progress.defeatCounts || {}, blacksmith: progress.blacksmith || newBlacksmith(), character: progress.character || defaultCharacter, xp: progress.xp || 0, metNpcs: progress.metNpcs || {}, introducedNpcs: progress.introducedNpcs || { Merchant: true }, reward: null, rewardStage: 0, rewardXpIndex: 0, upgradeCount: progress.upgradeCount || 0, cardRemovalCount: progress.cardRemovalCount || 0, cardRemovedThisVisit: !!progress.cardRemovedThisVisit, gold, backpack: backpack.filter(item => !['health', 'energy', 'poison'].includes(item)), bagCapacity: savedBagCapacity(progress.bagCapacity, backpack.length + (progress.eggs?.length || 0)), crew, eggs: progress.eggs || [], pets: progress.pets || [], petCapacity: migratePetCapacity(progress), petCapacityVersion: 1, eggShop: progress.eggShop || null, eggPackReadyAt: progress.eggPackReadyAt || 0, skillPoints: progress.skillPoints ?? 0, skillNoticeVersion: skillNoticeVersion(progress), skillNoticeSeenAt: progress.skillNoticeSeenAt ?? 0, skills: progress.skills || {}, quests: progress.quests || [], questBaselines: progress.questBaselines || {}, questRefreshAt: progress.questRefreshAt || null, questProgress: progress.questProgress || {}, questClaimed: progress.questClaimed || {}, activePet: progress.activePet ?? null, ownedGear: progress.ownedGear || [], equipment: progress.equipment || [], tutorial: progress.tutorial || {}, maxHealth, health: maxHealth, block: 0, playerStatus: null, energy: 3 + randomizedRound(relicStrength(progress, 'battery')) + (progress.skills?.energy || 0), power: level, weakTurns: 0, parry: 0, focused: false, ...enemyStats, healthRebalance: 1, burn: [], poison: [], lightning: [], bleed: [], shadowTurns: 0, shadowUsed: false, beastUsed: false, beastBlock: 0, usedBattleCards: [], mistStep: false, stoneSkinBlock: 0, stoneSkinTurns: 0, thornWardTurns: 0, elasticBonus: 0, elasticAttacks: 0, senzuTurns: 0, stunTurns: 0, shadowAttacks: [], shadowCue: 0, cards, draw: shuffle(cards), discard: [], hand: [], phase: 'player', result: null, playerHit: 0, enemyHit: 0, playerDamage: 0, enemyDamage: 0 };
}
function upgradeDeckCard(game, id, free = false) {
  const card = game.cards.find(item => item.id === id);
  if (!card || cardUpgradeCost(card) == null || cardRarity(card) === 'common' || ['other', 'shadow_duo'].includes(card.role)) return game;
  const cost = free ? 0 : cardUpgradeCost(card);
  if (game.gold < cost) return game;
  const improved = { ...card, value: upgradeValue(card), level: cardLevel(card) + 1 };
  if (card.role === 'rubber_barrage') improved.hits = cardHits(card) + 2;
  const update = cards => cards.map(item => item.id === id ? improved : item);
  return { ...game, gold: game.gold - cost, cards: update(game.cards), hand: update(game.hand), draw: update(game.draw), discard: update(game.discard) };
}
function giftCopperChestplate(game) {
  const id = 'copper_chest';
  if (game.ownedGear.includes(id)) return game;
  return { ...game, ownedGear: [...game.ownedGear, id], backpack: [...game.backpack, `gear:${id}`] };
}
function beginRockyLesson(game, room) {
  if (game.tutorial.rescueLesson || rockyRoom(game) !== room || !roomCleared(game.worldAreas?.cave)) return game;
  return { ...game, eggs: room === 3 ? [...game.eggs, rescueEgg()] : game.eggs,
    tutorial: { ...game.tutorial, rescueLesson: 'practice' } };
}
function practiceRockyLesson(game) {
  if (game.tutorial.rescueLesson !== 'practice') return game;
  const room = rockyRoom(game);
  if (room > 2) return game;
  const slash = game.cards.find(card => card.role === 'slash');
  const next = room === 1 ? (slash && cardLevel(slash) === 1 ? upgradeDeckCard(game, slash.id, true) : game) : giftCopperChestplate(game);
  return { ...next, tutorial: { ...next.tutorial, rescueLesson: 'done' } };
}
function createRun(skipTutorial) {
  const runId = globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  const route = createExpedition();
  if (!skipTutorial) return newGame(1, null, STARTING_GOLD, [], [], { runId, route, tutorial: { rockyRoom: 1 } });
  const skipped = newGame(5, null, tutorialGold, [], [], {
    runId, route,
    introducedNpcs: { Merchant: true, Upgrade: true, Blacksmith: true, Pets: true },
    tutorial: { skipped: true, completed: true, rockyRoom: 4, bought: true, skipGiftsNotice: true },
    eggs: [rescueEgg()],
    skillPoints: 2,
    skillsIntroduced: true,
  });
  const slash = { ...shopCards[0], id: 'starter-slash', level: 1 };
  return giftCopperChestplate(upgradeDeckCard(markCardsSeen({ ...skipped, cards: [...skipped.cards, slash], draw: [...skipped.draw, slash] }, [slash]), slash.id, true));
}
function runSummary(game) {
  const area = game.enemyAppearance?.area;
  return {
    level: game.level,
    gold: game.gold,
    enemies: game.questProgress?.enemies || 0,
    chests: game.questProgress?.chests || 0,
    quests: Object.values(game.questClaimed || {}).filter(Boolean).length,
    area: AREA_NAMES[area] || AREA_NAMES.base,
    areas: ADVENTURE_AREAS.filter(id => id === area || game.worldAreas?.[id]).length,
    ...(game.route && { rooms: routeClearCount(game.route) + (!game.route.won && roomCleared(game.worldAreas?.[routeArea(game.route)]) && game.worldAreas?.[routeArea(game.route)]?.routeRoom === game.route.room ? 1 : 0) }),
    towerFloor: Math.max(game.worldAreas?.tower?.floor || 0, game.enemyAppearance?.towerFloor || 0),
  };
}
function defeatPlayer(game) {
  if (game.result === 'You lost!' && game.deathReport) return game;
  return { ...game, health: 0, result: 'You lost!', phase: 'finished', deathReport: game.deathReport || runSummary(game) };
}
const xpNeeded = level => level <= 10 ? 100 + (level - 1) * 25 + Math.max(0, level - 4) * 25 : Math.ceil(475 * 1.25 ** (level - 10));
const enemyDeathStyles = ['crumble', 'burst', 'vapor', 'shatter', 'spiral'];
function playerXpProgress(game, amount) {
  let xp = Math.max(0, game.xp + amount);
  let level = game.level;
  while (xp >= xpNeeded(level)) {
    xp -= xpNeeded(level);
    level++;
  }
  const gainedLevels = level - game.level;
  const skillPointsGained = game.level < 5 ? (level >= 5 ? 2 + level - 5 : 0) : gainedLevels;
  return {
    level, xp, skillPointsGained,
    skillPoints: game.level < 5 ? skillPointsGained : (game.skillPoints || 0) + skillPointsGained,
    skillNoticeVersion: skillNoticeVersion(game) + skillPointsGained,
    power: (game.power ?? game.level ?? 1) + gainedLevels,
    maxHealth: game.maxHealth + gainedLevels * 10,
  };
}
function awardEnemyDefeat(game, appearance) {
  const enemyType = appearance?.type;
  const priorDefeats = enemyType ? (game.defeatCounts?.[enemyType] || 0) : 0;
  const xpFactor = Math.max(.5, 1 - Math.min(priorDefeats, 10) * .05);
  const enemyLevel = appearance?.level || 1;
  const baseXp = 35 + enemyLevel * 10 + Math.floor(Math.random() * (10 + enemyLevel * 2));
  const gained = Math.max(1, Math.round(baseXp * xpFactor * (priorDefeats === 0 && enemyLevel > 2 ? 1.5 : 1) * (1 + (activePet(game)?.xpPercent || 0) / 100)));
  const goldScale = game.route && appearance?.area === routeArea(game.route) ? routeGoldMultiplier(game.route) : 1;
  const training = appearance?.area === 'cave';
  const gold = training ? TUTORIAL_FIGHT_GOLD : Math.round(56 * goldScale * (1 + .25 * relicStrength(game, 'lucky_coin') + .1 * (game.skills?.gold || 0)));
  const egg = !training && Math.random() < .04 && storageUsed(game) < game.bagCapacity ? makeEgg(randomEgg()) : null;
  const threshold = xpNeeded(game.level);
  const { skillPointsGained, ...progress } = playerXpProgress(game, gained);
  const leveled = progress.level > game.level;
  game = awardPetXp(game, gained);
  const dropped = !training && storageUsed(game) + (egg ? 1 : 0) < game.bagCapacity && Math.random() < .12 ? junkCatalog[Math.floor(Math.random() * junkCatalog.length)] : null;
  const questId = enemyType;
  const areaId = appearance?.area;
  const area = game.worldAreas?.[areaId];
  const worldAreas = area && appearance?.id != null ? { ...game.worldAreas, [areaId]: { ...area, defeatedUntil: { ...area.defeatedUntil, [appearance.id]: true } } } : game.worldAreas;
  const styles = enemyDeathStyles.filter(style => style !== game.lastEnemyDeathStyle);
  const loot = { gained, gold, junk: dropped, egg, style: styles[Math.floor(Math.random() * styles.length)] };
  const previousReward = game.battleLootStarted ? game.reward : null;
  const reward = {
    oldXp: previousReward?.oldXp ?? game.xp,
    oldLevel: previousReward?.oldLevel ?? game.level,
    threshold: previousReward?.threshold ?? threshold,
    leveled: !!previousReward?.leveled || leveled,
    gained: (previousReward?.gained || 0) + gained,
    gold: (previousReward?.gold || 0) + gold,
    skillPointsGained: (previousReward?.skillPointsGained || 0) + skillPointsGained,
    junk: dropped || previousReward?.junk || null, egg: egg || previousReward?.egg || null,
    reduction: Math.min(priorDefeats, 10) * 5, firstBonus: priorDefeats === 0 && enemyLevel > 2,
  };
  return { loot, game: {
    ...game, worldAreas,
    defeatCounts: enemyType ? { ...game.defeatCounts, [enemyType]: priorDefeats + 1 } : game.defeatCounts,
    questProgress: { ...game.questProgress, enemies: (game.questProgress?.enemies || 0) + 1,
      ...(questId ? { [questId]: (game.questProgress?.[questId] || 0) + 1 } : {}) },
    eggs: egg ? [...game.eggs, egg] : game.eggs,
    backpack: dropped ? [...game.backpack, `junk:${dropped.id}`] : game.backpack,
    ...progress, gold: game.gold + gold,
    reward, battleLootStarted: true, lastEnemyDeathStyle: loot.style,
  } };
}
function settleSoloDefeat(game) {
  if (game.soloDefeatLoot) return game;
  const awarded = awardEnemyDefeat(game, game.enemyAppearance);
  return { ...awarded.game, soloDefeatLoot: awarded.loot };
}
function finishBattleVictory(game) {
  const area = game.enemyAppearance?.area;
  const shard = expeditionBosses[area] && game.battleEnemies?.some(enemy => enemy.enemyAppearance?.boss && enemy.enemyHealth <= 0);
  const route = shard && game.route ? { ...game.route, shards: [...new Set([...routeShards(game.route), area])] } : game.route;
  return { ...game, route,
    result: 'You win!', phase: 'finished', rewardStage: 0, rewardXpIndex: 0 };
}
function awardVictory(game) {
  // A completed solo fight can still be in its impact or pet animation.
  if (game.enemyHealth <= 0) return finishBattleVictory(settleSoloDefeat(game));
  return finishBattleVictory(settleSoloDefeat({ ...game, battleLootStarted: false, soloDefeatLoot: null, lastEnemyDeathStyle: null }));
}
const cardInfo = {
  slash: { icon: '⚔️', name: 'Slash', description: 'Deal damage', cost: 1 },
  punch: { icon: '👊', name: 'Punch', description: 'Deal damage', cost: 1 },
  kick: { icon: '🦶', name: 'Kick', description: 'Deal damage', cost: 1 },
  stab: { name: 'Stab', cost: 1 },
  sweep: { icon: '⚔️', name: 'Sweep', cost: 1 },
  aegis: { icon: '🛡️', name: 'Aegis', cost: 1 },
  reaper: { icon: '☠️', name: 'Reaper', cost: 2 },
  tempest: { icon: '🌪️', name: 'Tempest', cost: 'X' },
  jab: { name: 'Jab', description: 'Deal damage', cost: 1 },
  bash: { name: 'Bash', description: 'Deal damage', cost: 2 },
  nick: { name: 'Nick', description: 'Deal damage', cost: 0 },
  headbutt: { icon: '🤕', name: 'Headbutt', description: 'Deal heavy damage', cost: 2 },
  charge: { icon: '🐂', name: 'Charge', description: 'Deal damage', cost: 2 },
  parry: { icon: '🛡️', name: 'Parry', description: 'Block and reflect the next attack', cost: 2 },
  zap: { icon: '⚡', name: 'Zap', description: 'Deal magic damage', cost: 1 },
  heal: { icon: '💚', name: 'Fairy', description: 'Restore health', cost: 1 },
  frost: { icon: '❄️', name: 'Frost', description: 'Deal damage and weaken the enemy for 1 turn', cost: 1 },
  spark: { icon: '✨', name: 'Spark', description: 'Deal magic damage', cost: 0 },
  focus: { name: 'Focus', description: 'Draw cards', cost: 0 },
  triple_cut: { name: 'Triple Cut', description: 'Deal damage three times', cost: 1 },
  sweeping_blade: { name: 'Sweeping Blade', description: 'Damage all enemies', cost: 1 },
  blade_storm: { name: 'Blade Storm', description: 'Strike all enemies repeatedly', cost: 2 },
  ember_shield: { name: 'Ember Shield', description: 'Gain block and return part of each hit until your next turn', cost: 1 },
  spiral_orb: { name: 'Spiral Orb', description: 'Deal damage', cost: 2 },
  water_dance: { name: 'Water Dance', description: 'Deal damage and draw a card', cost: 1 },
  black_fist: { name: 'Black Fist', description: 'Deal damage and weaken for one turn', cost: 1 },
  rubber_barrage: { name: 'Rubber Barrage', description: 'Strike all enemies repeatedly', cost: 2 },
  twin_fang: { name: 'Twin Fang', description: 'Deal damage twice', cost: 2 },
  decoy_log: { name: 'Decoy Log', description: 'Gain block', cost: 0 },
  judgement_chain: { name: 'Judgement Chain', description: 'Deal damage and stop the enemy for 2 turns', cost: 2 },
  elastic_gum: { name: 'Elastic Gum', description: 'Increase the next 3 attacks', cost: 1 },
  spark_palm: { name: 'Spark Palm', description: 'Deal damage and weaken for 1 turn', cost: 1 },
  beast_tails: { name: 'Beast Tails', description: 'Gain energy and block each turn; once per battle', cost: 3 },
  sand_coffin: { name: 'Sand Coffin', description: 'Deal damage and stun for 1 turn', cost: 2 },
  soulreap: { name: 'Soulreap', cost: 2 },
  moonpiercer: { name: 'Moonpiercer', cost: 2 },
  thorn_lash: { name: 'Thorn Lash', cost: 2 },
  ember_jab: { name: 'Ember Jab', cost: 2 },
  mist_step: { name: 'Mist Step', cost: 1 },
  stone_oath: { name: 'Stone Oath', cost: 2 },
  thorn_ward: { name: 'Thorn Ward', cost: 1 },
  moonwell_sip: { name: 'Moonwell Sip', cost: 2 },
  stone_skin: { name: 'Stone Skin', cost: 3 },
  flurry: { icon: '⚔️', name: 'Flurry', description: 'Strike three times', cost: 2 },
  fireball: { icon: '🔥', name: 'Fireball', description: 'Damage and burn', cost: 2 },
  soul: { icon: '🩸', name: 'Soul Drain', description: 'Damage and heal', cost: 2 },
  blk: { icon: '🔰', name: 'Block', description: 'Gain block', cost: 1 },
  str: { icon: '🫘', name: 'Senzu Bean', description: 'Increase damage for 2 turns', cost: 1 },
  rock_sling: { icon: '🪨', name: 'Rock Sling', description: 'Strike multiple times', cost: 1 },
  poison_breath: { icon: '☠️', name: 'Poison Breath', description: 'Poison for 2 turns', cost: 2 },
  lightning_cloud: { icon: '🌩️', name: 'Lightning Cloud', description: 'Lightning for 2 turns', cost: 1 },
  shadow_duo: { icon: '👥', name: 'Shadow Duo', description: 'Replays your cards for 3 turns; once per battle', cost: 3 },
  other: { icon: '↪', name: 'Redraw', description: 'Draw a new hand', cost: 1 },
};
const cardCost = (card, game) => card.role === 'tempest' ? Math.max(1, card.castEnergy ?? game?.energy ?? 1) : cardInfo[card.role]?.cost ?? 1;
const lockCardCost = (card, game) => card.role === 'tempest' && card.castEnergy == null ? { ...card, castEnergy: cardCost(card, game) } : card;
const oncePerBattleCards = new Set(['shadow_duo', 'beast_tails', 'mist_step', 'moonwell_sip']);
const battleCardUsed = (game, card) => (card.role === 'shadow_duo' && game.shadowUsed)
  || (card.role === 'beast_tails' && game.beastUsed) || game.usedBattleCards?.includes(card.role);
const canPlayBattleCard = (game, card) => (!game.frozenCardId || card.id !== game.frozenCardId) && game.energy >= cardCost(card, game) && !battleCardUsed(game, card);
const emberJabBurn = 2;
const thornWardPoison = 3;
const thornLashBleed = .25;
function cardLevel(card) {
  if (Number.isInteger(card.level) && card.level >= 1) return card.level;
  if (card.role === 'blade_storm') return Math.max(1, (card.value || 3) - 2);
  const base = shopCards.find(item => item.role === card.role) || starterPrices[card.role];
  if (!base || card.role === 'other') return 1;
  let value = base.value, level = 1;
  while (value < card.value && level < 50) { const next = Math.ceil(value * 1.25); if (next <= value) break; value = next; level++; }
  return level;
}
const MAX_BATTLE_CARD_LEVEL = 10;
const maxCardLevel = card => card.role === 'blade_storm' ? 5 : MAX_BATTLE_CARD_LEVEL;
function cardUpgradeCost(card) {
  if (cardLevel(card) >= maxCardLevel(card) || card.role === 'str' || card.role === 'mist_step' || (card.role === 'moonwell_sip' && card.value >= 100)) return null;
  const power = card.role === 'parry' ? card.value / 10 : card.value;
  const rarityRank = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 }[cardRarity(card)] ?? 0;
  const base = 10 + cardCost(card) * 7 + Math.min(power, 80) * 1.4 + (cardLevel(card) - 1) * 12;
  return Math.max(5, Math.ceil(base * 1.25 * 1.2 ** rarityRank / 5) * 5);
}

const newAttackRoles = ['triple_cut', 'sweeping_blade', 'blade_storm', 'spiral_orb', 'water_dance', 'black_fist', 'rubber_barrage', 'stab', 'sweep', 'aegis', 'reaper', 'tempest', 'twin_fang', 'judgement_chain', 'spark_palm', 'sand_coffin', 'soulreap', 'moonpiercer', 'thorn_lash', 'ember_jab'];
const attackCardRoles = new Set(['slash', 'punch', 'kick', 'jab', 'bash', 'nick', 'flurry', 'headbutt', 'charge', 'zap', 'spark', 'fireball', 'soul', 'frost', 'rock_sling', ...newAttackRoles]);
const targetsEnemy = card => attackCardRoles.has(card.role) || ['lightning_cloud', 'poison_breath'].includes(card.role);
function cardHits(card) {
  if (card.role === 'triple_cut') return cardLevel(card) + 2;
  if (card.role === 'tempest') return card.castEnergy || 1;
  if (card.role === 'twin_fang' || card.role === 'jab') return 2;
  if (card.role === 'nick') return 4;
  if (card.role === 'blade_storm' || card.role === 'rock_sling') return card.value;
  if (card.role === 'rubber_barrage') return Math.max(card.hits ?? 4, 2 + cardLevel(card) * 2);
  return card.role === 'flurry' ? 3 : 1;
}
function upgradeValue(card) {
  if (card.role === 'str') return 25;
  if (['rock_sling', 'focus', 'blade_storm'].includes(card.role)) return card.value + 1;
  const next = Math.ceil(card.value * 1.25);
  return card.role === 'moonwell_sip' ? Math.min(100, next) : next;
}
const powerScaledAttacks = new Set(['slash', 'punch', 'kick', 'flurry', 'headbutt', 'charge']);
const blockCardValue = (card, gear = 0) => (card.value + gear) * (card.role === 'blk' ? 2 : 1);
const cardBlockGain = (card, gear, game) => Math.ceil(blockCardValue(card, gear) * (game && hasRelic(game, 'amber') ? 1.25 : 1));
const bladeStormDamage = card => 3 + cardLevel(card);
const cardBaseDamage = card => card.role === 'rock_sling' ? 6 : card.role === 'blade_storm' ? bladeStormDamage(card)
  : card.value + (card.role === 'soulreap' ? card.soulreapBonus || 0 : 0);
const emberReturnPercent = card => 14 + cardLevel(card);
const powerDamageBonus = power => Math.floor(Math.max(0, power || 0) / 5);
function attackDamagePerHit(game, card) {
  const base = cardBaseDamage(card) + (powerScaledAttacks.has(card.role) ? powerDamageBonus(game.power) + gearBonus(game, 'attack') : 0);
  const status = game.playerStatus;
  const weakened = status?.kind === 'weaken' && status.turns > 0 ? 1 - status.amount / 100 : 1;
  const damage = base * (game.focused ? 2 : 1) * (1 + .05 * (game.skills?.attack || 0)) * (1 + (activePet(game)?.attackPercent || 0) / 100) * (hasRelic(game, 'amber') ? 1.25 : 1) * (hasRelic(game, 'widows_ring') && game.health < game.maxHealth * .4 ? 1.5 : 1) + (game.elasticAttacks > 0 ? game.elasticBonus : 0);
  const boosted = damage * (game.senzuTurns > 0 ? 1.25 : 1);
  return Math.max(0, weakened < 1 ? Math.floor(Math.ceil(boosted) * weakened) : Math.ceil(boosted));
}
function previewAttackDamage(game, card, index, replayDamage) {
  if (replayDamage != null) return Math.ceil(replayDamage);
  const drain = 5 * (game.skills?.drain || 0);
  const healsOnDamage = ['reaper', 'soul', 'soulreap'].includes(card.role);
  if (!allEnemyRoles.has(card.role) || !hasRelic(game, 'widows_ring') || (!drain && !healsOnDamage)) return attackDamagePerHit(game, card);

  // Earlier targets can heal the player past Widow's Ring's damage threshold.
  let health = game.health;
  for (const enemy of (game.battleEnemies || []).slice(0, index)) {
    const amount = attackDamagePerHit({ ...game, health }, card);
    if (enemy.enemyHealth <= 0 || !amount) continue;
    const block = enemy.enemyBlock || 0;
    const hits = Math.min(cardHits(card), Math.ceil((enemy.enemyHealth + block) / amount));
    const damagingHits = Math.max(0, hits - Math.floor(block / amount));
    const dealt = Math.min(enemy.enemyHealth, Math.max(0, amount * hits - block));
    health = Math.min(game.maxHealth, health + drain * damagingHits + (healsOnDamage ? dealt : 0));
  }
  return attackDamagePerHit({ ...game, health }, card);
}
function previewEnemyHit(game, enemy, card, index, hit, damagePerHit) {
  if (!card || !attackCardRoles.has(card.role) || !(allEnemyRoles.has(card.role) || index === (game.targetEnemy || 0)) || enemy.enemyHealth <= 0) return null;
  const damage = previewAttackDamage(game, card, index, damagePerHit);
  if (!damage) return null;
  const block = card.role === 'moonpiercer' ? 0 : enemy.enemyBlock || 0;
  const effectiveHits = Math.min(hit + 1, Math.ceil((enemy.enemyHealth + block) / damage));
  const damageBefore = Math.max(0, damage * (effectiveHits - 1) - block);
  const damageAfter = Math.max(0, damage * effectiveHits - block);
  const applied = Math.min(enemy.enemyHealth, damageAfter) - damageBefore;
  return {
    health: Math.max(0, enemy.enemyHealth - damageAfter), damage: applied, hit: (enemy.enemyHit || 0) + effectiveHits,
    ...(block > 0 && { block: Math.max(0, block - damage * effectiveHits) }),
  };
}
function attackHitsBeforeDefeat(game, card, replayDamage) {
  const hits = Math.max(1, cardHits(card));
  if (hits === 1 || !attackCardRoles.has(card.role)) return hits;
  const enemies = game.battleEnemies?.length ? game.battleEnemies : [readEnemy(game)];
  return enemies.reduce((needed, enemy, index) => {
    if (enemy.enemyHealth <= 0 || (!allEnemyRoles.has(card.role) && index !== (game.targetEnemy || 0))) return needed;
    const damage = previewAttackDamage(game, card, index, replayDamage);
    const block = card.role === 'moonpiercer' ? 0 : enemy.enemyBlock || 0;
    const hitsToDefeat = damage > 0 ? Math.ceil((enemy.enemyHealth + block) / damage) : hits;
    return Math.max(needed, Math.min(hits, hitsToDefeat));
  }, 1);
}
// Remember impact animations already shown until a new hit replaces them.
// Clearing this on the next card remounts old floating damage on every enemy.
function prepareSettledHits(previous, game, card, damagePerHit) {
  const settled = { ...previous };
  const enemies = game.battleEnemies?.length ? game.battleEnemies : [readEnemy(game)];
  enemies.forEach((enemy, index) => {
    if (previewEnemyHit(game, enemy, card, index, 0, damagePerHit)) settled[enemy.enemyAppearance?.id ?? index] = (enemy.enemyHit || 0) + 1;
  });
  return settled;
}
function resolveSingleBattleCard(previous, card, replay) {
      if (previous.result || (!replay && (previous.phase !== 'player' || !canPlayBattleCard(previous, card) || !previous.hand.some(item => item.id === card.id)))) return previous;
      const once = oncePerBattleCards.has(card.role);
      let next = replay ? { ...previous } : { ...previous, tutorial: { ...previous.tutorial, played: true }, hand: previous.hand.filter(item => once ? item.role !== card.role : item.id !== card.id), draw: once ? previous.draw.filter(item => item.role !== card.role) : previous.draw, discard: once ? previous.discard.filter(item => item.role !== card.role) : [...previous.discard, previous.hand.find(item => item.id === card.id)] };
      if (attackCardRoles.has(card.role)) {
        const hits = cardHits(card);
        const amount = replay?.damagePerHit ?? attackDamagePerHit(previous, card);
        let totalDamage = 0;
        for (let i = 0; i < hits && next.enemyHealth > 0; i++) {
          const { damage, block } = enemyDamageThroughBlock(next, Math.ceil(amount), card.role === 'moonpiercer');
          next.enemyBlock = block;
          next.enemyHealth -= damage;
          totalDamage += damage;
          if (damage > 0 && next.skills?.drain) next.health = Math.min(next.maxHealth, next.health + 5 * next.skills.drain);
          if (damage > 0 && hasRelic(next, 'snake_fang') && Math.random() < Math.min(1, .25 * relicStrength(next, 'snake_fang'))) next.poison = [...next.poison, { value: 2, turns: 3 }];
        }
        if (!replay && previous.elasticAttacks > 0) next.elasticAttacks = previous.elasticAttacks - 1;
        if (totalDamage > 0 && (next.skills?.attack || 0) >= 2) next.block += next.skills.attack - 1;
        next.enemyDamage = totalDamage;
        next.enemyHit += totalDamage > 0 ? 1 : 0;
        if (card.role === 'fireball') next.burn = [...next.burn, { value: card.value, turns: 3 }];
        if (card.role === 'ember_jab' && next.enemyHealth > 0) next.burn = [...next.burn, { value: emberJabBurn, turns: 2 }];
        if (card.role === 'thorn_lash' && totalDamage > 0 && next.enemyHealth > 0) {
          next.bleed = [...(next.bleed || []), { value: Math.max(1, Math.round(totalDamage * thornLashBleed)), turns: 2 }];
        }
        if (['soul', 'reaper', 'soulreap'].includes(card.role)) next.health = Math.min(next.maxHealth, next.health + totalDamage);
      }
      if (!replay) next.focused = false;
      if (card.role === 'focus' || card.role === 'water_dance') next = drawCards(next, next.hand.length + (card.role === 'focus' ? card.value : 1));
      if (card.role === 'black_fist' || card.role === 'spark_palm') next.weakTurns = Math.max(next.weakTurns || 0, 1);
      if (blockCardRoles.has(card.role)) {
        const gained = cardBlockGain(card, gearBonus(next, 'block'), next);
        next.block += gained;
        if (card.role === 'stone_skin') {
          next.stoneSkinBlock = (next.stoneSkinBlock || 0) + gained;
          next.stoneSkinTurns = 2;
        }
      }
      if (card.role === 'thorn_ward') next.thornWardTurns = 2;
      if (card.role === 'mist_step' || card.role === 'moonwell_sip') {
        next.usedBattleCards = [...(next.usedBattleCards || []), card.role];
        if (card.role === 'mist_step') next.mistStep = true;
        else next.health = Math.min(next.maxHealth, next.health + Math.round(next.maxHealth * card.value / 100));
      }
      if (card.role === 'ember_shield') next.emberShield = Math.max(previous.emberShield || 0, emberReturnPercent(card));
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
      if (card.role === 'str') next.senzuTurns = 2;
      if (!replay) next.energy -= cardCost(card, previous);
      if (card.role === 'other') next = drawCards({ ...next, discard: [...next.discard, ...next.hand], hand: [] }, 5);
      if (next.enemyHealth <= 0 && !previous.groupDeferred) return awardVictory(next);
      return next;
}

function enemyDamageThroughBlock(enemy, amount, ignoresBlock = false) {
  const block = enemy.enemyBlock || 0;
  const absorbed = ignoresBlock ? 0 : Math.min(block, amount);
  return { damage: Math.min(enemy.enemyHealth, amount - absorbed), block: block - absorbed };
}
const ENEMY_BLOCK_AMOUNT = 10;
const cappedEnemyBlock = block => Math.min(block || 0, ENEMY_BLOCK_AMOUNT);
function readyEnemyDefense(game) {
  // The shield starts with the enemy's next action and protects it during
  // the player's following turn.
  const next = { ...game, enemyBlock: cappedEnemyBlock(game.enemyPendingBlock), enemyPendingBlock: 0, enemyDefenseReady: true };
  if (!game.battleEnemies?.length) return next;
  return { ...next, battleEnemies: updateEnemy(game.battleEnemies, game.enemyTurnIndex || 0, next) };
}
function resolveSingleEnemyTurn(previous) {
  if (previous.phase !== 'enemy' || previous.result) return previous;
  const step = previous.enemyAttackStep || 0;
  let next = { ...previous, emberReturnDamage: 0, playerImpact: null };
  if (!step) {
    if (!previous.enemyDefenseReady) {
      next.enemyBlock = cappedEnemyBlock(previous.enemyPendingBlock);
      next.enemyPendingBlock = 0;
    }
    const effects = [...previous.burn, ...previous.poison, ...(previous.lightning || []), ...(previous.bleed || [])];
    const dotDamage = Math.min(previous.enemyHealth, effects.reduce((sum, effect) => sum + effect.value, 0));
    const tick = list => list.map(effect => ({ ...effect, turns: effect.turns - 1 })).filter(effect => effect.turns > 0);
    next = { ...next, petCue: null, enemyHealth: previous.enemyHealth - dotDamage, enemyDamage: dotDamage || previous.enemyDamage, enemyHit: previous.enemyHit + (dotDamage > 0 ? 1 : 0), burn: tick(previous.burn), poison: tick(previous.poison), lightning: tick(previous.lightning || []), bleed: tick(previous.bleed || []), shadowTurns: previous.groupDeferred ? previous.shadowTurns : Math.max(0, (previous.shadowTurns || 0) - 1) };
    if (next.enemyHealth <= 0) return previous.groupDeferred ? { ...next, playerDamage: 0, phase: 'impact', enemyAttackStep: 0, enemyAttackLanded: 0 } : awardVictory(next);
    if (previous.stunTurns > 0) return { ...next, stunTurns: previous.stunTurns - 1, weakTurns: Math.max(0, (previous.weakTurns || 0) - 1), block: previous.groupDeferred ? previous.block : previous.stoneSkinBlock || 0, parry: 0, playerDamage: 0, phase: 'impact', enemyAttackStep: 0, enemyAttackLanded: 0 };
  }
  const intent = caveEnemyMove(previous.enemyMove, previous.enemyAppearance);
  if (intent.bossAbility && !intent.damage) return { ...next, phase: 'impact', enemyAttackStep: 0, enemyAttackLanded: 1, playerDamage: 0, playerImpact: null };
  if (intent.guard) {
    return { ...next, enemyMove: intent, enemyPendingBlock: cappedEnemyBlock(intent.guard), weakTurns: Math.max(0, (next.weakTurns || 0) - 1), block: previous.groupDeferred ? next.block : next.stoneSkinBlock || 0, parry: 0, playerDamage: 0, playerImpact: null, phase: 'impact', enemyAttackStep: 0, enemyAttackLanded: goblinCavesAttackEffects[caveMoveId(intent)] ? 1 : 0 };
  }
  if (intent.status && !next.playerStatus?.turns) {
    return { ...next, playerStatus: intent.status, playerImpact: null, weakTurns: Math.max(0, (next.weakTurns || 0) - 1), block: previous.groupDeferred ? next.block : next.stoneSkinBlock || 0, playerDamage: 0, phase: 'impact', enemyAttackStep: 0, enemyAttackLanded: 1 };
  }
  const move = intent.status ? intent.fallback : intent;
  const hits = Math.max(1, move.hits || 1);
  const attemptedDamage = Math.floor(move.damage * (previous.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(previous));
  const dodged = !!previous.mistStep && attemptedDamage > 0;
  const attack = dodged ? 0 : attemptedDamage;
  const absorbed = previous.parry ? attack : Math.min(previous.block, attack);
  const health = Math.max(0, previous.health - (attack - absorbed));
  const playerDamage = previous.health - health;
  const playerImpact = dodged ? { dodged: true } : attack > 0 ? {
    damage: playerDamage,
    absorbed,
    brokeBlock: !previous.parry && absorbed > 0 && absorbed === previous.block,
  } : null;
  const emberReturnDamage = Math.min(next.enemyHealth, Math.ceil(attack * (previous.emberShield || 0) / 100));
  const parryDamage = previous.parry ? Math.floor(attack * previous.parry * (step + 1) / 100) - Math.floor(attack * previous.parry * step / 100) : 0;
  const reflected = Math.min(next.enemyHealth, parryDamage + emberReturnDamage);
  const lastHit = step + 1 >= hits || health <= 0 || next.enemyHealth - reflected <= 0;
  const remainingBlock = Math.max(0, previous.block - absorbed);
  const stoneSkinBlock = playerDamage ? 0 : Math.min(remainingBlock, previous.stoneSkinBlock || 0);
  if (attack > 0 && previous.thornWardTurns > 0) {
    next.poison = [...next.poison.filter(effect => effect.source !== 'thorn_ward'), { source: 'thorn_ward', value: thornWardPoison, turns: 2 }];
  }
  const result = { ...next, enemyMove: move, enemyHealth: next.enemyHealth - reflected, enemyHit: next.enemyHit + (reflected > 0 ? 1 : 0), enemyDamage: reflected || next.enemyDamage, emberReturnDamage, health,
    block: lastHit && !previous.groupDeferred ? stoneSkinBlock : remainingBlock, stoneSkinBlock, stoneSkinTurns: playerDamage ? 0 : previous.stoneSkinTurns,
    mistStep: dodged ? false : previous.mistStep, parry: lastHit ? 0 : previous.parry, weakTurns: lastHit ? Math.max(0, (previous.weakTurns || 0) - 1) : previous.weakTurns, playerHit: previous.playerHit + (playerDamage > 0 ? 1 : 0), playerDamage, playerImpact, phase: lastHit ? 'impact' : 'enemy', enemyAttackStep: lastHit ? 0 : step + 1, enemyAttackLanded: step + 1 };
  if (result.enemyHealth > 0 || previous.groupDeferred) return result;
  if (health <= 0 || emberReturnDamage) return settleSoloDefeat(result);
  return awardVictory(result);
}

// Each combatant owns its health, intent and status effects; the scalar fields
// mirror the selected combatant for compatibility with older saves and effects.
const enemyFields = ['enemyAppearance', 'enemyHealth', 'enemyMaxHealth', 'enemyBlock', 'enemyPendingBlock', 'enemyPower', 'enemyMove', 'weakTurns', 'stunTurns', 'burn', 'poison', 'lightning', 'bleed', 'enemyHit', 'enemyDamage'];
const readEnemy = game => Object.fromEntries(enemyFields.map(key => [key, game[key]]));
const projectEnemy = (game, enemy) => ({ ...game, ...enemy, bleed: enemy?.bleed || [] });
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
function settleFallenEnemies(game) {
  let current = game;
  const battleEnemies = game.battleEnemies.map(enemy => {
    if (enemy.defeatLoot || enemy.enemyHealth > 0) return enemy;
    if (enemy.enemyAppearance?.summoned) return { ...enemy, defeatLoot: { style: 'vapor' } };
    const awarded = awardEnemyDefeat(current, enemy.enemyAppearance);
    current = awarded.game;
    return { ...enemy, defeatLoot: awarded.loot };
  });
  return triggerMoonPack(battleEnemies.some((enemy, index) => enemy !== game.battleEnemies[index]) ? { ...current, battleEnemies } : game);
}
function awardGroupVictory(game) {
  const settled = settleFallenEnemies(game);
  const enemy = settled.battleEnemies[game.targetEnemy ?? 0];
  return finishBattleVictory(enemy ? projectEnemy(settled, enemy) : settled);
}
function finishGroupHit(game, index, delayed = false) {
  const next = settleFallenEnemies({ ...game, battleEnemies: updateEnemy(game.battleEnemies, index, game) });
  const enemies = next.battleEnemies;
  const selected = enemies[game.targetEnemy]?.enemyHealth > 0 ? game.targetEnemy : nextLivingEnemy(enemies);
  if (selected < 0) {
    const won = awardGroupVictory(next);
    return delayed ? { ...won, result: null, phase: 'pet-victory' } : won;
  }
  return projectEnemy({ ...next, targetEnemy: selected }, enemies[selected]);
}
const allEnemyRoles = new Set(['sweep', 'spark', 'reaper', 'sweeping_blade', 'blade_storm', 'rubber_barrage', 'soulreap', 'thorn_lash']);
const blockCardRoles = new Set(['blk', 'aegis', 'ember_shield', 'decoy_log', 'stone_oath', 'thorn_ward', 'stone_skin']);
function queueShadowCard(previous, next, card) {
  if (previous === next || next.result || !previous.shadowTurns || oncePerBattleCards.has(card.role)) return next;
  const targetIndex = previous.targetEnemy ?? 0;
  const targetId = previous.battleEnemies?.[targetIndex]?.enemyAppearance?.id;
  const damagePerHit = attackCardRoles.has(card.role) ? attackDamagePerHit(previous, card) : null;
  return { ...next, shadowAttacks: [...(previous.shadowAttacks || []), { card, targetId, targetIndex, damagePerHit }] };
}
function growSoulreap(game, card, kills) {
  if (card.role !== 'soulreap' || !kills) return game;
  const owned = game.cards.find(item => item.id === card.id);
  if (!owned) return game;
  const grown = { ...owned, soulreapBonus: (owned.soulreapBonus || 0) + kills };
  const update = cards => cards.map(item => item.id === card.id ? grown : item);
  return { ...game, cards: update(game.cards), hand: update(game.hand), draw: update(game.draw), discard: update(game.discard) };
}
function resolveBattleCard(previous, card, replay = null) {
  const next = resolveBattleCardEffects(previous, card, replay);
  return applyPharaohBlockCurse(next, previous.block);
}
function applyPharaohBlockCurse(next, previousBlock) {
  const pharaoh = next.battleEnemies?.find(enemy => enemy.enemyAppearance?.type === 'sand_pharaoh' && enemy.enemyHealth > 0);
  if (!pharaoh || next.result || next.block <= previousBlock) return next;
  const damage = Math.max(1, Math.round(3 * (pharaoh.enemyAppearance.routeScale || 1)));
  const health = Math.max(0, next.health - damage);
  const cursed = { ...next, health, playerDamage: damage, playerHit: next.playerHit + 1,
    playerStatus: { kind: 'poison', turns: 1, amount: damage, keptThroughEnemyTurn: true },
    bossEffect: 'curse', bossEffectTick: (next.bossEffectTick || 0) + 1 };
  return health ? cursed : defeatPlayer(cursed);
}
function resolveBattleCardEffects(previous, card, replay) {
  card = lockCardCost(card, previous);
  if (!previous.battleEnemies?.length) {
    const hit = resolveSingleBattleCard(previous, card, replay);
    const next = growSoulreap(hit, card, previous.enemyHealth > 0 && hit.enemyHealth <= 0 ? 1 : 0);
    return replay ? next : queueShadowCard(previous, next, card);
  }
  const target = previous.targetEnemy ?? 0;
  if (previous.battleEnemies[target]?.enemyHealth <= 0) return previous;
  const targets = allEnemyRoles.has(card.role) ? previous.battleEnemies.map((enemy, index) => enemy.enemyHealth > 0 ? index : -1).filter(index => index >= 0) : [target];
  let current = previous, enemies = previous.battleEnemies, kills = 0;
  for (const index of targets) {
    const projected = projectEnemy({ ...current, groupDeferred: true, energy: previous.energy, phase: previous.phase, hand: previous.hand, draw: previous.draw, discard: previous.discard, focused: previous.focused, elasticAttacks: previous.elasticAttacks }, enemies[index]);
    const hit = resolveSingleBattleCard(projected, card, replay);
    if (hit === projected) return previous;
    enemies = updateEnemy(enemies, index, hit);
    if (hit.enemyHealth <= 0) kills++;
    current = hit;
  }
  current = settleFallenEnemies({ ...growSoulreap(current, card, kills), battleEnemies: enemies });
  enemies = current.battleEnemies;
  const selected = enemies[target]?.enemyHealth > 0 ? target : nextLivingEnemy(enemies);
  if (selected < 0) return awardGroupVictory({ ...current, groupDeferred: false, battleEnemies: enemies });
  const next = projectEnemy({ ...current, groupDeferred: false, battleEnemies: enemies, targetEnemy: selected }, enemies[selected]);
  return replay ? next : queueShadowCard(previous, next, card);
}
function bossMinions(game, type, count) {
  const round = game.bossRound || 1;
  return Array.from({ length: count }, (_, index) => {
    const health = type === 'wolf_pup' ? 5 : 9;
    const id = `${type}-${round}-${index}`;
    return { enemyAppearance: { id, type, level: Math.max(1, game.level - 1), name: type === 'wolf_pup' ? 'Moon Pup' : 'Goblin Minion', summoned: true },
      enemyHealth: health, enemyMaxHealth: health, enemyPower: 2, enemyBlock: 0, enemyPendingBlock: 0,
      enemyMove: { id: type === 'wolf_pup' ? 'minion-bite' : 'goblin_minion_jab', name: type === 'wolf_pup' ? 'Pup Bite' : 'Goblin Jab', icon: '👊', damage: 2 },
      weakTurns: 0, stunTurns: 0, enemyHit: 0, enemyDamage: 0, burn: [], poison: [], lightning: [], bleed: [] };
  });
}
function triggerMoonPack(game) {
  if (game.moonPackCalled) return game;
  const wolf = game.battleEnemies.find(enemy => enemy.enemyAppearance?.type === 'moon_wolf' && enemy.enemyHealth > 0 && enemy.enemyHealth < enemy.enemyMaxHealth / 2);
  if (!wolf) return game;
  return { ...game, moonPackCalled: true, bossEffect: 'pack', bossEffectTick: (game.bossEffectTick || 0) + 1,
    battleEnemies: [...game.battleEnemies, ...bossMinions(game, 'wolf_pup', MOON_PACK_SIZE)] };
}
function applyBossEnemyAbility(game, index, ability) {
  if (ability !== 'summon' && ability !== 'sacrifice') return game;
  const enemies = [...game.battleEnemies];
  if (ability === 'summon') {
    const active = enemies.filter(enemy => enemy.enemyAppearance?.summoned && enemy.enemyHealth > 0).length;
    if (active < 3) enemies.push(...bossMinions(game, 'goblin', 1));
  } else {
    const minion = enemies.findIndex(enemy => enemy.enemyAppearance?.summoned && enemy.enemyHealth > 0);
    if (minion < 0) return game;
    const health = enemies[minion].enemyHealth;
    const drain = Math.ceil(health / 2);
    enemies[minion] = { ...enemies[minion], enemyHealth: health - drain };
    enemies[index] = { ...enemies[index], enemyHealth: Math.min(enemies[index].enemyMaxHealth, enemies[index].enemyHealth + drain) };
  }
  const next = { ...game, battleEnemies: enemies, bossEffect: ability, bossEffectTick: (game.bossEffectTick || 0) + 1 };
  return projectEnemy(next, enemies[index]);
}
function resolveEnemyTurn(previous) {
  if (!previous.battleEnemies?.length) return resolveSingleEnemyTurn(previous);
  const index = nextLivingEnemy(previous.battleEnemies, previous.enemyTurnIndex || 0);
  if (index < 0) return { ...previous, phase: 'drawing', block: previous.stoneSkinBlock || 0 };
  const enemy = previous.battleEnemies[index];
  const result = resolveSingleEnemyTurn(projectEnemy({ ...previous, groupDeferred: true }, enemy));
  const updated = { ...result, groupDeferred: false, enemyTurnIndex: index,
    battleEnemies: updateEnemy(previous.battleEnemies, index, result) };
  const next = settleFallenEnemies(result.enemyHealth > 0 && !enemy.stunTurns
    ? applyBossEnemyAbility(updated, index, enemy.enemyMove?.bossAbility) : updated);
  if (next.health > 0 && nextLivingEnemy(next.battleEnemies) < 0 && !next.emberReturnDamage) return awardGroupVictory(next);
  return next;
}
function advanceEnemyQueue(game) {
  if (!game.battleEnemies?.length) return game.enemyHealth <= 0 ? awardVictory(game) : { ...game, phase: 'drawing', petCue: null, emberReturnDamage: 0 };
  const actingIndex = game.enemyTurnIndex || 0;
  const acting = game.battleEnemies[actingIndex];
  if (acting?.enemyHealth > 0 && acting.enemyMove?.bossAbility === 'howl' && game.enemyAttackLanded) {
    const enemyMove = { ...acting.enemyMove, id: 'moon-fang', name: 'Moon Fang', bossAbility: 'fang' };
    const battleEnemies = game.battleEnemies.map((enemy, index) => index === actingIndex ? { ...enemy, enemyMove } : enemy);
    return projectEnemy({ ...game, battleEnemies, phase: 'enemy', enemyAttackStep: 0,
      enemyAttackLanded: 0, emberReturnDamage: 0 }, battleEnemies[actingIndex]);
  }
  const next = nextLivingEnemy(game.battleEnemies, actingIndex + 1);
  if (next >= 0) return readyEnemyDefense(projectEnemy({ ...game, phase: 'enemy', enemyTurnIndex: next, enemyAttackStep: 0, enemyAttackLanded: 0, enemyDefenseReady: false, petCue: null, emberReturnDamage: 0 }, game.battleEnemies[next]));
  if (nextLivingEnemy(game.battleEnemies) < 0) return awardGroupVictory(game);
  const target = game.battleEnemies[game.targetEnemy]?.enemyHealth > 0 ? game.targetEnemy : nextLivingEnemy(game.battleEnemies);
  return projectEnemy({ ...game, phase: 'drawing', block: game.stoneSkinBlock || 0, emberReturnDamage: 0, petCue: null, targetEnemy: target, enemyTurnIndex: 0, shadowTurns: Math.max(0, (game.shadowTurns || 0) - 1) }, game.battleEnemies[target]);
}
function planEnemyIntents(game, random = Math.random) {
  if (game.result) return game;
  const rollBlock = enemy => {
    const type = enemy.enemyAppearance?.type;
    if (bossByType[type]) {
      const minions = game.battleEnemies.filter(item => item.enemyAppearance?.summoned && item.enemyHealth > 0).length;
      return { ...enemy, enemyMove: expeditionBossMove(type, game.bossRound || 1, enemy.enemyPower,
        enemy.enemyAppearance.routeScale ?? 1, minions, enemy.enemyHealth / enemy.enemyMaxHealth) };
    }
    if (enemy.enemyAppearance?.summoned) return enemy;
    if (enemy.enemyHealth <= 0 || enemy.enemyPendingBlock || random() >= .2) return enemy;
    return { ...enemy, enemyMove: caveEnemyMove({ id: 'enemy-block', name: 'Block', guard: ENEMY_BLOCK_AMOUNT }, enemy.enemyAppearance) };
  };
  if (!game.battleEnemies?.length) return planEnemyStatuses(rollBlock(game), random);
  const enemies = game.battleEnemies.map(rollBlock);
  return planEnemyStatuses(projectEnemy({ ...game, battleEnemies: enemies }, enemies[game.targetEnemy ?? 0]), random);
}
function planEnemyStatuses(game, random = Math.random) {
  if (game.result || !tutorialFinished(game.tutorial) || game.playerStatus?.turns > 1) return game;
  const group = game.battleEnemies?.length ? game.battleEnemies : [readEnemy(game)];
  const candidates = group.filter(enemy => {
    const { type, area } = enemy.enemyAppearance || {};
    const card = enemyStatusCards[type];
    return !bossByType[type] && !enemy.enemyAppearance?.summoned && enemy.enemyHealth > 0 && !enemy.stunTurns && !enemy.enemyPendingBlock && !enemy.enemyMove?.guard && card && (card[1] !== 'frostbite' || area === 'peaks');
  });
  if (!candidates.length || random() >= .3) return game;
  const caster = candidates[Math.floor(random() * candidates.length)];
  const type = caster.enemyAppearance.type;
  const [name, kind, turns, iconPath] = enemyStatusCards[type];
  const amount = playerStatusTypes[kind].amount;
  const { area, towerFloor, routeScale } = caster.enemyAppearance;
  const statusDamageMultiplier = ['burn', 'poison'].includes(kind) ? (routeScale ?? (area === 'tower' ? towerDamageMultiplier(towerFloor) : 1)) : 1;
  const enemyMove = { id: `${type}_status`, name, iconPath, status: { kind, turns, amount: Math.round(amount * statusDamageMultiplier) }, fallback: caster.enemyMove };
  const enemies = group.map(enemy => enemy === caster ? { ...enemy, enemyMove } : enemy);
  if (!game.battleEnemies?.length) return { ...game, enemyMove };
  return projectEnemy({ ...game, battleEnemies: enemies }, enemies[game.targetEnemy ?? 0]);
}
function refreshGroupIntents(game) {
  if (game.result) return game;
  game = { ...game, bossRound: (game.bossRound || 1) + 1 };
  const roll = enemy => {
    if (enemy.enemyAppearance?.summoned || bossByType[enemy.enemyAppearance?.type]) return enemy;
    const { type, area, towerFloor, routeScale } = enemy.enemyAppearance || {};
    return { ...enemy, enemyMove: rollEnemyMove(enemy.enemyPower, type, area, tutorialFinished(game.tutorial), towerFloor, routeScale), enemyPower: enemy.enemyPower + 1 };
  };
  if (!game.battleEnemies?.length) return planEnemyIntents(roll(game));
  const enemies = game.battleEnemies.map(enemy => enemy.enemyHealth > 0 ? roll(enemy) : enemy);
  return planEnemyIntents(projectEnemy({ ...game, battleEnemies: enemies, enemyTurnIndex: 0 }, enemies[game.targetEnemy ?? 0]));
}
function migrateEnemyMove(move) {
  if (!move) return move;
  if (move.guard) return { ...move, guard: cappedEnemyBlock(move.guard) };
  if (move.id === 'tower_rush') return { ...move, id: 'tower_barrage', name: 'Knight Barrage', icon: '⚔️' };
  return move.icon === '🌪️' ? { ...move, icon: move.id === 'desert_burrow' ? '🪨' : '⚔️' } : move;
}
function migrateRockyTutorial(game) {
  if (game.tutorial?.rockyRoom) return game;
  if (game.level >= 5 || game.tutorial?.skipped) return {
    ...game,
    tutorial: { ...game.tutorial, rockyRoom: 4, completed: true },
    introducedNpcs: { ...game.introducedNpcs, Merchant: true, Upgrade: true, Blacksmith: true, Pets: true },
  };
  return {
    ...game,
    tutorial: { ...game.tutorial, rockyRoom: 1, completed: false, overviewSeen: false },
    introducedNpcs: { Merchant: true },
  };
}
function migrateMoonPack(game) {
  const enemies = game.battleEnemies;
  if (!enemies) return game;
  const pups = enemies.flatMap((enemy, index) => enemy.enemyAppearance?.type === 'wolf_pup' ? [index] : []);
  if (pups.length <= MOON_PACK_SIZE) return game;
  const living = pups.filter(index => enemies[index].enemyHealth > 0);
  const kept = new Set([game.enemyTurnIndex, game.targetEnemy, ...living, ...pups]
    .filter((index, position, indexes) => pups.includes(index) && indexes.indexOf(index) === position)
    .slice(0, MOON_PACK_SIZE));
  const retained = enemies.flatMap((enemy, index) => pups.includes(index) && !kept.has(index) ? [] : [index]);
  const battleEnemies = retained.map(index => enemies[index]);
  const enemyTurnIndex = Math.max(0, retained.indexOf(game.enemyTurnIndex));
  const targetEnemy = Math.max(0, retained.indexOf(game.targetEnemy));
  return { ...game, battleEnemies, enemyTurnIndex, targetEnemy };
}

function migrateGame(game) {
  game = migrateMoonPack(migrateRockyTutorial(game));
  const migrate = cards => cards.filter(card => card.kind !== 'special' && !retiredCards.has(card.role)).map(card => {
    const migrated = { ...card, role: ({ atk: 'slash', pierce: 'slash', burn: 'fireball', leech: 'soul' })[card.role] || card.role, value: card.role === 'pierce' || (card.role === 'slash' && card.value < 9) ? 9 : card.value };
    if (migrated.rarity && hasUpdatedRarity(migrated)) migrated.rarity = cardRarity(migrated);
    if (migrated.role === 'str') return { ...migrated, value: 25, level: Math.min(MAX_BATTLE_CARD_LEVEL, card.level || 1), rarity: 'uncommon' };
    if (migrated.role === 'spark' && !(game.cardBalanceVersion >= 2)) {
      const level = Math.min(MAX_BATTLE_CARD_LEVEL, card.level || 1);
      let value = 12;
      for (let rank = 1; rank < level; rank++) value = upgradeValue({ ...migrated, value });
      return { ...migrated, level, value, rarity: 'rare' };
    }
    if (!game.cardSetVersion && migrated.role === 'focus') return { ...migrated, value: 1, level: 1 };
    if (cardRarity(migrated) === 'common') { const base = shopCards.find(item => item.role === migrated.role) || starterPrices[migrated.role]; return base ? { ...migrated, value: base.value, level: 1 } : { ...migrated, level: 1 }; }
    if (!game.cardBalanceVersion && ['frost', 'blk'].includes(migrated.role)) {
      let oldValue = migrated.role === 'frost' ? 3 : 7, inferredLevel = 1;
      while (oldValue < migrated.value && inferredLevel < 50) { oldValue = Math.ceil(oldValue * 1.25); inferredLevel++; }
      const level = Math.min(MAX_BATTLE_CARD_LEVEL, Number.isInteger(card.level) && card.level >= 1 ? card.level : inferredLevel);
      let value = 5; for (let i = 1; i < level; i++) value = Math.ceil(value * 1.25);
      return { ...migrated, level, value };
    }
    const level = cardLevel(migrated);
    const limit = maxCardLevel(migrated);
    if (level <= limit) return { ...migrated, level };
    const base = shopCards.find(item => item.role === migrated.role);
    let capped = { ...migrated, value: base?.value ?? migrated.value, level: 1 };
    while (capped.level < limit) capped = { ...capped, value: upgradeValue(capped), level: capped.level + 1 };
    if (capped.role === 'rubber_barrage') capped.hits = 2 + 2 * limit;
    return capped;
  });
  const migratedCards = migrate(game.cards);
  const fallback = migratedCards.length ? null : { role: 'punch', value: 5, id: 'starter-fallback', level: 1 };
  const available = cards => migrate(cards).filter(card => !battleCardUsed(game, card));
  const loadedHand = fallback && game.phase === 'player' ? [fallback] : available(game.hand);
  const loadedDraw = fallback ? (game.phase === 'player' ? [] : [fallback]) : available(game.draw);
  const hand = loadedHand.slice(0, handLimit(game));
  const draw = [...loadedDraw, ...loadedHand.slice(handLimit(game))];
  const equipment = (game.equipment || []).filter(id => id !== 'weapon' && id !== 'shield');
  const backpack = (game.backpack || []).filter(item => !['health', 'energy', 'poison'].includes(item));
  for (const id of game.ownedGear || []) if (gearById(game, id) && !equipment.includes(id) && !backpack.includes(`gear:${id}`)) backpack.push(`gear:${id}`);
  return { fusedRelics: [], relicSlots: 1, notified: {}, worldAreas: {}, defeatCounts: {}, character: defaultCharacter, skills: {}, questProgress: {}, questClaimed: {}, maxHealth: 100 + (game.level - 1) * 10, burn: [], poison: [], crew: [], eggs: [], pets: [], activePet: null, ownedGear: [], xp: 0, metNpcs: {}, reward: null, rewardStage: 0, ...game, petCapacity: migratePetCapacity(game), petCapacityVersion: 1, collectedCardRoles: knownCardRoles(game, [...migratedCards, ...(game.pendingChestCards || [])]), pendingChestCards: migrate(game.pendingChestCards || []), quests: (game.quests || []).filter(id => !['forest_clear', 'rock_clear', 'level_2', 'level_3', 'level_4'].includes(id)), questBaselines: game.questBaselines || {}, questRefreshAt: game.questRefreshAt || null, blacksmith: game.blacksmith ? { ...game.blacksmith, refreshAt: Math.min(game.blacksmith.refreshAt || 0, Date.now() + BLACKSMITH_RESTOCK_MS) } : newBlacksmith(), power: game.powerProgressVersion ? (game.power ?? game.level ?? 1) : Math.max(game.power || 1, game.level || 1), powerProgressVersion: 1, cardSetVersion: 1, cardBalanceVersion: 2, skillProgressVersion: 1, tutorialGrantVersion: 1, gold: !game.tutorialGrantVersion && game.level === 1 && game.tutorial && !game.tutorial.skipped && !game.tutorial.bought ? Math.max(game.gold || 0, 70) : game.gold, skillPoints: !game.skillProgressVersion && (game.level || 1) >= 5 && !game.skillsIntroduced ? Math.min(game.skillPoints ?? 0, 2 + Math.max(0, game.level - 5)) : (game.skillPoints ?? 0), farmers: undefined, miner: undefined, miner2: undefined, extraMiners: undefined, minerCollectorGold: undefined, minerCollectorHired: undefined, specialCards: undefined, specialStock: undefined, pendingPack: migrate(game.pendingPack || []), shadowAttacks: (game.shadowAttacks || []).filter(attack => attack?.card && !retiredCards.has(attack.card.role)).map(attack => hasUpdatedRarity(attack.card) ? { ...attack, card: migrate([attack.card])[0] } : attack), enemyMaxHealth: game.healthRebalance ? (game.enemyMaxHealth || 100) : Math.ceil((game.enemyMaxHealth || 100) / 2), enemyHealth: game.healthRebalance ? game.enemyHealth : Math.ceil(game.enemyHealth / 2), healthRebalance: 1, playerImpact: null, enemyBlock: cappedEnemyBlock(game.enemyBlock), enemyPendingBlock: cappedEnemyBlock(game.enemyPendingBlock), battleEnemies: game.battleEnemies?.map(enemy => ({ ...enemy, enemyBlock: cappedEnemyBlock(enemy.enemyBlock), enemyPendingBlock: cappedEnemyBlock(enemy.enemyPendingBlock), enemyMove: migrateEnemyMove(enemy.enemyMove) })), enemyMove: uniqueEnemyMoves[game.enemyAppearance?.type] && !game.enemyMove?.status && !game.enemyMove?.guard && !uniqueEnemyMoves[game.enemyAppearance.type].some(move => move.id === game.enemyMove?.id) ? rollEnemyMove(game.enemyPower || game.enemyAttack || 10, game.enemyAppearance.type, game.enemyAppearance.area || 'desert', tutorialFinished(game.tutorial), game.enemyAppearance.towerFloor, game.enemyAppearance.routeScale) : migrateEnemyMove(game.enemyMove) || { ...enemyMoves[0], damage: game.enemyAttack || 10 }, parry: 0, focused: false, cards: fallback ? [fallback] : migratedCards, hand, draw, discard: available(game.discard), equipment, backpack, introducedNpcs: game.introducedNpcs || { Merchant: true, Upgrade: game.level >= 2, Blacksmith: game.level >= 3, Pets: game.level >= 4 }, tutorial: { ...game.tutorial, deckOpened: game.tutorial?.deckOpened || !!game.tutorial?.leftHouse, deckClosed: game.tutorial?.deckClosed || !!(game.tutorial?.merchant || game.tutorial?.bought || game.tutorial?.explored || game.tutorial?.won) }, bagCapacity: savedBagCapacity(game.bagCapacity, backpack.length + (game.eggs?.length || 0)) };
}
function cardCollectionCatalog() {
  const rarityOrder = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 };
  return [...Object.entries(starterPrices).map(([role, card]) => ({ ...card, role })), ...shopCards].sort((a, b) => (rarityOrder[cardRarity(a)] ?? 0) - (rarityOrder[cardRarity(b)] ?? 0));
}
function grantDebugItem(game, category, item) {
  if (category === 'card') {
    const card = createDeckCard(item);
    return { ...markCardsSeen(game, [card]), cards: [...game.cards, card], draw: [...game.draw, card] };
  }
  if (category === 'egg') return { ...game, eggs: [...game.eggs, makeEgg(item.id)] };
  if (game.ownedGear.includes(item.id)) return game;
  return { ...game, ownedGear: [...game.ownedGear, item.id], backpack: [...game.backpack, `gear:${item.id}`] };
}
function CardCollection({ game }) {
  const catalog = cardCollectionCatalog();
  const known = new Set(knownCardRoles(game));
  const groups = { Attacks: [], Defense: [], Support: [] };
  for (const card of catalog) {
    const group = attackCardRoles.has(card.role) ? 'Attacks' : blockCardRoles.has(card.role) || card.role === 'mist_step' ? 'Defense' : 'Support';
    groups[group].push(card);
  }
  return <section className="card-collection" aria-label="Card collection">
    <p className="deck-note">Discovered {catalog.filter(card => known.has(card.role)).length} / {catalog.length}</p>
    {Object.entries(groups).map(([label, cards]) => <section className="collection-group" key={label} aria-label={label}>
      <h3>{label}</h3>
      <div className="deck-list">{cards.map(card => {
        const discovered = known.has(card.role);
        return <div className={`card deck-card ${card.role} ${rarityClass(card)} ${discovered ? '' : 'collection-locked'}`} key={card.role} aria-label={`${card.name || cardInfo[card.role]?.name || card.role}${discovered ? ', discovered' : ', not discovered'}`}>
          <CardFace card={{ ...card, level: 1 }} />
        </div>;
      })}</div>
    </section>)}
  </section>;
}
const cardRemovalCost = game => Math.round(100 * 1.1 ** (game.cardRemovalCount || 0));
function removeDeckCard(game, id) {
  const cost = cardRemovalCost(game);
  if (game.cardRemovedThisVisit || game.cards.length <= 1 || game.gold < cost || !game.cards.some(card => card.id === id)) return game;
  const without = cards => cards.filter(card => card.id !== id);
  return { ...game, gold: game.gold - cost, cardRemovalCount: (game.cardRemovalCount || 0) + 1, cardRemovedThisVisit: true, cards: without(game.cards), hand: without(game.hand), draw: without(game.draw), discard: without(game.discard) };
}
function MerchantCardRemoval({ game, setGame }) {
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState(null);
  const cost = cardRemovalCost(game);
  const available = !game.cardRemovedThisVisit && game.cards.length > 1 && game.gold >= cost;
  const close = () => { setOpen(false); setSelected(null); };
  return <>
    <button type="button" className="merchant-remove-card" disabled={!available} onClick={() => setOpen(true)}>{game.cardRemovedThisVisit ? 'Card removed this visit' : <>Remove a card · <GoldPrice amount={cost} /></>}</button>
    {open && <div className="npc-help-backdrop" onClick={close}>
      {selected ? <section className="card-sale-confirm" role="alertdialog" aria-modal="true" aria-label="Confirm card removal" onClick={event => event.stopPropagation()}>
        <h3>Remove {cardInfo[selected.role]?.name || selected.role}?</h3>
        <p>Permanently remove this card from your deck for {cost} gold.</p>
        <div><button type="button" onClick={() => setSelected(null)}>Back</button><button type="button" disabled={!available} onClick={() => {
          setGame(previous => removeDeckCard(previous, selected.id));
          close();
        }}>Remove card</button></div>
      </section> : <section className="npc-help-panel merchant-removal-panel" role="dialog" aria-modal="true" aria-label="Remove a card" onClick={event => event.stopPropagation()}>
        <button type="button" className="close-button" aria-label="Close card removal" onClick={close}>×</button>
        <h3>Remove a card</h3>
        <div className="deck-list">{game.cards.map(card => <button key={card.id} type="button" className={`card deck-card ${card.role} ${rarityClass(card)}`} onClick={() => setSelected(card)}><CardFace card={card} /></button>)}</div>
      </section>}
    </div>}
  </>;
}
function CardDescription({ text, children }) {
  const typography = useContext(GameTypography);
  const boxRef = useRef(null), textRef = useRef(null);
  const initialSize = text.length > 55 ? 5.5 : text.length > 40 ? 6.5 : 8;
  useLayoutEffect(() => {
    const box = boxRef.current, content = textRef.current;
    if (!box || !content) return;
    let active = true;
    const fit = () => {
      if (!active || !box.clientWidth || !box.clientHeight) return;
      const style = window.getComputedStyle(box);
      const availableHeight = box.clientHeight - parseFloat(style.paddingTop || 0) - parseFloat(style.paddingBottom || 0);
      const availableWidth = box.clientWidth - parseFloat(style.paddingLeft || 0) - parseFloat(style.paddingRight || 0);
      let size = parseFloat(style.fontSize);
      content.style.fontSize = `${size}px`;
      while (size > 4 && (content.scrollHeight > availableHeight || content.scrollWidth > availableWidth)) {
        size = Math.max(4, size - .25);
        content.style.fontSize = `${size}px`;
      }
    };
    fit();
    const observer = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(fit);
    observer?.observe(box);
    const style = window.getComputedStyle(box);
    document.fonts?.load(`${style.fontWeight} ${style.fontSize} ${style.fontFamily}`).then(fit, fit);
    return () => { active = false; observer?.disconnect(); };
  }, [text, typography]);
  return <span ref={boxRef} className="card-description" style={{ fontSize: `calc(${initialSize}px * var(--game-font-scale, 1))`, lineHeight: text.length > 40 ? 1.25 : 1.45 }}><span ref={textRef} className="card-description-text">{children || text}</span></span>;
}
function MerchantInfo() {
  return <section className="merchant-rarity-info"><h3>Card rarities</h3><p>Common: grey · Uncommon: green · Rare: blue · Epic: purple · Legendary: gold.</p><p>Common cards cost 25–35 gold, uncommon 35–50, and rare 50–60. Each shop slot has a 5% chance of an Epic card and a 0.1% chance of a Legendary; other cards have equal chances. Cards sell for half their value.</p><h3>Card packs</h3><p>Standard · 150 gold · 1–3 cards: 60% common, 25% uncommon, 12% rare, 3% epic.</p><p>Premium · 300 gold · 3–5 cards: 40% common, 30% uncommon, 20% rare, 8% epic, 2% legendary.</p></section>;
}
function NpcHelp({ menu }) {
  const [open, setOpen] = useState(false);
  const descriptions = {
    Upgrade: 'Upgrade uncommon and higher battle cards. Each upgrade raises the next price. Use the Slots tab to expand inventory and relic capacity.',
    Blacksmith: 'Craft equipment with the pictured ores or buy it with gold. Relics cost only gold. Stock refreshes every minute. Sell ores in the Sell ores tab.',
  };
  return <><button className="npc-help-button" onClick={() => setOpen(true)} aria-label={`${menu} information`} title="Information">?</button>{open && <div className="npc-help-backdrop" onClick={() => setOpen(false)}><section className="npc-help-panel" role="dialog" aria-modal="true" aria-label={`${menu} information`} onClick={event => event.stopPropagation()}><button className="close-button" aria-label="Close information" onClick={() => setOpen(false)}>×</button>{menu === 'Merchant' ? <MerchantInfo /> : menu === 'Pets' ? <PetInfo /> : <><h3>{menu} information</h3><p><HighlightedDialogue text={descriptions[menu]} /></p></>}</section></div>}</>;
}

function CardRewardStage({ label, title, hint, className = '', complete = true, cards, children }) {
  return <div className={`pack-backdrop card-reward-backdrop ${className}`}>
    <section className={`pack-panel multi-pack-panel card-reward-stage ${complete ? 'pack-reveal-complete' : 'pack-shuffling'}`} role="dialog" aria-modal="true" aria-label={label}>
      <header className="card-reward-heading"><h2>{title}</h2>{hint && <p className="pack-choose-hint">{hint}</p>}</header>
      <div className="pack-card-row">{cards}</div>
      {children}
    </section>
  </div>;
}
function RewardCard({ card, label, disabled, autoFocus = false, onClick, onAnimationEnd }) {
  const name = cardInfo[card.role]?.name || card.role;
  return <button type="button" className={`card deck-card ${card.role} ${rarityClass(card)} pack-card`}
    autoFocus={autoFocus} disabled={disabled} aria-label={`${label} ${name}`} onClick={onClick} onAnimationEnd={onAnimationEnd}>
    <CardFace card={card} />
  </button>;
}
function CardPackReveal({ packSpin, packFrame, pendingCards = [], saleAnimation = null, onSaleAnimationEnd = () => {}, collect = () => {}, sellRemaining = () => {}, close = () => {} }) {
  const preview = shopCards;
  const cards = packSpin.cards.map((reward, index) => {
    const card = packSpin.done ? reward : preview[(packFrame + index * 5) % preview.length];
    const pending = pendingCards.some(item => item.id === reward.id);
    const saleIndex = saleAnimation?.cards.findIndex(item => item.id === reward.id) ?? -1;
    const selling = saleIndex >= 0 && saleIndex === saleAnimation.index;
    const resolved = packSpin.done && !pending && !selling;
    if (saleIndex >= 0 && saleIndex < saleAnimation.index) return <div className="pack-choice pack-choice-placeholder" key={reward.id || index} aria-hidden="true"><div className="card deck-card pack-card" /></div>;
    return <div className={`pack-choice ${resolved ? 'pack-choice-collected' : ''} ${selling ? 'pack-choice-selling' : ''}`} key={reward.id || index} aria-hidden={resolved || undefined} style={{ '--reward-delay': `${index * 65}ms` }}>
      {selling && <span className="pack-sale-gold" role="status">+{packCardSalePrice(reward)} gold</span>}
      <RewardCard card={card} label="Collect" disabled={!packSpin.done || !pending || !!saleAnimation}
        onClick={() => collect(reward.id)}
        onAnimationEnd={event => {
          if (selling && event.target === event.currentTarget && event.animationName === 'pack-card-sold') onSaleAnimationEnd(reward.id);
        }} />
    </div>;
  });
  const saleValue = pendingCards.reduce((sum, card) => sum + packCardSalePrice(card), 0);
  return <CardRewardStage label="Card pack reveal" complete={packSpin.done} cards={cards}
    title={saleAnimation ? 'Selling cards…' : packSpin.done ? 'Choose your cards' : 'Opening pack…'}
    hint={packSpin.done ? saleAnimation ? 'Selling remaining cards…' : 'Click a card to keep it.' : null}>
    {packSpin.done && !saleAnimation && <footer className="card-reward-actions">
      <button type="button" className="pack-next-arrow" aria-label={pendingCards.length ? 'Sell remaining cards and leave' : 'Leave card pack'}
        onClick={pendingCards.length ? sellRemaining : close}>{pendingCards.length ? `Sell remaining · ${saleValue} gold →` : 'Continue →'}</button>
    </footer>}
  </CardRewardStage>;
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
  ...expeditionCardArt,
  decoy_log: <><path fill="#4c2c1b" d="M2 5h12v7H2zM4 3h8v2H4z"/><path fill="#ae7845" d="M3 6h10v5H3z"/><path fill="#6b4428" d="M5 6h2v1H5zM8 8h3v1H8zM4 10h2v1H4z"/><path fill="#eee0a6" d="M1 7h3v3H1z"/></>,
  judgement_chain: <><path fill="#aab7c9" d="M1 4h4v2H3v2H1zM4 6h4v2H6v2H4zM7 8h4v2H9v2H7zM10 10h4v2h-2v2h-2z"/><path fill="#fae9a0" d="M5 1h6v2H9v2H7V3H5z"/></>,
  elastic_gum: <><path fill="#b54772" d="M2 5h4v2h4V5h4v6h-4V9H6v2H2z"/><path fill="#ff9ebd" d="M3 6h2v3H3zM11 6h2v3h-2zM5 7h6v1H5z"/></>,
  spark_palm: <><path fill="#b88455" d="M5 2h2v5h1V1h2v6h1V3h2v6h1v3h-2v2H6v-1H4v-2H3V8h2z"/><path fill="#fbe36c" d="M2 1h2v2H3v2H1l1-2H1zM12 1h3v2h-2v2h-2l1-2h-1z"/></>,
  beast_tails: <><path fill="#744420" d="M6 12H4V9H2V5h2v3h2V4h2v7h1V7h2V3h2v5h-2v3H9v3H6z"/><path fill="#f4ab50" d="M3 5h1v3H3zM7 4h1v7H7zM12 3h1v5h-1z"/></>,
  sand_coffin: <><path fill="#684b36" d="M5 1h6v2h2v2h1v8h-2v2H4v-2H2V5h1V3h2z"/><path fill="#d7a55f" d="M5 3h6v2h1v7h-1v1H5v-1H4V5h1z"/><path fill="#f4d48b" d="M6 5h4v1H6zM5 8h6v1H5zM7 10h2v2H7z"/></>,
  focus: <><path fill="#9f8bd5" d="M7 1h2v3H7zM7 12h2v3H7zM1 7h3v2H1zM12 7h3v2h-3z"/><path fill="#efe5ff" d="M5 5h6v6H5z"/><path fill="#7255ac" d="M7 6h2v4H7zM6 7h4v2H6z"/></>,
  triple_cut: <><path fill="#93a9b6" d="M1 11h2V9h2V7h2V5h2V3h2V1h2v3h-2v2H9v2H7v2H5v2H3v2H1zM6 12h2v-2h2V8h2V6h2V4h1v4h-2v2h-2v2H9v2H6z"/><path fill="#fff1cd" d="M2 12h2v-2h2V8h2V6h2V4h2V2h1v2h-2v2H9v2H7v2H5v2H3v2H2z"/></>,
  sweeping_blade: <><path fill="#c5dce0" d="M2 2h2v2h1v2h1v2h2v1h3v1h3v2H9v-1H6V9H4V7H3V5H2z"/><path fill="#87623b" d="M11 11h3v2h1v2h-3v-2h-1z"/><path fill="#e3f5f5" d="M1 4h1v4h1v2h2v2h4v1H5v-1H3v-2H2V8H1z"/></>,
  blade_storm: <>
    <path fill="#263f65" d="M5 0h7v1h2v2h2v6h-1v3h-2v2h-2v2H4v-1H2v-2H0V6h1V4h2V2h2z" />
    <path fill="#629ac2" d="M6 1h6v1h3v4h-1V4h-2V3H6v1H4v1H2v2H1V5h2V3h3zm8 7h1v3h-2v2h-2v2H4v-1H2v-2H1v-1h2v2h2v1h5v-2h3V9h1z" />
    <path fill="#a6e6ed" d="M7 2h5v1H7zm-4 9h1v2h2v1H4v-1H3zm8 1h2v1h-2zm3-5h1v2h-1z" />
    <path fill="#809da9" d="M10 2h3v4h-2v2H9v2H7v2H5v1H3v-2h2V9h2V7h2V4h1zM3 4h2v3H3v2H2V7H1V6h2zm9 6h3v2h-2v2h-2v-2h1z" />
    <path fill="#f5f7e7" d="M11 2h2v3h-2v2H9v2H7v1H6V9h1V7h2V5h2zM3 4h2v2H3V5H2zm10 6h2v1h-2v2h-1v-2h1z" />
    <path fill="#e8b36e" d="M4 9h2v1h1v1H5v2H3v-2h1zm-2 3h2v2H2z" />
  </>,
  ember_shield: <>
    <path fill="#632d3c" d="M1 1h3v2h3V2h2v1h3V1h3v10h-1v2h-2v2h-3v1H7v-1H4v-2H2v-2H1z" />
    <path fill="#e06b40" d="M2 3h3v2h6V3h3v8h-1v2h-2v1H9v1H7v-1H5v-1H3v-2H2z" />
    <path fill="#ffd590" d="M2 3h3v1H3v6H2zm9 0h3v1h-3zm-7 9h2v1h1v1H5v-1H4zm6 1h2v1h-2z" />
    <path fill="#813c43" d="M4 5h8v6h-2v2H6v-2H4z" />
    <path fill="#ff9048" d="M8 4h1v3h1v1h1v2h-1v2H6v-1H5V9h1V7h1V5h1z" />
    <path fill="#ffe7a2" d="M8 7h1v2h1v1H9v1H7V9h1zM0 0h1v2H0zm15 0h1v2h-1zm0 11h1v1h-1z" />
  </>,
  spiral_orb: <><path fill="#533d9d" d="M5 1h6v2h2v2h2v6h-2v2h-2v2H5v-2H3v-2H1V5h2V3h2z"/><path fill="#b3a4ff" d="M5 3h6v2H7v2h4v4H5V9h4V8H5V5h2V4H5z"/></>,
  water_dance: <><path fill="#438fba" d="M7 1h2v2h2v2h1v2h1v3h-1v2h-2v1H6v-1H4v-2H3V7h1V5h1V3h2z"/><path fill="#a9edff" d="M7 4h2v2h1v2h1v2H9v1H6v-1H5V8h1V6h1z"/><path fill="#e8ffff" d="M6 7h1v2H6z"/></>,
  black_fist: <><path fill="#15121d" d="M3 5h2V3h2v1h1V2h2v2h1V3h2v3h2v5h-1v2h-2v2H6v-1H4v-2H2V7h1z"/><path fill="#484154" d="M4 6h2V5h1v2h1V4h1v3h1V5h1v3h2v3h-1v2H6v-2H4z"/><path fill="#71677d" d="M5 7h2v1H5zM8 7h2v1H8z"/></>,
  rubber_barrage: <>
    <path fill="#42243b" d="M3 1h7v1h2v2h2v5h-2v2h-2v2H8v2H0v-3h2v-2h2V8H2V6H1V3h2z" />
    <path fill="#b95856" d="M4 2h6v1h2v2h1v3h-2v2H9v2H7v2H1v-1h2v-2h2V9h1V6H3V3h1z" />
    <path fill="#ffae89" d="M4 3h2v2H4zm3-1h2v3H7zm3 1h2v3h-2zM7 6h4v2H8v2H6V7h1z" />
    <path fill="#f2d4a2" d="M3 11h2v2H3zm3-2h2v2H6z" />
    <path fill="#ffa65a" d="M0 1h2v1H0zm13 0h2v1h-2zm1 9h2v1h-2zm-3 3h3v1h-3zM0 8h2v1H0z" />
    <path fill="#fff0bf" d="M13 3h3v1h-3zm-2 8h3v1h-3zM2 15h5v1H2z" />
  </>,
  stab: <><path fill="#f6e281" d="M10 1h4v2h-2v2h-2v2H8v2H6v2H4v2H1v-2h2V9h2V7h2V5h2V3h1z"/><path fill="#fff8cf" d="M11 2h2v1h-2V2zM9 4h2v1H9zM7 6h2v1H7zM5 8h2v1H5z"/></>,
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
function shadowCardHitInterval(card) {
  return Math.min(90, Math.floor(840 / Math.max(1, cardHits(card) - 1)));
}
function AttackHitEffects({ card, hit = 0, shadow = false, fading = false }) {
  const duration = shadow ? Math.max(45, shadowCardHitInterval(card)) : Math.min(500, hitInterval(hit, cardHits(card)));
  return <span className={`hit-effects${fading ? ' finishing-hit-fade' : ''}`} aria-hidden="true">
    {card.role === 'blade_storm' ? <span key={hit} className="blade-storm-sprite" style={{ animationDuration: `${duration}ms`, '--storm-angle': `${hit % 2 === 0 ? -22 : 28}deg` }}><NewCardIcon role="blade_storm" /></span>
      : card.role === 'rubber_barrage' ? <span key={hit} className={`rubber-barrage-sprite${hit % 2 ? ' rubber-barrage-upper' : ''}`} style={{ animationDuration: `${duration}ms` }}>
        <svg viewBox="0 0 24 16" shapeRendering="crispEdges">
          <path className="rubber-barrage-arm" fill="#b75a58" d="M0 9h9V7h6v2h3v3h-6v1H0z" />
          <path fill="#ffba95" d="M15 3h3V2h5v2h1v6h-3v2h-5v-2h-2V6h1z" />
          <path fill="#733d4a" d="M17 4h1v3h-1zm3-1h1v4h-1zm-5 6h3v1h-3z" />
          <path className="rubber-barrage-spark" fill="#ffe0a4" d="M19 0h2v2h-2zm3 12h2v2h-2zm-8 1h2v2h-2zM4 5h5v1H4z" />
        </svg>
      </span>
      : <span key={hit} className="hit-flash" style={{ animationDuration: `${duration}ms` }}>✦</span>}
    {cardHits(card) > 1 && <strong className="hit-counter">HIT {hit + 1} / {cardHits(card)}</strong>}
  </span>;
}
function CardRarityLabel({ card }) {
  const rarity = cardRarity(card);
  return <span className={`card-rarity-label rarity-label-${rarity}`}>{rarity}</span>;
}
function cardDetail(card, damage, block, battleGame) {
  switch (card.role) {
    case 'decoy_log':
    case 'blk': return `Gain ${block} block`;
    case 'aegis': return `Deal ${damage} damage, gain ${block} block`;
    case 'ember_shield': return `Gain ${block} block, Reflect ${emberReturnPercent(card)}% damage back`;
    case 'judgement_chain': return `Deal ${damage} damage and stop enemy for 2 turns`;
    case 'elastic_gum': return `Next 3 attacks deal ${card.value} extra damage`;
    case 'spark_palm':
    case 'black_fist': return `Deal ${damage} damage and weaken for 1 turn`;
    case 'beast_tails': return `Gain 1 energy and ${card.value} block each turn. Once per battle.`;
    case 'sand_coffin': return `Deal ${damage} damage and stun for 1 turn`;
    case 'focus': return `Draw ${card.value} ${card.value === 1 ? 'card' : 'cards'}`;
    case 'water_dance': return `Deal ${damage} damage and draw 1 card`;
    case 'poison_breath': return `Poison: ${card.value} damage for 2 turns`;
    case 'lightning_cloud': return `Lightning: ${card.value} damage for 2 turns`;
    case 'shadow_duo': return 'Replays your cards for 3 turns. Once per battle.';
    case 'fireball': return `Deal ${damage} damage, burn ${card.value} for 3 turns`;
    case 'soul': return `Deal ${damage} damage and heal`;
    case 'reaper': return `Drain ${damage} HP per enemy. Heal for damage dealt.`;
    case 'soulreap': return `Drain ${damage} HP from each enemy. Heal damage dealt. Kills add +1 drain this run.`;
    case 'moonpiercer': return `Deal ${damage} damage through Block.`;
    case 'thorn_lash': return `Deal ${damage} to all. Bleed for 25% of damage dealt for 2 turns.`;
    case 'ember_jab': return `Deal ${damage} damage. Burn ${emberJabBurn} for 2 turns.`;
    case 'mist_step': return 'Dodge the next hit. Once per fight.';
    case 'stone_oath': return `Gain ${block} Block.`;
    case 'thorn_ward': return `Gain ${block} Block. For 2 turns, attackers take ${thornWardPoison} poison for 2 turns.`;
    case 'moonwell_sip': return `Heal ${card.value}% max HP. Once per fight.`;
    case 'stone_skin': return `Gain ${block} Block for 2 turns or until you take HP damage.`;
    case 'parry': return `Block next attack, reflect ${card.value}%`;
    case 'heal': return `Heal ${card.value} health`;
    case 'frost': return `Deal ${damage} damage. Enemy deals 25% less damage for 1 turn`;
    case 'str': return 'Gain 25% damage for 2 turns. Does not stack.';
    case 'tempest': return `Deal ${damage} damage ${card.castEnergy ?? battleGame?.energy ?? 'X'} times`;
    default: {
      if (!attackCardRoles.has(card.role)) return 'Discard your hand and draw 5 cards';
      const hits = cardHits(card);
      return `Deal ${damage} damage${hits > 1 ? ` ${hits} times` : ''}${allEnemyRoles.has(card.role) ? ' to all enemies' : ''}`;
    }
  }
}
function CombatSprite({ pixels, colors, className }) {
  const canvas = useRef(null);
  const width = pixels[0].length;
  useLayoutEffect(() => {
    const context = canvas.current?.getContext('2d');
    if (!context) return;
    context.clearRect(0, 0, width, pixels.length);
    pixels.forEach((row, y) => [...row].forEach((pixel, x) => {
      if (pixel === '.') return;
      context.fillStyle = colors[Number(pixel)];
      context.fillRect(x, y, 1, 1);
    }));
  }, [pixels, colors, width]);
  return <canvas ref={canvas} className={className} width={width} height={pixels.length} aria-hidden="true" />;
}
function CardArtwork({ role }) {
  const sprite = combatCardSprites[role];
  if (sprite) return <CombatSprite {...sprite} className="combat-card-sprite" />;
  if (newCardIcons[role]) return <NewCardIcon role={role} />;
  if (['jab', 'bash', 'nick'].includes(role)) return <AttackIcon role={role} />;
  return <PixelGlyph symbol={cardInfo[role].icon} />;
}
function CardFace({ card, power = 0, blockBonus = 0, damageMultiplier = 1, battleGame = null, replayDamage = null }) {
  const info = cardInfo[card.role];
  const directAttack = attackCardRoles.has(card.role);
  const baseDamage = cardBaseDamage(card);
  const displayedDamage = Math.ceil((baseDamage + (powerScaledAttacks.has(card.role) ? power : 0)) * damageMultiplier);
  const damage = replayDamage ?? (battleGame && directAttack ? attackDamagePerHit(battleGame, card) : displayedDamage);
  const block = cardBlockGain(card, blockBonus, battleGame);
  const detail = cardDetail(card, damage, block, battleGame);
  const highlighted = battleGame && directAttack && (battleGame.senzuTurns > 0 || battleGame.focused || (battleGame.elasticAttacks > 0 && battleGame.elasticBonus > 0) || (activePet(battleGame)?.attackPercent || 0) > 0 || hasRelic(battleGame, 'amber') || (hasRelic(battleGame, 'widows_ring') && battleGame.health < battleGame.maxHealth * .4));
  const damageParts = highlighted ? detail.match(/^(Deal |Drain )(\d+)(.*)$/) : null;
  return <>
    <span className="card-cost">{info.cost}</span>
    <span className="card-title">{info.name}</span>
    <span className={`card-level${cardLevel(card) >= maxCardLevel(card) ? ' card-level-max' : ''}`}>{cardLevel(card)}</span>
    <span className="card-art"><CardArtwork role={card.role} /></span>
    <CardDescription text={detail}>{damageParts ? <>{damageParts[1]}<strong className="buffed-card-damage">{damageParts[2]}</strong>{damageParts[3]}</> : detail}</CardDescription>
    <CardRarityLabel card={card} />
  </>;
}
function battlePetMilestones(game) {
  return equippedPets(game).flatMap(({ index }) => {
    const pet = game.pets[index];
    const before = { ...pet, xp: Math.max(0, (pet.xp || 0) - (game.reward?.gained || 0)) };
    return petAgeIndex(pet) > petAgeIndex(before) ? [{ pet, before, index }] : [];
  });
}
function VictoryRewards({ game, pets, onContinue }) {
  const levels = game.reward?.leveled ? game.level - game.reward.oldLevel : 0;
  return <div className="victory-backdrop battle-reward-backdrop">
    <section className="victory-panel battle-reward-panel battle-milestones" role="dialog" aria-modal="true" aria-label="Battle milestones">
      {levels > 0 && <>
        <p className="victory-kicker">LEVEL UP</p>
        <h1>Level {game.level}!</h1>
        <p className="level-reward-stats">+{levels * 10} max health · +{levels} power{game.reward.skillPointsGained ? ` · +${game.reward.skillPointsGained} skill points` : ''}</p>
      </>}
      {pets.map(({ pet, before, index }) => {
        const oldTraits = petTraitLines(petEffectiveTraits(before));
        const newTraits = petTraitLines(petEffectiveTraits(pet));
        return <div key={pet.instanceId || index} className="pet-age-reward">
          <h2>{pet.name} grew up!</h2>
          <div className="pet-age-reward-icons"><span style={{ scale: .7 + petAgeIndex(before) * .1 }}><PetIcon pet={before} /></span>
            <strong>→</strong><span style={{ scale: .7 + petAgeIndex(pet) * .1 }}><PetIcon pet={pet} /></span></div>
          <p>{PET_AGE_NAMES[petAgeIndex(before)]} → {PET_AGE_NAMES[petAgeIndex(pet)]}</p>
          <div className="pet-age-reward-stats">{newTraits.map(trait => <div className={`pet-trait-${trait.key}`} key={trait.key}>
            {oldTraits.find(item => item.key === trait.key)?.text || '—'} → {trait.text}</div>)}</div>
        </div>;
      })}
      <button onClick={onContinue}>Continue →</button>
    </section>
  </div>;
}
function HealthBar({ label, health, enemy = false, dangerous = false, hit = 0, damage = 0, block = 0, maxHealth = 100, suppressHit = false }) {
  return <div className={`health ${enemy ? 'health-enemy' : 'health-player'} ${dangerous ? 'health-dangerous' : ''} ${!enemy && maxHealth > 0 && health / maxHealth <= .3 ? 'health-low' : ''}${!enemy && block > 0 ? ' health-blocked' : ''}`}>
    {block > 0 && <span className="shield-badge" key={block} aria-label={`${block} block`}><span className="inline-pixel"><PixelGlyph symbol="🔰" /></span><strong>{block}</strong></span>}
    <div className="health-heading"><span>{label}</span></div>
    {hit > 0 && !suppressHit && <span key={`damage-${hit}`} className="damage-number" aria-label={`${damage} health lost`}>−{damage}</span>}
    <div className="health-track-frame"><div key={hit} className={`health-track ${hit && !suppressHit ? 'health-hit' : ''}`} role="progressbar" aria-label={`${label} health`} aria-valuemin={0} aria-valuemax={maxHealth} aria-valuenow={health}>
      <div className="health-fill" style={{ width: `${Math.max(0, Math.min(100, health / maxHealth * 100))}%` }} /><span className="health-numbers" aria-hidden="true">{health} / {maxHealth}</span>
    </div></div>
  </div>;
}
function TravelHud({ game }) {
  const target = xpNeeded(game.level);
  return <div className="travel-hud">
    <div className="area-health" role="progressbar" aria-label="Player health" aria-valuemin={0} aria-valuemax={game.maxHealth} aria-valuenow={game.health}>
      <div className="area-health-fill" style={{ width: `${Math.max(0, Math.min(100, game.health / game.maxHealth * 100))}%` }} />
      <span>♥ {game.health} / {game.maxHealth}</span>
    </div>
    <div className="travel-xp">
      <div className="travel-xp-track" role="progressbar" aria-label="Experience toward next level" aria-valuemin={0} aria-valuemax={target} aria-valuenow={game.xp}>
        <div className="travel-xp-fill" style={{ width: `${Math.max(0, Math.min(100, game.xp / target * 100))}%` }} />
        <span>{game.xp} / {target} XP</span>
      </div>
      <span className="travel-level">Lv {game.level}</span>
    </div>
  </div>;
}
function GoldHud({ gold, change }) {
  return <div className="gold-hud"><span className="gold-count" aria-label={`${gold} gold`}><CombatSprite {...goldCoinSprite} className="gold-hud-coin" />{gold}</span>{change && <span key={change.id} className={`gold-change ${change.difference > 0 ? 'gain' : 'spend'}`} role="status" aria-label={`${change.difference > 0 ? 'Gained' : 'Spent'} ${Math.abs(change.difference)} gold`}>{change.difference > 0 ? '+' : '−'}{Math.abs(change.difference)}</span>}</div>;
}
function wornArmor(game, slot) {
  return (game.equipment || []).map(id => gearById(game, id)).find(gear => gear?.slot === slot);
}
function PlayerLegs({ game }) {
  const leggings = wornArmor(game, 'Legs');
  return <ArmoredLegs material={leggings && (leggings.material || 'iron')} />;
}
function ArmoredLegs({ material }) {
  const colors = material && armorSpriteColors[material];
  return <span className={`pixel-legs${colors ? ' player-armored-legs' : ''}${material === 'diamond' ? ' player-diamond-armor' : ''}`}
    style={colors ? { '--armor-edge': colors[0], '--armor-shadow': colors[1], '--armor-color': colors[2],
      '--armor-light': colors[3] } : undefined} />;
}
function ArmorShoulder({ material }) {
  const colors = material && armorSpriteColors[material];
  return colors ? <span className="player-equipped-shoulder" style={{ '--armor-edge': colors[0],
    '--armor-shadow': colors[1], '--armor-color': colors[2], '--armor-light': colors[3] }} /> : null;
}
function ArmPair({ material }) {
  return ['back', 'front'].map(side => <span key={side} className={`character-arm arm-${side}`} aria-hidden="true">
    <ArmorShoulder material={material} />
  </span>);
}
function PlayerArms({ game }) {
  const chest = wornArmor(game, 'Chest');
  return <ArmPair material={chest && (chest.material || 'iron')} />;
}
function ArmorSprite({ slot, material }) {
  return <CombatSprite pixels={armorSprites[slot]} colors={armorSpriteColors[material] || armorSpriteColors.iron}
    className={`player-equipped-${slot.toLowerCase()}${material === 'diamond' ? ' player-diamond-armor' : ''}`} />;
}
function PlayerArmor({ game, slot }) {
  const armor = wornArmor(game, slot);
  return armor && <ArmorSprite slot={slot} material={armor.material} />;
}
function ResidentBody({ name, facing, carriesTool = false }) {
  const material = name === 'Blacksmith' ? blacksmithArmor : undefined;
  return <><span className="pixel-body">
    {material && <ArmorSprite slot="Chest" material={material} />}
    {name === 'Pets' && <CombatSprite {...tillyApron} className="tilly-apron" />}
  </span>
    {material && carriesTool ? <HeldArms kind="blacksmith-hammer" left={facing === 'left'} material={material} /> : <ArmPair material={material} />}
    <ArmoredLegs material={material} /></>;
}
function PlayerHeadAndBody({ game }) {
  return <><span className="pixel-head"><PlayerArmor game={game} slot="Helmet" /></span>
    <span className="pixel-body"><PlayerArmor game={game} slot="Chest" /></span></>;
}
function MovementPreview({ game, mode }) {
  const run = mode === 'run' ? ' gait-running' : '';
  return <div className="movement-preview" aria-hidden="true">
    <div><div className={`pixel-character player-character walking${run}`}>
      <PlayerHeadAndBody game={game} /><PlayerArms game={game} /><PlayerLegs game={game} />
    </div><small>Player</small></div>
    <div><div className={`pixel-character npc-character upgrade-npc npc-moving${run}`} style={{ '--npc-skin': campResidents[1].skin }}>
      <ResidentFace name="Upgrade" facing="right" eye={<PixelEye facing="right" brow={residentBrow('Upgrade')} />} />
      <ResidentBody name="Upgrade" facing="right" />
    </div><small>NPC</small></div>
  </div>;
}
function EmberShieldSprite({ casting, returning }) {
  return <span className={`ember-shield-sprite ${casting ? 'ember-shield-kindling' : returning ? 'ember-shield-flare' : ''}`}>
    <NewCardIcon role="ember_shield" />
    <i /><i /><i />
  </span>;
}
function TowerMoveImpact({ move, hit }) {
  const id = towerMoveId(move);
  const { frames, color } = towerAttackEffects[id];
  const reverse = hit % 2 === 0 && ['tower_guard_signature_2', 'tower_knight_signature_2'].includes(id);
  return <svg className={`tower-move-impact${reverse ? ' tower-move-impact-reverse' : ''}`} data-tower-move={id} viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true" style={{ '--tower-impact-color': color }}>
    {frames.map(([shape, shine], index) => <g className={`tower-impact-cel tower-impact-cel-${index + 1}`} key={index}>
      <path fill={color} d={shape} />
      <path fill="#fff4d8" d={shine} />
    </g>)}
  </svg>;
}
function BattlePlayerPortrait({ game, playingCard = null, hit = 0 }) {
  const casting = playingCard?.role === 'ember_shield';
  const returning = game.emberReturnDamage > 0;
  const shieldKey = returning ? `ember-${game.enemyTurnIndex}-${game.enemyAttackLanded}` : game.playerHit;
  const towerHit = !game.result && ['enemy', 'impact'].includes(game.phase) && game.enemyAttackLanded > 0 && towerAttackEffects[towerMoveId(game.enemyMove)];
  const impact = ['enemy', 'impact'].includes(game.phase) && game.enemyAttackLanded > 0 ? game.playerImpact : null;
  const impactStyle = impact?.dodged ? 'dodge' : impact?.brokeBlock ? 'break' : impact?.damage ? 'damage' : 'shield';
  return <div className="battle-portrait player-portrait" aria-hidden="true"><div key={`${game.playerHit}-${playingCard?.id || 'idle'}-${playingCard && cardHits(playingCard) > 1 ? hit : 0}`} className={`battle-player-motion ${playingCard && (attackCardRoles.has(playingCard.role)) ? 'player-attack-motion' : (game.phase === 'impact' || game.phase === 'enemy' && game.enemyAttackStep > 0) && game.playerDamage > 0 ? 'player-hurt-motion' : ''}`} style={playingCard && cardHits(playingCard) > 1 ? { animationDuration: `${hitInterval(hit, cardHits(playingCard))}ms` } : undefined}><div className="pixel-character player-character battle-player-model"><PlayerHeadAndBody game={game} /><PlayerArms game={game} /><PlayerLegs game={game} /></div></div>
    {!game.result && (casting || game.emberShield > 0) && <EmberShieldSprite key={casting ? playingCard.id : shieldKey} casting={casting} returning={returning} />}
    {!game.result && ['enemy', 'impact'].includes(game.phase) && game.enemyAttackLanded > 0 && <EnemyAttackAnimation key={game.enemyTurnIndex || 0} enemyIndex={game.enemyTurnIndex || 0} move={caveEnemyMove(game.enemyMove, game.enemyAppearance)} hit={game.enemyAttackLanded} />}
    {towerHit && <TowerMoveImpact key={`${game.enemyTurnIndex}-${game.enemyAttackLanded}`} move={game.enemyMove} hit={game.enemyAttackLanded} />}
    {impact && <span key={`player-impact-${game.enemyTurnIndex}-${game.enemyAttackLanded}`} className={`player-impact-burst player-impact-${impactStyle}`} aria-hidden="true">
      <i /><i /><i /><i />
      {impact.dodged && <strong>Dodged</strong>}
    </span>}
  </div>;
}
function PlayerStatusBadge({ status }) {
  const info = playerStatusTypes[status.kind];
  if (!info) return null;
  const detail = status.kind === 'weaken' ? `−${status.amount}% attack damage`
    : status.kind === 'frostbite' ? `−${status.amount} energy per turn`
    : `${status.amount} damage at the start of each turn`;
  return <span className="player-status-badge" role="status" style={{ '--status-color': info.color }} title={detail}>
    {info.label} · {status.turns} {status.turns === 1 ? 'turn' : 'turns'}
  </span>;
}
function EnemyStatusEffects({ enemy }) {
  return <span className="enemy-status-effects" aria-hidden="true">
    {['burn', 'poison', 'lightning', 'bleed'].map(status => enemy[status]?.some(effect => effect.turns > 0) &&
      <span className={`enemy-status-particles enemy-status-${status}`} key={status}><i /><i /><i /></span>
    )}
    {enemy.weakTurns > 0 && <span className="enemy-status-weaken" />}
    {enemy.stunTurns > 0 && <span className="enemy-status-stun">✦</span>}
  </span>;
}
const deathParticlePaths = [
  [-39, -18], [-25, -50], [-17, -30], [-11, -72], [0, -45],
  [10, -65], [18, -24], [26, -58], [36, -36], [43, -12],
];
function BossDeathImpact({ color }) {
  return <span className="boss-death-impact" style={{ '--boss-impact-color': color }} aria-hidden="true">
    <svg className="boss-impact-frame" viewBox="0 0 48 48" shapeRendering="crispEdges">
      <path fill="currentColor" d="M22 1h4v15h-4zM22 32h4v15h-4zM1 22h15v4H1zm31 0h15v4H32zM7 7h5v5H7zm5 5h5v5h-5zm19 19h5v5h-5zm5 5h5v5h-5zm0-29h5v5h-5zm-5 5h5v5h-5zM7 36h5v5H7zm5-5h5v5h-5z" />
      <path fill="#fff8ea" d="M21 17h6v4h4v6h-4v4h-6v-4h-4v-6h4z" />
    </svg>
    <span className="boss-death-dust">
      {deathParticlePaths.concat(deathParticlePaths.map(([x, y]) => [x / 2, -y * .62])).map(([x, y], index) => <i key={index} style={{
        '--piece-x': `${x * 2.6}px`, '--piece-y': `${y * 1.6}px`, '--piece-delay': `${(index % 5) * 24}ms`,
      }} />)}
    </span>
  </span>;
}
function EnemyDefeatEffects({ loot, bossColor }) {
  return <>
    {bossColor ? <BossDeathImpact color={bossColor} /> : <span className={`enemy-death-particles death-${loot.style}`} aria-hidden="true">
      {deathParticlePaths.map(([x, y], index) => <i key={x} style={{
        '--piece-x': `${x}px`, '--piece-y': `${y}px`, '--piece-delay': `${index * 22}ms`,
      }} />)}
    </span>}
    <span className="enemy-defeat-loot" role="status">
      {!!loot.gold && <span className="defeat-gold"><span className="gold-coin" aria-hidden="true" />+{loot.gold} gold</span>}
      {!!loot.gained && <span className="defeat-xp">+{loot.gained} XP</span>}
      {loot.junk && <span><ItemIcon item={loot.junk} />{loot.junk.name}</span>}
      {loot.egg && <span><EggIcon egg={loot.egg} />{eggName(loot.egg)}</span>}
    </span>
  </>;
}
function BattleEnemies({ game, setGame, locked, playingCard = null, guideTarget = false, hit = 0, settledHits = {}, replayDamage = null, shadow = false }) {
  const enemies = game.battleEnemies?.length ? game.battleEnemies : [{ ...readEnemy(game), defeatLoot: game.soloDefeatLoot }];
  const presentAtStart = useRef(new Set(enemies.flatMap((enemy, index) => enemy.enemyHealth > 0 ? [enemy.enemyAppearance?.id ?? index] : [])));
  return <section className={`battle-enemies ${enemies.length > 4 ? 'battle-crowd' : ''} ${enemies.length === 1 ? 'battle-single' : 'battle-group'}`} aria-label="Enemies">{enemies.map((enemy, index) => {
    const appearance = enemy.enemyAppearance || {}, alive = enemy.enemyHealth > 0;
    const passGuardian = appearance.area === 'cave' && appearance.type === 'golem' && appearance.elite;
    const selected = (game.targetEnemy || 0) === index;
    const acting = ['enemy', 'impact'].includes(game.phase) && (game.enemyTurnIndex || 0) === index;
    const move = caveEnemyMove(enemy.enemyMove, appearance);
    const impactId = caveMoveId(game.enemyMove);
    const casterImpact = acting && !game.result && game.enemyAttackLanded > 0 && goblinCavesAttackEffects[impactId]?.target === 'caster';
    const abilities = alive && bossByType[appearance.type]?.abilities;
    const tooltipId = abilities ? `boss-abilities-${index}` : undefined;
    const preview = previewEnemyHit(game, enemy, playingCard, index, hit, replayDamage);
    const diedBeforeHit = hit > 0 && previewEnemyHit(game, enemy, playingCard, index, hit - 1, replayDamage)?.health === 0;
    const enemyKey = appearance.id ?? index;
    const defeated = !alive || preview?.health === 0;
    const death = !alive && presentAtStart.current.has(enemyKey) ? enemy.defeatLoot : null;
    const bossDeathColor = death && (appearance.boss || passGuardian || bossByType[appearance.type])
      ? bossByType[appearance.type]?.color || '#dfbd86' : null;
    const underAttack = !!preview && !defeated;
    const showImpact = alive && !diedBeforeHit && playingCard && targetsEnemy(playingCard) && (selected || allEnemyRoles.has(playingCard.role));
    return <button key={appearance.id ?? index} data-enemy-index={index} className={`battle-enemy ${selected ? 'is-targeted' : ''} ${acting ? 'is-acting' : ''} ${!alive ? 'is-defeated' : ''} ${appearance.elite ? 'is-elite' : ''} ${appearance.boss || passGuardian ? 'is-route-boss' : ''}`} disabled={!alive || locked} aria-label={`${appearance.name || 'Enemy'}, level ${appearance.level || game.level}, ${enemy.enemyHealth} of ${enemy.enemyMaxHealth} health${selected ? ', selected target' : ''}`} aria-pressed={selected} aria-describedby={tooltipId} onClick={() => setGame(previous => selectTutorialTarget(previous, index))}>
      {guideTarget && alive && selected && <span className="tutorial-target-arrow" aria-hidden="true">▼</span>}
      {alive && <EnemyBattleLine type={appearance.type} />}
      <span className="target-marker">{defeated ? 'DEFEATED' : acting ? 'ACTING' : selected ? 'TARGET' : 'SELECT'}</span>
      <span className="battle-portrait enemy-portrait">
        {death && <EnemyDefeatEffects loot={death} bossColor={bossDeathColor} />}
        {casterImpact && <CaveMoveImpact key={`${impactId}-${game.enemyAttackLanded}`} id={impactId} />}
        {showImpact && <AttackHitEffects key={`${playingCard.id}-${hit}`} card={playingCard} hit={hit} shadow={shadow} fading={defeated && cardHits(playingCard) > 1} />}
        <span className={`enemy-death-pose ${alive ? '' : bossDeathColor ? 'boss-shattering' : death ? `enemy-dying death-${death.style}` : 'enemy-gone'}`}>
        <span className={`battle-enemy-motion ${acting && game.phase === 'enemy' && !enemy.stunTurns && !move?.guard && goblinCavesAttackEffects[caveMoveId(move)]?.target !== 'caster' ? 'enemy-attack-motion' : ''}`} aria-hidden="true">
          <span
            key={defeated ? 'defeated' : underAttack ? `${playingCard.id}-${hit}` : enemy.enemyHit || 0}
            className={`battle-enemy-reaction ${defeated && preview && !diedBeforeHit ? 'enemy-card-impact' : underAttack ? 'enemy-recoil-motion enemy-card-impact' : !defeated && enemy.enemyHit > 0 && settledHits[enemyKey] !== enemy.enemyHit ? 'enemy-hurt-motion' : ''}`}
            style={underAttack ? { animationDuration: `calc(${replayDamage !== null ? shadowCardHitInterval(playingCard) : hitInterval(hit, cardHits(playingCard))}ms * var(--fight-pace, 1))` } : undefined}
          >
            <span className="pixel-character npc-character enemy-character" style={{ '--boss-aura': passGuardian ? '#cbb082' : bossByType[appearance.type]?.color, '--enemy-color': enemyColors[appearance.type] || '#69b44b', '--npc-skin': enemyColors[appearance.type] || '#69b44b' }}>
              <EnemyFigure type={appearance.type} passGuardian={passGuardian} />
              {alive && <EnemyStatusEffects enemy={enemy} />}
              {acting && game.emberReturnDamage > 0 && <span className="ember-return-sprite" aria-hidden="true"><i /><i /><i /></span>}
            </span>
          </span>
        </span>
        </span>
      </span>
      <HealthBar label={`${appearance.name || 'Enemy'}${appearance.elite ? ' · Elite' : ''} · Lv ${appearance.level || game.level}`} health={preview ? preview.health : enemy.enemyHealth} enemy dangerous={(appearance.level || game.level) >= game.level + 2} hit={preview ? preview.hit : enemy.enemyHit} damage={preview ? preview.damage : enemy.enemyDamage} block={preview?.block ?? enemy.enemyBlock} suppressHit={preview ? !preview.damage : settledHits[enemyKey] === enemy.enemyHit} maxHealth={enemy.enemyMaxHealth || 100} />
      {alive && <span className="enemy-group-status">{enemy.stunTurns > 0 ? `Stunned · ${enemy.stunTurns}` : enemy.enemyPendingBlock ? 'Block next turn' : enemy.weakTurns > 0 ? `Weak · ${enemy.weakTurns}` : ''}{enemy.burn?.length ? ' 🔥' : ''}{enemy.poison?.length ? ' ☠' : ''}{enemy.bleed?.length ? ' · Bleeding' : ''}</span>}
      {alive && ['player', 'enemy', 'impact'].includes(game.phase) && (enemy.stunTurns > 0 ? <span className="group-intent">Skipping turn</span> : move && <span className={`card enemy-attack-card intent-card group-intent-card ${acting ? 'intent-spent' : ''} ${move.guard ? 'enemy-block-intent' : ''}`}><EnemyCard move={{ ...move, damage: Math.floor(move.damage * (enemy.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(game)) }} /></span>)}
      {abilities && <span className="boss-ability-tooltip" id={tooltipId} role="tooltip">
        {abilities.map(([name, description]) => <span key={name}><strong>{name}</strong> {description}</span>)}
      </span>}
    </button>;
  })}</section>;
}
const SAVE_KEY = 'grimdraw-save-v1';
const AUTOSAVE_KEY = 'grimdraw-autosave-v1';
function autosaveMilestoneState(game) {
  const ids = items => (items || []).map((item, index) => String(item?.instanceId ?? item?.id ?? `${item?.role || item?.name || item}-${index}`));
  return { rescueProgress: `${rockyRoom(game)}:${!!game.tutorial?.rescueBriefed}:${game.tutorial?.rescueLesson || ''}:${!!game.tutorial?.riftKey}`, routeProgress: game.route ? `${game.route.index}-${game.route.room}-${game.route.revealed}` : '', cardRemovalCount: game.cardRemovalCount || 0, cardRemovedThisVisit: !!game.cardRemovedThisVisit,
    soulreapGrowth: (game.cards || []).filter(card => card.role === 'soulreap' && card.soulreapBonus).map(card => `${card.id}:${card.soulreapBonus}`).join(','), discovered: (game.collectedCardRoles || []).length, cards: ids(game.cards), pets: ids(game.pets), eggs: ids(game.eggs), pendingPack: ids(game.pendingPack), pendingEggPack: ids(game.pendingEggPack), backpackCount: (game.backpack || []).length, chests: game.questProgress?.chests || 0, reward: game.reward, rewardStage: game.rewardStage, result: game.result };
}
function isAutosaveMilestone(previous, current) {
  if (!previous) return false;
  const acquired = key => current[key].some(id => !previous[key].includes(id));
  return ['cards', 'pets', 'eggs', 'pendingPack'].some(acquired)
    || (previous.pendingPack.length > 0 && previous.pendingPack.join('\0') !== current.pendingPack.join('\0'))
    || (previous.pendingEggPack.length > 0 && previous.pendingEggPack.join('\0') !== current.pendingEggPack.join('\0'))
    || current.discovered > previous.discovered
    || current.routeProgress !== previous.routeProgress || current.rescueProgress !== previous.rescueProgress
    || current.cardRemovalCount > previous.cardRemovalCount || current.cardRemovedThisVisit !== previous.cardRemovedThisVisit
    || current.soulreapGrowth !== previous.soulreapGrowth
    || current.backpackCount > previous.backpackCount
    || current.chests > previous.chests
    || (!!current.reward && current.reward !== previous.reward)
    || (previous.reward && (current.rewardStage !== previous.rewardStage || !current.reward))
    || (current.result !== previous.result && (!!current.result || !!previous.result));
}

const AUTO_OPTION_KEY = 'grimdraw-autosave-enabled';
function autosaveEnabledByDefault() { try { return localStorage.getItem(AUTO_OPTION_KEY) !== 'false'; } catch { return true; } }
const slotKey = slot => `grimdraw-manual-slot-${slot}-v1`;
const endedRunKey = runId => `grimdraw-ended-run-${runId}`;
function restoreRunState(saved, storage) {
  const runId = saved.game.runId || `legacy-${saved.savedAt || 0}`;
  let game = migrateRockyTutorial({ ...saved.game, runId });
  let ended;
  try { ended = JSON.parse(storage.getItem(endedRunKey(runId))); } catch { /* Older saves may have no run summary. */ }
  const activeArea = ['battle', 'encounter'].includes(saved.scene) ? game.enemyAppearance?.area : saved.scene;
  if (game.route && !game.route.shards) game = { ...game, route: { ...game.route, shards: routeShards(game.route) } };
  if (!game.route) {
    const route = createExpedition(activeArea);
    if (ROUTE_AREAS.includes(activeArea)) {
      route.revealed = 1;
      const area = game.worldAreas?.[activeArea] || { roster: saved.world?.enemies || [], defeatedUntil: {}, rosterVersion: 2 };
      if (area.roster.length) game = { ...game, worldAreas: { ...game.worldAreas, [activeArea]: { ...area, routeRoom: 1 } } };
    }
    game = { ...game, route };
  }
  if (ended?.victory) return { ...saved, game: { ...game, route: { ...game.route, won: true }, result: 'You win!', phase: 'finished', battleConcluded: true, victoryReport: ended.report } };
  if (ended || game.result === 'You lost!' || (saved.scene === 'battle' && game.health <= 0)) {
    return { ...saved, game: defeatPlayer({ ...game, deathReport: ended?.report || ended || game.deathReport }) };
  }
  if (activeArea === 'cave' && (game.tutorial.completed || !game.worldAreas?.cave?.tutorialRoom)) {
    return { ...saved, scene: 'base', position: 12, game: { ...newGame(game.level, game.cards, game.gold, game.backpack, game.crew, game), health: game.health }, world: { ...saved.world, enemies: [], chests: [] } };
  }
  if (activeArea === 'cave') saved = { ...saved, world: { ...saved.world, chests: [] } };
  if (activeArea === 'tower' && routeArea(game.route) !== 'tower') {
    return { ...saved, scene: 'base', position: 12, game: { ...newGame(game.level, game.cards, game.gold, game.backpack, game.crew, game), health: game.health }, world: { ...saved.world, enemies: [], chests: [] } };
  }
  if (activeArea && activeArea === routeArea(game.route) && game.worldAreas?.[activeArea]?.routeRoom === game.route.room && !game.route.won) {
    const chestArea = ensureRouteChest(game.route, game.chestAreas?.[activeArea]);
    return { ...saved, game: { ...game, chestAreas: { ...game.chestAreas, [activeArea]: chestArea } }, world: { ...saved.world, chests: chestArea.chests } };
  }
  return { ...saved, game };
}

function loadSave(key = SAVE_KEY) {
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    if (saved && saved.version === 1 && saved.game && Array.isArray(saved.game.cards) && Array.isArray(saved.game.hand) && Array.isArray(saved.game.draw) && Array.isArray(saved.game.discard) && ['base', ...ADVENTURE_AREAS, 'house', 'battle', 'encounter'].includes(saved.scene)) return restoreRunState(saved, localStorage);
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
    {reveal.done && <><p>Added to your pet collection.</p><button type="button" className="reward-claim-button" onClick={close}>Continue</button></>}
  </section></div>;
}
function EggPackReveal({ eggs, pendingIds = [], saleAnimation = null, onSaleAnimationEnd = () => {}, collect = () => {}, sellRemaining = () => {}, close = () => {}, initialFrame = 0 }) {
  const [frame, setFrame] = useState(initialFrame);
  useEffect(() => { if (frame >= 22) return; const timer = setTimeout(() => setFrame(value => value + 1), 55); return () => clearTimeout(timer); }, [frame]);
  const complete = frame >= 22;
  const cards = eggs.map((egg, index) => {
    const pending = pendingIds.includes(egg.id);
    const saleIndex = saleAnimation?.eggs.findIndex(item => item.id === egg.id) ?? -1;
    const selling = saleIndex >= 0 && saleIndex === saleAnimation.index;
    const resolved = complete && !pending && !selling;
    const shown = complete ? egg : eggTiers[(frame + index) % eggTiers.length];
    if (saleIndex >= 0 && saleIndex < saleAnimation.index) {
      return <div className="pack-choice pack-choice-placeholder" key={egg.id} aria-hidden="true">
        <div className="card deck-card pack-card" />
      </div>;
    }
    return <div key={egg.id} className={`pack-choice ${resolved ? 'pack-choice-collected' : ''} ${selling ? 'pack-choice-selling' : ''}`}
      aria-hidden={resolved || undefined} style={{ '--reward-delay': `${index * 65}ms` }}>
      {selling && <span className="pack-sale-gold" role="status">+{eggSalePrice(egg)} gold</span>}
      <button type="button" className={`card deck-card pack-card egg-pack-card rarity-${normalizeEgg(shown) || 'common'}`}
        disabled={!complete || !pending || !!saleAnimation} aria-label={complete ? `Collect ${eggName(egg)}` : 'Summoning egg'}
        onClick={() => collect(egg.id)}
        onAnimationEnd={event => {
          if (selling && event.target === event.currentTarget && event.animationName === 'pack-card-sold') onSaleAnimationEnd(egg.id);
        }}>
        <span className="card-title">{complete ? eggName(egg) : '?'}</span>
        <span className="card-art"><EggIcon egg={shown} /></span>
      </button>
    </div>;
  });
  const saleValue = eggs.reduce((sum, egg) => sum + (pendingIds.includes(egg.id) ? eggSalePrice(egg) : 0), 0);
  return <CardRewardStage label="Egg pack reveal" className="egg-pack-reveal" complete={complete} cards={cards}
    title={saleAnimation ? 'Selling eggs…' : complete ? 'Choose your eggs' : 'Opening egg pack…'}
    hint={complete ? saleAnimation ? 'Selling remaining eggs…' : 'Click an egg to keep it.' : null}>
    {complete && !saleAnimation && <footer className="card-reward-actions">
      <button type="button" className="pack-next-arrow" aria-label={pendingIds.length ? 'Sell remaining eggs and leave' : 'Leave egg pack'}
        onClick={pendingIds.length ? sellRemaining : close}>{pendingIds.length ? `Sell remaining · ${saleValue} gold →` : 'Continue →'}</button>
    </footer>}
  </CardRewardStage>;
}
function CropIcon({ item }) { return <svg className="crop-icon" viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#456b3e" d="M7 1h2v4h2V3h2v3h-2v1H8V5H6V3H4v2h2v2h1z"/><path fill="#3d3025" d="M4 6h8v2h1v5h-2v2H5v-2H3V8h1z"/><path fill={item.color} d="M5 7h6v1h1v4h-2v2H6v-2H4V8h1z"/><path fill="#ffe6a0" d="M5 8h2v1H5z"/></svg>; }
function ItemIcon({ item }) {
  if (item.kind === 'crop') return <CropIcon item={item} />;
  if (item.kind === 'gear') return <GearIcon item={item} />;
  if (orePalettes[item.id]) return <OreIcon type={item.id} />;
  return <PixelGlyph symbol={item.icon} />;
}
function ChestReward({ reward, onFinish }) {
  const ore = junkCatalog.find(item => item.id === reward.ore);
  return <div className="chest-reward" role="status" aria-label={[`${reward.gold} gold`, reward.egg && eggName(reward.egg), ore?.name].filter(Boolean).join(', ')} onAnimationEnd={event => { if (event.target === event.currentTarget) onFinish(); }}>
    <span className="chest-reward-entry chest-reward-gold"><span className="gold-coin" aria-hidden="true" /><strong>+{reward.gold} gold</strong></span>
    {reward.egg && <span className="chest-reward-entry chest-reward-item"><EggIcon egg={reward.egg} /><strong>{eggName(reward.egg)}</strong></span>}
    {ore && <span className="chest-reward-entry chest-reward-item"><OreIcon type={ore.id} /><strong>{ore.name}</strong></span>}
  </div>;
}
function InteractionPrompt({ visible, className, onClick, keyName, label, children }) {
  return <button className={`${className} interaction-prompt ${visible ? 'is-visible' : ''}`} disabled={!visible} tabIndex={visible ? 0 : -1}
    aria-hidden={!visible} aria-label={label} onClick={onClick}><span className="prompt-key">{keyName}</span>{children && <><span className="prompt-divider"> · </span>{children}</>}</button>;
}
function NpcPrompt({ visible, name, label, keyName, onClick }) {
  const labels = {
    [residentNames.Merchant.toUpperCase()]: ['Merchant', 'npc-title-merchant'],
    [residentNames.Upgrade.toUpperCase()]: ['Upgrader', 'npc-title-upgrade'],
    [residentNames.Blacksmith.toUpperCase()]: ['Blacksmith', 'npc-title-smith'],
    [residentNames.Pets.toUpperCase()]: ['Petkeeper', 'npc-title-pet'],
  };
  return <>{labels[name] && <span className={`npc-job interaction-label ${visible ? 'is-visible' : ''} ${labels[name][1]}`}>{labels[name][0]}</span>}<span className={`npc-label interaction-label ${visible ? 'is-visible' : ''}`} aria-hidden={!visible}>{name}</span><InteractionPrompt visible={visible} className="npc-prompt" keyName={keyName} onClick={onClick}>{label}</InteractionPrompt></>;
}
const dialogueHighlights = /(A\s*\/\s*D|Shift|Space|ARROW(?:LEFT|RIGHT|UP|DOWN)|free|heal to full|good luck|\b[WSDETF]\b|\b(?:deck|cards?|merchant|campfire|slash|controls?|energy|block|enemy intent|battle|explore|attack|attacks|trade|equipment|eggs?|companion|upgrade|stronger|settings|save|load|autosave|slots?|chests?|pets?)\b)/g;
const DialogueAudio = createContext(null);
function useDialogueTyping(message, length, setLength, spoken = true) {
  const { setTimeout, clearTimeout } = useContext(PlayTimers);
  const playSound = useContext(DialogueAudio);
  useEffect(() => {
    if (length >= message.length) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { setLength(message.length); return; }
    const timer = setTimeout(() => {
      setLength(length + 1);
      if (spoken && /\S/.test(message[length]) && (!length || /\s/.test(message[length - 1]))) playSound?.('dialogueWord');
    }, 24);
    return () => clearTimeout(timer);
  }, [message, length, setLength, spoken, playSound]);
}
function NpcSpeechBubble({ text, className }) {
  const [length, setLength] = useState(0);
  useDialogueTyping(text, length, setLength);
  return <span className={className} aria-label={text}>{text.slice(0, length)}</span>;
}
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
function getTutorialStep({ game, scene, showDeck = false, menu = null, controls = defaultControls, phone = false }) {
  const t = game.tutorial || {};
  if (t.skipped || t.overviewSeen || t.completed || t.briefingPending) return null;
  if (!t.deckOpened) return { id: 'deck-open', message: 'Let’s take a look at your cards. Open your deck to see what you can use.' };
  if (!t.deckClosed && !t.merchant) return { id: 'deck-close', message: showDeck ? 'These cards will help you attack and block in battle. Close your deck when you are ready.' : 'Let me show you your cards. Open your deck, then close it when you are ready.' };
  if (!t.merchant) return { id: 'merchant', message: phone ? 'I have cards you can buy for gold. Use the arrows to walk over, then tap Shop.' : `I have cards you can buy for gold. Come take a look! Walk with ${keyLabel(controls.a)} / ${keyLabel(controls.d)}, hold ${keyLabel(controls.shift)} to sprint, and press ${keyLabel(controls.e)} near me.` };
  if (!t.bought) return { id: 'buy', message: 'Take my Slash card for free. It will help you in a fight.' };
  if (menu === 'Merchant') return { id: 'shop-close', message: 'Good choice! Close my shop when you are ready to head out.' };
  if (!t.rescueBriefed) return { id: 'rescue-briefing', message: phone ? 'Tap Talk beside Pavel to ask about his missing friends.' : 'Talk to Pavel about his missing friends. Press T beside him.' };
  if (scene === 'base') return { id: 'explore', message: 'Head left into Rocky Pass to rescue Hal, Axel, and Tilly.' };
  if (game.result === 'You win!') return { id: 'rewards', message: 'The way is clear. Continue through Rocky Pass.' };
  if (scene === 'cave' && !t.played && !roomCleared(game.worldAreas?.cave)) return { id: 'enemy', message: 'Approach the enemy to start your first fight.' };
  if (scene === 'battle' && !t.played) return { id: 'play', message: 'Try playing a card. The number in its corner is how much energy it costs.' };
  return null;
}
function AudioStartPrompt({ onClose, onKeepOff, onEnable }) {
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
  return <aside className={`audio-start-prompt ${fading ? 'audio-prompt-fading' : ''}`} aria-label="Audio preference" onPointerEnter={() => setPaused(true)} onPointerLeave={event => setPaused(event.currentTarget.contains(document.activeElement))} onFocus={() => setPaused(true)} onBlur={event => { if (!event.currentTarget.contains(event.relatedTarget) && !event.currentTarget.matches(':hover')) setPaused(false); }}><p>Audio is off by default. Turn it on?</p><button onClick={onKeepOff}>Keep off</button><button onClick={onEnable}>Turn on</button></aside>;
}
const debugGrantLabels = { card: 'Get Card', egg: 'Get Eggs', armor: 'Get Armor', relic: 'Get Relics' };

function DebugTesting({ game, setGame, openPicker }) {
  const [amount, setAmount] = useState('100');
  const value = Number(amount);
  const validAmount = Number.isSafeInteger(value) && value > 0 && value <= 1_000_000;
  function adjust(resource, direction) {
    if (!validAmount) return;
    const delta = value * direction;
    setGame(previous => {
      if (resource === 'gold') return { ...previous, gold: Math.max(0, previous.gold + delta) };
      if (delta < 0) return { ...previous, xp: Math.max(0, previous.xp + delta) };
      const { skillPointsGained, ...progress } = playerXpProgress(previous, delta);
      return { ...previous, ...progress };
    });
  }
  return <section className="debug-testing setting-row" aria-labelledby="debug-testing-title">
    <h3 id="debug-testing-title">Testing tools</h3>
    <label htmlFor="debug-amount">Amount</label>
    <input id="debug-amount" type="number" min="1" max="1000000" step="1" value={amount}
      onChange={event => setAmount(event.target.value)} />
    <div className="debug-resource-controls">
      <button className="theme-toggle" type="button" disabled={!validAmount} onClick={() => adjust('gold', 1)}>+ Gold</button>
      <button className="theme-toggle" type="button" disabled={!validAmount} onClick={() => adjust('gold', -1)}>− Gold</button>
      <button className="theme-toggle" type="button" disabled={!validAmount} onClick={() => adjust('xp', 1)}>+ XP</button>
      <button className="theme-toggle" type="button" disabled={!validAmount} onClick={() => adjust('xp', -1)}>− XP</button>
    </div>
    <output className="debug-resource-totals" aria-live="polite">
      {game.gold} gold · {game.xp} / {xpNeeded(game.level)} XP · Lv {game.level}
    </output>
    <div className="debug-grant-controls">
      {Object.entries(debugGrantLabels).map(([category, label]) => <button key={category} type="button"
        className="theme-toggle" onClick={() => openPicker(category)}>{label}</button>)}
      <button type="button" className="theme-toggle" disabled={!!game.pendingChestCards?.length}
        onClick={() => openPicker('room')}>Go to Room</button>
    </div>
  </section>;
}
function DebugRoomPicker({ onChoose, onClose }) {
  const [area, setArea] = useState(ROUTE_AREAS[0]);
  const [room, setRoom] = useState(1);
  const count = area === 'cave' ? rockyRescues.length : area === 'base' ? 1 : routeRoomCount(area);
  const roomLabel = area === 'tower' ? 'Floor' : 'Room';
  return <div className="inventory-picker-backdrop debug-grant-backdrop" onClick={onClose}>
    <form className="inventory-picker-panel debug-grant-picker debug-room-picker" role="dialog" aria-modal="true"
      aria-labelledby="debug-room-title" onClick={event => event.stopPropagation()}
      onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}
      onSubmit={event => { event.preventDefault(); onChoose(area, room); }}>
      <div className="modal-heading">
        <h2 id="debug-room-title">Go to Room</h2>
        <button type="button" className="close-button" onClick={onClose} aria-label="Close room picker">×</button>
      </div>
      <label>Area
        <select autoFocus value={area} className="theme-toggle" onChange={event => { setArea(event.target.value); setRoom(1); }}>
          {['base', 'cave', ...ROUTE_AREAS, 'tower'].map(id => <option key={id} value={id}>{AREA_NAMES[id]}</option>)}
        </select>
      </label>
      {area !== 'base' && <label>{roomLabel}
        <select value={room} className="theme-toggle" onChange={event => setRoom(Number(event.target.value))}>
          {Array.from({ length: count }, (_, index) => <option key={index} value={index + 1}>
            {roomLabel} {index + 1}{index === AREA_ROOMS - 1 && ROUTE_AREAS.includes(area) ? ' · Boss' : ''}
          </option>)}
        </select>
      </label>}
      {area !== 'base' && <p>Starts the selected room with fresh enemies and chests.</p>}
      <button type="submit" className="theme-toggle">Travel</button>
    </form>
  </div>;
}
function DebugGrantPicker({ category, game, onChoose, onClose }) {
  const [search, setSearch] = useState('');
  const cards = category === 'card';
  const eggs = category === 'egg';
  const items = cards ? cardCollectionCatalog() : eggs ? eggCatalog
    : gearCatalog.filter(item => (item.slot === 'Relic') === (category === 'relic'));
  const query = search.trim().toLowerCase();
  const options = items.filter(item => (cards ? cardInfo[item.role].name : item.name).toLowerCase().includes(query));
  return <div className="inventory-picker-backdrop debug-grant-backdrop" onClick={onClose}>
    <section className={`inventory-picker-panel debug-grant-picker ${cards ? 'debug-card-picker' : ''}`} role="dialog"
      aria-modal="true" aria-labelledby="debug-picker-title" onClick={event => event.stopPropagation()}
      onKeyDown={event => { if (event.key === 'Escape') { event.stopPropagation(); onClose(); } }}>
      <div className="modal-heading">
        <h2 id="debug-picker-title">{debugGrantLabels[category]}</h2>
        <button type="button" className="close-button" aria-label="Close item picker" onClick={onClose} autoFocus={!cards}>×</button>
      </div>
      {cards && <input type="search" aria-label="Search cards" placeholder="Search cards" autoFocus
        value={search} onChange={event => setSearch(event.target.value)} />}
      <div className="debug-grant-grid">
        {options.map(item => {
          const owned = !cards && !eggs && game.ownedGear.includes(item.id);
          const name = cards ? cardInfo[item.role].name : item.name;
          return <button key={item.id ?? item.role} type="button" disabled={owned}
            className="inventory-picker-item" onClick={() => onChoose(item)}>
            {cards ? <span className="debug-card-art"><CardArtwork role={item.role} /></span> : eggs ? <EggIcon egg={item.id} /> : <GearIcon item={item} />}
            <span><strong>{name}</strong>{cards ? <small>{cardRarity(item)}</small> : owned && <small>Already owned</small>}</span>
          </button>;
        })}
      </div>
      {!options.length && <p>No matching cards.</p>}
    </section>
  </div>;
}
function SaveSlotRow({ slot, save, mode, confirm, onPrimary, onDelete, onConfirm, onCancel }) {
  const automatic = slot === 'auto';
  const title = automatic ? 'Autosave' : `Slot ${slot}`;
  const area = save && (AREA_NAMES[save.scene] || AREA_NAMES[save.game.enemyAppearance?.area] ||
    (save.scene === 'house' ? 'Home Base' : save.scene));
  const timestamp = save && (Number.isFinite(save.savedAt) ? new Date(save.savedAt).toLocaleString() : 'Previous save');
  const preview = /^data:image\/(?:webp|png|jpeg);base64,[A-Za-z0-9+/=]+$/.test(save?.preview || '') ? save.preview : null;
  return <div className={`save-slot ${automatic ? 'autosave-slot' : ''} ${preview ? 'has-preview' : ''}`}
    style={preview ? { backgroundImage: `linear-gradient(90deg, #191822ed 0%, #191822b5 45%, #19182252 100%), url("${preview}")` } : undefined}>
    <div className="slot-details">
      <strong>{title}</strong>
      <span>{save ? `Level ${save.game.level} · ${save.game.gold} gold · ${area}` : 'Empty'}</span>
      <small>{timestamp || (automatic ? 'Saves automatically' : '')}</small>
    </div>
    <div className="slot-actions">
      {automatic && mode === 'save' ? <span className="autosave-automatic">Automatic</span>
        : <button className="theme-toggle" disabled={mode === 'load' && !save} onClick={onPrimary}>{mode === 'save' ? 'Save' : 'Load'}</button>}
      {save && <button className="slot-delete" onClick={onDelete}>Delete</button>}
    </div>
    {confirm && <div className="slot-confirm" role="alert">
      <span>{confirm === 'overwrite' ? `Replace the save in slot ${slot}?`
        : automatic ? 'Delete autosave?' : `Delete the save in slot ${slot}?`}</span>
      <button onClick={onConfirm}>Confirm</button><button onClick={onCancel}>Cancel</button>
    </div>}
  </div>;
}
function PortfolioLogo() {
  return <a className="menu-portfolio-logo" href="https://anthony-bekhet.vercel.app/" aria-label="Anthony Bekhet’s portfolio">
    <svg viewBox="0 0 80 45" width="59" height="33" aria-hidden="true">
      <path fill="#f0f0ee" fillRule="evenodd" d="M2 21c2-6 7-9 14-9 8 0 13 5 13 12v11c0 2 1 3 3 3v6h-4c-3 0-5-1-6-4-3 3-6 5-11 5C4 45 0 41 0 35c0-6 5-10 12-10h9v-1c0-3-2-5-6-5-3 0-5 1-6 4zm19 10h-8c-3 0-5 1-5 4 0 2 2 3 5 3 4 0 8-3 8-7zM33 0h9v16c2-3 5-4 9-4 9 0 15 7 15 16 0 10-6 17-15 17-4 0-7-2-10-5v4h-8zm17 20c-5 0-8 3-8 8 0 6 3 9 8 9 4 0 8-3 8-9 0-5-4-8-8-8z" />
      <circle cx="73" cy="38.5" r="6.2" fill="#aebfa8" />
    </svg>
  </a>;
}

function MainMenuControls({ page, setPage, hasSave, startNewGame, continueGame, openSlots, openOptions }) {
  if (page === 'play') return <div className="start-buttons" aria-label="Play menu"><button onClick={startNewGame}>New Game</button><button disabled={!hasSave} onClick={continueGame}>Continue Game</button><button onClick={() => openSlots('load')}>Load Game</button><button onClick={() => setPage('main')}>Back</button></div>;
  if (page === 'credits') return <div className="start-buttons credits-content" aria-label="Credits"><p>Created by Anthony Bekhet</p><a className="start-link" href="https://github.com/Antoni101/PortfolioWebsite" target="_blank" rel="noopener noreferrer">Portfolio</a><button onClick={() => setPage('main')}>Back</button></div>;
  return <div className="start-buttons" aria-label="Main menu options"><button onClick={() => setPage('play')}>Play</button><button onClick={openOptions}>Options</button><button onClick={() => setPage('credits')}>Credits</button></div>;
}
const shortChangelogDate = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' });
const fullChangelogDate = new Intl.DateTimeFormat('en', { dateStyle: 'long', timeZone: 'UTC' });

function Changelog({ onClose }) {
  const scrollArea = useRef(null);
  const [activeDay, setActiveDay] = useState(changelogDays[0].date);

  function jumpToDay(date) {
    const scroller = scrollArea.current;
    const section = scroller.querySelector(`#changes-${date}`);
    scroller.scrollTo({ top: section.offsetTop });
  }

  function updateActiveDay(event) {
    const scroller = event.currentTarget;
    const sections = [...scroller.children];
    const visibleDay = sections.findLast(section => section.offsetTop <= scroller.scrollTop + 1);
    if (visibleDay) setActiveDay(visibleDay.dataset.date);
  }

  return <div className="changelog-backdrop" onClick={onClose}>
    <section className="changelog-panel" role="dialog" aria-modal="true" aria-labelledby="changelog-title"
      onClick={event => event.stopPropagation()}>
      <header className="changelog-header">
        <div className="changelog-heading">
          <h2 id="changelog-title">Changelog</h2>
          <button className="close-button" type="button" aria-label="Close changelog" onClick={onClose}>×</button>
        </div>
        <nav className="changelog-days" aria-label="Jump to a changelog day">
          {changelogDays.map(({ date, approximate }) => (
            <button key={date} type="button" aria-controls={`changes-${date}`}
              aria-current={date === activeDay ? 'date' : undefined}
              aria-label={`${approximate ? 'Around ' : ''}${fullChangelogDate.format(new Date(date))}`}
              onClick={() => jumpToDay(date)}>
              <time dateTime={date}>{shortChangelogDate.format(new Date(date))}</time>
            </button>
          ))}
        </nav>
      </header>
      <div className="changelog-content" ref={scrollArea} onScroll={updateActiveDay} tabIndex={0} aria-label="Daily changes">
        {changelogDays.map(({ date, approximate, major, patches }) => (
          <section className="changelog-day" id={`changes-${date}`} data-date={date} key={date}>
            <h3>{approximate && 'Around '}<time dateTime={date}>{fullChangelogDate.format(new Date(date))}</time></h3>
            {!!major.length && <><h4>Major changes</h4><ul className="changelog-major">
              {major.map(change => <li key={change}>{change}</li>)}
            </ul></>}
            {!!patches.length && <><h4>Fixes and tweaks</h4><ul className="changelog-patches">
              {patches.map(change => <li key={change}>{change}</li>)}
            </ul></>}
          </section>
        ))}
      </div>
    </section>
  </div>;
}

function GuideDialogue({ message, inBattle, aboveDialogue = false, onContinue, canContinue = false }) {
  const [length, setLength] = useState(0);
  useDialogueTyping(message, length, setLength);
  useEffect(() => {
    function handleClick(event) {
      if (event.target.closest?.('.phone-rotate-backdrop')) return;
      if (length < message.length) { setLength(message.length); return; }
      if (canContinue) onContinue?.();
    }
    window.addEventListener('click', handleClick);
    return () => window.removeEventListener('click', handleClick);
  }, [length, message, canContinue, onContinue]);
  return <aside className={`guide-dialogue ${inBattle ? 'guide-battle' : ''} ${aboveDialogue ? 'guide-above-dialogue' : ''}`} aria-label="Guide dialogue">
    <ResidentPortrait name="Pavel" /><div className="guide-heading"><strong>PAVEL</strong></div>
    <p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p>
    <span className="screen-reader-only" aria-live="polite">{message}</span>
    <span className="guide-continue">{length < message.length ? 'Click to show text' : canContinue ? 'Click anywhere to continue' : 'Complete this step to continue'}</span>
  </aside>;
}
const rockyBattleLessons = [
  { target: '.battle-energy', line: 'That lightning number is your energy. Each card spends the amount in its top corner. Energy refills next turn.', clear: 'Nice work. A cheap card can leave you enough energy for a second move. Let’s find Hal.' },
  { target: '.group-intent-card', line: 'Look at the card beneath each enemy. It shows what they plan to do next. If a big hit is coming, save some energy for Block.', clear: 'Reading their plans gave you the edge. Axel should be just ahead.' },
  { target: '.battle-enemy .health-heading', line: 'The level beside each enemy’s name tells you how strong it is. Focus one down first so you have fewer attacks to deal with.', clear: 'That was the last guard. Get Tilly out, then meet me back at camp. There’s something you need to know.' },
];
function RockyBattleGuide({ lesson, cleared, onContinue }) {
  const marker = useRef(null);
  useLayoutEffect(() => {
    if (cleared) return;
    const update = () => {
      const node = marker.current;
      const main = node?.closest('main');
      const target = main?.querySelector(lesson.target);
      if (!target) return;
      const frame = main.getBoundingClientRect();
      const spot = target.getBoundingClientRect();
      node.style.left = ((spot.left + spot.width / 2 - frame.left) / frame.width * 100) + '%';
      node.style.top = ((spot.top - frame.top) / frame.height * 100) + '%';
    };
    update();
    window.addEventListener('resize', update);
    return () => window.removeEventListener('resize', update);
  }, [cleared, lesson]);
  return <>
    {!cleared && <span className="rocky-lesson-arrow" ref={marker} aria-hidden="true">▼</span>}
    <GuideDialogue message={cleared ? lesson.clear : lesson.line} inBattle canContinue onContinue={onContinue} />
  </>;
}

const expeditionSlides = [
  { id: 'sun', title: 'The Shadow Stole the Light', sound: 'finishingImpact',
    line: 'Kage, the First Shadow, broke the sun into pieces and hid them across the land. That’s why the light hasn’t come back.' },
  { id: 'camp', title: 'The campfire', sound: 'enterArea',
    line: 'You woke up here at the fire. Hal, Axel, and Tilly survived the fall of the light too. We’ve kept the fire lit, but we can’t hold the darkness back forever. Camp is where you can heal, trade, and prepare.' },
  { id: 'rooms', title: 'Areas and rooms', sound: 'enterArea',
    line: 'The Goblin Caves, Desert, Frozen Peaks, and Whispering Forest each have three rooms. Clear the enemies, then look for a chest and the way onward. The third room is where the boss waits.' },
  { id: 'shards', title: 'Four guarded shards', sound: 'chest',
    line: 'Each area boss guards a shard of the sun. Beat all four bosses and collect their shards. Together they open the Tower.' },
  { id: 'life', title: 'One life', sound: 'shieldBreak',
    line: 'You get one life on each expedition. If you fall, the Shadow resets the world and you start a new run. Come back to the campfire if you need to recover.' },
  { id: 'tower', title: 'The Tower', sound: 'levelUp',
    line: 'Climb the Tower and defeat Kage at its summit. Bring all that light back to the world. That’s why we’ve kept the fire burning.' },
  { id: 'key', title: 'The Rift Key', sound: 'chest',
    line: 'Here. Take my Rift Key. Once you clear a room and open its chest, use the key at the doorway to return to camp. The eastern gate is yours to cross.' },
];
function BriefingArt({ scene }) {
  return <div className={`briefing-art briefing-${scene}`} aria-hidden="true">
    {scene === 'sun' && <><i className="story-sun" />{Array.from({ length: 8 }, (_, i) => <i key={i} className="story-shard" style={{ '--angle': `${i * 45}deg` }} />)}</>}
    {scene === 'camp' && <><i className="story-tent" /><i className="story-fire" /><i className="story-fire-core" /></>}
    {scene === 'rooms' && ['field', 'desert', 'peaks', 'forest'].map(area => <div className="story-area" key={area} style={{ backgroundImage: `url(${areaImages[area]})` }}><span>{AREA_NAMES[area]}</span><i /><i /><i /><b className="story-chest" /></div>)}
    {scene === 'shards' && Object.values(expeditionBosses).map(boss => <div className="story-boss" key={boss.type} style={{ '--story-accent': boss.color }}>{boss.baseFigure
      ? <span className="story-boss-figure"><span className="pixel-character npc-character enemy-character"><EnemyFigure type={boss.type} /></span></span>
      : <CombatSprite {...boss} className="story-boss-sprite" />}<i /></div>)}
    {scene === 'life' && <><i className="story-heart" /><i className="story-shadow" /></>}
    {scene === 'tower' && <><i className="story-tower" /><i className="story-beacon" /></>}
    {scene === 'key' && <><i className="story-rift" /><i className="story-key" /></>}
  </div>;
}
function ExpeditionBriefing({ playSound, onFinish }) {
  const [page, setPage] = useState(0);
  const [length, setLength] = useState(0);
  const slide = expeditionSlides[page];
  const last = page === expeditionSlides.length - 1;
  useDialogueTyping(slide.line, length, setLength);
  useEffect(() => { playSound(slide.sound); }, [slide, playSound]);
  function advance() {
    if (length < slide.line.length) { setLength(slide.line.length); return; }
    if (last) { onFinish(); return; }
    setPage(page + 1); setLength(0);
  }
  return <div className="victory-backdrop expedition-briefing-backdrop">
    <section className="expedition-briefing" role="dialog" aria-modal="true" aria-labelledby="briefing-title">
      <header><ResidentPortrait name="Pavel" /><div><strong>Pavel</strong><h2 id="briefing-title">{slide.title}</h2></div></header>
      <BriefingArt key={slide.id} scene={slide.id} />
      <p aria-hidden="true"><HighlightedDialogue text={slide.line} length={length} /></p>
      <span className="screen-reader-only">{slide.line}</span>
      <footer><span>{page + 1} / {expeditionSlides.length}</span><button type="button" onClick={advance} autoFocus>
        {length < slide.line.length ? 'Show text' : last ? 'Take the Rift Key' : 'Continue'}
      </button></footer>
    </section>
  </div>;
}
const bossAbilityLabels = {
  freeze: 'Card frozen', slam: 'Glacial Slam', summon: 'Royal Call', sacrifice: 'Royal Sacrifice',
  curse: 'Pharaoh’s Curse', howl: 'Lunar Claw', fang: 'Moon Fang', pack: 'Moon Wolf summons its pack',
};
function BossAbilityVisual({ type }) {
  return <div className={`boss-ability boss-ability-${type}`} role="status">
    <span className="screen-reader-only">{bossAbilityLabels[type]}</span>
    {Array.from({ length: type === 'pack' ? 6 : 10 }, (_, index) => <i key={index}
      style={{ '--particle': index, '--angle': `${index * 36}deg` }} />)}
  </div>;
}
const merchantTips = [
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
function pickMerchantTip(previous, random = Math.random) {
  const options = merchantTips.map((_, index) => index).filter(index => index !== previous);
  return options[Math.min(options.length - 1, Math.floor(random() * options.length))];
}
function useDialogueSurface(advance, enabled = true) {
  const surface = useRef(null);
  useEffect(() => {
    if (!enabled) return;
    const stage = surface.current?.closest('main');
    if (!stage) return;
    function handleOutsideClick(event) {
      if (stage.inert || stage.contains(event.target)) return;
      event.preventDefault();
      event.stopPropagation();
      advance();
    }
    window.addEventListener('click', handleOutsideClick, true);
    return () => window.removeEventListener('click', handleOutsideClick, true);
  }, [advance, enabled]);
  return surface;
}
function MerchantDialogue({ game, lastTip = null, onClose, onFinish }) {
  const [page, setPage] = useState(0);
  const [tipIndex] = useState(() => pickMerchantTip(lastTip));
  const news = merchantNewsKind(game), hasNews = !!news;
  const name = game.character?.name || 'bro';
  const messages = hasNews ? [
    `Hal, Axel, and Tilly went into Rocky Pass and never came back, ${name}. Please find them and bring them home.`,
    'The pass is west of camp. Clear each room and speak to whoever you find. I’ll open the eastern gate once all three are safe.',
  ] : [merchantTips[tipIndex]];
  const message = messages[page] || messages[0];
  const [length, setLength] = useState(0);
  useDialogueTyping(message, length, setLength);
  function advance() {
    if (length < message.length) { setLength(message.length); return; }
    if (page + 1 < messages.length) { setLength(0); setPage(page + 1); } else onFinish(news, hasNews ? null : tipIndex);
  }
  const surface = useDialogueSurface(advance);
  return <div className="ren-dialogue-backdrop" onClick={advance} ref={surface}><section className="guide-dialogue ren-dialogue-panel" role="dialog" aria-modal="true" aria-label="Talk with Pavel"><ResidentPortrait name="Pavel" /><div className="guide-heading"><strong>PAVEL</strong><button onClick={event => { event.stopPropagation(); onClose(hasNews ? null : tipIndex); }} aria-label="Close conversation">×</button></div><p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p><span className="screen-reader-only" aria-live="polite">{message}</span><button className="guide-continue ren-dialogue-next" type="button">{length < message.length ? 'Show text' : page + 1 < messages.length ? 'Next' : 'Close'}</button></section></div>;
}
function NpcDialogue({ name, message, onClose, onAdvance = onClose, actionLabel, actionDisabled, onAction }) {
  const [length, setLength] = useState(0);
  useDialogueTyping(message, length, setLength);
  function advance() { if (length < message.length) setLength(message.length); else onAdvance(); }
  const surface = useDialogueSurface(advance);
  return <div className="ren-dialogue-backdrop" onClick={advance} ref={surface}><section className="guide-dialogue ren-dialogue-panel" role="dialog" aria-modal="true" aria-label={`${name} dialogue`}><ResidentPortrait name={name} /><div className="guide-heading"><strong>{name.toUpperCase()}</strong><button onClick={event => { event.stopPropagation(); onClose(); }} aria-label="Close conversation">×</button></div><p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p><span className="screen-reader-only" aria-live="polite">{message}</span>{actionLabel && length >= message.length ? <button className="guide-continue ren-dialogue-next" disabled={actionDisabled} onClick={event => { event.stopPropagation(); onAction(); }}>{actionLabel}</button> : <button className="guide-continue ren-dialogue-next" type="button">{length < message.length ? 'Show text' : 'Close'}</button>}</section></div>;
}
const npcIntroductions = {
  Upgrade: { name: 'Hal', lines: ['Hello! I’m Hal, the camp’s upgrader.', 'Bring me cards and gold, and I can make those cards stronger.', 'I can also expand your inventory and equipment slots. Come see me whenever you are ready.'] },
  Blacksmith: { name: 'Axel', lines: ['I’m Axel, the blacksmith. Glad to meet you.', 'I craft armor from ores, or you can buy equipment outright with gold.', 'I also stock relics and buy ores. Stop by when you need better protection.'] },
  Pets: { name: 'Tilly', lines: ['Hello! I’m Tilly. I look after the pets and eggs around here.', 'You can buy eggs from me, hatch them from your inventory, and bring your pets into battle.', 'Once your pets are adults, I can help them breed. Come see me when you are ready.'] },
};
const campTalkLines = {
  Hal: [
    'I keep a pile of worn-out cards for testing. Pavel calls it clutter. I call it research.',
    'If you reach for the same card every fight, that’s the one I’d upgrade first.',
    'A crowded deck reminds me of my workbench. The tool you need is always at the bottom.',
    'I tried labeling my shelves by rarity. Now I spend half the day looking for the labels.',
    'Leave a few empty slots before you set out. I like a tidy bag, especially when it comes back full of ore.',
  ],
  Axel: [
    'I listen for the ring when I tap a new plate. A dull note means it goes back on the anvil.',
    'Copper is forgiving. Iron makes you learn patience whether you wanted the lesson or not.',
    'Tilly’s pets like the heat from the forge. I keep a cold corner clear for their eggs.',
    'I put a shallow lip on my shoulder plates. It keeps the edge from catching when you swing.',
    'That first hammer of mine is still by the tent. The handle’s been replaced so often it hardly knows me.',
  ],
  Tilly: [
    'A new hatchling learns the sound of your footsteps before it learns its own name.',
    'I keep a tally of the eggs that wobble when Pavel talks. So far, only the common ones seem to listen.',
    'Once a pet reaches adulthood, bring it by. I can show you which traits it might pass down.',
    'One of my pets stole a polished ore from Axel. I found it tucked into the nest like another egg.',
    'I let the young ones sleep by the tent after a fight. Tomorrow they’ll be the first ones ready to go.',
  ],
};
function NpcIntroduction({ npc, onClose }) {
  const [page, setPage] = useState(0);
  const intro = npcIntroductions[npc];
  if (!intro) return null;
  const hasNext = page + 1 < intro.lines.length;
  const next = () => setPage(page + 1);
  return <NpcDialogue key={`${npc}-${page}`} name={intro.name} message={intro.lines[page]} onClose={onClose}
    onAdvance={hasNext ? next : onClose} actionLabel={hasNext ? 'Next' : undefined} onAction={next} />;
}
function RockyCaptive({ npc, rescue, ready, playerX }) {
  const facing = playerX < 14 ? 'left' : 'right';
  return <div className={`pixel-character npc-character ${npc.cls} rocky-captive ${ready ? 'rocky-captive-rising' : 'rocky-captive-down'}`}
    style={{ left: '14%', '--npc-skin': npc.skin }} aria-label={rescue.name}>
    <ResidentFace name={npc.name} facing={facing} eye={<PixelEye facing={facing} brow={residentBrow(npc.name)} />} />
    <ResidentBody name={npc.name} facing={facing} />
  </div>;
}
function RockyRescueDialogue({ rescue, onFinish }) {
  const [page, setPage] = useState(0);
  const final = page === rescue.lines.length - 1;
  const advance = () => setPage(page + 1);
  return <NpcDialogue key={page} name={rescue.name} message={rescue.lines[page]} onClose={final ? onFinish : advance}
    actionLabel={final ? 'Show me' : 'Next'}
    onAction={final ? onFinish : advance} />;
}
function RockyLesson({ room, game, onPractice, onHatch, onContinue }) {
  const done = game.tutorial.rescueLesson === 'done';
  const rescue = rockyRescues[room - 1];
  const gear = gearCatalog.find(item => item.id === 'copper_chest');
  const slash = game.cards.find(card => card.role === 'slash') || { ...shopCards[0], level: 1 };
  return <div className="ren-dialogue-backdrop rocky-lesson-backdrop"><section className="deck-modal rocky-lesson" role="dialog" aria-modal="true" aria-label={`${rescue.name}’s tutorial`}>
    <div className="guide-heading"><ResidentPortrait name={rescue.npc} /><h2>{rescue.name}</h2></div>
    <p>{room === 1 ? done ? 'Slash is now level 2. Bring your cards and gold to my Upgrade menu at camp to make them stronger.' : 'Press Upgrade under Slash to raise it to level 2. This one is on me.'
      : room === 2 ? done ? 'Open Inventory and click your chestplate to equip it.' : 'Press Buy to claim this Copper Chestplate. At camp, use my Equipment tab to buy armor or craft it with ores.'
        : done ? 'Your pet starts as a Hatchling. Its traits can help in battle, and fighting earns it XP to grow stronger. When two pets reach Adult, bring them to my Breed tab to pass traits down to a new egg.'
          : 'Open Inventory to find your eggs. This Rare Egg is ready now. Select Hatch to see the pet and its traits.'}</p>
    <div className="rocky-lesson-example">
      {room === 1 ? <div className={`card deck-card slash ${rarityClass(slash)}`}><CardFace card={slash} /></div>
        : room === 2 ? <><GearIcon item={gear} /><strong>{gear.name}</strong></>
          : !done ? <><EggIcon egg="rare" /><strong>Rare Egg · Ready</strong></> : null}
    </div>
    <button type="button" className="tutorial-click-anchor reward-claim-button" onClick={done ? onContinue : room === 3 ? onHatch : onPractice}>
      <TutorialClickArrow />
      {done ? `${room === 3 ? 'Return to camp' : 'Next room'} · +${rescue.gold} gold`
        : room === 1 ? 'Upgrade Slash · Free' : room === 2 ? 'Buy Copper Chestplate · Free' : 'Hatch Rare Egg · Free'}
    </button>
  </section></div>;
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
  "I'm Pavel, a merchant. This camp is safe, but beyond it the world is full of dangerous creatures and forgotten places.",
  "I don't know how you got here. Stay close for now, and I'll show you how to defend yourself with cards.",
  "Three of my friends are trapped in Rocky Pass. Once you have your cards, I need your help bringing them home.",
  "One more thing. You only get one life out here. If you die, your run is over. Come back to the campfire when you need to heal.",
];
const openingPlayerName = value => value.trim().slice(0, 20) || 'bro';
function OpeningScene({ onName, onFinish }) {
  const [step, setStep] = useState(-1);
  const [name, setName] = useState('');
  const [chosenName, setChosenName] = useState('bro');
  const [length, setLength] = useState(0);
  const message = step < 0 ? "You can't remember your name. What should Pavel call you?" : openingLines(chosenName)[step];
  useDialogueTyping(message, length, setLength, step >= 0);
  function continueStory() {
    if (length < message.length) { setLength(message.length); return; }
    if (step + 1 < openingLines(chosenName).length) { setLength(0); setStep(step + 1); } else onFinish();
  }
  function chooseName(value) { const chosen = openingPlayerName(value); setChosenName(chosen); onName(chosen); setLength(0); setStep(0); }
  const surface = useDialogueSurface(continueStory, step >= 0);
  return <div className="opening-scene" ref={surface} onClick={step >= 0 ? continueStory : undefined}><section className="guide-dialogue opening-dialogue" role="dialog" aria-modal="true" aria-label={step < 0 ? 'Choose your name' : 'Pavel speaks'}>
    {step >= 0 && <ResidentPortrait name="Pavel" />}
    <div className="guide-heading"><strong>{step < 0 ? '???' : 'PAVEL'}</strong></div>
    <p aria-hidden="true"><HighlightedDialogue text={message} length={length} />{length < message.length && <span className="guide-caret">▌</span>}</p><span className="screen-reader-only" aria-live="polite">{message}</span>
    {step < 0 ? <form className="opening-name-form" onSubmit={event => { event.preventDefault(); chooseName(name); }}><label htmlFor="opening-name">Your name</label><input id="opening-name" autoFocus maxLength={20} value={name} onChange={event => setName(event.target.value)} placeholder="bro" /><button type="submit">Continue</button><button type="button" onClick={() => chooseName('')}>Skip</button></form> : <button className="guide-continue" type="button">{length < message.length ? 'Show text' : 'Next'}</button>}
  </section></div>;
}
function TutorialChoice({ choose }) {
  return <div className="opening-scene run-start-choice">
    <section role="dialog" aria-modal="true" aria-labelledby="tutorial-choice-heading" className="run-summary-panel">
      <h2 id="tutorial-choice-heading">Skip the tutorial?</h2>
      <p>Skip to level 5 with the camp shops unlocked.</p>
      <div className="start-buttons">
        <button type="button" onClick={() => choose(true)}>Yes</button>
        <button type="button" onClick={() => choose(false)}>No</button>
      </div>
    </section>
  </div>;
}
function GameOverScreen({ report, startNewGame, returnToMenu, victory = false }) {
  const stats = [
    ['Level reached', report.level], ['Areas explored', report.areas],
    ['Enemies defeated', report.enemies], ['Quests claimed', report.quests],
    ['Chests opened', report.chests], ['Gold held', report.gold],
  ];
  if (report.rooms != null) stats.push(['Rooms cleared', report.rooms]);
  if (report.towerFloor > 0) stats.push(['Tower floor reached', report.towerFloor]);
  return <div className={`opening-scene game-over-screen${victory ? ' expedition-victory' : ''}`}>
    <section role="dialog" aria-modal="true" aria-labelledby="game-over-title" className="run-summary-panel">
      <h2 id="game-over-title">{victory ? 'Victory!' : 'Game Over'}</h2>
      <p>{victory ? 'You defeated the Tower Warden.' : `Run ended in ${report.area}.`}</p>
      <dl className="run-summary-stats">{stats.map(([label, value]) => <div key={label}><dt>{label}</dt><dd>{value}</dd></div>)}</dl>
      <div className="start-buttons">
        <button type="button" onClick={startNewGame}>New Game</button>
        <button type="button" onClick={returnToMenu}>Main Menu</button>
      </div>
    </section>
  </div>;
}
const areaImages = {
  base: '/maps/camp.jpg', field: '/maps/goblin_caves.jpg', cave: '/maps/rocks.png',
  desert: '/maps/desert.jpg', forest: '/maps/forest.png', peaks: '/maps/ice.avif', tower: '/maps/tower.png',
};
const menuSceneryAreas = ['base', 'cave', 'field', 'desert', 'peaks', 'forest', 'tower'];
const MENU_SCENERY_HOLD_MS = 90_000;
const MENU_SCENERY_FADE_MS = 3200;

function MenuScenery() {
  const { setTimeout, clearTimeout } = useContext(PlayTimers);
  const [index, setIndex] = useState(0);
  const [elapsed, setElapsed] = useState(false);
  const [ready, setReady] = useState(false);
  const current = menuSceneryAreas[index];
  const nextIndex = (index + 1) % menuSceneryAreas.length;
  const next = menuSceneryAreas[nextIndex];
  const crossfading = elapsed && ready;

  useEffect(() => {
    const timer = setTimeout(() => setElapsed(true), MENU_SCENERY_HOLD_MS);
    return () => clearTimeout(timer);
  }, [index, setTimeout, clearTimeout]);

  useEffect(() => {
    if (!crossfading) return;
    const timer = setTimeout(() => {
      setIndex(nextIndex);
      setElapsed(false);
      setReady(false);
    }, MENU_SCENERY_FADE_MS);
    return () => clearTimeout(timer);
  }, [crossfading, nextIndex, setTimeout, clearTimeout]);

  return <div className="menu-scenery" style={{ '--menu-scenery-fade': `${MENU_SCENERY_FADE_MS}ms` }} aria-hidden="true">
    {[current, next].map((area, slot) => <img key={area} src={areaImages[area]} alt=""
      className={`menu-scenery-image${slot === 0 || crossfading ? ' is-visible' : ''}`}
      style={{ '--menu-drift-direction': (slot === 0 ? index : nextIndex) % 2 === 0 ? 1 : -1 }}
      onLoad={slot === 1 ? () => setReady(true) : undefined} />)}
  </div>;
}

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
  const { area, from, direction, phase, duration, silent, viaDoor } = transition;
  const scenery = !!(from && areaImages[from] && areaImages[area]);
  const classes = [
    'area-transition', `area-transition-${phase}`, silent && 'area-transition-silent',
    direction && `edge-transition edge-${direction}`, scenery && 'travel-scenery-fade', viaDoor && 'area-door-fade',
  ].filter(Boolean).join(' ');
  return <div className={classes}
    style={{
      animationDuration: duration ? `${duration}ms` : undefined,
      '--travel-source': scenery ? `url("${areaImages[from]}")` : undefined,
      '--travel-destination': scenery ? `url("${areaImages[area]}")` : undefined,
      '--travel-pan-time': `${direction ? EDGE_SWEEP_MS : DOOR_BLEND_MS}ms`,
    }}
    aria-hidden={silent || undefined} role={silent ? undefined : 'status'}>
    {!silent && <span>Loading {AREA_NAMES[area] || 'area'}…</span>}
  </div>;
}
function SaveLoading({ phase }) {
  return <div className={`save-loading save-loading-${phase}`} role="status" aria-live="polite"><div className="save-loading-mark" aria-hidden="true">✦</div><strong>Loading game…</strong><span>Preparing your adventure</span></div>;
}
const fogPosition = position => Math.max(0, Math.min(100, 50 + (position - 50) * 1.4 + cameraOffset(position)));
function WorldFog({ position, relaxed = false }) {
  return <div className={`world-fog ${relaxed ? 'world-fog-relaxed' : ''}`} aria-hidden="true" style={{ '--fog-x': `${fogPosition(position)}%` }} />;
}
const AreaAtmosphere = React.memo(function AreaAtmosphere({ area }) {
  if (area === 'desert') return <div className="area-sunlight" aria-hidden="true" />;
  if (area !== 'field' && area !== 'cave') return null;
  return <div className="cave-dust" aria-hidden="true">{Array.from({ length: 14 }, (_, index) => (
    <span key={index} style={{
      left: `${(index * 37 + 11) % 100}%`, top: `${(index * 23 + 7) % 74}%`,
      animationDelay: `${-index * 2.3}s`, animationDuration: `${9 + index % 8}s`,
    }} />
  ))}</div>;
});
const SceneryImage = React.memo(function SceneryImage({ area, position = 50, preview = false }) {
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
});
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
  if (kind === 'pet-capacity') {
    const capacity = basePetCapacity(game);
    const cost = petCapacityUpgradeCost(capacity);
    return game.gold < cost ? game : { ...game, gold: game.gold - cost, petCapacity: capacity + PET_CAPACITY_PER_UPGRADE, petCapacityVersion: 1 };
  }
  if (kind === 'storage') {
    const capacity = nextBagCapacity(game.bagCapacity);
    return game.gold < 40 || !capacity ? game : { ...game, gold: game.gold - 40, bagCapacity: capacity };
  }
  if (kind === 'relic') { const cost = game.relicSlots === 1 ? 300 : 500; return game.relicSlots >= 3 || game.gold < cost ? game : { ...game, gold: game.gold - cost, relicSlots: game.relicSlots + 1 }; }
  if (kind === 'pet') { const slots = petSlotCount(game), cost = slots === 1 ? 300 : 500; return slots >= 3 || game.gold < cost ? game : { ...game, gold: game.gold - cost, petSlots: slots + 1 }; }
  return game;
}
function UpgradeMenu({ game, upgradeTab, setUpgradeTab, setGame, upgradeCard, playingCard }) {
  const [visibleIds, setVisibleIds] = useState([]);
  useEffect(() => { setVisibleIds(previous => [...new Set([...previous, ...game.cards.filter(card => cardRarity(card) !== 'common' && !['other', 'shadow_duo'].includes(card.role) && cardUpgradeCost(card) != null && game.gold >= cardUpgradeCost(card)).map(card => card.id)])]); }, [game.gold, game.cards]);
  const nextCapacity = nextBagCapacity(game.bagCapacity);
  const relicCost = game.relicSlots === 1 ? 300 : 500;
  const collectionCost = petCapacityUpgradeCost(basePetCapacity(game));
  return <><div className="pet-tabs upgrade-tabs" role="tablist" aria-label="Upgrade sections"><button role="tab" aria-selected={upgradeTab === 'cards'} onClick={() => setUpgradeTab('cards')}>Cards</button><button role="tab" aria-selected={upgradeTab === 'slots'} onClick={() => setUpgradeTab('slots')}>Slots</button></div>{upgradeTab === 'cards' ? <><div className="deck-list">{game.cards.filter(card => cardRarity(card) !== 'common' && !['other', 'shadow_duo'].includes(card.role) && cardUpgradeCost(card) != null && (game.gold >= cardUpgradeCost(card) || visibleIds.includes(card.id))).map(card => <div className={`upgrade-option ${game.gold < cardUpgradeCost(card) ? 'upgrade-unaffordable' : ''}`} key={card.id}><div className={`card deck-card ${card.role} ${rarityClass(card)}`}><CardFace card={card} battleGame={game} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={1 + .05 * (game.skills?.attack || 0)} /></div><div className="upgrade-details">{(cardRarity(card) === 'common' || ['other', 'shadow_duo'].includes(card.role)) ? <span>Not upgradable</span> : <><span className="upgrade-values"><strong>Lv {cardLevel(card)} → {cardLevel(card) + 1}</strong><span>{card.role === 'rubber_barrage' ? `${card.value} × ${cardHits(card)} → ${upgradeValue(card)} × ${cardHits(card) + 2}` : `${card.role === 'blk' ? 2 * (card.value + gearBonus(game, 'block')) : card.value} → ${card.role === 'blk' ? 2 * (upgradeValue(card) + gearBonus(game, 'block')) : upgradeValue(card)}`}</span><small>{cardUpgradeCost(card)} gold</small></span><button aria-label={`Upgrade ${cardInfo[card.role].name} for ${cardUpgradeCost(card)} gold, from ${card.value} to ${(upgradeValue(card))}`} disabled={game.gold < cardUpgradeCost(card) || !!playingCard || (game.phase !== 'player' && !game.result)} onClick={() => { upgradeCard(card.id); }}>+</button></>}</div></div>)}</div></> : <div className="capacity-upgrades"><h3>Slot upgrades</h3><div className="capacity-grid"><article><span className="capacity-icon" aria-hidden="true"><PixelIcon type="inventory" /></span><h4>Inventory storage</h4><p>Hold more items and eggs.</p><strong>{game.bagCapacity}/{maxBagCapacity} slots</strong><button disabled={game.gold < 40 || !nextCapacity} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'storage'))}>{!nextCapacity ? 'Maximum capacity' : `+${nextCapacity - game.bagCapacity} slots · 40 gold`}</button></article><article><span className="capacity-icon" aria-hidden="true"><PixelGlyph symbol="💍" /></span><h4>Relic slots</h4><p>Equip more relics at once.</p><strong>{game.relicSlots}/3 slots</strong><button disabled={game.relicSlots >= 3 || game.gold < relicCost} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'relic'))}>{game.relicSlots >= 3 ? 'Maximum relic slots' : `+1 slot · ${relicCost} gold`}</button></article><article><span className="capacity-icon" aria-hidden="true"><PixelGlyph symbol="🐾" /></span><h4>Pet collection</h4><p>Hold more pets.</p><strong>{game.pets.length}/{petCollectionCapacity(game)}</strong><button disabled={game.gold < collectionCost} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'pet-capacity'))}>+{PET_CAPACITY_PER_UPGRADE} capacity · {collectionCost} gold</button></article><article><span className="capacity-icon" aria-hidden="true"><PixelGlyph symbol="🐾" /></span><h4>Pet slots</h4><p>Bring more pets into battle.</p><strong>{petSlotCount(game)}/3 slots</strong><button disabled={petSlotCount(game) >= 3 || game.gold < (petSlotCount(game) === 1 ? 300 : 500)} onClick={() => setGame(previous => buyCapacityUpgrade(previous, 'pet'))}>{petSlotCount(game) >= 3 ? 'Maximum pet slots' : `+1 slot · ${petSlotCount(game) === 1 ? 300 : 500} gold`}</button></article></div></div>}</>;
}
function VendorItemSales({ game, setGame, vendor }) {
  const items = game.backpack.map((type, index) => ({ item: inventoryItem(type, game), index })).filter(({ item }) => item && (vendor === 'blacksmith' ? item.kind === 'junk' && oreIds.has(item.id) : item.kind === 'crop' || (item.kind === 'junk' && !oreIds.has(item.id))));
  return <><h3>{vendor === 'blacksmith' ? 'Sell ores' : 'Sell junk'}</h3>{items.length ? <><button className="vendor-sell-all" onClick={() => setGame(previous => sellAllVendorItems(previous, vendor))}>Sell all · {items.reduce((sum, entry) => sum + entry.item.value, 0)} gold</button><div className="shop-grid merchant-item-grid">{items.map(({ item, index }) => <div className="shop-item" key={index}><strong><span className="inline-pixel"><ItemIcon item={item} /></span> {item.name}</strong><p>{item.description}</p><button onClick={() => setGame(previous => sellVendorItem(previous, index, vendor))}>Sell · {item.value} gold</button></div>)}</div></> : <p>{vendor === 'blacksmith' ? 'No ores to sell.' : 'No junk to sell.'}</p>}</>;
}
function BlacksmithMenu({ game, shopNow, setGame, initialTab = 'shop' }) {
  const [smithTab, setSmithTab] = useState(initialTab);
  const hasOres = (game.backpack || []).some(entry => entry?.startsWith('junk:') && oreIds.has(entry.slice(5)));
  const activeTab = smithTab === 'ores' && !hasOres ? 'shop' : smithTab;
  const remaining = Math.max(0, Math.ceil(((game.blacksmith?.refreshAt || 0) - (shopNow ?? Date.now())) / 1000));
  const ids = activeTab === 'relics' ? game.blacksmith.relicStock || gearCatalog.filter(item => item.slot === 'Relic').map(item => item.id) : game.blacksmith.stock.filter(id => gearCatalog.find(item => item.id === id)?.slot !== 'Relic');
  return <><div className="pet-tabs blacksmith-tabs" role="tablist" aria-label="Blacksmith sections"><button role="tab" aria-selected={activeTab === 'shop'} onClick={() => setSmithTab('shop')}>Equipment</button><button role="tab" aria-selected={activeTab === 'relics'} onClick={() => setSmithTab('relics')}>Relics</button>{hasOres && <button role="tab" aria-selected={activeTab === 'ores'} onClick={() => setSmithTab('ores')}>Sell ores</button>}</div><p className="smith-restock-timer" role="timer">Restock in {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}</p>{activeTab === 'ores' ? <VendorItemSales game={game} setGame={setGame} vendor="blacksmith" /> : <div className="shop-grid smith-equipment-grid">{ids.map(id => gearCatalog.find(item => item.id === id)).filter(Boolean).map(item => { const buy = forgePurchaseStatus(game, item, 'buy'), craft = forgePurchaseStatus(game, item, 'craft'); return <div className="shop-item" key={item.id}><span className="smith-item-icon"><GearIcon item={item} /></span><strong>{item.name}</strong><p>{item.description}</p>{item.slot === 'Relic' ? <><strong><GoldPrice amount={item.price} /></strong><button disabled={buy !== 'ready'} onClick={() => setGame(previous => buyBlacksmithGear(previous, item.id, 'buy'))}>{buy === 'owned' ? 'Owned' : 'Buy'}</button></> : <><div className="forge-ore-requirements">{Object.entries(gearOres[item.id] || {}).map(([ore, count]) => <span className={`forge-material ${oreCount(game, ore) < count ? 'ore-missing' : 'ore-ready'}`} key={ore}><OreIcon type={ore} /><small>{junkCatalog.find(entry => entry.id === ore)?.name} ×{count}</small></span>)}</div><div className="smith-item-actions"><button disabled={craft !== 'ready'} onClick={() => setGame(previous => buyBlacksmithGear(previous, item.id, 'craft'))}>{craft === 'owned' ? 'Owned' : 'Craft'}</button><button disabled={buy !== 'ready'} onClick={() => setGame(previous => buyBlacksmithGear(previous, item.id, 'buy'))}>Buy · <GoldPrice amount={armorPrice(game, item)} /></button></div></>}</div>; })}</div>}</>;
}
function MapMenu({ game, scene }) {
  const route = game.route;
  const stops = ['base', ...(route?.order.slice(0, route.revealed) || [])];
  return <ol className="expedition-map" aria-label="Expedition route">{stops.map((area, index) => {
    const camp = area === 'base';
    const cleared = !camp && (route.won || index - 1 < route.index);
    const roomCount = camp ? 1 : routeRoomCount(area);
    const unlocked = camp || cleared ? roomCount : route.index === index - 1 ? route.room : 1;
    return <li key={area} aria-current={scene === area ? 'location' : undefined}>
      <span className="map-preview" style={{ '--map-reveal': `${unlocked / roomCount * 100}%` }}><MapPreview area={area} /></span>
      {!camp && <span className="map-room-bands" aria-label={`${unlocked} of ${roomCount} ${area === 'tower' ? 'floors' : 'rooms'} unlocked`}>
        {Array.from({ length: roomCount }, (_, room) => <span key={room} className={room < unlocked ? 'map-room-unlocked' : 'map-room-locked'} aria-hidden="true" />)}
      </span>}
      <strong>{AREA_NAMES[area]}</strong>
      <small>{cleared ? 'Cleared' : area === 'base' ? 'Camp and shops' : route.index === index - 1 ? `${area === 'tower' ? 'Floor' : 'Room'} ${route.room} / ${routeRoomCount(area)}` : 'Unlocked'}</small>
    </li>;
  })}</ol>;
}
function ChestCardChoice({ cards, gold = 0, oreId, onChoose }) {
  const { setTimeout, clearTimeout } = useContext(PlayTimers);
  const [selected, setSelected] = useState(null);
  const ore = junkCatalog.find(item => item.id === oreId);
  const claimTimer = useRef(null);
  useEffect(() => () => clearTimeout(claimTimer.current), []);

  function claim(cardId) {
    if (claimTimer.current !== null) return;
    setSelected(cardId);
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    claimTimer.current = setTimeout(() => onChoose(cardId), reducedMotion ? 0 : 250);
  }

  return <CardRewardStage label="Chest rewards" className="chest-card-backdrop" title="Choose one card"
    hint={(gold > 0 || ore) && <span className="chest-choice-loot">
      {gold > 0 && <span className="chest-reward-gold">+{gold} gold</span>}
      {ore && <span><OreIcon type={ore.id} />{ore.name}</span>}
    </span>}
    cards={cards.map((card, index) => <div key={card.id} className={card.id === selected ? 'pack-choice pack-choice-collected' : 'pack-choice'}
      aria-hidden={card.id === selected || undefined} style={{ '--reward-delay': `${index * 65}ms` }}>
      <RewardCard card={card} label="Choose" autoFocus={index === 0} disabled={selected !== null} onClick={() => claim(card.id)} />
    </div>)}>
    <footer className="card-reward-actions">
      <button type="button" className="pack-next-arrow" disabled={selected !== null}
        onClick={() => { if (claimTimer.current === null) onChoose(null); }}>Skip</button>
    </footer>
  </CardRewardStage>;
}
function RoomEntry({ rockyPass, onEnter, onCancel }) {
  return <div className="victory-backdrop"><section className="victory-panel route-exit-panel" role="dialog" aria-modal="true" aria-label="Enter expedition">
    <h2>{rockyPass ? 'Enter Rocky Pass?' : 'Enter the next room?'}</h2>
    <div className="victory-choices"><button type="button" onClick={onEnter}>Enter →</button><button type="button" onClick={onCancel}>Stay at camp</button></div>
  </section></div>;
}
const doorMotes = [
  [-22, -24, 0], [-14, -49, 50], [-5, -66, 85], [6, -53, 20], [16, -38, 110], [23, -21, 65],
];
function RoomDoor({ x, stage = 'ready', preview, delay = 0, onClick, disabled }) {
  const frame = preview && <img className="door-preview" src={areaImages[preview]} alt="" />;
  return <div className={`tower-exit room-door room-door-${stage}${stage === 'arrival' ? ' door-arrival-prop' : ''}`}
    style={{ left: `${x}%`, '--door-delay': `${delay}ms` }} aria-hidden={onClick ? undefined : true}>
    {onClick
      ? <button type="button" className="tower-exit-door" aria-label="Room exit" disabled={disabled} onClick={onClick}>{frame}</button>
      : <span className="tower-exit-door">{frame}</span>}
    <span key={stage} className="door-particles" aria-hidden="true">{doorMotes.map(([dx, dy, offset]) => (
      <i key={dx} style={{ '--door-dx': `${dx}px`, '--door-dy': `${dy}px`, '--mote-offset': `${offset}ms` }} />
    ))}</span>
  </div>;
}
function RoomExit({ next, onContinue, onCamp, canReturn = true, atSummit = false }) {
  const area = routeArea(next);
  const nextRoom = `${AREA_NAMES[area]} · ${area === 'tower' ? 'Floor' : 'Room'} ${next.room}`;
  return <div className="victory-backdrop"><section className="room-route-panel" role="dialog" aria-modal="true" aria-labelledby="room-exit-title">
    <h2 id="room-exit-title">Room cleared</h2>
    <div className="room-route-choices">
      <button type="button" className="room-route-choice" style={{ '--destination-image': `url("${areaImages[area]}")` }}
        disabled={atSummit} onClick={onContinue}>
        <strong>{atSummit ? 'Summit sealed' : 'Continue'}</strong><span>{nextRoom}</span>
      </button>
      <button type="button" className="room-route-choice" style={{ '--destination-image': `url("${areaImages.base}")` }}
        disabled={!canReturn} onClick={onCamp}>
        <strong>Use Rift Key</strong><span>{canReturn ? 'Home Base' : 'Rift Key required'}</span>
      </button>
    </div>
  </section></div>;
}
function PetPickerStats({ pet, anchor, elsewhere = false }) {
  const popupRef = useRef(null);
  const traits = petTraitLines(petEffectiveTraits(pet));

  useLayoutEffect(() => {
    const popup = popupRef.current;
    const backdrop = popup.parentElement;
    function positionPopup() {
      const frame = backdrop.getBoundingClientRect(), card = anchor.getBoundingClientRect();
      const scale = frame.width / backdrop.clientWidth;
      if (!scale) return;

      const gap = 8;
      const centered = (card.left + card.width / 2 - frame.left) / scale - popup.offsetWidth / 2;
      const above = (card.top - frame.top) / scale - popup.offsetHeight - gap;
      const below = (card.bottom - frame.top) / scale + gap;
      const maxTop = backdrop.clientHeight - popup.offsetHeight - gap;
      const top = above >= gap || below > maxTop ? above : below;
      popup.style.left = `${Math.max(gap, Math.min(centered, backdrop.clientWidth - popup.offsetWidth - gap))}px`;
      popup.style.top = `${Math.max(gap, Math.min(top, maxTop))}px`;
    }

    positionPopup();
    window.addEventListener('resize', positionPopup);
    window.addEventListener('scroll', positionPopup, true);
    return () => {
      window.removeEventListener('resize', positionPopup);
      window.removeEventListener('scroll', positionPopup, true);
    };
  }, [anchor, pet]);

  return <div ref={popupRef} className="pet-picker-stats" id="pet-picker-stats" role="tooltip">
    <strong>{pet.name}</strong>
    <span className="pet-picker-stats-summary">{petDisplayRarity(pet)} · {PET_AGE_NAMES[petAgeIndex(pet)]} · {pet.xp || 0} XP</span>
    {traits.length ? traits.map(trait => <span className={`pet-trait-${trait.key}`} key={trait.key}>{trait.text}</span>) : <span>No traits</span>}
    {elsewhere && <span className="pet-picker-stats-summary">Equipped in another slot</span>}
  </div>;
}

function PetPicker({ game, setGame, close, slot = 0 }) {
  const [hovered, setHovered] = useState(null);
  const [focused, setFocused] = useState(null);
  const preview = hovered || focused;
  const order = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4, mythical: 5 };
  const slots = equippedPetIndexes(game);
  const pets = game.pets.map((pet, index) => ({ pet, index })).sort((a, b) => (petDisplayRarity(a.pet) === 'Devine' ? 7 : isUniquePet(a.pet) ? 6 : order[a.pet.rarity] ?? 0) - (petDisplayRarity(b.pet) === 'Devine' ? 7 : isUniquePet(b.pet) ? 6 : order[b.pet.rarity] ?? 0) || a.pet.name.localeCompare(b.pet.name));

  return <div className="inventory-picker-backdrop">
    <section className="inventory-picker-panel pet-picker-panel" role="dialog" aria-modal="true" aria-label="Choose a pet">
      <div className="modal-heading"><h3>Choose a pet · Slot {slot + 1}</h3><button className="close-button" aria-label="Close pet selection" onClick={close}>×</button></div>
      <button className="pet-picker-none" onClick={() => { setGame(previous => equipPetInSlot(previous, slot, null)); close(); }}>No pet</button>
      <div className="pet-picker-grid">{pets.map(({ pet, index }) => {
        const current = slots[slot] === index;
        const elsewhere = slots.some((value, i) => i !== slot && value === index);
        return <div className="pet-picker-option" key={pet.instanceId || `${pet.name}-${index}`}
          onPointerEnter={event => { if (event.pointerType !== 'touch') setHovered({ pet, index, anchor: event.currentTarget, elsewhere }); }}
          onPointerLeave={() => setHovered(null)}
          onFocus={event => { if (event.target.matches(':focus-visible')) setFocused({ pet, index, anchor: event.currentTarget, elsewhere }); }}
          onBlur={() => setFocused(null)}
        >
          <button className="pet-picker-card" aria-pressed={current} disabled={elsewhere}
            aria-label={`${pet.name}${current ? ', equipped' : elsewhere ? ', equipped in another slot' : ''}`}
            aria-describedby={preview?.index === index ? 'pet-picker-stats' : undefined}
            onClick={() => { setGame(previous => equipPetInSlot(previous, slot, index)); close(); }}
          ><PetCard pet={pet} active={current} /></button>
        </div>;
      })}</div>
      {!pets.length && <p className="deck-note">You have no pets yet.</p>}
    </section>
    {preview && <PetPickerStats {...preview} />}
  </div>;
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
  if (!egg?.tutorialGift && game.pets.length >= petCollectionCapacity(game)) return `Your pet capacity is full (${game.pets.length}/${petCollectionCapacity(game)}). Upgrade your capacity or sell a pet at the pet keeper.`;
  return '';
}
function finishHatch(game, index, egg, pet, now, allowEarly = false) {
  if (game.eggs[index] !== egg || hatchFailure(game, egg, now, allowEarly)) return game;
  const shouldEquip = !equippedPetIndexes(game).some(value => value != null);
  const activePets = Array.isArray(game.activePets) && shouldEquip ? [game.pets.length, ...game.activePets.slice(1)] : game.activePets;
  const tutorial = egg.tutorialGift && game.tutorial.rescueLesson === 'practice'
    ? { ...game.tutorial, rescueLesson: 'done' } : game.tutorial;
  return { ...game, tutorial, gold: game.gold - earlyHatchCost(egg, now),
    eggs: game.eggs.filter((_, i) => i !== index), pets: [...game.pets, pet],
    activePet: shouldEquip ? game.pets.length : game.activePet, activePets };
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
  attackPercent: 'Increases damage from your attack cards.',
  cleanseChance: 'Can clear your status at the start of your turn, before it takes effect. Only the strongest equipped Cleanse rolls.'
};
function PetGrowthHelp() {
  const [open, setOpen] = useState(false);
  return <><button className="npc-help-button pet-growth-help-button" aria-label="Pet growth information" onClick={() => setOpen(true)}>?</button>{open && <div className="npc-help-backdrop" onClick={() => setOpen(false)}><section className="npc-help-panel pet-growth-help" role="dialog" aria-modal="true" aria-label="Pet growth information" onClick={event => event.stopPropagation()}><button className="close-button" aria-label="Close pet information" onClick={() => setOpen(false)}>×</button><h3>Pet growth</h3><p>Bring a pet into battle to earn <strong>XP</strong> and grow.</p><div className="pet-growth-help-ages"><span>Hatchling <b>50%</b></span><span>Young <b>75%</b></span><span>Adult <b>100%</b></span><span>Prime <b>110%</b></span></div><p>A pet’s traits grow stronger as it ages. Check its stats to see what changes at the next age. Stun, extra energy and extra draw cap at <strong>50%</strong>. Cleanse has its own growth rate and caps at <strong>90%</strong>.</p><p>Young, Adult and Prime each unlock a slot for future pet cards.</p></section></div>}</>;
}
function PetDetails({ pet, onBack }) {
  const age = petAgeIndex(pet), xp = Math.max(0, pet.xp || 0), threshold = PET_AGE_THRESHOLDS[Math.min(age + 1, 3)];
  const traits = petTraitLines(petEffectiveTraits(pet));
  const nextTraits = age < 3 ? petTraitLines(petEffectiveTraits({ ...pet, xp: PET_AGE_THRESHOLDS[age + 1] })) : [];
  const nextTraitText = new Map(nextTraits.map(trait => [trait.key, trait.text]));
  return <section className="pet-collection-detail"><button className="pet-detail-back" onClick={onBack}>← All pets</button><div className="pet-detail-layout"><div className="pet-detail-main"><div className="pet-collection-profile"><PetCard pet={pet} /><div className="pet-growth-progress"><h3>{pet.name}</h3><strong>{PET_AGE_NAMES[age]}</strong><div className="pet-xp-track" role="progressbar" aria-label="Pet experience" aria-valuemin={0} aria-valuemax={threshold} aria-valuenow={Math.min(xp, threshold)}><span style={{ width: `${Math.min(100, xp / threshold * 100)}%` }} /><b>{Math.min(xp, threshold)} / {threshold} XP</b></div><small>{age < 3 ? `Next: ${PET_AGE_NAMES[age + 1]}` : 'Maximum age'}</small></div></div>{age > 0 && <><h3>Pet card slots</h3><div className="pet-equipped-cards">{Array.from({ length: age }, (_, slot) => <div className="pet-card-slot" key={slot}><strong>Slot {slot + 1}</strong><span>＋</span><small>Pet cards coming soon</small></div>)}</div></>}</div><aside className="pet-detail-stats"><h3>Stats</h3>{traits.length ? traits.map(trait => {
    const next = nextTraitText.get(trait.key);
    return <div className={`pet-stat-row pet-trait-${trait.key}`} tabIndex={0} key={trait.key}>
      <div className="pet-trait-values">
        <span>{trait.text}</span>
        {next && <><span className="pet-trait-arrow" aria-hidden="true">→</span><small className="pet-next-trait">Next: {next}</small></>}
      </div>
      <span className="pet-stat-help" role="tooltip">{petTraitExplanations[trait.key] || 'This is a pet trait.'}</span>
    </div>;
  }) : <p>No traits</p>}</aside></div><PetGrowthHelp /></section>;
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
    if (!trashRef.current || !canTrashInventoryTarget(draggedItem.current)) return false;
    const rect = trashRef.current.getBoundingClientRect(), margin = 35;
    return event.clientX >= rect.left - margin && event.clientX <= rect.right + margin && event.clientY >= rect.top - margin && event.clientY <= rect.bottom + margin;
  }
  const selectedEgg = eggIndex === null ? null : game.eggs[eggIndex];
  const inventorySize = Math.max(storageUsed(game), game.bagCapacity);
  const inventoryColumns = inventorySize <= 12 ? 3 : inventorySize <= 20 ? 4 : 5;
  const inventorySlotSize = inventorySize <= 12 ? 86 : inventorySize <= 20 ? 70 : 55;
  const [dropTarget, setDropTarget] = useState(null);
  function beginGearDrag(event, id) {
    draggedItem.current = { kind: 'equipped', id, name: gearById(game, id)?.name };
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
  function useInventoryItem(item, index) {
    const source = { kind: 'item', index, entry: game.backpack[index], name: item.name };
    if (trashMode) {
      setTrashTarget(source);
      return;
    }
    if (scene !== 'battle' && item.kind === 'gear' && item.slot !== 'Relic') {
      setGame(previous => moveGearToEquipment(previous, source, { slot: item.slot }));
    }
  }
  return <><div className="inventory-tabs" role="tablist" aria-label="Inventory sections"><button role="tab" aria-selected={inventoryTab === 'items'} onClick={() => setInventoryTab('items')}>Inventory</button><button role="tab" aria-selected={inventoryTab === 'pets'} onClick={() => setInventoryTab('pets')}>Pets</button><button className={showSkillNotice(game) && inventoryTab !== 'skills' ? 'skills-tab-ready' : undefined} role="tab" aria-selected={inventoryTab === 'skills' && game.level >= 5} disabled={game.level < 5} title={game.level < 5 ? 'Skills unlock at level 5' : showSkillNotice(game) && inventoryTab !== 'skills' ? 'Skill upgrade available' : undefined} onClick={() => { setInventoryTab('skills'); setGame(acknowledgeSkillNotice); }}>{game.level < 5 ? 'Skills · Lv 5' : 'Skills'}{showSkillNotice(game) && inventoryTab !== 'skills' && <span className="skill-ready-marker" aria-label="Skill upgrade available">!</span>}</button></div>{inventoryTab === 'skills' && game.level >= 5 ? <SkillTree game={game} learnSkill={learnSkill} /> : inventoryTab === 'pets' ? <PetCollection game={game} setGame={setGame} /> : <><div className="inventory-summary">Level {game.level} · Health {game.maxHealth} · Power {game.power}{hasRiftKey(game) && <span className="inventory-rift-key"> · Rift Key</span>}</div><div className={`inventory-layout ${dragging ? 'inventory-drag-active' : ''}`} onDragOverCapture={event => { const nearby = nearTrash(event); setTrashNearby(nearby); if (nearby) { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; } }} onDropCapture={event => { if (nearTrash(event)) { event.preventDefault(); event.stopPropagation(); setTrashTarget(draggedItem.current); draggedItem.current = null; setTrashNearby(false); setDragging(false); setDropTarget(null); } }}><div className="equipment-column"><h3>Equipment</h3><div className="rpg-equipment"><div className="inventory-avatar" aria-hidden="true"><PlayerHeadAndBody game={game} /><PlayerArms game={game} /><PlayerLegs game={game} /></div>{['Helmet', 'Chest', 'Legs'].map(slot => {
  const item = allGear(game).find(gear => gear.slot === slot && game.equipment.includes(gear.id));
  const owned = !!item, equipped = !!item;
  return <div className={`equipment-slot stat-hover slot-${slot.toLowerCase()} ${equipped ? 'equipped' : ''} ${dropTarget === slot ? 'drag-over' : ''}`} key={slot} role="group" tabIndex={0} draggable={equipped && scene !== 'battle'} onDragStart={event => beginGearDrag(event, item.id)} onDragEnd={() => { draggedItem.current = null; setDropTarget(null); setDragging(false); }} onDragOver={event => { event.preventDefault(); setDropTarget(slot); }} onDragLeave={() => setDropTarget(null)} onDrop={event => dropOnEquipment(event, slot)}
    onClick={() => { if (trashMode && item?.id === 'copper_chest' && scene !== 'battle') setTrashTarget({ kind: 'equipped', id: item.id, name: item.name }); }}
    onKeyDown={event => {
      if (trashMode && item?.id === 'copper_chest' && scene !== 'battle' && ['Enter', ' '].includes(event.key)) {
        event.preventDefault(); setTrashTarget({ kind: 'equipped', id: item.id, name: item.name });
      }
    }} aria-label={`${slot}: ${owned ? item.name : 'empty'}`}><span>{owned ? <GearIcon item={item} /> : '＋'}</span><small>{slot}</small><em>{equipped ? 'Equipped' : 'Empty'}</em>{owned && <StatsTooltip title={item.name} lines={[item.description || `${item.attack ? `+${item.attack} attack ` : ''}${item.block ? `+${item.block} block` : ''}`]} />}</div>;
})}<div className="relic-slots-stack" aria-label="Relic equipment">{Array.from({ length: Math.min(3, game.relicSlots || 1) }, (_, slot) => {
  const item = gearById(game, relicAssignments(game)[slot]);
  return <div key={slot} className={`equipment-slot stat-hover relic-stack-slot ${item ? 'equipped' : ''} ${dropTarget === `relic-${slot}` ? 'drag-over' : ''}`} role="group" tabIndex={0} draggable={!!item && scene !== 'battle'} onDragStart={event => beginGearDrag(event, item.id)} onDragEnd={() => { draggedItem.current = null; setDropTarget(null); setDragging(false); }} onDragOver={event => { event.preventDefault(); setDropTarget(`relic-${slot}`); }} onDragLeave={() => setDropTarget(null)} onDrop={event => dropOnEquipment(event, 'Relic', slot)} aria-label={`Relic slot ${slot + 1}: ${item?.name || 'empty'}`}>{item ? <GearIcon item={item} /> : <span aria-hidden="true">＋</span>}{item ? <small className="equipped-relic-name">{item.name}</small> : <><small>{game.relicSlots > 1 ? `Relic ${slot + 1}` : 'Relic'}</small><em>Empty</em></>}{item && <StatsTooltip title={item.name} lines={[relicDescription(item)]} />}</div>;
})}</div></div>{game.introducedNpcs?.Pets && <div className="equipment-pet-slot"><h3>Pets</h3><div className="equipment-pet-slots">{equippedPetIndexes(game).map((petIndex, slot) => { const pet = petIndex == null ? null : game.pets[petIndex]; return <button key={slot} className={`pet-slot-button stat-hover ${pet ? 'equipped' : ''}`} disabled={scene === 'battle'} onClick={() => setPetPicker(slot)} aria-label={pet ? `Change pet: ${pet.name}` : 'Choose a pet'}>{pet ? <><PetIcon pet={pet} /><small>{pet.name}</small><StatsTooltip title={pet.name} lines={petTraitLines(petEffectiveTraits(pet)).map(trait => trait.text)} /></> : <><span aria-hidden="true">＋</span><small>Empty</small></>}</button>; })}</div></div>}</div><div className="inventory-storage-columns"><section><div className="inventory-items-heading"><h3>Items · {storageUsed(game)}/{game.bagCapacity}</h3><button ref={trashRef} className={`inventory-trash ${trashMode || trashNearby ? 'is-active' : ''}`} aria-label="Trash an inventory item" aria-pressed={trashMode} title="Drag an item here to delete it, or click to select an item" onClick={() => setTrashMode(value => !value)} onDragOver={event => { event.preventDefault(); event.dataTransfer.dropEffect = 'move'; }} onDrop={event => { event.preventDefault(); if (canTrashInventoryTarget(draggedItem.current)) setTrashTarget(draggedItem.current); draggedItem.current = null; setDragging(false); setDropTarget(null); }}><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#553c35" d="M5 1h6v2h3v2H2V3h3zm-2 5h10l-1 8H4z"/><path fill="#c5b2a0" d="M6 2h4v1H6zM3 4h10v1H3zm1 2h8l-1 7H5z"/><path fill="#78665d" d="M6 7h1v5H6zm3 0h1v5H9z"/></svg></button></div>{trashMode && <p className="inventory-trash-hint">Choose an item to trash.</p>}<div className="item-slots" style={{ '--inventory-columns': inventoryColumns, '--inventory-slot-size': `${inventorySlotSize}px` }}>{Array.from({ length: inventorySize }, (_, index) => { const item = inventoryItem(game.backpack[index], game), eggIndex = index - game.backpack.length, egg = game.eggs[eggIndex]; return <div className={`item-slot ${dropTarget === `inventory-${index}` ? 'drag-over' : ''}`} key={index} onDragOver={event => { event.preventDefault(); setDropTarget(`inventory-${index}`); }} onDragLeave={() => setDropTarget(null)} onDrop={event => dropOnInventory(event, index)}>{item ? <div className="potion-item" tabIndex={0} draggable onDragStart={event => { draggedItem.current = { kind: 'item', index, entry: game.backpack[index], name: item.name }; useIconDragPreview(event); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', item.name); }} onDragEnd={() => { draggedItem.current = null; setDragging(false); setDropTarget(null); setTrashNearby(false); }}><button className="item-use" onClick={() => useInventoryItem(item, index)} aria-label={`${trashMode ? 'Select for trash:' : item.kind !== 'gear' ? 'Inventory item' : item.slot === 'Relic' ? 'Drag to equip' : 'Equip'} ${item.name}`}><span className="inventory-item-icon" aria-hidden="true"><ItemIcon item={item} /></span><small style={{ fontSize: `${Math.max(5, Math.min(10, inventorySlotSize * 1.15 / item.name.length))}px` }}>{item.name}</small></button><span className="potion-tooltip" role="tooltip">{item.description}</span></div> : egg ? <div className="egg-inventory-slot"  draggable onDragStart={event => { draggedItem.current = { kind: 'egg', index: eggIndex, id: egg.id, name: eggName(egg) }; useIconDragPreview(event); event.dataTransfer.effectAllowed = 'move'; event.dataTransfer.setData('text/plain', eggName(egg)); }} onDragEnd={() => { draggedItem.current = null; setDragging(false); setDropTarget(null); setTrashNearby(false); }}><button className="egg-inventory" title={`${eggName(egg)} · ${eggWait(egg, now)}`} onClick={() => trashMode ? setTrashTarget({ kind: 'egg', index: eggIndex, id: egg.id, name: eggName(egg) }) : setEggIndex(eggIndex)}><EggIcon egg={egg} /><small>{eggName(egg)}</small><strong className={eggReady(egg, now) ? 'egg-ready-time' : ''}>{eggWait(egg, now)}</strong></button></div> : <span className="empty-slot" aria-label="Empty item slot" />}</div>; })}</div></section></div></div><button className="npc-help-button inventory-help-button" aria-label="Inventory information" onClick={() => setInventoryHelp(true)}>?</button>{inventoryHelp && <div className="npc-help-backdrop" onClick={() => setInventoryHelp(false)}><section className="npc-help-panel" role="dialog" aria-modal="true" aria-label="Inventory information" onClick={event => event.stopPropagation()}><button className="close-button" aria-label="Close information" onClick={() => setInventoryHelp(false)}>×</button><h3>Inventory</h3><p>Click armor or drag it to equip it. Drag relics to a relic slot and drag equipped gear back to the inventory to unequip it.</p><p>Drag an item near the trash to delete it. You will be asked to confirm.</p><p>Select a pet slot to choose a companion.</p></section></div>}</>}{trashTarget && <div className="egg-picker-backdrop"><section className="egg-picker-panel inventory-trash-confirm" role="alertdialog" aria-modal="true" aria-labelledby="trash-title"><h3 id="trash-title">Trash {trashTarget.name}?</h3><p>This item will be permanently removed.</p><div><button onClick={() => { setTrashTarget(null); setTrashMode(false); }}>Cancel</button><button className="trash-confirm-action" onClick={() => { setGame(previous => trashInventoryItem(previous, trashTarget)); setTrashTarget(null); setTrashMode(false); }}>Trash item</button></div></section></div>}{selectedEgg && <div className="egg-picker-backdrop"><section className="egg-picker-panel egg-hatch-panel" role="dialog" aria-modal="true" aria-label="Hatch egg"><EggIcon egg={selectedEgg} /><h3>{eggName(selectedEgg)}</h3><p>{eggReady(selectedEgg, now) ? 'Ready to hatch!' : `Hatches in ${eggWait(selectedEgg, now)}`}</p><button className="hatch-action" onClick={() => { const reason = hatchFailure(game, selectedEgg, now, true); if (reason) { setHatchError(reason); return; } hatchEgg(eggIndex, true); setEggIndex(null); }}>{eggReady(selectedEgg, now) ? 'Hatch egg' : `Hatch now · ${earlyHatchCost(selectedEgg, now)} gold`}</button><button className="hatch-close" onClick={() => setEggIndex(null)}>Close</button>{hatchError && <div className="hatch-error-backdrop"><div className="hatch-error" role="alertdialog" aria-modal="true" aria-label="Cannot hatch egg"><h3>Cannot hatch egg</h3><p>{hatchError}</p><button onClick={() => setHatchError('')}>OK</button></div></div>}</section></div>}{petPicker !== null && <PetPicker game={game} slot={petPicker} setGame={setGame} close={() => setPetPicker(null)} />}</>;
}
const PlayTimers = createContext(globalThis);

function PhoneMovement({ press, release }) {
  const directions = [
    ['w', '↑', 'Jump'], ['a', '←', 'Move left'], ['s', '↓', 'Crouch'], ['d', '→', 'Move right'], ['shift', 'Run', 'Sprint'],
  ];
  return <div className="phone-movement" role="group" aria-label="Movement controls">
    {directions.map(([key, symbol, label]) => <button key={key} type="button" className={`phone-move-${key}`} aria-label={label}
      onPointerDown={event => {
        if (event.button !== 0) return;
        event.preventDefault();
        event.currentTarget.setPointerCapture(event.pointerId);
        press(key);
      }}
      onLostPointerCapture={event => { release(key); }}>
      {symbol}
    </button>)}
  </div>;
}

function PhoneRotatePrompt() {
  const prompt = useRef(null);
  useLayoutEffect(() => { prompt.current?.focus(); }, []);
  return <div className="phone-rotate-backdrop">
    <section className="phone-rotate-prompt" ref={prompt} tabIndex={-1} role="dialog" aria-modal="true" aria-labelledby="phone-rotate-title">
      <svg width="64" height="45" viewBox="0 0 64 45" aria-hidden="true">
        <rect x="4" y="12" width="39" height="28" rx="4" fill="none" stroke="currentColor" strokeWidth="3" />
        <path d="M37 21v10M47 7c8 3 12 10 12 18m-6-4 6 5 4-6" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
      <h2 id="phone-rotate-title">Rotate your phone</h2>
      <p>Turn your phone sideways to play. The game will resume in landscape.</p>
    </section>
  </div>;
}

function App() {
  const [phone] = useState(isPhoneBrowser);
  const [viewport, setViewport] = useState(() => [window.innerWidth, window.innerHeight]);
  useEffect(() => {
    const resize = () => setViewport([window.innerWidth, window.innerHeight]);
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);
  const [viewportWidth, viewportHeight] = viewport;
  const portrait = viewportHeight >= viewportWidth;
  const phoneWidth = Math.max(860, Math.round(viewportWidth / viewportHeight * 640));
  const viewScale = phone ? Math.min(viewportWidth / phoneWidth, viewportHeight / 640)
    : Math.min(viewportWidth / 960, viewportHeight / 720) * 0.85;
  const [playTimers] = useState(() => phone ? createPlayTimers() : globalThis);
  const { setTimeout, clearTimeout, setInterval, clearInterval } = playTimers;
  useEffect(() => () => { if (phone) playTimers.clear(); }, [phone, playTimers]);
  const [pendingPhoneAction, setPendingPhoneAction] = useState(null);
  function whenLandscape(action) {
    if (phone && portrait) setPendingPhoneAction(() => action);
    else action();
  }
  const [autosave, setAutosave] = useState(autosaveEnabledByDefault);
  const [saved, setSaved] = useState(() => autosaveEnabledByDefault() ? loadSave(AUTOSAVE_KEY) : null);
  const [game, setGame] = useState(() => {
    if (!saved?.game) return newGame();
    const restored = migrateGame(saved.game);
    const area = ADVENTURE_AREAS.includes(saved.scene) ? saved.scene : saved.game.enemyAppearance?.area;
    if (area && !restored.worldAreas[area] && Array.isArray(saved.world?.enemies)) restored.worldAreas = { ...restored.worldAreas, [area]: { roster: saved.world.enemies, defeatedUntil: {} } };
    return restored;
  });
  useEffect(() => {
    if (![game.cards, game.hand, game.draw, game.discard].some(cards => cards.some(card => retiredCards.has(card.role) || (cardRarity(card) === 'common' && (cardLevel(card) > 1 || ((shopCards.find(item => item.role === card.role) || starterPrices[card.role]) && card.value !== (shopCards.find(item => item.role === card.role) || starterPrices[card.role]).value)))))) return;
    setGame(previous => migrateGame(previous));
  }, [game.cards, game.hand, game.draw, game.discard]);
  const [scene, setScene] = useState(() => saved?.scene === 'house' ? 'base' : saved?.scene || 'base');
  const [runStarted, setStarted] = useState(false);
  const wonRun = !!game.route?.won && game.result === 'You win!';
  const gameOver = runStarted && (game.result === 'You lost!' || wonRun && (scene !== 'battle' || game.battleConcluded));
  const [showBattleMilestones, setShowBattleMilestones] = useState(false);
  const started = runStarted && !gameOver;
  const [tutorialChoice, setTutorialChoice] = useState(false);
  const tutorialStarted = useRef(false);
  useLayoutEffect(() => {
    if (!runStarted || !game.runId || (!gameOver && !(scene === 'battle' && game.health <= 0 && !game.result))) return;
    try { localStorage.setItem(endedRunKey(game.runId), JSON.stringify({ victory: wonRun, report: game.deathReport || game.victoryReport || runSummary(game) })); } catch { /* A blocked browser store cannot retain the result. */ }
  }, [runStarted, gameOver, wonRun, scene, game]);
  const [mainMenuPage, setMainMenuPage] = useState('main');
  const [opening, setOpening] = useState(false);
  const [showChangelog, setShowChangelog] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [settingsTab, setSettingsTab] = useState('general');
  const [debugClicks, setDebugClicks] = useState(0);
  const [debugPicker, setDebugPicker] = useState(null);
  const debugUnlocked = debugClicks >= 3;
  function unlockDebug() {
    if (debugUnlocked) return;
    setDebugClicks(debugClicks + 1);
    if (debugClicks === 2) {
      setBinding(null);
      setSettingsTab('debug');
    }
  }
  const [movementPreview, setMovementPreview] = useState('walk');
  const [binding, setBinding] = useState(null);
  const [controls, setControls] = useState(() => { try { return { ...defaultControls, ...JSON.parse(localStorage.getItem('grimdraw-controls-v1') || '{}') }; } catch { return { ...defaultControls }; } });
  useEffect(() => { try { localStorage.setItem('grimdraw-controls-v1', JSON.stringify(controls)); } catch { /* Settings remain available for this session. */ } }, [controls]);
  useEffect(() => {
    if (!showSettings || !binding) return;
    const capture = event => {
      if (document.querySelector('.phone-rotate-backdrop')) return;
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
  const [doorWalk, setDoorWalk] = useState(null);
  const [doorArrival, setDoorArrival] = useState(null);
  const phonePaused = phone && portrait && !!(pendingPhoneAction || started || opening || tutorialChoice || saveLoading || newGameFade);
  const phoneGameView = phone && !!(started || opening || tutorialChoice || saveLoading || newGameFade);
  const pausedRef = useRef(phonePaused);
  pausedRef.current = phonePaused;
  useLayoutEffect(() => {
    if (!phone) return;
    playTimers.setPaused(phonePaused);
    if (!portrait && pendingPhoneAction) {
      setPendingPhoneAction(null);
      pendingPhoneAction();
    }
  }, [phone, portrait, phonePaused, pendingPhoneAction, playTimers]);
  const doorTimer = useRef(null);
  const arrivalTimer = useRef(null);
  useEffect(() => () => { clearTimeout(doorTimer.current); clearTimeout(arrivalTimer.current); }, []);
  function walkThroughDoor(x, destination, onExit) {
    if (doorTimer.current || transitionRef.current) return;
    playSound('enterDoor');
    setWalking(false);
    setCrouching(false);
    jumpInProgress.current = false;
    setJumping(false);
    setJumpHeight(0);
    movementKeys.current = { a: false, d: false, shift: false };
    setFacing(x < position ? 'left' : 'right');
    setDoorWalk({ x, destination });
    doorTimer.current = setTimeout(() => {
      doorTimer.current = null;
      onExit();
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : DOOR_EXIT_MS);
  }
  function arriveThroughDoor(x, playerX) {
    setDoorWalk(null);
    setPosition(playerX);
    setFacing(playerX < x ? 'left' : 'right');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    clearTimeout(arrivalTimer.current);
    const delay = 55;
    setDoorArrival({ x, origin: scene, delay });
    arrivalTimer.current = setTimeout(() => setDoorArrival(null), DOOR_ARRIVAL_MS + delay);
  }
  const transitionRef = useRef(false);
  const [edgeTravel, setEdgeTravel] = useState(null);
  const transitioning = !!edgeTravel || !!areaTransition || !!saveLoading || !!newGameFade || doorWalk !== null || doorArrival !== null;
  function changeScene(next, apply = () => {}, silent = false, direction, viaDoor = false) {
    if (transitionRef.current) return;
    setWalking(false);
    jumpInProgress.current = false; setJumping(false); setJumpHeight(0);
    movementKeys.current = { a: false, d: false, shift: false };
    function finishSceneChange() {
      apply();
      if (next === 'base' && scene !== 'base') setGame(previous => previous.cardRemovedThisVisit ? { ...previous, cardRemovedThisVisit: false } : previous);
      setScene(next);
    }
    if (!started || !isWorldArea(next) || !(isWorldArea(scene) || scene === 'battle') || (scene === next && !viaDoor)) {
      finishSceneChange();
      return;
    }
    transitionRef.current = true;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const from = isWorldArea(scene) ? scene : game.enemyAppearance?.area;
    const imageReady = preloadAreaImage(next);
    const waitForTravel = ms => new Promise(resolve => setTimeout(resolve, ms));
    const reveal = (view, ms) => {
      finishSceneChange();
      setAreaTransition({ ...view, phase: 'reveal', duration: ms });
      setTimeout(() => {
        setAreaTransition(null);
        setEdgeTravel(null);
        transitionRef.current = false;
      }, ms);
    };
    if (direction && !reducedMotion) {
      setEdgeTravel({ direction, phase: 'depart' });
      const view = { area: next, from, direction, silent: true };
      Promise.all([imageReady, waitForTravel(EDGE_WALK_MS)]).then(async () => {
        if (pausedRef.current) await waitForTravel(0);
        setAreaTransition({ ...view, phase: 'pan' });
        await waitForTravel(EDGE_SWEEP_MS);
        setEdgeTravel({ direction, phase: 'arrive' });
        reveal(view, EDGE_REVEAL_MS);
      });
      return;
    }
    const cover = viaDoor ? DOOR_BLEND_MS : isWorldArea(scene) && !reducedMotion ? AREA_TRAVEL_COVER_MS : 250;
    const revealTime = viaDoor ? DOOR_REVEAL_MS : isWorldArea(scene) && !reducedMotion ? AREA_TRAVEL_REVEAL_MS : 300;
    const view = { area: next, from, silent: silent || viaDoor || scene === 'battle', viaDoor };
    setAreaTransition({ ...view, phase: 'cover', duration: cover });
    Promise.all([imageReady, waitForTravel(cover)]).then(async () => {
      if (pausedRef.current) await waitForTravel(0);
      reveal(view, revealTime);
    });
  }
  const [audioChoice, setAudioChoice] = useState(savedAudioChoice);
  const [presentation, setPresentation] = useState(battlePreferences);
  const fightPace = presentation.fast ? .55 : 1;
  const fightTime = milliseconds => Math.round(milliseconds * fightPace);
  const effectAudio = useRef(null);
  const [effectsReady, setEffectsReady] = useState(false);
  const lastButtonHoverSound = useRef(-Infinity);
  const previousHand = useRef(new Set());
  const openingHand = useRef(false);
  const [handDeal, setHandDeal] = useState(null);
  useEffect(() => {
    try { localStorage.setItem('grimdraw-battle-preferences', JSON.stringify(presentation)); } catch {}
  }, [presentation]);
  const playSound = useCallback((kind, delay = 0, volume = 1) => {
    const context = effectAudio.current;
    if (pausedRef.current || !audioChoice || !presentation.sound || !context || context.state !== 'running') return;
    const moment = context.currentTime;
    if (kind === 'buttonHover') {
      if (moment - lastButtonHoverSound.current < .09) return;
      lastButtonHoverSound.current = moment;
    }
    playEffect(context, kind, volume * presentation.sound / 100, moment + delay);
  }, [audioChoice, presentation.sound]);
  useLayoutEffect(() => {
    if (!started || scene !== 'battle') return;
    const incoming = game.hand.filter(card => !previousHand.current.has(card.id));
    previousHand.current = new Set(game.hand.map(card => card.id));
    if (!incoming.length || game.result) return;

    const opening = openingHand.current;
    openingHand.current = false;
    const lead = opening ? Math.round(150 * fightPace) : 0;
    if (opening) playSound('handShuffle');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      playSound('cardDraw', lead / 1000);
      return;
    }

    const duration = Math.round(310 * fightPace);
    const stagger = Math.round(Math.min(75, 360 / Math.max(1, incoming.length - 1)) * fightPace);
    const delays = new Map(incoming.map((card, index) => [card.id, lead + index * stagger]));
    for (const delay of delays.values()) playSound('cardDraw', delay / 1000);
    setHandDeal({ delays, duration, end: lead + (incoming.length - 1) * stagger + duration });
  }, [started, scene, game.hand, game.result, fightPace, playSound]);
  useEffect(() => {
    if (!handDeal) return;
    const timer = setTimeout(() => setHandDeal(null), handDeal.end);
    return () => clearTimeout(timer);
  }, [handDeal]);
  function cardSoundTarget(target) {
    const card = target.closest('.card');
    return card && !card.closest('[aria-hidden="true"], .pack-shuffling, .battle-card-flight') ? card : null;
  }
  function playClickSound(event) {
    if (event.target.closest(':disabled, [aria-disabled="true"], [data-sound-preview]')) return;
    if (cardSoundTarget(event.target)) playSound('cardClick');
    else if (event.target.closest('button, [role="button"]')) playSound('buttonClick');
  }
  function playHoverSound(event) {
    if (event.pointerType === 'touch' || (event.type === 'focus' && !event.target.matches(':focus-visible'))) return;
    const card = cardSoundTarget(event.target);
    const item = card || event.target.closest('button, [role="button"], .merchant-modal .shop-item');
    if (!item || !event.currentTarget.contains(item) || (!card && item.matches(':disabled, [aria-disabled="true"]'))) return;
    if (event.relatedTarget instanceof Node && item.contains(event.relatedTarget)) return;
    playSound(card ? presentation.cardHover : 'buttonHover');
  }
  const [audioPrompt, setAudioPrompt] = useState(true);
  const menuAudio = useRef(null);
  const homeAudio = useRef(null);
  const fightAudio = useRef(null);
  const nextFightAudio = useRef(null);
  const desertAudio = useRef(null);
  const fightPlayer = useRef(null);
  const [nowPlaying, setNowPlaying] = useState(null);
  const trackNoticeTimer = useRef(null);
  const activeTrack = phonePaused ? null : !started ? 'menu' : (scene === 'battle' && !game.result) || scene === 'encounter' ? 'fight' : scene === 'desert' ? 'desert' : 'home';
  useEffect(() => {
    if (!fightTracks.length) return;
    let trackId = 0;
    const player = createFightMusic([fightAudio.current, nextFightAudio.current], fightTracks, shuffle, src => {
      const name = decodeURIComponent(src.split('/').at(-1)).replace(/\.[^.]+$/, '');
      setNowPlaying({ id: ++trackId, name });
      clearTimeout(trackNoticeTimer.current);
      trackNoticeTimer.current = setTimeout(() => setNowPlaying(null), 4800);
    });
    fightPlayer.current = player;
    return () => {
      clearTimeout(trackNoticeTimer.current);
      player.destroy();
      fightPlayer.current = null;
    };
  }, []);
  const fightVolume = audioChoice ? musicVolume('fight', presentation.music) : 0;
  useEffect(() => {
    fightPlayer.current?.setPaused(phonePaused);
    if (phonePaused) return;
    fightPlayer.current?.setVolume(activeTrack === 'fight' ? fightVolume : 0);
  }, [activeTrack, fightVolume, phonePaused]);
  function chooseFightMusic() {
    setNowPlaying(null);
    // Start on the input that begins the fight so browsers can authorize playback.
    fightPlayer.current?.begin(fightVolume);
  }
  const startAudio = useCallback(() => {
    if (pausedRef.current) return;
    if (!effectAudio.current && window.AudioContext) {
      effectAudio.current = new window.AudioContext();
      setEffectsReady(true);
    }
    if (effectAudio.current && effectAudio.current.state !== 'running') effectAudio.current.resume().catch(() => {});
    if (activeTrack === 'fight') {
      fightPlayer.current?.resume();
      return;
    }
    const audio = { menu: menuAudio, home: homeAudio, desert: desertAudio }[activeTrack]?.current;
    if (presentation.music && audio?.paused && !audio.error) {
      audio.volume = musicVolume(activeTrack, presentation.music);
      audio.play().catch(() => {});
    }
  }, [activeTrack, presentation.music]);
  useEffect(() => {
    if (!phone || !audioChoice) return;
    if (phonePaused) effectAudio.current?.suspend().catch(() => {});
    else if (effectAudio.current?.state === 'suspended') effectAudio.current.resume().catch(() => {});
  }, [phone, phonePaused, audioChoice]);
  function chooseAudio(enabled) {
    if (enabled) startAudio();
    setAudioChoice(enabled);
    try { localStorage.setItem(audioPreferenceKey, String(enabled)); } catch {}
  }
  useEffect(() => {
    if (!audioChoice) return;
    // A saved preference may still need a fresh gesture to unlock browser audio.
    const unlockAudio = event => { if (event.isTrusted) startAudio(); };
    window.addEventListener('click', unlockAudio, true);
    window.addEventListener('keydown', unlockAudio, true);
    return () => {
      window.removeEventListener('click', unlockAudio, true);
      window.removeEventListener('keydown', unlockAudio, true);
    };
  }, [audioChoice, startAudio]);
  useEffect(() => {
    const tracks = { menu: menuAudio.current, home: homeAudio.current, desert: desertAudio.current };
    if (!activeTrack) {
      Object.values(tracks).forEach(audio => audio.pause());
      return;
    }
    const cleanup = Object.entries(tracks).map(([name, audio]) => {
      const target = audioChoice && name === activeTrack ? musicVolume(name, presentation.music) : 0;
      if (target && audio.paused) { audio.volume = 0; audio.play().catch(() => {}); }
      const initial = audio.volume;
      const startedAt = performance.now();
      let frame;
      function fade(timestamp) {
        const progress = Math.max(0, Math.min(1, (timestamp - startedAt) / 900));
        audio.volume = initial + (target - initial) * progress;
        if (progress < 1) frame = requestAnimationFrame(fade);
        else if (!target) audio.pause();
      }
      frame = requestAnimationFrame(fade);
      return () => {
        cancelAnimationFrame(frame);
        if (!audio.isConnected) audio.pause();
      };
    });
    return () => cleanup.forEach(stop => stop());
  }, [audioChoice, activeTrack, presentation.music]);
  const [position, setPosition] = useState(() => typeof saved?.position === 'number' ? Math.max(3, Math.min(91, saved.position)) : 12);
  const playerPositionRef = useRef(position);
  playerPositionRef.current = position;
  const [jumping, setJumping] = useState(false);
  const [jumpHeight, setJumpHeight] = useState(0);
  const jumpInProgress = useRef(false);
  const jumpElapsed = useRef(0);
  useEffect(() => {
    if (!jumping) { jumpElapsed.current = 0; return; }
    if (phonePaused) return;
    let frame, last;
    function animateJump(time) {
      if (last !== undefined) jumpElapsed.current += time - last;
      last = time;
      const progress = Math.min(1, jumpElapsed.current / 1300);
      setJumpHeight(jumpArcHeight(progress));
      if (progress < 1) frame = requestAnimationFrame(animateJump);
      else { jumpInProgress.current = false; setJumpHeight(0); setJumping(false); }
    }
    frame = requestAnimationFrame(animateJump);
    return () => cancelAnimationFrame(frame);
  }, [jumping, phonePaused]);
  const [crouching, setCrouching] = useState(false);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState('right');
  const [playerReaction, setPlayerReaction] = useState(null);
  const reactToCampNpc = useCallback(line => {
    const options = line.endsWith('?') ? ['shrug', 'scratch', 'question'] : ['shrug', 'scratch'];
    const pose = options[Math.floor(Math.random() * options.length)];
    setPlayerReaction({ pose, id: Date.now() });
  }, []);

  const movementKeys = useRef({ a: false, d: false, shift: false });
  const [enemies, setEnemies] = useState(() => Array.isArray(saved?.world?.enemies) ? saved.world.enemies : createEnemies());
  const [chests, setChests] = useState(() => Array.isArray(saved?.world?.chests) ? saved.world.chests : createChests());
  const [chestReward, setChestReward] = useState(null);
  const [recentRoomChest, setRecentRoomChest] = useState(null);
  const roomExitUnlocked = scene === routeArea(game.route) && recentRoomChest?.scene !== scene && routeExitReady(game);
  const [openingChest, setOpeningChest] = useState(null);
  const chestOpeningTimer = useRef(null);
  useEffect(() => () => clearTimeout(chestOpeningTimer.current), []);
  const claimedChests = useRef(new Set((saved?.world?.chests || []).filter(chest => chest.opened).map(chest => chest.id)));
  const [stock, setStock] = useState(() => {
    const shop = saved?.world?.shop;
    return Array.isArray(shop?.stock) && shop.refreshAt > Date.now() ? restoreMerchantStock(shop.stock) : rollMerchantStock();
  });
  const [shopRefreshAt, setShopRefreshAt] = useState(() => saved?.world?.shop?.refreshAt > Date.now() && Array.isArray(saved?.world?.shop?.stock) ? saved.world.shop.refreshAt : Date.now() + 180000);
  const safeUntil = useRef(0);
  useEffect(() => {
    const area = game.worldAreas?.[scene];
    if (!started || transitioning || !ADVENTURE_AREAS.includes(scene) || !area || area.rosterVersion >= 2 || scene === 'cave') return;
    const updated = expandAreaRoster(scene, area, game.level);
    const previousIds = new Set((area.roster || []).map(enemy => enemy.id));
    const added = (updated.roster || []).filter(enemy => !previousIds.has(enemy.id));
    setGame(previous => previous.worldAreas?.[scene] !== area ? previous : { ...previous, worldAreas: { ...previous.worldAreas, [scene]: updated } });
    if (scene === 'cave') { const allowed = new Set((updated.roster || []).map(enemy => enemy.id)); setEnemies(previous => [...previous.filter(enemy => allowed.has(enemy.id)), ...added.filter(enemy => !previous.some(item => item.id === enemy.id))]); }
    else if (added.length) setEnemies(previous => [...previous, ...added.filter(enemy => !previous.some(item => item.id === enemy.id))]);
    if (added.length) safeUntil.current = Math.max(safeUntil.current, Date.now() + 2500);
  }, [started, transitioning, scene, game.worldAreas, game.level, game.questProgress, game.questClaimed]);
  const [autosaving, setAutosaving] = useState(false);
  const [, setSlotRevision] = useState(0);
  const autosaveSnapshot = useRef(null);
  autosaveSnapshot.current = { version: 1, game, scene, position, world: { enemies, chests, shop: { stock, refreshAt: shopRefreshAt } } };
  useEffect(() => {
    if (!autosave || !started || saveLoading) { setAutosaving(false); return; }
    let hideTimer;
    const save = () => {
      try {
        writeGameSave(AUTOSAVE_KEY, autosaveSnapshot.current, battleFrame.current, () => setSlotRevision(value => value + 1));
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
        writeGameSave(AUTOSAVE_KEY, autosaveSnapshot.current, battleFrame.current, () => setSlotRevision(value => value + 1));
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
  useEffect(() => {
    const timer = setInterval(() => setShopNow(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (started && game.bagCapacity > 25) setGame(previous => previous.bagCapacity > 25 ? { ...previous, bagCapacity: 25 } : previous);
  }, [started, game.bagCapacity]);
  useEffect(() => {
    if (shopNow < shopRefreshAt) return;
    setStock(rollMerchantStock());
    setShopRefreshAt(Date.now() + 180000);
  }, [shopNow, shopRefreshAt]);
  useEffect(() => {
    if (!started || shopNow < (game.blacksmith?.refreshAt || 0)) return;
    setGame(previous => shopNow < (previous.blacksmith?.refreshAt || 0) ? previous : { ...previous, blacksmith: newBlacksmith(previous.blacksmith?.lastOffered || [], shopNow) });
  }, [started, shopNow, game.blacksmith?.refreshAt]);
  useEffect(() => {
    if (!started || !expeditionUnlocked(game) || (game.questRefreshAt && shopNow < game.questRefreshAt)) return;
    setGame(previous => refreshQuests(previous, shopNow));
  }, [started, shopNow, game.questRefreshAt, game.questClaimed]);
  useEffect(() => {
    if (!started) return;
    const { pending, flags } = progressUpdates(game, shopNow);
    if (pending.length) { setNotices(previous => [...previous, ...pending]); setGame(previous => ({ ...previous, notified: { ...previous.notified, ...flags } })); }
  }, [started, game.level, game.questProgress, game.questClaimed, game.quests, game.questBaselines, game.notified, game.eggs, shopNow]);
  useEffect(() => { if (started) setGame(previous => syncNestEggs(capSavedPetChances(updateMythicalEggTimers(previous, shopNow)), shopNow)); }, [started, shopNow, game.equipment]);
  const eligibleStock = stock.filter(merchantCardAllowed);
  const visibleStock = expeditionUnlocked(game) ? eligibleStock
    : game.tutorial.bought ? [] : [{ ...shopCards[0], stockId: 'tutorial-slash' }];
  const secondsToRefresh = Math.max(0, Math.ceil((shopRefreshAt - shopNow) / 1000));
  const [npcs, setNpcs] = useState(campResidents);
  const [rescueDialogue, setRescueDialogue] = useState(null);
  const availableNpcs = npcs.filter(npc => game.introducedNpcs?.[npc.name]);
  const closestNpc = availableNpcs.reduce((best, npc) => !best || Math.abs(position - npc.x) < Math.abs(position - best.x) ? npc : best, null);
  const nearbyResident = scene === 'base' && closestNpc && Math.abs(position - closestNpc.x) <= 4 ? closestNpc.name : null;
  const nearby = scene === 'base' ? (position >= 89 ? 'Explore' : position <= 5 && !game.tutorial.completed && !game.tutorial.skipped ? 'Cave' : nearTent(position) ? 'Quests' : Math.abs(position - 53) <= 4 ? 'Campfire' : nearbyResident) : null;
  const [lastMerchantTip, setLastMerchantTip] = useState(null);
  const [notices, setNotices] = useState([]);
  const previousQuests = useRef(new Set(activeQuests(game).map(quest => quest.id)));
  useEffect(() => {
    const quests = activeQuests(game);
    const added = quests.filter(quest => !previousQuests.current.has(quest.id));
    previousQuests.current = new Set(quests.map(quest => quest.id));
    if (started && added.length) setNotices(previous => [...previous, ...added.map(quest => `Quest added: ${quest.name}`)]);
  }, [started, game.quests, game.questClaimed, game.tutorial?.rescueBriefed]);

  useEffect(() => { if (!notices.length) return; const timer = setTimeout(() => setNotices(previous => previous.slice(1)), 4000); return () => clearTimeout(timer); }, [notices]);
  const [showDeck, setShowDeck] = useState(false);
  const [deckTab, setDeckTab] = useState('battle');
  const [saveMessage, setSaveMessage] = useState('');
  const [slotMode, setSlotMode] = useState(null);
  const [slotConfirm, setSlotConfirm] = useState(null);
  const [activeMenu, setMenu] = useState(null);
  const menu = game.pendingChestCards?.length ? 'Chest cards' : activeMenu;
  const campTalk = Object.hasOwn(campTalkLines, menu) ? menu : null;
  const campTalkIndexes = useRef({});
  function openResidentDialogue(npc) {
    if (npc === 'Merchant' && game.tutorial.briefingPending) {
      setMenu('Expedition briefing');
      return;
    }
    const name = residentNames[npc];
    const lines = campTalkLines[name];
    if (lines) campTalkIndexes.current[name] = ((campTalkIndexes.current[name] ?? -1) + 1) % lines.length;
    setMenu(npc === 'Merchant' ? 'Merchant dialogue' : name);
  }
  const rescueRoom = rockyRoom(game);
  const rescue = scene === 'cave' && !game.tutorial.completed ? rockyRescues[rescueRoom - 1] : null;
  const rescueReady = !!rescue && roomCleared(game.worldAreas?.cave);
  const storyLock = rescueReady || !!openingChest || !!game.tutorial.skipGiftsNotice;
  useEffect(() => {
    if (!started || transitioning || !rescueReady || menu || game.tutorial.rescueLesson) return;
    const timer = setTimeout(() => setRescueDialogue(rescueRoom), 650);
    return () => clearTimeout(timer);
  }, [started, transitioning, rescueReady, rescueRoom, menu, game.tutorial.rescueLesson]);
  function dismissStarterGifts(openInventory) {
    setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, skipGiftsNotice: false } }));
    if (openInventory) setMenu('Inventory');
  }
  function finishRescue() {
    const room = rescueRoom;
    if (game.tutorial.rescueLesson !== 'done' || !rescueReady || transitionRef.current) return;
    const last = room === rockyRescues.length;
    const next = last ? null : createRockyRoom(room + 1);
    const destination = last ? 'base' : 'cave';
    walkThroughDoor(8, destination, () => changeScene(destination, () => {
      setGame(previous => completeRockyRescue(previous, room));
      setRescueDialogue(null);
      setNotices(previous => [...previous, `${rescue.name} rescued · +${rescue.gold} gold`]);
      setEnemies(next ? next.roster : []);
      setChests([]);
      arriveThroughDoor(last ? 7 : 91, last ? 12 : 86);
      safeUntil.current = Date.now() + 1500;
    }, true, null, true));
  }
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
  const showSkillsIntro = started && expeditionUnlocked(game) && !game.skillsIntroduced && ['base', ...ROUTE_AREAS, 'tower'].includes(scene) && !menu && !showDeck && !showSettings;
  const [petFrame, setPetFrame] = useState(0);
  useEffect(() => { if (!petReveal || petReveal.done) return; const timer = setInterval(() => setPetFrame(value => value + 1), 80); const finish = setTimeout(() => setPetReveal(current => current ? { ...current, done: true } : null), 2200); return () => { clearInterval(timer); clearTimeout(finish); }; }, [petReveal?.done, !!petReveal]);
  const [packSpin, setPackSpin] = useState(null);
  const visibleMerchantRoles = menu === 'Merchant' && merchantTab === 'cards' && !packSpin && !showDeck && !showSettings && !slotMode
    ? visibleStock.map(card => card.role).join(',')
    : '';
  useEffect(() => {
    if (visibleMerchantRoles) setGame(previous => markCardsSeen(previous, visibleMerchantRoles.split(',').map(role => ({ role }))));
  }, [visibleMerchantRoles]);
  const revealedPack = packSpin?.done ? packSpin.cards : null;
  useEffect(() => {
    if (revealedPack) setGame(previous => markCardsSeen(previous, revealedPack));
  }, [revealedPack]);
  const [packSale, setPackSale] = useState(null);
  const [cardSaleConfirm, setCardSaleConfirm] = useState(null);
  const [packFrame, setPackFrame] = useState(0);
  useEffect(() => { if (!packSpin || packSpin.done) return; const timer = setInterval(() => setPackFrame(value => value + 1), 80); const finish = setTimeout(() => setPackSpin(current => current ? { ...current, done: true } : null), 2200); return () => { clearInterval(timer); clearTimeout(finish); }; }, [packSpin?.done, !!packSpin]);
  useEffect(() => {
    if (menu === 'Merchant') setMerchantTab('cards');
  }, [menu]);
  const [theme, setTheme] = useState(defaultTheme);
  useEffect(() => { try { localStorage.setItem('grimdraw-theme', theme); } catch {} document.body.style.background = theme === 'light' ? '#d7cfc0' : '#101116'; }, [theme]);
  const battleFrame = useRef(null);
  const impactAnimations = useRef(new Map());
  const [playingCard, setPlayingCard] = useState(null);
  const playedCardOrigin = useRef(null);
  const [cardActionStarted, setCardActionStarted] = useState(false);
  const [attackHitIndex, setAttackHitIndex] = useState(0);
  const [shadowHit, setShadowHit] = useState(null);
  const [settledAttackHits, setSettledAttackHits] = useState({});
  const [coinChange, setCoinChange] = useState(null);
  const previousGold = useRef(game.gold);
  const previousSoundState = useRef(game);
  const coinSequence = useRef(0);
  useEffect(() => {
    const difference = game.gold - previousGold.current;
    previousGold.current = game.gold;
    if (difference) setCoinChange({ difference, id: ++coinSequence.current });
    if (runStarted && difference) playSound(goldSoundCue(presentation.goldSound, difference > 0));
  }, [game.gold, runStarted, presentation.goldSound, playSound]);
  useEffect(() => { if (!coinChange) return; const timer = setTimeout(() => setCoinChange(null), 1600); return () => clearTimeout(timer); }, [coinChange]);
  useEffect(() => {
    const previous = previousSoundState.current;
    previousSoundState.current = game;
    if (!runStarted) return;

    if (scene === 'battle') {
      if (game.block > previous.block) playSound('block');
      const impact = game.playerImpact;
      if (impact && impact !== previous.playerImpact) {
        if (impact.brokeBlock) playSound('shieldBreak');
        else if (impact.absorbed && !impact.damage) playSound('shieldHit');
        if (impact.damage) playSound('playerHurt', impact.brokeBlock ? .045 : 0);
      } else if (game.health < previous.health) {
        playSound('playerHurt');
      }
      const landedPetCue = game.phase === 'pet-attack' && game.petCue?.landed;
      if (landedPetCue && (!previous.petCue?.landed || previous.petCue.sequence !== game.petCue.sequence)) {
        playSound(game.petCue.damage > 0 && game.enemyHealth <= 0 ? 'finishingImpact' : 'petHit');
      }
    }

    if (scene === 'battle' && (game.reward?.gained || 0) > (previous.reward?.gained || 0)) playSound('xp', .22);
    if (game.result === 'You win!' && previous.result !== game.result) playSound('victory', .1);
    if (game.level > previous.level && scene !== 'battle') playSound('levelUp');
    if (routeShards(game.route).length > routeShards(previous.route).length) {
      setNotices(notices => [...notices, `Sun shard recovered · ${routeShards(game.route).length} / 4`]);
    }
  }, [game, runStarted, scene, playSound]);
  function talkToNpc(name) {
    setGame(previous => ({ ...previous, metNpcs: { ...previous.metNpcs, [name]: true } }));
    setMenu(name);
  }
  function healAtCampfire() {
    setGame(previous => ({ ...previous, health: previous.maxHealth, tutorial: previous.tutorial.campfirePrompt ? { ...previous.tutorial, campfireIntroduced: true } : previous.tutorial }));
  }
  function enterArea(area, nextRoute = game.route, throughDoor = false) {
    const blocked = areaAccessMessage({ ...game, route: nextRoute }, area);
    if (blocked) { setAreaWarning(blocked); return; }
    const stored = game.worldAreas?.[area];
    const cave = area === 'cave';
    const sameRoom = cave ? stored?.tutorialRoom === rockyRoom(game)
      : stored?.routeRoom === nextRoute.room && (stored.rosterVersion === 3 || area === 'tower' && nextRoute.room < TOWER_FLOORS || Object.keys(stored.defeatedUntil || {}).length > 0);
    const areaData = cave
      ? sameRoom ? stored : createRockyRoom(rockyRoom(game))
      : sameRoom ? stored : createRouteRoom(nextRoute, game.level);
    const chestArea = cave ? { chests: [] }
      : ensureRouteChest(nextRoute, sameRoom ? game.chestAreas?.[area] : null);
    const route = cave ? nextRoute : { ...nextRoute, revealed: Math.max(nextRoute.revealed, nextRoute.index + 1) };
    changeScene(area, () => {
      if (scene === 'base') playSound('enterArea');
      if (!throughDoor) setFacing(cave ? 'left' : 'right');
      setGame(previous => ({ ...previous, route, worldAreas: { ...previous.worldAreas, [area]: areaData }, chestAreas: { ...previous.chestAreas, [area]: chestArea } }));
      setEnemies(visibleAreaEnemies(areaData)); setChests(chestArea.chests);
      claimedChests.current = new Set(chestArea.chests.filter(chest => chest.opened).map(chest => chest.id));
      if (throughDoor) arriveThroughDoor(3, 10);
      else setPosition(cave ? 86 : 6);
      safeUntil.current = Date.now() + 1500;
    }, true, throughDoor ? null : cave ? 'left' : 'right', throughDoor);
  }
  function debugTravelToRoom(area, room) {
    if (!debugUnlocked || !started || transitioning || game.pendingChestCards?.length) return;
    const cave = area === 'cave';
    const camp = area === 'base';
    const route = game.route || createExpedition();
    const index = route.order.indexOf(area);
    const count = cave ? rockyRescues.length : camp ? 1 : routeRoomCount(area);
    if ((!cave && !camp && index < 0) || !Number.isInteger(room) || room < 1 || room > count) return;
    const nextRoute = cave || camp ? route : { ...route, index, room, won: false, revealed: Math.max(route.revealed, index + 1) };
    const roomData = camp ? null : cave ? createRockyRoom(room) : createRouteRoom(nextRoute, game.level);
    const chestData = camp || cave ? { chests: [] } : createRouteChestArea(nextRoute);
    setDebugPicker(null);
    setShowSettings(false);
    setMenu(null);
    setShowDeck(false);
    setRescueDialogue(null);
    setShowBattleMilestones(false);
    setChestReward(null);
    setRecentRoomChest(null);
    changeScene(area, () => {
      setGame(previous => {
        const active = scene === 'battle'
          ? { ...newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous),
            health: previous.health, maxHealth: previous.maxHealth, power: previous.power }
          : previous;
        return {
          ...active, route: nextRoute,
          worldAreas: roomData ? { ...active.worldAreas, [area]: roomData } : active.worldAreas,
          chestAreas: roomData ? { ...active.chestAreas, [area]: chestData } : active.chestAreas,
          tutorial: cave ? { ...active.tutorial, rockyRoom: room, rescueLesson: undefined } : active.tutorial,
        };
      });
      setEnemies(roomData?.roster || []);
      setChests(chestData.chests);
      claimedChests.current = new Set();
      setPosition(camp ? 12 : cave ? 86 : 6);
      setFacing(cave ? 'left' : 'right');
      safeUntil.current = Date.now() + 1500;
    }, true);
  }
  function confirmCampExit(area = routeArea(game.route)) {
    const blocked = areaAccessMessage(game, area);
    if (blocked) { setAreaWarning(blocked); return; }
    setMenu(area === 'cave' ? 'Enter Rocky Pass' : 'Enter expedition');
  }
  function confirmRoomEntry() {
    setMenu(null);
    enterArea(menu === 'Enter Rocky Pass' ? 'cave' : routeArea(game.route));
  }
  function openRoomExit() {
    if (scene !== routeArea(game.route)) return;
    if (!roomCleared(game.worldAreas?.[scene])) { setAreaWarning('Clear every enemy before moving on.'); return; }
    if (!roomExitUnlocked) { setAreaWarning('Finish opening the room chest before moving on.'); return; }
    setMenu('Room exit');
  }
  function leaveRoom(goToCamp) {
    if (!roomExitUnlocked || (goToCamp && !hasRiftKey(game))) return;
    if (!goToCamp && routeArea(game.route) === 'tower' && game.route.room === TOWER_FLOORS) {
      setAreaWarning('The summit is sealed for now. Use the Rift Key to return to camp.');
      return;
    }
    const next = nextRouteRoom(game.route);
    const destination = goToCamp ? 'base' : routeArea(next);
    const blocked = areaAccessMessage({ ...game, route: next }, destination);
    if (blocked) { setAreaWarning(blocked); return; }
    setMenu(null);
    walkThroughDoor(94, destination, () => {
      if (!goToCamp) { enterArea(destination, next, true); return; }
      changeScene('base', () => {
        setGame(previous => ({ ...previous, route: next }));
        setEnemies([]); setChests([]);
        arriveThroughDoor(7, 12);
      }, true, null, true);
    });
  }
  function beginEncounter(enemy) {
    setSettledAttackHits({});
    setWalking(false);
    const companions = enemies.filter(item => item.id !== enemy?.id).sort((a, b) => Math.abs(a.x - enemy.x) - Math.abs(b.x - enemy.x));
    const nearbyCompanions = companions.filter(item => Math.abs(item.x - enemy.x) <= 3).length;
    const count = encounterEnemyCount({ ...game, towerEncounter: scene === 'tower', encounterArea: scene }, enemies.length, nearbyCompanions);
    const towerFloor = scene === 'tower' ? (game.worldAreas?.tower?.floor || 1) : undefined;
    const routeScale = scene === routeArea(game.route) ? routeEnemyMultiplier(game.route) : undefined;
    const healthScale = routeScale == null ? undefined : routeHealthMultiplier(game.route);
    const fighters = enemy.boss || enemy.soloEncounter ? [enemy] : [enemy, ...companions.slice(0, scene === 'cave' ? companions.length : Math.max(0, count - 1))];
    const group = fighters.filter(Boolean).map(({ guards, ...item }) => {
      const stats = makeEnemyStats(item.level || game.level, item.type, scene, tutorialFinished(game.tutorial), towerFloor, routeScale, healthScale);
      const health = item.health ?? Math.ceil(stats.enemyMaxHealth * (item.boss ? 1.5 : item.elite ? 1.4 : 1));
      if (scene === 'cave') stats.enemyMove = { ...stats.enemyMove, damage: item.elite ? 5 : 3 };
      return { ...stats, enemyHealth: health, enemyMaxHealth: health, enemyAppearance: { ...item, area: scene, towerFloor, routeScale }, weakTurns: 0, stunTurns: 0, burn: [], poison: [], lightning: [], bleed: [], enemyHit: 0, enemyDamage: 0 };
    });
    if (!group.length) return;
    chooseFightMusic();
    previousHand.current = new Set();
    openingHand.current = true;
    setGame(previous => planEnemyIntents(startPlayerTurn(projectEnemy({ ...previous, block: 0, playerStatus: null, worldAreas: previous.worldAreas?.[scene] ? previous.worldAreas : { ...previous.worldAreas, [scene]: { roster: enemies, defeatedUntil: {} } }, tutorial: { ...previous.tutorial, battled: true }, energy: 3 + randomizedRound(relicStrength(previous, 'battery')) + (previous.skills?.energy || 0), parry: 0, focused: false, shadowTurns: 0, shadowUsed: false, beastUsed: false, beastBlock: 0, usedBattleCards: [], mistStep: false, stoneSkinBlock: 0, stoneSkinTurns: 0, thornWardTurns: 0, elasticBonus: 0, elasticAttacks: 0, senzuTurns: 0, shadowAttacks: [], ...freshBattleDeck(previous), bossRound: 1, bossEffect: null, bossEffectTick: 0, moonPackCalled: false, frozenCardId: null, battleEnemies: group, targetEnemy: 0, enemyTurnIndex: 0 }, group[0]))));
    changeScene('encounter');
  }
  const movementEnabled = !phonePaused && started && !transitioning && !storyLock && !showSkillsIntro
    && ['base', ...ADVENTURE_AREAS].includes(scene) && !menu && !showDeck && !showSettings && !slotMode;
  function pressMovement(key, repeat = false) {
    if (key === 'shift') movementKeys.current.shift = true;
    if (key === 'a' || key === 'd') {
      movementKeys.current[key] = true;
      setWalking(true);
      setFacing(key === 'a' ? 'left' : 'right');
    }
    if (key === 'w' && !repeat && !jumpInProgress.current) { jumpInProgress.current = true; setJumping(true); }
    if (key === 's') setCrouching(true);
  }
  function releaseMovement(key) {
    if (key === 's') setCrouching(false);
    if (key === 'shift') movementKeys.current.shift = false;
    if (key === 'a' || key === 'd') {
      movementKeys.current[key] = false;
      setWalking(movementKeys.current.a || movementKeys.current.d);
    }
  }
  useEffect(() => {
    if (!movementEnabled) return;
    function move(event) {
      if (event.key.toLowerCase() === 't' && !event.repeat && Object.hasOwn(residentNames, nearbyResident)) {
        event.preventDefault();
        openResidentDialogue(nearbyResident);
        return;
      }
      if (event.key.toLowerCase() === 'f' && !event.repeat) {
        if (scene === 'base' && nearTent(position)) { event.preventDefault(); saveAtTent(); return; }
      }
      const key = Object.keys(controls).find(action => controls[action] === event.key.toLowerCase());
      if (!key) return;
      event.preventDefault();
      pressMovement(key, event.repeat);
      if (key === 'e' && !event.repeat) {
        if (scene === routeArea(game.route) && position >= 89) { openRoomExit(); return; }
        if (scene === 'base' && position >= 89) { confirmCampExit(); }
        else if (scene === 'base' && position <= 5) { confirmCampExit('cave'); }
        else if (scene === 'base' && nearTent(position)) { setMenu('Quests'); }
        else if (scene === 'base' && Math.abs(position - 53) <= 4) { healAtCampfire(); }
        else if (scene === 'base') { const npc = availableNpcs.reduce((best, item) => !best || Math.abs(position - item.x) < Math.abs(position - best.x) ? item : best, null); if (npc && Math.abs(position - npc.x) <= 4) talkToNpc(npc.name); }
        else if (ADVENTURE_AREAS.includes(scene)) {
          const chest = chests.find(item => !item.opened && Math.abs(position - item.x) <= 5 && !enemiesGuarding(item, enemies, scene));
          const enemy = enemies.find(item => Math.abs(position - item.x) <= 8);
          if (chest) openChest(chest);
          else if (enemy) beginEncounter(enemy);
        }
      }
    }
    const release = event => releaseMovement(Object.keys(controls).find(action => controls[action] === event.key.toLowerCase()));
    window.addEventListener('keydown', move); window.addEventListener('keyup', release);
    return () => { window.removeEventListener('keydown', move); window.removeEventListener('keyup', release); };
  }, [started, transitioning, scene, position, enemies, chests, npcs, storyLock, menu, showDeck, showSettings, slotMode, game.level, game.route, game.worldAreas, game.chestAreas, game.tutorial.deckOpened, game.tutorial.merchant, game.tutorial.bought, controls, showSkillsIntro, roomExitUnlocked, nearbyResident, movementEnabled]);
  useEffect(() => {
    if (!movementEnabled) {
      movementKeys.current = { a: false, d: false, shift: false };
      setWalking(false);
      if (phonePaused) setCrouching(false);
      return;
    }
    let frame, last;
    let lastPosition = playerPositionRef.current;
    let distanceToStep = 2.4;
    function step(time) {
      const elapsed = last === undefined ? 0 : Math.min(time - last, 50);
      last = time;
      const direction = Number(movementKeys.current.d) - Number(movementKeys.current.a);
      const currentPosition = playerPositionRef.current;
      if (direction && !jumpInProgress.current && !crouching) {
        distanceToStep -= Math.abs(currentPosition - lastPosition);
        if (distanceToStep <= 0) {
          playSound(footstepCue(presentation.footstep, scene));
          distanceToStep += 7.2;
        }
      } else {
        distanceToStep = 2.4;
      }
      lastPosition = currentPosition;
      if (direction) setPosition(current => Math.max(3, Math.min(91, current + direction * elapsed * (movementKeys.current.shift ? .034 : .02))));
      frame = requestAnimationFrame(step);
    }
    if (walking) frame = requestAnimationFrame(step);
    const clearKeys = () => { movementKeys.current = { a: false, d: false, shift: false }; setWalking(false); };
    window.addEventListener('blur', clearKeys);
    return () => { cancelAnimationFrame(frame); window.removeEventListener('blur', clearKeys); };
  }, [started, transitioning, scene, menu, showDeck, showSettings, slotMode, showSkillsIntro, storyLock, walking, crouching, presentation.footstep, playSound, movementEnabled, phonePaused]);
  useEffect(() => {
    if (!started || transitioning || menu || showDeck || showSettings || slotMode || showSkillsIntro) return;
    const goingRight = position >= 89 && movementKeys.current.d;
    if (scene === 'base' && goingRight) confirmCampExit();
    else if (scene === routeArea(game.route) && goingRight) openRoomExit();
  }, [scene, started, transitioning, position, menu, showDeck, showSettings, slotMode, showSkillsIntro, storyLock, game.route, game.worldAreas, game.chestAreas, game.tutorial]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'base' || menu || showDeck || showSettings || slotMode) return;
    const timer = setInterval(() => setNpcs(current => advanceCampResidents(current, playerPositionRef.current, facing, game.introducedNpcs, game.tutorial, Date.now())), 100);
    return () => { clearInterval(timer); setNpcs(current => current.some(npc => npc.moving) ? current.map(npc => ({ ...npc, moving: false })) : current); };
  }, [started, transitioning, scene, menu, showDeck, showSettings, slotMode, facing, game.tutorial, game.introducedNpcs]);
  useEffect(() => {
    if (!started || scene !== 'base' || !audioChoice || !effectsReady || !presentation.sound) return;
    return startCampAmbience(effectAudio.current, presentation.sound / 100,
      () => Math.max(.055, .48 - Math.abs(playerPositionRef.current - 53) / 42));
  }, [started, scene, audioChoice, effectsReady, presentation.sound]);
  const residentSteps = useRef(new Map());
  useEffect(() => {
    const steps = residentSteps.current;
    if (!started || transitioning || scene !== 'base' || menu || showDeck || showSettings || slotMode || document.hidden) {
      steps.clear();
      return;
    }
    const time = performance.now();
    npcs.forEach((npc, index) => {
      if (!npc.moving || npc.rest || !game.introducedNpcs?.[npc.name]) {
        steps.delete(npc.name);
        return;
      }
      const nextStep = steps.get(npc.name) ?? time + 250 + index * 55;
      if (time < nextStep) {
        steps.set(npc.name, nextStep);
        return;
      }
      steps.set(npc.name, time + 400);
      const distance = Math.abs(npc.x - playerPositionRef.current);
      if (distance < 19) playSound(footstepCue(presentation.footstep, 'base'), 0, .27 * (1 - distance / 19));
    });
  }, [started, transitioning, scene, menu, showDeck, showSettings, slotMode, npcs, game.introducedNpcs, presentation.footstep, playSound]);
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
      if (current.length === 0) return current;
      const playerX = playerPositionRef.current;
      const mobile = current.filter(enemy => (scene !== 'cave' || enemy.type !== 'golem') && enemyCanSeePlayer(enemy, playerX));
      const closest = mobile.reduce((best, enemy) => !best || Math.abs(enemy.x - playerX) < Math.abs(best.x - playerX) ? enemy : best, null);
      return current.map(enemy => moveAreaEnemy(enemy, { area: scene, playerX, closestId: closest?.id, canChase: Date.now() >= safeUntil.current })); }), 100);
    return () => clearInterval(timer);
  }, [started, transitioning, scene, menu, showDeck, showSettings, slotMode]);
  useEffect(() => {
    if (!started || transitioning || !ADVENTURE_AREAS.includes(scene) || menu || showDeck || showSettings || slotMode || Date.now() < safeUntil.current) return;
    const enemy = enemies.find(item => Math.abs(position - item.x) <= 3);
    if (enemy) beginEncounter(enemy);
  }, [started, transitioning, scene, position, enemies, menu, showDeck, showSettings, slotMode]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'encounter') return;
    const timer = setTimeout(() => changeScene('battle'), 1000);
    return () => clearTimeout(timer);
  }, [started, transitioning, scene]);
  useEffect(() => {
    if (!playingCard) { setCardActionStarted(false); return; }
    const landing = setTimeout(() => {
      setSettledAttackHits(previous => prepareSettledHits(previous, game, playingCard));
      setCardActionStarted(true);
    }, fightTime(CARD_FLIGHT_MS));
    const hitCount = attackHitsBeforeDefeat(game, playingCard);
    const offsets = attackHitSchedule(playingCard).slice(0, hitCount);
    const hitTimers = offsets.slice(1).map((offset, index) => setTimeout(() => setAttackHitIndex(index + 1), fightTime(CARD_FLIGHT_MS + offset)));
    const recovery = cardHits(playingCard) > 1 ? attackAnimationDuration(playingCard)
      : targetsEnemy(playingCard) || playingCard.role === 'ember_shield' ? 260 : 0;
    const finish = hitCount < cardHits(playingCard) ? offsets.at(-1) + 190 : recovery;
    const timer = setTimeout(() => { resolveCard(playingCard); setPlayingCard(null); }, fightTime(CARD_FLIGHT_MS + finish));
    return () => { clearTimeout(landing); hitTimers.forEach(clearTimeout); clearTimeout(timer); };
  }, [playingCard]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'pet-block' || game.result) return;
    const timer = setTimeout(() => setGame(previous => finishPetBlock(previous)), fightTime(850));
    return () => clearTimeout(timer);
  }, [started, transitioning, scene, game.phase, game.result, game.petCue?.sequence]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'pet-attack' || game.result) return;
    const impact = setTimeout(() => setGame(landPetAttack), fightTime(PET_ATTACK_IMPACT_MS));
    const finish = setTimeout(() => setGame(resolvePetAttack), fightTime(PET_ATTACK_MS));
    return () => { clearTimeout(impact); clearTimeout(finish); };
  }, [started, transitioning, scene, game.phase, game.result, game.petCue?.sequence]);
  const shadowReplay = game.phase === 'shadow-attack' ? game.shadowAttacks?.[0] : null;
  const shadowCard = shadowReplay?.card;
  const shadowLanded = !!shadowCard && shadowHit?.cue === game.shadowCue;
  const activeAttackCard = (shadowLanded ? shadowCard : null) || (cardActionStarted ? playingCard : null);
  const activeHit = shadowCard ? (shadowHit?.cue === game.shadowCue ? shadowHit.index : 0) : attackHitIndex;
  useLayoutEffect(() => {
    const frame = battleFrame.current;
    if (!frame || !started || scene !== 'battle' || !activeAttackCard || !attackCardRoles.has(activeAttackCard.role)) return;
    const targets = frame.querySelectorAll('.enemy-card-impact');
    if (!targets.length) return;
    const enemies = game.battleEnemies?.length ? game.battleEnemies : [readEnemy(game)];
    const replayDamage = shadowLanded ? shadowReplay.damagePerHit : null;
    const impacts = enemies.flatMap((enemy, index) => {
      const preview = previewEnemyHit(game, enemy, activeAttackCard, index, activeHit, replayDamage);
      const alreadyDefeated = activeHit > 0 && previewEnemyHit(game, enemy, activeAttackCard, index, activeHit - 1, replayDamage)?.health === 0;
      return preview && !alreadyDefeated ? [preview] : [];
    });
    if (impacts.length) playSound(impacts.some(impact => impact.health === 0) ? 'finishingImpact' : 'impact');
    if (!frame.animate || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const animateImpact = (element, frames) => {
      impactAnimations.current.get(element)?.cancel();
      const animation = element.animate(frames, { duration: fightTime(1000) });
      impactAnimations.current.set(element, animation);
      animation.onfinish = () => {
        if (impactAnimations.current.get(element) === animation) impactAnimations.current.delete(element);
      };
    };
    if (presentation.shake) animateImpact(frame, [
      { translate: '0 0' },
      { translate: '-9px 4px', offset: .06 },
      { translate: '8px -4px', offset: .14 },
      { translate: '-6px 3px', offset: .23 },
      { translate: '5px -2px', offset: .32 },
      { translate: '-4px 1px', offset: .43 },
      { translate: '2px -1px', offset: .58 },
      { translate: '-1px 0', offset: .78 },
      { translate: '0 0' },
    ]);
    for (const target of targets) animateImpact(target.parentElement, [
      { filter: 'brightness(0) invert(1)', offset: 0 },
      { filter: 'brightness(0) invert(1)', offset: .2 },
      { filter: 'brightness(2) saturate(.35)', offset: .5 },
      { filter: 'none' },
    ]);
  }, [started, scene, activeAttackCard, activeHit, game.shadowCue]);
  useLayoutEffect(() => {
    const animations = impactAnimations.current;
    return () => { for (const animation of animations.values()) animation.cancel(); animations.clear(); };
  }, [started, scene]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'shadow-attack' || game.result) return;
    if (!shadowCard) {
      const timer = setTimeout(() => setGame(resolveShadowAttack), fightTime(650));
      return () => clearTimeout(timer);
    }

    const cue = game.shadowCue;
    const interval = shadowCardHitInterval(shadowCard);
    const hits = attackHitsBeforeDefeat(game, shadowCard, shadowReplay.damagePerHit);
    const hitTimers = Array.from({ length: hits }, (_, index) => setTimeout(() => {
      if (index === 0) setSettledAttackHits(previous => prepareSettledHits(previous, game, shadowCard, shadowReplay.damagePerHit));
      setShadowHit({ cue, index });
    }, fightTime(CARD_FLIGHT_MS + index * interval)));
    const recovery = (hits - 1) * interval + (hits < cardHits(shadowCard) ? 190 : targetsEnemy(shadowCard) ? 150 : 0);
    const timer = setTimeout(() => setGame(resolveShadowAttack), fightTime(CARD_FLIGHT_MS + recovery));
    return () => { hitTimers.forEach(clearTimeout); clearTimeout(timer); };
  }, [started, transitioning, scene, game.phase, game.result, game.shadowCue, shadowCard, shadowReplay]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'enemy' || game.result) return;
    const timer = setTimeout(() => setGame(previous => resolveEnemyTurn(previous)), fightTime(game.enemyAttackStep ? 650 : CARD_FLIGHT_MS));
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, game.result, scene, game.enemyAttackStep, game.enemyTurnIndex, game.enemyMove?.status]);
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
    const timer = setTimeout(() => setGame(previous => previous.phase !== 'impact' ? previous : previous.health <= 0 ? defeatPlayer(previous) : advanceEnemyQueue(previous)), fightTime(1100));
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, scene]);
  useEffect(() => {
    if (!started || transitioning || scene !== 'battle' || game.phase !== 'drawing' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'drawing' || previous.result) return previous;
      return refreshGroupIntents(startPlayerTurn({ ...previous, energy: 3 + randomizedRound(relicStrength(previous, 'battery')) + (previous.skills?.energy || 0) + (previous.beastUsed ? 1 : 0) }));
    }), fightTime(900));
    return () => clearTimeout(timer);
  }, [started, transitioning, game.phase, game.result, scene]);
  function playCard(card, source) {
    if (!(scene === 'battle' && game.enemyAppearance?.area === 'cave' && !game.tutorial?.battleLessons?.[rockyRoom(game) + '-fight']) && !handDeal && !playingCard && game.phase === 'player' && !game.result && canPlayBattleCard(game, card)) {
      const cast = lockCardCost(card, game);
      playedCardOrigin.current = source.getBoundingClientRect();
      setAttackHitIndex(0); setPlayingCard(cast);
    }
  }
  function resolveCard(card) {
    setGame(previous => resolveBattleCard(previous, card));
  }
  useEffect(() => {
    if (!started || scene !== 'battle' || handDeal || playingCard || game.result || game.phase !== 'player' || (game.enemyAppearance?.area === 'cave' && !game.tutorial?.battleLessons?.[rockyRoom(game) + '-fight']) || menu || showDeck || showSettings || slotMode || game.hand.some(card => canPlayBattleCard(game, card))) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.result || previous.phase !== 'player' || previous.hand.some(card => canPlayBattleCard(previous, card))) return previous;
      return endPlayerTurn(previous);
    }), fightTime(500));
    return () => clearTimeout(timer);
  }, [started, scene, handDeal, playingCard, game.result, game.phase, game.energy, game.hand, menu, showDeck, showSettings, slotMode]);
  function upgradeCard(id) {
    if (playingCard) return;
    setGame(previous => previous.phase === 'player' || previous.result ? upgradeDeckCard(previous, id) : previous);
  }
  function buyCard(item) {
    if (!merchantCardAllowed(item) || game.gold < merchantCardPrice(item, game) || !visibleStock.some(card => card.stockId === item.stockId)) return;
    setStock(previous => removeMerchantStock(previous, item));
    setGame(previous => purchaseMerchantCard(previous, item));
  }
  function finishCardPack() {
    setPackSale(null);
    setPackSpin(null);
    if (cardPackBonusEgg) { setEggReveal(cardPackBonusEgg); setCardPackBonusEgg(null); }
  }
  function sellPackCards(ids, confirmed = false, exitAfter = false) {
    const cards = (game.pendingPack || []).filter(card => ids.includes(card.id));
    if (!cards.length) return;
    if (!confirmed && needsPackSaleConfirmation(cards)) { setCardSaleConfirm({ ids, cards, exitAfter }); return; }
    if (exitAfter) setPackSale({ cards, index: 0 });
    else setGame(previous => resolvePackCards(previous, ids, 'sell'));
  }
  function confirmCardSale() {
    if (!cardSaleConfirm) return;
    sellPackCards(cardSaleConfirm.ids, true, cardSaleConfirm.exitAfter);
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
    setGame(previous => finishHatch(previous, index, egg, pet, Date.now(), allowEarly));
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
    if (!expeditionUnlocked(game)) return;
    if (game.gold < shopPrice(game, PACKS[type].price) || packSpin || game.pendingPack?.length) return;
    const cards = createCardPack(type);
    const bonusEgg = cardPackHasMythicalEgg() ? makeEgg('mythical') : null;
    setGame(previous => { const result = addPackToGame(previous, cards, type); return result === previous || !bonusEgg ? result : { ...result, eggs: [...result.eggs, bonusEgg] }; });
    setCardPackBonusEgg(bonusEgg);
    setPackFrame(0); setPackSpin({ cards, done: false });
    playSound('packOpen');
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
      writeGameSave(AUTOSAVE_KEY, { ...snapshot, game: savedGame }, battleFrame.current, () => setSlotRevision(value => value + 1));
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
      writeGameSave(slotKey(slot), { ...autosaveSnapshot.current, game: savedGame }, battleFrame.current, () => setSlotRevision(value => value + 1));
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
    let loadedGame = migrateGame(savedGame.game);
    if (savedGame.scene === 'battle' && !loadedGame.result && !loadedGame.reward && loadedGame.battleEnemies?.length) {
      loadedGame = settleFallenEnemies(loadedGame);
    }
    setShowBattleMilestones(false);
    if (savedGame.scene === 'battle' || savedGame.scene === 'encounter') chooseFightMusic();
    openingHand.current = savedGame.scene === 'encounter';
    previousHand.current = new Set(openingHand.current ? [] : loadedGame.hand.map(card => card.id));
    setHandDeal(null);
    const savedArea = ADVENTURE_AREAS.includes(savedGame.scene) ? savedGame.scene : savedGame.game.enemyAppearance?.area;
    if (savedArea && !loadedGame.worldAreas[savedArea] && Array.isArray(savedGame.world?.enemies)) loadedGame.worldAreas = { ...loadedGame.worldAreas, [savedArea]: { roster: savedGame.world.enemies, defeatedUntil: {} } };
    previousQuests.current = new Set(activeQuests(loadedGame).map(quest => quest.id));
    previousGold.current = loadedGame.gold;
    previousSoundState.current = loadedGame;
    setCoinChange(null);
    setGame(loadedGame);
    setPackSpin(loadedGame.pendingPack?.length ? { cards: loadedGame.pendingPack, done: true } : null);
    setEggPackReveal(loadedGame.pendingEggPack?.length ? loadedGame.eggs.filter(egg => loadedGame.pendingEggPack.includes(egg.id)) : null);
    setCardSaleConfirm(null);
    setRescueDialogue(null);
    clearTimeout(chestOpeningTimer.current); setOpeningChest(null); setRecentRoomChest(null);
    setScene(savedGame.scene === 'house' ? 'base' : savedGame.scene);
    setPosition(typeof savedGame.position === 'number' ? Math.max(3, Math.min(91, savedGame.position)) : 12);
    const areaData = loadedGame.worldAreas?.[savedArea];
    const livingIds = areaData ? new Set(visibleAreaEnemies(areaData).map(enemy => enemy.id)) : null;
    const restoredEnemies = Array.isArray(savedGame.world?.enemies) ? savedGame.world.enemies.filter(enemy => !livingIds || livingIds.has(enemy.id)) : livingIds ? visibleAreaEnemies(areaData) : [];
    const restoredChests = Array.isArray(savedGame.world?.chests) ? savedGame.world.chests : createChests();
    setEnemies(restoredEnemies);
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
        playSound('gameLoad');
        setSlotMode(null); setShowSettings(false);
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
    let returning = !!latestSavedGame();
    try { returning ||= localStorage.getItem(TUTORIAL_STARTED_KEY) === '1'; } catch { /* Session history still works. */ }
    if (!returning && !tutorialStarted.current) { beginNewRun(false); return; }
    transitionRef.current = true;
    setNewGameFade('cover');
    setTimeout(() => {
      setStarted(false);
      setShowSettings(false);
      setSlotMode(null);
      setTutorialChoice(true);
      setSaveMessage('');
      setNewGameFade('reveal');
      setTimeout(() => { setNewGameFade(null); transitionRef.current = false; }, 400);
    }, 400);
  }
  function beginNewRun(skipTutorial) {
    if (transitionRef.current) return;
    tutorialStarted.current = true;
    try { localStorage.setItem(TUTORIAL_STARTED_KEY, '1'); } catch { /* Keep the session flag. */ }
    transitionRef.current = true;
    setNewGameFade('cover');
    setTimeout(() => {
      const fresh = createRun(skipTutorial);
      previousGold.current = fresh.gold;
      previousSoundState.current = fresh;
      previousQuests.current = new Set(activeQuests(fresh).map(quest => quest.id));
      setCoinChange(null);
      setNotices([]);
      setSaved(null); setGame(fresh); setScene('base'); setPosition(12);
      setEnemies(createEnemies()); setChests(createChests()); claimedChests.current = new Set();
      setStock(rollMerchantStock()); setShopRefreshAt(Date.now() + 180000);
      safeUntil.current = 0; setMenu(null); setShowDeck(false); setPlayingCard(null);
      setNpcs(current => current.map(({ name, center, cls, label, skin }) => ({ name, x: center, center, cls, label, skin })));
      setRescueDialogue(null);
      clearTimeout(chestOpeningTimer.current); setOpeningChest(null); setRecentRoomChest(null);
      setPackSpin(null); setPetReveal(null); setEggPackReveal(null); setCardSaleConfirm(null);
      setWalking(false); setCrouching(false); setJumping(false); setFacing('right');
      movementKeys.current = { a: false, d: false, shift: false };
      setTutorialChoice(false);
      setShowBattleMilestones(false);
      setOpening(!skipTutorial);
      setStarted(skipTutorial);
      if (skipTutorial) playSound('gameLoad');
      setNewGameFade('reveal');
      setTimeout(() => { setNewGameFade(null); transitionRef.current = false; }, 400);
    }, 400);
  }
  function finishOpening() {
    if (transitionRef.current) return;
    transitionRef.current = true; setNewGameFade('cover');
    setTimeout(() => {
      setNpcs(current => current.map(npc => npc.name === 'Merchant' ? { ...npc, x: Math.min(91, playerPositionRef.current + 5), moving: false, direction: 'left' } : npc));
      playSound('gameLoad');
      setStarted(true); setOpening(false); setNewGameFade('wake');
      const duration = window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 400 : 2400;
      setTimeout(() => { setNewGameFade(null); transitionRef.current = false; }, duration);
    }, 400);
  }
  function continueGame() {
    const latest = latestSavedGame();
    if (!latest) { setSaveMessage('No saved game found.'); return; }
    previousGold.current = latest.game.gold;
    loadWithTransition(latest);
  }
  function openChest(chest) {
    if (scene === 'cave' || openingChest || game.pendingChestCards?.length || chest.opened || claimedChests.current.has(chest.id) || enemiesGuarding(chest, enemies, scene) > 0) return;
    claimedChests.current.add(chest.id);
    setOpeningChest(chest.id);
    playSound('chest');
    const egg = !isRoomRewardChest(chest) && storageUsed(game) < game.bagCapacity && Math.random() < .12 ? makeEgg(randomEgg()) : null;
    const ore = rollChestOre(game, egg);
    const cards = offersChestCards(chest) ? rollChestCards(chest.rare) : [];
    chestOpeningTimer.current = setTimeout(() => {
      setChests(previous => previous.map(item => item.id === chest.id ? { ...item, opened: true } : item));
      if (isRoomRewardChest(chest)) setRecentRoomChest({ id: chest.id, scene });
      setChestReward({ id: chest.id, scene, gold: chestGoldReward(game, chest), egg, ore });
      setGame(previous => claimRoomChest(previous, scene, chest.id, egg, cards, ore));
      setOpeningChest(null);
    }, window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 0 : 540);
  }
  function continueExploring() {
    const area = game.enemyAppearance?.area || routeArea(game.route);
    const regrouping = area === 'cave' && roomCleared(game.worldAreas?.cave);
    changeScene(area, () => {
      if (regrouping) setPosition(23);
      setEnemies(visibleAreaEnemies(game.worldAreas?.[area]));
      setChests(game.chestAreas?.[area]?.chests || []);
      setGame(previous => ({ ...newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous), health: previous.health }));
      safeUntil.current = Date.now() + 2500;
    });
  }
  function returnFromVictory() {
    const area = game.enemyAppearance?.area;
    const advance = area === routeArea(game.route) && routeExitReady(game);
    changeScene('base', () => {
      setGame(previous => ({ ...newGame(previous.level, previous.cards, previous.gold, previous.backpack, previous.crew, previous), route: advance ? nextRouteRoom(previous.route) : previous.route, health: previous.health }));
      setEnemies([]); setChests([]); setPosition(12); safeUntil.current = Date.now() + 3000;
    });
  }
  function leaveFinishedBattle() {
    setShowBattleMilestones(false);
    if (wonRun) {
      setGame(previous => ({ ...previous, battleConcluded: true }));
    } else if (game.enemyAppearance?.area === 'cave' || tutorialFinished(game.tutorial) || game.tutorial.campfireIntroduced) {
      continueExploring();
    } else {
      returnFromVictory();
    }
  }
  const rockyBattle = scene === 'battle' && game.enemyAppearance?.area === 'cave' && !tutorialFinished(game.tutorial);
  const battleLesson = rockyBattleLessons[rockyRoom(game) - 1];
  const lessonKey = rockyRoom(game) + (game.result === 'You win!' ? '-clear' : '-fight');
  const showRockyGuide = rockyBattle && battleLesson && !game.tutorial.battleLessons?.[lessonKey] &&
    ((!game.result && game.phase === 'player') || game.result === 'You win!');
  function finishRockyGuide() {
    setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial,
      battleLessons: { ...previous.tutorial.battleLessons, [lessonKey]: true } } }));
  }
  const growingPets = game.result === 'You win!' ? battlePetMilestones(game) : [];
  useEffect(() => {
    if (!started || scene !== 'battle' || game.result !== 'You win!' || showBattleMilestones || transitioning || showRockyGuide) return;
    const timer = setTimeout(() => {
      if (game.reward?.leveled || growingPets.length) {
        playSound('levelUp');
        setShowBattleMilestones(true);
      } else leaveFinishedBattle();
    }, 2500);
    return () => clearTimeout(timer);
  }, [started, scene, game.result, game.reward, showBattleMilestones, transitioning, showRockyGuide]);

  const tutorialAreasLocked = !expeditionUnlocked(game);
  const visibleHand = game.hand.filter(card => card.id !== playingCard?.id);
  const handSize = Math.max(1, visibleHand.length);
  const handScale = Math.min(1.1, 1.16 - handSize * .04, 5 / handSize);
  const actionsLocked = scene === 'battle' && (game.phase !== 'player' || !!game.result || !!playingCard || !!handDeal || !!showRockyGuide);
  const footstepPreviewArea = isWorldArea(scene) ? scene : isWorldArea(game.enemyAppearance?.area) ? game.enemyAppearance.area : 'base';
  const closestEnemy = enemies.reduce((best, enemy) => !best || Math.abs(position - enemy.x) < Math.abs(position - best.x) ? enemy : best, null);
  const currentTutorialStep = getTutorialStep({ game, scene, showDeck, menu, controls, phone });
  const tutorialStep = currentTutorialStep;
  const tutorial = rockyBattle ? null : tutorialStep?.message || null;
  const battlePets = scene === 'battle' ? equippedPets(game) : [];
  const petAttacker = game.phase === 'pet-attack' && game.petCue && battlePets.find(({ slot }) => slot === (game.petCue.slot ?? 0));

  const typography = `${presentation.font}:${presentation.fontSize}:${presentation.fontWeight}`;
  return <GameTypography.Provider value={typography}><DialogueAudio.Provider value={playSound}><PlayTimers.Provider value={playTimers}><main inert={phonePaused} ref={battleFrame} onClickCapture={playClickSound} onPointerOver={playHoverSound} onFocus={playHoverSound}
    data-gait={presentation.gait} data-screen-shake={presentation.shake} className={`theme-${theme} ${phone ? (phoneGameView && !portrait ? 'phone-landscape' : 'phone-menu') : ''} ${phonePaused ? 'phone-paused' : ''} ${!started ? 'main-menu-open' : ''} ${!presentation.particles ? 'particles-off' : ''}`}
    style={{ '--game-font': presentation.font, '--dialogue-font': presentation.dialogueFont, '--game-font-weight': presentation.fontWeight, '--game-font-scale': presentation.fontSize / 100 * (phone ? 1.17 : 1), '--phone-frame-width': phone ? `${phoneWidth}px` : undefined,
      '--door-exit-time': `${DOOR_EXIT_MS}ms`, '--door-arrival-time': `${DOOR_ARRIVAL_MS}ms`, '--view-scale': viewScale, '--fight-pace': fightPace, '--player-skin': game.character?.skin || defaultCharacter.skin, '--player-shirt': game.character?.hasShirt ? game.character.shirt : (game.character?.skin || defaultCharacter.skin) }}>
    <audio ref={menuAudio} src="/audio/menu.mp3" loop preload="metadata" /><audio ref={homeAudio} src="/audio/home.mp3" loop preload="metadata" /><audio ref={fightAudio} data-fight-audio preload="none" /><audio ref={nextFightAudio} data-fight-audio preload="none" /><audio ref={desertAudio} src="/audio/desert.mp3" loop preload="metadata" />
    <button className={`audio-icon-button ${started ? 'audio-in-game' : ''}`} onClick={() => chooseAudio(!audioChoice)} aria-label={audioChoice ? 'Mute audio' : 'Enable audio'} aria-pressed={audioChoice === true}><svg viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true"><path d="M3 9v6h4l5 4V5L7 9H3z" fill="currentColor" />{audioChoice ? <path d="M15 8c2 2 2 6 0 8m2-11c4 4 4 10 0 14" fill="none" stroke="currentColor" strokeWidth="2" /> : <path d="M16 8l5 8m0-8l-5 8" fill="none" stroke="currentColor" strokeWidth="2" />}</svg></button>
    {presentation.showMusicTitle && audioChoice && activeTrack === 'fight' && nowPlaying && <div key={nowPlaying.id}
      className="fight-now-playing" role="status">
      <span>Now playing</span> {nowPlaying.name}
    </div>}
    {audioChoice === null && audioPrompt && <AudioStartPrompt onClose={() => setAudioPrompt(false)} onKeepOff={() => chooseAudio(false)} onEnable={() => chooseAudio(true)} />}
    {started && scene === 'battle' && <div className={`battle-landscape zone-${game.enemyAppearance?.area || 'field'} ${areaTransition ? 'travel-scene' : ''}`} aria-hidden="true"><div className="base-sky"><SceneryImage area={game.enemyAppearance?.area || 'field'} position={position} /><AreaAtmosphere area={game.enemyAppearance?.area || 'field'} /><div className="base-ground" /></div></div>}
    {started && scene === 'battle' && <><section className="Playerstats" aria-label="Player stats">
      {game.shadowTurns > 0 && <div className={`shadow-mimic ${game.phase === 'shadow-attack' ? 'shadow-mimic-attacking' : ''}`} key={game.shadowCue} aria-label="Shadow mimic"><div className="pixel-character player-character"><span className="pixel-head" /><span className="pixel-body" /><span className="character-arm arm-back" aria-hidden="true" /><span className="character-arm arm-front" aria-hidden="true" /><span className="pixel-legs" /></div><small>Shadow · {game.shadowTurns}</small></div>}<BattlePlayerPortrait game={game} playingCard={cardActionStarted ? playingCard : null} hit={attackHitIndex} />{battlePets.map(({ pet, index, slot }) => <div className="battle-pet-slot" data-pet-slot={slot} key={pet.instanceId || index} style={{ '--pet-slot': slot }}><BattlePet pet={pet} traveling={petAttacker?.slot === slot} cue={game.phase !== 'pet-attack' && (game.petCue?.slot ?? 0) === slot ? game.petCue : null} /></div>)}<HealthBar label={game.character?.name || 'bro'} health={game.health} hit={game.playerHit} damage={game.playerDamage} block={game.block} maxHealth={game.maxHealth} />
      {game.playerStatus?.turns > 0 && <PlayerStatusBadge status={game.playerStatus} />}
      {!game.result && (game.mistStep || game.stoneSkinBlock > 0 || game.thornWardTurns > 0) && <div className="player-card-effects">
        {game.mistStep && <span>Dodge ready</span>}
        {game.stoneSkinBlock > 0 && <span>Stone Skin · {game.stoneSkinBlock} Block · {game.stoneSkinTurns} {game.stoneSkinTurns === 1 ? 'turn' : 'turns'}</span>}
        {game.thornWardTurns > 0 && <span>Thorn Ward · {game.thornWardTurns} {game.thornWardTurns === 1 ? 'turn' : 'turns'}</span>}
      </div>}
    </section>
    <BattleEnemies game={game} setGame={setGame} guideTarget={tutorialStep?.id === 'target'} playingCard={activeAttackCard} hit={activeHit} shadow={shadowLanded} replayDamage={shadowReplay?.damagePerHit ?? null} settledHits={settledAttackHits} locked={!!playingCard || !!game.result || game.phase !== 'player'} />
    {petAttacker && <PetAttackFlight key={game.petCue.sequence} pet={petAttacker.pet} cue={game.petCue} targetIndex={game.targetEnemy ?? 0} />}
    </>}


    {started && ['base', 'battle', 'encounter', ...ADVENTURE_AREAS].includes(scene) && <TravelHud game={game} />}
    {started && notices.length > 0 && <div className="progress-notice" role="status">{notices[0]}</div>}
    {started && autosaving && <div className="autosave-indicator" role="status" aria-label="Autosaving"><span aria-hidden="true">↻</span> Saving</div>}
    {started && <GoldHud gold={game.gold} change={coinChange} />}
    {started && tutorial && menu !== 'Merchant dialogue' && !campTalk && !showSkillsIntro && !transitioning && <GuideDialogue key={tutorial} message={tutorial} inBattle={scene === 'battle'} />}
    {!runStarted && !opening && !tutorialChoice && <section className="start-screen" aria-label="Main menu"><MenuScenery /><PortfolioLogo /><p className="game-notes">Work in progress</p><div className="start-content"><p>A CARD BATTLE ADVENTURE</p><h1>KageDraw</h1><p className="start-credit">By Anthony Bekhet</p><MainMenuControls page={mainMenuPage} setPage={setMainMenuPage} hasSave={!!latestSavedGame()} startNewGame={() => whenLandscape(startNewGame)} continueGame={() => whenLandscape(continueGame)} openSlots={openSlots} openOptions={() => setShowSettings(true)} />{saveMessage && <p role="status">{saveMessage}</p>}</div></section>}
    {tutorialChoice && <TutorialChoice choose={beginNewRun} />}
    {gameOver && <GameOverScreen victory={wonRun} report={game.victoryReport || game.deathReport || runSummary(game)} startNewGame={() => whenLandscape(startNewGame)} returnToMenu={() => { setStarted(false); setMainMenuPage('play'); }} />}
    {opening && <OpeningScene onName={name => setGame(previous => ({ ...previous, character: { ...defaultCharacter, ...previous.character, name } }))} onFinish={finishOpening} />}
    {newGameFade && <div className={`new-game-fade new-game-fade-${newGameFade}`} aria-hidden="true" />}
    {eggPackReveal && <EggPackReveal eggs={eggPackReveal} pendingIds={game.pendingEggPack || []} saleAnimation={eggPackSale} onSaleAnimationEnd={advanceEggPackSale} collect={id => setGame(previous => resolveEggPackItem(previous, id, 'collect'))} sellRemaining={() => sellRemainingEggs()} close={finishEggPack} /> }
    {eggSaleConfirm && <div className="card-sale-confirm-backdrop"><section className="card-sale-confirm" role="alertdialog" aria-modal="true" aria-label="Confirm egg sale"><h3>Sell remaining eggs?</h3><p>A Legendary egg will be sold.</p><div><button onClick={() => setEggSaleConfirm(false)}>Cancel</button><button onClick={() => { setEggSaleConfirm(false); sellRemainingEggs(true); }}>Sell eggs</button></div></section></div>}
    {eggReveal && <div className="pack-backdrop"><section className="pack-panel egg-obtained-panel summon-stage" role="dialog" aria-modal="true" aria-label="Egg obtained"><h2>Egg obtained!</h2><div className="egg-reveal-icon"><EggIcon egg={eggReveal} /></div><p>{eggName(eggReveal)}</p>{Number.isFinite(eggReveal.inheritanceScore) && <InheritanceScore score={eggReveal.inheritanceScore} />}<p>Hatches in {eggWait(eggReveal, shopNow)}</p><button onClick={() => setEggReveal(null)}>Continue</button></section></div>}
    {petReveal && <PetHatchReveal reveal={petReveal} frame={petFrame} close={() => setPetReveal(null)} />}
    {started && packSpin && <CardPackReveal packSpin={packSpin} packFrame={packFrame} pendingCards={game.pendingPack || []} saleAnimation={packSale} onSaleAnimationEnd={advancePackSale} collect={id => setGame(previous => resolvePackCards(previous, [id], 'collect'))} sell={id => sellPackCards([id])} sellRemaining={() => sellPackCards((game.pendingPack || []).map(card => card.id), false, true)} close={finishCardPack} />}
    {cardSaleConfirm && <div className="card-sale-confirm-backdrop"><section className="card-sale-confirm" role="alertdialog" aria-modal="true" aria-label="Confirm card sale"><h3>Sell these cards?</h3><p>{cardSaleConfirm.cards.map(card => cardInfo[card.role]?.name || card.role).join(', ')}</p><p>{cardSaleConfirm.kind === 'pack' ? 'A Legendary card will be sold.' : 'This includes a card above common rarity.'}</p><div><button onClick={() => setCardSaleConfirm(null)}>Cancel</button><button onClick={confirmCardSale}>Sell cards</button></div></section></div>}
    {!started && <div className="main-menu-changelog">
      <span className="main-menu-version">{gameVersion}</span>
      <button className="changelog-button" onClick={() => setShowChangelog(true)} aria-label="Open changelog">Changelog</button>
    </div>}
    {showChangelog && <Changelog onClose={() => setShowChangelog(false)} />}
    {showSkillsIntro && <NpcDialogue name="Skills unlocked" message="You reached level 5! Open Skills in your inventory to use your 2 points. You earn another point each level." onClose={() => setGame(previous => ({ ...previous, skillsIntroduced: true }))} />}
    {started && rescue && rescueDialogue === rescueRoom && !game.tutorial.rescueLesson && <RockyRescueDialogue key={rescueRoom} rescue={rescue} onFinish={() => setGame(previous => beginRockyLesson(previous, rescueRoom))} />}
    {started && rescueReady && game.tutorial.rescueLesson && !petReveal && <RockyLesson
      room={rescueRoom} game={game} onPractice={() => setGame(practiceRockyLesson)}
      onHatch={() => hatchEgg(game.eggs.findIndex(egg => egg.tutorialGift))}
      onContinue={finishRescue} />}
    {started && scene === 'base' && game.tutorial.skipGiftsNotice && <NpcDialogue name="Pavel"
      message="You have a level 2 Slash in your deck. Open Inventory to equip the Copper Chestplate and hatch your Rare Egg."
      actionLabel="Open inventory" onClose={() => dismissStarterGifts(false)} onAction={() => dismissStarterGifts(true)} />}
    {areaWarning && <div className="area-warning" role="status">{areaWarning}</div>}

    {started && scene === 'base' && game.tutorial.briefingPending && !menu && !transitioning && !showSettings && !showDeck &&
      <button className="pavel-briefing-notice" onClick={() => setMenu('Expedition briefing')}>Pavel wants to talk</button>}
    {menu === 'Expedition briefing' && <ExpeditionBriefing playSound={playSound} onFinish={() => {
      setGame(finishExpeditionBriefing);
      setNotices(previous => [...previous, 'Received the Rift Key']);
      setMenu(null);
    }} />}
    {showRockyGuide && <RockyBattleGuide key={lessonKey} lesson={battleLesson}
      cleared={game.result === 'You win!'} onContinue={finishRockyGuide} />}
    {menu === 'Merchant dialogue' && <MerchantDialogue game={game} lastTip={lastMerchantTip} onClose={tip => { if (tip != null) setLastMerchantTip(tip); setMenu(null); }} onFinish={(news, tip) => { if (news) setGame(previous => ({ ...previous, tutorial: { ...previous.tutorial, rescueBriefed: true } })); if (tip != null) setLastMerchantTip(tip); setMenu(null); }} />}
    {campTalk && <NpcDialogue key={campTalk} name={campTalk} message={campTalkLines[campTalk][campTalkIndexes.current[campTalk]]} onClose={() => setMenu(null)} />}
    {started && menu === 'Chest cards' && <ChestCardChoice cards={game.pendingChestCards} gold={game.pendingChestGold} oreId={game.pendingChestOre} onChoose={id => setGame(previous => chooseChestCard(previous, id))} />}
    {['Enter expedition', 'Enter Rocky Pass'].includes(menu) && <RoomEntry rockyPass={menu === 'Enter Rocky Pass'} onEnter={confirmRoomEntry} onCancel={() => setMenu(null)} />}
    {menu === 'Room exit' && <RoomExit atSummit={scene === 'tower' && game.route.room === TOWER_FLOORS} canReturn={hasRiftKey(game)} next={nextRouteRoom(game.route)} onContinue={() => leaveRoom(false)} onCamp={() => leaveRoom(true)} />}
    {menu && !campTalk && !['Room exit', 'Enter expedition', 'Enter Rocky Pass', 'Chest cards', 'Merchant dialogue', 'Expedition briefing'].includes(menu)  && <div key={menu} className={`modal-backdrop ${menu === 'Inventory' ? 'inventory-overlay' : ''}`} onClick={() => setMenu(null)}><section className={`deck-modal ${menu === 'Inventory' ? 'inventory-modal' : ''} ${menu === 'Merchant' ? 'merchant-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="menu-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="menu-title">{menu}</h2><p>{menu === 'Upgrade' ? 'Improve your cards and equipment capacity.' : menu === 'Merchant' ? '' : menu === 'Pets' ? `${game.pets.length} pets` : menu === 'Blacksmith' ? '' : menu === 'Map' ? 'Choose a destination.' : menu === 'Inventory' ? 'Equip your purchased gear.' : menu === 'Quests' ? '' : 'Use items from your backpack.'}</p></div><button className="close-button tutorial-click-anchor" aria-label="Close" onClick={() => setMenu(null)}>{tutorialStep?.id === 'shop-close' && menu === 'Merchant' && <TutorialClickArrow />}×</button></div>{menu === 'Quests' ? <QuestMenu game={game} claimQuest={claimQuest} now={shopNow} /> : menu === 'Upgrade' ? <UpgradeMenu game={game} upgradeTab={upgradeTab} setUpgradeTab={setUpgradeTab} setGame={setGame} upgradeCard={upgradeCard} playingCard={playingCard} /> : menu === 'Pets' ? <PetKeeper game={game} petTab={petTab} setPetTab={setPetTab} breedSelection={breedSelection} setBreedSelection={setBreedSelection} petReveal={petReveal} buyEgg={buyEgg} buyEggPack={buyEggPack} hatchEgg={hatchEgg} setGame={setGame} breedPets={breedPets} sellPet={sellPet} sellEgg={sellEgg} now={shopNow} /> : menu === 'Blacksmith' ? <BlacksmithMenu game={game} shopNow={shopNow} setGame={setGame} />  : menu === 'Map' ? <MapMenu game={game} scene={scene} /> : menu === 'Inventory' ? <InventoryMenu game={game} inventoryTab={inventoryTab} setInventoryTab={setInventoryTab} scene={scene} learnSkill={learnSkill} toggleGear={toggleGear} setGame={setGame} playingCard={playingCard} hatchEgg={hatchEgg} now={shopNow} /> : menu === 'Merchant' ? <><div className="merchant-tabs" role="tablist" aria-label="Merchant sections">{[{ id: 'cards', icon: '🃏', label: 'Cards' }, { id: 'sell-items', icon: '💎', label: 'Sell junk' }].map(tab => <button key={tab.id} role="tab" aria-selected={merchantTab === tab.id} aria-controls={`merchant-panel-${tab.id}`} onClick={() => { setMerchantTab(tab.id); }}><PixelGlyph symbol={tab.icon} /><span>{tab.label}</span></button>)}</div><div className="merchant-content" tabIndex={0} role="tabpanel" id={`merchant-panel-${merchantTab}`}>{merchantTab === 'cards' ? <><div className="merchant-card-heading"><h3>Cards for sale</h3>{expeditionUnlocked(game) && <MerchantCardRemoval game={game} setGame={setGame} />}</div>{expeditionUnlocked(game) && <p className="deck-note">New stock in {Math.floor(secondsToRefresh / 60)}:{String(secondsToRefresh % 60).padStart(2, '0')}</p>}{visibleStock.length ? <div className="deck-list shop-card-list">{visibleStock.map(item => <div className="upgrade-option shop-card-option" key={item.stockId}><div className={`card deck-card ${item.role} ${rarityClass(item)}`}><CardFace card={item} /></div><button className="tutorial-click-anchor" disabled={game.gold < merchantCardPrice(item, game)} onClick={() => buyCard(item)}>{tutorialStep?.id === 'buy' && item.role === 'slash' && <TutorialClickArrow />}{merchantCardPrice(item, game) === 0 ? 'Take · Free' : <>Buy · <GoldPrice amount={merchantCardPrice(item, game)} /></>}</button></div>)}</div> : <p>{expeditionUnlocked(game) ? 'Sold out until the next restock.' : 'Card sales open at level 5.'}</p>}{expeditionUnlocked(game) && <div className="card-pack-offer"><h3>Card packs</h3>{Object.entries(PACKS).map(([type, pack]) => <button key={type} className="card-pack-button" disabled={game.gold < shopPrice(game, pack.price) || !!packSpin} onClick={() => buyPack(type)}><span className="card-pack-art" aria-hidden="true"><i /><i /><i>?</i></span><span>{type === 'standard' ? 'Standard' : 'Premium'} · {pack.min}–{pack.max} cards<strong>{shopPrice(game, pack.price)} gold</strong></span></button>)}</div>}</> : <VendorItemSales game={game} setGame={setGame} vendor="merchant" />}</div></> : null}{(['Upgrade', 'Pets', 'Blacksmith'].includes(menu) || (menu === 'Merchant' && merchantTab === 'cards')) && <NpcHelp key={menu} menu={menu} />}</section></div>}
    <button className="settings-button" disabled={!started || actionsLocked || transitioning} onClick={() => setShowSettings(true)} aria-label="Open settings" title="Settings"><PixelGlyph symbol="⚙️" /></button>
    {started && showSettings && debugUnlocked && debugPicker === 'room' &&
      <DebugRoomPicker onClose={() => setDebugPicker(null)} onChoose={debugTravelToRoom} />}
    {started && showSettings && debugUnlocked && debugPicker && debugPicker !== 'room' && <DebugGrantPicker category={debugPicker} game={game}
      onClose={() => setDebugPicker(null)} onChoose={item => {
        setGame(previous => grantDebugItem(previous, debugPicker, item));
        setDebugPicker(null);
      }} />}
    {showSettings && !slotMode && <div className="modal-backdrop" onClick={() => { setShowSettings(false); setBinding(null); }}><section className="settings-modal" inert={!!debugPicker} role="dialog" aria-modal={!debugPicker} aria-labelledby="settings-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div className="settings-heading"><h2 id="settings-title"><button type="button" className="settings-debug-trigger" onClick={unlockDebug}>Settings</button></h2><span className="settings-version">{gameVersion}</span></div><button className="close-button" aria-label="Close settings" onClick={() => setShowSettings(false)}>×</button></div><div className="settings-tabs" role="tablist" aria-label="Settings sections"><button role="tab" aria-selected={settingsTab === 'general'} onClick={() => { setSettingsTab('general'); setBinding(null); }}>General</button><button role="tab" aria-selected={settingsTab === 'controls'} onClick={() => setSettingsTab('controls')}>Controls</button>{debugUnlocked && <button role="tab" aria-selected={settingsTab === 'debug'} onClick={() => { setSettingsTab('debug'); setBinding(null); }}>Debug</button>}</div>{settingsTab === 'controls' ? <div className="controls-settings"><p>Select a control, then press a key. Escape cancels. Keys already in use will swap.</p>{Object.keys(controlLabels).map(action => <div className="control-setting" key={action}><span>{controlLabels[action]}</span><button onClick={() => setBinding(action)} aria-label={`Change ${controlLabels[action]} key, currently ${keyLabel(controls[action])}`}>{binding === action ? 'Press a key…' : keyLabel(controls[action])}</button></div>)}<button className="theme-toggle" onClick={() => { setControls({ ...defaultControls }); setBinding(null); }}>Reset controls</button></div> : settingsTab === 'debug' ? <>
      {started && <DebugTesting game={game} setGame={setGame} openPicker={setDebugPicker} />}
      <div className="setting-row">
        <label htmlFor="game-font">Pixel font</label>
        <select id="game-font" className="theme-toggle" value={presentation.font} onChange={event => setPresentation(current => ({ ...current, font: event.target.value }))}>
          {pixelFonts.map(font => <option key={font} value={font}>{font === 'Grim Pixel' ? 'Press Start 2P' : font}</option>)}
        </select>
      </div>
      <div className="setting-row">
        <label htmlFor="dialogue-font">Dialogue font</label>
        <select id="dialogue-font" className="theme-toggle" value={presentation.dialogueFont}
          onChange={event => setPresentation(current => ({ ...current, dialogueFont: event.target.value }))}>
          {pixelFonts.map(font => <option key={font} value={font}>{font === 'Grim Pixel' ? 'Press Start 2P' : font}</option>)}
        </select>
      </div>
      <p className="dialogue-font-sample">Rest at the campfire before the next room.</p>
      <div className="setting-row">
        <label htmlFor="movement-style">Walking and running</label>
        <select id="movement-style" className="theme-toggle" value={presentation.gait}
          onChange={event => setPresentation(current => ({ ...current, gait: event.target.value }))}>
          {Object.entries(gaitChoices).map(([gait, label]) => <option key={gait} value={gait}>{label}</option>)}
        </select>
      </div>
      <div className="movement-preview-controls" aria-label="Movement preview">
        {['walk', 'run'].map(mode => <button key={mode} className="theme-toggle" aria-pressed={movementPreview === mode}
          onClick={() => setMovementPreview(mode)}>{mode === 'walk' ? 'Preview walk' : 'Preview run'}</button>)}
      </div>
      <MovementPreview game={game} mode={movementPreview} />
      <div className="font-settings">
        {Object.entries(fontRanges).map(([key, { label, min, max, step }]) => (
          <label key={key}><span>{label}</span>
            <input type="range" aria-label={label} min={min} max={max} step={step} value={presentation[key]}
              onChange={event => setPresentation(current => ({ ...current, [key]: Number(event.target.value) }))} />
            <output>{presentation[key]}{key === 'fontSize' ? '%' : ''}</output>
          </label>
        ))}
        {!['Tiny5', 'Pixelify Sans'].includes(presentation.font) && <p>This font has a fixed weight.</p>}
      </div>
      <div className="setting-row"><strong>Battle music</strong><button className="theme-toggle" disabled={activeTrack !== 'fight' || !fightVolume || !fightTracks.length} onClick={() => fightPlayer.current?.next()}>Next battle track</button></div>
      {[
        { id: 'card-hover-sound', key: 'cardHover', label: 'Card hover sound', choices: cardHoverChoices, preview: presentation.cardHover },
        { id: 'walking-sound', key: 'footstep', label: 'Walking sound', choices: footstepChoices,
          preview: footstepCue(presentation.footstep, footstepPreviewArea) },
        { id: 'gold-sound', key: 'goldSound', label: 'Gold sounds', choices: goldSoundChoices,
          previews: [
            { label: 'Gain', cue: goldSoundCue(presentation.goldSound, true) },
            { label: 'Lose', cue: goldSoundCue(presentation.goldSound, false) },
          ] },
      ].map(({ id, key, label, choices, preview, previews = [{ label: 'Preview', cue: preview }] }) => <div key={id} className="setting-row sound-choice-setting">
        <label htmlFor={id}>{label}</label>
        <div>
          <select id={id} className="theme-toggle" value={presentation[key]}
            onChange={event => setPresentation(current => ({ ...current, [key]: event.target.value }))}>
            {Object.entries(choices).map(([sound, name]) => <option key={sound} value={sound}>{name}</option>)}
          </select>
          {previews.map(({ label: buttonLabel, cue }) => <button key={cue} type="button" className="theme-toggle" data-sound-preview
            aria-label={buttonLabel === 'Preview' ? `Preview ${label.toLowerCase()}` : `Preview ${buttonLabel.toLowerCase()} gold sound`}
            disabled={!audioChoice || !presentation.sound} onClick={() => playSound(cue)}>{buttonLabel}</button>)}
        </div>
      </div>)}
    </> : <>
      <div className="setting-row"><div><strong>Appearance</strong><p>Choose your battle table.</p></div><button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}</button></div>
      <div className="setting-row"><div><strong>Autosave</strong><p>Save immediately and every two minutes in this browser.</p></div><button className="theme-toggle" aria-pressed={autosave} onClick={() => setAutosave(value => !value)}>{autosave ? 'On' : 'Off'}</button></div>
      <div className="setting-row"><div><strong>Manual save</strong><p>Save, load, or delete manual slots on this browser.</p></div><div className="save-controls"><button className="theme-toggle" disabled={actionsLocked || !started} onClick={() => openSlots('save')}>Save</button><button className="theme-toggle" disabled={actionsLocked} onClick={() => openSlots('load')}>Load</button></div></div>{saveMessage && <p className="save-message" role="status">{saveMessage}</p>}<div className="setting-row"><div><strong>Screen shake</strong></div><button className="theme-toggle" aria-pressed={presentation.shake} onClick={() => setPresentation(current => ({ ...current, shake: !current.shake }))}>{presentation.shake ? 'On' : 'Off'}</button></div>
      <div className="setting-row"><strong>Particles</strong><button className="theme-toggle" aria-label="Particles" aria-pressed={presentation.particles} onClick={() => setPresentation(current => ({ ...current, particles: !current.particles }))}>{presentation.particles ? 'On' : 'Off'}</button></div>
      <div className="setting-row"><strong>Show music title</strong><button className="theme-toggle" aria-label="Show music title" aria-pressed={presentation.showMusicTitle} onClick={() => setPresentation(current => ({ ...current, showMusicTitle: !current.showMusicTitle }))}>{presentation.showMusicTitle ? 'On' : 'Off'}</button></div>
      <div className="setting-row"><div><strong>Fight animation speed</strong></div><button className="theme-toggle" aria-pressed={presentation.fast} onClick={() => setPresentation(current => ({ ...current, fast: !current.fast }))}>{presentation.fast ? 'Fast' : 'Normal'}</button></div>
      <div className="setting-row"><div><strong>Audio</strong><p>Enable music and sound effects.</p></div><button className="theme-toggle" aria-pressed={audioChoice === true} onClick={() => chooseAudio(!audioChoice)}>{audioChoice === true ? 'On' : 'Off'}</button></div>
      {audioChoice && <div className="audio-volume-controls">{[['music', 'Music volume'], ['sound', 'Sound volume']].map(([key, label]) => <label key={key}><span>{label}</span><input type="range" aria-label={label} min="0" max="100" value={presentation[key]} onChange={event => setPresentation(current => ({ ...current, [key]: Number(event.target.value) }))} /><output>{presentation[key]}%</output></label>)}</div>}
    </>}</section></div>}
    {slotMode && <div className="modal-backdrop save-slots-backdrop" onClick={() => { setSlotMode(null); setSlotConfirm(null); }}>
      <section className="settings-modal save-slots-modal" role="dialog" aria-modal="true" aria-labelledby="slots-title" onClick={event => event.stopPropagation()}>
        <div className="modal-heading"><div><h2 id="slots-title">{slotMode === 'save' ? 'Save Game' : 'Load Game'}</h2>
          <p>Choose a slot. Autosave updates every two minutes.</p></div>
          <button className="close-button" aria-label="Close save slots" onClick={() => { setSlotMode(null); setSlotConfirm(null); }}>×</button>
        </div>
        <div className="save-slot-list">{['auto', 1, 2, 3].map(slot => {
          const save = slot === 'auto' ? loadSave(AUTOSAVE_KEY) : readSlot(slot).save;
          return <SaveSlotRow key={slot} slot={slot} save={save} mode={slotMode}
            confirm={slotConfirm?.slot === slot ? slotConfirm.action : null}
            onPrimary={() => {
              setSaveMessage('');
              if (slotMode === 'load') whenLandscape(() => loadWithTransition(save));
              else if (save) setSlotConfirm({ slot, action: 'overwrite' });
              else if (saveProgress(slot)) setSlotMode(null);
            }}
            onDelete={() => { setSaveMessage(''); setSlotConfirm({ slot, action: 'delete' }); }}
            onConfirm={() => {
              if (slotConfirm.action === 'delete') deleteSlot(slot);
              else if (saveProgress(slot)) setSlotMode(null);
            }}
            onCancel={() => setSlotConfirm(null)} />;
        })}</div>
        {saveMessage && <p className="save-message" role="status">{saveMessage}</p>}
      </section>
    </div>}
    {showDeck && <div className="modal-backdrop" onClick={closeDeck}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="deck-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="deck-title">Your deck</h2></div><button className="close-button tutorial-click-anchor" aria-label="Close deck" onClick={closeDeck}>{tutorialStep?.id === 'deck-close' && <TutorialClickArrow />}×</button></div><div className="pet-tabs deck-tabs" role="tablist" aria-label="Deck sections"><button role="tab" aria-selected={deckTab === 'battle'} onClick={() => setDeckTab('battle')}>Battle cards</button><button role="tab" aria-selected={deckTab === 'collection'} onClick={() => setDeckTab('collection')}>Collection</button></div>{deckTab === 'collection' ? <CardCollection game={game} /> : <div className="deck-list">{game.cards.map(card => <div className={`card deck-card ${card.role} ${rarityClass(card)}`} key={card.id}><CardFace card={card} battleGame={game} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={1 + .05 * (game.skills?.attack || 0)} /></div>)}</div>}</section></div>}
    {started && areaTransition && <AreaTransition transition={areaTransition} />}
    {saveLoading && <SaveLoading phase={saveLoading} />}

    {started && ['base', ...ADVENTURE_AREAS, 'encounter'].includes(scene) && <section className={`base-scene ${scene === 'encounter' && presentation.shake ? 'encounter-freeze' : ''} zone-${scene === 'encounter' ? game.enemyAppearance?.area || 'field' : scene} ${doorWalk || doorArrival || edgeTravel || areaTransition ? 'travel-scene' : ''}`} aria-label={scene === 'base' ? 'Home base' : AREA_NAMES[scene === 'encounter' ? game.enemyAppearance?.area : scene] || 'Goblin Caves'}><div key={`${scene}-${game.route?.room || 1}`} className="base-title"><strong>{scene === 'tower' ? `TOWER · FLOOR ${game.route?.room || 1} / ${TOWER_FLOORS}` : scene === 'base' ? 'HOME BASE' : (AREA_NAMES[scene === 'encounter' ? game.enemyAppearance?.area : scene] || '').toUpperCase()}</strong></div><div className="base-sky" style={{ '--camera-offset': `${cameraOffset(position)}%` }}><SceneryImage area={scene === 'encounter' ? game.enemyAppearance?.area || 'field' : scene} position={position} /><AreaAtmosphere area={scene === 'encounter' ? game.enemyAppearance?.area || 'field' : scene} />{scene === 'base' && <><InteractionPrompt visible={nearby === 'Explore'} className="explore-prompt" keyName={keyLabel(controls.e)} onClick={() => confirmCampExit()}>{tutorialAreasLocked ? 'Route (locked)' : 'Begin next room'}</InteractionPrompt><InteractionPrompt visible={nearby === 'Cave'} className="cave-prompt" keyName={keyLabel(controls.e)} onClick={() => confirmCampExit('cave')}>{areaAccessMessage(game, 'cave') ? 'Rocky Pass (locked)' : 'Rocky Pass'}</InteractionPrompt></>}{scene === 'base' && <><div className="camp-tent" aria-label="Tent"><span /></div>{questReady(game) && <span className="quest-ready-marker" role="img" aria-label="Quest reward ready to claim">!</span>}<InteractionPrompt visible={nearTent(position)} className="tent-quest-prompt" keyName={keyLabel(controls.e)} onClick={() => setMenu('Quests')}>Quests</InteractionPrompt><InteractionPrompt visible={nearTent(position)} className="tent-save-prompt" keyName="F" onClick={saveAtTent}>Save game</InteractionPrompt>{tutorialStep?.id === 'save' && !slotMode && !menu && <span className="tutorial-tent-arrow" aria-hidden="true">▼</span>}<div className="campfire" aria-label="Campfire"><span className="campfire-smoke" aria-hidden="true"><i /><i /><i /><i /></span><span className="flame" /><span className="fire-logs" /><InteractionPrompt visible={nearby === 'Campfire' && !transitioning} className="campfire-prompt" keyName={keyLabel(controls.e)} onClick={healAtCampfire}>Heal to full</InteractionPrompt></div></>}{!doorWalk && !doorArrival && <span className={`player-ground-shadow ${jumping ? 'shadow-jumping' : ''}`} style={{ left: `${position}%`, opacity: 1 - .55 * jumpHeight / 90, transform: `scale(${1 - .3 * jumpHeight / 90})` }} aria-hidden="true" />}<div className={`pixel-character player-character ${edgeTravel ? 'edge-player-' + edgeTravel.phase + ' edge-player-' + edgeTravel.direction : ''} ${doorWalk !== null ? 'player-door-exit' : doorArrival ? 'player-door-arrival' : ''} ${newGameFade === 'wake' ? 'player-waking' : ''} ${jumping ? 'jumping' : ''} ${crouching ? 'crouching' : ''} ${walking || doorWalk || doorArrival || edgeTravel ? 'walking' : ''} ${walking && movementKeys.current.shift ? 'gait-running' : ''} facing-${facing}`} style={{ left: `${position}%`, '--jump-height': `${jumpHeight}px`,
      '--door-player-x': `${position}%`, '--door-destination': `${doorWalk?.x ?? position}%`, '--door-origin': `${doorArrival?.x ?? position}%`, '--door-delay': `${doorArrival?.delay ?? 0}ms` }} aria-label="Player"><PlayerHeadAndBody game={game} /><span key={playerReaction?.id ?? 'idle'} className={`player-reaction reaction-${playerReaction?.pose || 'idle'}`} aria-hidden="true">
      <PlayerArms game={game} />
      {playerReaction?.pose === 'question' && <span className="player-question">?</span>}
    </span><PlayerLegs game={game} /></div>{scene === 'base' && <>{availableNpcs.map(({ name, x, cls, label, skin, moving, direction, rest, chat, expression, stareEngaged }) => { const look = direction || 'right'; return <div className={`pixel-character npc-character ${cls} ${moving ? 'npc-moving' : ''}`} style={{ left: `${x}%`, '--npc-skin': skin }} key={name} aria-label={residentNames[name]}>{name === 'Merchant' && tutorialStep?.id === 'merchant' && !menu && !showDeck && <span className="tutorial-world-arrow" aria-hidden="true">▼</span>}<NpcPrompt visible={nearby === name} name={residentNames[name].toUpperCase()} label={label} keyName={keyLabel(controls.e)} onClick={() => talkToNpc(name)} /><InteractionPrompt visible={nearbyResident === name} className="npc-prompt resident-talk-prompt" keyName="T" label={`Talk to ${residentNames[name]}`} onClick={() => openResidentDialogue(name)}>Talk</InteractionPrompt>{name === 'Merchant' && merchantHasNews(game) && <span className={`npc-news-marker ${nearby === name ? 'npc-news-near' : ''}`} role="img" aria-label="Pavel wants to talk">!</span>}{chat?.line && !menu && Date.now() >= chat.starts && <NpcSpeechBubble className="npc-idle-bubble camp-chat" key={chat.starts} text={chat.line} />}<div className={`camp-resident-figure camp-look-${look} ${rest ? `camp-rest-${rest}` : ''}`}><NpcEye x={x} playerX={position} playerMoving={walking} busy={!!(!stareEngaged || rest || chat || menu || showDeck || showSettings || transitioning)} facing={look} playerFacing={facing} onSpeak={reactToCampNpc} brow={residentBrow(name)} renderFace={eye => <ResidentFace name={name} facing={look} eye={eye} expression={expression} />} /><ResidentBody name={name} facing={look} carriesTool /></div></div>; })}</>}{roomExitUnlocked && <RoomDoor x={94} stage={doorWalk ? 'departure' : 'ready'} preview={doorWalk?.destination}
      disabled={position < 86 || !!menu || transitioning} onClick={openRoomExit} />}
    {doorArrival && <RoomDoor x={doorArrival.x} stage="arrival" preview={doorArrival.origin} delay={doorArrival.delay} />}
    {rescueReady && <RoomDoor x={8} stage={doorWalk ? 'departure' : 'ready'} preview={doorWalk?.destination} />}
    {rescue && <RockyCaptive key={rescueRoom} npc={npcs.find(npc => npc.name === rescue.npc)} rescue={rescue} ready={rescueReady} playerX={position} />}{scene !== 'cave' && ADVENTURE_AREAS.includes(scene) && chests.filter(chest => !isRoomRewardChest(chest) || roomCleared(game.worldAreas?.[scene])).map(chest => { const guards = enemiesGuarding(chest, enemies, scene); const near = Math.abs(position - chest.x) <= 5;
      const roomChestFinished = isRoomRewardChest(chest) && chest.opened && (!game.pendingChestCards?.length || (game.pendingChestId && game.pendingChestId !== chest.id));
      const justOpened = recentRoomChest?.id === chest.id && recentRoomChest.scene === scene;
      return <div className={`treasure-chest ${chest.rare ? 'chest-rare' : ''} ${chest.opened ? 'chest-open' : ''} ${openingChest === chest.id ? 'chest-opening' : ''}`} style={{ left: `${chest.x}%` }} key={chest.id} aria-label={chest.opened ? 'Opened chest' : 'Treasure chest'}><span className={`chest-sprite${roomChestFinished ? justOpened ? ' chest-fading' : ' chest-cleared' : ''}`}
        onAnimationEnd={event => { if (event.target === event.currentTarget && event.animationName === 'room-chest-fade') setRecentRoomChest(null); }}>
        <span className="chest-lid" /><span className="chest-body" /><span className="chest-lock" />
      </span>{openingChest === chest.id && <span className="chest-open-sparks" aria-hidden="true"><i /><i /><i /></span>}{chestReward?.scene === scene && chestReward.id === chest.id && <ChestReward reward={chestReward} onFinish={() => setChestReward(current => current === chestReward ? null : current)} />}<span className={`chest-status interaction-label ${near && !chest.opened && guards ? 'is-visible' : ''}`} aria-hidden={!(near && !chest.opened && guards)}>Defeat {guards} {guards === 1 ? 'enemy' : 'enemies'} {scene === 'tower' ? 'on this floor' : 'ahead'}</span><InteractionPrompt visible={near && !chest.opened && !openingChest && !guards} className="chest-prompt" keyName={keyLabel(controls.e)} onClick={() => openChest(chest)}>Open chest</InteractionPrompt></div>; })}{(ADVENTURE_AREAS.includes(scene) || scene === 'encounter') && enemies.map(enemy => <div className={`pixel-character npc-character enemy-character ${enemy.boss || enemy.type === 'golem' && enemy.elite ? 'world-route-boss' : ''} ${enemy.moving && ADVENTURE_AREAS.includes(scene) && !menu && !showDeck && !showSettings ? 'npc-moving' : ''}`} style={{ left: `${enemy.x}%`, scale: bossByType[enemy.type]?.worldScale ?? enemy.scale, '--boss-aura': enemy.type === 'golem' && enemy.elite ? '#cbb082' : bossByType[enemy.type]?.color, '--enemy-color': enemyColors[enemy.type] || '#69b44b', '--npc-skin': enemyColors[enemy.type] || '#69b44b' }} key={enemy.id} aria-label={enemy.name}>{tutorialStep?.id === 'enemy' && closestEnemy?.id === enemy.id && <span className="tutorial-world-arrow" aria-hidden="true">▼</span>}{closestEnemy?.id === enemy.id && <span className={`enemy-label ${(enemy.level || game.level) >= game.level + 2 ? 'enemy-dangerous' : ''}`}>{enemy.name}{enemy.elite ? ' · ELITE' : ''} · Lv {enemy.level || game.level}</span>}<InteractionPrompt visible={ADVENTURE_AREAS.includes(scene) && Math.abs(position - enemy.x) <= 8} className="npc-prompt" keyName={keyLabel(controls.e)} onClick={() => beginEncounter(enemy)}>Fight</InteractionPrompt>{enemy.spotted && <span className="enemy-spotted" role="img" aria-label="Spotted you">!</span>}<EnemyFigure type={enemy.type} passGuardian={enemy.type === 'golem' && enemy.elite} left={enemy.facing === 'left' || (!enemy.facing && enemy.direction < 0)} /></div>)}<div className="base-ground" /></div><WorldFog position={position} relaxed={!!(game.tutorial?.completed || game.tutorial?.overviewSeen || game.tutorial?.skipped)} />{tutorialStep?.id === 'explore' && scene === 'base' && !menu && !showDeck && <div className="tutorial-exit-arrow tutorial-west-arrow" aria-hidden="true">◀</div>}<div className="base-actions">{['base', ...ADVENTURE_AREAS].includes(scene) && <button className="inventory-control" onClick={() => setMenu('Map')} aria-label="Open map"><span className="control-label">Map</span><span className="control-icon"><svg viewBox="0 0 16 16" shapeRendering="crispEdges" aria-hidden="true"><path fill="#4d3e33" d="M1 3h4V2h6v1h4v11h-4v1H5v-1H1z"/><path fill="#dfcb98" d="M2 4h3v9H2zm4-1h4v10H6zm5 1h3v9h-3z"/><path fill="#967951" d="M5 3h1v10H5zm5 0h1v10h-1z"/><path fill="#b34b45" d="M8 5h1v1h1v2H9v1H8V8H7V6h1z"/></svg></span></button>}<button className="inventory-control tutorial-click-anchor" onClick={() => setShowDeck(true)}>{tutorialStep?.id === 'deck-open' && <TutorialClickArrow />}<span className="control-label">Deck</span><span className="control-icon"><PixelIcon type="deck" /></span></button><button className="inventory-control" onClick={() => setMenu('Inventory')}><span className="control-label">Inventory</span><span className="control-icon"><PixelIcon type="inventory" /></span></button><QuestButton game={game} open={() => setMenu('Quests')} /></div></section>}
    {started && scene === 'battle' && <><button className="inventory-control battle-deck-button" disabled={actionsLocked} onClick={() => setShowDeck(true)}><span className="control-label">Deck</span><span className="control-icon"><PixelIcon type="deck" /></span></button>
    {!game.result && game.phase === 'player' && <button type="button" className="skip-turn" disabled={actionsLocked || !!menu || showDeck || showSettings || !!slotMode} onClick={() => setGame(endPlayerTurn)}>End Turn</button>}
    {!game.result && <div className="battle-energy" aria-label={`Energy ${game.energy}`}><span className="inline-pixel" aria-hidden="true"><PixelGlyph symbol="⚡" /></span> {game.energy}</div>}
    {!game.battleEnemies?.length && game.phase === 'player' && !game.result && game.stunTurns > 0 && <div className="enemy-intent"><span>Enemy stunned · skips turn</span></div>}
    {!game.battleEnemies?.length && game.phase === 'player' && !game.result && !game.stunTurns && <div className="enemy-intent" aria-label={`Enemy intends ${game.enemyMove.name}`}><span>Next attack</span><div className="card enemy-attack-card intent-card"><EnemyCard move={{ ...caveEnemyMove(game.enemyMove, game.enemyAppearance), damage: Math.floor(game.enemyMove.damage * (game.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(game)) }} /></div></div>}
    {!game.result && game.bossEffect && !['summon', 'sacrifice'].includes(game.bossEffect) && <BossAbilityVisual key={game.bossEffectTick} type={game.bossEffect} />}
    {!game.result && game.phase === 'enemy' && ['slam', 'curse', 'howl', 'fang'].includes(game.enemyMove?.bossAbility) &&
      <BossAbilityVisual key={game.bossRound + '-' + game.enemyMove.bossAbility} type={game.enemyMove.bossAbility} />}
    {!game.result && game.phase === 'player' && game.frozenCardId && <BossAbilityVisual key={'freeze-' + game.bossRound} type="freeze" />}
    {game.phase === 'enemy' && !game.result && game.stunTurns > 0 && <div className="turn-banner" role="status">Enemy stunned!</div>}
    {game.phase === 'drawing' && !game.result && <div className="turn-banner" role="status">Your turn</div>}
    {!game.result && game.phase === 'enemy' && !game.stunTurns && !game.enemyAttackLanded && (!game.enemyMove?.bossAbility || goblinCavesAttackEffects[caveMoveId(game.enemyMove)]) && <EnemyAttackAnimation
      key={game.enemyTurnIndex || 0}
      enemyIndex={game.enemyTurnIndex || 0}
      move={{ ...caveEnemyMove(game.enemyMove, game.enemyAppearance), damage: Math.floor(game.enemyMove.damage * (game.weakTurns > 0 ? .75 : 1) * petEnemyMultiplier(game)) }}
    />}
    {playingCard && !cardActionStarted && <PlayerCardFlight game={game} card={playingCard} origin={playedCardOrigin.current} />}
    {shadowCard && !shadowLanded && <PlayerCardFlight key={game.shadowCue} game={game} card={shadowCard} origin=".shadow-mimic .pixel-body" replayDamage={shadowReplay.damagePerHit} />}
    {showBattleMilestones && game.result === 'You win!' && <VictoryRewards game={game} pets={growingPets} onContinue={leaveFinishedBattle} />}
    <div id="deck" aria-label="Your hand" aria-busy={!!handDeal}
      style={{ '--hand-scale': handScale, '--hand-deal-duration': handDeal ? `${handDeal.duration}ms` : undefined }}>
      {visibleHand.map(card => {
        const delay = handDeal?.delays.get(card.id);
        const damage = attackCardRoles.has(card.role) ? attackDamagePerHit(game, card) : card.value;
        const block = cardBlockGain(card, gearBonus(game, 'block'), game);
        return <button style={delay === undefined ? undefined : { animationDelay: `${delay}ms` }} key={card.id}
          className={`card ${card.role} ${rarityClass(card)}${delay === undefined ? '' : ' is-dealing'}${game.energy < cardCost(card, game) ? ' is-unaffordable' : ''}${game.frozenCardId === card.id ? ' is-frozen-card' : ''}`} disabled={!!game.result || actionsLocked || tutorialStep?.id === 'target' || !canPlayBattleCard(game, card)} onClick={event => playCard(card, event.currentTarget)} aria-label={`${cardInfo[card.role].name}: ${cardDetail(card, damage, block, game)}`}>
        {tutorialStep?.id === 'play' && !playingCard && game.phase === 'player' && game.hand.find(item => canPlayBattleCard(game, item))?.id === card.id && <TutorialClickArrow />}<CardFace card={card} battleGame={game} power={powerDamageBonus(game.power) + gearBonus(game, 'attack')} blockBonus={gearBonus(game, 'block')} damageMultiplier={(1 + .05 * (game.skills?.attack || 0)) * (game.focused ? 2 : 1) * (1 + (activePet(game)?.attackPercent || 0) / 100)} />
        </button>;
      })}
    </div></>}
    {phone && movementEnabled && <PhoneMovement press={pressMovement} release={releaseMovement} />}
  </main>{phonePaused && <PhoneRotatePrompt />}</PlayTimers.Provider></DialogueAudio.Provider></GameTypography.Provider>;
}

createRoot(document.getElementById('root')).render(<App />);
