import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { goblinCavesAttackArt, goblinCavesAttackEffects } from '../src/goblinCavesAttackArt.js';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (await readFile(`${root}/src/main.jsx`, 'utf8')).replace("createRoot(document.getElementById('root')).render(<App />);", `import { renderToStaticMarkup } from 'react-dom/server';\nexport { newGame, gearCatalog, giftCopperChestplate, moveGearToEquipment };\nexport const renderPetPickerStats = pet => renderToStaticMarkup(<PetPickerStats pet={pet} />);\nexport const renderMenu = (type, props) => renderToStaticMarkup(type === 'eggPackReveal' ? <EggPackReveal {...props} /> : type === 'petHatchReveal' ? <PetHatchReveal {...props} /> : type === 'petCard' ? <PetCard {...props} /> : type === 'petDetails' ? <PetDetails {...props} /> : type === 'chestReward' ? <ChestReward {...props} /> : type === 'chestCards' ? <ChestCardChoice {...props} /> : type === 'roomEntry' ? <RoomEntry {...props} /> : type === 'interactionPrompt' ? <InteractionPrompt {...props} /> : type === 'highlightedDialogue' ? <HighlightedDialogue {...props} /> : type === 'collection' ? <CardCollection {...props} /> : type === 'merchantRemoval' ? <MerchantCardRemoval {...props} /> : type === 'npcIntroduction' ? <NpcIntroduction {...props} /> : type === 'rockyLesson' ? <RockyLesson {...props} /> : type === 'rockyCaptive' ? <RockyCaptive {...props} /> : type === 'npcDialogue' ? <NpcDialogue {...props} /> : type === 'merchantDialogue' ? <MerchantDialogue {...props} /> : type === 'menuControls' ? <MainMenuControls {...props} /> : type === 'audioStart' ? <AudioStartPrompt {...props} /> : type === 'opening' ? <OpeningScene {...props} /> : type === 'tutorialChoice' ? <TutorialChoice {...props} /> : type === 'gameOver' ? <GameOverScreen {...props} /> : type === 'questButton' ? <QuestButton {...props} /> : type === 'npcHelp' ? <NpcHelp {...props} /> : type === 'goldHud' ? <GoldHud {...props} /> : type === 'battlePlayer' ? <BattlePlayerPortrait {...props} /> : type === 'battleEnemies' ? <BattleEnemies {...props} /> : type === 'smith' ? <BlacksmithMenu {...props} /> : type === 'map' ? <MapMenu {...props} /> : type === 'pack' ? <CardPackReveal {...props} /> : type === 'enemyAttackAnimation' ? <EnemyAttackAnimation {...props} /> : type === 'petFlight' ? <PetAttackFlight {...props} /> : type === 'battlePet' ? <BattlePet {...props} /> : type === 'upgrade' ? <UpgradeMenu {...props} /> : type === 'quests' ? <QuestMenu {...props} /> : type === 'gearIcon' ? <GearIcon {...props} /> : type === 'cardFace' ? <CardFace {...props} /> : type === 'merchantInfo' ? <MerchantInfo /> : type === 'victory' ? <VictoryRewards {...props} /> : type === 'healthBar' ? <HealthBar {...props} /> : type === 'vendor' ? <VendorItemSales {...props} /> : type === 'petPicker' ? <PetPicker {...props} /> : type === 'relicPicker' ? <RelicPicker {...props} /> : type === 'attackHitEffects' ? <AttackHitEffects {...props} /> : type === 'saveLoading' ? <SaveLoading {...props} /> : type === 'worldFog' ? <WorldFog {...props} /> : type === 'areaTransition' ? <AreaTransition {...props} /> : <InventoryMenu {...props} />);`);
const result = await build({ stdin: { contents: source, resolveDir: `${root}/src`, sourcefile: 'test-entry.jsx', loader: 'jsx' }, bundle: true, write: false, platform: 'node', format: 'cjs', loader: { '.css': 'empty' } });
const temp = path.join(tmpdir(), 'grimdraw-frontiers-bundle.cjs'); await writeFile(temp, result.outputFiles[0].text);
const { renderMenu, renderPetPickerStats, newGame, giftCopperChestplate, moveGearToEquipment } = await import(pathToFileURL(temp).href + '?run=' + Date.now());
const noop = () => {};
for (const [npc, name] of [['Upgrade', 'HAL'], ['Blacksmith', 'AXEL'], ['Pets', 'TILLY']]) {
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

const chestTreasure = renderMenu('chestReward', { reward: { gold: 125, egg: 'rare' }, onFinish: noop });
assert.match(chestTreasure, /\+125 gold/); assert.match(chestTreasure, /Rare Egg/);
const chestGoldOnly = renderMenu('chestReward', { reward: { scene: 'tower', gold: 250, card: { role: 'slash', value: 7 } }, onFinish: noop });
assert.match(chestGoldOnly, /\+250 gold/); assert.doesNotMatch(chestGoldOnly, /chest-reward-item|Slash/);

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
assert.match(quests, /Defeat 5 skeletons/); assert.doesNotMatch(quests, /Clear Rocky Pass/);
assert.doesNotMatch(quests, /Defeat 10 spiders/); assert.equal((quests.match(/quest-entry-ready/g) || []).length, 1);
const noQuests = renderMenu('quests', { game: { ...questsGame, questClaimed: { level_2: true, level_3: true, level_4: true, skeleton: true, spider: true, rock_clear: true } }, claimQuest: noop });
assert.match(noQuests, /New quests arrive at the next refresh/);
const map = renderMenu('map', { game, scene: 'base', tutorialAreasLocked: false, teleportTo: noop });
assert.match(map, /Home Base/); assert.doesNotMatch(map, /Desert|Frozen Peaks|Whispering Forest|Rocky Pass|<button/);
const petInventory = renderMenu('inventory', { game: { ...game, pets: [{ name: 'Moss', icon: '🐱', xp: 125 }], petCapacity: 3 }, inventoryTab: 'pets', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop });
assert.match(petInventory, /Moss/); assert.match(petInventory, /Young/); assert.match(petInventory, /Pets · 1\/3/);
const inventory = renderMenu('inventory', { game, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, usePotion: noop, setGame: noop, playingCard: null });
assert.match(inventory, /aria-label="Inventory information"/); assert.match(inventory, /Drag to equip Old Battery/); assert.match(inventory, /role="group"/);
assert.match(inventory, /Common Egg/); assert.doesNotMatch(inventory, /Relic slots/); assert.match(inventory, /relic-slots-stack/); assert.match(inventory, /gear-pixel-icon/);
assert.doesNotMatch(inventory, /Upgrade storage/);
const slotUpgrades = renderMenu('upgrade', { game, upgradeTab: 'slots', setUpgradeTab: noop, setGame: noop, upgradeCard: noop, playingCard: null });
assert.match(slotUpgrades, /Pet collection<\/h4><p>Hold more pets\.<\/p><strong>0\/5<\/strong>/);
assert.match(slotUpgrades, /\+5 capacity · 300 gold/);
assert.match(slotUpgrades, /Inventory storage/); assert.match(slotUpgrades, /\+3 slots · 40 gold/);
assert.match(slotUpgrades, /Relic slots/); assert.match(slotUpgrades, /Pet slots/); assert.match(slotUpgrades, /1\/3 slots/); assert.match(slotUpgrades, /\+1 slot · 500 gold/);
const cardUpgrades = renderMenu('upgrade', { game, upgradeTab: 'cards', setUpgradeTab: noop, setGame: noop, upgradeCard: noop, playingCard: null });
assert.doesNotMatch(cardUpgrades, /Common cards cannot be upgraded/); assert.doesNotMatch(cardUpgrades, /Slot upgrades/);

for (const [capacity, columns, size] of [[9, 3, 86], [12, 3, 86], [16, 4, 70], [20, 4, 70], [25, 5, 55]]) {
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
const claw = { name: 'Claw', icon: '🐾', damage: 4, hits: 2 };
const enemyWindup = renderMenu('enemyAttackAnimation', { move: claw, hit: 0 });
assert.match(enemyWindup, /battle-card-flight/);
assert.match(enemyWindup, /card-title">Claw/);
assert.match(enemyWindup, /4 damage × 2/);
assert.doesNotMatch(enemyWindup, /enemy-attack-hit-effect/);
for (const hit of [1, 2]) {
  const enemyImpact = renderMenu('enemyAttackAnimation', { move: claw, hit });
  assert.match(enemyImpact, /enemy-attack-hit-effect/);
  assert.doesNotMatch(enemyImpact, /battle-card-flight/);
}
const venomMove = { id: 'spider_status', name: 'Venom Fang', status: { kind: 'poison', turns: 4, amount: 4 } };
const statusThrow = renderMenu('enemyAttackAnimation', { move: venomMove });
assert.match(statusThrow, /battle-card-flight/);
assert.match(statusThrow, /card-title">Venom Fang/);
assert.doesNotMatch(statusThrow, /enemy-status-impact/);
const statusImpact = renderMenu('enemyAttackAnimation', { move: venomMove, hit: 1, exiting: true });
assert.match(statusImpact, /data-cave-effect="spider_status"/);
assert.doesNotMatch(statusImpact, /enemy-status-impact/);
const genericStatusImpact = renderMenu('enemyAttackAnimation', { move: { ...venomMove, id: 'werewolf_status' }, hit: 1 });
assert.match(genericStatusImpact, /--status-color:#a7ed77/);
assert.equal((genericStatusImpact.match(/class="enemy-status-spark"/g) || []).length, 8);
const caveCardIds = [
  ...['goblin', 'spider', 'skeleton'].flatMap(type => ['signature_0', 'signature_1', 'signature_2', 'status', 'block'].map(move => `${type}_${move}`)),
  'goblin_minion_jab', 'goblin_king_cleave', 'goblin_king_scepter', 'goblin_king_call', 'goblin_king_sacrifice',
];
assert.equal(new Set(caveCardIds.map(id => JSON.stringify(goblinCavesAttackArt[id]))).size, caveCardIds.length);
assert.equal(new Set(caveCardIds.map(id => JSON.stringify(goblinCavesAttackEffects[id].frames))).size, caveCardIds.length);
for (const id of caveCardIds) {
  const move = { id, name: id, damage: 1 };
  assert.match(renderMenu('enemyAttackAnimation', { move }), new RegExp(`data-cave-card-art="${id}"`));
  const impact = goblinCavesAttackEffects[id].target === 'caster'
    ? renderMenu('battleEnemies', { game: { ...game, phase: 'impact', enemyAttackLanded: 1, enemyMove: move } })
    : renderMenu('enemyAttackAnimation', { move, hit: 1 });
  assert.match(impact, new RegExp(`data-cave-effect="${id}"`));
  assert.equal((impact.match(/class="cave-move-frame"/g) || []).length, 3);
}
assert.doesNotMatch(statusImpact, /battle-card-flight|enemy-attack-hit-effect/);
const guardCard = renderMenu('enemyAttackAnimation', { move: { id: 'enemy-block', name: 'Block', guard: 6 } });
assert.match(guardCard, /Gain 6 block next turn/);
assert.match(guardCard, /class="card-description enemy-description-compact">Gain 6 block next turn/);
const roomChest = renderMenu('chestCards', { cards: newGame().cards.slice(0, 3), gold: 400 });
assert.match(roomChest, /Choose one card/);
assert.match(roomChest, /chest-card-backdrop/);
assert.match(roomChest, /\+400 gold/);
assert.doesNotMatch(roomChest, /Sell remaining/);
assert.equal((roomChest.match(/<button/g) || []).length, 4);
assert.match(roomChest, />Skip<\/button>/);
assert.match(renderMenu('roomEntry', {}), /Stay at camp/);
assert.match(renderMenu('roomEntry', { rockyPass: true }), /Enter Rocky Pass/);
const doorPrompt = renderMenu('interactionPrompt', { visible: true, className: 'tower-exit-prompt', keyName: 'E', label: 'Room exit' });
assert.match(doorPrompt, /aria-label="Room exit"/);
assert.match(doorPrompt, /<span class="prompt-key">E<\/span><\/button>/);
const petReaction = renderMenu('battlePet', { pet: { name: 'Pip', icon: '🐱' }, cue: { type: 'attack', amount: 4, attack: 4, sequence: 1 } });
assert.match(petReaction, /pet-attacking/); assert.match(petReaction, /−4 damage/);
const drainCue = { type: 'drain', slot: 1, damage: 4, healed: 3 };
const drainFlight = renderMenu('petFlight', { pet: { name: 'Moss' }, cue: drainCue, targetIndex: 1 });
assert.match(drainFlight, /pet-flight-sprite/);
assert.doesNotMatch(drainFlight, /pet-flight-impact|HP drained/);
const drainContact = renderMenu('petFlight', { pet: { name: 'Moss' }, cue: { ...drainCue, landed: true }, targetIndex: 1 });
assert.match(drainContact, /role="status">−4 HP drained/);
assert.match(drainContact, /pet-drain-orb/);
const stunContact = renderMenu('petFlight', { pet: { name: 'Moss' }, cue: { type: 'stun', landed: true }, targetIndex: 0 });
assert.match(stunContact, /role="status">Stunned/);
assert.doesNotMatch(stunContact, /pet-drain-orb/);

const petShield = renderMenu('battlePet', { pet: { name: 'Pip', icon: '🐱' }, cue: { type: 'block', amount: 3, block: 3, sequence: 2 } });
assert.match(petShield, /pet-blocking/); assert.match(petShield, /\+3 block/);
const petHeal = renderMenu('battlePet', { pet: { name: 'Pip', icon: '🐱' }, cue: { type: 'heal', amount: 2, sequence: 3 } });
assert.match(petHeal, /pet-trait-heal/); assert.match(petHeal, /pet-feedback/); assert.match(petHeal, /\+2 HP/);

// Damage already animated by Blade Storm must not reappear on the next card.
const hitEnemies = [0, 1, 2].map(id => ({ enemyAppearance: { id, name: `Foe ${id}`, level: 1 }, enemyHealth: 18, enemyMaxHealth: 30, enemyHit: 1, enemyDamage: 12, enemyMove: { name: 'Bite', damage: 3, hits: 1 } }));
const afterStormView = renderMenu('battleEnemies', { game: { ...game, battleEnemies: hitEnemies, targetEnemy: 0, phase: 'player' }, setGame: noop, locked: true, playingCard: { id: 'next', role: 'stab', value: 3 }, settledHits: { 0: 1, 1: 1, 2: 1 } });
assert.doesNotMatch(afterStormView, /12 health lost/); assert.doesNotMatch(afterStormView, /enemy-hurt-motion/);
const afterNewHit = renderMenu('battleEnemies', { game: { ...game, battleEnemies: hitEnemies.map((foe, i) => i ? foe : { ...foe, enemyHit: 2, enemyHealth: 15, enemyDamage: 3 }), targetEnemy: 0, phase: 'player' }, setGame: noop, locked: false, settledHits: { 0: 1, 1: 1, 2: 1 } });
assert.equal((afterNewHit.match(/3 health lost/g) || []).length, 1); assert.doesNotMatch(afterNewHit, /12 health lost/);

assert.match(skills, /\+3 energy each turn/); assert.match(skills, /10 POINTS/);
const pack = renderMenu('pack', { packSpin: { done: true, cards: [{ role: 'slash', value: 9 }, { role: 'spark', value: 3 }, { role: 'charge', value: 11 }] }, packFrame: 0, close: noop });
assert.match(pack, /Slash/); assert.match(pack, /Spark/); assert.match(pack, /Charge/);
assert.match(pack, /Choose your cards/); assert.equal((pack.match(/Continue/g) || []).length, 1);


for (const role of ['jab', 'bash', 'nick']) {
  const face = renderMenu('cardFace', { card: { role, value: 4 } });
  assert.match(face, /attack-pixel-icon/); assert.match(face, /Deal 4 damage/);
}
const longBoosted = renderMenu('cardFace', { card: { role: 'blade_storm', value: 8 }, battleGame: { ...game, power: 5, equipment: [], pets: [{ attackPercent: 20 }], activePet: 0 } });
assert.match(longBoosted, /card-description-text[^>]*>Deal <strong class="buffed-card-damage">\d+<\/strong> damage 8 times to all enemies/);
const shortDescription = renderMenu('cardFace', { card: { role: 'slash', value: 7 } });
assert.match(shortDescription, /combat-card-sprite/);
assert.match(shortDescription, /class="card-description" style="font-size:calc\(8px \* var\(--game-font-scale, 1\)\)/);
const frostFace = renderMenu('cardFace', { card: { role: 'frost', value: 5 } });
assert.match(frostFace, /Deal 5 damage/); assert.match(frostFace, /1 turn/);

assert.match(frostFace, /font-size:calc\(6\.5px \* var\(--game-font-scale, 1\)\)/); assert.match(frostFace, /rarity-label-uncommon">uncommon</);

const merchantInfo = renderMenu('merchantInfo', {});
assert.match(merchantInfo, /Card rarities/); assert.match(merchantInfo, /green/);
assert.doesNotMatch(merchantInfo, /special miner/); assert.match(merchantInfo, /Premium/);

const blockFace = renderMenu('cardFace', { card: { role: 'blk', value: 7 }, blockBonus: 2 });
assert.match(blockFace, /Gain 18 block/);
const rewardBase = { ...newGame(2), xp: 5, rewardStage: 0, reward: { gained: 45, oldLevel: 1, oldXp: 60, leveled: true, firstBonus: true, reduction: 5 } };
const levelReward = renderMenu('victory', { game: rewardBase, pets: [], onContinue: noop });
assert.match(levelReward, /Battle milestones/);
assert.match(levelReward, /Level 2!/);
assert.match(levelReward, /\+10 max health/);
assert.doesNotMatch(levelReward, /\+45 XP|Gold earned|Item found/);
const growthReward = renderMenu('victory', { game: { ...rewardBase, reward: { leveled: false } },
  pets: [{ pet: { name: 'Moss', xp: 100 }, before: { name: 'Moss', xp: 95 }, index: 0 }], onContinue: noop });
assert.match(growthReward, /Moss grew up!/);
assert.match(growthReward, /Hatchling → Young/);
assert.doesNotMatch(growthReward, /LEVEL UP|Gold earned/);

const lockedInventory = renderMenu('inventory', { game: { ...game, level: 4 }, inventoryTab: 'skills', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, usePotion: noop, setGame: noop, playingCard: null });
assert.match(lockedInventory, /Skills · Lv 5/); assert.doesNotMatch(lockedInventory, /Energy path/);
const pixelPet = renderMenu('battlePet', { pet: { name: 'Moss', icon: '🐱' } }); assert.match(pixelPet, /pet-pixel-icon/); assert.match(pixelPet, /shape-rendering="crispEdges"/);
const mixedPixelPet = renderMenu('battlePet', { pet: { name: 'Mix', appearance: { primary: 10, colors: [10, 210], mixed: true } } }); assert.match(mixedPixelPet, /<linearGradient/); assert.match(mixedPixelPet, /hsl\(10, 53%, 57%\)/); assert.match(mixedPixelPet, /hsl\(210, 53%, 57%\)/); assert.doesNotMatch(pixelPet, /<linearGradient/);


const freshBlock = renderMenu('cardFace', { card: { role: 'blk', value: 5 } }); assert.match(freshBlock, /Gain 10 block/);
const upgradedFrostFace = renderMenu('cardFace', { card: { role: 'frost', value: 7 } }); assert.match(upgradedFrostFace, /Deal 7 damage/); assert.match(upgradedFrostFace, /1 turn/);



const shieldBar = renderMenu('healthBar', { label: 'Player', health: 80, block: 10 }); assert.match(shieldBar, /10 block/); assert.match(shieldBar, /health-blocked/); assert.match(shieldBar, /pixel-glyph/);
assert.match(skills, /Hand path/); assert.equal((skills.match(/\+1 card in hand/g) || []).length, 3);

const vendorInventory = { ...game, backpack: ['junk:bent_coin', 'junk:iron_ore', 'gear:battery'], eggs: ['common'] };
const merchantJunk = renderMenu('vendor', { game: vendorInventory, setGame: noop, vendor: 'merchant' });
assert.match(merchantJunk, /Bent Coin/); assert.doesNotMatch(merchantJunk, /Iron Ore|Battery|Egg/);
const smithOre = renderMenu('smith', { game: vendorInventory, shopNow: Date.now(), setGame: noop, initialTab: 'ores' });
assert.match(smithOre, /Sell ores/); assert.match(smithOre, /Iron Ore/); assert.doesNotMatch(smithOre, /Bent Coin|Battery|Egg/);

for (const [role, value, expected] of [['rock_sling', 2, 'Deal 6 damage 2 times'], ['poison_breath', 2, 'Poison: 2 damage for 2 turns'], ['lightning_cloud', 5, 'Lightning: 5 damage for 2 turns'], ['shadow_duo', 3, 'Replays your cards for 3 turns']]) { const face = renderMenu('cardFace', { card: { role, value, level: 1 } }); assert(face.includes(expected)); assert.match(face, /card-level/); }
const premiumReveal = renderMenu('pack', { packSpin: { done: true, cards: Array.from({ length: 5 }, (_, i) => ({ role: i === 0 ? 'shadow_duo' : 'slash', value: i === 0 ? 3 : 9 })) }, packFrame: 0, close: noop }); assert.equal((premiumReveal.match(/class="card deck-card [^"]*pack-card"/g) || []).length >= 5, true); assert.match(premiumReveal, /Shadow Duo/);
const eggInventory = renderMenu('inventory', { game: { ...game, eggs: [{ type: 'rare', id: 'egg-test', readyAt: 301000 }] }, now: 1000, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop, playingCard: null }); assert.match(eggInventory, /Rare Egg · 5:00/);

assert.match(merchantJunk, /Sell all · 8 gold/); assert.match(smithOre, /Sell all · 30 gold/);
assert.doesNotMatch(eggInventory, /Eggs · 1|egg-inventory-grid/); assert.match(eggInventory, /item-slots/); assert.match(eggInventory, />5:00</);

const petsGame = { ...game, introducedNpcs: { Pets: true }, pets: [{ name: 'Moss', icon: '🐱', rarity: 'common', attack: 2 }, { name: 'Nimbus', icon: '🐢', rarity: 'rare', block: 4 }], activePet: 0 };
const compactInventory = renderMenu('inventory', { game: petsGame, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop });
assert.match(compactInventory, /Change pet: Moss/); assert.match(compactInventory, /equipment-pet-slot/); assert.doesNotMatch(compactInventory, /pet-card-face|Relic slots/); assert.match(compactInventory, /inventory-storage-columns/);
const armorInventoryProps = { inventoryTab: 'items', setInventoryTab: noop, scene: 'base', setGame: noop };
const armorGift = giftCopperChestplate(newGame(5));
assert.match(renderMenu('inventory', { ...armorInventoryProps, game: armorGift }), /aria-label="Equip Copper Chestplate"/);
const copperEntry = 'gear:copper_chest';
const equippedCopper = moveGearToEquipment(armorGift, { kind: 'item', index: armorGift.backpack.indexOf(copperEntry), entry: copperEntry }, { slot: 'Chest' });
assert(!equippedCopper.backpack.includes(copperEntry));
const copperInventory = renderMenu('inventory', { ...armorInventoryProps, game: equippedCopper });
assert.match(copperInventory, /aria-label="Chest: Copper Chestplate"/);
assert.match(copperInventory, /<canvas class="player-equipped-chest" width="14" height="13"/);
assert.doesNotMatch(copperInventory, /grid-column/);
assert.match(renderMenu('battlePlayer', { game: equippedCopper }), /<canvas class="player-equipped-chest" width="14" height="13"/);
const partyInventory = renderMenu('inventory', { game: { ...petsGame, petSlots: 3, activePets: [0, 1, null] }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop });
assert.match(partyInventory, /Change pet: Moss/); assert.match(partyInventory, /Change pet: Nimbus/); assert.match(partyInventory, /Choose a pet/);
const noPetInventory = renderMenu('inventory', { game: { ...petsGame, activePet: null }, inventoryTab: 'items', setInventoryTab: noop, scene: 'base', learnSkill: noop, toggleGear: noop, setGame: noop }); assert.match(noPetInventory, /Choose a pet/);
const choices = renderMenu('petPicker', { game: petsGame, setGame: noop, close: noop }); assert.match(choices, /Moss/); assert.match(choices, /Nimbus/); assert.match(choices, /No pet/); assert.match(choices, /pet-card-face/);  assert(choices.indexOf('Moss') < choices.indexOf('Nimbus'));
const petPickerStats = renderPetPickerStats({ name: 'Moss', rarity: 'rare', xp: 0, potentialTraits: { attack: 12, block: 8, cleanseChance: 70 } });
assert.match(petPickerStats, /role="tooltip"/);
assert.match(petPickerStats, /rare · Hatchling · 0 XP/);
assert.match(petPickerStats, /Damage 6 each turn/);
assert.match(petPickerStats, /Block 4 each turn/);
assert.match(petPickerStats, /50% chance to clear your status each turn/);
assert.doesNotMatch(petPickerStats, /Damage 12 each turn|70% chance/);
const relicChoices = renderMenu('relicPicker', { game: { ...game, relicSlots: 2, equipment: ['battery', 'blood_ring'], backpack: [] }, toggleGear: noop, close: noop }); assert.match(relicChoices, /Old Battery/); assert.match(relicChoices, /Blood Ring/); assert.equal((relicChoices.match(/Unequip/g) || []).length, 2);

const loadingArea = renderMenu('areaTransition', { transition: { area: 'desert', phase: 'cover' } }); assert.match(loadingArea, /Loading Desert/); assert.match(loadingArea, /area-transition-cover/);
const revealingArea = renderMenu('areaTransition', { transition: { area: 'base', phase: 'reveal' } }); assert.match(revealingArea, /area-transition-reveal/);

for (const [phase, scenery] of [['cover', 'desert'], ['reveal', 'base']]) {
  const doorTravel = renderMenu('areaTransition', { transition: { phase, scenery, area: 'base', silent: true, viaDoor: true } });
  assert.match(doorTravel, /area-scenery-fade area-door-fade/);
  assert.doesNotMatch(doorTravel, /Loading/);
}


const commonUpgrade = renderMenu('upgrade', { game: { ...game, cards: [{ id: 'common-punch', role: 'punch', value: 5 }] }, upgradeTab: 'cards', setUpgradeTab: noop, setGame: noop, upgradeCard: noop });
assert.doesNotMatch(commonUpgrade, /Punch/); assert.doesNotMatch(commonUpgrade, /Upgrade Punch for/);
const uncommonUpgrade = renderMenu('upgrade', { game: { ...game, cards: [{ id: 'uncommon-slash', role: 'slash', value: 9 }] }, upgradeTab: 'cards', setUpgradeTab: noop, setGame: noop, upgradeCard: noop });
assert.match(uncommonUpgrade, /Upgrade Slash for/);

for (const role of ['focus','triple_cut','sweeping_blade','blade_storm','ember_shield','water_dance','black_fist','rubber_barrage','twin_fang']) { const face = renderMenu('cardFace', { card: { role, value: role === 'focus' ? 1 : 4, level: 2 } }); assert.match(face, /<svg/); assert.match(face, /shape-rendering="crispEdges"/); assert.match(face, /class="card-level">2</); assert.doesNotMatch(face, /class="card-level">Lv/); }

for (const role of ['decoy_log','judgement_chain','elastic_gum','spark_palm','beast_tails','sand_coffin']) { const face = renderMenu('cardFace', { card: { role, value: 5 } }); assert.match(face, /<svg/); assert.match(face, /shape-rendering="crispEdges"/); }

for (const role of ['blk', 'punch', 'kick', 'stab', 'spiral_orb', 'poison_breath', 'heal', 'frost', 'fireball', 'slash']) {
  const face = renderMenu('cardFace', { card: { role, value: 5 } });
  assert.match(face, /<canvas class="combat-card-sprite" width="16" height="16"/);
}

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

for (const [type, model, equipment] of [
  ['goblin_king', 'goblin', 'goblin-king-crown'], ['sand_pharaoh', 'mummy', 'sand_pharaoh-equipment'],
  ['frost_giant', 'icegolem', 'frost_giant-equipment'], ['moon_wolf', 'werewolf', 'moon_wolf-equipment'],
  ['golem', 'golem', 'pass_guardian-equipment'],
]) {
  const enemy = { ...enemiesForView[0], enemyAppearance: { type, area: type === 'golem' ? 'cave' : 'field', boss: type !== 'golem', elite: true } };
  const bossView = renderMenu('battleEnemies', { game: { ...game, battleEnemies: [enemy], phase: 'player' } });
  assert.match(bossView, new RegExp(`data-enemy-type="${model}"`));
  assert.match(bossView, new RegExp(equipment));
  assert.doesNotMatch(bossView, /expedition-boss-sprite/);
}

const lowHealth = renderMenu('healthBar', { label: 'Player', health: 30, maxHealth: 100 }); const healthy = renderMenu('healthBar', { label: 'Player', health: 31, maxHealth: 100 }); const lowEnemy = renderMenu('healthBar', { label: 'Enemy', enemy: true, health: 10, maxHealth: 100 }); assert.match(lowHealth, /health-low/); assert.doesNotMatch(healthy, /health-low/); assert.doesNotMatch(lowEnemy, /health-low/);
const enemyUnderAttack = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, playingCard: { id: 'triple', role: 'triple_cut', value: 3 } }); assert.equal((enemyUnderAttack.match(/enemy-recoil-motion/g) || []).length, 1); assert.match(enemyUnderAttack, /animation-duration:calc\(600ms/); assert.match(enemyUnderAttack, /enemy-card-impact/);
const allUnderAttack = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, playingCard: { id: 'sweep', role: 'sweeping_blade', value: 5 } }); assert.equal((allUnderAttack.match(/enemy-recoil-motion/g) || []).length, 2);
assert.match(allUnderAttack, /DEFEATED/);
assert.doesNotMatch(allUnderAttack, /enemy-death-particles|enemy-defeat-loot/);
const alreadyDefeated = renderMenu('battleEnemies', { game: { ...game, battleEnemies: [{ ...enemiesForView[0], enemyHealth: 0 }], phase: 'player' }, setGame: noop });
assert.match(alreadyDefeated, /enemy-gone/);
assert.doesNotMatch(alreadyDefeated, /enemy-dying|enemy-defeat-loot/);
const practice = { ...newGame(), tutorial: { rescueLesson: 'practice' } };
assert.match(renderMenu('rockyLesson', { room: 1, game: practice }), /Upgrade Slash · Free/);
assert.match(renderMenu('rockyLesson', { room: 2, game: practice }), /Buy Copper Chestplate · Free/);
assert.match(renderMenu('rockyLesson', { room: 3, game: practice }), /Hatch Rare Egg · Free/);
for (const [i, [npc, name]] of [['Upgrade', 'Hal'], ['Blacksmith', 'Axel'], ['Pets', 'Tilly']].entries()) {
  const captive = renderMenu('rockyCaptive', { npc: { name: npc, cls: 'npc-lesson', skin: '#af8059' }, rescue: { name }, ready: true, playerX: 23 });
  assert.match(captive, /rocky-captive-rising/);
  assert.match(captive, /ren-eye-right/);
  const lesson = renderMenu('rockyLesson', { room: i + 1, game: practice });
  assert.match(lesson, /resident-portrait[\s\S]*resident-portrait-art/);
  assert.match(lesson, /reward-claim-button/);
}

assert.match(renderMenu('rockyLesson', { room: 3, game: { ...practice, tutorial: { rescueLesson: 'done' } } }), /Breed tab/);
const enemyAttacking = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'enemy', enemyTurnIndex: 1 }, setGame: noop, locked: true }); assert.equal((enemyAttacking.match(/enemy-attack-motion/g) || []).length, 1);
assert.match(renderMenu('battlePlayer', { game: { playerHit: 0, phase: 'player' }, playingCard: { role: 'triple_cut', value: 3 } }), /player-attack-motion/); assert.match(renderMenu('battlePlayer', { game: { playerHit: 1, playerDamage: 4, phase: 'impact' } }), /player-hurt-motion/);

const statusEnemy = { ...enemiesForView[0], burn: [{ value: 2, turns: 2 }], poison: [{ value: 2, turns: 0 }], lightning: [{ value: 1, turns: 1 }], stunTurns: 1, weakTurns: 1 };
const statusView = enemy => renderMenu('battleEnemies', { game: { ...game, battleEnemies: [enemy], phase: 'player' }, setGame: noop });
const underStatus = statusView(statusEnemy);
assert.match(underStatus, /enemy-status-burn/);
assert.match(underStatus, /enemy-status-lightning/);
assert.match(underStatus, /enemy-status-stun/);
assert.match(underStatus, /enemy-status-weaken/);
assert.doesNotMatch(underStatus, /enemy-status-poison/);
assert.doesNotMatch(statusView({ ...statusEnemy, enemyHealth: 0 }), /enemy-status-effects/);
const statusIntentView = statusView({ ...statusEnemy, stunTurns: 0, enemyMove: {
  name: 'Venom Fang', iconPath: 'M1 1h3v4H1z', status: { kind: 'poison', amount: 4, turns: 4 },
} });
assert.match(statusIntentView, /Venom Fang/);
assert.match(statusIntentView, /4 poison damage\/turn · 4 turns/);
assert.match(statusIntentView, /M1 1h3v4H1z/);

const caveAttackNames = {
  goblin: ['Scrap Shiv', 'Pocket Sand', 'Sneaky Kicks', 'Spite Powder'],
  skeleton: ['Bone Saber', 'Rib Rattle', 'Skull Bash', 'Grave Rattle'],
  spider: ['Silk Lash', 'Fang Prick', 'Eightfold Tap', 'Venom Fang'],
};
const iconMarkup = html => html.match(/<svg viewBox="0 0 18 18"[^>]*>.*?<\/svg>/)?.[0];
const caveIcons = new Set();
for (const [type, names] of Object.entries(caveAttackNames)) {
  for (const [index, name] of names.entries()) {
    const move = index === 3
      ? { id: `${type}_status`, name, status: { kind: type === 'spider' ? 'poison' : 'weaken', amount: 4, turns: 2 } }
      : { id: `${type}_signature_${index}`, name, damage: 5, hits: index === 2 ? 2 : 1, pixelAttack: true };
    const intent = statusView({ ...enemiesForView[0], enemyMove: move });
    const animation = renderMenu('enemyAttackAnimation', { move });
    const icon = iconMarkup(intent);
    assert(icon && !caveIcons.has(icon), `${name} has its own pixel art`);
    assert.equal(iconMarkup(animation), icon, `${name} shares art between the card and the animation`);
    caveIcons.add(icon);
  }
}

const towerAttackNames = {
  tower_guard: ['Sentinel Thrust', 'Iron Gate', 'Halberd Sweep', 'Searing Seal'],
  tower_knight: ['Royal Cleave', 'Crown Splitter', 'Knight Barrage', 'Cinder Brand'],
};
const towerIcons = new Set();
const towerImpacts = new Set();
for (const [type, names] of Object.entries(towerAttackNames)) {
  for (const [index, name] of names.entries()) {
    const move = index === 3
      ? { id: `${type}_status`, name, status: { kind: 'burn', amount: 12, turns: 2 } }
      : { id: `${type}_signature_${index}`, name, damage: 5, hits: index === 2 ? 2 : 1, pixelAttack: true };
    const foe = { ...enemiesForView[0], enemyAppearance: { type, name: type }, enemyMove: move };
    const intent = statusView(foe);
    const animation = renderMenu('enemyAttackAnimation', { move });
    assert(intent.includes(`data-tower-sprite="${type}"`));
    assert.match(intent, /class="tower-sprite-eyes"/);
    const icon = iconMarkup(intent);
    assert(icon && !towerIcons.has(icon), `${name} has its own pixel art`);
    assert.equal(iconMarkup(animation), icon);
    towerIcons.add(icon);
    const impact = renderMenu('battlePlayer', { game: { ...game, phase: 'impact', enemyMove: move, enemyAttackLanded: 1 } });
    assert(impact.includes(`data-tower-move="${move.id}"`));
    const cels = [...impact.matchAll(/class="tower-impact-cel tower-impact-cel-\d">(.+?)<\/g>/g)].map(match => match[1]);
    assert.equal(new Set(cels).size, 3, `${name} has three different cels`);
    assert(!towerImpacts.has(cels.join('')), `${name} has its own impact sprite`);
    towerImpacts.add(cels.join(''));
    if (move.hits === 2) {
      const secondImpact = renderMenu('battlePlayer', { game: { ...game, phase: 'impact', enemyMove: move, enemyAttackLanded: 2 } });
      assert.match(secondImpact, /tower-move-impact-reverse/);
    }
  }
}


const gainedGold = renderMenu('goldHud', { gold: 35, change: { id: 1, difference: 14 } }); assert.match(gainedGold, /35 gold/); assert.match(gainedGold, /Gained 14 gold/); assert.match(gainedGold, />\+14</); assert.doesNotMatch(gainedGold, /coin-feedback/);
const spentGold = renderMenu('goldHud', { gold: 20, change: { id: 2, difference: -15 } }); assert.match(spentGold, /Spent 15 gold/); assert.match(spentGold, />−15</); assert.match(spentGold, /gold-change spend/);


const fadingPrompt = renderMenu('interactionPrompt', { visible: false, className: 'npc-prompt', keyName: 'E', onClick: noop, children: 'Shop' }); assert.match(fadingPrompt, /aria-hidden="true"/); assert.match(fadingPrompt, /disabled/); assert.doesNotMatch(fadingPrompt, /is-visible/); const visiblePrompt = renderMenu('interactionPrompt', { visible: true, className: 'npc-prompt', keyName: 'F', onClick: noop, children: 'Save game' }); assert.match(visiblePrompt, /is-visible/); assert.match(visiblePrompt, /class="prompt-key">F</); assert.doesNotMatch(visiblePrompt, /disabled/);
const keyGuide = renderMenu('highlightedDialogue', { text: 'Press E or F and hold Shift.' }); assert.match(keyGuide, /<mark class="dialogue-highlight">E<\/mark>/); assert.match(keyGuide, /<mark class="dialogue-highlight">F<\/mark>/); assert.match(keyGuide, /<mark class="dialogue-highlight">Shift<\/mark>/);

const questButton = renderMenu('questButton', { game: { ...game, quests: ['skeleton'], questProgress: { skeleton: 5 } }, open: noop }); assert.match(questButton, /Open quests/); assert.match(questButton, /quest-button-ready/); assert.doesNotMatch(questButton, /quest-tracker/);
const milestoneMenu = renderMenu('quests', { game: { ...game, quests: ['level_2', 'level_3', 'level_4'] }, claimQuest: noop });
assert.doesNotMatch(milestoneMenu, /Unlock the Upgrader|Unlock the Blacksmith|Unlock the Petkeeper/);
const guideEnemies = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: false, guideTarget: true }); assert.equal((guideEnemies.match(/tutorial-target-arrow/g) || []).length, 1);

const opening = renderMenu('opening', { onName: noop, onFinish: noop }); assert.match(opening, /Choose your name/); assert.match(opening, /Your name/); assert.match(opening, /placeholder=\"bro\"/); assert.match(opening, />Skip</);

const singleView = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView.slice(0, 1), phase: 'player' }, setGame: noop, locked: false }); assert.match(singleView, /battle-single/); assert.match(groupView, /battle-group/);
const relaxedFog = renderMenu('worldFog', { position: 50, relaxed: true }); assert.match(relaxedFog, /world-fog-relaxed/); assert.doesNotMatch(fogAtCenter, /world-fog-relaxed/);

const mainMenu = renderMenu('menuControls', { page: 'main', setPage: noop, openOptions: noop }); assert.match(mainMenu, />Play</); assert.match(mainMenu, />Options</); assert.match(mainMenu, />Credits</); assert.doesNotMatch(mainMenu, /New Game|Continue Game|Load Game/);
const playMenu = renderMenu('menuControls', { page: 'play', setPage: noop, hasSave: false, startNewGame: noop, continueGame: noop, openSlots: noop }); assert.match(playMenu, /New Game/); assert.match(playMenu, /Continue Game/); assert.match(playMenu, /Load Game/); assert.match(playMenu, /disabled/); assert.match(playMenu, />Back</);
const credits = renderMenu('menuControls', { page: 'credits', setPage: noop }); assert.match(credits, /Anthony Bekhet/); assert.match(credits, /Portfolio/); assert.match(credits, />Back</);
const audioPromptMarkup = renderMenu('audioStart', { onClose: noop, onEnable: noop }); assert.match(audioPromptMarkup, /Audio is off by default/); assert.match(audioPromptMarkup, />Turn on</);

const merchantDialogue = renderMenu('merchantDialogue', { game: { ...game, level: 1, tutorial: { bought: true } }, onClose: noop, onFinish: noop }); assert.match(merchantDialogue, /Talk with Pavel/); assert.match(merchantDialogue, /Hal, Axel, and Tilly/);  assert.match(merchantDialogue, /guide-dialogue/);



const lateTriple = renderMenu('battleEnemies', { game: { ...game, battleEnemies: enemiesForView, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, hit: 2, playingCard: { id: 'triple', role: 'triple_cut', value: 3 } }); assert.match(lateTriple, /animation-duration:384ms/);
const fastHit = renderMenu('attackHitEffects', { card: { role: 'blade_storm', value: 20 }, hit: 19 }); assert.match(fastHit, /HIT 20 \/ 20/); assert.match(fastHit, /animation-duration:100ms/);
assert.match(fastHit, /blade-storm-sprite/);
const barrageCard = { role: 'rubber_barrage', value: 5, hits: 5, level: 2 };
assert.match(renderMenu('cardFace', { card: barrageCard }), /Deal 5 damage 6 times to all enemies/);
const barrageHit = renderMenu('attackHitEffects', { card: barrageCard, hit: 1 });
assert.match(barrageHit, /rubber-barrage-sprite rubber-barrage-upper/);
assert.match(barrageHit, /HIT 2 \/ 6/);
assert.match(renderMenu('attackHitEffects', { card: barrageCard, fading: true }), /finishing-hit-fade/);
assert.match(renderMenu('battlePlayer', { game: { ...game, phase: 'impact', enemyAttackLanded: 1,
  playerImpact: { damage: 0, absorbed: 5, brokeBlock: true } } }), /player-impact-break/);
const upgradedStormFace = renderMenu('cardFace', { card: { role: 'blade_storm', value: 4, level: 2 } });
assert.match(upgradedStormFace, /Deal 5 damage 4 times to all enemies/);
const upgradedShieldFace = renderMenu('cardFace', { card: { role: 'ember_shield', value: 19, level: 2 } });
assert.match(upgradedShieldFace, /Gain 19 block, Reflect 16% damage back/);
const shieldCasting = renderMenu('battlePlayer', { game, playingCard: { id: 'ember', role: 'ember_shield', value: 15 } });
assert.match(shieldCasting, /ember-shield-kindling/);
const shieldFlaring = renderMenu('battlePlayer', { game: { ...game, emberShield: 15, emberReturnDamage: 3 } });
assert.match(shieldFlaring, /ember-shield-flare/);

const collectionMarkup = renderMenu('collection', { game: { ...newGame(), cards: [{ role: 'punch', value: 5 }], collectedCardRoles: ['punch', 'slash'], specialCards: [] } }); assert.match(collectionMarkup, /slash/i); assert.match(collectionMarkup, /Slash, discovered/); assert.match(collectionMarkup, /Lightning Cloud, not discovered/); assert.match(collectionMarkup, /collection-locked/); assert.doesNotMatch(collectionMarkup, /Drill|Miner cards/);
for (const group of ['Attacks', 'Defense', 'Support']) {
  assert(collectionMarkup.includes(`class="collection-group" aria-label="${group}"`));
}
const removalButton = renderMenu('merchantRemoval', { game: { ...newGame(), gold: 200, cardRemovalCount: 1 }, setGame: noop });
assert.match(removalButton, /Remove a card · <span class="gold-price">110 gold/);
assert.match(renderMenu('merchantRemoval', { game: { ...newGame(), gold: 200, cardRemovedThisVisit: true }, setGame: noop }),
  /disabled="">Card removed this visit/);
const expeditionFaces = [
  ['soulreap', 12, /Drain 12 HP from each enemy/],
  ['moonpiercer', 13, /Deal 13 damage through Block/],
  ['thorn_lash', 11, /Bleed for 25% of damage dealt/],
  ['ember_jab', 8, /Burn 2 for 2 turns/],
  ['mist_step', 1, /Dodge the next hit. Once per fight/],
  ['stone_oath', 25, /Gain 25 Block/],
  ['thorn_ward', 12, /attackers take 3 poison/],
  ['moonwell_sip', 35, /Heal 35% max HP/],
  ['stone_skin', 30, /Gain 30 Block for 2 turns/],
];
const expeditionIcons = new Set();
for (const [role, value, description] of expeditionFaces) {
  const html = renderMenu('cardFace', { card: { role, value, level: 1 } });
  assert.match(html, description, role);
  const icon = html.match(/<svg[^>]*shape-rendering="crispEdges"[^>]*>.*?<\/svg>/)?.[0];
  assert.ok(icon && (icon.match(/<path/g) || []).length >= 5, role);
  expeditionIcons.add(icon);
}
assert.equal(expeditionIcons.size, expeditionFaces.length);
assert.match(quests, /class="quest-entry-progress">5\/5/);
const healthyGroup = enemiesForView.map(enemy => ({ ...enemy, enemyHealth: 30, enemyHit: 0 })); const firstRock = renderMenu('battleEnemies', { game: { ...game, battleEnemies: healthyGroup, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, hit: 0, playingCard: { id: 'rocks', role: 'rock_sling', value: 2 } }); assert.match(firstRock, /Foe 2 · Lv 1 health" aria-valuemin="0" aria-valuemax="30" aria-valuenow="24"/); const secondRock = renderMenu('battleEnemies', { game: { ...game, battleEnemies: healthyGroup, phase: 'player', targetEnemy: 1 }, setGame: noop, locked: true, hit: 1, playingCard: { id: 'rocks', role: 'rock_sling', value: 2 } }); assert.match(secondRock, /Foe 2 · Lv 1 health" aria-valuemin="0" aria-valuemax="30" aria-valuenow="18"/);

const revealedMap = renderMenu('map', { game: { ...game, route: { order: ['peaks', 'field', 'desert', 'forest', 'tower'], index: 1, room: 2, revealed: 2 } }, scene: 'field' });
assert(revealedMap.indexOf('Home Base') < revealedMap.indexOf('Frozen Peaks'));
assert(revealedMap.indexOf('Frozen Peaks') < revealedMap.indexOf('Goblin Caves'));
assert.match(revealedMap, /Room 2 \/ 3/);
assert.match(revealedMap, /2 of 3 rooms unlocked/);
assert.equal((revealedMap.match(/class="map-room-locked"/g) || []).length, 1);
assert.doesNotMatch(revealedMap, /Desert|The Tower|Rocky Pass|<button/);

const genOneCard = renderMenu('petCard', { pet: { name: 'First', generation: 1 } });
assert.match(genOneCard, /Gen 1/);
const hatchTraits = renderMenu('petHatchReveal', { reveal: { done: true, pet: { name: 'Baby', attack: 10, block: 4, potentialBonus: 20 } }, frame: 0, close: noop });
assert.match(hatchTraits, /pet-pixel-icon/); assert.match(hatchTraits, /hatch-traits-left[\s\S]*pet-reveal-card[\s\S]*hatch-traits-right/); assert.match(hatchTraits, /reward-claim-button/);
assert.match(hatchTraits, /Damage 6 each turn/); assert.match(hatchTraits, /Block 3 each turn/); assert.doesNotMatch(hatchTraits, /Damage 12 each turn/);
assert.match(hatchlingDetails, /Damage 6 each turn<\/span><span class="pet-trait-arrow" aria-hidden="true">→<\/span><small class="pet-next-trait">Next: Damage 9 each turn/); assert.doesNotMatch(hatchlingDetails, /Next: Damage 12 each turn/);
const maxCardFace = renderMenu('cardFace', { card: { role: 'focus', value: 10, level: 10 } }); assert.match(maxCardFace, /card-level-max/);

const claimedPack = renderMenu('pack', { packSpin: { done: true, cards: pendingRewards }, pendingCards: [pendingRewards[1]], packFrame: 0 });
assert.match(claimedPack, /pack-choice-collected[^>]*aria-hidden="true"[^>]*><button[^>]*disabled=""[^>]*aria-label="Collect Slash"/);
assert.match(claimedPack, /<button[^>]*aria-label="Collect Punch"/);
assert.equal((claimedPack.match(/pack-choice-collected/g) || []).length, 1);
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

const tutorialChoiceMarkup = renderMenu('tutorialChoice', { choose: noop });
assert.match(tutorialChoiceMarkup, /Skip the tutorial\?/);
assert.match(tutorialChoiceMarkup, />Yes<\/button>/);
assert.match(tutorialChoiceMarkup, />No<\/button>/);
const deathScreen = renderMenu('gameOver', { report: { level: 11, gold: 95, enemies: 14, chests: 3, quests: 5, area: 'The Tower', areas: 4, towerFloor: 2 }, startNewGame: noop, returnToMenu: noop });
assert.match(deathScreen, /Game Over/);
assert.match(deathScreen, /Run ended in The Tower/);
assert.match(deathScreen, /Tower floor reached<\/dt><dd>2/);
assert.doesNotMatch(deathScreen, /Respawn|Continue/);

const tempestFace = renderMenu('cardFace', { card: { role: 'tempest', value: 13 } });
assert.match(tempestFace, /class="card-cost">X</);
assert.match(tempestFace, /Deal 13 damage X times/);
assert.match(tempestFace, /rarity-label-epic">epic</);
const tempestInHand = renderMenu('cardFace', { card: { role: 'tempest', value: 13 }, battleGame: { ...game, energy: 3 } });
assert.match(tempestInHand, /Deal 13 damage 3 times/);
const reaperFace = renderMenu('cardFace', { card: { role: 'reaper', value: 12 } });
assert.match(reaperFace, /rarity-label-rare">rare</);
