import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (await readFile(`${root}/src/main.jsx`, 'utf8')).replace("createRoot(document.getElementById('root')).render(<App />);", 'export { resolveEggPackItem, needsPackSaleConfirmation, shopPrice, petCollectionCapacity, syncNestEggs, petEnemyMultiplier, petGeneration, petPotentialTraits, petPotentialBonus, petEffectiveTraits, petAgeIndex, awardPetXp, refreshEggShop, purchaseEgg, purchaseEggPack, chestGoldReward, enemiesGuarding, reenterTowerFloor, isDudPet, petDisplayRarity, petAppearance, mixedPetAppearance, newGame, awardVictory, xpNeeded, eggCatalog, petCatalog, rollPet, createChests, updateChestArea, migrateGame, visibleAreaEnemies, newBlacksmith, cardLevel, cardUpgradeCost, breedEgg, eggInfo, sellPetFromGame, petSalePrice, petCapacityUpgradeCost, rollPetTrait, rollSpecialStock, latestSavedGame, createEnemies, createTowerFloor, towerFloorCleared, storageUsed, breedCost, advanceMiner, relicStrength, gearCatalog, cardBuyPrice, merchantCardPrice, purchaseMerchantCard, reenterArea, breedPetsInGame, createCardPack, cardPackHasMythicalEgg, collectMinerOres, equipGearInGame, relicAssignments, moveGearToEquipment, moveToInventorySlot, progressUpdates, eggForPurchase, rollEggPackType, resolveEggPack, skillCost, hasAffordableSkill, showSkillNotice, acknowledgeSkillNotice, minerLocation, relicDescription, startPlayerTurn, finishPetBlock, startPetAttack, resolvePetAttack, handLimit, drawCards, freshBattleDeck, buyCapacityUpgrade, petSlotCount, equippedPetIndexes, equipPetInSlot, activePet, questReady, minerInterval, moveAreaEnemy, advanceCampMiner, hireMiner, upgradeMinerInGame, minerTimer, rockyPassCleared, areaEnemiesForGame, specialCatalog, minerCapacity, setMinerSpecialCard, buySpecialCard, retiredCards, gearOres, forgePurchaseStatus, buyBlacksmithGear, areaNeighbor, areaAccessMessage, rollEnemyMove, desertEnemyMoves, makeEnemyStats, defeatPlayer, recoverDefeatedPlayer, resolveBattleCard, rollMerchantStock, restoreMerchantStock, removeMerchantStock, CARD_PACK_PRICE, cardCost, shopCards, cardRarity, rollPackCard, addPackToGame, afterXpRewardStage, resolveEnemyTurn, learnSkillInGame, nearTent, specialUpgradeCost, upgradeSpecialCard, minerDrillMultiplier, minerYield, specialCardDescription, advanceCaveMiner, minerSlotCount, buyMinerCardSlot, pairOdds, rollPairRarity, sellVendorItem, sellAllVendorItems, canBreedTogether, sellEggFromGame, eggSalePrice, makeEgg, eggReady, eggWait, capSavedPetChances, updateMythicalEggTimers, earlyHatchCost, eggName, cameraOffset, expandAreaRoster, isWorldArea, preloadAreaImage, PACKS, cardSellPrice, xpRewardSegments, cardCollectionCatalog, knownCardRoles, attackDamagePerHit, previewEnemyHit, prepareSettledHits, startShadowAttack, resolveShadowAttack, upgradeValue, cardHits, hitInterval, attackHitSchedule, attackAnimationDuration, hatchFailure, resolvePackCards, packCardSalePrice, needsCardSaleConfirmation, nearbyMinerWithOres, merchantCardAllowed, selectBattleEnemy, advanceEnemyQueue, refreshGroupIntents, readEnemy, projectEnemy, getTutorialStep, encounterEnemyCount, jumpArcHeight, openingLines, defaultTheme, renTips, pickRenTip, newMiner, hireMinerCollector, advanceMinersWithCollector, trashInventoryItem, awardGroupVictory, newFarmer, hireFarmer, advanceFarmer, hireCollector, advanceFarmWithCollector, collectFarmerCrops, upgradeFarmer, sellCrops, farmerInterval, farmerTimer, farmerCapacity, farmerMultiplier, farmerYield, farmerSlotCount, setFarmerSpecialCard, buyFarmerCardSlot, advanceFarmerMotion, cropCatalog, openingPlayerName, autosaveEnabledByDefault, autosaveMilestoneState, isAutosaveMilestone, questCatalog, renHasNews, renNewsKind, forestCleared, refillQuestSlots, claimQuestInGame, activeQuests, refreshQuests, questProgressValue, awardChest, selectTutorialTarget };');
const result = await build({ stdin: { contents: source, resolveDir: `${root}/src`, sourcefile: 'test-entry.jsx', loader: 'jsx' }, bundle: true, write: false, platform: 'node', format: 'esm', loader: { '.css': 'empty' } });
const temp = path.join(tmpdir(), 'grimdraw-core-bundle.mjs');
await writeFile(temp, result.outputFiles[0].text);
const { resolveEggPackItem, needsPackSaleConfirmation, shopPrice, petCollectionCapacity, syncNestEggs, petEnemyMultiplier, petGeneration, petPotentialTraits, petPotentialBonus, petEffectiveTraits, petAgeIndex, awardPetXp, refreshEggShop, purchaseEgg, purchaseEggPack, chestGoldReward, enemiesGuarding, reenterTowerFloor, isDudPet, petDisplayRarity, petAppearance, mixedPetAppearance, newGame, awardVictory, xpNeeded, eggCatalog, petCatalog, rollPet, createChests, updateChestArea, migrateGame, visibleAreaEnemies, newBlacksmith, cardLevel, cardUpgradeCost, breedEgg, eggInfo, sellPetFromGame, petSalePrice, petCapacityUpgradeCost, rollPetTrait, rollSpecialStock, latestSavedGame, createEnemies, createTowerFloor, towerFloorCleared, storageUsed, breedCost, advanceMiner, relicStrength, gearCatalog, cardBuyPrice, merchantCardPrice, purchaseMerchantCard, reenterArea, breedPetsInGame, createCardPack, cardPackHasMythicalEgg, collectMinerOres, equipGearInGame, relicAssignments, moveGearToEquipment, moveToInventorySlot, progressUpdates, eggForPurchase, rollEggPackType, resolveEggPack, skillCost, hasAffordableSkill, showSkillNotice, acknowledgeSkillNotice, minerLocation, relicDescription, startPlayerTurn, finishPetBlock, startPetAttack, resolvePetAttack, handLimit, drawCards, freshBattleDeck, buyCapacityUpgrade, petSlotCount, equippedPetIndexes, equipPetInSlot, activePet, questReady, minerInterval, moveAreaEnemy, advanceCampMiner, hireMiner, upgradeMinerInGame, minerTimer, rockyPassCleared, areaEnemiesForGame, specialCatalog, minerCapacity, setMinerSpecialCard, buySpecialCard, retiredCards, gearOres, forgePurchaseStatus, buyBlacksmithGear, areaNeighbor, areaAccessMessage, rollEnemyMove, desertEnemyMoves, makeEnemyStats, defeatPlayer, recoverDefeatedPlayer, resolveBattleCard, rollMerchantStock, restoreMerchantStock, removeMerchantStock, CARD_PACK_PRICE, cardCost, shopCards, cardRarity, rollPackCard, addPackToGame, afterXpRewardStage, resolveEnemyTurn, learnSkillInGame, nearTent, specialUpgradeCost, upgradeSpecialCard, minerDrillMultiplier, minerYield, specialCardDescription, advanceCaveMiner, minerSlotCount, buyMinerCardSlot, pairOdds, rollPairRarity, sellVendorItem, sellAllVendorItems, canBreedTogether, sellEggFromGame, eggSalePrice, makeEgg, eggReady, eggWait, capSavedPetChances, updateMythicalEggTimers, earlyHatchCost, eggName, cameraOffset, expandAreaRoster, isWorldArea, preloadAreaImage, PACKS, cardSellPrice, xpRewardSegments, cardCollectionCatalog, knownCardRoles, attackDamagePerHit, previewEnemyHit, prepareSettledHits, startShadowAttack, resolveShadowAttack, upgradeValue, cardHits, hitInterval, attackHitSchedule, attackAnimationDuration, hatchFailure, resolvePackCards, packCardSalePrice, needsCardSaleConfirmation, nearbyMinerWithOres, merchantCardAllowed, selectBattleEnemy, advanceEnemyQueue, refreshGroupIntents, readEnemy, projectEnemy, getTutorialStep, encounterEnemyCount, jumpArcHeight, openingLines, defaultTheme, renTips, pickRenTip, newMiner, hireMinerCollector, advanceMinersWithCollector, trashInventoryItem, awardGroupVictory, newFarmer, hireFarmer, advanceFarmer, hireCollector, advanceFarmWithCollector, collectFarmerCrops, upgradeFarmer, sellCrops, farmerInterval, farmerTimer, farmerCapacity, farmerMultiplier, farmerYield, farmerSlotCount, setFarmerSpecialCard, buyFarmerCardSlot, advanceFarmerMotion, cropCatalog, openingPlayerName, autosaveEnabledByDefault, autosaveMilestoneState, isAutosaveMilestone, questCatalog, renHasNews, renNewsKind, forestCleared, refillQuestSlots, claimQuestInGame, activeQuests, refreshQuests, questProgressValue, awardChest, selectTutorialTarget } = await import(pathToFileURL(temp).href + '?run=' + Date.now());

const paletteKeys = petCatalog.map(pet => { const look = petAppearance(pet); return `${look.primary}:${look.accent}`; });
assert.equal(new Set(paletteKeys).size, petCatalog.length, 'catalog pets have distinct palettes');
const appearanceParentA = { ...petCatalog[0], instanceId: 'parent-a', attack: 2 };
const appearanceParentB = { ...petCatalog[12], instanceId: 'parent-b', block: 3 };
const appearanceEgg = breedEgg(appearanceParentA, appearanceParentB, () => 0);
const baby = rollPet(JSON.parse(JSON.stringify(appearanceEgg)));
const lookA = petAppearance(appearanceParentA), lookB = petAppearance(appearanceParentB), lookBaby = petAppearance(baby);
assert.equal(lookBaby.species, lookA.species); assert.equal(lookBaby.feature, lookB.species);
assert.equal(lookBaby.accent, lookB.primary); assert.equal(lookBaby.inherited, lookA.primary);
assert.deepEqual(lookBaby.colors, [...lookA.colors, ...lookB.colors]);
const secondBaby = rollPet(breedEgg({ ...petCatalog[4], instanceId: 'parent-c', attack: 2 }, { ...petCatalog[16], instanceId: 'parent-d', block: 2 }, () => 0));
const fourTone = mixedPetAppearance(baby, secondBaby);
assert.deepEqual(fourTone.colors, [...lookBaby.colors, ...petAppearance(secondBaby).colors]);
assert.equal(fourTone.colors.length, 4);
assert.deepEqual(petAppearance({ appearance: JSON.parse(JSON.stringify(fourTone)) }).colors, fourTone.colors);
const originalColorRandom = Math.random;
Math.random = () => .25;
const freshColorPet = rollPet('common');
Math.random = originalColorRandom;
assert.deepEqual(petAppearance(freshColorPet).colors, [90]);
const oldEgg = { ...appearanceEgg, offspring: { ...appearanceEgg.offspring } }; delete oldEgg.offspring.appearance;
assert.deepEqual(petAppearance(rollPet(oldEgg)), lookBaby, 'older eggs derive their appearance from their parents');
const oldPet = { name: 'Old mix', icon: '🦊', parents: ['Moss', 'Rune'] };
assert.equal(petAppearance(oldPet).mixed, true, 'older bred pets receive mixed appearances');
const collectionMilestoneGame = newGame();
const beforeCollection = autosaveMilestoneState(collectionMilestoneGame);
for (const changed of [
  { backpack: ['junk:iron_ore'] }, { minerCollectorGold: 25 }, { collectorGold: 25 },
  { questProgress: { ...collectionMilestoneGame.questProgress, chests: 1 } }, { eggs: ['common'] },
  { reward: { gold: 10 }, result: 'You win!' }
]) assert.equal(isAutosaveMilestone(beforeCollection, autosaveMilestoneState({ ...collectionMilestoneGame, ...changed })), true);
const collectionRewardState = autosaveMilestoneState({ ...collectionMilestoneGame, reward: { gold: 10 }, rewardStage: 0 });
assert.equal(isAutosaveMilestone(collectionRewardState, autosaveMilestoneState({ ...collectionMilestoneGame, reward: null, rewardStage: 1 })), true);

const growthPet = { name: 'Test', potentialBonus: 20, attack: 10, stunChance: 50 };
assert.deepEqual([0, 100, 300, 600].map(xp => petEffectiveTraits({ ...growthPet, xp }).attack), [6, 9, 12, 13]);
assert.equal(petEffectiveTraits({ ...growthPet, xp: 600 }).stunChance, 50);
assert.equal(petPotentialBonus({ name: 'Old save', instanceId: 'saved' }), petPotentialBonus({ name: 'Old save', instanceId: 'saved', xp: 600 }));
assert.deepEqual(petEffectiveTraits(growthPet).attack, 6); assert.equal(growthPet.attack, 10);
assert.deepEqual([0, 99, 100, 299, 300, 599, 600].map(xp => petAgeIndex({ xp })), [0, 0, 1, 1, 2, 2, 3]);
let petProgress = { ...newGame(), pets: [{ name: 'A', xp: 95 }, { name: 'B', xp: 9 }], activePet: 0 };
petProgress = awardPetXp(petProgress, 10);
assert.equal(petProgress.pets[0].xp, 105); assert.equal(petAgeIndex(petProgress.pets[0]), 1); assert.equal(petProgress.pets[1].xp, 9);
const petRoundTrip = migrateGame(JSON.parse(JSON.stringify(petProgress))); assert.equal(petRoundTrip.pets[0].xp, 105);
let eggShopGame = refreshEggShop({ ...newGame(), gold: 2000 }, 1000, () => .25);
assert.equal(eggShopGame.eggShop.stock.length, 3); assert.equal(new Set(eggShopGame.eggShop.stock).size, 1); assert.equal(eggShopGame.eggShop.refreshAt, 181000);
const offer = eggShopGame.eggShop.stock[0]; eggShopGame = purchaseEgg(eggShopGame, offer, 1001, () => .5);
assert.equal(eggShopGame.eggs.length, 1); assert(eggShopGame.eggShop.sold.includes(0)); assert.equal(purchaseEgg(eggShopGame, offer, 1002).eggs.length, 2); assert.strictEqual(purchaseEgg(eggShopGame, offer, 1002, () => .5, 0), eggShopGame);
let stockRolls = [.46, .46, .995];
assert.deepEqual(refreshEggShop(newGame(), 1000, () => stockRolls.shift()).eggShop.stock, ['common', 'uncommon', 'legendary']);
assert.strictEqual(refreshEggShop(eggShopGame, 180999), eggShopGame);
eggShopGame = refreshEggShop(eggShopGame, 181000, () => .5); assert.equal(eggShopGame.eggShop.sold.length, 0);
let packGame = purchaseEggPack(eggShopGame, 181001, () => .1); assert.equal(packGame.gold, eggShopGame.gold - 290); assert.equal(packGame.pendingEggPack.length, 3); assert.equal(packGame.eggPackReadyAt, 361000);
packGame = resolveEggPack(packGame, packGame.pendingEggPack); assert.strictEqual(purchaseEggPack(packGame, 360999), packGame);
assert.notStrictEqual(purchaseEggPack({ ...packGame, bagCapacity: 25 }, 361001, () => .1), packGame);
let petCollectionCapacityGame = buyCapacityUpgrade({ ...newGame(), gold: 1000 }, 'pet-capacity'); assert.equal(petCollectionCapacityGame.petCapacity, 4); assert.equal(petCollectionCapacityGame.gold, 700); assert.equal(petCapacityUpgradeCost(petCollectionCapacityGame.petCapacity), 450);
assert.equal(petCatalog.length, 53);
assert.equal(petCatalog.filter(p => p.rarity === 'mythical').length, 3);
for (const tier of ['common', 'uncommon', 'rare', 'epic', 'legendary']) assert.equal(petCatalog.filter(p => p.rarity === tier).length, 10);
for (const egg of eggCatalog) assert.equal(Object.values(egg.chances).reduce((a,b) => a+b, 0), 100);
assert.equal(xpNeeded(4), 175); assert.equal(xpNeeded(5), 225);
let game = newGame();
game = { ...game, xp: 50, enemyAppearance: { type: 'skeleton', area: 'field' }, skills: { gold: 1 }, skillPoints: 0 };
const previousRandom = Math.random;
for (const [egg, roll, expected] of [['common', .1, 'common'], ['common', .8, 'uncommon'], ['common', .99, 'rare'], ['rare', .05, 'common'], ['rare', .5, 'rare'], ['rare', .99, 'legendary'], ['legendary', .1, 'epic'], ['legendary', .5, 'legendary']]) {
  let count = 0; Math.random = () => count++ ? 0 : roll;
  assert.equal(rollPet(egg).rarity, expected);
}
Math.random = previousRandom;
const oldRandom = Math.random;
Math.random = () => .5;
const win = awardVictory(game);
Math.random = oldRandom;
assert.equal(win.level, 2); assert.equal(win.skillPoints, 0); assert.equal(win.questProgress.skeleton, 1); assert.equal(win.reward.gold, Math.round(38 * 1.1));
const next = newGame(win.level, win.cards, win.gold, win.backpack, win.crew, win);
assert.equal(next.skillPoints, 0); assert.equal(next.skills.gold, 1); assert.equal(next.questProgress.skeleton, 1);
assert.equal(migrateGame(game).petCapacity, 3);
const saveStore = new Map();
globalThis.localStorage = { getItem: key => saveStore.get(key) ?? null };
const snapshot = (gold, savedAt) => JSON.stringify({ version: 1, game: { ...newGame(), gold }, scene: 'base', savedAt });
assert.equal(latestSavedGame(), null);
saveStore.set('grimdraw-autosave-v1', snapshot(10, 100));
saveStore.set('grimdraw-manual-slot-1-v1', snapshot(20, 200));
saveStore.set('grimdraw-manual-slot-2-v1', '{invalid');
assert.equal(latestSavedGame().game.gold, 20);
saveStore.set('grimdraw-autosave-v1', snapshot(30, 300));
assert.equal(latestSavedGame().game.gold, 30);
saveStore.set('grimdraw-manual-slot-3-v1', snapshot(40, 400));
assert.equal(latestSavedGame().game.gold, 40);

const punch = { role: 'punch', value: 5, level: 1 };
const kick = { role: 'kick', value: 6, level: 1 };
const upgraded = { ...punch, value: 7, level: 2 };
assert(cardUpgradeCost(upgraded) > cardUpgradeCost(punch));
assert.equal(cardLevel({ role: 'kick', value: 8 }), 2);
assert.notEqual(cardUpgradeCost({ role: 'spark', value: 2, level: 1 }), cardUpgradeCost({ role: 'charge', value: 11, level: 1 }));
const parentA = { name: 'Moss', rarity: 'common', icon: '🦊', attack: 2, xp: 300 };
const parentB = { name: 'Nimbus', rarity: 'rare', icon: '🐢', block: 4, xp: 300 };
Math.random = () => .1;
const bredEgg = breedEgg(parentA, parentB);
assert.equal(eggInfo(bredEgg).id, 'common');
assert.deepEqual(bredEgg.parents.map(pet => pet.name), ['Moss', 'Nimbus']);
const child = rollPet(bredEgg);
assert.equal(child.name, 'Mobus'); assert.equal(child.attack, Math.ceil(petPotentialTraits(parentA).attack * 1.06)); assert.equal(child.block, Math.ceil(petPotentialTraits(parentB).block * 1.06));
assert.deepEqual(child.parents, ['Moss', 'Nimbus']);
Math.random = () => .99; const otherChild = rollPet(bredEgg); assert.equal(otherChild.attack, child.attack); assert.equal(otherChild.block, child.block);
Math.random = () => .1;
const petGame = { pets: [parentA, parentB], activePet: 1, gold: 10 };
const soldEarlier = sellPetFromGame(petGame, 0); assert.equal(soldEarlier.gold, 30); assert.equal(soldEarlier.activePet, 0); assert.equal(soldEarlier.pets[0].name, 'Nimbus');
const soldActive = sellPetFromGame(petGame, 1); assert.equal(soldActive.gold, 70); assert.equal(soldActive.activePet, null);

Math.random = oldRandom;

const spawn = { id: 7, type: 'spider', name: 'Spider' };
const area = { roster: [spawn], defeatedUntil: {} };
const base = { ...newGame(), worldAreas: { field: area }, enemyAppearance: { ...spawn, area: 'field' } };
Math.random = () => .5;
const first = awardVictory(base);
assert.equal(first.reward.gained, 51); assert.equal(first.defeatCounts.spider, 1);
const until = first.worldAreas.field.defeatedUntil[7];
assert.equal(visibleAreaEnemies(first.worldAreas.field, until - 1).length, 0);
assert.equal(visibleAreaEnemies(first.worldAreas.field, until).length, 1);
const repeat = awardVictory({ ...first, result: null, xp: 0 });
assert.equal(repeat.reward.gained, 48); assert.equal(repeat.reward.reduction, 5);
const capped = awardVictory({ ...base, defeatCounts: { spider: 25 } });
assert.equal(capped.reward.gained, 26); assert.equal(capped.reward.reduction, 50);
Math.random = oldRandom;
const stock1 = newBlacksmith([], 1000), stock2 = newBlacksmith(stock1.lastOffered, 2000);
assert.equal(stock1.stock.length, 3); assert.equal(stock2.stock.length, 3);
assert(stock2.stock.every(id => !stock1.stock.includes(id)));
assert.equal(stock2.refreshAt, 62000);

const cooldown = { roster: [{ id: 1 }, { id: 2 }], defeatedUntil: { 1: 100, 2: 300 } };
assert.deepEqual(reenterArea(cooldown, 200).defeatedUntil, { 2: 300 });
assert.deepEqual(cooldown.defeatedUntil, { 1: 100, 2: 300 });
const parentsGame = { ...newGame(), gold: 200, pets: [parentA, parentB], eggs: [], backpack: [], bagCapacity: 2 };
const bredGame = breedPetsInGame(parentsGame, [0, 1], bredEgg);
assert.equal(bredGame.gold, 68); assert.equal(bredGame.eggs.length, 1); assert(bredGame.pets.every(pet => pet.bred));
assert.strictEqual(breedPetsInGame(bredGame, [0, 1], bredEgg), bredGame);
assert.strictEqual(breedPetsInGame({ ...parentsGame, bagCapacity: 0 }, [0, 1], bredEgg).eggs.length, 0);
assert.equal(rollPet('mythical').rarity, 'mythical');
Math.random = () => .1; assert.equal(createCardPack('standard').length, 1);
Math.random = () => .9; assert.equal(createCardPack('premium').length, 5);
Math.random = () => .5;
const miningGame = { ...newGame(), bagCapacity: 2, backpack: [], eggs: ['common'], miner: { recruited: true, ores: ['copper_ore', 'gold_ore'], capacity: 5, speed: 0, luck: 0, nextMineAt: null } };
const collected = collectMinerOres(miningGame, 1000);
assert.deepEqual(collected.backpack, ['junk:copper_ore']); assert.deepEqual(collected.miner.ores, ['gold_ore']); assert(collected.miner.nextMineAt > 1000);
Math.random = oldRandom;
// Equipment changes require explicit drag sources and compatible destinations.
const dragGame = { ...newGame(), bagCapacity: 10, relicSlots: 3, ownedGear: ['helmet', 'copper_helmet', 'battery', 'blood_ring'], equipment: [], backpack: ['gear:helmet', 'gear:copper_helmet', 'gear:battery', 'gear:blood_ring'] };
const helmetSource = { kind: 'item', index: 0, entry: 'gear:helmet' };
assert.strictEqual(moveGearToEquipment(dragGame, helmetSource, { slot: 'Chest' }), dragGame);
const dragHelmet = moveGearToEquipment(dragGame, helmetSource, { slot: 'Helmet' }); assert(dragHelmet.equipment.includes('helmet')); assert(!dragHelmet.backpack.includes('gear:helmet'));
const swappedHelmet = moveGearToEquipment(dragHelmet, { kind: 'item', index: 0, entry: 'gear:copper_helmet' }, { slot: 'Helmet' }); assert(swappedHelmet.equipment.includes('copper_helmet')); assert(swappedHelmet.backpack.includes('gear:helmet')); assert(!swappedHelmet.equipment.includes('helmet'));
const batteryIndex = swappedHelmet.backpack.indexOf('gear:battery');
const thirdRelicPosition = moveGearToEquipment(swappedHelmet, { kind: 'item', index: batteryIndex, entry: 'gear:battery' }, { slot: 'Relic', index: 2 });
assert.deepEqual(relicAssignments(thirdRelicPosition), [null, null, 'battery']);
const restoredDrag = migrateGame(JSON.parse(JSON.stringify(thirdRelicPosition))); assert.deepEqual(relicAssignments(restoredDrag), [null, null, 'battery']);
const afterBattleDrag = newGame(restoredDrag.level, restoredDrag.cards, restoredDrag.gold, restoredDrag.backpack, restoredDrag.crew, restoredDrag); assert.deepEqual(relicAssignments(afterBattleDrag), [null, null, 'battery']);
const firstRelicPosition = moveGearToEquipment(thirdRelicPosition, { kind: 'equipped', id: 'battery' }, { slot: 'Relic', index: 0 }); assert.deepEqual(relicAssignments(firstRelicPosition), ['battery', null, null]);
const ringIndex = firstRelicPosition.backpack.indexOf('gear:blood_ring');
const swapRelic = moveGearToEquipment(firstRelicPosition, { kind: 'item', index: ringIndex, entry: 'gear:blood_ring' }, { slot: 'Relic', index: 0 }); assert.deepEqual(relicAssignments(swapRelic), ['blood_ring', null, null]); assert(swapRelic.backpack.includes('gear:battery'));
const undressed = moveToInventorySlot(swapRelic, { kind: 'equipped', id: 'blood_ring' }, 9); assert(!undressed.equipment.includes('blood_ring')); assert(undressed.backpack.includes('gear:blood_ring')); assert.deepEqual(relicAssignments(undressed), [null, null, null]);
const fullBag = { ...swapRelic, bagCapacity: swapRelic.backpack.length }; assert.strictEqual(moveToInventorySlot(fullBag, { kind: 'equipped', id: 'blood_ring' }, 9), fullBag);
const reorderBag = moveToInventorySlot(dragGame, { kind: 'item', index: 0, entry: 'gear:helmet' }, 2); assert.deepEqual(reorderBag.backpack, ['gear:copper_helmet', 'gear:battery', 'gear:helmet', 'gear:blood_ring']);
const gearGame = { ...newGame(), relicSlots: 2, ownedGear: ['battery', 'blood_ring', 'snake_fang'], equipment: [], backpack: ['gear:battery', 'gear:blood_ring', 'gear:snake_fang'] };
const gearFirst = equipGearInGame(gearGame, 'battery');
const gearSecond = equipGearInGame(gearFirst, 'blood_ring');
assert.deepEqual(gearSecond.equipment, ['battery', 'blood_ring']);
assert.strictEqual(equipGearInGame(gearSecond, 'snake_fang'), gearSecond);
const gearThird = equipGearInGame({ ...gearSecond, relicSlots: 3 }, 'snake_fang');
assert.equal(gearThird.equipment.length, 3);
const milestones = { level_2: true, level_3: true, level_4: true };
const readyGame = { ...newGame(), quests: ['skeleton'], questProgress: { skeleton: 5 }, questClaimed: milestones };
assert.equal(questReady(readyGame), true);
assert.equal(questReady({ ...readyGame, questClaimed: { ...milestones, skeleton: true } }), false);
assert.equal(questReady({ ...readyGame, questProgress: { skeleton: 4 } }), false);
assert.equal(questReady({ ...readyGame, questProgress: { rock_clear: 1 } }), false);
assert.equal(questReady({ ...readyGame, tutorial: { renRockTalked: true }, questProgress: { rock_clear: 1 } }), true);
const notices = progressUpdates({ ...newGame(), level: 9, tutorial: { renRockTalked: true }, questProgress: { rock_clear: 1 }, notified: {}, questClaimed: milestones });
assert.equal(notices.pending.length, 4); assert(notices.pending.some(message => message.includes('Rocky Pass')));
assert.equal(progressUpdates({ ...newGame(), level: 9, tutorial: { renRockTalked: true }, questProgress: { rock_clear: 1 }, notified: notices.flags, questClaimed: milestones }).pending.length, 0);
Math.random = () => .05; assert.equal(eggForPurchase('legendary'), 'mythical');
Math.random = () => .5; assert.equal(eggForPurchase('legendary'), 'legendary');
Math.random = oldRandom;
Math.random = () => .5;
const bossBase = { ...newGame(), enemyAppearance: { id: 0, type: 'scorpion', level: 8, area: 'desert' } };
const firstBoss = awardVictory(bossBase);
const repeatedBoss = awardVictory({ ...bossBase, defeatCounts: { scorpion: 1 } });
assert(firstBoss.reward.gained > repeatedBoss.reward.gained);
assert.equal(repeatedBoss.reward.reduction, 5);
const lastRock = { ...newGame(), enemyAppearance: { id: 1, type: 'rockling', level: 3, area: 'cave' }, worldAreas: { cave: { roster: [{ id: 0 }, { id: 1 }], defeatedUntil: { 0: 1 } } } };
assert.equal(awardVictory(lastRock).questProgress.rock_clear, 1);
const clearedPass = awardVictory(lastRock);
assert.equal(rockyPassCleared(clearedPass), true);
assert.deepEqual(areaEnemiesForGame(clearedPass, 'cave', reenterArea(clearedPass.worldAreas.cave, Date.now() + 300000), Date.now() + 300000), []);
assert.deepEqual(areaEnemiesForGame({ ...clearedPass, questProgress: {}, miner: { recruited: true } }, 'cave', lastRock.worldAreas.cave, Date.now() + 300000), []);
assert.equal(areaEnemiesForGame({ ...clearedPass, questProgress: {}, questClaimed: {}, miner: { recruited: false } }, 'cave', lastRock.worldAreas.cave, Date.now() + 300000).length, 2);
assert.equal(areaEnemiesForGame(clearedPass, 'field', lastRock.worldAreas.cave, Date.now() + 300000).length, 2);
assert.equal(rockyPassCleared(migrateGame(JSON.parse(JSON.stringify(clearedPass)))), true);

Math.random = oldRandom;
let campVisitor = { x: -5, phase: 'entering', moving: true, pause: 0, target: null };
while (campVisitor.phase === 'entering') campVisitor = advanceCampMiner(campVisitor);
assert.equal(campVisitor.x, 17); assert.equal(campVisitor.phase, 'waiting');
campVisitor = { ...campVisitor, phase: 'leaving' };
while (campVisitor.phase === 'leaving') campVisitor = advanceCampMiner(campVisitor);
assert.equal(campVisitor.x, -5); assert.equal(campVisitor.phase, 'hidden');
const stone = { id: 1, type: 'golem', x: 50, direction: -1, moving: true };
assert.equal(moveAreaEnemy(stone, { area: 'cave', playerX: 49, closestId: 1, canChase: true }).x, 50);
assert.equal(moveAreaEnemy(stone, { area: 'cave', playerX: 49, closestId: 1, canChase: true }).moving, false);
const skeletonPatrol = moveAreaEnemy({ id: 3, type: 'skeleton', x: 50, direction: 1 }, { area: 'field', playerX: 90, closestId: 3, canChase: false });
const normalPatrol = moveAreaEnemy({ id: 3, type: 'goblin', x: 50, direction: 1 }, { area: 'field', playerX: 90, closestId: 3, canChase: false });
assert(skeletonPatrol.x - 50 > normalPatrol.x - 50);
const skeletonClose = moveAreaEnemy({ id: 3, type: 'skeleton', x: 50, direction: 1 }, { area: 'field', playerX: 50.1, closestId: 3, canChase: true });
assert.equal(skeletonClose.x, 50.1);
const rockling = { id: 2, type: 'rockling', x: 50, direction: 1 };
const chasingLeft = moveAreaEnemy(rockling, { area: 'cave', playerX: 45, closestId: 2, canChase: true });
assert(chasingLeft.x < rockling.x); assert.equal(chasingLeft.facing, 'left');
const chasingRight = moveAreaEnemy(rockling, { area: 'cave', playerX: 55, closestId: 2, canChase: true });
assert(chasingRight.x > rockling.x); assert.equal(chasingRight.facing, 'right');
assert.deepEqual(['base', 'field', 'desert', 'peaks'].map(area => areaNeighbor(area, 'right')), ['field', 'desert', 'peaks', 'forest']);
assert.deepEqual(['field', 'desert', 'peaks', 'forest'].map(area => areaNeighbor(area, 'left')), ['base', 'field', 'desert', 'peaks']);
assert.equal(areaNeighbor('cave', 'right'), 'base'); assert.equal(areaNeighbor('forest', 'right'), 'tower'); assert.equal(areaNeighbor('tower', 'left'), 'forest'); assert.equal(areaNeighbor('tower', 'right'), null);
const explorer = { ...newGame(4), tutorial: { skipped: true } };
assert.match(areaAccessMessage(explorer, 'desert'), /level 5/); assert.equal(areaAccessMessage({ ...explorer, level: 5 }, 'desert'), '');
assert.match(areaAccessMessage({ ...explorer, tutorial: {} }, 'field'), /merchant/); assert.equal(areaAccessMessage({ ...explorer, tutorial: {} }, 'base'), '');
Math.random = () => 0;
for (const type of ['scorpion', 'mummy', 'sandworm']) {
  const attack = rollEnemyMove(10, type, 'desert');
  assert(desertEnemyMoves[type].some(move => move.id === attack.id)); assert.equal(attack.damage, Math.max(1, Math.round(Math.round(10 * attack.factor) * .6)));
  assert(desertEnemyMoves[type].some(move => move.id === makeEnemyStats(7, type, 'desert').enemyMove.id));
}
Math.random = () => .99;
for (const type of ['scorpion', 'mummy', 'sandworm']) {
  const attack = rollEnemyMove(10, type, 'desert');
  assert.equal(attack.id, desertEnemyMoves[type][1].id); assert(attack.hits >= 1); assert(attack.icon);
}
Math.random = () => 0;
const desertSaved = migrateGame({ ...newGame(), enemyPower: 10, enemyAppearance: { area: 'desert', type: 'scorpion' }, enemyMove: { id: 'claw', damage: 1, hits: 1 } });
assert(desertEnemyMoves.scorpion.some(move => move.id === desertSaved.enemyMove.id));
Math.random = oldRandom;
const desert = createEnemies('desert');
assert.deepEqual(new Set(desert.map(enemy => enemy.level)), new Set([7, 8, 10]));
assert.equal(createEnemies('peaks').find(enemy => enemy.type === 'yeti').elite, true);
assert.equal(createEnemies('forest').find(enemy => enemy.type === 'mossgolem').level, 20);
assert.equal(storageUsed({ backpack: ['health'], eggs: ['common', 'rare'] }), 3);
assert.equal(breedCost([parentA, parentB]), 132);
assert.equal(cardBuyPrice({ role: 'charge', value: 11 }), 35);
assert.equal(cardBuyPrice({ role: 'spark', value: 2 }), 50);
Math.random = () => .5;
assert.equal(minerInterval(0), 140000);
assert.equal(minerInterval(1), 119000);
const legacyTime = Date.now() + 180000;
const legacyMinerSave = { ...newGame(), miner: { recruited: true, ores: [], capacity: 5, speed: 0, luck: 0, nextMineAt: legacyTime } };
const migratedMiner = migrateGame(legacyMinerSave).miner;
assert.equal(migratedMiner.rateVersion, 2);
assert(Math.abs((migratedMiner.nextMineAt - Date.now()) - 120000) < 200);
assert.equal(migrateGame({ ...legacyMinerSave, miner: migratedMiner }).miner.nextMineAt, migratedMiner.nextMineAt);
const retiredSave = { ...newGame(), cards: [{ id: 'retired', role: 'parry', value: 80 }], hand: [{ id: 'retired', role: 'parry', value: 80 }], draw: [], discard: [] };
const migratedRetired = migrateGame(retiredSave);
assert.equal(migratedRetired.cards[0].role, 'punch'); assert.equal(migratedRetired.hand[0].role, 'punch'); assert.equal(migratedRetired.draw.length, 0);
assert.deepEqual([...retiredCards].filter(role => specialCatalog.some(card => card.role === role)), []);
let specialGame = { ...newGame(3), gold: 1000, miner: { ...newGame().miner, recruited: true, nextMineAt: 151000 } };
specialGame = { ...specialGame, specialStock: ['drill', 'clover', 'cart'] }; specialGame = buySpecialCard(specialGame, 'drill'); assert.equal(specialGame.gold, 840); assert.equal(specialGame.specialCards.length, 1); assert(!specialGame.specialStock.includes('drill'));
assert.strictEqual(buySpecialCard(specialGame, 'drill'), specialGame);
const drillId = specialGame.specialCards[0].id;
const equippedDrill = setMinerSpecialCard(specialGame, 'miner', 0, drillId, 1000);
assert.equal(equippedDrill.specialCards.length, 0); assert.equal(equippedDrill.miner.specialSlots[0].role, 'drill'); assert.equal(equippedDrill.miner.nextMineAt, 101000);
const noThirdSlot = setMinerSpecialCard(equippedDrill, 'miner', 2, drillId, 1000); assert.strictEqual(noThirdSlot, equippedDrill);
const switchSource = buySpecialCard(equippedDrill, 'clover');
const swapped = setMinerSpecialCard(switchSource, 'miner', 0, switchSource.specialCards[0].id, 1000);
assert.equal(swapped.miner.specialSlots[0].role, 'clover'); assert.equal(swapped.specialCards[0].id, drillId); assert.equal(swapped.miner.nextMineAt, 151000);
const removedDrill = setMinerSpecialCard(equippedDrill, 'miner', 0, null, 1000);
assert.equal(removedDrill.specialCards[0].id, drillId); assert.equal(removedDrill.miner.nextMineAt, 151000);
let cartGame = buySpecialCard(removedDrill, 'cart'); cartGame = { ...cartGame, miner: { ...cartGame.miner, cardSlotCount: 2 } }; const cartId = cartGame.specialCards.find(card => card.role === 'cart').id;
cartGame = setMinerSpecialCard(cartGame, 'miner', 1, cartId, 1000); assert.equal(minerCapacity(cartGame.miner), 25);
cartGame = { ...cartGame, miner: { ...cartGame.miner, ores: Array(10).fill('copper_ore') } };
const cartRemoved = setMinerSpecialCard(cartGame, 'miner', 1, null, 1000); assert.equal(cartRemoved.miner.ores.length, 10); assert.equal(cartRemoved.miner.nextMineAt, null);
const partial = collectMinerOres({ ...cartRemoved, bagCapacity: 2, backpack: [], eggs: [] }, 1000); assert.equal(partial.miner.ores.length, 8); assert.equal(partial.miner.nextMineAt, null);
const cloverCard = { id: 'clover-test', role: 'clover' };
const cloverWorker = { ...newGame().miner, recruited: true, nextMineAt: 1000, specialSlots: [cloverCard, null] };
Math.random = () => .2; assert.equal(advanceMiner(cloverWorker, 1000).ores[0], 'iron_ore'); assert.equal(advanceMiner({ ...cloverWorker, specialSlots: [] }, 1000).ores[0], 'copper_ore'); Math.random = () => .5;
const persistedSpecial = migrateGame(JSON.parse(JSON.stringify(equippedDrill))); assert.equal(persistedSpecial.miner.specialSlots[0].id, drillId);
assert.equal(newGame(persistedSpecial.level, persistedSpecial.cards, persistedSpecial.gold, persistedSpecial.backpack, persistedSpecial.crew, persistedSpecial).miner.specialSlots[0].id, drillId);
const fullWithoutCart = { ...newGame(3), specialCards: [{ id: 'cart-capacity', role: 'cart' }], miner: { ...newGame().miner, recruited: true, ores: Array(5).fill('copper_ore'), nextMineAt: null } };
const cartWorking = setMinerSpecialCard(fullWithoutCart, 'miner', 0, 'cart-capacity', 1000);
assert.equal(minerCapacity(cartWorking.miner), 25); assert.equal(minerLocation(cartWorking.miner, 'cave', true), 'cave'); assert.equal(cartWorking.miner.nextMineAt, 141000);
const cartFilled = advanceMiner(cartWorking.miner, 1000 + 20 * 140000);
assert.equal(cartFilled.ores.length, 25); assert.equal(cartFilled.nextMineAt, null); assert.equal(minerLocation(cartFilled, 'base', true), 'base');
const drillWorker = { ...newGame().miner, recruited: true, nextMineAt: 1000, specialSlots: [{ id: 'drill-check', role: 'drill' }] };
assert.equal(advanceMiner(drillWorker, 1000).nextMineAt, 1000 + Math.round(140000 / 1.5));
Math.random = () => .8;
assert.equal(advanceMiner({ ...drillWorker, specialSlots: [{ id: 'clover-check', role: 'clover' }] }, 1000).ores[0], 'gold_ore');
assert.equal(advanceMiner({ ...drillWorker, specialSlots: [] }, 1000).ores[0], 'iron_ore');
Math.random = () => .5;

const relicPrices = { relic: 370, blood_ring: 330, battery: 700, lucky_coin: 800, snake_fang: 270 };
for (const [id, price] of Object.entries(relicPrices)) assert.equal(gearCatalog.find(item => item.id === id).price, price);
for (const item of gearCatalog) assert.equal(Object.keys(gearOres[item.id] || {}).length > 0, item.slot !== 'Relic');
const smithBase = { ...newGame(), gold: 500, bagCapacity: 5, backpack: ['junk:iron_ore', 'junk:iron_ore', 'junk:iron_ore', 'junk:iron_ore'], blacksmith: { ...newGame().blacksmith, stock: ['chest', 'battery'], prices: { chest: 300 } } };
const chestItem = gearCatalog.find(item => item.id === 'chest');
assert.equal(forgePurchaseStatus(smithBase, chestItem, 'craft'), 'ready');
const craftedChest = buyBlacksmithGear(smithBase, 'chest', 'craft');
assert.equal(craftedChest.gold, 500); assert.deepEqual(craftedChest.backpack, ['gear:chest']); assert(craftedChest.ownedGear.includes('chest'));
const purchasedChest = buyBlacksmithGear(smithBase, 'chest', 'buy'); assert.equal(purchasedChest.gold, 200); assert.equal(purchasedChest.backpack.length, 5);
assert.strictEqual(buyBlacksmithGear(purchasedChest, 'chest'), purchasedChest);
const noOre = { ...smithBase, backpack: ['junk:iron_ore'] }; assert.equal(forgePurchaseStatus(noOre, chestItem, 'craft'), 'ores'); assert.equal(forgePurchaseStatus(noOre, chestItem, 'buy'), 'ready');
const poorSmith = { ...smithBase, gold: 0, backpack: [] }; assert.equal(forgePurchaseStatus(poorSmith, chestItem, 'buy'), 'gold');
const fullButFreed = { ...smithBase, gold: 800, bagCapacity: 3, backpack: ['junk:copper_ore', 'health'] };
assert.equal(forgePurchaseStatus(fullButFreed, gearCatalog.find(item => item.id === 'battery')), 'ready');
const boughtBattery = buyBlacksmithGear(fullButFreed, 'battery'); assert.deepEqual(boughtBattery.backpack, ['junk:copper_ore', 'health', 'gear:battery']); assert.equal(boughtBattery.gold, 100);
const noStock = { ...smithBase, blacksmith: { ...smithBase.blacksmith, stock: [] } }; assert.strictEqual(buyBlacksmithGear(noStock, 'chest'), noStock);
for (const [material, expected] of [['copper', .85], ['iron', .76], ['gold', .64], ['diamond', .55]]) { const ids = material === 'iron' ? ['helmet', 'chest', 'legs'] : ['helmet', 'chest', 'legs'].map(slot => `${material}_${slot}`); assert(Math.abs(petEnemyMultiplier({ ...newGame(), equipment: ids }) - expected) < 1e-9); }
const teamBase = { ...newGame(2), gold: 500, miner: { ...newGame().miner, recruited: true } };
const teamHired = hireMiner(teamBase, 'miner2', 1000);
assert.equal(teamHired.gold, 300); assert.equal(teamHired.miner2.recruited, true); assert.equal(teamHired.miner2.nextMineAt, 141000);
assert.strictEqual(hireMiner(teamHired, 'miner2', 1000), teamHired);
const teamUpgraded = upgradeMinerInGame(teamHired, 'miner2', 'speed', 1000);
assert.equal(teamUpgraded.miner2.speed, 1); assert.equal(teamUpgraded.miner.speed, 0); assert.equal(teamUpgraded.gold, 150);
assert.equal(minerTimer(teamUpgraded.miner2, 1000), minerTimer(teamHired.miner2, 1000));
assert(teamUpgraded.miner2.nextMineAt < teamHired.miner2.nextMineAt);
const parseWorkerTime = text => { const [minutes, seconds] = text.split(':').map(Number); return minutes * 60 + seconds; };
const fastMiner = { ...newMiner(), recruited: true, speed: 3, nextMineAt: 61000, specialSlots: [{ role: 'drill', level: 11 }] };
const fastFarmer = { ...newFarmer(), speed: 3, nextHarvestAt: 61000, specialSlots: [{ role: 'sun_charm', level: 11 }] };
for (const [timer, worker] of [[minerTimer, fastMiner], [farmerTimer, fastFarmer]]) {
  let last = parseWorkerTime(timer(worker, 1000));
  for (let now = 1125; now <= 6000; now += 125) { const value = parseWorkerTime(timer(worker, now)); assert(last - value >= 0 && last - value <= 1); last = value; }
  assert(last < parseWorkerTime(timer(worker, 1000)) - 5);
}
const teamWithOre = { ...teamUpgraded, miner2: { ...teamUpgraded.miner2, ores: ['iron_ore'] } };
const teamCollected = collectMinerOres(teamWithOre, 1000, 'miner2');
assert.deepEqual(teamCollected.miner2.ores, []); assert.deepEqual(teamCollected.miner.ores, []); assert(teamCollected.backpack.includes('junk:iron_ore'));
assert.equal(minerTimer({ ...teamHired.miner2, nextMineAt: 61000 }, 1000), '1:00');
const restoredTeam = migrateGame(JSON.parse(JSON.stringify(teamUpgraded)));
assert.equal(restoredTeam.miner2.speed, 1); assert.equal(newGame(restoredTeam.level, restoredTeam.cards, restoredTeam.gold, restoredTeam.backpack, restoredTeam.crew, restoredTeam).miner2.speed, 1);
const lockedThird = { ...teamHired, gold: 1000 };
assert.strictEqual(hireMiner(lockedThird, 'miner3', 1000), lockedThird);
const thirdHired = hireMiner({ ...lockedThird, level: 3 }, 'miner3', 1000);
assert.equal(thirdHired.gold, 700); assert.equal(thirdHired.extraMiners.miner3.recruited, true);
const thirdEquippable = { ...thirdHired, specialCards: [{ id: 'cart-third', role: 'cart' }] };
const thirdWithCart = setMinerSpecialCard(thirdEquippable, 'miner3', 0, 'cart-third', 1000);
assert.equal(minerCapacity(thirdWithCart.extraMiners.miner3), 25); assert.equal(minerCapacity(thirdWithCart.miner), 5); assert.equal(thirdWithCart.specialCards.length, 0);
const thirdUnequipped = setMinerSpecialCard(thirdWithCart, 'miner3', 0, null, 1000);
assert.equal(minerCapacity(thirdUnequipped.extraMiners.miner3), 5); assert.equal(thirdUnequipped.specialCards[0].id, 'cart-third');
const thirdUpgraded = upgradeMinerInGame(thirdHired, 'miner3', 'speed', 1000);
assert.equal(thirdUpgraded.extraMiners.miner3.speed, 1); assert.equal(thirdUpgraded.miner2.speed, 0);
const thirdWithOre = { ...thirdUpgraded, extraMiners: { ...thirdUpgraded.extraMiners, miner3: { ...thirdUpgraded.extraMiners.miner3, ores: ['gold_ore'] } } };
const thirdCollected = collectMinerOres(thirdWithOre, 1000, 'miner3');
assert.deepEqual(thirdCollected.extraMiners.miner3.ores, []); assert(thirdCollected.backpack.includes('junk:gold_ore'));
const restoredThird = migrateGame(JSON.parse(JSON.stringify(thirdUpgraded)));
assert.equal(restoredThird.extraMiners.miner3.speed, 1);
assert.equal(newGame(restoredThird.level, restoredThird.cards, restoredThird.gold, restoredThird.backpack, restoredThird.crew, restoredThird).extraMiners.miner3.speed, 1);
assert.strictEqual(hireMiner({ ...teamHired, level: 10, gold: 1000 }, 'miner4', 1000).extraMiners.miner4, undefined);

const miner = advanceMiner({ recruited: true, ores: [], capacity: 2, speed: 0, luck: 0, nextMineAt: 1000 }, 500000);
assert.equal(miner.ores.length, 2); assert.equal(miner.nextMineAt, null);
const legacyRelic = { id: 'fused-old', name: 'Fused Battery + Ring', slot: 'Relic', price: 90, effects: { battery: .75, blood_ring: .75 } };
const savedFusion = migrateGame(JSON.parse(JSON.stringify({ ...newGame(), fusedRelics: [legacyRelic], ownedGear: [legacyRelic.id], equipment: [legacyRelic.id] })));
assert.equal(relicStrength(savedFusion, 'battery'), .75);
assert.equal(relicStrength(savedFusion, 'blood_ring'), .75);
assert.match(relicDescription(legacyRelic), /Old Battery/); assert.match(relicDescription(legacyRelic), /Blood Ring/);
assert.deepEqual([0, 1, 2].map(rank => skillCost('energy', rank)), [4, 6, 10]);
assert.deepEqual([0, 1, 2].map(rank => skillCost('gold', rank)), [2, 4, 6]);
const milestoneBase = newGame(); const milestoneState = autosaveMilestoneState(milestoneBase);
assert(!isAutosaveMilestone(null, milestoneState));
assert(!isAutosaveMilestone(milestoneState, autosaveMilestoneState({ ...milestoneBase, gold: milestoneBase.gold + 1 })));
assert(isAutosaveMilestone(milestoneState, autosaveMilestoneState({ ...milestoneBase, cards: [...milestoneBase.cards, { id: 'found', role: 'slash' }] })));
assert(isAutosaveMilestone(milestoneState, autosaveMilestoneState({ ...milestoneBase, specialCards: [{ id: 'special-found', role: 'drill' }] })));
assert(isAutosaveMilestone(milestoneState, autosaveMilestoneState({ ...milestoneBase, pets: [{ instanceId: 'hatched', name: 'Pip' }] })));
assert(isAutosaveMilestone(milestoneState, autosaveMilestoneState({ ...milestoneBase, eggs: [{ id: 'egg-found' }] })));
assert(isAutosaveMilestone(milestoneState, autosaveMilestoneState({ ...milestoneBase, reward: { gained: 10 } })));
assert(isAutosaveMilestone(milestoneState, autosaveMilestoneState({ ...milestoneBase, result: 'You lost!' })));
const pendingMilestone = autosaveMilestoneState({ ...milestoneBase, pendingPack: [{ id: 'pack-reward' }], pendingEggPack: ['egg-1'] });
assert(isAutosaveMilestone(milestoneState, pendingMilestone));
assert(isAutosaveMilestone(pendingMilestone, autosaveMilestoneState({ ...milestoneBase, pendingPack: [], pendingEggPack: ['egg-1'] })));
assert(isAutosaveMilestone(pendingMilestone, autosaveMilestoneState({ ...milestoneBase, pendingPack: [{ id: 'pack-reward' }], pendingEggPack: [] })));
const capacityGame = { ...newGame(), gold: 1000 };
const storageUpgrade = buyCapacityUpgrade(capacityGame, 'storage');
assert.equal(storageUpgrade.bagCapacity, capacityGame.bagCapacity + 5); assert.equal(storageUpgrade.gold, 960);
const petSlotUpgrade = buyCapacityUpgrade(capacityGame, 'pet'); assert.equal(petSlotUpgrade.petSlots, 2); assert.equal(petSlotUpgrade.gold, 700);
const thirdPetSlot = buyCapacityUpgrade(petSlotUpgrade, 'pet'); assert.equal(thirdPetSlot.petSlots, 3); assert.equal(thirdPetSlot.gold, 200); assert.strictEqual(buyCapacityUpgrade(thirdPetSlot, 'pet'), thirdPetSlot);
assert.strictEqual(buyCapacityUpgrade({ ...capacityGame, gold: 299 }, 'pet').petSlots, 1);
const relicUpgrade = buyCapacityUpgrade(capacityGame, 'relic');
assert.equal(relicUpgrade.relicSlots, 2); assert.equal(relicUpgrade.gold, 700);
const thirdRelic = buyCapacityUpgrade(relicUpgrade, 'relic');
assert.equal(thirdRelic.relicSlots, 3); assert.equal(thirdRelic.gold, 200);
assert.strictEqual(buyCapacityUpgrade(thirdRelic, 'relic'), thirdRelic);
assert.strictEqual(buyCapacityUpgrade({ ...capacityGame, gold: 0 }, 'storage').bagCapacity, capacityGame.bagCapacity);

assert.equal(minerLocation({ recruited: false, ores: [], capacity: 5 }, 'cave', false), null);
assert.equal(minerLocation({ recruited: false, ores: [], capacity: 5 }, 'cave', true), 'cave');
assert.equal(minerLocation({ recruited: true, ores: [], capacity: 5 }, 'cave', false), 'cave');
assert.equal(minerLocation({ recruited: true, ores: ['ore'], capacity: 1 }, 'cave', true), null);
assert.equal(minerLocation({ recruited: true, ores: ['ore'], capacity: 1 }, 'base', false), 'base');
assert.equal(minerLocation({ recruited: true, ores: [], capacity: 1 }, 'base', false), null);
const oldStored = reenterArea({ roster: [{ id: 0 }, { id: 1 }], defeatedUntil: { 0: 1, 1: Date.now() + 10000 } });
assert.deepEqual(Object.keys(oldStored.defeatedUntil), ['1']);
Math.random = oldRandom;
for (let i = 0; i < 50; i++) { const chests = createChests('field'); assert(chests.length <= 3); assert(chests.every(chest => chest.x >= 18 && chest.x <= 86)); const pet = rollPet('common'); assert(petCatalog.some(p => p.id === pet.id)); }
console.log('Core progression checks passed: pet tiers and weights, level points, quest progress, gold bonus, save migration and chest bounds.');

// Defeat charges once and preserves the player's long-term progress.
const beforeDefeat = { ...newGame(4), gold: 103, xp: 37, health: 0, skills: { energy: 1 }, skillPoints: 2, backpack: ['junk:gold_ore'], eggs: ['rare'], specialCards: [{ id: 'drill-1', role: 'drill' }], miner: { ...newGame().miner, recruited: true, ores: ['iron_ore'] }, worldAreas: { field: { roster: [{ id: 1 }], defeatedUntil: {} } } };
const defeated = defeatPlayer(beforeDefeat);
assert.equal(defeated.gold, 83); assert.equal(defeated.defeatGoldLoss, 20);
assert.equal(defeatPlayer(defeated).gold, 83);
const recovered = recoverDefeatedPlayer(defeated);
for (const key of ['level', 'xp', 'skills', 'skillPoints', 'cards', 'backpack', 'eggs', 'specialCards', 'miner', 'worldAreas']) assert.deepEqual(recovered[key], beforeDefeat[key], key);
assert.equal(recovered.gold, 83); assert.equal(recovered.health, Math.ceil(recovered.maxHealth * .25)); assert.equal(recovered.result, null);
assert.equal(defeatPlayer({ ...beforeDefeat, gold: 0 }).gold, 0);

const starting = newGame();
assert.equal(starting.cards.length, 5); assert.equal(starting.cards.filter(card => card.role === 'blk').length, 2);
assert(starting.cards.every(card => ['punch', 'kick', 'blk'].includes(card.role)));
assert(retiredCards.has('stomp')); assert(!migrateGame({ ...starting, cards: [...starting.cards, { id: 'old-stomp', role: 'stomp', value: 7 }] }).cards.some(card => card.role === 'stomp'));
for (const role of ['jab', 'bash', 'nick']) assert.equal(cardCost(shopCards.find(card => card.role === role)), 1);
const frost = { id: 'frost-test', role: 'frost', value: 5 };
const frostStart = { ...newGame(), hand: [frost], enemyHealth: 50, energy: 3 };
const frostHit = resolveBattleCard(frostStart, frost);
assert.equal(frostHit.enemyHealth, 45); assert.equal(frostHit.weakTurns, 1); assert.equal(frostHit.energy, 2);
const frostWin = resolveBattleCard({ ...frostStart, enemyHealth: 5 }, frost); assert.equal(frostWin.result, 'You win!');
const savedRandom = Math.random; let stockRoll = 0; const duplicateStock = rollMerchantStock(() => stockRoll++ % 2 === 0 ? .5 : 0); Math.random = savedRandom;
assert.equal(duplicateStock.length, 4); assert(duplicateStock.every(card => card.role === 'slash'));
const afterPurchase = removeMerchantStock(duplicateStock, duplicateStock[1]);
assert.equal(afterPurchase.length, 3); assert(!afterPurchase.some(card => card.stockId === duplicateStock[1].stockId));
assert.equal(restoreMerchantStock(afterPurchase).length, 3); assert.equal(CARD_PACK_PRICE, 150);

assert.equal(cardRarity({ role: 'frost' }), 'uncommon');
assert.equal(cardRarity({ role: 'spark' }), 'rare'); assert.equal(cardRarity({ role: 'soul' }), 'rare');
assert.equal(cardRarity({ role: 'slash' }), 'uncommon'); assert(retiredCards.has('erg'));
assert(!shopCards.some(card => card.role === 'erg'));
const sequence = values => () => values.shift() ?? 0;
const commonPackCard = rollPackCard(0, sequence([.1, .5, 0, .1]));
const uncommonPackCard = rollPackCard(1, sequence([.7, 0, .1]));
const rarePackCard = rollPackCard(2, sequence([.9, 0, .1]));
const specialPackCard = rollPackCard(3, sequence([.1, .01, 0, .1]));
assert.equal(cardRarity(commonPackCard), 'common'); assert.equal(cardRarity(uncommonPackCard), 'uncommon');
assert.equal(cardRarity(rarePackCard), 'rare'); assert.equal(specialPackCard.kind, 'special');
const packBase = { ...newGame(), gold: 150, specialCards: [] };
const addedPack = addPackToGame(packBase, [commonPackCard, specialPackCard]);
assert.equal(addedPack.gold, 0); assert(!addedPack.cards.some(card => card.id === commonPackCard.id)); assert.equal(addedPack.pendingPack.length, 2);
const collectedPack = resolvePackCards(addedPack, [commonPackCard.id, specialPackCard.id], 'collect'); assert(collectedPack.cards.some(card => card.id === commonPackCard.id)); assert(!collectedPack.cards.some(card => card.id === specialPackCard.id)); assert(collectedPack.specialCards.some(card => card.id === specialPackCard.id)); assert.equal(collectedPack.pendingPack.length, 0); assert.strictEqual(resolvePackCards(collectedPack, [commonPackCard.id], 'collect'), collectedPack);
const soldPack = resolvePackCards(addedPack, [commonPackCard.id, specialPackCard.id], 'sell'); assert.equal(soldPack.gold, packCardSalePrice(commonPackCard) + packCardSalePrice(specialPackCard)); assert.equal(soldPack.pendingPack.length, 0); assert(!soldPack.cards.some(card => card.id === commonPackCard.id)); assert.strictEqual(addPackToGame(addedPack, [commonPackCard]), addedPack);
const resumedPack = migrateGame(addedPack); assert.equal(resumedPack.pendingPack.length, 2); assert.equal(resolvePackCards(resumedPack, [specialPackCard.id], 'collect').specialCards.length, 1);
assert.strictEqual(addPackToGame({ ...packBase, gold: 89 }, [specialPackCard]).gold, 89);

const blockCard = { id: 'block-test', role: 'blk', value: 7 };
const blockBase = { ...newGame(), equipment: [], hand: [blockCard], block: 0, energy: 3 };
assert.equal(resolveBattleCard(blockBase, blockCard).block, 14);
assert.equal(resolveBattleCard({ ...blockBase, equipment: ['chest'] }, blockCard).block, 14);
assert.equal(resolveBattleCard({ ...blockBase, block: 4 }, blockCard).block, 18);
assert.equal(afterXpRewardStage({ reward: { leveled: true } }), 3);
assert.equal(afterXpRewardStage({ reward: { leveled: false } }), 1);

// Drill equipment changes the countdown speed, not the displayed work left.
const timerBefore = { ...newGame().miner, recruited: true, ores: [], nextMineAt: 151000, specialSlots: [] };
const timerGame = { ...newGame(), miner: timerBefore, specialCards: [{ id: 'drill-timer', role: 'drill' }] };
const timerEquipped = setMinerSpecialCard(timerGame, 'miner', 0, 'drill-timer', 1000);
assert.equal(minerTimer(timerBefore, 1000), minerTimer(timerEquipped.miner, 1000));
assert.equal(minerTimer(timerBefore, 3000), '2:28'); assert.equal(minerTimer(timerEquipped.miner, 3000), '2:27');
const timerRemoved = setMinerSpecialCard(timerEquipped, 'miner', 0, null, 3000);
assert.equal(minerTimer(timerRemoved.miner, 3000), minerTimer(timerEquipped.miner, 3000));
assert(nearTent(47)); assert(!nearTent(53));
const commonUpgrade = { role: 'punch', value: 5, level: 1 };
const sameUncommon = { ...commonUpgrade, rarity: 'uncommon' }, sameRare = { ...commonUpgrade, rarity: 'rare' }, sameLegendary = { ...commonUpgrade, rarity: 'legendary' };
assert(cardUpgradeCost(sameUncommon) > cardUpgradeCost(commonUpgrade));
assert(cardUpgradeCost(sameRare) > cardUpgradeCost(sameUncommon)); assert(cardUpgradeCost(sameLegendary) > cardUpgradeCost(sameRare));
const guarded = { ...newGame(), phase: 'enemy', block: 50, health: 100, enemyHealth: 100, enemyMove: { damage: 10, hits: 1 } };
const afterGuard = resolveEnemyTurn(guarded); assert.equal(afterGuard.health, 100); assert.equal(afterGuard.block, 0);
const partialGuard = resolveEnemyTurn({ ...guarded, block: 3 }); assert.equal(partialGuard.health, 93); assert.equal(partialGuard.block, 0);
const lockedSkills = { ...newGame(4), skillPoints: 10 }; assert.strictEqual(learnSkillInGame(lockedSkills, 'gold'), lockedSkills);
const allowedSkills = learnSkillInGame({ ...lockedSkills, level: 5 }, 'gold'); assert.equal(allowedSkills.skills.gold, 1); assert.equal(allowedSkills.skillPoints, 8);
const introSaved = newGame(5, null, 10, [], [], { skillsIntroduced: true }); assert.equal(introSaved.skillsIntroduced, true);

// Miner special cards cannot stack and upgrades belong to each card.
const specialOwner = { ...newGame(4), gold: 1000, miner: { ...newGame().miner, recruited: true, cardSlotCount: 2, nextMineAt: 151000, specialSlots: [{ id: 'drill-one', role: 'drill' }, null] }, specialCards: [{ id: 'drill-two', role: 'drill' }, { id: 'cart-one', role: 'cart' }, { id: 'clover-one', role: 'clover' }] };
assert.strictEqual(setMinerSpecialCard(specialOwner, 'miner', 1, 'drill-two', 1000), specialOwner);
const differentEquipped = setMinerSpecialCard(specialOwner, 'miner', 1, 'cart-one', 1000); assert.equal(minerCapacity(differentEquipped.miner), 25);
assert.equal(specialUpgradeCost({ role: 'cart' }), 100); assert.equal(specialUpgradeCost({ role: 'drill' }), 200); assert.equal(specialUpgradeCost({ role: 'clover' }), null);
const poweredDrill = upgradeSpecialCard(differentEquipped, 'drill-one', 1000);
assert.equal(poweredDrill.gold, 800); assert.equal(poweredDrill.miner.specialSlots[0].level, 2); assert.equal(minerDrillMultiplier(poweredDrill.miner), 1.55);
assert.equal(minerTimer(poweredDrill.miner, 1000), minerTimer(differentEquipped.miner, 1000));
const poweredCart = upgradeSpecialCard(poweredDrill, 'cart-one', 1000); assert.equal(minerCapacity(poweredCart.miner), 30); assert.equal(poweredCart.gold, 700);
assert.equal(specialCardDescription(poweredCart.miner.specialSlots[1]), 'Miner storage +25.');
const freeCardUpgrade = upgradeSpecialCard(poweredCart, 'drill-two', 1000); assert.equal(freeCardUpgrade.specialCards.find(card => card.id === 'drill-two').level, 2);
assert.strictEqual(upgradeSpecialCard(freeCardUpgrade, 'clover-one', 1000), freeCardUpgrade);
const restoredUpgrades = migrateGame(JSON.parse(JSON.stringify(poweredCart))); assert.equal(minerCapacity(restoredUpgrades.miner), 30); assert.equal(minerDrillMultiplier(restoredUpgrades.miner), 1.55);
const legacyDuplicates = { ...poweredCart.miner, specialSlots: [{ role: 'cart', level: 2 }, { role: 'cart', level: 4 }] }; assert.equal(minerCapacity(legacyDuplicates), 30);
let leavingMiner = advanceCaveMiner({ x: 50, phase: 'working', moving: false }, true); assert.equal(leavingMiner.phase, 'leaving'); assert(leavingMiner.x > 50);
while (leavingMiner.phase === 'leaving') leavingMiner = advanceCaveMiner(leavingMiner, true); assert.equal(leavingMiner.phase, 'hidden');
assert.equal(advanceCaveMiner(null, true).phase, 'hidden');

// Miner card slots are purchased per miner and retain legacy equipped slots.
const slotBase = { ...newGame(3), gold: 1600, miner: { ...newGame().miner, recruited: true }, specialCards: [{ id: 'slot-cart', role: 'cart' }] };
assert.equal(minerSlotCount(slotBase.miner), 1); assert.strictEqual(setMinerSpecialCard(slotBase, 'miner', 1, 'slot-cart'), slotBase);
const slotTwo = buyMinerCardSlot(slotBase, 'miner'); assert.equal(slotTwo.gold, 1100); assert.equal(minerSlotCount(slotTwo.miner), 2);
const slotThree = buyMinerCardSlot(slotTwo, 'miner'); assert.equal(slotThree.gold, 100); assert.equal(minerSlotCount(slotThree.miner), 3);
assert.strictEqual(buyMinerCardSlot(slotThree, 'miner'), slotThree);
assert.strictEqual(buyMinerCardSlot({ ...slotBase, gold: 499 }, 'miner').gold, 499);
const equippedThird = setMinerSpecialCard(slotThree, 'miner', 2, 'slot-cart'); assert.equal(equippedThird.miner.specialSlots[2].id, 'slot-cart');
const savedSlots = migrateGame(JSON.parse(JSON.stringify(equippedThird))); assert.equal(minerSlotCount(savedSlots.miner), 3); assert.equal(savedSlots.miner.specialSlots[2].id, 'slot-cart');
const legacySlots = { ...slotBase, miner: { ...slotBase.miner, cardSlotCount: undefined, specialSlots: [null, { id: 'legacy-cart', role: 'cart' }] } };
assert.equal(minerSlotCount(legacySlots.miner), 2); assert.equal(minerSlotCount(setMinerSpecialCard(legacySlots, 'miner', 1, null).miner), 2);
assert.equal(specialUpgradeCost({ role: 'cart', level: 2 }), 125); assert.equal(specialUpgradeCost({ role: 'cart', level: 3 }), 157);
assert.equal(specialUpgradeCost({ role: 'drill', level: 2 }), 250); assert.equal(specialUpgradeCost({ role: 'drill', level: 3 }), 313);
const upgradedFrost = { id: 'frost-up', role: 'frost', value: 7, level: 2 };
const frostAfterUpgrade = resolveBattleCard({ ...newGame(), hand: [upgradedFrost], enemyHealth: 50 }, upgradedFrost); assert.equal(frostAfterUpgrade.enemyHealth, 43); assert.equal(frostAfterUpgrade.weakTurns, 1);
assert.equal(newGame().cards.filter(card => card.role === 'blk').every(card => card.value === 5), true);
const legacyCardSave = { ...newGame(), cardBalanceVersion: undefined, cards: [{ id: 'old-frost', role: 'frost', value: 4, level: 2 }, { id: 'old-block', role: 'blk', value: 9, level: 2 }], hand: [], draw: [], discard: [] };
const migratedCards = migrateGame(legacyCardSave); assert.equal(migratedCards.cards[0].value, 7); assert.equal(migratedCards.cards[1].value, 5); assert.equal(migratedCards.cards[1].level, 1); assert.deepEqual(migrateGame(migratedCards).cards, migratedCards.cards);
const noChests = createChests('field', () => .5, 3); assert.equal(noChests.length, 0); const rareChests = createChests('cave', () => .005, 3); assert.equal(rareChests.length, 3); assert(rareChests.every(chest => chest.direction === 'left' && chest.rare)); const normalChests = createChests('field', () => .03, 2); assert.equal(normalChests.length, 2); assert(normalChests.every(chest => !chest.rare)); const pendingChestArea = { capacity: 2, chests: [], nextRollAt: 600000 }; assert.equal(updateChestArea('field', pendingChestArea, 599999, () => .03).chests.length, 0); const spawnedChestArea = updateChestArea('field', pendingChestArea, 600000, () => .03); assert.equal(spawnedChestArea.chests.length, 2); assert.equal(updateChestArea('field', spawnedChestArea, 1200000, () => .03).chests.length, 2);

// Breeding rarity odds.
assert.deepEqual(pairOdds('common', 'common'), { common: 80, rare: 20, legendary: 0 });
assert.deepEqual(pairOdds('rare', 'common'), { common: 30, rare: 60, legendary: 10 });
assert.deepEqual(pairOdds('rare', 'rare'), { common: 0, rare: 70, legendary: 30 });
for (const [a, b, roll, expected] of [['common','common',.799,'common'], ['common','common',.8,'rare'], ['common','rare',.299,'common'], ['common','rare',.3,'rare'], ['common','rare',.9,'legendary'], ['rare','rare',.699,'rare'], ['rare','rare',.7,'legendary']]) assert.equal(rollPairRarity(a, b, () => roll), expected);
assert.equal(pairOdds('legendary', 'common'), null); assert.equal(breedEgg({ ...parentA, rarity: 'legendary' }, parentB).type, 'legendary');
let fixedBreedRoll = 0; const fixedBreed = breedEgg(parentA, parentB, () => fixedBreedRoll++ === 0 ? .95 : .1); assert.equal(fixedBreed.type, 'legendary');
const fixedFirst = rollPet(fixedBreed), fixedSecond = rollPet(JSON.parse(JSON.stringify(fixedBreed)));
assert.deepEqual(fixedFirst, fixedSecond); assert.equal(fixedFirst.rarity, 'uncommon'); assert.equal(fixedFirst.attack, Math.ceil(petPotentialTraits(parentA).attack * 1.06)); assert.equal(fixedFirst.block, Math.ceil(petPotentialTraits(parentB).block * 1.06));
const sameTraitEgg = breedEgg(parentA, { ...parentB, block: 0, attack: 4 }, () => .49); assert.equal(rollPet(sameTraitEgg).attack, Math.ceil((petPotentialTraits(parentA).attack + petPotentialTraits({ ...parentB, block: 0, attack: 4 }).attack) * 1.1));

// Pet defense, card play, pet attack, and enemy attack happen in distinct phases.
const bothPet = { attack: 4, block: 3 };
// Multiple pet slots preserve legacy selection, prevent duplicate equipment,
// and contribute independently to battle and survive saving or selling.
const partyPets = [{ name: 'A', block: 3, attack: 4, drawChance: 50 }, { name: 'B', block: 2, drain: 3, energyChance: 50 }, { name: 'C', turnGold: 2, attackPercent: 20 }];
let party = { ...newGame(), petSlots: 3, pets: partyPets, activePet: 0 };
assert.deepEqual(equippedPetIndexes(party), [0, null, null]);
party = equipPetInSlot(party, 1, 1); party = equipPetInSlot(party, 2, 2);
assert.deepEqual(equippedPetIndexes(party), [0, 1, 2]); assert.strictEqual(equipPetInSlot(party, 2, 0), party);
assert.equal(activePet(party).block, petEffectiveTraits(partyPets[0]).block + petEffectiveTraits(partyPets[1]).block); assert.equal(activePet(party).attackPercent, petEffectiveTraits(partyPets[2]).attackPercent);
const oldRandomParty = Math.random; Math.random = () => 0;
let partyTurn = startPlayerTurn({ ...party, health: 50, block: 0, energy: 3, gold: 0, hand: [], draw: [] });
assert.equal(partyTurn.block, 0); assert.equal(partyTurn.energy, 3); assert.equal(partyTurn.gold, 0); assert.equal(partyTurn.petExtraHand, 0);
const partyCues = []; while (partyTurn.phase === 'pet-block') { partyCues.push([partyTurn.petCue.type, partyTurn.petCue.slot]); partyTurn = finishPetBlock(partyTurn); }
assert.deepEqual(partyCues, [['block', 0], ['draw', 0], ['block', 1], ['energy', 1], ['gold', 2]]);
assert.equal(partyTurn.block, activePet(party).block); assert.equal(partyTurn.energy, 4); assert.equal(partyTurn.gold, petEffectiveTraits(partyPets[2]).turnGold); assert.equal(partyTurn.petExtraHand, 1);
let partyAttack = startPetAttack({ ...partyTurn, enemyHealth: 20 }); const partyAttackCues = [];
while (partyAttack.phase === 'pet-attack') { partyAttackCues.push([partyAttack.petCue.type, partyAttack.petCue.slot]); partyAttack = resolvePetAttack(partyAttack); }
assert.deepEqual(partyAttackCues, [['attack', 0], ['drain', 1]]); assert.equal(partyAttack.enemyHealth, 20 - petEffectiveTraits(partyPets[0]).attack - petEffectiveTraits(partyPets[1]).drain); assert.equal(partyAttack.health, 50 + petEffectiveTraits(partyPets[1]).drain); Math.random = oldRandomParty;
const extraDrawParty = { ...party, pets: party.pets.map(pet => ({ ...pet, drawChance: 50 })), hand: [], discard: [], draw: Array.from({ length: 8 }, (_, i) => ({ role: 'punch', value: 5, id: `party-draw-${i}` })) };
const drawPartyRandom = Math.random; Math.random = () => 0; let partyDraw = startPlayerTurn(extraDrawParty); while (partyDraw.phase === 'pet-block') partyDraw = finishPetBlock(partyDraw); Math.random = drawPartyRandom;
assert.equal(partyDraw.petExtraHand, 1); assert.equal(partyDraw.hand.length, 4);
const secondOnly = equipPetInSlot(party, 0, null); assert.deepEqual(equippedPetIndexes(secondOnly), [null, 1, 2]); assert.equal(activePet(secondOnly).block, petEffectiveTraits(partyPets[1]).block);
const restoredParty = migrateGame(JSON.parse(JSON.stringify(party))); assert.deepEqual(equippedPetIndexes(restoredParty), [0, 1, 2]);
const soldParty = sellPetFromGame(party, 1); assert.deepEqual(equippedPetIndexes(soldParty), [0, null, 1]);
const combatStart = { ...newGame(), pets: [bothPet], activePet: 0, enemyHealth: 20, health: 100, block: 0, hand: [], enemyMove: { damage: 5, hits: 1 } };
const beforeCards = startPlayerTurn(combatStart); assert.equal(beforeCards.phase, 'pet-block'); assert.equal(beforeCards.block, 0); assert.equal(beforeCards.hand.length, 0); assert.equal(beforeCards.petCue.block, petEffectiveTraits(bothPet).block);
const playerTurn = finishPetBlock(beforeCards); assert.equal(playerTurn.phase, 'player'); assert.equal(playerTurn.hand.length, 3); assert.equal(playerTurn.petCue, null);
const petAttackTurn = startPetAttack({ ...playerTurn, hand: [] }); assert.equal(petAttackTurn.phase, 'pet-attack'); assert.equal(petAttackTurn.enemyHealth, 20); assert.equal(petAttackTurn.petCue.attack, petEffectiveTraits(bothPet).attack);
const enemyTurn = resolvePetAttack(petAttackTurn); assert.equal(enemyTurn.phase, 'enemy'); assert.equal(enemyTurn.enemyHealth, 20 - petEffectiveTraits(bothPet).attack);
const afterEnemy = resolveEnemyTurn(enemyTurn); assert.equal(afterEnemy.health, 100 - Math.max(0, 5 - petEffectiveTraits(bothPet).block)); assert.equal(afterEnemy.block, 0); assert.equal(afterEnemy.enemyHealth, 20 - petEffectiveTraits(bothPet).attack);
const lethalPet = resolvePetAttack(startPetAttack({ ...playerTurn, enemyHealth: petEffectiveTraits(bothPet).attack })); assert.equal(lethalPet.phase, 'pet-victory'); assert.equal(lethalPet.enemyHealth, 0); assert.equal(lethalPet.result, null);
const attackOnly = startPlayerTurn({ ...combatStart, pets: [{ attack: 4 }] }); assert.equal(attackOnly.phase, 'player'); assert.equal(attackOnly.hand.length, 3);
const blockOnly = startPetAttack({ ...playerTurn, pets: [{ block: 3 }] }); assert.equal(blockOnly.phase, 'enemy');
const cardPool = Array.from({ length: 8 }, (_, i) => ({ role: 'punch', value: 5, id: `limit-${i}` }));
const drawBase = { ...newGame(), cards: cardPool, hand: [], draw: cardPool, discard: [] }; assert.equal(drawCards(drawBase, 8).hand.length, 3);
assert.equal(drawCards({ ...drawBase, skills: { hand: 1 } }, 8).hand.length, 4); assert.equal(drawCards({ ...drawBase, skills: { hand: 3 } }, 8).hand.length, 6);
const noticeGame = { ...newGame(5), skillPoints: 2, skillNoticeVersion: 1, skillNoticeSeenAt: 0, skills: {} };
assert(showSkillNotice(noticeGame));
const noticeChecked = acknowledgeSkillNotice(noticeGame); assert(!showSkillNotice(noticeChecked));
assert(!showSkillNotice({ ...noticeChecked, skillPoints: 3 }));
assert(showSkillNotice({ ...noticeChecked, skillPoints: 3, skillNoticeVersion: 2 }));
const costlySkills = Object.fromEntries(['drain', 'gold', 'energy', 'attack', 'hand'].map(id => [id, 1]));
assert(!hasAffordableSkill({ ...noticeGame, skillPoints: 2, skills: costlySkills }));
assert(showSkillNotice({ ...noticeGame, skillPoints: 4, skills: costlySkills }));
assert(!showSkillNotice({ ...noticeGame, level: 4, skillPoints: 10 }));
assert(!showSkillNotice({ ...noticeGame, skillPoints: 100, skills: Object.fromEntries(Object.keys(costlySkills).map(id => [id, 3])) }));
const levelUpNotice = awardVictory({ ...noticeChecked, xp: xpNeeded(5) - 1, result: null });
assert(levelUpNotice.skillNoticeVersion > noticeChecked.skillNoticeVersion); assert(showSkillNotice(levelUpNotice));
const savedNotice = newGame(noticeChecked.level, noticeChecked.cards, noticeChecked.gold, noticeChecked.backpack, noticeChecked.crew, noticeChecked); assert.equal(savedNotice.skillNoticeSeenAt, 1); assert(!showSkillNotice(savedNotice));
assert.equal(skillCost('hand', 0), 2); assert.equal(handLimit({ skills: {} }), 3);
const oldLargeHand = { ...drawBase, hand: cardPool.slice(0, 5), draw: cardPool.slice(5) };
const migratedHand = migrateGame(oldLargeHand); assert.equal(migratedHand.hand.length, 3); assert.equal(migratedHand.draw.length, 5);
const rngBeforeLevels = Math.random; Math.random = () => .5;
const levelFour = { ...newGame(4), xp: xpNeeded(4) - 1, skillPoints: 4 }; const levelFive = awardVictory(levelFour);
assert.equal(levelFive.level, 5); assert.equal(levelFive.skillPoints, 2); assert.equal(levelFive.reward.skillPointsGained, 2);
const levelSix = awardVictory({ ...levelFive, result: null, xp: xpNeeded(5) - 1, skillPoints: 1 }); assert.equal(levelSix.level, 6); assert.equal(levelSix.skillPoints, 2); Math.random = rngBeforeLevels;

// Vendor sales accept only their own item types and preserve other inventory.
const vendorGame = { ...newGame(), gold: 10, backpack: ['junk:bent_coin', 'junk:iron_ore', 'gear:helmet', 'health'], eggs: ['rare', 'common'] };
const soldJunk = sellVendorItem(vendorGame, 0, 'merchant'); assert.equal(soldJunk.gold, 18); assert.deepEqual(soldJunk.backpack, ['junk:iron_ore', 'gear:helmet', 'health']);
assert.strictEqual(sellVendorItem(vendorGame, 1, 'merchant'), vendorGame); assert.strictEqual(sellVendorItem(vendorGame, 2, 'merchant'), vendorGame);
assert.strictEqual(sellVendorItem(vendorGame, 0, 'blacksmith'), vendorGame);
const soldOre = sellVendorItem(vendorGame, 1, 'blacksmith'); assert.equal(soldOre.gold, 40); assert.deepEqual(soldOre.backpack, ['junk:bent_coin', 'gear:helmet', 'health']);
assert.strictEqual(sellVendorItem(vendorGame, 1, 'unknown'), vendorGame);
const soldEgg = sellEggFromGame(vendorGame, 0); assert.equal(soldEgg.gold, 70); assert.deepEqual(soldEgg.eggs, ['common']);
assert.strictEqual(sellEggFromGame(vendorGame, 5), vendorGame);

// Egg incubation survives saves and notifies once, while older eggs remain usable.
const timedEgg = makeEgg('rare', 1000); assert.equal(timedEgg.readyAt, 181000); assert.equal(eggReady(timedEgg, 180999), false); assert.equal(eggReady(timedEgg, 181000), true); assert.equal(eggWait(timedEgg, 1000), '3:00'); assert.equal(eggReady('common', 0), true);
const eggNoticeGame = { ...newGame(), eggs: [timedEgg], notified: {} }; assert(!progressUpdates(eggNoticeGame, 180999).pending.some(message => message.includes('ready to hatch')));
const eggNotice = progressUpdates(eggNoticeGame, 181000); assert(eggNotice.pending.some(message => message.includes('ready to hatch'))); assert(!progressUpdates({ ...eggNoticeGame, notified: eggNotice.flags }, 182000).pending.some(message => message.includes('ready to hatch')));
assert.deepEqual(JSON.parse(JSON.stringify(timedEgg)), timedEgg); assert.equal(eggName(bredEgg), 'Mobus Egg');
// Pack boundaries, prices, and rarity pools match the displayed odds.
assert.equal(PACKS.standard.price, 150); assert.equal(PACKS.premium.price, 300); assert.equal(createCardPack('standard', () => .5).length, 2); assert.equal(createCardPack('premium', () => .5).length, 4);
for (const [type, roll, rarity] of [['standard', .0, 'common'], ['standard', .6, 'uncommon'], ['standard', .85, 'rare'], ['standard', .97, 'epic'], ['premium', .4, 'uncommon'], ['premium', .7, 'rare'], ['premium', .9, 'epic'], ['premium', .98, 'legendary']]) { const random = sequence([roll, .5, 0, .5]); assert.equal(cardRarity(rollPackCard(0, random, type)), rarity); }
for (const card of shopCards) { const rarity = cardRarity(card), price = cardBuyPrice(card); if (rarity === 'common') assert(price >= 25 && price <= 35); if (rarity === 'uncommon') assert(price >= 35 && price <= 50); if (rarity === 'rare') assert(price >= 50 && price <= 60); if (rarity === 'epic') assert(price >= 150 && price <= 200); assert.equal(cardSellPrice(card), Math.floor(price / 2)); }
for (let i = 0; i < 100; i++) assert(rollMerchantStock().every(merchantCardAllowed));
assert.strictEqual(addPackToGame({ ...newGame(), gold: 199 }, [], 'premium').gold, 199); assert.equal(addPackToGame({ ...newGame(), gold: 300 }, [], 'premium').gold, 0);
// Lightning and poison tick twice. Rock Sling upgrades hits rather than damage.
const cloud = { id: 'cloud', role: 'lightning_cloud', value: 5 }, poison = { id: 'breath', role: 'poison_breath', value: 2 }, rocks = { id: 'rocks', role: 'rock_sling', value: 2 };
const cardCombat = { ...newGame(), hand: [cloud, poison, rocks], enemyHealth: 100, energy: 10, enemyMove: { damage: 1, hits: 1 } };
const afterCloud = resolveBattleCard(cardCombat, cloud); assert.deepEqual(afterCloud.lightning, [{ value: 5, turns: 2 }]);
const afterPoison = resolveBattleCard(afterCloud, poison); assert.deepEqual(afterPoison.poison, [{ value: 2, turns: 2 }]);
const afterRocks = resolveBattleCard(afterPoison, rocks); assert.equal(afterRocks.enemyHealth, 88);
const dotFirst = resolveEnemyTurn({ ...afterRocks, phase: 'enemy' }); assert.equal(dotFirst.enemyHealth, 81); assert.equal(dotFirst.lightning[0].turns, 1);
const dotSecond = resolveEnemyTurn({ ...dotFirst, phase: 'enemy' }); assert.equal(dotSecond.enemyHealth, 74); assert.equal(dotSecond.lightning.length, 0); assert.equal(dotSecond.poison.length, 0);
const upgradedRocks = { ...rocks, value: 3, level: 2 }; assert.equal(resolveBattleCard({ ...cardCombat, hand: [upgradedRocks] }, upgradedRocks).enemyHealth, 82);
// Shadow copies attacks after the player and pet, and cannot be cast twice.
const shadow = { id: 'shadow', role: 'shadow_duo', value: 3 }, strike = { id: 'strike', role: 'punch', value: 5 };
const castShadow = resolveBattleCard({ ...cardCombat, hand: [shadow, strike], energy: 10 }, shadow); assert.equal(castShadow.shadowTurns, 3); assert.equal(castShadow.shadowUsed, true);
const copySource = resolveBattleCard(castShadow, strike); assert.equal(copySource.shadowAttacks.length, 1); const beforeCopy = copySource.enemyHealth;
const shadowPhase = startPetAttack({ ...copySource, hand: [], pets: [], activePet: null }); assert.equal(shadowPhase.phase, 'shadow-attack');
const afterCopy = resolveShadowAttack(shadowPhase); assert.equal(afterCopy.enemyHealth, beforeCopy - copySource.shadowAttacks[0]); assert.equal(afterCopy.phase, 'enemy');
const afterShadowEnemy = resolveEnemyTurn(afterCopy); assert.equal(afterShadowEnemy.shadowTurns, 2);
const duplicateShadow = { ...afterShadowEnemy, phase: 'player', energy: 10, hand: [shadow] }; assert.strictEqual(resolveBattleCard(duplicateShadow, shadow), duplicateShadow);
// Armor sets use their own material requirements, and diamonds are rare miner drops.
for (const material of ['copper', 'gold', 'diamond']) for (const slot of ['helmet', 'chest', 'legs']) { const id = `${material}_${slot}`; assert(gearCatalog.some(item => item.id === id)); assert(gearOres[id][`${material}_ore`] > 0); }
const diamondRandom = Math.random; Math.random = sequence([.1, .001, .5]); const diamondMiner = advanceMiner({ ...newGame().miner, recruited: true, ores: [], nextMineAt: 1000 }, 1000); Math.random = diamondRandom; assert.equal(diamondMiner.ores[0], 'diamond_ore');
const oldPotions = migrateGame({ ...newGame(), backpack: ['health', 'energy', 'poison', 'junk:iron_ore'] }); assert.deepEqual(oldPotions.backpack, ['junk:iron_ore']);

// The updated shop price cannot strand an older unfinished tutorial.
const oldTutorial = { ...newGame(), tutorialGrantVersion: undefined, gold: 10, tutorial: { skipped: false, bought: false } }; const grantedTutorial = migrateGame(oldTutorial); assert.equal(grantedTutorial.gold, 70); assert.equal(grantedTutorial.tutorialGrantVersion, 1);
assert.equal(migrateGame({ ...grantedTutorial, gold: 2 }).gold, 2); assert.equal(migrateGame({ ...oldTutorial, tutorial: { skipped: true }, gold: 10 }).gold, 10);
const shadowWithPet = startPetAttack({ ...copySource, hand: [], pets: [{ attack: 2 }], activePet: 0 }); assert.equal(shadowWithPet.phase, 'pet-attack'); const afterPetBeforeShadow = resolvePetAttack(shadowWithPet); assert.equal(afterPetBeforeShadow.phase, 'shadow-attack');
const noPotions = newGame(1, null, 70, ['health', 'poison', 'junk:copper_ore']); assert.deepEqual(noPotions.backpack, ['junk:copper_ore']);

const shadowRocks = resolveBattleCard({ ...cardCombat, shadowTurns: 2, shadowAttacks: [], hand: [rocks] }, rocks); assert.deepEqual(shadowRocks.shadowAttacks, [6, 6]);
const firstRockEcho = resolveShadowAttack(startShadowAttack(shadowRocks)); assert.equal(firstRockEcho.phase, 'shadow-attack'); assert.deepEqual(firstRockEcho.shadowAttacks, [6]);

// Bulk sales never touch the other vendor's stock, equipment, or eggs.
const bulkGame = { ...newGame(), gold: 10, backpack: ['junk:bent_coin', 'junk:iron_ore', 'junk:old_boot', 'junk:diamond_ore', 'gear:helmet'], eggs: ['common'] };
const bulkJunk = sellAllVendorItems(bulkGame, 'merchant'); assert.equal(bulkJunk.gold, 30); assert.deepEqual(bulkJunk.backpack, ['junk:iron_ore', 'junk:diamond_ore', 'gear:helmet']); assert.deepEqual(bulkJunk.eggs, ['common']);
const bulkOres = sellAllVendorItems(bulkGame, 'blacksmith'); assert.equal(bulkOres.gold, 160); assert.deepEqual(bulkOres.backpack, ['junk:bent_coin', 'junk:old_boot', 'gear:helmet']);
assert.strictEqual(sellAllVendorItems(bulkGame, 'unknown'), bulkGame); assert.strictEqual(sellAllVendorItems(bulkOres, 'blacksmith'), bulkOres);
// Parents cannot breed again, and old saves cannot breed a parent with its child.
assert.equal(canBreedTogether({ ...parentA, xp: 100 }, parentB), false); assert.equal(canBreedTogether(parentA, parentB), true); assert.equal(canBreedTogether({ ...parentA, bred: true }, parentB), false);
const childPet = { ...rollPet(bredEgg), rarity: 'common', xp: 300 }; assert.equal(canBreedTogether(parentA, childPet), false); assert.equal(canBreedTogether(childPet, parentB), false);
const legacyFamily = { ...parentsGame, pets: [parentA, childPet] }; assert.strictEqual(breedPetsInGame(legacyFamily, [0, 1], breedEgg(parentA, childPet)), legacyFamily);
const acceptedPair = breedPetsInGame(parentsGame, [0, 1], bredEgg); assert.equal(acceptedPair.pets.every(pet => pet.bred), true);

// Camera translation follows the player in the middle and clamps to world edges.
assert.equal(cameraOffset(50), 0); assert.equal(cameraOffset(0), 20); assert.equal(cameraOffset(100), -20); assert.equal(cameraOffset(40), 14); assert.equal(cameraOffset(60), -14);

// Area populations gain two enemies without disturbing cooldowns or completed Rocky Pass.
const areaRandom = Math.random; Math.random = () => 0;
assert.equal(createEnemies('field').length, 5); assert.equal(createEnemies('cave').length, 3);
for (const area of ['desert', 'peaks', 'forest']) assert.equal(createEnemies(area).length, 5);
const oldRoster = { roster: [{ id: 4, type: 'spider' }, { id: 9, type: 'goblin' }], defeatedUntil: { 4: 12345 } };
const expandedRoster = expandAreaRoster('field', oldRoster, 3); assert.equal(expandedRoster.roster.length, 4); assert.deepEqual(expandedRoster.roster.slice(0, 2), oldRoster.roster);
assert.deepEqual(expandedRoster.defeatedUntil, oldRoster.defeatedUntil); assert.deepEqual(expandedRoster.roster.slice(2).map(enemy => enemy.id), [10, 11]);
assert.strictEqual(expandAreaRoster('field', expandedRoster, 3), expandedRoster); assert.equal(expandAreaRoster('cave', oldRoster, 3, true).roster.length, 2);
assert(isWorldArea('base')); assert(isWorldArea('field')); assert(!isWorldArea('battle')); Math.random = areaRandom;
const priorImage = globalThis.Image; let loadedImagePath; globalThis.Image = class { set src(value) { loadedImagePath = value; queueMicrotask(() => this.onload?.()); } };
await preloadAreaImage('field'); assert.equal(loadedImagePath, '/maps/goblin_caves.jpg'); globalThis.Image = priorImage;

// New card effects and common-card save migration.
const newRoles = { focus: [0, 'uncommon'], triple_cut: [1, 'uncommon'], sweeping_blade: [1, 'uncommon'], blade_storm: [2, 'rare'], ember_shield: [1, 'rare'], spiral_orb: [2, 'common'], water_dance: [1, 'rare'], black_fist: [1, 'epic'], rubber_barrage: [2, 'epic'], quick_slash: [0, 'common'], twin_fang: [2, 'common'] };
for (const [role, [cost, rarity]] of Object.entries(newRoles)) { const card = shopCards.find(c => c.role === role); assert(card, role); assert.equal(cardCost(card), cost); assert.equal(cardRarity(card), rarity); }
for (const [role, expected] of [['triple_cut', 9], ['sweeping_blade', 5], ['blade_storm', 12], ['spiral_orb', 15], ['water_dance', 10], ['black_fist', 20], ['rubber_barrage', 16], ['quick_slash', 3], ['twin_fang', 8]]) { const card = { ...shopCards.find(c => c.role === role), id: role }; const next = resolveBattleCard({ ...newGame(), hand: [card], draw: [], discard: [], enemyHealth: 200, energy: 5 }, card); assert.equal(next.enemyHealth, 200 - expected, role); if (role === 'black_fist') assert.equal(next.weakTurns, 1); }
const shieldCard = { ...shopCards.find(c => c.role === 'ember_shield'), id: 'ember' }; assert.equal(resolveBattleCard({ ...newGame(), hand: [shieldCard], energy: 5 }, shieldCard).block, 15);
for (const role of ['focus', 'water_dance']) { const card = { ...shopCards.find(c => c.role === role), id: role }; const drawCard = { role: 'kick', value: 6, id: 'draw-test' }; const after = resolveBattleCard({ ...newGame(), hand: [card], draw: [drawCard], discard: [], enemyHealth: 100, energy: 5 }, card); assert(after.hand.some(c => c.id === 'draw-test'), role); }
const commonSaved = { ...newGame(), cards: [{ id: 'old-kick', role: 'kick', value: 20, level: 4 }, { id: 'old-slash', role: 'slash', value: 12, level: 2 }], hand: [{ id: 'old-kick', role: 'kick', value: 20, level: 4 }], draw: [], discard: [] }; const commonMigrated = migrateGame(commonSaved); assert.equal(commonMigrated.cards[0].value, 6); assert.equal(commonMigrated.cards[0].level, 1); assert.equal(commonMigrated.hand[0].value, 6); assert.equal(commonMigrated.cards[1].value, 12); assert.equal(commonMigrated.cards[1].level, 2);

assert.equal(upgradeValue({ role: 'focus', value: 1 }), 2); assert.equal(upgradeValue({ role: 'blade_storm', value: 3 }), 4); assert.equal(upgradeValue({ role: 'triple_cut', value: 3 }), 4); assert.equal(upgradeValue({ role: 'ember_shield', value: 15 }), 19); assert.equal(upgradeValue({ role: 'rubber_barrage', value: 4 }), 5); assert.equal(cardHits({ role: 'rubber_barrage', hits: 5 }), 5);
const upgradedBarrage = { role: 'rubber_barrage', value: 5, hits: 5, level: 2, id: 'up-barrage' }; assert.equal(resolveBattleCard({ ...newGame(), hand: [upgradedBarrage], enemyHealth: 100, energy: 3 }, upgradedBarrage).enemyHealth, 75);

// Relics cost gold only and retain ores when purchased.
const noOreRelicGame = { ...newGame(), gold: 500, bagCapacity: 10, backpack: [], blacksmith: { ...newGame().blacksmith, relicStock: ['blood_ring'] } };
const purchasedRing = buyBlacksmithGear(noOreRelicGame, 'blood_ring'); assert.equal(purchasedRing.gold, 170); assert.deepEqual(purchasedRing.backpack, ['gear:blood_ring']); assert.equal(relicStrength({ ...purchasedRing, equipment: ['blood_ring'] }, 'blood_ring'), 2);
const pendingEgg = { type: 'common', readyAt: 10000, id: 'pending' }; const eggFullGame = { ...newGame(), pets: [{}, {}, {}], petCapacity: 3 }; assert.match(hatchFailure(eggFullGame, pendingEgg, 0), /needs/); assert.match(hatchFailure(eggFullGame, pendingEgg, 10000), /capacity is full/); assert.equal(hatchFailure({ ...eggFullGame, pets: [] }, pendingEgg, 10000), '');
const xpReady = { ...newGame(), xp: 99, enemyAppearance: { type: 'spider', level: 1, area: 'field' } }; const leveledUp = awardVictory(xpReady); assert(leveledUp.level > xpReady.level); assert.equal(leveledUp.power, xpReady.power + leveledUp.level - xpReady.level); assert.equal(leveledUp.maxHealth, xpReady.maxHealth + 10 * (leveledUp.level - xpReady.level));
const savedPower = migrateGame({ ...newGame(4), powerProgressVersion: undefined, power: 1 }); assert.equal(savedPower.power, 4);
const makeBattleCard = role => ({ ...shopCards.find(card => card.role === role), id: role });
const decoy = makeBattleCard('decoy_log'); assert.equal(resolveBattleCard({ ...newGame(), hand: [decoy] }, decoy).block, 11);
const chain = makeBattleCard('judgement_chain'); const chainPlayed = resolveBattleCard({ ...newGame(), hand: [chain], enemyHealth: 100 }, chain); assert.equal(chainPlayed.enemyHealth, 95); assert.equal(chainPlayed.stunTurns, 2); let skip = resolveEnemyTurn({ ...chainPlayed, phase: 'enemy' }); assert.equal(skip.health, chainPlayed.health); assert.equal(skip.stunTurns, 1); skip = resolveEnemyTurn({ ...skip, phase: 'enemy' }); assert.equal(skip.health, chainPlayed.health); assert.equal(skip.stunTurns, 0);
const sand = makeBattleCard('sand_coffin'); const sandPlayed = resolveBattleCard({ ...newGame(), hand: [sand], enemyHealth: 100 }, sand); assert.equal(sandPlayed.enemyHealth, 88); assert.equal(sandPlayed.stunTurns, 1);
const palm = makeBattleCard('spark_palm'); const palmPlayed = resolveBattleCard({ ...newGame(), hand: [palm], enemyHealth: 100 }, palm); assert.equal(palmPlayed.enemyHealth, 93); assert.equal(palmPlayed.weakTurns, 1);
const gum = makeBattleCard('elastic_gum'), slashy = { ...makeBattleCard('quick_slash'), id: 'quick' }; let gumGame = resolveBattleCard({ ...newGame(), hand: [gum, slashy], enemyHealth: 100, energy: 5 }, gum); assert.equal(gumGame.elasticAttacks, 3); gumGame = resolveBattleCard(gumGame, slashy); assert.equal(gumGame.enemyHealth, 92); assert.equal(gumGame.elasticAttacks, 2);
const beast = makeBattleCard('beast_tails'); const beastDuplicate = { ...beast, id: 'another-beast' }; let beastGame = resolveBattleCard({ ...newGame(), hand: [beast, beastDuplicate], draw: [beastDuplicate], discard: [beastDuplicate], enemyHealth: 100, energy: 3 }, beast); assert(beastGame.beastUsed); assert.equal(beastGame.beastBlock, 1); for (const pile of ['hand', 'draw', 'discard']) assert(!beastGame[pile].some(card => card.role === 'beast_tails')); assert.equal(startPlayerTurn(beastGame).block, 1); assert(!migrateGame({ ...beastGame, draw: [beastDuplicate] }).draw.some(card => card.role === 'beast_tails'));
const onceShadow = makeBattleCard('shadow_duo'); const shadowPlayed = resolveBattleCard({ ...newGame(), hand: [onceShadow], draw: [onceShadow], energy: 3 }, onceShadow); assert(!shadowPlayed.draw.some(card => card.role === 'shadow_duo')); assert(!shadowPlayed.discard.some(card => card.role === 'shadow_duo'));

assert.equal(needsCardSaleConfirmation([{ role: "punch" }]), false); assert.equal(needsCardSaleConfirmation([{ role: "punch" }, { role: "slash" }]), true); assert.equal(needsCardSaleConfirmation([{ role: "spark" }]), true);

for (let i = 0; i < 100; i++) assert(rollMerchantStock().every(merchantCardAllowed)); assert(merchantCardAllowed({ role: 'black_fist' })); assert(merchantCardAllowed({ role: 'beast_tails' })); assert(merchantCardAllowed({ role: 'spark' })); assert.equal(restoreMerchantStock([{ role: 'black_fist' }, { role: 'spark' }]).length, 2);
const quickMinerGame = { ...newGame(), miner: { ...newGame().miner, recruited: true, ores: ['iron_ore'] }, miner2: { ...newGame().miner2, recruited: true, ores: ['copper_ore'] } };
const campPositions = { campMiner: { phase: 'waiting', x: 20 }, campMiner2: { phase: 'waiting', x: 23 } }; assert.equal(nearbyMinerWithOres({ game: quickMinerGame, scene: 'base', position: 22, ...campPositions }).key, 'miner2'); assert.equal(nearbyMinerWithOres({ game: quickMinerGame, scene: 'base', position: 60, ...campPositions }), null); assert.equal(nearbyMinerWithOres({ game: quickMinerGame, scene: 'cave', position: 51, caveMiners: { miner: { phase: 'working', x: 50 } } }).key, 'miner'); assert.equal(nearbyMinerWithOres({ game: quickMinerGame, scene: 'cave', position: 50, caveMiners: { miner: { phase: 'hidden', x: 50 } } }), null);

const oldSmith = { ...newGame(), blacksmith: { ...newGame().blacksmith, refreshAt: Date.now() + 300000 } }; assert(migrateGame(oldSmith).blacksmith.refreshAt <= Date.now() + 60000);

// Group combat keeps targets, effects, turn order, block and world rewards independent.
const foes = [0, 1, 2].map(id => ({ enemyAppearance: { id, name: `Foe ${id}`, type: id === 0 ? 'spider' : 'skeleton', level: 1, area: 'field' }, enemyHealth: 30, enemyMaxHealth: 30, enemyPower: 5, enemyMove: { name: 'Bite', damage: 5 + id, hits: 1 }, weakTurns: 0, stunTurns: 0, burn: [], poison: [], lightning: [], enemyHit: 0, enemyDamage: 0 }));
const groupBase = projectEnemy({ ...newGame(), battleEnemies: foes, targetEnemy: 0, enemyTurnIndex: 0, phase: 'player', energy: 10, worldAreas: { field: { roster: foes.map(foe => foe.enemyAppearance), defeatedUntil: {} } } }, foes[0]);
const chosen = selectBattleEnemy(groupBase, 1); assert.equal(chosen.enemyAppearance.id, 1); assert.equal(chosen.targetEnemy, 1);
const strikeGroup = { ...shopCards.find(c => c.role === 'quick_slash'), id: 'group-quick' }; const struckGroup = resolveBattleCard({ ...chosen, hand: [strikeGroup] }, strikeGroup); assert.deepEqual(struckGroup.battleEnemies.map(foe => foe.enemyHealth), [30, 27, 30]); assert.equal(struckGroup.energy, 10);
const sweepGroup = { ...shopCards.find(c => c.role === 'sweeping_blade'), id: 'group-sweep' }; const swept = resolveBattleCard({ ...groupBase, hand: [sweepGroup] }, sweepGroup); assert.deepEqual(swept.battleEnemies.map(foe => foe.enemyHealth), [25, 25, 25]); assert.equal(swept.energy, 9); assert.equal(swept.discard.length, groupBase.discard.length + 1);
const storm = { ...shopCards.find(c => c.role === 'blade_storm'), id: 'group-storm' };
const stormStart = { ...groupBase, hand: [storm, strikeGroup] };
const stormHits = prepareSettledHits({}, stormStart, storm);
const afterStorm = resolveBattleCard(stormStart, storm); assert.deepEqual(afterStorm.battleEnemies.map(foe => foe.enemyHealth), [18, 18, 18]);
assert.deepEqual(prepareSettledHits(stormHits, afterStorm, strikeGroup), stormHits);
const afterStormStrike = resolveBattleCard(afterStorm, strikeGroup); assert.deepEqual(afterStormStrike.battleEnemies.map(foe => foe.enemyHealth), [15, 18, 18]);
const blockAfterStorm = { role: 'blk', value: 5, id: 'after-storm-block' };
const afterStormBlock = resolveBattleCard({ ...afterStorm, hand: [blockAfterStorm] }, blockAfterStorm); assert.deepEqual(afterStormBlock.battleEnemies.map(foe => foe.enemyHealth), [18, 18, 18]);

const cloudCard = { ...shopCards.find(card => card.role === 'lightning_cloud'), id: 'group-cloud' };
const cloudStart = { ...groupBase, hand: [cloudCard, strikeGroup] };
const groupAfterCloud = resolveBattleCard(cloudStart, cloudCard);
const afterCloudStrike = resolveBattleCard(groupAfterCloud, strikeGroup);
assert.deepEqual(afterCloudStrike.battleEnemies.map(foe => foe.enemyHealth), [27, 30, 30]);
assert.equal(afterCloudStrike.battleEnemies[0].lightning.length, 1);
const targetedFrost = { ...shopCards.find(c => c.role === 'frost'), id: 'group-frost' }; const frostedGroup = resolveBattleCard({ ...chosen, hand: [targetedFrost] }, targetedFrost); assert.deepEqual(frostedGroup.battleEnemies.map(foe => foe.weakTurns), [0, 1, 0]);
let queueGame = projectEnemy({ ...groupBase, phase: 'enemy', enemyTurnIndex: 0, block: 8 }, foes[0]); queueGame = resolveEnemyTurn(queueGame); assert.equal(queueGame.health, 100); assert.equal(queueGame.block, 3); queueGame = advanceEnemyQueue(queueGame); assert.equal(queueGame.enemyTurnIndex, 1); assert.equal(queueGame.enemyAppearance.id, 1); queueGame = resolveEnemyTurn(queueGame); assert.equal(queueGame.health, 97); assert.equal(queueGame.block, 0); queueGame = advanceEnemyQueue(queueGame); assert.equal(queueGame.enemyTurnIndex, 2); queueGame = resolveEnemyTurn(queueGame); assert.equal(queueGame.health, 90); queueGame = advanceEnemyQueue(queueGame); assert.equal(queueGame.phase, 'drawing'); assert.equal(queueGame.block, 0);
// Each enemy strike resolves separately: damage-over-time ticks only once,
// and block and weak status last through the entire attack.
const twinEnemy = { ...foes[0], enemyMove: { name: 'Double Strike', damage: 10, hits: 2 }, poison: [{ value: 2, turns: 2 }], weakTurns: 1 };
let twinTurn = projectEnemy({ ...groupBase, battleEnemies: [twinEnemy, foes[1]], phase: 'enemy', enemyTurnIndex: 0, health: 100, block: 5 }, twinEnemy);
twinTurn = resolveEnemyTurn(twinTurn); assert.equal(twinTurn.health, 98); assert.equal(twinTurn.block, 0); assert.equal(twinTurn.phase, 'enemy'); assert.equal(twinTurn.enemyAttackStep, 1); assert.equal(twinTurn.enemyAttackLanded, 1); assert.equal(twinTurn.battleEnemies[0].enemyHealth, 28); assert.equal(twinTurn.battleEnemies[0].poison[0].turns, 1);
twinTurn = resolveEnemyTurn(twinTurn); assert.equal(twinTurn.health, 91); assert.equal(twinTurn.playerHit, 2); assert.equal(twinTurn.phase, 'impact'); assert.equal(twinTurn.enemyAttackLanded, 2); assert.equal(twinTurn.battleEnemies[0].enemyHealth, 28); assert.equal(twinTurn.battleEnemies[0].poison[0].turns, 1); assert.equal(twinTurn.battleEnemies[0].weakTurns, 0);
const afterTwin = advanceEnemyQueue(twinTurn); assert.equal(afterTwin.enemyAttackLanded, 0);
assert.equal(chestGoldReward({ skills: { gold: 3 } }, { gold: 100 }), 120);
assert.equal(awardChest({ gold: 7, skills: { gold: 3 }, questProgress: {}, eggs: [] }, { gold: 100 }).gold, 127);
const guardedChest = { x: 81, direction: 'right' };
const behindChest = [{ id: 1, x: 90, spawnX: 90 }];
assert.equal(enemiesGuarding(guardedChest, behindChest, 'tower'), 1);
assert.equal(enemiesGuarding(guardedChest, behindChest, 'field'), 0);
assert.equal(enemiesGuarding(guardedChest, [], 'tower'), 0);
const partialTower = { floor: 3, towerFloorVersion: 1, roster: [{ id: 1 }, { id: 2 }], defeatedUntil: { 1: 8640000000000000 } };
const revisitedTower = reenterTowerFloor(partialTower);
assert.equal(revisitedTower.floor, 3); assert.equal(visibleAreaEnemies(revisitedTower).length, 2);
assert.deepEqual(partialTower.defeatedUntil, { 1: 8640000000000000 });
const unlockedTower = createTowerFloor(3, 10); assert.equal(unlockedTower.floor, 3); assert.equal(unlockedTower.roster.length, 4); assert(unlockedTower.roster.every(enemy => enemy.level === 22)); assert(!towerFloorCleared(unlockedTower));
assert(towerFloorCleared({ ...unlockedTower, defeatedUntil: Object.fromEntries(unlockedTower.roster.map(enemy => [enemy.id, 8640000000000000])) }));
const poisonedFoes = foes.map((foe, i) => i === 0 ? { ...foe, enemyHealth: 2, poison: [{ value: 2, turns: 2 }] } : foe); let poisonGroup = resolveEnemyTurn(projectEnemy({ ...groupBase, battleEnemies: poisonedFoes, phase: 'enemy', enemyTurnIndex: 0, block: 8 }, poisonedFoes[0])); assert.equal(poisonGroup.battleEnemies[0].enemyHealth, 0); assert.equal(poisonGroup.block, 8); poisonGroup = advanceEnemyQueue(poisonGroup); assert.equal(poisonGroup.enemyTurnIndex, 1);
const almostDead = foes.map(foe => ({ ...foe, enemyHealth: 5 })); const victoryGroup = resolveBattleCard(projectEnemy({ ...groupBase, hand: [sweepGroup], battleEnemies: almostDead }, almostDead[0]), sweepGroup); assert.equal(victoryGroup.result, 'You win!'); assert.equal(Object.keys(victoryGroup.worldAreas.field.defeatedUntil).length, 3); assert.equal(victoryGroup.defeatCounts.spider, 1); assert.equal(victoryGroup.defeatCounts.skeleton, 2); assert(victoryGroup.reward.gained > 0 && victoryGroup.reward.gold > 0);
const petBattle = { ...groupBase, pets: [{ name: 'Companion', xp: 50 }], activePet: 0, battleEnemies: foes };
const petFightResult = awardGroupVictory(petBattle);
assert.equal(petFightResult.pets[0].xp, 50 + petFightResult.reward.gained, 'group fights grant pet XP once per victory');
const soloPetFight = awardVictory({ ...newGame(), pets: [{ name: 'Companion', xp: 20 }], activePet: 0 });
assert.equal(soloPetFight.pets[0].xp, 20 + soloPetFight.reward.gained);
const savedBattle = migrateGame(JSON.parse(JSON.stringify(struckGroup))); assert.equal(savedBattle.battleEnemies[1].enemyHealth, 27); assert.equal(savedBattle.targetEnemy, 1);
const selectSecondThenEnd = startShadowAttack({ ...chosen, shadowTurns: 0, shadowAttacks: [] }); assert.equal(selectSecondThenEnd.phase, 'enemy'); assert.equal(selectSecondThenEnd.enemyTurnIndex, 0); assert.equal(selectSecondThenEnd.enemyAppearance.id, 0);
const stunnedFoes = foes.map((foe, index) => index === 0 ? { ...foe, stunTurns: 1 } : foe); const stunnedGroup = resolveEnemyTurn(projectEnemy({ ...groupBase, battleEnemies: stunnedFoes, phase: 'enemy', block: 9 }, stunnedFoes[0])); assert.equal(stunnedGroup.health, 100); assert.equal(stunnedGroup.playerDamage, 0); assert.equal(stunnedGroup.block, 9); assert.equal(stunnedGroup.battleEnemies[0].stunTurns, 0);
const petFoes = foes.map((foe, index) => index === 1 ? { ...foe, enemyHealth: 2 } : foe); const petGroup = projectEnemy({ ...groupBase, pets: [{ name: 'Pip', attack: 4 }], activePet: 0, battleEnemies: petFoes, targetEnemy: 1 }, petFoes[1]); const petGroupHit = resolvePetAttack(startPetAttack(petGroup)); assert.equal(petGroupHit.battleEnemies[1].enemyHealth, 0); assert.notEqual(petGroupHit.result, 'You win!'); assert.equal(petGroupHit.phase, 'enemy'); assert.equal(petGroupHit.enemyTurnIndex, 0);
const shadowGroupBase = { ...groupBase, shadowTurns: 2, shadowAttacks: [], hand: [sweepGroup] }; let shadowGroup = resolveBattleCard(shadowGroupBase, sweepGroup); assert.deepEqual(shadowGroup.shadowAttacks.map(attack => attack.targetId), [0, 1, 2]); shadowGroup = startShadowAttack(shadowGroup); shadowGroup = resolveShadowAttack(shadowGroup); assert.deepEqual(shadowGroup.battleEnemies.map(foe => foe.enemyHealth), [20, 25, 25]); shadowGroup = resolveShadowAttack(shadowGroup); assert.deepEqual(shadowGroup.battleEnemies.map(foe => foe.enemyHealth), [20, 20, 25]);

// Opening tutorial advances on actions and splits the final advice into readable pages.
const tutorialGame = newGame(); const step = (tutorial, extra = {}) => getTutorialStep({ game: { ...tutorialGame, tutorial, ...extra.game }, scene: extra.scene || 'base', showDeck: !!extra.showDeck, menu: extra.menu || null, autosave: extra.autosave ?? true });
assert.equal(step({}).id, 'deck-open'); assert.equal(step({ deckOpened: true }, { showDeck: true }).id, 'deck-close'); assert.match(step({ deckOpened: true }, { showDeck: true }).message, /Close your deck/); assert.equal(step({ deckOpened: true, deckClosed: true }).id, 'merchant'); assert.equal(step({ deckOpened: true, deckClosed: true, merchant: true }).id, 'buy');
const boughtTutorial = { deckOpened: true, deckClosed: true, merchant: true, bought: true }; assert.equal(step(boughtTutorial, { menu: 'Merchant' }).id, 'shop-close'); assert.equal(step(boughtTutorial).id, 'explore'); assert.equal(step({ ...boughtTutorial, explored: true }, { scene: 'field' }).id, 'enemy'); assert.equal(step({ ...boughtTutorial, explored: true }, { scene: 'battle' }).id, 'play'); assert.equal(step({ ...boughtTutorial, explored: true, targetExplained: true }, { scene: 'battle' }).id, 'play');
const wonTutorial = { ...boughtTutorial, explored: true, played: true, won: true }; assert.equal(step(wonTutorial, { scene: 'battle', game: { result: 'You win!', rewardStage: 0, reward: {} } }).id, 'rewards'); assert.equal(step(wonTutorial, { scene: 'battle', game: { result: 'You win!', rewardStage: 1, reward: {} } }).id, 'return'); assert.equal(step(wonTutorial, { game: { health: 80, maxHealth: 100 } }).id, 'campfire'); assert.equal(step(wonTutorial, { game: { health: 100, maxHealth: 100 } }).id, 'save'); assert.match(step(wonTutorial, { game: { health: 100, maxHealth: 100 }, autosave: false }).message, /Timed autosaving is off/);
for (let i = 0; i < 4; i++) assert.equal(step({ ...wonTutorial, campfireIntroduced: true, saveGuideSeen: true, overviewStep: i }).id, `overview-${i}`); assert.equal(step({ ...wonTutorial, campfireIntroduced: true, saveGuideSeen: true, overviewSeen: true }), null);
const oldLocalStorage = globalThis.localStorage; globalThis.localStorage = { getItem: () => null }; assert.equal(autosaveEnabledByDefault(), true); globalThis.localStorage = { getItem: () => 'false' }; assert.equal(autosaveEnabledByDefault(), false); globalThis.localStorage = { getItem: () => 'true' }; assert.equal(autosaveEnabledByDefault(), true); if (oldLocalStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = oldLocalStorage;

// New quests rotate in after claims and track actual collected ores, chests and enemies.
for (const id of ['goblin', 'scorpion', 'chests', 'ores', 'enemies']) assert(questCatalog.some(quest => quest.id === id));
const questTestGame = { ...newGame(), gold: 10, quests: ['goblin', 'spider', 'skeleton'], questProgress: { goblin: 4 }, questClaimed: milestones, questRefreshAt: 9999999999999 }; const claimGoblin = claimQuestInGame(questTestGame, 'goblin'); assert.equal(claimGoblin.gold, 100); assert.equal(claimGoblin.questClaimed.goblin, true); assert.equal(claimGoblin.quests.length, 2); assert(!claimGoblin.quests.includes('goblin')); assert(claimGoblin.quests.includes('spider')); assert.strictEqual(claimQuestInGame(claimGoblin, 'goblin'), claimGoblin); assert.strictEqual(claimQuestInGame(questTestGame, 'scorpion'), questTestGame);
const oldQuestSave = migrateGame({ ...newGame(), quests: ['skeleton'], questClaimed: { skeleton: true } }); assert.deepEqual(oldQuestSave.quests, ['skeleton']); assert.equal(oldQuestSave.questClaimed.skeleton, true);
const oreQuestBase = { ...newGame(), bagCapacity: 2, backpack: ['junk:bent_coin'], miner: { ...newGame().miner, recruited: true, ores: ['iron_ore', 'copper_ore'] }, questProgress: { ores: 2 } }; const oreQuestAfter = collectMinerOres(oreQuestBase, 1000, 'miner'); assert.equal(oreQuestAfter.questProgress.ores, 3); assert.equal(oreQuestAfter.miner.ores.length, 1); assert.strictEqual(collectMinerOres(oreQuestAfter, 1000, 'miner'), oreQuestAfter);
const chestQuestAfter = awardChest({ ...newGame(), questProgress: { chests: 2 }, gold: 0 }, { gold: 12 }); assert.equal(chestQuestAfter.questProgress.chests, 3); assert.equal(chestQuestAfter.gold, 12);
const countFoe = awardVictory({ ...newGame(), questProgress: { enemies: 2 }, enemyAppearance: { type: 'goblin', level: 1, area: 'field' } }); assert.equal(countFoe.questProgress.enemies, 3); assert.equal(countFoe.questProgress.goblin, 1);

const guidedSelection = selectTutorialTarget({ ...groupBase, tutorial: {} }, 1); assert.equal(guidedSelection.targetEnemy, 1); assert.equal(guidedSelection.tutorial.targetExplained, true); const legacyTarget = selectTutorialTarget({ ...newGame(), tutorial: {}, phase: 'player', enemyHealth: 20 }, 0); assert.equal(legacyTarget.tutorial.targetExplained, true); const wrongPhase = { ...groupBase, tutorial: {}, phase: 'enemy' }; assert.strictEqual(selectTutorialTarget(wrongPhase, 1), wrongPhase);

// Level milestones are claimable exactly once; the rotating quests preserve earned rewards.
let milestonesGame = { ...newGame(), gold: 0 };
assert.deepEqual(activeQuests(milestonesGame).map(q => q.id), ['level_2', 'level_3', 'level_4']);
assert(activeQuests({ ...milestonesGame, tutorial: { renRockTalked: true } }).some(q => q.id === 'rock_clear'));
assert.strictEqual(claimQuestInGame(milestonesGame, 'level_2'), milestonesGame);
milestonesGame = claimQuestInGame({ ...milestonesGame, level: 3 }, 'level_2'); assert.equal(milestonesGame.gold, 100);
milestonesGame = claimQuestInGame({ ...milestonesGame, level: 4 }, 'level_3'); assert.equal(milestonesGame.gold, 300);
milestonesGame = claimQuestInGame({ ...milestonesGame, level: 5 }, 'level_4'); assert.equal(milestonesGame.gold, 550); assert.equal(milestonesGame.quests.length, 3); assert(milestonesGame.questRefreshAt > Date.now());
assert.strictEqual(claimQuestInGame(milestonesGame, 'level_4'), milestonesGame);
const rotating = { ...milestonesGame, quests: ['skeleton', 'spider', 'goblin'], questProgress: { skeleton: 5, spider: 2, goblin: 4 }, questBaselines: {}, questClaimed: milestones, questRefreshAt: 1000 };
assert.strictEqual(refreshQuests(rotating, 999), rotating);
const rotated = refreshQuests(rotating, 1000); assert(rotated.quests.includes('skeleton')); assert(rotated.quests.includes('goblin')); assert(!rotated.quests.includes('spider')); assert.equal(rotated.questRefreshAt, 301000);
const newQuest = rotated.quests.find(id => !['skeleton', 'goblin'].includes(id)); assert.equal(questProgressValue(rotated, questCatalog.find(q => q.id === newQuest)), 0);
const legacyQuest = migrateGame({ ...newGame(), level: 4, quests: ['spider'], questProgress: { spider: 7 }, questClaimed: {} }); assert.equal(legacyQuest.questProgress.spider, 7); assert.deepEqual(legacyQuest.quests, ['spider']);

assert.equal(step({ ...wonTutorial, overviewSeen: true }, { menu: 'Merchant' }), null);
assert.equal(step({ ...wonTutorial, overviewSeen: true }, { scene: 'field' }), null);
const caveTestRandom = Math.random; Math.random = () => 0; assert.equal(makeEnemyStats(1, 'goblin', 'field').enemyMaxHealth, Math.ceil(makeEnemyStats(1, 'goblin', 'tower').enemyMaxHealth / 2)); Math.random = caveTestRandom;

assert.equal(openingPlayerName('  '), 'bro'); assert.equal(openingPlayerName('  Anthony  '), 'Anthony'); assert.equal(openingPlayerName('a'.repeat(30)).length, 20);
const namedSave = migrateGame({ ...newGame(), character: { name: 'Anthony', skin: '#abcdef', hasShirt: false } }); assert.equal(namedSave.character.name, 'Anthony'); assert.equal(newGame(namedSave.level, namedSave.cards, namedSave.gold, namedSave.backpack, namedSave.crew, namedSave).character.name, 'Anthony');

assert.match(openingLines('Anthony')[0], /Anthony/); assert.match(openingLines('bro')[0], /bro/); assert.doesNotMatch(step({ deckOpened: true, deckClosed: true }).message, /merchant/i);

const oldEncounterRandom = Math.random; Math.random = () => .99;
assert.equal(encounterEnemyCount({ tutorial: {} }, 5), 1);
assert.equal(encounterEnemyCount({ tutorial: { battled: true } }, 5), 1);
assert.equal(encounterEnemyCount({ tutorial: { won: true } }, 5), 3);
assert.equal(encounterEnemyCount({ tutorial: { skipped: true } }, 5), 3);
assert.equal(encounterEnemyCount({ tutorial: { completed: true } }, 1), 1);
assert.equal(encounterEnemyCount({ tutorial: {} }, 0), 0); Math.random = oldEncounterRandom;

assert.equal(jumpArcHeight(0), 0); assert.equal(jumpArcHeight(.5), 90); assert(jumpArcHeight(.25) > 0 && jumpArcHeight(.25) < 90); assert(jumpArcHeight(1) < .001);

const giftedSlash = { ...shopCards.find(card => card.role === 'slash'), stockId: 'tutorial-slash' };
assert.equal(merchantCardPrice(giftedSlash, { tutorial: {} }), 0);
assert.equal(merchantCardPrice(giftedSlash, { tutorial: { bought: true } }), cardBuyPrice(giftedSlash));
assert.equal(merchantCardPrice({ ...giftedSlash, stockId: 'stock-1' }, { tutorial: {} }), cardBuyPrice(giftedSlash));
assert.equal(cardBuyPrice(giftedSlash), 40);
assert.deepEqual(removeMerchantStock(duplicateStock, giftedSlash), duplicateStock);

const noGold = { ...newGame(), gold: 0 }; const receivedSlash = purchaseMerchantCard(noGold, giftedSlash);
assert.equal(receivedSlash.gold, 0); assert.equal(receivedSlash.cards.length, noGold.cards.length + 1); assert.equal(receivedSlash.cards.at(-1).role, 'slash'); assert.equal(receivedSlash.tutorial.bought, true); assert.strictEqual(purchaseMerchantCard(receivedSlash, giftedSlash), receivedSlash);
const paidSlash = { ...giftedSlash, stockId: 'stock-1' }; assert.strictEqual(purchaseMerchantCard(noGold, paidSlash), noGold); const paidPurchase = purchaseMerchantCard({ ...noGold, gold: 50 }, paidSlash); assert.equal(paidPurchase.gold, 10); assert.equal(paidPurchase.questProgress.cards, 1);

const newRenGame = newGame(); assert.equal(renHasNews(newRenGame), false);
const renAfterTutorial = { ...newRenGame, level: 5, tutorial: { completed: true } }; assert.equal(renHasNews(renAfterTutorial), true);
assert.equal(renHasNews({ ...renAfterTutorial, tutorial: { completed: true, renRockTalked: true } }), false);
assert.equal(renHasNews({ ...renAfterTutorial, questProgress: { rock_clear: 1 } }), true);
assert.equal(renHasNews({ ...newRenGame, level: 5, tutorial: { skipped: true } }), true);
assert.deepEqual(activeQuests({ ...newGame(), quests: ['goblin'], questClaimed: milestones }).map(q => q.id), ['goblin']);
const rockMilestone = claimQuestInGame({ ...newGame(), gold: 0, tutorial: { renRockTalked: true }, questProgress: { rock_clear: 1 } }, 'rock_clear'); assert.equal(rockMilestone.gold, 500); assert.equal(rockMilestone.questClaimed.rock_clear, true);

const oldCave = { rosterVersion: 2, roster: Array.from({ length: 5 }, (_, id) => ({ id })), defeatedUntil: { 0: 10, 1: 10, 2: 10 } };
const trimmedCave = expandAreaRoster('cave', oldCave, 3); assert.equal(trimmedCave.roster.length, 3); assert.deepEqual(trimmedCave.roster.map(e => e.id), [0, 1, 3]); assert.deepEqual(trimmedCave.defeatedUntil, oldCave.defeatedUntil);
assert.strictEqual(expandAreaRoster('cave', oldCave, 3, true), oldCave);
const caveStatRandom = Math.random; Math.random = () => 0; const caveStats = makeEnemyStats(4, 'golem', 'cave'), plainStats = makeEnemyStats(4, 'golem', 'tower'); Math.random = caveStatRandom; assert.equal(caveStats.enemyMaxHealth, Math.ceil(plainStats.enemyMaxHealth * .75)); assert.equal(caveStats.enemyPower, Math.ceil(plainStats.enemyPower * .75));
assert.equal(renTips.length, 10); for (let last = 0; last < 10; last++) { assert.notEqual(pickRenTip(last, () => 0), last); assert.notEqual(pickRenTip(last, () => .999), last); }
const themeStorage = globalThis.localStorage; globalThis.localStorage = { getItem: () => null }; assert.equal(defaultTheme(), 'dark'); globalThis.localStorage = { getItem: () => 'light' }; assert.equal(defaultTheme(), 'light'); globalThis.localStorage = { getItem: () => 'unexpected' }; assert.equal(defaultTheme(), 'dark'); if (themeStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = themeStorage;

const throwingStorage = globalThis.localStorage; globalThis.localStorage = { getItem: () => { throw new Error('storage blocked'); } }; assert.equal(defaultTheme(), 'dark'); if (throwingStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = throwingStorage;

// Lily's story is offered after claiming the Rocky Pass quest and survives saves.
const lilyLead = { ...newGame(), tutorial: { completed: true, renRockTalked: true }, questClaimed: { rock_clear: true } };
assert.equal(renNewsKind(lilyLead), 'lily'); assert(!activeQuests(lilyLead).some(quest => quest.id === 'forest_clear'));
const lilyAccepted = { ...lilyLead, tutorial: { ...lilyLead.tutorial, renLilyTalked: true } };
assert.equal(renNewsKind(lilyAccepted), null); assert(activeQuests(lilyAccepted).some(quest => quest.id === 'forest_clear'));
const lastForestEnemy = { ...lilyAccepted, enemyAppearance: { id: 2, type: 'werewolf', level: 17, area: 'forest' }, worldAreas: { forest: { roster: [{ id: 0 }, { id: 1 }, { id: 2 }], defeatedUntil: { 0: 1, 1: 1 } } } };
const forestWin = awardVictory(lastForestEnemy); assert.equal(forestWin.questProgress.forest_clear, 1); assert.equal(forestCleared(forestWin), true);
assert.deepEqual(areaEnemiesForGame(forestWin, 'forest', forestWin.worldAreas.forest, Date.now() + 999999), []);
const savedForest = migrateGame(JSON.parse(JSON.stringify(forestWin))); assert.equal(forestCleared(savedForest), true); assert.equal(forestCleared(newGame(savedForest.level, savedForest.cards, savedForest.gold, savedForest.backpack, savedForest.crew, savedForest)), true);
const claimedLily = claimQuestInGame(forestWin, 'forest_clear'); assert.equal(claimedLily.questClaimed.forest_clear, true); assert(!activeQuests(claimedLily).some(quest => quest.id === 'forest_clear')); assert.equal(forestCleared(claimedLily), true);

const levelSegments = xpRewardSegments({ level: 3, reward: { oldLevel: 1, oldXp: 90, gained: 250 } });
assert.deepEqual(levelSegments.map(segment => [segment.level, segment.from, segment.to, segment.maximum, segment.leveled]), [[1, 90, 100, 100, true], [2, 0, 125, 125, true], [3, 0, 115, 150, false]]);
const noLevelSegments = xpRewardSegments({ level: 1, reward: { oldLevel: 1, oldXp: 10, gained: 20 } }); assert.equal(noLevelSegments[0].to, 30); assert.equal(noLevelSegments[0].leveled, false);

const twinTiming = { role: 'twin_fang', value: 8 }; assert.deepEqual(attackHitSchedule(twinTiming), [0, 600]); assert.equal(attackAnimationDuration(twinTiming), 1320);
const tripleTiming = { role: 'triple_cut', value: 3 }; assert.deepEqual(attackHitSchedule(tripleTiming), [0, 600, 1080]); assert.equal(attackAnimationDuration(tripleTiming), 1584);
const longTiming = { role: 'blade_storm', value: 20 }, longHits = attackHitSchedule(longTiming); assert.equal(longHits.length, 20); assert(longHits.every((time, index) => index === 0 || time > longHits[index - 1])); assert(attackAnimationDuration(longTiming) < 4000); assert(attackAnimationDuration(longTiming) > longHits.at(-1)); assert.equal(hitInterval(19, 20), 100);

// Power grants one damage for every five complete points, independently of gear.
const powerCard = { role: 'slash', value: 9 };
for (const [power, expected] of [[0, 9], [1, 9], [4, 9], [5, 10], [9, 10], [10, 11]]) {
  assert.equal(attackDamagePerHit({ ...newGame(), power }, powerCard), expected);
}
assert.equal(attackDamagePerHit({ ...newGame(), power: 4, equipment: ['relic'] }, powerCard), 12);
assert.equal(attackDamagePerHit({ ...newGame(), power: 10 }, { role: 'quick_slash', value: 3 }), 3);
// Multi-hit previews use the real attack formula and clamp at zero.
const previewGame = { ...newGame(), power: 3, skills: { attack: 1 }, focused: true, elasticAttacks: 1, elasticBonus: 2, targetEnemy: 1 };
const previewCard = { role: 'rock_sling', value: 2 }, previewEnemy = { enemyHealth: 30, enemyHit: 0 };
const perHit = attackDamagePerHit(previewGame, previewCard); assert.equal(perHit, 15);
assert.deepEqual(previewEnemyHit(previewGame, previewEnemy, previewCard, 1, 0), { health: 15, damage: 15, hit: 1 });
assert.deepEqual(previewEnemyHit(previewGame, previewEnemy, previewCard, 1, 1), { health: 0, damage: 15, hit: 2 }); assert.equal(previewEnemyHit(previewGame, previewEnemy, previewCard, 0, 0), null);
const areaCard = { role: 'blade_storm', value: 3 }; assert(previewEnemyHit(previewGame, previewEnemy, areaCard, 0, 0)); assert(previewEnemyHit(previewGame, previewEnemy, areaCard, 1, 1));
const overkill = previewEnemyHit({ ...previewGame, focused: false, elasticAttacks: 0, skills: {} }, { enemyHealth: 8, enemyHit: 0 }, previewCard, 1, 5); assert.deepEqual(overkill, { health: 0, damage: 2, hit: 2 });
// Collection history survives selling, miner equipment, and save migration.
const collectionStart = newGame(); assert(collectionStart.cards.every(card => knownCardRoles(collectionStart).includes(card.role)));
const discoveryGift = purchaseMerchantCard(collectionStart, { ...shopCards.find(card => card.role === 'slash'), stockId: 'tutorial-slash' });
const afterSelling = { ...discoveryGift, cards: discoveryGift.cards.filter(card => card.role !== 'slash'), draw: discoveryGift.draw.filter(card => card.role !== 'slash') }; assert(knownCardRoles(afterSelling).includes('slash'));
const reloadedCollection = migrateGame(JSON.parse(JSON.stringify(afterSelling))); assert(knownCardRoles(reloadedCollection).includes('slash'));
const specialMiner = { ...newGame(), miner: { ...newGame().miner, recruited: true, specialSlots: [{ id: 'owned-drill', role: 'drill' }] } }; assert(knownCardRoles(migrateGame(specialMiner)).includes('drill'));
const packDiscovery = addPackToGame({ ...newGame(), gold: 300 }, [{ id: 'new-card', role: 'lightning_cloud', value: 5 }], 'standard'); assert(knownCardRoles(packDiscovery).includes('lightning_cloud'));

// The Tower unlocks at level 10, is connected to the forest, and has no encounters.
assert.match(areaAccessMessage({ ...explorer, level: 10 }, 'tower'), /Ren/); assert.equal(areaAccessMessage({ ...explorer, level: 11, tutorial: { ...explorer.tutorial, renTowerTalked: true } }, 'tower'), '');
assert.equal(createEnemies('tower', 10).length, 3); assert(createEnemies('tower', 10).every(enemy => enemy.level === 20)); assert.deepEqual(createChests('tower'), []); assert.equal(areaEnemiesForGame(explorer, 'tower', { roster: [{ id: 1 }], defeatedUntil: {} }).length, 1);
assert.equal(claimedLily.gold, forestWin.gold + 500);
const rarityRanks = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 }; const sortedCollection = cardCollectionCatalog().map(card => rarityRanks[cardRarity(card)]); assert(sortedCollection.every((rank, i) => i === 0 || rank >= sortedCollection[i - 1]));
const towerRng = Math.random; Math.random = () => 0; const baselineStats = makeEnemyStats(10, 'golem', 'tower'); for (const area of ['desert', 'peaks', 'forest']) { const changedStats = makeEnemyStats(10, 'golem', area); assert.equal(changedStats.enemyMaxHealth, Math.ceil(baselineStats.enemyMaxHealth * .6)); assert.equal(changedStats.enemyMove.damage, Math.max(1, Math.round(baselineStats.enemyMove.damage * .6))); } Math.random = towerRng;

// Lily's farming economy, saved progress, and farmer-only cards.
assert.equal(xpNeeded(10), 475); assert.equal(xpNeeded(11), 594); assert.equal(xpNeeded(12), 743);
const freshFarm = { ...newGame(10), gold: 5000, tutorial: { lilyIntroduced: true, completed: true, renRockTalked: true, renLilyTalked: true, renTowerTalked: true }, questProgress: { forest_clear: 1 }, backpack: [], eggs: [], bagCapacity: 30 };
assert.equal(renNewsKind({ ...freshFarm, level: 11, tutorial: { ...freshFarm.tutorial, renTowerTalked: false } }), 'tower'); assert.equal(renNewsKind(freshFarm), null);
let farming = hireFarmer(freshFarm, 1000); assert.equal(farming.gold, 4900); assert.equal(farming.farmers.length, 1); assert.equal(farming.farmers[0].nextHarvestAt, 121000); assert.equal(farmerSlotCount(farming.farmers[0]), 1);
let firstHarvest = advanceFarmer(farming.farmers[0], 121000, () => .1); assert.deepEqual(firstHarvest.crops, ['wheat']); assert.equal(firstHarvest.nextHarvestAt, 241000);
let harvestGame = { ...farming, farmers: [firstHarvest] }; let collectedFarm = collectFarmerCrops(harvestGame, 0, 121000); assert.deepEqual(collectedFarm.backpack, ['crop:wheat']); assert.equal(sellCrops(collectedFarm).gold, collectedFarm.gold + 18);
assert.equal(migrateGame(JSON.parse(JSON.stringify(collectedFarm))).farmers.length, 1); assert.equal(newGame(collectedFarm.level, collectedFarm.cards, collectedFarm.gold, collectedFarm.backpack, collectedFarm.crew, collectedFarm).farmers.length, 1);
const farmerCards = [{ id: 'fc1', role: 'crate', level: 1 }, { id: 'fc2', role: 'sun_charm', level: 1 }, { id: 'fc3', role: 'compost', level: 1 }, { id: 'mine-card', role: 'drill', level: 1 }]; farming = { ...farming, specialCards: farmerCards };
assert.strictEqual(setFarmerSpecialCard(farming, 0, 1, 'fc2', 1000), farming); assert.strictEqual(setFarmerSpecialCard(farming, 0, 0, 'mine-card', 1000), farming);
let equippedFarm = setFarmerSpecialCard(farming, 0, 0, 'fc1', 1000); assert.equal(farmerCapacity(equippedFarm.farmers[0]), 15); assert(!equippedFarm.specialCards.some(card => card.id === 'fc1'));
equippedFarm = buyFarmerCardSlot(equippedFarm, 0); assert.equal(farmerSlotCount(equippedFarm.farmers[0]), 2); equippedFarm = setFarmerSpecialCard(equippedFarm, 0, 1, 'fc2', 1000); assert.equal(farmerMultiplier(equippedFarm.farmers[0]), 1.5); assert.equal(equippedFarm.farmers[0].nextHarvestAt, 81000);
equippedFarm = buyFarmerCardSlot(equippedFarm, 0); assert.equal(farmerSlotCount(equippedFarm.farmers[0]), 3); equippedFarm = setFarmerSpecialCard(equippedFarm, 0, 2, 'fc3', 1000); assert.equal(farmerYield(equippedFarm.farmers[0]), 2);
const doubled = advanceFarmer(equippedFarm.farmers[0], 81000, () => .1); assert.deepEqual(doubled.crops, ['wheat', 'wheat']);
let improvedFarm = upgradeSpecialCard(equippedFarm, 'fc1', 1000); assert.equal(farmerCapacity(improvedFarm.farmers[0]), 20); improvedFarm = upgradeSpecialCard(improvedFarm, 'fc2', 1000); assert(Math.abs(farmerMultiplier(improvedFarm.farmers[0]) - 1.55) < .00001); improvedFarm = upgradeSpecialCard(improvedFarm, 'fc3', 1000); assert.equal(farmerYield(improvedFarm.farmers[0]), 3); assert(knownCardRoles(improvedFarm).includes('compost'));
const removedCrate = setFarmerSpecialCard(improvedFarm, 0, 0, null, 1000); assert.equal(farmerCapacity(removedCrate.farmers[0]), 5); assert(removedCrate.specialCards.some(card => card.id === 'fc1'));
let wander = advanceFarmerMotion(null, 24, () => .5); wander = advanceFarmerMotion(wander, 24, () => .9); assert.equal(wander.moving, false); assert(wander.target > 24);

// Forest and future Tower enemies award 25% more base gold.
const areaGoldRandom = Math.random; Math.random = () => 0;
const forestReward = awardVictory({ ...newGame(10), enemyAppearance: { type: 'werewolf', level: 17, area: 'forest' } });
const towerReward = awardVictory({ ...newGame(10), enemyAppearance: { type: 'future', level: 10, area: 'tower' } });
Math.random = areaGoldRandom; assert.equal(forestReward.reward.gold, 75); assert.equal(towerReward.reward.gold, 80);
const removedSun = setFarmerSpecialCard(equippedFarm, 0, 1, null, 1000); assert.equal(removedSun.farmers[0].nextHarvestAt, 121000); assert.equal(farmerMultiplier(removedSun.farmers[0]), 1);
const nearlyFullFarmer = { ...equippedFarm.farmers[0], crops: Array(14).fill('wheat'), nextHarvestAt: 81000 }; assert.equal(advanceFarmer(nearlyFullFarmer, 81000, () => .1).crops.length, 15); assert.equal(advanceFarmer(nearlyFullFarmer, 81000, () => .1).nextHarvestAt, null);
const wrongWorker = { ...newGame(), specialCards: [{ id: 'wrong-crate', role: 'crate' }], miner: { ...newGame().miner, recruited: true, specialSlots: [] } }; assert.strictEqual(setMinerSpecialCard(wrongWorker, 'miner', 0, 'wrong-crate', 1000), wrongWorker);

const collectorFarm = { ...farming, gold: 600, farmers: [{ ...farming.farmers[0], crops: Array(5).fill('wheat'), nextHarvestAt: null }] };
const hiredCollector = hireCollector(collectorFarm, 1000);
assert.equal(hiredCollector.gold, 100);
const collectedByGus = advanceFarmWithCollector(hiredCollector, 1000, () => .1);
assert.equal(collectedByGus.gold, 190);
assert.equal(collectedByGus.farmers[0].crops.length, 0);
const offlineGus = advanceFarmWithCollector(collectedByGus, 601000, () => .1);
assert.equal(offlineGus.gold, 280);
assert.equal(offlineGus.collectorGold, 180);
assert.equal(offlineGus.farmers[0].crops.length, 0);
assert.equal(hireCollector(hiredCollector, 1000), hiredCollector);

const groupRewardRandom = Math.random;
Math.random = () => 0;
const groupEnemy = i => ({ enemyAppearance: { id: i, type: `foe${i}`, level: 1, area: 'field' }, enemyHealth: 0 });
for (const [count, expected] of [[1, 28], [2, 70], [3, 126]]) {
  const start = { ...newGame(), battleEnemies: Array.from({ length: count }, (_, i) => groupEnemy(i)) };
  const victory = awardGroupVictory(start);
  assert.equal(victory.reward.gold, expected);
  assert.equal(victory.gold, start.gold + expected);
}
Math.random = groupRewardRandom;

const trashGame = { ...newGame(), backpack: ['gear:iron_legs', 'junk:old_boot'], ownedGear: ['iron_legs'], equipment: [] };
const trashedGear = trashInventoryItem(trashGame, { kind: 'item', index: 0, entry: 'gear:iron_legs' });
assert.deepEqual(trashedGear.backpack, ['junk:old_boot']);
assert.deepEqual(trashedGear.ownedGear, []);
assert.equal(trashInventoryItem(trashGame, { kind: 'item', index: 0, entry: 'junk:old_boot' }), trashGame);
const equippedTrash = { ...trashGame, equipment: ['iron_legs'] };
assert.equal(trashInventoryItem(equippedTrash, { kind: 'item', index: 0, entry: 'gear:iron_legs' }), equippedTrash);

const minerCollectorGame = { ...newGame(), gold: 600, miner: { ...newMiner(), recruited: true, ores: Array(5).fill('copper_ore'), nextMineAt: null } };
const hiredAlice = hireMinerCollector(minerCollectorGame, 1000);
assert.equal(hiredAlice.gold, 100);
const aliceCollected = advanceMinersWithCollector(hiredAlice, 1000);
assert.equal(aliceCollected.gold, 175);
assert.equal(aliceCollected.minerCollectorGold, 75);
assert.equal(aliceCollected.miner.ores.length, 0);
assert(aliceCollected.miner.nextMineAt > 1000);
assert.equal(hireMinerCollector(hiredAlice, 1000), hiredAlice);

const unrelatedPet = { name: 'Pip', rarity: 'common', block: 6, instanceId: 'pip', xp: 300 };
const bredParent = { ...childPet, instanceId: 'child' };
assert.equal(canBreedTogether(bredParent, unrelatedPet), true);
const grandchild = { ...rollPet(breedEgg(bredParent, unrelatedPet, () => .1)), xp: 300 };
assert.equal(grandchild.block, Math.ceil((petPotentialTraits(bredParent).block + petPotentialTraits(unrelatedPet).block) * 1.06 - 1e-9));
assert.equal(petGeneration(grandchild), 2);
assert.equal(canBreedTogether(grandchild, bredParent), false);
assert.equal(canBreedTogether(grandchild, unrelatedPet), false);
const boostedBlock = rollPet(breedEgg({ ...parentA, attack: 0, block: 4 }, { ...parentB, block: 6 }, () => .1));
assert.equal(boostedBlock.block, Math.ceil((petPotentialTraits({ ...parentA, attack: 0, block: 4 }).block + petPotentialTraits({ ...parentB, block: 6 }).block) * 1.06 - 1e-9));
assert.equal(canBreedTogether({ ...bredParent, rarity: 'legendary' }, unrelatedPet), true);
assert.equal(breedEgg({ ...bredParent, rarity: 'legendary' }, unrelatedPet).type, 'legendary');
assert.match(hatchFailure({ ...eggFullGame, pets: [], gold: 9 }, pendingEgg, 0, true), /10 gold/);
assert.equal(hatchFailure({ ...eggFullGame, pets: [], gold: 100 }, pendingEgg, 0, true), '');
assert.match(hatchFailure({ ...eggFullGame, gold: 100 }, pendingEgg, 0, true), /capacity is full/);

assert.equal(makeEgg('common', 0).readyAt, 60000);
assert.equal(makeEgg('rare', 0).readyAt, 180000);
assert.equal(makeEgg('legendary', 0).readyAt, 300000);
assert.equal(makeEgg({ type: 'legendary', parents: [parentA, parentB] }, 0).readyAt, 495000);
assert.equal(earlyHatchCost({ readyAt: 300000 }, 0), 300);
assert.equal(earlyHatchCost({ readyAt: 300000 }, 299001), 0);
assert.equal(earlyHatchCost({ readyAt: 44000 }, 0), 40);
assert.equal(earlyHatchCost({ readyAt: 46000 }, 0), 50);
assert.equal(earlyHatchCost({ readyAt: 300000 }, 300000), 0);

assert.equal(rollEggPackType(() => .449), 'common');
assert.equal(rollEggPackType(() => .45), 'uncommon');
assert.equal(rollEggPackType(() => .70), 'rare');
assert.equal(rollEggPackType(() => .87), 'epic'); assert.equal(rollEggPackType(() => .96), 'legendary'); assert.equal(rollEggPackType(() => .99), 'mythical');
const traitParent = { ...parentA, heal: 2, stunChance: 10, weakenPercent: 5, turnGold: 1, drain: 3, energyChance: 10 };
const traitChild = rollPet(breedEgg(traitParent, parentB, () => .1));
for (const key of ['heal', 'stunChance', 'weakenPercent', 'turnGold', 'drain', 'energyChance']) assert.equal(traitChild[key], Math.min(['stunChance', 'energyChance', 'drawChance'].includes(key) ? 50 : Infinity, Math.ceil(petPotentialTraits(traitParent)[key] * 1.06)));
const chanceTestRandom = Math.random; Math.random = () => 0;
const traitGame = { ...newGame(), health: 50, gold: 20, energy: 3, pets: [{ heal: 2, turnGold: 1, energyChance: 100 }], activePet: 0, hand: [], draw: [] };
let traitTurn = startPlayerTurn(traitGame); assert.equal(traitTurn.health, 50); assert.equal(traitTurn.gold, 20); assert.equal(traitTurn.energy, 3);
traitTurn = finishPetBlock(traitTurn); assert.equal(traitTurn.health, 50 + petEffectiveTraits(traitGame.pets[0]).heal); assert.equal(traitTurn.gold, 20);
traitTurn = finishPetBlock(traitTurn); assert.equal(traitTurn.gold, 21); assert.equal(traitTurn.energy, 3);
traitTurn = finishPetBlock(traitTurn); assert.equal(traitTurn.energy, 4);
const cappedParty = { ...party, pets: partyPets.map(pet => ({ ...pet, xp: 600, weakenPercent: 50, attackPercent: 100, energyChance: 50 })) };
assert.equal(activePet(cappedParty).weakenPercent, 50); assert.equal(activePet(cappedParty).attackPercent, 100);
let cappedTurn = startPlayerTurn({ ...cappedParty, energy: 3, hand: [], draw: [] }); while (cappedTurn.phase === 'pet-block') cappedTurn = finishPetBlock(cappedTurn);
assert.equal(cappedTurn.energy, 4);
let cueTurn = startPlayerTurn({ ...traitGame, pets: [{ block: 4, heal: 2, turnGold: 1, energyChance: 100, drawChance: 100, weakenPercent: 5, attackPercent: 20 }] });
const cueOrder = []; while (cueTurn.phase === 'pet-block') { cueOrder.push(cueTurn.petCue.type); cueTurn = finishPetBlock(cueTurn); }
assert.deepEqual(cueOrder, ['block', 'heal', 'gold', 'energy', 'draw']);
const drainGame = { ...newGame(), phase: 'player', health: 50, enemyHealth: 20, pets: [{ drain: 3, stunChance: 100 }], activePet: 0 };
let drainResult = startPetAttack(drainGame); while (drainResult.phase === 'pet-attack') drainResult = resolvePetAttack(drainResult); assert.equal(drainResult.health, 50 + petEffectiveTraits(drainGame.pets[0]).drain); assert.equal(drainResult.enemyHealth, 20 - petEffectiveTraits(drainGame.pets[0]).drain); assert.equal(drainResult.stunTurns, 1); Math.random = chanceTestRandom;

const petTraitTestRandom = Math.random;
for (const [rarity, egg, rarityRoll, expectedBlock] of [['common', 'common', 0, 2], ['rare', 'rare', .31, 4], ['legendary', 'legendary', .5, 8], ['mythical', 'mythical', .5, 10]]) {
  let i = 0; Math.random = () => [rarityRoll, 0, .2][i++] ?? 0;
  const pet = rollPet(egg);
  assert.equal(pet.rarity, rarity); assert.equal(pet.block, expectedBlock);
  assert.equal(['attack','block','heal','stunChance','weakenPercent','turnGold','drain','energyChance','drawChance','xpPercent','attackPercent'].filter(key => pet[key] > 0).length, ['common','uncommon','rare','epic','legendary','mythical'].indexOf(egg) + 1);
}

for (const [egg, count] of [['common', 1], ['uncommon', 2], ['rare', 3], ['epic', 4], ['legendary', 5], ['mythical', 6]]) {
  Math.random = () => 0;
  const hatched = rollPet(egg);
  assert.equal(['attack', 'block', 'heal', 'stunChance', 'weakenPercent', 'turnGold', 'drain', 'energyChance', 'drawChance', 'xpPercent', 'attackPercent'].filter(key => hatched[key] > 0).length, count, `${egg} trait count`);
  assert.notEqual(petDisplayRarity(hatched), 'Unique');
}
const manyTraits = { attack: 1, block: 1, heal: 1, stunChance: 1, weakenPercent: 1, turnGold: 1, drain: 1 };
assert.equal(petDisplayRarity({ ...manyTraits, parents: ['A', 'B'], rarity: 'common' }), 'Unique');
assert.equal(petDisplayRarity({ ...manyTraits, rarity: 'common' }), 'common');
assert.equal(petDisplayRarity({ ...manyTraits, drain: 0, parents: ['A', 'B'], rarity: 'mythical' }), 'mythical');
const strongParent = { name: 'Strong', attack: 20, potentialBonus: 25, xp: 0, rarity: 'common', generation: 2 };
const otherParent = { name: 'Other', block: 5, potentialBonus: 20, xp: 0, rarity: 'common' };
const strongerEgg = breedEgg(strongParent, otherParent, () => .1);
const strongerChild = rollPet(strongerEgg);
assert.equal(strongerChild.generation, 3); assert.equal(strongerChild.breedBoost, 6);
assert.equal(petPotentialTraits(strongerChild).attack, Math.ceil(petPotentialTraits(strongParent).attack * 1.06));
assert.equal(petEffectiveTraits({ ...strongerChild, xp: 300 }).attack, petPotentialTraits(strongerChild).attack);
assert.equal(petEffectiveTraits(strongerChild).attack, Math.round(petPotentialTraits(strongerChild).attack * .5));
assert(petEffectiveTraits({ ...strongerChild, xp: 300 }).attack > petEffectiveTraits({ ...strongParent, xp: 300 }).attack);
Math.random = petTraitTestRandom;

const previousDeckRandom = Math.random; Math.random = () => 0;
const battleDeck = freshBattleDeck({ cards: [{ id: 'a' }, { id: 'b' }, { id: 'c' }], hand: [{ id: 'old' }], discard: [{ id: 'old' }] });
assert.deepEqual(battleDeck.hand, []); assert.deepEqual(battleDeck.discard, []);
assert.deepEqual(battleDeck.draw.map(card => card.id).sort(), ['a', 'b', 'c']);
assert.notDeepEqual(battleDeck.draw.map(card => card.id), ['a', 'b', 'c']);
Math.random = previousDeckRandom;

assert.equal(cardPackHasMythicalEgg(() => .0099), true);
assert.equal(cardPackHasMythicalEgg(() => .01), false);
const legendaryA = { name: 'Alpha', rarity: 'legendary', block: 8 };
const legendaryB = { name: 'Beta', rarity: 'legendary', attack: 8 };
const mythicChild = breedEgg(legendaryA, legendaryB, () => .05);
assert.equal(mythicChild.type, 'mythical');
assert.equal(mythicChild.offspring.block, Math.ceil(petPotentialTraits(legendaryA).block * 1.05));
assert.equal(mythicChild.offspring.attack, Math.ceil(petPotentialTraits(legendaryB).attack * 1.05));
assert.equal(['attack','block','heal','stunChance','weakenPercent','turnGold','drain','energyChance'].filter(key => mythicChild.offspring[key] > 0).length, 3);
assert.equal(breedEgg(legendaryA, legendaryB, () => .1).type, 'legendary');

const pendingEggGame = { ...newGame(), gold: 0, eggs: [{ id: 'a', type: 'common' }, { id: 'b', type: 'rare' }, { id: 'c', type: 'legendary' }, { id: 'old', type: 'mythical' }], pendingEggPack: ['a', 'b', 'c'] };
const pickedEggs = resolveEggPack(pendingEggGame, ['b']);
assert.deepEqual(pickedEggs.eggs.map(egg => egg.id), ['b', 'old']);
assert.equal(pickedEggs.gold, 220); assert.deepEqual(pickedEggs.pendingEggPack, []);

assert.equal(makeEgg('mythical', 1000).readyAt, 601000);
assert.equal(makeEgg({ type: 'mythical', parents: [parentA, parentB] }, 1000).readyAt, 991000);
const oldMythical = { ...newGame(), eggs: [{ type: 'mythical', id: 'egg-1000-1-abc', readyAt: 2701000, parents: [parentA, parentB] }] };
assert.equal(updateMythicalEggTimers(oldMythical, 2000).eggs[0].readyAt, 991000);
assert.equal(updateMythicalEggTimers(oldMythical, 902000).eggs[0].readyAt, 991000);

const highChancePet = { ...parentA, stunChance: 49, energyChance: 45 };
const cappedChild = breedEgg(highChancePet, { ...parentB, stunChance: 20, energyChance: 20 }, () => .1);
assert.equal(cappedChild.offspring.stunChance, 50); assert.equal(cappedChild.offspring.energyChance, 50);
const oldChanceSave = { ...newGame(), pets: [{ stunChance: 90, energyChance: 70, weakenPercent: 80 }], eggs: [{ type: 'rare', offspring: { stunChance: 70, energyChance: 60 } }] };
const cappedSave = capSavedPetChances(oldChanceSave); assert.equal(cappedSave.pets[0].stunChance, 50); assert.equal(cappedSave.pets[0].energyChance, 50); assert.equal(cappedSave.pets[0].weakenPercent, 80); assert.equal(cappedSave.eggs[0].offspring.stunChance, 50); assert.equal(capSavedPetChances(cappedSave), cappedSave);

const dynamiteMiner = { ...newMiner(), recruited: true, nextMineAt: 1000, specialSlots: [{ id: 'dyn', role: 'dynamite', level: 4 }] };
assert.equal(minerYield(dynamiteMiner), 5);
const dynamiteRandom = Math.random; Math.random = () => .2;
assert.equal(advanceMiner(dynamiteMiner, 1000).ores.length, 5);
assert.equal(advanceMiner({ ...dynamiteMiner, ores: ['copper_ore', 'iron_ore', 'gold_ore', 'iron_ore'] }, 1000).ores.length, 5);
Math.random = dynamiteRandom;
assert.equal(specialUpgradeCost({ role: 'dynamite', level: 4 }), null);
assert.equal(specialUpgradeCost({ role: 'compost', level: 4 }), null);
assert.equal(specialUpgradeCost({ role: 'drill', level: 11 }), null);
assert.equal(specialUpgradeCost({ role: 'sun_charm', level: 11 }), null);
assert.equal(minerDrillMultiplier({ specialSlots: [{ role: 'drill', level: 50 }] }), 2);
assert.equal(farmerMultiplier({ specialSlots: [{ role: 'sun_charm', level: 50 }] }), 2);
assert.equal(farmerYield({ specialSlots: [{ role: 'compost', level: 50 }] }), 5);
const maxDynamite = { ...newGame(), gold: 100000, specialCards: [{ id: 'max-dyn', role: 'dynamite', level: 4 }] };
assert.equal(upgradeSpecialCard(maxDynamite, 'max-dyn'), maxDynamite);

assert.equal(breedCost([{ rarity: 'common', attack: 2 }, { rarity: 'rare', block: 2, heal: 2 }]), 143);
const newTraitsRng = Math.random; Math.random = () => 0;
const drawTraitGame = { ...newGame(), pets: [{ drawChance: 25 }], activePet: 0, hand: [], discard: [], draw: Array.from({ length: 5 }, (_, i) => ({ id: `draw-${i}` })) };
let bonusDrawTurn = startPlayerTurn(drawTraitGame); while (bonusDrawTurn.phase === 'pet-block') bonusDrawTurn = finishPetBlock(bonusDrawTurn); assert.equal(bonusDrawTurn.hand.length, 4);
const silentPassivePet = { ...newGame(), pets: [{ attackPercent: 20, weakenPercent: 5, xpPercent: 10 }], activePet: 0, hand: [] };
const silentPassiveTurn = startPlayerTurn(silentPassivePet); assert.equal(silentPassiveTurn.phase, 'player'); assert.equal(silentPassiveTurn.petCue, null);
const attackTraitGame = { ...newGame(), power: 0, pets: [{ attackPercent: 20 }], activePet: 0 };
assert.equal(attackDamagePerHit(attackTraitGame, { role: 'quick_slash', value: 10 }), Math.ceil(10 * (1 + petEffectiveTraits(attackTraitGame.pets[0]).attackPercent / 100)));
const noPetXp = awardVictory({ ...newGame(), enemyAppearance: { type: 'spider', level: 1, area: 'field' } });
const petXp = awardVictory({ ...newGame(), pets: [{ xpPercent: 10 }], activePet: 0, enemyAppearance: { type: 'spider', level: 1, area: 'field' } });
assert.equal(petXp.reward.gained, Math.round(noPetXp.reward.gained * (1 + petEffectiveTraits({ xpPercent: 10 }).xpPercent / 100)));
Math.random = newTraitsRng;

const inheritanceRolls = [0.1, 0.1, 0.9];
const partialInheritance = breedEgg(parentA, parentB, () => inheritanceRolls.shift() ?? .9);
assert.equal(partialInheritance.offspring.attack, Math.ceil(petPotentialTraits(parentA).attack * 1.15));
assert.equal(partialInheritance.offspring.block, 0);
const noInheritance = breedEgg(parentA, parentB, () => .9);
const dudPet = rollPet(noInheritance);
assert.equal(isDudPet(dudPet), true); assert.equal(petDisplayRarity(dudPet), 'Dud');
assert.equal(petSalePrice(dudPet), 0); assert.equal(canBreedTogether(dudPet, parentA), false);
const eightyPercentEgg = breedEgg(parentA, parentB, () => .69);
assert.ok(rollPet(eightyPercentEgg).attack > 0 && rollPet(eightyPercentEgg).block > 0);
const eightyBoundaryEgg = breedEgg(parentA, parentB, () => .7);
assert.equal(isDudPet(rollPet(eightyBoundaryEgg)), true);
assert.equal(noInheritance.offspring.attack, 0); assert.equal(noInheritance.offspring.block, 0);
const matchingParentRolls = [.1, .1, .9];
const partialMatching = breedEgg(parentA, { ...parentB, attack: 4, block: 0 }, () => matchingParentRolls.shift() ?? .9);
assert.equal(partialMatching.offspring.attack, Math.ceil(petPotentialTraits(parentA).attack * 1.15));

assert.equal(petSalePrice({ rarity: 'rare', attack: 4 }), 60);
assert.equal(petSalePrice({ rarity: 'rare', attack: 4, heal: 3 }), 84);
assert.equal(petSalePrice({ rarity: 'rare', attack: 4, heal: 3, block: 4 }), 96);
const multiTraitSale = sellPetFromGame({ ...newGame(), gold: 0, pets: [{ rarity: 'rare', attack: 4, heal: 3 }], activePet: null }, 0);
assert.equal(multiTraitSale.gold, 84);

assert.equal(petCapacityUpgradeCost(3), 300); assert.equal(petCapacityUpgradeCost(4), 450); assert.equal(petCapacityUpgradeCost(5), 675);
assert.equal(rollSpecialStock().length, 4); assert.equal(new Set(rollSpecialStock()).size, 4);
assert.equal(createCardPack('standard', () => 0).length, 1); assert.equal(createCardPack('standard', () => .999).length, 3);
assert.equal(createCardPack('premium', () => 0).length, 3); assert.equal(createCardPack('premium', () => .999).length, 5);

const overfilledOldSave = migrateGame({ ...newGame(), bagCapacity: 30, backpack: Array(27).fill('junk:old_boot') });
assert.equal(overfilledOldSave.bagCapacity, 25); assert.equal(overfilledOldSave.backpack.length, 27);
const maxStorage = { ...newGame(), gold: 100, bagCapacity: 25 };
assert.equal(buyCapacityUpgrade(maxStorage, 'storage'), maxStorage);
assert.equal(buyCapacityUpgrade({ ...maxStorage, bagCapacity: 20 }, 'storage').bagCapacity, 25);

assert.equal(rollEggPackType(() => .449), 'common');
assert.equal(rollEggPackType(() => .45), 'uncommon');
assert.equal(rollEggPackType(() => .70), 'rare');
assert.equal(rollEggPackType(() => .87), 'epic');
assert.equal(rollEggPackType(() => .96), 'legendary');
assert.equal(rollEggPackType(() => .99), 'mythical');
for (const egg of eggCatalog) assert.equal(Object.values(egg.chances).reduce((sum, value) => sum + value, 0), 100);
assert.equal(makeEgg('uncommon', 0).readyAt, 120000); assert.equal(makeEgg('epic', 0).readyAt, 240000);
assert.equal(rollPairRarity('uncommon', 'uncommon', () => 0), 'uncommon');
assert.equal(rollPairRarity('epic', 'epic', () => .99), 'legendary');
assert.equal(rollPetTrait('common', ['attack', 'block'], () => 0), 'attack');
assert.equal(rollPetTrait('epic', ['attack', 'block'], () => .99), 'block');

const slotRng = value => { let i = 0; return () => i++ % 2 ? 0 : value; };
assert(rollMerchantStock(slotRng(.0009)).every(card => cardRarity(card) === 'legendary'));
assert(rollMerchantStock(slotRng(.001)).every(card => cardRarity(card) === 'epic'));
assert(rollMerchantStock(slotRng(.0509)).every(card => cardRarity(card) === 'epic'));
assert(rollMerchantStock(slotRng(.051)).every(card => ['common', 'uncommon', 'rare'].includes(cardRarity(card))));

assert.equal(eggInfo('common').price, 100); assert.equal(eggInfo('uncommon').price, 150); assert.equal(eggInfo('rare').price, 300); assert.equal(eggInfo('epic').price, 500); assert.equal(eggInfo('legendary').price, 1000);
assert.equal(eggSalePrice('common'), 20); assert.equal(eggSalePrice('legendary'), 200);
assert.equal(eggSalePrice({ type: 'rare', parents: [parentA, parentB], offspring: { attack: 2, block: 3 } }), 84);
assert.equal(PACKS.standard.price, 150); assert.equal(PACKS.premium.price, 300);

// Relic effects are reflected in gameplay, and incubation retains progress when changed.
const relicTest = { ...newGame(), equipment: ['amber', 'relic'] };
assert.equal(attackDamagePerHit(relicTest, { role: 'quick_slash', value: 8 }), 10);
const shieldTest = { ...newGame(), equipment: ['relic'], hand: [shieldCard], energy: 5 };
assert.equal(resolveBattleCard(shieldTest, shieldCard).block, 19);
assert.equal(attackDamagePerHit({ ...newGame(), health: 39, maxHealth: 100, equipment: ['widows_ring'] }, { role: 'quick_slash', value: 8 }), 12);
assert.equal(attackDamagePerHit({ ...newGame(), health: 40, maxHealth: 100, equipment: ['widows_ring'] }, { role: 'quick_slash', value: 8 }), 8);
assert.equal(petEnemyMultiplier({ ...newGame(), equipment: ['vest'] }), .75);
assert.equal(handLimit({ ...newGame(), equipment: ['scholars_deck'] }), 5);
assert.equal(startPlayerTurn({ ...newGame(), health: 40, maxHealth: 100, equipment: ['blood_ring'] }).health, 50);
assert.equal(petCollectionCapacity({ ...newGame(), petCapacity: 5, equipment: ['pet_satchel'] }), 8);
const maxPetCapacity = { ...newGame(), gold: 10000, petCapacity: 5 }; assert.strictEqual(buyCapacityUpgrade(maxPetCapacity, 'pet-capacity'), maxPetCapacity);
assert.equal(shopPrice({ ...newGame(), equipment: ['silk_purse'] }, 100), 80);
const clockEgg = { ...newGame(), equipment: ['warm_nest'], eggs: [{ type: 'common', readyAt: 91000, id: 'timer' }] };
const warmed = syncNestEggs(clockEgg, 1000); assert.equal(warmed.eggs[0].readyAt, 61000);
assert.strictEqual(syncNestEggs(warmed, 1000), warmed);
assert.equal(syncNestEggs({ ...warmed, equipment: [] }, 1000).eggs[0].readyAt, 91000);

// Each bred generation increases the existing mixed-egg incubation by another 10%.
assert.equal(makeEgg({ type: 'common', parents: [parentA, parentB] }, 0).readyAt, 99000);
assert.equal(makeEgg({ type: 'common', parents: [{ ...parentA, generation: 1 }, parentB] }, 0).readyAt, 108000);
assert.equal(makeEgg({ type: 'common', parents: [{ ...parentA, generation: 4 }, parentB] }, 0).readyAt, 135000);

// Inheritance measures successful rolls per parent, not the number of distinct traits.
assert.equal(eightyPercentEgg.inheritanceScore, 100);
assert.equal(partialInheritance.inheritanceScore, 50);
assert.equal(noInheritance.inheritanceScore, 0);
assert.equal(partialMatching.inheritanceScore, 50);
assert.equal(makeEgg(partialInheritance, 123).inheritanceScore, 50);
const lateCard = { id: 'late', role: 'slash', value: 9, level: 10 };
const preLateCard = { ...lateCard, level: 9 };
const originalCost = (10 + cardCost(lateCard) * 7 + lateCard.value * 1.4 + 9 * 12) * 1.25 * 1.2;
assert.equal(cardUpgradeCost(lateCard), Math.ceil(originalCost * 2.5 / 5) * 5);
assert(cardUpgradeCost(lateCard) > cardUpgradeCost(preLateCard) * 2);
assert.equal(cardUpgradeCost({ ...lateCard, level: 20 }), null);
assert.equal(specialUpgradeCost({ role: 'cart', level: 20 }), null);
assert(specialUpgradeCost({ role: 'cart', level: 10 }) > specialUpgradeCost({ role: 'cart', level: 9 }) * 2);

assert.equal(needsPackSaleConfirmation([{ role: 'punch' }, { role: 'slash' }, { role: 'spark' }, { role: 'black_fist' }]), false);
assert.equal(needsPackSaleConfirmation([{ role: 'punch' }, { role: 'shadow_duo' }]), true);

// Egg-pack decisions update only the chosen egg and remain safe to repeat or save.
const eggChoices = { ...newGame(), gold: 0, eggs: [{ id: 'a', type: 'common' }, { id: 'b', type: 'rare' }, { id: 'old', type: 'rare' }], pendingEggPack: ['a', 'b'] };
const keptEgg = resolveEggPackItem(eggChoices, 'a', 'collect');
assert.deepEqual(keptEgg.pendingEggPack, ['b']); assert.equal(keptEgg.eggs.length, 3); assert.equal(keptEgg.gold, 0);
assert.strictEqual(resolveEggPackItem(keptEgg, 'a', 'sell'), keptEgg);
const eggPackSold = resolveEggPackItem(keptEgg, 'b', 'sell');
assert.deepEqual(eggPackSold.eggs.map(egg => egg.id), ['a', 'old']); assert.equal(eggPackSold.gold, 60); assert.deepEqual(eggPackSold.pendingEggPack, []);
assert.strictEqual(resolveEggPackItem(eggPackSold, 'b', 'sell'), eggPackSold);
