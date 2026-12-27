import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (await readFile(`${root}/src/main.jsx`, 'utf8')).replace("createRoot(document.getElementById('root')).render(<App />);", `import { renderToStaticMarkup } from 'react-dom/server';\nexport { newGame, gearCatalog };\nexport const renderMenu = (type, props) => renderToStaticMarkup(type === 'eggPackReveal' ? <EggPackReveal {...props} /> : type === 'petHatchReveal' ? <PetHatchReveal {...props} /> : type === 'petCard' ? <PetCard {...props} /> : type === 'petDetails' ? <PetDetails {...props} /> : type === 'chestReward' ? <ChestReward {...props} /> : type === 'interactionPrompt' ? <InteractionPrompt {...props} /> : type === 'highlightedDialogue' ? <HighlightedDialogue {...props} /> : type === 'farmerMenu' ? <FarmerMenu {...props} /> : type === 'farmerOverview' ? <FarmerOverview {...props} /> : type === 'farmerDetail' ? <FarmerDetail {...props} /> : type === 'collection' ? <CardCollection {...props} /> : type === 'npcIntroduction' ? <NpcIntroduction {...props} /> : type === 'npcDialogue' ? <NpcDialogue {...props} /> : type === 'renDialogue' ? <RenDialogue {...props} /> : type === 'menuControls' ? <MainMenuControls {...props} /> : type === 'audioStart' ? <AudioStartPrompt {...props} /> : type === 'opening' ? <OpeningScene {...props} /> : type === 'questButton' ? <QuestButton {...props} /> : type === 'npcHelp' ? <NpcHelp {...props} /> : type === 'goldHud' ? <GoldHud {...props} /> : type === 'battlePlayer' ? <BattlePlayerPortrait {...props} /> : type === 'battleEnemies' ? <BattleEnemies {...props} /> : type === 'smith' ? <BlacksmithMenu {...props} /> : type === 'map' ? <MapMenu {...props} /> : type === 'minerOverview' ? <MinerOverview {...props} /> : type === 'miner' ? <MinerMenu {...props} /> : type === 'pack' ? <CardPackReveal {...props} /> : type === 'enemyAttackAnimation' ? <EnemyAttackAnimation {...props} /> : type === 'battlePet' ? <BattlePet {...props} /> : type === 'upgrade' ? <UpgradeMenu {...props} /> : type === 'quests' ? <QuestMenu {...props} /> : type === 'specialShop' ? <SpecialShop {...props} /> : type === 'specialPicker' ? <SpecialCardPicker {...props} /> : type === 'gearIcon' ? <GearIcon {...props} /> : type === 'cardFace' ? <CardFace {...props} /> : type === 'merchantInfo' ? <MerchantInfo /> : type === 'victory' ? <VictoryRewards {...props} /> : type === 'ores' ? <OreFlight {...props} /> : type === 'healthBar' ? <HealthBar {...props} /> : type === 'vendor' ? <VendorItemSales {...props} /> : type === 'petPicker' ? <PetPicker {...props} /> : type === 'relicPicker' ? <RelicPicker {...props} /> : type === 'encounterTransition' ? <EncounterTransition {...props} /> : type === 'attackHitEffects' ? <AttackHitEffects {...props} /> : type === 'saveLoading' ? <SaveLoading {...props} /> : type === 'worldFog' ? <WorldFog {...props} /> : type === 'areaTransition' ? <AreaTransition {...props} /> : <InventoryMenu {...props} />);`);
const result = await build({ stdin: { contents: source, resolveDir: `${root}/src`, sourcefile: 'test-entry.jsx', loader: 'jsx' }, bundle: true, write: false, platform: 'node', format: 'cjs', loader: { '.css': 'empty' } });
const temp = path.join(tmpdir(), 'grimdraw-frontiers-bundle.cjs'); await writeFile(temp, result.outputFiles[0].text);
const { renderMenu, newGame } = await import(pathToFileURL(temp).href + '?run=' + Date.now());
const noop = () => {};
for (const [npc, name] of [['Upgrade', 'HAL'], ['Blacksmith', 'AXEL'], ['Pets', 'PETKEEPER'], ['Joe', 'JOE'], ['Lily', 'LILY']]) {
  const intro = renderMenu('npcIntroduction', { npc, onClose: noop });
  assert.match(intro, new RegExp(name));
  assert.match(intro, /dialogue-avatar/);
}

const cleanPetCard = renderMenu('petCard', { pet: { name: 'Moss', rarity: 'common', attack: 10, generation: 2 } });
assert.match(cleanPetCard, /Moss/); assert.match(cleanPetCard, /Gen 2/); assert.match(cleanPetCard, /pet-pixel-icon/); assert.doesNotMatch(cleanPetCard, /Damage|pet-card-description|role="tooltip"/);
const hatchlingDetails = renderMenu('petDetails', { pet: { name: 'Moss', attack: 10, potentialBonus: 20, xp: 50 }, onBack: noop });
assert.match(hatchlingDetails, /50 \/ 100 XP/); assert.match(hatchlingDetails, /Damage 6 each turn/); assert.doesNotMatch(hatchlingDetails, /pet-card-slot/); assert.doesNotMatch(hatchlingDetails, /Equipped pets earn/);
const adultDetails = renderMenu('petDetails', { pet: { name: 'Moss', attack: 10, potentialBonus: 20, xp: 300 }, onBack: noop });
assert.equal((adultDetails.match(/class="pet-card-slot"/g) || []).length, 2); assert.match(adultDetails, /Damage 12 each turn/); assert.match(adultDetails, /role="tooltip"/); assert.match(adultDetails, /Pet growth information/);

const chestTreasure = renderMenu('chestReward', { reward: { gold: 125, egg: 'rare', card: { role: 'slash', value: 7 } }, onFinish: () => {} });
assert.match(chestTreasure, /\+125 gold/); assert.match(chestTreasure, /Rare Egg/); assert.match(chestTreasure, /Slash/);
const chestGoldOnly = renderMenu('chestReward', { reward: { gold: 50 }, onFinish: () => {} });
assert.match(chestGoldOnly, /\+50 gold/); assert.doesNotMatch(chestGoldOnly, /chest-reward-item/);

const game = { ...newGame(10), gold: 1000, relicSlots: 2, eggs: ['common'], backpack: ['gear:battery'], ownedGear: ['battery', 'blood_ring'], equipment: ['blood_ring'] };
const smithProps = { game, shopNow: Date.now(), smithTab: 'shop', setSmithTab: noop, setGame: noop, relicSelection: [], setRelicSelection: noop, fuseRelics: noop };
assert.doesNotMatch(renderMenu('smith', smithProps), /Add relic slot/);
assert.doesNotMatch(renderMenu('smith', smithProps), /Fuse relics|>Fuse</);
const oreSmith = { ...game, blacksmith: { ...game.blacksmith, stock: ['chest'], relicStock: ['battery'], prices: { chest: 330 } }, ownedGear: [], backpack: ['junk:iron_ore', 'junk:copper_ore'] };
const oreShop = renderMenu('smith', { ...smithProps, game: oreSmith });
const relicShop = renderMenu('smith', { ...smithProps, game: oreSmith, initialTab: 'relics' });
assert.match(oreShop, /Iron Ore ×4/); assert.match(oreShop, /forge-material ore-missing/); assert.doesNotMatch(relicShop, /Copper Ore/);
assert.match(oreShop, /330 gold/); assert.match(oreShop, />Craft</); assert.match(relicShop, /700 gold/); assert.match(relicShop, />Buy</); assert.doesNotMatch(oreShop, /Restock now|New stock in/);
assert.equal((oreShop.match(/gear-pixel-icon/g) || []).length, 1); assert.doesNotMatch(oreShop, /pixel-glyph/);
for (const id of ['helmet', 'chest', 'legs', 'relic', 'blood_ring', 'battery', 'lucky_coin', 'snake_fang']) {
  const icon = renderMenu('gearIcon', { item: { id } }); assert.match(icon, /<svg/); assert.match(icon, /shape-rendering="crispEdges"/); assert.match(icon, /<path/);
}
const chestIcon = renderMenu('gearIcon', { item: { id: 'chest' } }); assert.match(chestIcon, /#aab8c1/);
const legacyIcon = renderMenu('gearIcon', { item: { id: 'fused-old', icon: '🔋' } }); assert.match(legacyIcon, /#7da78a/);


const questsGame = { ...game, tutorial: { ...game.tutorial, renRockTalked: true }, quests: ['skeleton', 'spider'], questProgress: { skeleton: 5, spider: 1, rock_clear: 1 }, questClaimed: { level_2: true, level_3: true, level_4: true, spider: true } };
const quests = renderMenu('quests', { game: questsGame, claimQuest: noop });
assert.match(quests, /Defeat 5 skeletons/); assert.match(quests, /Clear Rocky Pass/);
assert.doesNotMatch(quests, /Defeat 10 spiders/); assert.equal((quests.match(/quest-entry-ready/g) || []).length, 2);
const noQuests = renderMenu('quests', { game: { ...questsGame, questClaimed: { level_2: true, level_3: true, level_4: true, skeleton: true, spider: true, rock_clear: true } }, claimQuest: noop });
assert.match(noQuests, /New quests arrive at the next refresh/);
const map = renderMenu('map', { game, scene: 'base', tutorialAreasLocked: false, teleportTo: noop });
assert.match(map, /Desert/); assert.match(map, /Frozen Peaks/); assert.match(map, /Whispering Forest/); assert.doesNotMatch(map, /Coming soon/);
const petInventory = renderMenu('inventory', { game: { ...game, pets: [{ name: 'Moss', icon: '🐱', xp: 125 }], petCapacity: 3 }, inventoryTab: 'pets', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop });
assert.match(petInventory, /Moss/); assert.match(petInventory, /Young/); assert.match(petInventory, /Pets · 1\/3/);
const inventory = renderMenu('inventory', { game, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, usePotion: noop, setGame: noop, playingCard: null });
assert.match(inventory, /aria-label="Inventory information"/); assert.match(inventory, /Drag to equip Old Battery/); assert.match(inventory, /role="group"/);
assert.match(inventory, /Common Egg/); assert.doesNotMatch(inventory, /Relic slots/); assert.match(inventory, /relic-slots-stack/); assert.match(inventory, /gear-pixel-icon/);
assert.doesNotMatch(inventory, /Upgrade storage/);
const slotUpgrades = renderMenu('upgrade', { game, upgradeTab: 'slots', setUpgradeTab: noop, setGame: noop, upgradeCard: noop, playingCard: null });
assert.match(slotUpgrades, /Inventory storage/); assert.match(slotUpgrades, /\+5 slots · 40 gold/);
assert.match(slotUpgrades, /Relic slots/); assert.match(slotUpgrades, /Pet slots/); assert.match(slotUpgrades, /1\/3 slots/); assert.match(slotUpgrades, /\+1 slot · 500 gold/);
const cardUpgrades = renderMenu('upgrade', { game, upgradeTab: 'cards', setUpgradeTab: noop, setGame: noop, upgradeCard: noop, playingCard: null });
assert.doesNotMatch(cardUpgrades, /Common cards cannot be upgraded/); assert.doesNotMatch(cardUpgrades, /Slot upgrades/);

for (const [capacity, columns, size] of [[10, 3, 98], [15, 4, 78], [20, 5, 65], [25, 5, 60]]) {
  const scaledInventory = renderMenu('inventory', { game: { ...game, bagCapacity: capacity }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop });
  assert.match(scaledInventory, new RegExp(`--inventory-columns:${columns};--inventory-slot-size:${size}px`));
}
const readySkills = renderMenu('inventory', { game: { ...game, level: 5, skillPoints: 2, skillNoticeVersion: 1, skillNoticeSeenAt: 0, skills: {} }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, usePotion: noop, setGame: noop, playingCard: null });
assert.match(readySkills, /skills-tab-ready/); assert.match(readySkills, /Skill upgrade available/);
const unaffordableSkills = renderMenu('inventory', { game: { ...game, level: 5, skillPoints: 1, skillNoticeVersion: 1, skillNoticeSeenAt: 0, skills: {} }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, usePotion: noop, setGame: noop, playingCard: null });
assert.doesNotMatch(unaffordableSkills, /skills-tab-ready/);
const skills = renderMenu('inventory', { game, inventoryTab: 'skills', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, usePotion: noop, setGame: noop, playingCard: null });
assert.match(skills, /Energy path/);
const boostedCard = renderMenu('cardFace', { card: { role: 'slash', value: 9 }, battleGame: { ...game, power: 5, equipment: [], pets: [{ attackPercent: 20 }], activePet: 0 } });
assert.match(boostedCard, /buffed-card-damage/); assert.match(boostedCard, />12<\/strong>/);
const scaledPowerCard = renderMenu('cardFace', { card: { role: 'slash', value: 9 }, power: 1, battleGame: { ...game, power: 5 } });
assert.match(scaledPowerCard, /Deal 10 damage/);
const enemyWindup = renderMenu('enemyAttackAnimation', { move: { name: 'Claw', icon: '🐾' }, hit: 0 });
assert.match(enemyWindup, /is-entering/); assert.doesNotMatch(enemyWindup, /enemy-attack-hit-effect/); assert.doesNotMatch(enemyWindup, /card-title|card-description/);
const enemyFirstHit = renderMenu('enemyAttackAnimation', { move: { name: 'Claw', icon: '🐾' }, hit: 1 }); assert.match(enemyFirstHit, /data-hit="1"/);
const enemySecondHit = renderMenu('enemyAttackAnimation', { move: { name: 'Claw', icon: '🐾' }, hit: 2, exiting: true });
assert.match(enemySecondHit, /is-exiting/); assert.match(enemySecondHit, /enemy-attack-hit-effect/); assert.equal((enemySecondHit.match(/class="enemy-action-art"/g) || []).length, 1); assert.equal((enemySecondHit.match(/class="pixel-glyph"/g) || []).length, 1);
const petReaction = renderMenu('battlePet', { pet: { name: 'Pip', icon: '🐱' }, cue: { type: 'attack', amount: 4, attack: 4, sequence: 1 } });
assert.match(petReaction, /pet-attacking/); assert.match(petReaction, /−4 damage/);
const petShield = renderMenu('battlePet', { pet: { name: 'Pip', icon: '🐱' }, cue: { type: 'block', amount: 3, block: 3, sequence: 2 } });
assert.match(petShield, /pet-blocking/); assert.match(petShield, /\+3 block/);
const petHeal = renderMenu('battlePet', { pet: { name: 'Pip', icon: '🐱' }, cue: { type: 'heal', amount: 2, sequence: 3 } });
assert.match(petHeal, /pet-trait-heal/); assert.match(petHeal, /pet-feedback/); assert.match(petHeal, /\+2 HP/);

// Damage already animated by Blade Storm must not reappear on the next card.
const hitEnemies = [0, 1, 2].map(id => ({ enemyAppearance: { id, name: `Foe ${id}`, level: 1 }, enemyHealth: 18, enemyMaxHealth: 30, enemyHit: 1, enemyDamage: 12, enemyMove: { name: 'Bite', damage: 3, hits: 1 } }));
const afterStormView = renderMenu('battleEnemies', { game: { ...game, battleEnemies: hitEnemies, targetEnemy: 0, phase: 'player' }, setGame: noop, locked: true, playingCard: { id: 'next', role: 'quick_slash', value: 3 }, settledHits: { 0: 1, 1: 1, 2: 1 } });
assert.doesNotMatch(afterStormView, /12 health lost/); assert.doesNotMatch(afterStormView, /enemy-hurt-motion/);
const afterNewHit = renderMenu('battleEnemies', { game: { ...game, battleEnemies: hitEnemies.map((foe, i) => i ? foe : { ...foe, enemyHit: 2, enemyHealth: 15, enemyDamage: 3 }), targetEnemy: 0, phase: 'player' }, setGame: noop, locked: false, settledHits: { 0: 1, 1: 1, 2: 1 } });
assert.equal((afterNewHit.match(/3 health lost/g) || []).length, 1); assert.doesNotMatch(afterNewHit, /12 health lost/);

assert.match(skills, /\+3 energy each turn/); assert.match(skills, /10 POINTS/);
const pack = renderMenu('pack', { packSpin: { done: true, cards: [{ role: 'slash', value: 9 }, { role: 'spark', value: 3 }, { role: 'charge', value: 11 }] }, packFrame: 0, close: noop });
assert.match(pack, /Slash/); assert.match(pack, /Spark/); assert.match(pack, /Charge/);
assert.match(pack, /Choose your cards/); assert.equal((pack.match(/Continue/g) || []).length, 1);
const miner = renderMenu('miner', { game, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(miner, /Recruit · 100 gold/); assert.match(miner, /gather ores for you while you explore/); assert.doesNotMatch(miner, /minutes/);
const hired = renderMenu('miner', { game: { ...game, miner: { recruited: true, ores: ['copper_ore'], capacity: 5, speed: 0, luck: 0 } }, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(hired, /Copper Ore/); assert.match(hired, /Collect ores/); assert.match(hired, /Miner upgrades/);
const minersGame = { ...game, miner: { recruited: true, ores: [], capacity: 5, speed: 0, luck: 0, nextMineAt: 61000 }, miner2: { recruited: true, ores: ['iron_ore'], capacity: 5, speed: 0, luck: 0, nextMineAt: 31000 } };
const allMiners = renderMenu('miner', { game: minersGame, minerTab: 'all', selectedMiner: 'miner', now: 1000, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(allMiners, /Joe/); assert.match(allMiners, /Hire Alice · 500 gold/); assert.match(allMiners, /Miner 2/); assert.match(allMiners, /1:00/); assert.match(allMiners, /0:30/);
const secondMiner = renderMenu('miner', { game: minersGame, minerTab: 'this', selectedMiner: 'miner2', now: 1000, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(secondMiner, /Iron Ore/); assert.match(secondMiner, /Miner upgrades/);
assert.match(secondMiner, /Special card slots/); assert.match(secondMiner, /Slot 1/); assert.match(secondMiner, /Slot 2/);
const specialShop = renderMenu('specialShop', { game: { ...game, specialStock: ['drill', 'clover', 'cart', 'dynamite'] }, setGame: noop, secondsToRefresh: 90 });
assert.match(specialShop, /Drill/); assert.match(specialShop, /Four Leaf Clover/); assert.match(specialShop, /Cart/); assert.match(specialShop, /Dynamite/);
const equippedMinerGame = { ...minersGame, specialCards: [{ id: 'clover-1', role: 'clover' }], miner2: { ...minersGame.miner2, specialSlots: [{ id: 'drill-1', role: 'drill' }, null] } };
const equipmentMenu = renderMenu('miner', { game: equippedMinerGame, minerTab: 'this', selectedMiner: 'miner2', now: 1000, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(equipmentMenu, /Drill/); assert.match(equipmentMenu, /Unequip/); assert.match(equipmentMenu, /Unlock · 500 gold/); assert.doesNotMatch(equipmentMenu, /<select/); assert.match(equipmentMenu, /1.5× mining speed/);
const picker = renderMenu('specialPicker', { cards: [{ id: 'clover-1', role: 'clover' }, { id: 'cart-1', role: 'cart' }], slot: 1, onSelect: noop, onClose: noop });
assert.match(picker, /Choose a card · Slot 2/); assert.match(picker, /Equip Four Leaf Clover in slot 2/); assert.match(picker, /Equip Cart in slot 2/);
const emptyPicker = renderMenu('specialPicker', { cards: [], slot: 0, onSelect: noop, onClose: noop });
assert.match(emptyPicker, /No compatible special cards available/);

const recruitSecond = renderMenu('miner', { game: { ...minersGame, miner2: { ...minersGame.miner2, recruited: false } }, minerTab: 'all', selectedMiner: 'miner', now: 1000, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(recruitSecond, /Hire · 200 gold/);
const lockedNext = renderMenu('miner', { game: { ...minersGame, level: 2 }, minerTab: 'all', selectedMiner: 'miner', now: 1000, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(lockedNext, /Level 3 · 300 gold/);
const availableNext = renderMenu('miner', { game: { ...minersGame, level: 3 }, minerTab: 'all', selectedMiner: 'miner', now: 1000, setGame: noop, collectOres: noop, upgradeMiner: noop });
assert.match(availableNext, /Hire · 300 gold/);

console.log('Frontier, inventory, relic, and miner menu rendering checks passed.');

for (const role of ['jab', 'bash', 'nick']) {
  const face = renderMenu('cardFace', { card: { role, value: 4 } });
  assert.match(face, /attack-pixel-icon/); assert.match(face, /Deal 4 damage/);
}
const longBoosted = renderMenu('cardFace', { card: { role: 'blade_storm', value: 8 }, battleGame: { ...game, power: 5, equipment: [], pets: [{ attackPercent: 20 }], activePet: 0 } });
assert.match(longBoosted, /card-description-text[^>]*>Deal <strong class="buffed-card-damage">\d+<\/strong> damage 8 times to all enemies/);
const shortDescription = renderMenu('cardFace', { card: { role: 'slash', value: 7 } });
assert.match(shortDescription, /class="card-description" style="font-size:8px/);
const frostFace = renderMenu('cardFace', { card: { role: 'frost', value: 5 } });
assert.match(frostFace, /Deal 5 damage/); assert.match(frostFace, /1 turn/);

const specialPack = renderMenu('pack', { packSpin: { done: true, cards: [{ role: 'drill', kind: 'special' }] }, packFrame: 0, close: noop });
assert.match(specialPack, /Drill/); assert.match(specialPack, /MINER/); assert.match(specialPack, /rarity-common/);
assert.match(frostFace, /font-size:6.5px/); assert.doesNotMatch(frostFace, /rarity-uncommon|>uncommon</);

const merchantInfo = renderMenu('merchantInfo', {});
assert.match(merchantInfo, /Card rarities/); assert.match(merchantInfo, /green/);
assert.match(merchantInfo, /5% chance to be a special/); assert.match(merchantInfo, /Premium/);

const blockFace = renderMenu('cardFace', { card: { role: 'blk', value: 7 }, blockBonus: 2 });
assert.match(blockFace, /Gain 18 block/);
const rewardBase = { ...newGame(2), xp: 5, rewardStage: 0, reward: { gained: 45, oldLevel: 1, oldXp: 60, leveled: true, firstBonus: true, reduction: 5 } };
const xpReward = renderMenu('victory', { game: rewardBase, setGame: noop, continueExploring: noop, returnFromVictory: noop });
assert.match(xpReward, /100 \/ 100/); assert.match(xpReward, /--xp-from:60%;--xp-to:100%/); assert.match(xpReward, /\+45 XP/);
assert.doesNotMatch(xpReward, /LEVEL UP|First encounter|less XP|max health/);
const levelReward = renderMenu('victory', { game: { ...rewardBase, rewardStage: 3 }, setGame: noop, continueExploring: noop, returnFromVictory: noop });
assert.match(levelReward, /LEVEL UP/); assert.match(levelReward, /Level 2!/); assert.match(levelReward, /\+10 max health/); assert.doesNotMatch(levelReward, /\+45 XP/);
const goldReward = renderMenu('victory', { game: { ...rewardBase, rewardStage: 1 }, setGame: noop, continueExploring: noop, returnFromVictory: noop });
assert.match(goldReward, /Gold earned/);

const lockedInventory = renderMenu('inventory', { game: { ...game, level: 4 }, inventoryTab: 'skills', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, usePotion: noop, setGame: noop, playingCard: null });
assert.match(lockedInventory, /Skills · Lv 5/); assert.doesNotMatch(lockedInventory, /Energy path/);
const pixelPet = renderMenu('battlePet', { pet: { name: 'Moss', icon: '🐱' } }); assert.match(pixelPet, /pet-pixel-icon/); assert.match(pixelPet, /shape-rendering="crispEdges"/);
const mixedPixelPet = renderMenu('battlePet', { pet: { name: 'Mix', appearance: { primary: 10, colors: [10, 210], mixed: true } } }); assert.match(mixedPixelPet, /<linearGradient/); assert.match(mixedPixelPet, /hsl\(10, 53%, 57%\)/); assert.match(mixedPixelPet, /hsl\(210, 53%, 57%\)/); assert.doesNotMatch(pixelPet, /<linearGradient/);

const oreFlight = renderMenu('ores', { flight: { ores: ['copper_ore', 'iron_ore', 'copper_ore'], from: 40, to: 50, id: 1 } });
assert.equal((oreFlight.match(/ore-pixel-icon/g) || []).length, 3); assert.match(oreFlight, /animation-delay:90ms/); assert.match(oreFlight, /animation-delay:180ms/); assert.doesNotMatch(oreFlight, /role="dialog"/);
const specialUpgrades = renderMenu('upgrade', { game: { ...game, specialCards: [{ id: 'cart-u', role: 'cart' }, { id: 'clover-u', role: 'clover' }] }, upgradeTab: 'special', setUpgradeTab: noop, setGame: noop, upgradeCard: noop });
assert.match(specialUpgrades, /100 gold/); assert.match(specialUpgrades, /\+20 storage → \+25 storage/); assert.match(specialUpgrades, /aria-label="Upgrade Cart for 100 gold/); assert.match(specialUpgrades, /special-type/); assert.match(specialUpgrades, /Lv 1 → 2/); assert.doesNotMatch(specialUpgrades, /Four Leaf Clover/);

const merchantOnly = renderMenu('specialShop', { game, setGame: noop, secondsToRefresh: 60 }); assert.doesNotMatch(merchantOnly, /Upgrade your special cards/);
assert.match(specialUpgrades, /Special card upgrades/);
assert.match(equipmentMenu, /Unlock · 500 gold/); assert.match(equipmentMenu, /Unlock · 1000 gold/);
const freshBlock = renderMenu('cardFace', { card: { role: 'blk', value: 5 } }); assert.match(freshBlock, /Gain 10 block/);
const upgradedFrostFace = renderMenu('cardFace', { card: { role: 'frost', value: 7 } }); assert.match(upgradedFrostFace, /Deal 7 damage/); assert.match(upgradedFrostFace, /1 turn/);

assert.match(equipmentMenu, /miner-card-slot is-locked/);

assert.match(xpReward, /Victory!/); assert.doesNotMatch(xpReward, /victory-sparkles|✦/);
const shieldBar = renderMenu('healthBar', { label: 'Player', health: 80, block: 10 }); assert.match(shieldBar, /10 block/); assert.match(shieldBar, /pixel-glyph/);
assert.match(skills, /Hand path/); assert.match(skills, /\+1 card in hand/);

const vendorInventory = { ...game, backpack: ['junk:bent_coin', 'junk:iron_ore', 'gear:battery'], eggs: ['common'] };
const merchantJunk = renderMenu('vendor', { game: vendorInventory, setGame: noop, vendor: 'merchant' });
assert.match(merchantJunk, /Bent Coin/); assert.doesNotMatch(merchantJunk, /Iron Ore|Battery|Egg/);
const smithOre = renderMenu('smith', { game: vendorInventory, shopNow: Date.now(), setGame: noop, initialTab: 'ores' });
assert.match(smithOre, /Sell ores/); assert.match(smithOre, /Iron Ore/); assert.doesNotMatch(smithOre, /Bent Coin|Battery|Egg/);

for (const [role, value, expected] of [['rock_sling', 2, 'Deal 6 damage 2 times'], ['poison_breath', 2, 'Poison: 2 damage for 2 turns'], ['lightning_cloud', 5, 'Lightning: 5 damage for 2 turns'], ['shadow_duo', 3, 'Mimic attacks for 3 turns']]) { const face = renderMenu('cardFace', { card: { role, value, level: 1 } }); assert(face.includes(expected)); assert.match(face, /card-level/); }
const premiumReveal = renderMenu('pack', { packSpin: { done: true, cards: Array.from({ length: 5 }, (_, i) => ({ role: i === 0 ? 'shadow_duo' : 'slash', value: i === 0 ? 3 : 9 })) }, packFrame: 0, close: noop }); assert.equal((premiumReveal.match(/class="card deck-card [^"]*pack-card"/g) || []).length >= 5, true); assert.match(premiumReveal, /Shadow Duo/);
const eggInventory = renderMenu('inventory', { game: { ...game, eggs: [{ type: 'rare', id: 'egg-test', readyAt: 301000 }] }, now: 1000, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop, playingCard: null }); assert.match(eggInventory, /Rare Egg · 5:00/);

assert.match(merchantJunk, /Sell all · 8 gold/); assert.match(smithOre, /Sell all · 30 gold/);
assert.doesNotMatch(eggInventory, /Eggs · 1|egg-inventory-grid/); assert.match(eggInventory, /item-slots/); assert.match(eggInventory, />5:00</);

const petsGame = { ...game, introducedNpcs: { Pets: true }, pets: [{ name: 'Moss', icon: '🐱', rarity: 'common', attack: 2 }, { name: 'Nimbus', icon: '🐢', rarity: 'rare', block: 4 }], activePet: 0 };
const compactInventory = renderMenu('inventory', { game: petsGame, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop });
assert.match(compactInventory, /Change pet: Moss/); assert.match(compactInventory, /equipment-pet-slot/); assert.doesNotMatch(compactInventory, /pet-card-face|Relic slots/); assert.match(compactInventory, /inventory-storage-columns/);
const partyInventory = renderMenu('inventory', { game: { ...petsGame, petSlots: 3, activePets: [0, 1, null] }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop });
assert.match(partyInventory, /Change pet: Moss/); assert.match(partyInventory, /Change pet: Nimbus/); assert.match(partyInventory, /Choose a pet/);
const noPetInventory = renderMenu('inventory', { game: { ...petsGame, activePet: null }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop }); assert.match(noPetInventory, /Choose a pet/);
const choices = renderMenu('petPicker', { game: petsGame, setGame: noop, close: noop }); assert.match(choices, /Moss/); assert.match(choices, /Nimbus/); assert.match(choices, /No pet/); assert.match(choices, /pet-card-face/); assert.match(choices, /pet-picker-grid/); assert(choices.indexOf('Moss') < choices.indexOf('Nimbus'));
const relicChoices = renderMenu('relicPicker', { game: { ...game, relicSlots: 2, equipment: ['battery', 'blood_ring'], backpack: [] }, toggleGear: noop, close: noop }); assert.match(relicChoices, /Old Battery/); assert.match(relicChoices, /Blood Ring/); assert.equal((relicChoices.match(/Unequip/g) || []).length, 2);

const loadingArea = renderMenu('areaTransition', { transition: { area: 'desert', phase: 'cover' } }); assert.match(loadingArea, /Loading Desert/); assert.match(loadingArea, /area-transition-cover/);
const revealingArea = renderMenu('areaTransition', { transition: { area: 'base', phase: 'reveal' } }); assert.match(revealingArea, /area-transition-reveal/);

assert.equal(renderMenu('encounterTransition', { started: false, scene: 'encounter' }), '');
assert.match(renderMenu('encounterTransition', { started: true, scene: 'encounter' }), /ENCOUNTER!/);
assert.equal(renderMenu('encounterTransition', { started: true, scene: 'battle' }), '');

const commonUpgrade = renderMenu('upgrade', { game: { ...game, cards: [{ id: 'common-punch', role: 'punch', value: 5 }] }, upgradeTab: 'cards', setUpgradeTab: noop, setGame: noop, upgradeCard: noop });
assert.doesNotMatch(commonUpgrade, /Punch/); assert.doesNotMatch(commonUpgrade, /Upgrade Punch for/);
const uncommonUpgrade = renderMenu('upgrade', { game: { ...game, cards: [{ id: 'uncommon-slash', role: 'slash', value: 9 }] }, upgradeTab: 'cards', setUpgradeTab: noop, setGame: noop, upgradeCard: noop });
assert.match(uncommonUpgrade, /Upgrade Slash for/);

for (const role of ['focus','triple_cut','sweeping_blade','blade_storm','ember_shield','spiral_orb','water_dance','black_fist','rubber_barrage','quick_slash','twin_fang']) { const face = renderMenu('cardFace', { card: { role, value: role === 'focus' ? 1 : 4, level: 2 } }); assert.match(face, /<svg/); assert.match(face, /shape-rendering="crispEdges"/); assert.match(face, /class="card-level">2</); assert.doesNotMatch(face, /class="card-level">Lv/); }

for (const role of ['decoy_log','judgement_chain','elastic_gum','spark_palm','beast_tails','sand_coffin']) { const face = renderMenu('cardFace', { card: { role, value: 5 } }); assert.match(face, /<svg/); assert.match(face, /shape-rendering="crispEdges"/); }

const pendingRewards = [{ id: 'p1', role: 'slash', value: 9 }, { id: 'p2', role: 'punch', value: 5 }]; const choosingPack = renderMenu('pack', { packSpin: { done: true, cards: pendingRewards }, pendingCards: pendingRewards, packFrame: 0, close: noop }); assert.equal((choosingPack.match(/aria-label="Collect /g) || []).length, 2); assert.match(choosingPack, /Sell remaining cards and leave/); assert.doesNotMatch(choosingPack, />Collect<|>Sell ·/); assert.match(choosingPack, /pack-next-arrow/);
const relicSlotGame = { ...game, relicSlots: 3, equipment: ['battery', 'blood_ring'] }; const relicSlotInventory = renderMenu('inventory', { game: relicSlotGame, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop }); assert.match(relicSlotInventory, /Relic slot 2: Blood Ring/); assert.match(relicSlotInventory, /Relic slot 3: empty/);
assert.equal((relicSlotInventory.match(/class="equipment-slot stat-hover relic-stack-slot/g) || []).length, 3); assert.match(relicSlotInventory, /equipped-relic-name">Old Battery/); assert.doesNotMatch(relicSlotInventory, /<small>Relic 1<\/small>/); assert.match(relicSlotInventory, /<small>Relic 3<\/small>/); assert.match(relicSlotInventory, /relic-slots-stack/); assert.match(relicSlotInventory, /stats-tooltip/); assert.match(relicSlotInventory, /\+2 energy each turn/);
const tooltipPet = renderMenu('inventory', { game: { ...petsGame, petSlots: 1, activePet: 0 }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop }); assert.match(tooltipPet, /stats-tooltip/); assert.match(tooltipPet, /Damage 2 each turn/);


const tripleHits = renderMenu('attackHitEffects', { card: { role: 'triple_cut', value: 3 } }); assert.equal((tripleHits.match(/class="hit-flash"/g) || []).length, 1); assert.match(tripleHits, /HIT 1 \/ 3/);

assert.match(renderMenu('saveLoading', { phase: 'cover' }), /Loading game/); assert.match(renderMenu('saveLoading', { phase: 'reveal' }), /save-loading-reveal/);
const fogAtCenter = renderMenu('worldFog', { position: 50 }); const fogAtEdge = renderMenu('worldFog', { position: 3 }); assert.match(fogAtCenter, /--fog-x:50%/); assert.notEqual(fogAtEdge, fogAtCenter); assert.match(fogAtEdge, /aria-hidden="true"/);

for (const menu of ['Merchant', 'Pets', 'Upgrade', 'Blacksmith', 'Miner']) { const help = renderMenu('npcHelp', { menu }); assert.match(help, new RegExp(`aria-label="${menu} information"`)); assert.match(help, />\?</); }
const readyOreShop = renderMenu('smith', { ...smithProps, game: { ...oreSmith, backpack: Array(4).fill('junk:iron_ore') } }); assert.match(readyOreShop, /forge-material ore-ready/); assert.match(readyOreShop, />Craft</); assert.doesNotMatch(readyOreShop, /forge-material ore-missing/);

const enemiesForView = [1, 2, 3].map((id) => ({ enemyAppearance: { id, name: `Foe ${id}`, type: 'spider', level: 1 }, enemyHealth: id * 5, enemyMaxHealth: 30, enemyMove: { name: 'Bite', damage: id, hits: 1 }, burn: [], poison: [], lightning: [] })); const groupView = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: false }); assert.match(groupView, /Foe 1/); assert.match(groupView, /Foe 2/); assert.match(groupView, /Foe 3/); assert.equal((groupView.match(/aria-pressed="true"/g) || []).length, 1); assert.match(groupView, /Bite/); assert.match(groupView, /Deal 3 damage/);

const lowHealth = renderMenu('healthBar', { label: 'Player', health: 30, maxHealth: 100 }); const healthy = renderMenu('healthBar', { label: 'Player', health: 31, maxHealth: 100 }); const lowEnemy = renderMenu('healthBar', { label: 'Enemy', enemy: true, health: 10, maxHealth: 100 }); assert.match(lowHealth, /health-low/); assert.doesNotMatch(healthy, /health-low/); assert.doesNotMatch(lowEnemy, /health-low/);
const enemyUnderAttack = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, playingCard: { id: 'triple', role: 'triple_cut', value: 3 } }); assert.equal((enemyUnderAttack.match(/enemy-recoil-motion/g) || []).length, 1); assert.match(enemyUnderAttack, /animation-duration:600ms/);
const allUnderAttack = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, playingCard: { id: 'sweep', role: 'sweeping_blade', value: 5 } }); assert.equal((allUnderAttack.match(/enemy-recoil-motion/g) || []).length, 0);
const enemyAttacking = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'enemy', enemyTurnIndex: 1 }, setGame: noop, locked: true }); assert.equal((enemyAttacking.match(/enemy-attack-motion/g) || []).length, 1);
assert.match(renderMenu('battlePlayer', { game: { playerHit: 0, phase: 'player' }, playingCard: { role: 'triple_cut', value: 3 } }), /player-attack-motion/); assert.match(renderMenu('battlePlayer', { game: { playerHit: 1, playerDamage: 4, phase: 'impact' } }), /player-hurt-motion/);

const overviewEmpty = renderMenu('minerOverview', { game: newGame(), now: 1000 }); assert.match(overviewEmpty, /No miners hired yet/);
const overviewGame = { ...newGame(), miner: { ...newGame().miner, recruited: true, ores: ['iron_ore', 'copper_ore'], nextMineAt: 61000, speed: 1, luck: 2, specialSlots: [{ role: 'cart', level: 1 }] }, miner2: { ...newGame().miner2, recruited: true, ores: Array(5).fill('gold_ore'), nextMineAt: null } }; const overview = renderMenu('minerOverview', { game: overviewGame, now: 1000 }); assert.match(overview, /Joe/); assert.match(overview, /Miner 2/); assert.match(overview, /2 \/ 25/); assert.match(overview, /5 \/ 5/); assert.match(overview, /At camp · Full/); assert.match(overview, /Next ore: 1:11/); assert.match(overview, /Iron Ore/); assert.match(overview, /Gold Ore/);

const gainedGold = renderMenu('goldHud', { gold: 35, change: { id: 1, difference: 14 } }); assert.match(gainedGold, /35 gold/); assert.match(gainedGold, /Gained 14 gold/); assert.match(gainedGold, />\+14</); assert.doesNotMatch(gainedGold, /coin-feedback/);
const spentGold = renderMenu('goldHud', { gold: 20, change: { id: 2, difference: -15 } }); assert.match(spentGold, /Spent 15 gold/); assert.match(spentGold, />−15</); assert.match(spentGold, /gold-change spend/);

const returnArrow = renderMenu('victory', { game: { ...rewardBase, rewardStage: 1, reward: { ...rewardBase.reward, junk: null, egg: null }, tutorial: { skipped: false, campfireIntroduced: false } }, setGame: noop, continueExploring: noop, returnFromVictory: noop }); assert.match(returnArrow, /tutorial-return-arrow/); assert.match(returnArrow, /Return to base/);

const fadingPrompt = renderMenu('interactionPrompt', { visible: false, className: 'npc-prompt', keyName: 'E', onClick: noop, children: 'Shop' }); assert.match(fadingPrompt, /aria-hidden="true"/); assert.match(fadingPrompt, /disabled/); assert.doesNotMatch(fadingPrompt, /is-visible/); const visiblePrompt = renderMenu('interactionPrompt', { visible: true, className: 'npc-prompt', keyName: 'F', onClick: noop, children: 'Save game' }); assert.match(visiblePrompt, /is-visible/); assert.match(visiblePrompt, /class="prompt-key">F</); assert.doesNotMatch(visiblePrompt, /disabled/);
const keyGuide = renderMenu('highlightedDialogue', { text: 'Press E or F and hold Shift.' }); assert.match(keyGuide, /<mark class="dialogue-highlight">E<\/mark>/); assert.match(keyGuide, /<mark class="dialogue-highlight">F<\/mark>/); assert.match(keyGuide, /<mark class="dialogue-highlight">Shift<\/mark>/);

const questButton = renderMenu('questButton', { game: { ...game, level: 3 }, open: noop }); assert.match(questButton, /Open quests/); assert.match(questButton, /quest-button-ready/); assert.doesNotMatch(questButton, /quest-tracker/);
const milestoneMenu = renderMenu('quests', { game, claimQuest: noop }); assert.match(milestoneMenu, /Unlock the Upgrader/); assert.match(milestoneMenu, /100 gold/); assert.match(milestoneMenu, /Unlock the Blacksmith/); assert.match(milestoneMenu, /Unlock the Petkeeper/);
const guideEnemies = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: false, guideTarget: true }); assert.equal((guideEnemies.match(/tutorial-target-arrow/g) || []).length, 1);

const opening = renderMenu('opening', { onName: noop, onFinish: noop }); assert.match(opening, /Choose your name/); assert.match(opening, /Your name/); assert.match(opening, /placeholder=\"bro\"/); assert.match(opening, />Skip</);

const singleView = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView.slice(0, 1), phase: 'player' }, setGame: noop, locked: false }); assert.match(singleView, /battle-single/); assert.match(groupView, /battle-group/);
const relaxedFog = renderMenu('worldFog', { position: 50, relaxed: true }); assert.match(relaxedFog, /world-fog-relaxed/); assert.doesNotMatch(fogAtCenter, /world-fog-relaxed/);

const mainMenu = renderMenu('menuControls', { page: 'main', setPage: noop, openOptions: noop }); assert.match(mainMenu, />Play</); assert.match(mainMenu, />Options</); assert.match(mainMenu, />Credits</); assert.doesNotMatch(mainMenu, /New Game|Continue Game|Load Game/);
const playMenu = renderMenu('menuControls', { page: 'play', setPage: noop, hasSave: false, startNewGame: noop, continueGame: noop, openSlots: noop }); assert.match(playMenu, /New Game/); assert.match(playMenu, /Continue Game/); assert.match(playMenu, /Load Game/); assert.match(playMenu, /disabled/); assert.match(playMenu, />Back</);
const credits = renderMenu('menuControls', { page: 'credits', setPage: noop }); assert.match(credits, /Anthony Bekhet/); assert.match(credits, /Portfolio/); assert.match(credits, />Back</);
const audioPromptMarkup = renderMenu('audioStart', { onClose: noop, onEnable: noop }); assert.match(audioPromptMarkup, /Audio is off by default/); assert.match(audioPromptMarkup, />Turn on</);

const renDialogue = renderMenu('renDialogue', { game: { ...game, level: 5, tutorial: { completed: true } }, onClose: noop, onFinish: noop }); assert.match(renDialogue, /Talk with Ren/); assert.match(renDialogue, /left of camp/); assert.match(renDialogue, /miner/); assert.match(renDialogue, /guide-dialogue/);
const milestoneWithRock = renderMenu('quests', { game: { ...game, tutorial: { ...game.tutorial, renRockTalked: true } }, claimQuest: noop }); assert(milestoneWithRock.indexOf('Petkeeper') < milestoneWithRock.indexOf('Clear Rocky Pass'));

const overflowReward = renderMenu('victory', { game: { ...rewardBase, rewardStage: 4, rewardXpIndex: 1 }, setGame: noop, continueExploring: noop, returnFromVictory: noop }); assert.match(overflowReward, /5 \/ 125/); assert.match(overflowReward, /--xp-from:0%;--xp-to:4%/);

const lilyLeadDialogue = renderMenu('renDialogue', { game: { ...game, level: 9, tutorial: { completed: true, renRockTalked: true }, questClaimed: { rock_clear: true } }, onClose: noop, onFinish: noop }); assert.match(lilyLeadDialogue, /Lily/); assert.match(lilyLeadDialogue, /Whispering Forest/);

const lilyText = renderMenu('npcDialogue', { name: 'Lily', message: 'Thank you for finding me. There is more to come.', onClose: noop }); assert.match(lilyText, /LILY/); assert.match(lilyText, /guide-dialogue/); assert.match(lilyText, /There is more to come/);

const lateTriple = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, hit: 2, playingCard: { id: 'triple', role: 'triple_cut', value: 3 } }); assert.match(lateTriple, /animation-duration:384ms/);
const fastHit = renderMenu('attackHitEffects', { card: { role: 'blade_storm', value: 20 }, hit: 19 }); assert.match(fastHit, /HIT 20 \/ 20/); assert.match(fastHit, /animation-duration:100ms/);

const collectionMarkup = renderMenu('collection', { game: { ...newGame(), cards: [{ role: 'punch', value: 5 }], collectedCardRoles: ['punch', 'slash'], specialCards: [] } }); assert.match(collectionMarkup, /slash/i); assert.match(collectionMarkup, /Slash, discovered/); assert.match(collectionMarkup, /Lightning Cloud, not discovered/); assert.match(collectionMarkup, /collection-locked/); assert.match(collectionMarkup, /Drill, not discovered/);
const healthyGroup = enemiesForView.map(enemy => ({ ...enemy, enemyHealth: 30, enemyHit: 0 })); const firstRock = renderMenu('battleEnemies', { game: { ...game, battleEnemies: healthyGroup, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, hit: 0, playingCard: { id: 'rocks', role: 'rock_sling', value: 2 } }); assert.match(firstRock, /Foe 2 · Lv 1 health" aria-valuemin="0" aria-valuemax="30" aria-valuenow="24"/); const secondRock = renderMenu('battleEnemies', { game: { ...game, battleEnemies: healthyGroup, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, hit: 1, playingCard: { id: 'rocks', role: 'rock_sling', value: 2 } }); assert.match(secondRock, /Foe 2 · Lv 1 health" aria-valuemin="0" aria-valuemax="30" aria-valuenow="18"/);

const lockedTowerMap = renderMenu('map', { game: { ...game, level: 9 }, scene: 'forest', tutorialAreasLocked: false, teleportTo: noop }); assert.doesNotMatch(lockedTowerMap, /The Tower/);
const unlockedTowerMap = renderMenu('map', { game: { ...game, level: 11, tutorial: { ...game.tutorial, renTowerTalked: true } }, scene: 'forest', tutorialAreasLocked: false, teleportTo: noop }); assert.match(unlockedTowerMap, /The Tower/);
const openTowerMap = renderMenu('map', { game: { ...game, level: 11, tutorial: { ...game.tutorial, renTowerTalked: true } }, scene: 'forest', tutorialAreasLocked: false, teleportTo: noop }); assert.match(openTowerMap, /A quiet place to explore/);

const farmUiGame = { ...newGame(10), gold: 3000, tutorial: { completed: true, lilyIntroduced: true }, questProgress: { forest_clear: 1 }, farmers: [{ crops: ['wheat', 'carrot'], capacity: 5, speed: 0, luck: 0, cardSlotCount: 1, specialSlots: [], nextHarvestAt: 61000 }], specialCards: [{ id: 'c1', role: 'crate', level: 1 }] };
const farmUi = renderMenu('farmerMenu', { game: farmUiGame, setGame: noop, openFarmer: noop, now: 1000 }); assert.match(farmUi, /Hire farmer/); assert.match(farmUi, /Speak to a farmer/); assert.doesNotMatch(farmUi, /Manage cards|Collect crops|Farmer upgrades/);
const farmOverview = renderMenu('farmerOverview', { game: farmUiGame, now: 1000 }); assert.match(farmOverview, /Farmer 1/); assert.match(farmOverview, /2 \/ 5/); assert.match(farmOverview, /1:00/);
const farmDetail = renderMenu('farmerDetail', { game: farmUiGame, farmerIndex: 0, setGame: noop, now: 1000 }); assert.match(farmDetail, /Special card slots/); assert.match(farmDetail, /Unlock · 500 gold/); assert.match(farmDetail, /Unlock · 1000 gold/);
const farmerOnlyPicker = renderMenu('specialPicker', { cards: [{ id: 'farmer-card', role: 'crate' }, { id: 'miner-card', role: 'drill' }], target: 'farmer', slot: 0, onClose: noop, onSelect: noop }); assert.match(farmerOnlyPicker, /Crate/); assert.doesNotMatch(farmerOnlyPicker, /Drill/);
const towerDialogue = renderMenu('renDialogue', { game: { ...game, level: 11, tutorial: { completed: true } }, onClose: noop, onFinish: noop }); assert.match(towerDialogue, /Tower/);

const genOneCard = renderMenu('petCard', { pet: { name: 'First', generation: 1 } });
assert.match(genOneCard, /Gen 1/);
const hatchTraits = renderMenu('petHatchReveal', { reveal: { done: true, pet: { name: 'Baby', attack: 10, block: 4, potentialBonus: 20 } }, frame: 0, close: noop });
assert.match(hatchTraits, /Damage 6 each turn/); assert.match(hatchTraits, /Block 3 each turn/); assert.doesNotMatch(hatchTraits, /Damage 12 each turn/);
assert.match(hatchlingDetails, /Next: Damage 9 each turn/); assert.doesNotMatch(hatchlingDetails, /Next: Damage 12 each turn/);
const maxCardFace = renderMenu('cardFace', { card: { role: 'focus', value: 10, level: 20 } }); assert.match(maxCardFace, /card-level-max/);

const sellingPack = renderMenu('pack', { packSpin: { done: true, cards: pendingRewards }, pendingCards: [pendingRewards[1]], saleAnimation: { cards: pendingRewards, index: 0 }, packFrame: 0, close: noop });
assert.match(sellingPack, /Selling cards/); assert.match(sellingPack, /pack-reveal-complete/); assert.match(sellingPack, /pack-choose-hint/); assert.match(sellingPack, /pack-choice-selling/); assert.match(sellingPack, /pack-sale-gold/); assert.match(sellingPack, /\+\d+ gold/); assert.doesNotMatch(sellingPack, /pack-next-arrow/);

const nextSellingPack = renderMenu('pack', { packSpin: { done: true, cards: pendingRewards }, pendingCards: [], saleAnimation: { cards: pendingRewards, index: 1 }, packFrame: 0, close: noop });
assert.match(nextSellingPack, /pack-choice-placeholder/); assert.doesNotMatch(nextSellingPack, /Collect Slash/); assert.match(nextSellingPack, /Collect Punch/); assert.equal((nextSellingPack.match(/pack-sale-gold/g) || []).length, 1);

const packEggs = [{ id: 'egg1', type: 'common' }, { id: 'egg2', type: 'rare' }];
const choosingEggs = renderMenu('eggPackReveal', { eggs: packEggs, pendingIds: ['egg1', 'egg2'], initialFrame: 22 });
assert.match(choosingEggs, /Collect Common Egg/); assert.match(choosingEggs, /Collect Rare Egg/); assert.match(choosingEggs, /Sell remaining eggs and leave/); assert.doesNotMatch(choosingEggs, /Sell all eggs|Keep selected/);
const sellingEggs = renderMenu('eggPackReveal', { eggs: packEggs, pendingIds: [], saleAnimation: { eggs: packEggs, index: 1 }, initialFrame: 22 });
assert.match(sellingEggs, /pack-choice-placeholder/); assert.match(sellingEggs, /pack-choice-selling/); assert.match(sellingEggs, /\+60 gold/); assert.doesNotMatch(sellingEggs, /pack-next-arrow/);
const smithNoOres = renderMenu('smith', { game: { ...oreSmith, backpack: [] }, shopNow: 1000, setGame: noop, initialTab: 'ores' });
assert.doesNotMatch(smithNoOres, />Sell ores</); assert.match(smithNoOres, /smith-equipment-grid/); assert.match(smithNoOres, /Restock in/);
const smithWithOre = renderMenu('smith', { game: { ...oreSmith, blacksmith: { ...oreSmith.blacksmith, refreshAt: 61000 } }, shopNow: 1000, setGame: noop, initialTab: 'relics' });
assert.match(smithWithOre, />Sell ores</); assert.match(smithWithOre, /Restock in 1:00/); assert.match(smithWithOre, /smith-equipment-grid/); assert.doesNotMatch(smithWithOre, />Craft</);
