import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (await readFile(`${root}/src/main.jsx`, 'utf8')).replace("createRoot(document.getElementById('root')).render(<App />);", 'export { advanceCampResidents, resolveEggPackItem, needsPackSaleConfirmation, shopPrice, petCollectionCapacity, syncNestEggs, petEnemyMultiplier, petGeneration, petPotentialTraits, petPotentialBonus, petEffectiveTraits, petAgeIndex, awardPetXp, refreshEggShop, purchaseEgg, purchaseEggPack, chestGoldReward, enemiesGuarding, isDudPet, petDisplayRarity, petAppearance, mixedPetAppearance, newGame, awardVictory, xpNeeded, drawBattleHand, canPlayBattleCard, eggCatalog, petCatalog, rollPet, createChests, updateChestArea, migrateGame, visibleAreaEnemies, newBlacksmith, cardLevel, cardUpgradeCost, breedEgg, eggInfo, sellPetFromGame, petSalePrice, petCapacityUpgradeCost, rollPetTrait, latestSavedGame, createEnemies, createTowerFloor, createTowerChestArea, towerFloorCleared, storageUsed, breedCost, relicStrength, gearCatalog, cardBuyPrice, merchantCardPrice, purchaseMerchantCard, breedPetsInGame, createCardPack, cardPackHasMythicalEgg, equipGearInGame, relicAssignments, moveGearToEquipment, moveToInventorySlot, progressUpdates, eggForPurchase, rollEggPackType, resolveEggPack, skillCost, hasAffordableSkill, showSkillNotice, acknowledgeSkillNotice, relicDescription, startPlayerTurn, finishPetBlock, endPlayerTurn, startPetAttack, landPetAttack, resolvePetAttack, handLimit, drawCards, freshBattleDeck, buyCapacityUpgrade, petSlotCount, equippedPetIndexes, equipPetInSlot, activePet, questReady, moveAreaEnemy, retiredCards, gearOres, forgePurchaseStatus, buyBlacksmithGear, areaAccessMessage, rollEnemyMove, planEnemyIntents, planEnemyStatuses, uniqueEnemyMoves, makeEnemyStats, defeatPlayer, createRun, createRockyRoom, completeRockyRescue, finishExpeditionBriefing, beginRockyLesson, practiceRockyLesson, finishHatch, createExpedition, createRouteRoom, createRouteChestArea, routeEnemyMultiplier, routeHealthMultiplier, routeGoldMultiplier, nextRouteRoom, routeExitReady, routeClearCount, restoreRunState, endedRunKey, resolveBattleCard, rollMerchantStock, restoreMerchantStock, removeMerchantStock, CARD_PACK_PRICE, cardCost, shopCards, cardRarity, rollPackCard, addPackToGame, resolveEnemyTurn, learnSkillInGame, nearTent, pairOdds, rollPairRarity, sellVendorItem, sellAllVendorItems, canBreedTogether, sellEggFromGame, eggSalePrice, makeEgg, eggReady, eggWait, capSavedPetChances, updateMythicalEggTimers, earlyHatchCost, eggName, cameraOffset, expandAreaRoster, isWorldArea, preloadAreaImage, PACKS, cardSellPrice, cardCollectionCatalog, knownCardRoles, attackDamagePerHit, previewEnemyHit, prepareSettledHits, startShadowAttack, resolveShadowAttack, upgradeValue, cardHits, hitInterval, attackHitsBeforeDefeat, attackHitSchedule, attackAnimationDuration, hatchFailure, resolvePackCards, packCardSalePrice, needsCardSaleConfirmation, merchantCardAllowed, selectBattleEnemy, advanceEnemyQueue, refreshGroupIntents, readEnemy, projectEnemy, getTutorialStep, encounterEnemyCount, jumpArcHeight, openingLines, defaultTheme, merchantTips, pickMerchantTip, cardRemovalCost, removeDeckCard, trashInventoryItem, awardGroupVictory, cropCatalog, openingPlayerName, autosaveEnabledByDefault, autosaveMilestoneState, isAutosaveMilestone, questCatalog, merchantHasNews, merchantNewsKind, refillQuestSlots, claimQuestInGame, activeQuests, refreshQuests, questProgressValue, awardChest, claimRoomChest, rollChestOre, rollChestCards, chooseChestCard, markCardsSeen, selectTutorialTarget };');
const result = await build({ stdin: { contents: source, resolveDir: `${root}/src`, sourcefile: 'test-entry.jsx', loader: 'jsx' }, bundle: true, write: false, platform: 'node', format: 'esm', loader: { '.css': 'empty' } });
const temp = path.join(tmpdir(), 'grimdraw-core-bundle.mjs');
await writeFile(temp, result.outputFiles[0].text);
const { advanceCampResidents, resolveEggPackItem, needsPackSaleConfirmation, shopPrice, petCollectionCapacity, syncNestEggs, petEnemyMultiplier, petGeneration, petPotentialTraits, petPotentialBonus, petEffectiveTraits, petAgeIndex, awardPetXp, refreshEggShop, purchaseEgg, purchaseEggPack, chestGoldReward, enemiesGuarding, isDudPet, petDisplayRarity, petAppearance, mixedPetAppearance, newGame, awardVictory, xpNeeded, drawBattleHand, canPlayBattleCard, eggCatalog, petCatalog, rollPet, createChests, updateChestArea, migrateGame, visibleAreaEnemies, newBlacksmith, cardLevel, cardUpgradeCost, breedEgg, eggInfo, sellPetFromGame, petSalePrice, petCapacityUpgradeCost, rollPetTrait, latestSavedGame, createEnemies, createTowerFloor, createTowerChestArea, towerFloorCleared, storageUsed, breedCost, relicStrength, gearCatalog, cardBuyPrice, merchantCardPrice, purchaseMerchantCard, breedPetsInGame, createCardPack, cardPackHasMythicalEgg, equipGearInGame, relicAssignments, moveGearToEquipment, moveToInventorySlot, progressUpdates, eggForPurchase, rollEggPackType, resolveEggPack, skillCost, hasAffordableSkill, showSkillNotice, acknowledgeSkillNotice, relicDescription, startPlayerTurn, finishPetBlock, endPlayerTurn, startPetAttack, landPetAttack, resolvePetAttack, handLimit, drawCards, freshBattleDeck, buyCapacityUpgrade, petSlotCount, equippedPetIndexes, equipPetInSlot, activePet, questReady, moveAreaEnemy, retiredCards, gearOres, forgePurchaseStatus, buyBlacksmithGear, areaAccessMessage, rollEnemyMove, planEnemyIntents, planEnemyStatuses, uniqueEnemyMoves, makeEnemyStats, defeatPlayer, createRun, createRockyRoom, completeRockyRescue, finishExpeditionBriefing, beginRockyLesson, practiceRockyLesson, finishHatch, createExpedition, createRouteRoom, createRouteChestArea, routeEnemyMultiplier, routeHealthMultiplier, routeGoldMultiplier, nextRouteRoom, routeExitReady, routeClearCount, restoreRunState, endedRunKey, resolveBattleCard, rollMerchantStock, restoreMerchantStock, removeMerchantStock, CARD_PACK_PRICE, cardCost, shopCards, cardRarity, rollPackCard, addPackToGame, resolveEnemyTurn, learnSkillInGame, nearTent, pairOdds, rollPairRarity, sellVendorItem, sellAllVendorItems, canBreedTogether, sellEggFromGame, eggSalePrice, makeEgg, eggReady, eggWait, capSavedPetChances, updateMythicalEggTimers, earlyHatchCost, eggName, cameraOffset, expandAreaRoster, isWorldArea, preloadAreaImage, PACKS, cardSellPrice, cardCollectionCatalog, knownCardRoles, attackDamagePerHit, previewEnemyHit, prepareSettledHits, startShadowAttack, resolveShadowAttack, upgradeValue, cardHits, hitInterval, attackHitsBeforeDefeat, attackHitSchedule, attackAnimationDuration, hatchFailure, resolvePackCards, packCardSalePrice, needsCardSaleConfirmation, merchantCardAllowed, selectBattleEnemy, advanceEnemyQueue, refreshGroupIntents, readEnemy, projectEnemy, getTutorialStep, encounterEnemyCount, jumpArcHeight, openingLines, defaultTheme, merchantTips, pickMerchantTip, cardRemovalCost, removeDeckCard, trashInventoryItem, awardGroupVictory, cropCatalog, openingPlayerName, autosaveEnabledByDefault, autosaveMilestoneState, isAutosaveMilestone, questCatalog, merchantHasNews, merchantNewsKind, refillQuestSlots, claimQuestInGame, activeQuests, refreshQuests, questProgressValue, awardChest, claimRoomChest, rollChestOre, rollChestCards, chooseChestCard, markCardsSeen, selectTutorialTarget } = await import(pathToFileURL(temp).href + '?run=' + Date.now());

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
  { backpack: ['junk:iron_ore'] },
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
let petCollectionCapacityGame = buyCapacityUpgrade({ ...newGame(), gold: 1000 }, 'pet-capacity'); assert.equal(petCollectionCapacityGame.petCapacity, 10); assert.equal(petCollectionCapacityGame.gold, 700); assert.equal(petCapacityUpgradeCost(petCollectionCapacityGame.petCapacity), 450);
petCollectionCapacityGame = buyCapacityUpgrade(petCollectionCapacityGame, 'pet-capacity');
assert.equal(petCollectionCapacityGame.petCapacity, 15);
assert.equal(petCollectionCapacityGame.gold, 250);
assert.strictEqual(buyCapacityUpgrade(petCollectionCapacityGame, 'pet-capacity'), petCollectionCapacityGame);
assert.equal(buyCapacityUpgrade({ ...petCollectionCapacityGame, gold: 1000 }, 'pet-capacity').petCapacity, 20);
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
assert.equal(win.level, 2); assert.equal(win.skillPoints, 0); assert.equal(win.questProgress.skeleton, 1); assert.equal(win.reward.gold, Math.round(56 * 1.1));
const next = newGame(win.level, win.cards, win.gold, win.backpack, win.crew, win);
assert.equal(next.skillPoints, 0); assert.equal(next.skills.gold, 1); assert.equal(next.questProgress.skeleton, 1);
assert.equal(game.petCapacity, 5);
assert.equal(migrateGame(game).petCapacity, 5);
for (const [previous, expected] of [[3, 5], [4, 10], [5, 15]]) {
  const migrated = migrateGame({ ...game, petCapacity: previous, petCapacityVersion: undefined });
  assert.equal(migrated.petCapacity, expected);
  assert.equal(migrateGame(JSON.parse(JSON.stringify(migrated))).petCapacity, expected);
  assert.equal(newGame(migrated.level, migrated.cards, migrated.gold, migrated.backpack, migrated.crew, migrated).petCapacity, expected);
}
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
assert.equal(first.reward.gold, 56);
const until = first.worldAreas.field.defeatedUntil[7];
assert.equal(visibleAreaEnemies(first.worldAreas.field, until - 1).length, 0);
assert.equal(visibleAreaEnemies(first.worldAreas.field, Number.MAX_SAFE_INTEGER).length, 0);
const repeat = awardVictory({ ...first, result: null, xp: 0 });
assert.equal(repeat.reward.gained, 48); assert.equal(repeat.reward.reduction, 5);
assert.equal(repeat.reward.gold, 56);
const reachedGoldFloor = awardVictory({ ...base, defeatCounts: { spider: 5 } });
const capped = awardVictory({ ...base, defeatCounts: { spider: 25 } });
assert.equal(capped.reward.gained, 26); assert.equal(capped.reward.reduction, 50);
assert.equal(reachedGoldFloor.reward.gold, 56);
assert.equal(capped.reward.gold, reachedGoldFloor.reward.gold);
Math.random = oldRandom;
const stock1 = newBlacksmith([], 1000), stock2 = newBlacksmith(stock1.lastOffered, 2000);
assert.equal(stock1.stock.length, 3); assert.equal(stock2.stock.length, 3);
assert(stock2.stock.every(id => !stock1.stock.includes(id)));
assert.equal(stock2.refreshAt, 62000);

const cooldown = { roster: [{ id: 1 }, { id: 2 }], defeatedUntil: { 1: 100, 2: 300 } };
assert.deepEqual(visibleAreaEnemies(cooldown, 200), []);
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
Math.random = () => .05; assert.equal(eggForPurchase('legendary'), 'mythical');
Math.random = () => .5; assert.equal(eggForPurchase('legendary'), 'legendary');
Math.random = oldRandom;
Math.random = () => .5;
const bossBase = { ...newGame(), enemyAppearance: { id: 0, type: 'scorpion', level: 8, area: 'desert' } };
const firstBoss = awardVictory(bossBase);
const repeatedBoss = awardVictory({ ...bossBase, defeatCounts: { scorpion: 1 } });
assert(firstBoss.reward.gained > repeatedBoss.reward.gained);
assert.equal(repeatedBoss.reward.reduction, 5);


Math.random = oldRandom;


const stone = { id: 1, type: 'golem', x: 50, direction: -1, moving: true };
assert.equal(moveAreaEnemy(stone, { area: 'cave', playerX: 49, closestId: 1, canChase: true }).x, 50);
assert.equal(moveAreaEnemy(stone, { area: 'cave', playerX: 49, closestId: 1, canChase: true }).moving, false);
const skeletonPatrol = moveAreaEnemy({ id: 3, type: 'skeleton', x: 50, direction: 1 }, { area: 'field', playerX: 90, closestId: 3, canChase: false });
const normalPatrol = moveAreaEnemy({ id: 3, type: 'goblin', x: 50, direction: 1 }, { area: 'field', playerX: 90, closestId: 3, canChase: false });
assert(skeletonPatrol.x - 50 > normalPatrol.x - 50);
const skeletonClose = moveAreaEnemy({ id: 3, type: 'skeleton', x: 50, direction: 1 }, { area: 'field', playerX: 50.1, closestId: 3, canChase: true });
assert.equal(skeletonClose.x, 50.1);
const rockling = { id: 2, type: 'rockling', x: 50, direction: 1 };
const facingAway = moveAreaEnemy(rockling, { area: 'cave', playerX: 45, closestId: 2, canChase: true });
assert(facingAway.x > rockling.x); assert.equal(facingAway.spotted, false);
const chasingLeft = moveAreaEnemy({ ...rockling, facing: 'left' }, { area: 'cave', playerX: 45, closestId: 2, canChase: true });
assert(chasingLeft.x < rockling.x); assert.equal(chasingLeft.facing, 'left'); assert.equal(chasingLeft.spotted, true);
const chasingRight = moveAreaEnemy(rockling, { area: 'cave', playerX: 55, closestId: 2, canChase: true });
assert(chasingRight.x > rockling.x); assert.equal(chasingRight.facing, 'right');
const lostSight = moveAreaEnemy(chasingRight, { area: 'cave', playerX: 45, closestId: 2, canChase: true });
assert.equal(lostSight.spotted, false);
const explorer = { ...newGame(5), route: createExpedition('peaks'), tutorial: { skipped: true } };
assert.equal(areaAccessMessage(explorer, 'peaks'), '');
assert.match(areaAccessMessage(explorer, 'desert'), /Clear the current room/);
assert.match(areaAccessMessage({ ...explorer, tutorial: {} }, 'peaks'), /rescue Pavel/);
assert.equal(areaAccessMessage({ ...explorer, tutorial: {} }, 'base'), '');
const signatureIds = new Set();
for (const [type, moves] of Object.entries(uniqueEnemyMoves)) {
  assert.equal(moves.length, 3, `${type} needs three attacks`);
  assert.equal(new Set(moves.map(move => move.name)).size, 3);
  for (const move of moves) { assert(!signatureIds.has(move.id)); signatureIds.add(move.id); assert(move.pixelAttack); assert(move.hits > 0); assert(move.factor > 0); }
  for (let index = 0; index < 3; index++) { Math.random = () => (index + .1) / 3; assert.equal(rollEnemyMove(10, type, 'field').id, moves[index].id); }
}
Math.random = () => 0;
for (const type of ['scorpion', 'mummy', 'sandworm']) {
  const attack = rollEnemyMove(10, type, 'desert');
  assert(uniqueEnemyMoves[type].some(move => move.id === attack.id)); assert.equal(attack.damage, Math.max(1, Math.round(Math.round(10 * attack.factor) * .6)));
  assert(uniqueEnemyMoves[type].some(move => move.id === makeEnemyStats(7, type, 'desert').enemyMove.id));
}
Math.random = () => .99;
for (const type of ['scorpion', 'mummy', 'sandworm']) {
  const attack = rollEnemyMove(10, type, 'desert');
  assert.equal(attack.id, uniqueEnemyMoves[type][2].id); assert(attack.hits >= 1); assert(attack.icon);
}
Math.random = () => 0;
const desertSaved = migrateGame({ ...newGame(), enemyPower: 10, enemyAppearance: { area: 'desert', type: 'scorpion' }, enemyMove: { id: 'claw', damage: 1, hits: 1 } });
assert(uniqueEnemyMoves.scorpion.some(move => move.id === desertSaved.enemyMove.id));
Math.random = oldRandom;
const desert = createEnemies('desert');
assert.deepEqual(new Set(desert.map(enemy => enemy.level)), new Set([7, 8, 10]));
assert.equal(createEnemies('peaks').find(enemy => enemy.type === 'yeti').elite, true);
assert.equal(createEnemies('forest').find(enemy => enemy.type === 'mossgolem').level, 20);
assert.equal(storageUsed({ backpack: ['health'], eggs: ['common', 'rare'] }), 3);
assert.equal(breedCost([parentA, parentB]), 132);
assert.equal(cardBuyPrice({ role: 'charge', value: 11 }), 35);
assert.equal(cardBuyPrice({ role: 'spark', value: 12 }), 50);
Math.random = () => .5;



const retiredSave = { ...newGame(), cards: [{ id: 'retired', role: 'parry', value: 80 }], hand: [{ id: 'retired', role: 'parry', value: 80 }], draw: [], discard: [] };
const migratedRetired = migrateGame(retiredSave);
assert.equal(migratedRetired.cards[0].role, 'punch'); assert.equal(migratedRetired.hand[0].role, 'punch'); assert.equal(migratedRetired.draw.length, 0);



Math.random = () => .2;   Math.random = () => .5;


Math.random = () => .8;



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


const parseWorkerTime = text => { const [minutes, seconds] = text.split(':').map(Number); return minutes * 60 + seconds; };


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
assert.equal(capacityGame.bagCapacity, 9);
assert.equal(storageUpgrade.bagCapacity, 12); assert.equal(storageUpgrade.gold, 960);
let expanded = storageUpgrade;
for (const capacity of [16, 20, 25]) {
  expanded = buyCapacityUpgrade(expanded, 'storage');
  assert.equal(expanded.bagCapacity, capacity);
}
assert.strictEqual(buyCapacityUpgrade(expanded, 'storage'), expanded);
assert.equal(migrateGame({ ...newGame(), bagCapacity: 10 }).bagCapacity, 9);
assert.equal(migrateGame({ ...newGame(), bagCapacity: 10, backpack: Array(10).fill('junk:old_boot') }).bagCapacity, 12);
const copperForTrash = { ...newGame(), ownedGear: ['copper_chest'], equipment: ['copper_chest'] };
const trashedCopper = trashInventoryItem(copperForTrash, { kind: 'equipped', id: 'copper_chest' });
assert.deepEqual(trashedCopper.equipment, []);
assert.deepEqual(trashedCopper.ownedGear, []);
assert.strictEqual(trashInventoryItem(trashedCopper, { kind: 'equipped', id: 'copper_chest' }), trashedCopper);
const petSlotUpgrade = buyCapacityUpgrade(capacityGame, 'pet'); assert.equal(petSlotUpgrade.petSlots, 2); assert.equal(petSlotUpgrade.gold, 700);
const thirdPetSlot = buyCapacityUpgrade(petSlotUpgrade, 'pet'); assert.equal(thirdPetSlot.petSlots, 3); assert.equal(thirdPetSlot.gold, 200); assert.strictEqual(buyCapacityUpgrade(thirdPetSlot, 'pet'), thirdPetSlot);
assert.strictEqual(buyCapacityUpgrade({ ...capacityGame, gold: 299 }, 'pet').petSlots, 1);
const relicUpgrade = buyCapacityUpgrade(capacityGame, 'relic');
assert.equal(relicUpgrade.relicSlots, 2); assert.equal(relicUpgrade.gold, 700);
const thirdRelic = buyCapacityUpgrade(relicUpgrade, 'relic');
assert.equal(thirdRelic.relicSlots, 3); assert.equal(thirdRelic.gold, 200);
assert.strictEqual(buyCapacityUpgrade(thirdRelic, 'relic'), thirdRelic);
assert.strictEqual(buyCapacityUpgrade({ ...capacityGame, gold: 0 }, 'storage').bagCapacity, capacityGame.bagCapacity);


Math.random = oldRandom;
for (let i = 0; i < 50; i++) { const chests = createChests('field'); assert(chests.length <= 3); assert(chests.every(chest => chest.x >= 18 && chest.x <= 86)); const pet = rollPet('common'); assert(petCatalog.some(p => p.id === pet.id)); }
console.log('Core progression checks passed: pet tiers and weights, level points, quest progress, gold bonus, save migration and chest bounds.');

// Defeat ends the run and freezes the stats. Older snapshots of the same run open the report.
const beforeDefeat = { ...createRun(false), level: 4, gold: 103, health: 0, enemyAppearance: { area: 'tower', towerFloor: 4 }, worldAreas: { field: {}, tower: { floor: 4 } }, questProgress: { enemies: 8, chests: 2 }, questClaimed: { level_2: true } };
const defeated = defeatPlayer(beforeDefeat);
assert.equal(defeated.result, 'You lost!');
assert.equal(defeated.phase, 'finished');
assert.equal(defeated.health, 0);
assert.deepEqual(defeated.deathReport, { level: 4, gold: 103, enemies: 8, chests: 2, quests: 1, area: 'The Tower', areas: 2, rooms: 0, towerFloor: 4 });
assert.strictEqual(defeatPlayer(defeated), defeated);
const endedRunStorage = new Map([[endedRunKey(beforeDefeat.runId), JSON.stringify(defeated.deathReport)]]);
const fakeRunStorage = { getItem: key => endedRunStorage.get(key) ?? null };
const earlierRun = { scene: 'base', game: createRun(false) };
earlierRun.game.runId = beforeDefeat.runId;
const endedReload = restoreRunState(earlierRun, fakeRunStorage).game;
assert.equal(endedReload.result, 'You lost!');
assert.deepEqual(endedReload.deathReport, defeated.deathReport);
assert.equal(restoreRunState({ scene: 'base', game: createRun(false) }, fakeRunStorage).game.result, null);
assert.equal(restoreRunState({ scene: 'battle', game: { ...beforeDefeat, result: null } }, fakeRunStorage).game.result, 'You lost!');
const guidedStart = createRun(false);
const skippedStart = createRun(true);
assert.equal(guidedStart.level, 1);
assert.equal(skippedStart.level, 5);
assert.deepEqual(skippedStart.introducedNpcs, { Merchant: true, Upgrade: true, Blacksmith: true, Pets: true });

assert.equal(skippedStart.farmers, undefined);
assert.deepEqual(activeQuests(skippedStart), []);
assert.equal(activeQuests(guidedStart).length, 0);
assert.equal(skippedStart.cards.find(card => card.role === 'slash').level, 2);
assert(skippedStart.backpack.includes('gear:copper_chest'));
assert.equal(skippedStart.eggs[0].type, 'rare');
assert(eggReady(skippedStart.eggs[0]));
assert.equal(merchantHasNews(skippedStart), false);
assert.match(areaAccessMessage(skippedStart, 'cave'), /closed/);
assert.equal(areaAccessMessage(skippedStart, skippedStart.route.order[0]), '');
assert.match(areaAccessMessage(guidedStart, guidedStart.route.order[0]), /level 5/);
assert.deepEqual(Object.keys(guidedStart.introducedNpcs), ['Merchant']);
const tutorialSlash = { ...shopCards[0], stockId: 'tutorial-slash' };
let rescueRun = { ...purchaseMerchantCard(guidedStart, tutorialSlash), tutorial: { ...guidedStart.tutorial, bought: true, rescueBriefed: true }, worldAreas: { cave: createRockyRoom(1) } };
assert.equal(areaAccessMessage(rescueRun, 'cave'), '');
for (const [i, npc] of ['Upgrade', 'Blacksmith', 'Pets'].entries()) {
  const n = i + 1;
  const room = rescueRun.worldAreas.cave;
  assert.equal(room.tutorialRoom, n);
  assert.equal(room.roster.length, [1, 2, 1][i]);
  assert.strictEqual(completeRockyRescue(rescueRun, n), rescueRun);
  for (const enemy of room.roster) {
    assert.equal(enemy.level, n === 3 ? 2 : 1);
    assert(n === 3 ? enemy.health === 20 : enemy.health >= 10 && enemy.health <= 15);
    const afterFight = awardVictory({ ...rescueRun, enemyAppearance: { ...enemy, area: 'cave' } });
    assert.equal(afterFight.gold - rescueRun.gold, 56);
    rescueRun = afterFight;
  }
  assert.strictEqual(completeRockyRescue(rescueRun, n), rescueRun);
  const lesson = beginRockyLesson(rescueRun, n);
  assert.equal(lesson.tutorial.rescueLesson, 'practice');
  assert.strictEqual(beginRockyLesson(lesson, n), lesson);
  if (n === 3) {
    const [egg] = lesson.eggs;
    assert.equal(egg.type, 'rare');
    assert(eggReady(egg));
    rescueRun = finishHatch(lesson, 0, egg, rollPet(egg), Date.now());
    assert.equal(rescueRun.pets.length, 1);
    assert.equal(rescueRun.gold, lesson.gold);
  } else {
    rescueRun = practiceRockyLesson(lesson);
    if (n === 1) assert.equal(rescueRun.cards.find(card => card.role === 'slash').level, 2);
    else assert(rescueRun.backpack.includes('gear:copper_chest'));
    assert.equal(rescueRun.gold, lesson.gold);
  }
  const before = rescueRun;
  rescueRun = completeRockyRescue(rescueRun, n);
  assert.equal(rescueRun.introducedNpcs[npc], true);
  assert.equal(rescueRun.gold - before.gold, [75, 100, 125][i]);
  assert.strictEqual(completeRockyRescue(rescueRun, n), rescueRun);
  if (n < 3) assert.match(areaAccessMessage(rescueRun, rescueRun.route.order[0]), /level 5/);
}
assert.equal(rescueRun.gold, skippedStart.gold);
assert.equal(rescueRun.level, 5);
assert.equal(rescueRun.tutorial.briefingPending, true);
assert.match(areaAccessMessage(rescueRun, rescueRun.route.order[0]), /Talk to Pavel/);
rescueRun = finishExpeditionBriefing(rescueRun);
assert.equal(rescueRun.tutorial.completed, true);
assert.equal(rescueRun.tutorial.riftKey, true);
assert.match(areaAccessMessage(rescueRun, 'cave'), /closed/);
assert.equal(areaAccessMessage(rescueRun, rescueRun.route.order[0]), '');
const retiredWorkerSave = migrateGame({ ...newGame(7), miner: { recruited: true }, specialCards: [{ role: 'drill' }], pendingPack: [{ role: 'drill', kind: 'special' }] });
assert.equal(retiredWorkerSave.miner, undefined);
assert.equal(retiredWorkerSave.specialCards, undefined);
assert.deepEqual(retiredWorkerSave.pendingPack, []);
assert.deepEqual(retiredWorkerSave.introducedNpcs, skippedStart.introducedNpcs);

assert.equal(newGame(6, skippedStart.cards, skippedStart.gold, [], [], skippedStart).runId, skippedStart.runId);

const starting = newGame();
assert.deepEqual(starting.cards.map(card => card.role), ['blk', 'blk', 'blk', 'blk', 'jab', 'charge', 'nick', 'punch', 'kick']);
assert(retiredCards.has('stomp')); assert(!migrateGame({ ...starting, cards: [...starting.cards, { id: 'old-stomp', role: 'stomp', value: 7 }] }).cards.some(card => card.role === 'stomp'));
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
assert.equal(cardRarity(commonPackCard), 'common');
assert.equal(cardRarity(uncommonPackCard), 'uncommon');
assert.equal(cardRarity(rarePackCard), 'rare');
assert.equal(rollPackCard(3, sequence([.1, .01, 0])).kind, undefined);
const packBase = { ...createRun(true), gold: 150 };
const addedPack = addPackToGame(packBase, [commonPackCard, rarePackCard]);
assert.equal(addedPack.gold, 0);
assert.equal(addedPack.pendingPack.length, 2);
assert(!addedPack.cards.some(card => card.id === commonPackCard.id));
const collectedPack = resolvePackCards(addedPack, [commonPackCard.id, rarePackCard.id], 'collect');
assert(collectedPack.cards.some(card => card.id === rarePackCard.id));
assert.equal(collectedPack.pendingPack.length, 0);
assert.strictEqual(resolvePackCards(collectedPack, [commonPackCard.id], 'collect'), collectedPack);
const soldPack = resolvePackCards(addedPack, [commonPackCard.id, rarePackCard.id], 'sell');
assert.equal(soldPack.gold, packCardSalePrice(commonPackCard) + packCardSalePrice(rarePackCard));
assert.equal(soldPack.pendingPack.length, 0);
assert.strictEqual(addPackToGame(addedPack, [commonPackCard]), addedPack);
assert.equal(migrateGame(addedPack).pendingPack.length, 2);
assert.equal(addPackToGame({ ...packBase, gold: 89 }, [rarePackCard]).gold, 89);
const blockedPack = { ...createRun(false), gold: 1000 };
assert.strictEqual(addPackToGame(blockedPack, [commonPackCard]), blockedPack);
const blockCard = { id: 'block-test', role: 'blk', value: 7 };
const blockBase = { ...newGame(), equipment: [], hand: [blockCard], block: 0, energy: 3 };
assert.equal(resolveBattleCard(blockBase, blockCard).block, 14);
assert.equal(resolveBattleCard({ ...blockBase, equipment: ['chest'] }, blockCard).block, 14);
assert.equal(resolveBattleCard({ ...blockBase, block: 4 }, blockCard).block, 18);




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





const upgradedFrost = { id: 'frost-up', role: 'frost', value: 7, level: 2 };
const frostAfterUpgrade = resolveBattleCard({ ...newGame(), hand: [upgradedFrost], enemyHealth: 50 }, upgradedFrost); assert.equal(frostAfterUpgrade.enemyHealth, 43); assert.equal(frostAfterUpgrade.weakTurns, 1);
assert.equal(newGame().cards.filter(card => card.role === 'blk').every(card => card.value === 5), true);
const legacyCardSave = { ...newGame(), cardBalanceVersion: undefined, cards: [{ id: 'old-frost', role: 'frost', value: 4, level: 2 }, { id: 'old-block', role: 'blk', value: 9, level: 2 }], hand: [], draw: [], discard: [] };
const migratedCards = migrateGame(legacyCardSave); assert.equal(migratedCards.cards[0].value, 7); assert.equal(migratedCards.cards[1].value, 5); assert.equal(migratedCards.cards[1].level, 1); assert.deepEqual(migrateGame(migratedCards).cards, migratedCards.cards);
const noChests = createChests('field', () => .5, 3); assert.equal(noChests.length, 0); assert.deepEqual(createChests('cave', () => 0, 3), []); const rareChests = createChests('field', () => .005, 3); assert.equal(rareChests.length, 3); assert(rareChests.every(chest => chest.rare)); const normalChests = createChests('field', () => .03, 2); assert.equal(normalChests.length, 2); assert(normalChests.every(chest => !chest.rare)); const pendingChestArea = { capacity: 2, chests: [], nextRollAt: 600000 }; assert.equal(updateChestArea('field', pendingChestArea, 599999, () => .03).chests.length, 0); const spawnedChestArea = updateChestArea('field', pendingChestArea, 600000, () => .03); assert.equal(spawnedChestArea.chests.length, 2); assert.equal(updateChestArea('field', spawnedChestArea, 1200000, () => .03).chests.length, 2);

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
assert.equal(partyDraw.petExtraHand, 1); assert.equal(partyDraw.hand.length, 5);
const secondOnly = equipPetInSlot(party, 0, null); assert.deepEqual(equippedPetIndexes(secondOnly), [null, 1, 2]); assert.equal(activePet(secondOnly).block, petEffectiveTraits(partyPets[1]).block);
const restoredParty = migrateGame(JSON.parse(JSON.stringify(party))); assert.deepEqual(equippedPetIndexes(restoredParty), [0, 1, 2]);
const soldParty = sellPetFromGame(party, 1); assert.deepEqual(equippedPetIndexes(soldParty), [0, null, 1]);
const combatStart = { ...newGame(), pets: [bothPet], activePet: 0, enemyHealth: 20, health: 100, block: 0, hand: [], enemyMove: { damage: 5, hits: 1 } };
const beforeCards = startPlayerTurn(combatStart); assert.equal(beforeCards.phase, 'pet-block'); assert.equal(beforeCards.block, 0); assert.equal(beforeCards.hand.length, 0); assert.equal(beforeCards.petCue.block, petEffectiveTraits(bothPet).block);
const playerTurn = finishPetBlock(beforeCards); assert.equal(playerTurn.phase, 'player'); assert.equal(playerTurn.hand.length, 4); assert.equal(playerTurn.petCue, null);
const petAttackTurn = startPetAttack({ ...playerTurn, hand: [] }); assert.equal(petAttackTurn.phase, 'pet-attack'); assert.equal(petAttackTurn.enemyHealth, 20); assert.equal(petAttackTurn.petCue.attack, petEffectiveTraits(bothPet).attack);
const enemyTurn = resolvePetAttack(petAttackTurn); assert.equal(enemyTurn.phase, 'enemy'); assert.equal(enemyTurn.enemyHealth, 20 - petEffectiveTraits(bothPet).attack);
const afterEnemy = resolveEnemyTurn(enemyTurn); assert.equal(afterEnemy.health, 100 - Math.max(0, 5 - petEffectiveTraits(bothPet).block)); assert.equal(afterEnemy.block, 0); assert.equal(afterEnemy.enemyHealth, 20 - petEffectiveTraits(bothPet).attack);
const lethalPet = resolvePetAttack(startPetAttack({ ...playerTurn, enemyHealth: petEffectiveTraits(bothPet).attack })); assert.equal(lethalPet.phase, 'pet-victory'); assert.equal(lethalPet.enemyHealth, 0); assert.equal(lethalPet.result, null);
const attackOnly = startPlayerTurn({ ...combatStart, pets: [{ attack: 4 }] }); assert.equal(attackOnly.phase, 'player'); assert.equal(attackOnly.hand.length, 4);
const blockOnly = startPetAttack({ ...playerTurn, pets: [{ block: 3 }] }); assert.equal(blockOnly.phase, 'enemy');
const cardPool = Array.from({ length: 8 }, (_, i) => ({ role: 'punch', value: 5, id: `limit-${i}` }));
const drawBase = { ...newGame(), cards: cardPool, hand: [], draw: cardPool, discard: [] }; assert.equal(drawCards(drawBase, 8).hand.length, 4);
assert.equal(drawCards({ ...drawBase, skills: { hand: 1 } }, 8).hand.length, 5); assert.equal(drawCards({ ...drawBase, skills: { hand: 3 } }, 8).hand.length, 7);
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
assert.equal(skillCost('hand', 0), 2); assert.equal(handLimit({ skills: {} }), 4);
const oldLargeHand = { ...drawBase, hand: cardPool.slice(0, 5), draw: cardPool.slice(5) };
const migratedHand = migrateGame(oldLargeHand); assert.equal(migratedHand.hand.length, 4); assert.equal(migratedHand.draw.length, 4);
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
assert.strictEqual(addPackToGame({ ...createRun(true), gold: 199 }, [], 'premium').gold, 199); assert.equal(addPackToGame({ ...createRun(true), gold: 300 }, [], 'premium').gold, 0);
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
const afterCopy = resolveShadowAttack(shadowPhase); assert.equal(afterCopy.enemyHealth, beforeCopy - copySource.shadowAttacks[0].damagePerHit); assert.equal(afterCopy.phase, 'enemy');
const afterShadowEnemy = resolveEnemyTurn(afterCopy); assert.equal(afterShadowEnemy.shadowTurns, 2);
const duplicateShadow = { ...afterShadowEnemy, phase: 'player', energy: 10, hand: [shadow] }; assert.strictEqual(resolveBattleCard(duplicateShadow, shadow), duplicateShadow);
// Armor sets use their own material requirements, and diamonds are rare miner drops.
for (const material of ['copper', 'gold', 'diamond']) for (const slot of ['helmet', 'chest', 'legs']) { const id = `${material}_${slot}`; assert(gearCatalog.some(item => item.id === id)); assert(gearOres[id][`${material}_ore`] > 0); }
const oldPotions = migrateGame({ ...newGame(), backpack: ['health', 'energy', 'poison', 'junk:iron_ore'] }); assert.deepEqual(oldPotions.backpack, ['junk:iron_ore']);

// The updated shop price cannot strand an older unfinished tutorial.
const oldTutorial = { ...newGame(), tutorialGrantVersion: undefined, gold: 10, tutorial: { skipped: false, bought: false } }; const grantedTutorial = migrateGame(oldTutorial); assert.equal(grantedTutorial.gold, 70); assert.equal(grantedTutorial.tutorialGrantVersion, 1);
assert.equal(migrateGame({ ...grantedTutorial, gold: 2 }).gold, 2); assert.equal(migrateGame({ ...oldTutorial, tutorial: { skipped: true }, gold: 10 }).gold, 10);
const shadowWithPet = startPetAttack({ ...copySource, hand: [], pets: [{ attack: 2 }], activePet: 0 }); assert.equal(shadowWithPet.phase, 'pet-attack'); const afterPetBeforeShadow = resolvePetAttack(shadowWithPet); assert.equal(afterPetBeforeShadow.phase, 'shadow-attack');
const noPotions = newGame(1, null, 70, ['health', 'poison', 'junk:copper_ore']); assert.deepEqual(noPotions.backpack, ['junk:copper_ore']);

const shadowRocks = resolveBattleCard({ ...cardCombat, shadowTurns: 2, shadowAttacks: [], hand: [rocks] }, rocks); assert.equal(shadowRocks.shadowAttacks.length, 1);
const firstRockEcho = resolveShadowAttack(startShadowAttack(shadowRocks));
assert.equal(firstRockEcho.phase, 'enemy');
assert.equal(firstRockEcho.enemyHealth, shadowRocks.enemyHealth - 12);
assert.deepEqual(firstRockEcho.shadowAttacks, []);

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
assert.equal(createEnemies('field').length, 5); assert.equal(createEnemies('cave').length, 1);
for (const area of ['desert', 'peaks', 'forest']) assert.equal(createEnemies(area).length, 5);
const oldRoster = { roster: [{ id: 4, type: 'spider' }, { id: 9, type: 'goblin' }], defeatedUntil: { 4: 12345 } };
const expandedRoster = expandAreaRoster('field', oldRoster, 3); assert.equal(expandedRoster.roster.length, 4); assert.deepEqual(expandedRoster.roster.slice(0, 2), oldRoster.roster);
assert.deepEqual(expandedRoster.defeatedUntil, oldRoster.defeatedUntil); assert.deepEqual(expandedRoster.roster.slice(2).map(enemy => enemy.id), [10, 11]);
assert.strictEqual(expandAreaRoster('field', expandedRoster, 3), expandedRoster); assert.equal(expandAreaRoster('cave', oldRoster, 3, true).roster.length, 2);
assert(isWorldArea('base')); assert(isWorldArea('field')); assert(!isWorldArea('battle')); Math.random = areaRandom;
const priorImage = globalThis.Image; let loadedImagePath; globalThis.Image = class { set src(value) { loadedImagePath = value; queueMicrotask(() => this.onload?.()); } };
await preloadAreaImage('field'); assert.equal(loadedImagePath, '/maps/goblin_caves.jpg'); globalThis.Image = priorImage;

// New card effects and common-card save migration.
const newRoles = { focus: [0, 'uncommon'], triple_cut: [1, 'uncommon'], sweeping_blade: [1, 'uncommon'], blade_storm: [2, 'epic'], ember_shield: [1, 'rare'], spiral_orb: [2, 'common'], water_dance: [1, 'rare'], black_fist: [1, 'epic'], rubber_barrage: [2, 'legendary'], stab: [1, 'common'], sweep: [1, 'common'], aegis: [1, 'rare'], reaper: [2, 'rare'], tempest: [1, 'epic'], jab: [1, 'common'], bash: [2, 'common'], nick: [0, 'common'], spark: [0, 'rare'], str: [1, 'uncommon'], twin_fang: [2, 'common'] };
for (const [role, [cost, rarity]] of Object.entries(newRoles)) { const card = shopCards.find(c => c.role === role); assert(card, role); assert.equal(cardCost(card), cost); assert.equal(cardRarity(card), rarity); }
for (const [role, expected] of [['triple_cut', 9], ['sweeping_blade', 5], ['blade_storm', 12], ['spiral_orb', 15], ['water_dance', 10], ['black_fist', 20], ['rubber_barrage', 16], ['stab', 7], ['sweep', 5], ['spark', 12], ['jab', 8], ['bash', 13], ['nick', 4], ['twin_fang', 8]]) { const card = { ...shopCards.find(c => c.role === role), id: role }; const next = resolveBattleCard({ ...newGame(), hand: [card], draw: [], discard: [], enemyHealth: 200, energy: 5 }, card); assert.equal(next.enemyHealth, 200 - expected, role); if (role === 'black_fist') assert.equal(next.weakTurns, 1); }
const shieldCard = { ...shopCards.find(c => c.role === 'ember_shield'), id: 'ember' }; assert.equal(resolveBattleCard({ ...newGame(), hand: [shieldCard], energy: 5 }, shieldCard).block, 15);
for (const role of ['focus', 'water_dance']) { const card = { ...shopCards.find(c => c.role === role), id: role }; const drawCard = { role: 'kick', value: 6, id: 'draw-test' }; const after = resolveBattleCard({ ...newGame(), hand: [card], draw: [drawCard], discard: [], enemyHealth: 100, energy: 5 }, card); assert(after.hand.some(c => c.id === 'draw-test'), role); }
const commonSaved = { ...newGame(), cards: [{ id: 'old-kick', role: 'kick', value: 20, level: 4 }, { id: 'old-slash', role: 'slash', value: 12, level: 2 }], hand: [{ id: 'old-kick', role: 'kick', value: 20, level: 4 }], draw: [], discard: [] }; const commonMigrated = migrateGame(commonSaved); assert.equal(commonMigrated.cards[0].value, 6); assert.equal(commonMigrated.cards[0].level, 1); assert.equal(commonMigrated.hand[0].value, 6); assert.equal(commonMigrated.cards[1].value, 12); assert.equal(commonMigrated.cards[1].level, 2);

assert.equal(upgradeValue({ role: 'focus', value: 1 }), 2); assert.equal(upgradeValue({ role: 'blade_storm', value: 3 }), 4); assert.equal(upgradeValue({ role: 'triple_cut', value: 3 }), 4); assert.equal(upgradeValue({ role: 'ember_shield', value: 15 }), 19); assert.equal(upgradeValue({ role: 'rubber_barrage', value: 4 }), 5); assert.equal(cardHits({ role: 'rubber_barrage', value: 5, hits: 5, level: 2 }), 6);
const upgradedBarrage = { role: 'rubber_barrage', value: 5, hits: 5, level: 2, id: 'up-barrage' }; assert.equal(resolveBattleCard({ ...newGame(), hand: [upgradedBarrage], enemyHealth: 100, energy: 3 }, upgradedBarrage).enemyHealth, 70);

const stormLevelTwo = { ...shopCards.find(card => card.role === 'blade_storm'), id: 'storm-l2', value: 4, level: 2 };
assert.equal(cardHits(stormLevelTwo), 4);
assert.equal(attackDamagePerHit(newGame(), stormLevelTwo), 5);
assert.equal(attackDamagePerHit(newGame(), { ...stormLevelTwo, level: undefined }), 5);
const shieldLevelTwo = { ...shieldCard, id: 'ember-l2', value: upgradeValue(shieldCard), level: 2 };
const afterCastingShield = resolveBattleCard({ ...newGame(), hand: [shieldLevelTwo, stormLevelTwo], energy: 5 }, shieldLevelTwo);
assert.equal(afterCastingShield.emberShield, 16);
assert.equal(afterCastingShield.block, 19);
const afterSkipping = endPlayerTurn(afterCastingShield);
assert.equal(afterSkipping.phase, 'enemy');
assert.deepEqual(afterSkipping.hand, []);
assert(afterSkipping.discard.some(card => card.id === stormLevelTwo.id));
assert.strictEqual(endPlayerTurn(afterSkipping), afterSkipping);

const emberTest = { ...afterSkipping, enemyMove: { name: 'Two hits', damage: 25, hits: 2 }, enemyHealth: 100, block: 5 };
const emberFirstHit = resolveEnemyTurn(emberTest);
assert.equal(emberFirstHit.playerDamage, 20);
assert.equal(emberFirstHit.emberReturnDamage, 4);
const emberSecondHit = resolveEnemyTurn(emberFirstHit);
assert.equal(emberSecondHit.emberReturnDamage, 4);
assert.equal(emberSecondHit.enemyHealth, 92);
assert.equal(startPlayerTurn(advanceEnemyQueue(emberSecondHit)).emberShield, 0);
const shieldFullBlock = resolveEnemyTurn({ ...emberTest, block: 50 });
assert.equal(shieldFullBlock.playerDamage, 0);
assert.equal(shieldFullBlock.emberReturnDamage, 4);
const secondBlockedHit = resolveEnemyTurn(shieldFullBlock);
assert.equal(secondBlockedHit.playerDamage, 0);
assert.equal(secondBlockedHit.enemyHealth, 92);
const shieldAndParry = resolveEnemyTurn({ ...emberTest, parry: 40 });
assert.equal(shieldAndParry.playerDamage, 0);
assert.equal(shieldAndParry.emberReturnDamage, 4);
assert.equal(shieldAndParry.enemyHealth, 86);
const emberKill = resolveEnemyTurn({ ...emberTest, enemyHealth: 3 });
assert.equal(emberKill.phase, 'impact');
assert.equal(advanceEnemyQueue(emberKill).result, 'You win!');
const emberFoe = { ...readEnemy(emberTest), enemyHealth: 3 };
const emberGroupKill = resolveEnemyTurn({ ...emberTest, battleEnemies: [emberFoe], targetEnemy: 0 });
assert.equal(emberGroupKill.phase, 'impact');
assert.equal(advanceEnemyQueue(emberGroupKill).result, 'You win!');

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
const gum = makeBattleCard('elastic_gum'), slashy = { ...makeBattleCard('stab'), id: 'quick', value: 3 }; let gumGame = resolveBattleCard({ ...newGame(), hand: [gum, slashy], enemyHealth: 100, energy: 5 }, gum); assert.equal(gumGame.elasticAttacks, 3); gumGame = resolveBattleCard(gumGame, slashy); assert.equal(gumGame.enemyHealth, 92); assert.equal(gumGame.elasticAttacks, 2);
const beast = makeBattleCard('beast_tails'); const beastDuplicate = { ...beast, id: 'another-beast' }; let beastGame = resolveBattleCard({ ...newGame(), hand: [beast, beastDuplicate], draw: [beastDuplicate], discard: [beastDuplicate], enemyHealth: 100, energy: 3 }, beast); assert(beastGame.beastUsed); assert.equal(beastGame.beastBlock, 1); for (const pile of ['hand', 'draw', 'discard']) assert(!beastGame[pile].some(card => card.role === 'beast_tails')); assert.equal(startPlayerTurn(beastGame).block, 1); assert(!migrateGame({ ...beastGame, draw: [beastDuplicate] }).draw.some(card => card.role === 'beast_tails'));
const onceShadow = makeBattleCard('shadow_duo'); const shadowPlayed = resolveBattleCard({ ...newGame(), hand: [onceShadow], draw: [onceShadow], energy: 3 }, onceShadow); assert(!shadowPlayed.draw.some(card => card.role === 'shadow_duo')); assert(!shadowPlayed.discard.some(card => card.role === 'shadow_duo'));

assert.equal(needsCardSaleConfirmation([{ role: "punch" }]), false); assert.equal(needsCardSaleConfirmation([{ role: "punch" }, { role: "slash" }]), true); assert.equal(needsCardSaleConfirmation([{ role: "spark" }]), true);

for (let i = 0; i < 100; i++) assert(rollMerchantStock().every(merchantCardAllowed)); assert(merchantCardAllowed({ role: 'black_fist' })); assert(merchantCardAllowed({ role: 'beast_tails' })); assert(merchantCardAllowed({ role: 'spark' })); assert.equal(restoreMerchantStock([{ role: 'black_fist' }, { role: 'spark' }]).length, 2);


const oldSmith = { ...newGame(), blacksmith: { ...newGame().blacksmith, refreshAt: Date.now() + 300000 } }; assert(migrateGame(oldSmith).blacksmith.refreshAt <= Date.now() + 60000);

// Group combat keeps targets, effects, turn order, block and world rewards independent.
const foes = [0, 1, 2].map(id => ({ enemyAppearance: { id, name: `Foe ${id}`, type: id === 0 ? 'spider' : 'skeleton', level: 1, area: 'field' }, enemyHealth: 30, enemyMaxHealth: 30, enemyPower: 5, enemyMove: { name: 'Bite', damage: 5 + id, hits: 1 }, weakTurns: 0, stunTurns: 0, burn: [], poison: [], lightning: [], enemyHit: 0, enemyDamage: 0 }));
const groupBase = projectEnemy({ ...newGame(), battleEnemies: foes, targetEnemy: 0, enemyTurnIndex: 0, phase: 'player', energy: 10, worldAreas: { field: { roster: foes.map(foe => foe.enemyAppearance), defeatedUntil: {} } } }, foes[0]);
const chosen = selectBattleEnemy(groupBase, 1); assert.equal(chosen.enemyAppearance.id, 1); assert.equal(chosen.targetEnemy, 1);
const strikeGroup = { ...shopCards.find(c => c.role === 'stab'), id: 'group-quick', value: 3 }; const struckGroup = resolveBattleCard({ ...chosen, hand: [strikeGroup] }, strikeGroup); assert.deepEqual(struckGroup.battleEnemies.map(foe => foe.enemyHealth), [30, 27, 30]); assert.equal(struckGroup.energy, 9);
const sweepGroup = { ...shopCards.find(c => c.role === 'sweeping_blade'), id: 'group-sweep' }; const swept = resolveBattleCard({ ...groupBase, hand: [sweepGroup] }, sweepGroup); assert.deepEqual(swept.battleEnemies.map(foe => foe.enemyHealth), [25, 25, 25]); assert.equal(swept.energy, 9); assert.equal(swept.discard.length, groupBase.discard.length + 1);
const upgradedTriple = { ...makeBattleCard('triple_cut'), level: 2, value: 4 };
assert.equal(cardHits(upgradedTriple), 4);
assert.equal(resolveBattleCard({ ...newGame(), hand: [upgradedTriple], enemyHealth: 100 }, upgradedTriple).enemyHealth, 84);
const aegis = makeBattleCard('aegis');
const guardedStrike = resolveBattleCard({ ...chosen, hand: [aegis] }, aegis);
assert.equal(guardedStrike.block, 7);
assert.deepEqual(guardedStrike.battleEnemies.map(foe => foe.enemyHealth), [30, 23, 30]);
const reaper = makeBattleCard('reaper');
const mixedHealth = foes.map((foe, index) => ({ ...foe, enemyHealth: index === 0 ? 2 : 30 }));
const drained = resolveBattleCard({ ...groupBase, battleEnemies: mixedHealth, health: 20, hand: [reaper] }, reaper);
assert.equal(drained.health, 46);
assert.equal(drained.energy, 8);
assert.deepEqual(drained.battleEnemies.map(foe => foe.enemyHealth), [0, 18, 18]);
const spark = makeBattleCard('spark');
const sparked = resolveBattleCard({ ...groupBase, hand: [spark], energy: 0 }, spark);
assert.deepEqual(sparked.battleEnemies.map(foe => foe.enemyHealth), [18, 18, 18]);
const tempest = makeBattleCard('tempest');
const tempestBase = { ...newGame(), hand: [tempest], energy: 3, enemyHealth: 100, shadowTurns: 2 };
const tempestStrike = resolveBattleCard(tempestBase, tempest);
assert.equal(tempestStrike.enemyHealth, 61);
assert.equal(tempestStrike.energy, 0);
assert.equal(tempestStrike.discard[0].castEnergy, undefined);
assert.equal(tempestStrike.shadowAttacks[0].card.castEnergy, 3);
assert.equal(resolveShadowAttack({ ...tempestStrike, phase: 'shadow-attack' }).enemyHealth, 22);
const noEnergy = { ...tempestBase, energy: 0 };
assert.equal(resolveBattleCard(noEnergy, tempest), noEnergy);
const bean = makeBattleCard('str'), duplicateBean = { ...bean, id: 'second-bean' };
const beanStart = { ...newGame(), hand: [bean, duplicateBean], energy: 4, enemyHealth: 100 };
const doubleBean = resolveBattleCard(resolveBattleCard(beanStart, bean), duplicateBean);
assert.equal(doubleBean.senzuTurns, 2);
assert.equal(attackDamagePerHit(doubleBean, { role: 'stab', value: 8 }), 10);
const beanTurnTwo = endPlayerTurn(doubleBean);
assert.equal(beanTurnTwo.senzuTurns, 1);
assert.equal(endPlayerTurn({ ...beanTurnTwo, phase: 'player' }).senzuTurns, 0);
const oldBalance = migrateGame({ ...newGame(), cardBalanceVersion: 1, cards: [{ role: 'str', id: 'old-str', value: 2 }, { role: 'spark', id: 'old-spark', value: 3, level: 2 }, { role: 'quick_slash', id: 'old-quick', value: 3 }] });
assert.deepEqual(oldBalance.cards.map(card => [card.role, card.value, cardRarity(card)]), [['str', 25, 'uncommon'], ['spark', 15, 'rare']]);

const storm = { ...shopCards.find(c => c.role === 'blade_storm'), id: 'group-storm' };
const stormStart = { ...groupBase, hand: [storm, strikeGroup] };
const stormHits = prepareSettledHits({}, stormStart, storm);
const afterStorm = resolveBattleCard(stormStart, storm); assert.deepEqual(afterStorm.battleEnemies.map(foe => foe.enemyHealth), [18, 18, 18]);
assert.deepEqual(prepareSettledHits(stormHits, afterStorm, strikeGroup), { ...stormHits, 0: afterStorm.battleEnemies[0].enemyHit + 1 });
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
const hitFixture = { ...newGame(), phase: 'enemy', enemyMove: { name: 'Claw', damage: 5, hits: 1 } };
assert.deepEqual(resolveEnemyTurn({ ...hitFixture, block: 8 }).playerImpact, { damage: 0, absorbed: 5, brokeBlock: false });
assert.deepEqual(resolveEnemyTurn({ ...hitFixture, block: 5 }).playerImpact, { damage: 0, absorbed: 5, brokeBlock: true });
assert.deepEqual(resolveEnemyTurn({ ...hitFixture, block: 3 }).playerImpact, { damage: 2, absorbed: 3, brokeBlock: true });
assert.deepEqual(resolveEnemyTurn({ ...hitFixture, block: 0 }).playerImpact, { damage: 5, absorbed: 0, brokeBlock: false });
assert.equal(chestGoldReward({ skills: { gold: 3 } }, { gold: 100 }), 120);
assert.equal(chestGoldReward({}, { id: 'route-boss-reward', gold: 160 }), 400);

const guardBase = { ...newGame(), enemyHealth: 30, enemyMaxHealth: 30, enemyMove: { name: 'Claw', damage: 5, hits: 1 } };
const guardIntent = planEnemyIntents(guardBase, () => .199);
assert.equal(guardIntent.enemyMove.guard, 10);
assert.equal(planEnemyIntents({ ...guardBase, enemyMaxHealth: 500 }, () => .1).enemyMove.guard, 10);
const oversizedGuard = migrateGame({ ...guardBase, enemyBlock: 20, enemyPendingBlock: 40, enemyMove: { id: 'enemy-block', name: 'Block', guard: 40 } });
assert.equal(oversizedGuard.enemyMove.guard, 10);
assert.equal(oversizedGuard.enemyBlock, 10);
assert.equal(oversizedGuard.enemyPendingBlock, 10);
assert.strictEqual(planEnemyIntents(guardBase, () => .2), guardBase);
const preparedGuard = resolveEnemyTurn(startShadowAttack(guardIntent));
assert.equal(preparedGuard.health, guardBase.health);
assert.equal(preparedGuard.enemyPendingBlock, 10);
assert.equal(preparedGuard.enemyBlock, 0);
assert.equal(preparedGuard.phase, 'impact');
const following = refreshGroupIntents({ ...preparedGuard, phase: 'player' });
assert(!following.enemyMove.guard);
assert(!following.enemyMove.status);
const guardedAttack = startShadowAttack(following);
assert.equal(guardedAttack.enemyBlock, 10);
assert.equal(guardedAttack.enemyPendingBlock, 0);
const attackedWithGuard = resolveEnemyTurn(guardedAttack);
assert(attackedWithGuard.health < guardBase.health);
assert.equal(attackedWithGuard.enemyBlock, 10);
const blockedJab = { id: 'guard-jab', role: 'jab', value: 6 };
const blockedTurn = { ...attackedWithGuard, phase: 'player', hand: [blockedJab], energy: 3 };
assert.deepEqual(previewEnemyHit(blockedTurn, blockedTurn, blockedJab, 0, 0), { health: 30, damage: 0, hit: 1, block: 4 });
const piercedGuard = resolveBattleCard(blockedTurn, blockedJab);
assert.equal(piercedGuard.enemyHealth, 28);
assert.equal(piercedGuard.enemyBlock, 0);
assert.equal(startShadowAttack({ ...attackedWithGuard, phase: 'player' }).enemyBlock, 0);
const guardGroup = { ...guardBase, targetEnemy: 0, battleEnemies: [readEnemy(guardBase), readEnemy(guardBase)] };
const twoGuards = resolveEnemyTurn(startShadowAttack(planEnemyIntents(guardGroup, () => .1)));
assert.equal(twoGuards.battleEnemies[0].enemyPendingBlock, 10);
assert.equal(twoGuards.battleEnemies[1].enemyPendingBlock || 0, 0);
assert.equal(advanceEnemyQueue(twoGuards).enemyTurnIndex, 1);

assert.equal(awardChest({ gold: 7, skills: { gold: 3 }, questProgress: {}, eggs: [] }, { gold: 100 }).gold, 127);
const guardedChest = { x: 81, direction: 'right' };
const behindChest = [{ id: 1, x: 90, spawnX: 90 }];
assert.equal(enemiesGuarding(guardedChest, behindChest, 'tower'), 1);
assert.equal(enemiesGuarding(guardedChest, behindChest, 'field'), 0);
assert.equal(enemiesGuarding(guardedChest, [], 'tower'), 0);
const partialTower = { floor: 3, towerFloorVersion: 1, roster: [{ id: 1 }, { id: 2 }], defeatedUntil: { 1: 8640000000000000 } };
assert.equal(visibleAreaEnemies(partialTower).length, 1);
assert.deepEqual(partialTower.defeatedUntil, { 1: 8640000000000000 });
const unlockedTower = createTowerFloor(3, 10); assert.equal(unlockedTower.floor, 3); assert.equal(unlockedTower.roster.length, 4); assert(unlockedTower.roster.every(enemy => enemy.level === 22)); assert(!towerFloorCleared(unlockedTower));
assert(towerFloorCleared({ ...unlockedTower, defeatedUntil: Object.fromEntries(unlockedTower.roster.map(enemy => [enemy.id, 8640000000000000])) }));
const towerBalanceRandom = Math.random;
try {
  Math.random = () => 0;
  const starting = makeEnemyStats(20, 'tower_guard', 'tower', true, 1);
  const floorTwo = makeEnemyStats(21, 'tower_guard', 'tower', true, 2);
  const floorThree = makeEnemyStats(22, 'tower_guard', 'tower', true, 3);
  assert.equal(floorTwo.enemyMaxHealth, Math.ceil(starting.enemyMaxHealth * 1.75));
  assert.equal(floorThree.enemyMaxHealth, Math.ceil(starting.enemyMaxHealth * 1.75 ** 2));
  assert.equal(floorThree.enemyHealth, floorThree.enemyMaxHealth);
  assert.equal(floorTwo.enemyMove.damage, Math.round(starting.enemyMove.damage * 1.05));
  assert.equal(floorThree.enemyMove.damage, Math.round(starting.enemyMove.damage * 1.05 ** 2));

  const towerFoe = { ...floorThree, enemyAppearance: { type: 'tower_guard', area: 'tower', towerFloor: 3 } };
  const towerFight = { ...newGame(), ...towerFoe, tutorial: { skipped: true }, battleEnemies: [towerFoe], targetEnemy: 0 };
  const towerBurn = planEnemyStatuses(towerFight, () => 0).battleEnemies[0].enemyMove;
  assert.equal(towerBurn.status.amount, Math.round(12 * 1.05 ** 2));
  assert.equal(towerBurn.fallback.damage, floorThree.enemyMove.damage);
  Math.random = () => .5;
  const nextIntent = refreshGroupIntents(towerFight).battleEnemies[0].enemyMove;
  assert.equal(nextIntent.damage, Math.round(rollEnemyMove(floorThree.enemyPower, 'tower_guard', 'tower').damage * 1.05 ** 2));
} finally {
  Math.random = towerBalanceRandom;
}
const towerChest = updateChestArea('tower', null, 0, () => .5).chests[0];
const nextTowerChest = createTowerChestArea(towerChest.gold).chests[0];
assert.equal(towerChest.gold, 200);
assert.equal(nextTowerChest.gold, towerChest.gold);
assert.equal(chestGoldReward({ worldAreas: { tower: { floor: 2 } } }, nextTowerChest), 250);
assert.equal(chestGoldReward({ worldAreas: { tower: { floor: 3 } } }, nextTowerChest), 313);
assert.equal(chestGoldReward({ worldAreas: { tower: { floor: 3 } } }, { id: 'field-1', gold: 200 }), 200);

const poisonedFoes = foes.map((foe, i) => i === 0 ? { ...foe, enemyHealth: 2, poison: [{ value: 2, turns: 2 }] } : foe); let poisonGroup = resolveEnemyTurn(projectEnemy({ ...groupBase, battleEnemies: poisonedFoes, phase: 'enemy', enemyTurnIndex: 0, block: 8 }, poisonedFoes[0])); assert.equal(poisonGroup.battleEnemies[0].enemyHealth, 0); assert.equal(poisonGroup.block, 8); poisonGroup = advanceEnemyQueue(poisonGroup); assert.equal(poisonGroup.enemyTurnIndex, 1);
const almostDead = foes.map(foe => ({ ...foe, enemyHealth: 5 })); const victoryGroup = resolveBattleCard(projectEnemy({ ...groupBase, hand: [sweepGroup], battleEnemies: almostDead }, almostDead[0]), sweepGroup); assert.equal(victoryGroup.result, 'You win!'); assert.equal(Object.keys(victoryGroup.worldAreas.field.defeatedUntil).length, 3); assert.equal(victoryGroup.defeatCounts.spider, 1); assert.equal(victoryGroup.defeatCounts.skeleton, 2); assert(victoryGroup.reward.gained > 0 && victoryGroup.reward.gold > 0);
const petBattle = { ...groupBase, pets: [{ name: 'Companion', xp: 50 }], activePet: 0, battleEnemies: foes };
const petFightResult = awardGroupVictory({ ...petBattle, battleEnemies: foes.map(enemy => ({ ...enemy, enemyHealth: 0 })) });
assert.equal(petFightResult.pets[0].xp, 50 + petFightResult.reward.gained, 'each defeated enemy grants its own pet XP');
const oldDropRandom = Math.random;
Math.random = () => 0;
const partialFoes = petBattle.battleEnemies.map((enemy, index) => ({ ...enemy, enemyHealth: index === 0 ? 1 : 30 }));
const partial = resolveBattleCard(projectEnemy({ ...petBattle, battleEnemies: partialFoes, hand: [strikeGroup] }, partialFoes[0]), strikeGroup);
const firstLoot = partial.battleEnemies[0].defeatLoot;
assert.equal(partial.result, null);
assert.equal(partial.gold, petBattle.gold + firstLoot.gold);
assert.equal(partial.pets[0].xp, 50 + firstLoot.gained);
assert.deepEqual(partial.backpack, [`junk:${firstLoot.junk.id}`]);
assert.equal(partial.worldAreas.field.defeatedUntil[0], true);
const resumedLoot = migrateGame(JSON.parse(JSON.stringify(partial)));
const final = awardGroupVictory({ ...resumedLoot, battleEnemies: resumedLoot.battleEnemies.map(enemy => ({ ...enemy, enemyHealth: 0 })) });
assert.equal(final.gold, petBattle.gold + 56 * 3, 'a restored kill is paid exactly once');
assert.equal(final.reward.gained, final.battleEnemies.reduce((xp, enemy) => xp + enemy.defeatLoot.gained, 0));
assert.equal(final.backpack.length, 3);
assert.equal(final.eggs.length, 3);
const styles = new Set();
for (const roll of [0, .21, .41, .61, .81]) {
  Math.random = () => roll;
  styles.add(awardVictory(newGame()).soloDefeatLoot.style);
}
assert.equal(styles.size, 5);
Math.random = oldDropRandom;
const soloPetFight = awardVictory({ ...newGame(), pets: [{ name: 'Companion', xp: 20 }], activePet: 0 });
assert.equal(soloPetFight.pets[0].xp, 20 + soloPetFight.reward.gained);
const savedBattle = migrateGame(JSON.parse(JSON.stringify(struckGroup))); assert.equal(savedBattle.battleEnemies[1].enemyHealth, 27); assert.equal(savedBattle.targetEnemy, 1);
const selectSecondThenEnd = startShadowAttack({ ...chosen, shadowTurns: 0, shadowAttacks: [] }); assert.equal(selectSecondThenEnd.phase, 'enemy'); assert.equal(selectSecondThenEnd.enemyTurnIndex, 0); assert.equal(selectSecondThenEnd.enemyAppearance.id, 0);
const stunnedFoes = foes.map((foe, index) => index === 0 ? { ...foe, stunTurns: 1 } : foe); const stunnedGroup = resolveEnemyTurn(projectEnemy({ ...groupBase, battleEnemies: stunnedFoes, phase: 'enemy', block: 9 }, stunnedFoes[0])); assert.equal(stunnedGroup.health, 100); assert.equal(stunnedGroup.playerDamage, 0); assert.equal(stunnedGroup.block, 9); assert.equal(stunnedGroup.battleEnemies[0].stunTurns, 0);
const petFoes = foes.map((foe, index) => index === 1 ? { ...foe, enemyHealth: 2 } : foe); const petGroup = projectEnemy({ ...groupBase, pets: [{ name: 'Pip', attack: 4 }], activePet: 0, battleEnemies: petFoes, targetEnemy: 1 }, petFoes[1]); const petGroupHit = resolvePetAttack(startPetAttack(petGroup)); assert.equal(petGroupHit.battleEnemies[1].enemyHealth, 0); assert.notEqual(petGroupHit.result, 'You win!'); assert.equal(petGroupHit.phase, 'enemy'); assert.equal(petGroupHit.enemyTurnIndex, 0);
const twoPetMoves = startPetAttack({ ...petGroup, pets: [{ name: 'Pip', attack: 4, drain: 4 }] });
const firstImpact = landPetAttack(twoPetMoves);
assert.equal(firstImpact.targetEnemy, 1);
assert.equal(firstImpact.battleEnemies[1].enemyHealth, 0);
const secondFlight = resolvePetAttack(firstImpact);
assert.equal(secondFlight.petCue.type, 'drain');
assert.equal(secondFlight.targetEnemy, 0);
const secondImpact = landPetAttack(secondFlight);
assert.equal(secondImpact.battleEnemies[0].enemyHealth, petFoes[0].enemyHealth - secondFlight.petCue.amount);
assert.equal(secondImpact.battleEnemies[1].enemyHealth, 0);
const shadowGroupBase = { ...groupBase, shadowTurns: 2, shadowAttacks: [], hand: [sweepGroup] };
const shadowGroup = resolveBattleCard(shadowGroupBase, sweepGroup);
assert.equal(shadowGroup.shadowAttacks.length, 1);
assert.equal(shadowGroup.shadowAttacks[0].card.role, 'sweeping_blade');
const echoGroup = resolveShadowAttack(startShadowAttack(shadowGroup));
assert.equal(echoGroup.phase, 'enemy');
assert.deepEqual(echoGroup.battleEnemies.map(foe => foe.enemyHealth), [20, 20, 20]);
const epicStorm = { role: 'blade_storm', id: 'long-echo', value: 18, level: 16 };
const sturdyFoes = foes.map(foe => ({ ...foe, enemyHealth: 1000 }));
const longEcho = resolveBattleCard({ ...shadowGroupBase, battleEnemies: sturdyFoes, hand: [epicStorm] }, epicStorm);
assert.equal(longEcho.shadowAttacks.length, 1);
const echoedStorm = resolveShadowAttack(startShadowAttack(longEcho));
assert.deepEqual(echoedStorm.battleEnemies.map(foe => foe.enemyHealth), [316, 316, 316]);
assert.equal(echoedStorm.energy, longEcho.energy);
assert.deepEqual(echoedStorm.discard, longEcho.discard);
assert.equal(echoedStorm.phase, 'enemy');
const echoFireball = { role: 'fireball', id: 'echo-fire', value: 4 };
const castFire = resolveBattleCard({ ...cardCombat, shadowTurns: 3, hand: [echoFireball] }, echoFireball);
assert.equal(resolveShadowAttack(startShadowAttack(castFire)).burn.length, 2);
const echoBlock = { role: 'blk', id: 'echo-block', value: 5 };
const castBlock = resolveBattleCard({ ...cardCombat, shadowTurns: 3, hand: [echoBlock] }, echoBlock);
assert.equal(resolveShadowAttack(startShadowAttack(castBlock)).block, castBlock.block + 10);

const echoTargets = foes.map((foe, index) => ({ ...foe, enemyHealth: index === 1 ? 1 : 30 }));
const targetedEcho = projectEnemy({ ...shadowGroupBase, battleEnemies: echoTargets, targetEnemy: 1, hand: [strikeGroup] }, echoTargets[1]);
const killingHit = resolveBattleCard(targetedEcho, strikeGroup);
assert.deepEqual(killingHit.battleEnemies.map(foe => foe.enemyHealth), [30, 0, 30]);
const retargetedEcho = resolveShadowAttack(startShadowAttack(killingHit));
assert.deepEqual(retargetedEcho.battleEnemies.map(foe => foe.enemyHealth), [30, 0, 27], 'mimic uses full hit damage on the next surviving enemy');
const wrappedEcho = resolveShadowAttack({ ...retargetedEcho, phase: 'shadow-attack', shadowAttacks: [{ targetId: 2, damage: 3 }], battleEnemies: retargetedEcho.battleEnemies.map((foe, index) => index === 2 ? { ...foe, enemyHealth: 0 } : foe) });
assert.equal(wrappedEcho.battleEnemies[0].enemyHealth, 27, 'mimic wraps around after the last enemy');

// Enemy status intent and turn timing.
const statusBase = { ...groupBase, tutorial: { completed: true } };
const statusPlan = planEnemyStatuses(statusBase, () => 0);
assert.equal(statusPlan.battleEnemies.filter(foe => foe.enemyMove.status).length, 1);
assert.equal(statusPlan.enemyMove.name, 'Venom Fang');
assert.strictEqual(planEnemyStatuses({ ...statusBase, playerStatus: { turns: 2 } }, () => 0).battleEnemies, foes);
assert.strictEqual(planEnemyStatuses(groupBase, () => 0), groupBase);

const statusNames = new Set(), statusIcons = new Set();
for (const type of Object.keys(uniqueEnemyMoves)) {
  const frozen = ['icegolem', 'penguin', 'yeti'].includes(type);
  const foe = { ...foes[0], enemyAppearance: { type, area: frozen ? 'peaks' : 'field' } };
  const solo = { ...statusBase, battleEnemies: [foe] };
  const { enemyMove } = planEnemyStatuses(solo, () => 0);
  assert(enemyMove.status);
  assert(!statusNames.has(enemyMove.name));
  assert(!statusIcons.has(enemyMove.iconPath));
  statusNames.add(enemyMove.name);
  statusIcons.add(enemyMove.iconPath);
  assert.equal(enemyMove.status.kind === 'frostbite', frozen);
  if (frozen) {
    const outOfArea = { ...solo, battleEnemies: [{ ...foe, enemyAppearance: { type, area: 'field' } }] };
    assert.strictEqual(planEnemyStatuses(outOfArea, () => 0), outOfArea);
  }
}
const venomTurn = resolveEnemyTurn({ ...statusPlan, phase: 'enemy', block: 10 });
assert.deepEqual(venomTurn.playerStatus, { kind: 'poison', amount: 4, turns: 4 });
assert.equal(venomTurn.health, 100);
assert.equal(venomTurn.block, 10);
const blockedStatus = resolveEnemyTurn({ ...statusPlan, phase: 'enemy', playerStatus: { kind: 'burn', amount: 12, turns: 2 } });
assert.equal(blockedStatus.playerStatus.kind, 'burn');
assert.equal(blockedStatus.health, 95, 'a second status falls back to the enemy’s normal attack');
let poisonedPlayer = startPlayerTurn(venomTurn);
assert.equal(poisonedPlayer.health, 96);
for (let turn = 3; turn >= 0; turn--) {
  poisonedPlayer = startPetAttack(poisonedPlayer);
  assert.equal(poisonedPlayer.playerStatus?.turns || 0, turn);
  if (turn) poisonedPlayer = startPlayerTurn(poisonedPlayer);
}
assert.equal(poisonedPlayer.health, 84);
assert.equal(startPlayerTurn({ ...statusBase, health: 100, playerStatus: { kind: 'burn', turns: 2, amount: 12 } }).health, 88);
const burnDeath = startPlayerTurn({ ...statusBase, health: 5, playerStatus: { kind: 'burn', turns: 2, amount: 12 } });
assert.equal(burnDeath.result, 'You lost!');
assert.equal(burnDeath.health, 0); assert.equal(burnDeath.deathReport.level, burnDeath.level);
assert.equal(startPlayerTurn({ ...statusBase, energy: 3, playerStatus: { kind: 'frostbite', turns: 2, amount: 1 } }).energy, 2);
assert.equal(attackDamagePerHit({ ...statusBase, playerStatus: { kind: 'weaken', turns: 2, amount: 20 } }, { role: 'stab', value: 10 }), 8);

const cleanser = { name: 'Moss', rarity: 'common', cleanseChance: 50, potentialBonus: 20 };
assert.equal(petEffectiveTraits(cleanser).cleanseChance, 50);
assert.equal(petEffectiveTraits({ ...cleanser, xp: 600 }).cleanseChance, 60);
const cleanseEgg = breedEgg(cleanser, { ...cleanser, name: 'Fern' }, () => .1);
assert.equal(cleanseEgg.offspring.potentialTraits.cleanseChance, 90);
assert.equal(petEffectiveTraits({ ...cleanseEgg.offspring, xp: 600 }).cleanseChance, 90);
assert.equal(petPotentialTraits({ potentialTraits: { cleanseChance: 500 } }).cleanseChance, 90);
const cleanseFight = { ...venomTurn, pets: [cleanser, cleanser], activePets: [0, 1], petSlots: 2 };
const statusTestRandom = Math.random;
try {
  Math.random = () => .499;
  const cleansed = startPlayerTurn(cleanseFight);
  assert.equal(cleansed.playerStatus, null);
  assert.equal(cleansed.health, 100);
  assert.equal(cleansed.petCue.type, 'cleanse');
  Math.random = () => .5;
  const failedCleanse = startPlayerTurn(cleanseFight);
  assert.equal(failedCleanse.health, 96, 'two pets do not stack Cleanse rolls');
  Math.random = () => 0;
  const tutorialCave = makeEnemyStats(1, 'goblin', 'field');
  const hardenedCave = makeEnemyStats(1, 'goblin', 'field', true);
  assert.equal(hardenedCave.enemyHealth, Math.ceil(tutorialCave.enemyHealth * 1.5));
  assert.equal(hardenedCave.enemyMove.damage, Math.round(tutorialCave.enemyMove.damage * 1.5));
  assert.deepEqual(makeEnemyStats(1, 'rockling', 'cave', true), makeEnemyStats(1, 'rockling', 'cave'));
} finally {
  Math.random = statusTestRandom;
}

// Opening tutorial advances on actions and splits the final advice into readable pages.
const tutorialGame = newGame(); const step = (tutorial, extra = {}) => getTutorialStep({ game: { ...tutorialGame, tutorial, ...extra.game }, scene: extra.scene || 'base', showDeck: !!extra.showDeck, menu: extra.menu || null, autosave: extra.autosave ?? true });
assert.equal(step({}).id, 'deck-open'); assert.equal(step({ deckOpened: true }, { showDeck: true }).id, 'deck-close'); assert.match(step({ deckOpened: true }, { showDeck: true }).message, /Close your deck/); assert.equal(step({ deckOpened: true, deckClosed: true }).id, 'merchant'); assert.equal(step({ deckOpened: true, deckClosed: true, merchant: true }).id, 'buy');
const boughtTutorial = { deckOpened: true, deckClosed: true, merchant: true, bought: true };
assert.equal(step(boughtTutorial, { menu: 'Merchant' }).id, 'shop-close');
assert.equal(step(boughtTutorial).id, 'rescue-briefing');
const briefed = { ...boughtTutorial, rescueBriefed: true };
assert.equal(step(briefed).id, 'explore');
assert.equal(step(briefed, { scene: 'cave' }).id, 'enemy');
assert.equal(step(briefed, { scene: 'battle' }).id, 'play');
assert.equal(step(briefed, { scene: 'battle', game: { result: 'You win!' } }).id, 'rewards');
assert.equal(step({ ...briefed, completed: true }), null);
const oldLocalStorage = globalThis.localStorage; globalThis.localStorage = { getItem: () => null }; assert.equal(autosaveEnabledByDefault(), true); globalThis.localStorage = { getItem: () => 'false' }; assert.equal(autosaveEnabledByDefault(), false); globalThis.localStorage = { getItem: () => 'true' }; assert.equal(autosaveEnabledByDefault(), true); if (oldLocalStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = oldLocalStorage;

// New quests rotate in after claims and track actual collected ores, chests and enemies.
for (const id of ['goblin', 'scorpion', 'chests', 'enemies']) assert(questCatalog.some(quest => quest.id === id));
const questTestGame = { ...newGame(), gold: 10, quests: ['goblin', 'spider', 'skeleton'], questProgress: { goblin: 4 }, questClaimed: milestones, questRefreshAt: 9999999999999 }; const claimGoblin = claimQuestInGame(questTestGame, 'goblin'); assert.equal(claimGoblin.gold, 100); assert.equal(claimGoblin.questClaimed.goblin, true); assert.equal(claimGoblin.quests.length, 2); assert(!claimGoblin.quests.includes('goblin')); assert(claimGoblin.quests.includes('spider')); assert.strictEqual(claimQuestInGame(claimGoblin, 'goblin'), claimGoblin); assert.strictEqual(claimQuestInGame(questTestGame, 'scorpion'), questTestGame);
const oldQuestSave = migrateGame({ ...newGame(), quests: ['skeleton'], questClaimed: { skeleton: true } }); assert.deepEqual(oldQuestSave.quests, ['skeleton']); assert.equal(oldQuestSave.questClaimed.skeleton, true);

const chestQuestAfter = awardChest({ ...newGame(), questProgress: { chests: 2 }, gold: 0 }, { gold: 12 }); assert.equal(chestQuestAfter.questProgress.chests, 3); assert.equal(chestQuestAfter.gold, 12);
const countFoe = awardVictory({ ...newGame(), questProgress: { enemies: 2 }, enemyAppearance: { type: 'goblin', level: 1, area: 'field' } }); assert.equal(countFoe.questProgress.enemies, 3); assert.equal(countFoe.questProgress.goblin, 1);

const guidedSelection = selectTutorialTarget({ ...groupBase, tutorial: {} }, 1); assert.equal(guidedSelection.targetEnemy, 1); assert.equal(guidedSelection.tutorial.targetExplained, true); const legacyTarget = selectTutorialTarget({ ...newGame(), tutorial: {}, phase: 'player', enemyHealth: 20 }, 0); assert.equal(legacyTarget.tutorial.targetExplained, true); const wrongPhase = { ...groupBase, tutorial: {}, phase: 'enemy' }; assert.strictEqual(selectTutorialTarget(wrongPhase, 1), wrongPhase);

// Level milestones are claimable exactly once; the rotating quests preserve earned rewards.
const milestonesGame = { ...newGame(), gold: 0, level: 5, quests: ['level_2', 'level_3', 'level_4'] };
assert.deepEqual(activeQuests(milestonesGame), []);
assert.strictEqual(claimQuestInGame(milestonesGame, 'level_2'), milestonesGame);
const rotating = { ...milestonesGame, quests: ['skeleton', 'spider', 'goblin'], questProgress: { skeleton: 5, spider: 2, goblin: 4 }, questBaselines: {}, questClaimed: milestones, questRefreshAt: 1000 };
assert.strictEqual(refreshQuests(rotating, 999), rotating);
const rotated = refreshQuests(rotating, 1000); assert(rotated.quests.includes('skeleton')); assert(rotated.quests.includes('goblin')); assert(!rotated.quests.includes('spider')); assert.equal(rotated.questRefreshAt, 301000);
const newQuest = rotated.quests.find(id => !['skeleton', 'goblin'].includes(id)); assert.equal(questProgressValue(rotated, questCatalog.find(q => q.id === newQuest)), 0);
const legacyQuest = migrateGame({ ...newGame(), level: 4, quests: ['spider'], questProgress: { spider: 7 }, questClaimed: {} }); assert.equal(legacyQuest.questProgress.spider, 7); assert.deepEqual(legacyQuest.quests, ['spider']);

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
assert.equal(encounterEnemyCount({ tutorial: {} }, 0), 0);
Math.random = () => 0;
assert.equal(encounterEnemyCount({ encounterArea: 'field', tutorial: {} }, 5, 2), 1);
assert.equal(encounterEnemyCount({ encounterArea: 'field', tutorial: { skipped: true } }, 5), 1);
assert.equal(encounterEnemyCount({ encounterArea: 'field', tutorial: { skipped: true } }, 5, 3), 2);
assert.equal(encounterEnemyCount({ encounterArea: 'tower', towerEncounter: true, tutorial: { completed: true } }, 5, 3), 4);
Math.random = oldEncounterRandom;

assert.equal(jumpArcHeight(0), 0); assert.equal(jumpArcHeight(.5), 90); assert(jumpArcHeight(.25) > 0 && jumpArcHeight(.25) < 90); assert(jumpArcHeight(1) < .001);

const giftedSlash = { ...shopCards.find(card => card.role === 'slash'), stockId: 'tutorial-slash' };
assert.equal(merchantCardPrice(giftedSlash, { tutorial: {} }), 0);
assert.equal(merchantCardPrice(giftedSlash, { tutorial: { bought: true } }), cardBuyPrice(giftedSlash));
assert.equal(merchantCardPrice({ ...giftedSlash, stockId: 'stock-1' }, { tutorial: {} }), cardBuyPrice(giftedSlash));
assert.equal(cardBuyPrice(giftedSlash), 40);
assert.deepEqual(removeMerchantStock(duplicateStock, giftedSlash), duplicateStock);

const noGold = { ...newGame(), gold: 0 }; const receivedSlash = purchaseMerchantCard(noGold, giftedSlash);
assert.equal(receivedSlash.gold, 0); assert.equal(receivedSlash.cards.length, noGold.cards.length + 1); assert.equal(receivedSlash.cards.at(-1).role, 'slash'); assert.equal(receivedSlash.tutorial.bought, true); assert.strictEqual(purchaseMerchantCard(receivedSlash, giftedSlash), receivedSlash);
const paidSlash = { ...giftedSlash, stockId: 'stock-1' }; assert.strictEqual(purchaseMerchantCard(noGold, paidSlash), noGold); const earlyBuyer = { ...noGold, gold: 50 }; assert.strictEqual(purchaseMerchantCard(earlyBuyer, paidSlash), earlyBuyer); const paidPurchase = purchaseMerchantCard({ ...createRun(true), gold: 50 }, paidSlash); assert.equal(paidPurchase.gold, 10); assert.equal(paidPurchase.questProgress.cards, 1);

const newRenGame = newGame(); assert.equal(merchantHasNews(newRenGame), false);
assert.equal(merchantHasNews({ ...newRenGame, tutorial: boughtTutorial }), true);
assert.equal(merchantHasNews({ ...newRenGame, tutorial: briefed }), false);
assert.deepEqual(activeQuests({ ...newGame(), quests: ['goblin'], questClaimed: milestones }).map(q => q.id), ['goblin']);

const caveStatRandom = Math.random; Math.random = () => 0; const caveStats = makeEnemyStats(4, 'golem', 'cave'), plainStats = makeEnemyStats(4, 'golem', 'tower'); Math.random = caveStatRandom; assert.equal(caveStats.enemyMaxHealth, Math.ceil(plainStats.enemyMaxHealth * .75)); assert.equal(caveStats.enemyPower, Math.ceil(plainStats.enemyPower * .75));
assert.equal(merchantTips.length, 10); for (let last = 0; last < 10; last++) { assert.notEqual(pickMerchantTip(last, () => 0), last); assert.notEqual(pickMerchantTip(last, () => .999), last); }
const themeStorage = globalThis.localStorage; globalThis.localStorage = { getItem: () => null }; assert.equal(defaultTheme(), 'dark'); globalThis.localStorage = { getItem: () => 'light' }; assert.equal(defaultTheme(), 'light'); globalThis.localStorage = { getItem: () => 'unexpected' }; assert.equal(defaultTheme(), 'dark'); if (themeStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = themeStorage;

const throwingStorage = globalThis.localStorage; globalThis.localStorage = { getItem: () => { throw new Error('storage blocked'); } }; assert.equal(defaultTheme(), 'dark'); if (throwingStorage === undefined) delete globalThis.localStorage; else globalThis.localStorage = throwingStorage;


const twinTiming = { role: 'twin_fang', value: 8 }; assert.deepEqual(attackHitSchedule(twinTiming), [0, 600]); assert.equal(attackAnimationDuration(twinTiming), 1320);
const tripleTiming = { role: 'triple_cut', value: 3 }; assert.deepEqual(attackHitSchedule(tripleTiming), [0, 600, 1080]); assert.equal(attackAnimationDuration(tripleTiming), 1584);
const longTiming = { role: 'blade_storm', value: 20 }, longHits = attackHitSchedule(longTiming); assert.equal(longHits.length, 20); assert(longHits.every((time, index) => index === 0 || time > longHits[index - 1])); assert(attackAnimationDuration(longTiming) < 4000); assert(attackAnimationDuration(longTiming) > longHits.at(-1)); assert.equal(hitInterval(19, 20), 100);
const finishingBarrage = { role: 'rubber_barrage', value: 4, level: 1 };
assert.equal(attackHitsBeforeDefeat({ ...newGame(), enemyHealth: 2 }, finishingBarrage), 1);
assert.equal(attackHitsBeforeDefeat({ ...newGame(), enemyHealth: 2, enemyBlock: 8 }, finishingBarrage), 3);
assert.equal(attackHitsBeforeDefeat({ ...newGame(), battleEnemies: [{ enemyHealth: 2 }, { enemyHealth: 12 }] }, finishingBarrage), 3);
assert.equal(attackHitsBeforeDefeat({ ...newGame(), enemyHealth: 7 }, finishingBarrage, 10), 1);

// Power grants one damage for every five complete points, independently of gear.
const powerCard = { role: 'slash', value: 9 };
for (const [power, expected] of [[0, 9], [1, 9], [4, 9], [5, 10], [9, 10], [10, 11]]) {
  assert.equal(attackDamagePerHit({ ...newGame(), power }, powerCard), expected);
}
assert.equal(attackDamagePerHit({ ...newGame(), power: 4, equipment: ['relic'] }, powerCard), 12);
assert.equal(attackDamagePerHit({ ...newGame(), power: 10 }, { role: 'stab', value: 3 }), 3);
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

const packDiscovery = addPackToGame({ ...createRun(true), gold: 300 }, [{ id: 'new-card', role: 'lightning_cloud', value: 5 }], 'standard');
assert(!knownCardRoles(packDiscovery).includes('lightning_cloud'));
const revealedPack = markCardsSeen(packDiscovery, packDiscovery.pendingPack);
assert(knownCardRoles(revealedPack).includes('lightning_cloud'));
assert.strictEqual(markCardsSeen(revealedPack, packDiscovery.pendingPack), revealedPack);
assert(knownCardRoles(resolvePackCards(packDiscovery, ['new-card'], 'sell')).includes('lightning_cloud'));

const rarityBoundaries = [
  ['common', .599, .349], ['uncommon', .6, .35], ['uncommon', .869, .679],
  ['rare', .87, .68], ['rare', .969, .899], ['epic', .97, .9],
  ['epic', .994, .979], ['legendary', .995, .98],
];
for (const [rarity, normalRoll, rareRoll] of rarityBoundaries) {
  assert(rollChestCards(false, () => normalRoll).every(card => cardRarity(card) === rarity));
  assert(rollChestCards(true, () => rareRoll).every(card => cardRarity(card) === rarity));
}

// Expedition progression is positional, including on lower-level runs.
const permutations = new Set(Array.from({ length: 30 }, () => createExpedition().order.join('/')));
assert(permutations.size > 1);
for (const order of permutations) {
  const stops = order.split('/');
  assert.deepEqual([...new Set(stops.slice(0, 4))].sort(), ['desert', 'field', 'forest', 'peaks']);
  assert.equal(stops[4], 'tower');
}
let expedition = createExpedition('peaks');
assert.equal(expedition.revealed, 0);
let totalRooms = 0;
while (totalRooms < 17) {
  const area = expedition.order[expedition.index];
  const data = createRouteRoom(expedition, 1);
  const bossRoom = area !== 'tower' && expedition.room === 3;
  const chestArea = createRouteChestArea(expedition);
  const roomGame = { ...newGame(), route: expedition, worldAreas: { [area]: data }, chestAreas: { [area]: chestArea } };
  assert.equal(routeExitReady(roomGame), false);
  const roster = data.roster;
  if (bossRoom) {
    assert.equal(roster.length, 1);
    assert(roster[0].elite);
    assert.equal(roster[0].guards, undefined);
    assert.equal(roster[0].name, { field: 'Goblin King', desert: 'Sand Pharaoh', peaks: 'Frost Giant', forest: 'Moon Wolf' }[area]);
  } else if (area === 'tower') {
    assert(roster.length >= 3);
    assert(roster.every(enemy => !enemy.boss));
  } else assert.equal(roster.length, expedition.room + 1);
  const cleared = { ...data, defeatedUntil: Object.fromEntries(roster.map(foe => [foe.id, true])) };
  assert.deepEqual(visibleAreaEnemies(cleared, Number.MAX_SAFE_INTEGER), []);
  let afterBattle = { ...roomGame, worldAreas: { [area]: cleared } };
  totalRooms++;
  if (totalRooms < 17) {
    const chest = chestArea.chests[0];
    assert(chest.x < 94);
    assert.equal(chest.rare, bossRoom || area === 'tower');
    assert(!routeExitReady(afterBattle));
    const choices = rollChestCards(chest.rare, () => .4);
    assert.equal(new Set(choices.map(card => card.role)).size, 3);
    assert.strictEqual(claimRoomChest(roomGame, area, chest.id, null, choices), roomGame);
    const chestOre = rollChestOre(afterBattle, null, sequence([.1, .3]));
    const oreFreeSlots = { ...afterBattle, bagCapacity: 1, backpack: [] };
    assert.equal(chestOre, 'iron_ore');
    assert.equal(rollChestOre(oreFreeSlots, 'common', () => .1), null);
    assert.equal(rollChestOre(afterBattle, null, () => .25), null);
    afterBattle = claimRoomChest(afterBattle, area, chest.id, null, choices, chestOre);
    assert.equal(afterBattle.pendingChestOre, 'iron_ore');
    assert(afterBattle.backpack.includes('junk:iron_ore'));
    assert(afterBattle.gold > roomGame.gold);
    assert.equal(afterBattle.pendingChestGold, afterBattle.gold - roomGame.gold);
    if (bossRoom) assert.equal(afterBattle.route.revealed, expedition.index + 2);
    assert.strictEqual(claimRoomChest(afterBattle, area, chest.id, null, choices), afterBattle);
    assert(!routeExitReady(afterBattle));
    const reloaded = migrateGame(JSON.parse(JSON.stringify(afterBattle)));
    assert.deepEqual(reloaded.pendingChestCards.map(card => card.id), choices.map(card => card.id));
    assert(choices.every(card => knownCardRoles(reloaded).includes(card.role)));
    assert.strictEqual(chooseChestCard(reloaded, 'unknown-card'), reloaded);
    const skipped = chooseChestCard(reloaded, null);
    assert.deepEqual(skipped.pendingChestCards, []);
    assert.equal(skipped.pendingChestGold, 0);
    assert.equal(skipped.gold, reloaded.gold);
    assert.strictEqual(skipped.cards, reloaded.cards);
    assert.strictEqual(skipped.draw, reloaded.draw);
    assert.strictEqual(skipped.questProgress, reloaded.questProgress);
    assert.strictEqual(chooseChestCard(skipped, null), skipped);
    assert(routeExitReady(skipped));
    afterBattle = chooseChestCard(reloaded, choices[0].id);
    assert.equal(afterBattle.gold, reloaded.gold);
    assert.equal(afterBattle.pendingChestGold, 0);
    assert.equal(afterBattle.cards.length, roomGame.cards.length + 1);
    assert(afterBattle.cards.some(card => card.id === choices[0].id));
    assert(!afterBattle.cards.some(card => card.id === choices[1].id));
    assert.strictEqual(chooseChestCard(afterBattle, choices[1].id), afterBattle);
    assert(routeExitReady(afterBattle));
    const next = nextRouteRoom(afterBattle.route);
    assert.equal(routeClearCount(next), totalRooms);
    const campSave = migrateGame(JSON.parse(JSON.stringify({ ...afterBattle, route: next })));
    assert.deepEqual(campSave.route, next);
    expedition = next;
  } else {
    const enemies = roster.map(enemy => ({ enemyHealth: 0, enemyAppearance: { ...enemy, area: 'tower', towerFloor: 5 } }));
    const wonExpedition = awardGroupVictory({ ...roomGame, battleEnemies: enemies });
    assert.equal(wonExpedition.result, 'You win!');
    assert.equal(wonExpedition.route.won, false);
    assert.equal(routeClearCount(wonExpedition.route), 16);
    assert.equal(routeExitReady(wonExpedition), true);
  }
}
assert(createEnemies('cave').every(enemy => enemy.x < 55));
assert(!activeQuests({ ...explorer, quests: ['forest_clear'], tutorial: { skipped: true, renLilyTalked: true } }).some(quest => quest.id === 'forest_clear'));
const rarityRanks = { common: 0, uncommon: 1, rare: 2, epic: 3, legendary: 4 }; const sortedCollection = cardCollectionCatalog().map(card => rarityRanks[cardRarity(card)]); assert(sortedCollection.every((rank, i) => i === 0 || rank >= sortedCollection[i - 1]));
const towerRng = Math.random; Math.random = () => 0; const baselineStats = makeEnemyStats(10, 'golem', 'tower'); for (const area of ['desert', 'peaks', 'forest']) { const changedStats = makeEnemyStats(10, 'golem', area); assert.equal(changedStats.enemyMaxHealth, Math.ceil(baselineStats.enemyMaxHealth * .6)); assert.equal(changedStats.enemyMove.damage, Math.max(1, Math.round(baselineStats.enemyMove.damage * .6))); } Math.random = towerRng;

assert.equal(xpNeeded(10), 475); assert.equal(xpNeeded(11), 594); assert.equal(xpNeeded(12), 743);
// Base gold is consistent across enemy types. Each route room adds 20%.
for (const zone of ['field', 'cave', 'desert', 'peaks', 'forest', 'tower']) {
  const reward = awardVictory({ ...newGame(10), enemyAppearance: { type: 'foe', level: 10, area: zone } });
  assert.equal(reward.reward.gold, 56, zone);
}
const balanceRoute = createExpedition('desert');
const nextBalanceRoom = nextRouteRoom(balanceRoute);
const newBalanceArea = nextRouteRoom({ ...balanceRoute, room: 3 });
assert.equal(routeEnemyMultiplier(balanceRoute), 1);
assert.equal(routeEnemyMultiplier(nextBalanceRoom), 1.1);
assert.equal(routeEnemyMultiplier(newBalanceArea) / routeEnemyMultiplier({ ...balanceRoute, room: 3 }), 1.25);
assert.equal(routeGoldMultiplier(nextBalanceRoom), 1.2);
assert(Math.abs(routeGoldMultiplier(newBalanceArea) / routeGoldMultiplier({ ...balanceRoute, room: 3 }) - 1.2) < 1e-10);
const roomReward = { ...newGame(), route: nextBalanceRoom, enemyAppearance: { type: 'foe', area: 'desert' } };
assert.equal(awardVictory(roomReward).reward.gold, 67);
assert.equal(awardVictory({ ...roomReward, defeatCounts: { foe: 100 } }).reward.gold, 67);
{
  // Expedition boss actions use the normal player and enemy turn paths.
  assert.equal(routeHealthMultiplier(nextBalanceRoom), 1.17);
  assert.equal(routeHealthMultiplier({ ...balanceRoute, index: 4, room: 2 }) /
    routeHealthMultiplier({ ...balanceRoute, index: 4, room: 1 }), 1.75);
  const bossFixture = (type, round = 1, health = 50) => {
    const owner = newGame(5);
    const boss = {
      ...readEnemy(owner), enemyAppearance: { id: 'boss', type, boss: true, area: 'field', routeScale: 1 },
      enemyMaxHealth: 50, enemyHealth: health, enemyPower: 6,
    };
    return planEnemyIntents(projectEnemy({ ...owner, phase: 'enemy', bossRound: round,
      battleEnemies: [boss], targetEnemy: 0, enemyTurnIndex: 0 }, boss));
  };
  const frost = bossFixture('frost_giant', 3);
  assert.equal(frost.enemyMove.bossAbility, 'slam');
  const frozen = drawBattleHand(frost);
  assert.equal(frozen.hand.length, 4);
  assert.equal(frozen.frozenCardId, frozen.hand[0].id);
  assert.equal(canPlayBattleCard({ ...frozen, energy: 10 }, frozen.hand[0]), false);
  const pharaoh = bossFixture('sand_pharaoh');
  const pharaohHand = drawBattleHand(pharaoh);
  assert.equal(pharaohHand.hand.length, 3);
  const shield = { id: 'debug-shield', role: 'blk', value: 5, level: 1 };
  const cursed = resolveBattleCard({ ...pharaohHand, hand: [shield], energy: 5 }, shield);
  assert.equal(cursed.playerStatus.kind, 'poison');
  assert.equal(cursed.playerStatus.turns, 1);
  assert(cursed.health < pharaohHand.health);
  const cleave = bossFixture('goblin_king', 1).enemyMove;
  const scepter = bossFixture('goblin_king', 2).enemyMove;
  assert.equal(cleave.id, 'goblin_king_cleave');
  assert.equal(scepter.id, 'goblin_king_scepter');
  assert(scepter.damage > cleave.damage);
  const summoned = resolveEnemyTurn(bossFixture('goblin_king', 3));
  assert.equal(summoned.enemyMove.id, 'goblin_king_call');
  assert.equal(summoned.battleEnemies[1].enemyMove.id, 'goblin_minion_jab');
  assert.equal(summoned.battleEnemies.filter(unit => unit.enemyAppearance.summoned).length, 1);
  const woundedKing = { ...summoned.battleEnemies[0], enemyHealth: 20 };
  const minion = summoned.battleEnemies[1];
  const sacrifice = planEnemyIntents(projectEnemy({ ...summoned, phase: 'enemy', enemyAttackLanded: 0,
    bossRound: 4, battleEnemies: [woundedKing, minion] }, woundedKing));
  assert.equal(sacrifice.enemyMove.id, 'goblin_king_sacrifice');
  const healedKing = resolveEnemyTurn(sacrifice);
  assert.equal(healedKing.battleEnemies[0].enemyHealth - woundedKing.enemyHealth,
    minion.enemyHealth - healedKing.battleEnemies[1].enemyHealth);
  const moonWolf = bossFixture('moon_wolf', 1, 20);
  const claw = resolveEnemyTurn(moonWolf);
  assert.equal(claw.battleEnemies.filter(enemy => enemy.enemyAppearance.type === 'wolf_pup').length, 3);
  assert.equal(advanceEnemyQueue(claw).enemyMove.name, 'Moon Fang');
  const oldPups = Array.from({ length: 6 }, (_, index) => ({
    ...claw.battleEnemies[1],
    enemyAppearance: { ...claw.battleEnemies[1].enemyAppearance, id: `old-pup-${index}` },
    enemyHealth: index < 2 ? 0 : 5,
  }));
  const oldBattle = migrateGame({ ...claw, battleEnemies: [claw.battleEnemies[0], ...oldPups],
    enemyTurnIndex: 6, targetEnemy: 5 });
  assert.equal(oldBattle.battleEnemies.length, 4);
  assert.equal(oldBattle.battleEnemies[oldBattle.enemyTurnIndex].enemyAppearance.id, 'old-pup-5');
  assert.equal(oldBattle.battleEnemies[oldBattle.targetEnemy].enemyAppearance.id, 'old-pup-4');
  assert(oldBattle.battleEnemies.slice(1).every(enemy => enemy.enemyHealth > 0));

}
const routeStatRandom = Math.random;
try {
  Math.random = () => 0;
  const baseStats = makeEnemyStats(1, 'scorpion', 'desert', true, 1, routeEnemyMultiplier(balanceRoute));
  const deeperStats = makeEnemyStats(2, 'scorpion', 'desert', true, 1, routeEnemyMultiplier(nextBalanceRoom));
  assert.equal(deeperStats.enemyHealth, Math.ceil(baseStats.enemyHealth * 1.1));
  assert.equal(deeperStats.enemyMove.damage, Math.round(baseStats.enemyMove.damage * 1.1));
} finally {
  Math.random = routeStatRandom;
}
const legacyCrops = { ...newGame(), gold: 50, backpack: ['crop:wheat'] };
assert.equal(sellVendorItem(legacyCrops, 0, 'merchant').gold, 68);

const groupRewardRandom = Math.random;
Math.random = () => 0;
const groupEnemy = i => ({ enemyAppearance: { id: i, type: `foe${i}`, level: 1, area: 'field' }, enemyHealth: 0 });
for (const [count, expected] of [[1, 56], [2, 112], [3, 168]]) {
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
const drainFlight = startPetAttack({ ...drainGame, enemyBlock: 1 });
const drainImpact = landPetAttack(drainFlight);
assert.equal(drainFlight.health, 50);
assert.equal(drainFlight.enemyHealth, 20);
assert.equal(drainImpact.phase, 'pet-attack');
assert.equal(drainImpact.petCue.damage, petEffectiveTraits(drainGame.pets[0]).drain - 1);
assert.equal(drainImpact.health, 50 + drainImpact.petCue.damage);
assert.equal(drainImpact.enemyBlock, 0);
assert.strictEqual(landPetAttack(drainImpact), drainImpact);
const stunFlight = resolvePetAttack(drainImpact);
assert.equal(stunFlight.petCue.type, 'stun');
assert.equal(stunFlight.health, drainImpact.health);
assert.equal(stunFlight.enemyHealth, drainImpact.enemyHealth);
assert.equal(stunFlight.stunTurns, 0);
assert.equal(landPetAttack(stunFlight).stunTurns, 1);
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


const dynamiteRandom = Math.random; Math.random = () => .2;


Math.random = dynamiteRandom;


const maxDynamite = { ...newGame(), gold: 100000, specialCards: [{ id: 'max-dyn', role: 'dynamite', level: 4 }] };


assert.equal(breedCost([{ rarity: 'common', attack: 2 }, { rarity: 'rare', block: 2, heal: 2 }]), 143);
const newTraitsRng = Math.random; Math.random = () => 0;
const drawTraitGame = { ...newGame(), pets: [{ drawChance: 25 }], activePet: 0, hand: [], discard: [], draw: Array.from({ length: 5 }, (_, i) => ({ id: `draw-${i}` })) };
let bonusDrawTurn = startPlayerTurn(drawTraitGame); while (bonusDrawTurn.phase === 'pet-block') bonusDrawTurn = finishPetBlock(bonusDrawTurn); assert.equal(bonusDrawTurn.hand.length, 5);
const silentPassivePet = { ...newGame(), pets: [{ attackPercent: 20, weakenPercent: 5, xpPercent: 10 }], activePet: 0, hand: [] };
const silentPassiveTurn = startPlayerTurn(silentPassivePet); assert.equal(silentPassiveTurn.phase, 'player'); assert.equal(silentPassiveTurn.petCue, null);
const attackTraitGame = { ...newGame(), power: 0, pets: [{ attackPercent: 20 }], activePet: 0 };
assert.equal(attackDamagePerHit(attackTraitGame, { role: 'stab', value: 10 }), Math.ceil(10 * (1 + petEffectiveTraits(attackTraitGame.pets[0]).attackPercent / 100)));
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
const highInheritanceEgg = breedEgg(parentA, parentB, () => .89);
assert.ok(rollPet(highInheritanceEgg).attack > 0 && rollPet(highInheritanceEgg).block > 0);
const inheritanceBoundaryEgg = breedEgg(parentA, parentB, () => .9);
assert.equal(isDudPet(rollPet(inheritanceBoundaryEgg)), true);
assert.equal(noInheritance.offspring.attack, 0); assert.equal(noInheritance.offspring.block, 0);
const matchingParentRolls = [.1, .1, .9];
const partialMatching = breedEgg(parentA, { ...parentB, attack: 4, block: 0 }, () => matchingParentRolls.shift() ?? .9);
assert.equal(partialMatching.offspring.attack, Math.ceil(petPotentialTraits(parentA).attack * 1.15));

assert.equal(petSalePrice({ rarity: 'rare', attack: 4 }), 60);
assert.equal(petSalePrice({ rarity: 'rare', attack: 4, heal: 3 }), 84);
assert.equal(petSalePrice({ rarity: 'rare', attack: 4, heal: 3, block: 4 }), 96);
const multiTraitSale = sellPetFromGame({ ...newGame(), gold: 0, pets: [{ rarity: 'rare', attack: 4, heal: 3 }], activePet: null }, 0);
assert.equal(multiTraitSale.gold, 84);

assert.equal(petCapacityUpgradeCost(5), 300); assert.equal(petCapacityUpgradeCost(10), 450); assert.equal(petCapacityUpgradeCost(15), 675);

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
assert.equal(attackDamagePerHit(relicTest, { role: 'stab', value: 8 }), 10);
const shieldTest = { ...newGame(), equipment: ['relic'], hand: [shieldCard], energy: 5 };
assert.equal(resolveBattleCard(shieldTest, shieldCard).block, 19);
assert.equal(attackDamagePerHit({ ...newGame(), health: 39, maxHealth: 100, equipment: ['widows_ring'] }, { role: 'stab', value: 8 }), 12);
assert.equal(attackDamagePerHit({ ...newGame(), health: 40, maxHealth: 100, equipment: ['widows_ring'] }, { role: 'stab', value: 8 }), 8);
assert.equal(petEnemyMultiplier({ ...newGame(), equipment: ['vest'] }), .75);
assert.equal(handLimit({ ...newGame(), equipment: ['scholars_deck'] }), 6);
assert.equal(startPlayerTurn({ ...newGame(), health: 40, maxHealth: 100, equipment: ['blood_ring'] }).health, 50);
assert.equal(petCollectionCapacity({ ...newGame(), petCapacity: 5, equipment: ['pet_satchel'] }), 8);
const expandedPetCollection = { ...newGame(), gold: 10000, petCapacity: 15, equipment: ['pet_satchel'] };
assert.equal(petCollectionCapacity(buyCapacityUpgrade(expandedPetCollection, 'pet-capacity')), 23);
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
assert.equal(highInheritanceEgg.inheritanceScore, 100);
assert.equal(partialInheritance.inheritanceScore, 50);
assert.equal(noInheritance.inheritanceScore, 0);
assert.equal(partialMatching.inheritanceScore, 50);
assert.equal(makeEgg(partialInheritance, 123).inheritanceScore, 50);
const lateCard = { id: 'late', role: 'slash', value: 9, level: 10 };
assert(cardUpgradeCost({ ...lateCard, level: 9 }) > 0);
assert.equal(cardUpgradeCost(lateCard), null);
const oversizedCard = { role: 'rubber_barrage', id: 'max-rubber', value: 363, level: 20, hits: 42 };
assert.deepEqual(migrateGame({ ...newGame(), cards: [oversizedCard] }).cards[0], { ...oversizedCard, value: 38, level: 10, hits: 22 });
const oversizedStorm = { role: 'blade_storm', id: 'old-storm', value: 12, level: 10, rarity: 'rare' };
const migratedStorm = migrateGame({ ...newGame(), cards: [oversizedStorm], hand: [oversizedStorm] });
assert.deepEqual(migratedStorm.cards[0], { ...oversizedStorm, value: 7, level: 5, rarity: 'epic' });
assert.deepEqual(migratedStorm.hand[0], migratedStorm.cards[0]);
assert.equal(cardUpgradeCost(migratedStorm.cards[0]), null);
assert.ok(cardUpgradeCost({ ...migratedStorm.cards[0], level: 4 }) > 0);
assert.ok(cardUpgradeCost({ ...oversizedCard, level: 9 }) > 0);
assert.equal(cardUpgradeCost({ ...oversizedCard, level: 10 }), null);
assert.equal(cardRarity({ ...oversizedCard, rarity: 'epic' }), 'legendary');
const deckRemoval = { ...newGame(), gold: 1000, cards: [lateCard, oversizedCard], hand: [lateCard], draw: [lateCard], discard: [lateCard] };
const thinned = removeDeckCard(deckRemoval, lateCard.id);
assert.equal(thinned.gold, 900);
assert.equal(cardRemovalCost(thinned), 110);
assert.equal(cardRemovalCost({ cardRemovalCount: 3 }), 133);
assert.deepEqual(thinned.cards, [oversizedCard]);
assert.deepEqual([thinned.hand, thinned.draw, thinned.discard], [[], [], []]);
assert.equal(removeDeckCard(thinned, oversizedCard.id), thinned);
assert.equal(removeDeckCard({ ...deckRemoval, gold: 99 }, lateCard.id).cards.length, 2);
const visiting = { ...deckRemoval, cards: [...deckRemoval.cards, newGame().cards[0]] };
const removedThisVisit = removeDeckCard(visiting, lateCard.id);
assert.equal(removedThisVisit.cardRemovedThisVisit, true);
assert.strictEqual(removeDeckCard(removedThisVisit, oversizedCard.id), removedThisVisit);
assert.equal(migrateGame(JSON.parse(JSON.stringify(removedThisVisit))).cardRemovedThisVisit, true);
const nextVisit = removeDeckCard({ ...removedThisVisit, cardRemovedThisVisit: false }, oversizedCard.id);
assert.equal(nextVisit.gold, 790);
assert.equal(nextVisit.cardRemovalCount, 2);

const additions = {
  soulreap: [2, 'legendary'], moonpiercer: [2, 'rare'], thorn_lash: [2, 'rare'], ember_jab: [2, 'uncommon'],
  mist_step: [1, 'epic'], stone_oath: [2, 'uncommon'], thorn_ward: [1, 'rare'], moonwell_sip: [2, 'epic'], stone_skin: [3, 'epic'],
};
for (const [role, [cost, rarity]] of Object.entries(additions)) {
  const card = shopCards.find(item => item.role === role);
  assert.equal(cardCost(card), cost, role);
  assert.equal(cardRarity(card), rarity, role);
}
const expeditionCard = role => ({ ...shopCards.find(card => card.role === role), id: role, level: 1 });
const expeditionFight = (card, overrides = {}) => ({
  ...newGame(), cards: [card], hand: [card], draw: [], discard: [], energy: 9, enemyHealth: 60, enemyMaxHealth: 60,
  enemyMove: { id: 'test-strike', name: 'Strike', damage: 8, hits: 1 }, ...overrides,
});
const soulreap = expeditionCard('soulreap');
const soulTargets = [4, 8, 40].map((enemyHealth, index) => ({ ...foes[index], enemyHealth, enemyBlock: 0 }));
const soulCast = expeditionFight(soulreap, { health: 40, battleEnemies: soulTargets, targetEnemy: 0 });
const soulResult = resolveBattleCard(soulCast, soulreap);
assert.deepEqual(soulResult.battleEnemies.map(enemy => enemy.enemyHealth), [0, 0, 28]);
assert.equal(soulResult.health, 64);
assert.equal(soulResult.cards[0].soulreapBonus, 2);
assert.equal(soulResult.discard[0].soulreapBonus, 2);
assert.equal(attackDamagePerHit(newGame(), migrateGame(JSON.parse(JSON.stringify(soulResult))).cards[0]), 14);
const moonpiercer = expeditionCard('moonpiercer');
const throughShield = resolveBattleCard(expeditionFight(moonpiercer, { enemyBlock: 10 }), moonpiercer);
assert.equal(throughShield.enemyHealth, 47);
assert.equal(throughShield.enemyBlock, 10);
const thornLash = expeditionCard('thorn_lash');
const lashEnemies = [0, 5, 20].map((enemyBlock, index) => ({ ...foes[index], enemyHealth: 60, enemyBlock }));
const lashed = resolveBattleCard(expeditionFight(thornLash, { battleEnemies: lashEnemies, targetEnemy: 0 }), thornLash);
assert.deepEqual(lashed.battleEnemies.map(enemy => enemy.enemyHealth), [49, 54, 60]);
assert.deepEqual(lashed.battleEnemies.map(enemy => enemy.bleed || []), [[{ value: 3, turns: 2 }], [{ value: 2, turns: 2 }], []]);
const bleedingEnemy = lashed.battleEnemies[0];
const bleedTurn = resolveEnemyTurn({ ...expeditionFight(thornLash), ...bleedingEnemy, phase: 'enemy' });
assert.equal(bleedTurn.enemyHealth, 46);
assert.deepEqual(bleedTurn.bleed, [{ value: 3, turns: 1 }]);
const emberJab = expeditionCard('ember_jab');
const emberJabResult = resolveBattleCard(expeditionFight(emberJab), emberJab);
assert.equal(emberJabResult.enemyHealth, 52);
assert.deepEqual(emberJabResult.burn, [{ value: 2, turns: 2 }]);
const mistStep = expeditionCard('mist_step');
const extraMist = { ...mistStep, id: 'second-mist' };
const mistCast = resolveBattleCard(expeditionFight(mistStep, { hand: [mistStep, extraMist], draw: [extraMist], energy: 4, shadowTurns: 3, block: 9, enemyMove: { damage: 8, hits: 2 } }), mistStep);
assert.deepEqual(mistCast.hand, []);
assert.deepEqual(mistCast.draw, []);
assert.deepEqual(mistCast.shadowAttacks, []);
assert.equal(mistCast.energy, 3);
const mistHit = resolveEnemyTurn(startShadowAttack(mistCast));
assert.equal(mistHit.health, 100);
assert.equal(mistHit.block, 9);
assert.equal(mistHit.playerImpact.dodged, true);
assert.equal(mistHit.mistStep, false);
assert.equal(resolveEnemyTurn(mistHit).playerImpact.absorbed, 8);
assert.equal(migrateGame({ ...mistCast, hand: [extraMist] }).hand.length, 0);
const oath = expeditionCard('stone_oath');
assert.equal(resolveBattleCard(expeditionFight(oath), oath).block, 25);
const ward = expeditionCard('thorn_ward');
const wardCast = resolveBattleCard(expeditionFight(ward, { enemyMove: { damage: 4, hits: 2 } }), ward);
assert.equal(wardCast.block, 12);
const wardHit = resolveEnemyTurn(startShadowAttack(wardCast));
assert.deepEqual(wardHit.poison, [{ source: 'thorn_ward', value: 3, turns: 2 }]);
const wardHitAgain = resolveEnemyTurn(wardHit);
assert.deepEqual(wardHitAgain.poison, wardHit.poison);
assert.equal(startPlayerTurn(advanceEnemyQueue(wardHitAgain)).thornWardTurns, 1);
const sip = expeditionCard('moonwell_sip');
const sipped = resolveBattleCard(expeditionFight(sip, { health: 10, maxHealth: 140 }), sip);
assert.equal(sipped.health, 59);
assert.deepEqual(sipped.usedBattleCards, ['moonwell_sip']);
const sipAgain = { ...sipped, hand: [sip] };
assert.strictEqual(resolveBattleCard(sipAgain, sip), sipAgain);
const skin = expeditionCard('stone_skin');
const skinCast = resolveBattleCard(expeditionFight(skin, { block: 6 }), skin);
assert.equal(skinCast.block, 36);
const skinHit = resolveEnemyTurn(startShadowAttack(skinCast));
assert.equal(skinHit.block, 28);
const skinSecondTurn = startPlayerTurn(advanceEnemyQueue(skinHit));
assert.equal(skinSecondTurn.stoneSkinTurns, 1);
assert.equal(skinSecondTurn.block, 28);
const skinExpires = startPlayerTurn(advanceEnemyQueue(resolveEnemyTurn(startShadowAttack(skinSecondTurn))));
assert.equal(skinExpires.stoneSkinBlock, 0);
assert.equal(skinExpires.block, 0);
const skinBreaks = resolveEnemyTurn(startShadowAttack({ ...skinCast, enemyMove: { damage: 45, hits: 1 } }));
assert.equal(skinBreaks.health, 91);
assert.equal(skinBreaks.stoneSkinTurns, 0);
assert.equal(skinBreaks.stoneSkinBlock, 0);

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


// Overlapping notice ranges share one conversation partner and use individual cooldowns.
{
  const introduced = { Merchant: true, Upgrade: true };
  const residents = [
    { name: 'Merchant', x: 27, center: 21, moving: false, pause: 10 },
    { name: 'Upgrade', x: 32, center: 33, moving: false, pause: 10 },
  ];
  const tick = (state, x, now) => {
    const random = Math.random;
    Math.random = () => .5;
    try { return advanceCampResidents(state, x, 'right', introduced, { skipped: true }, now); }
    finally { Math.random = random; }
  };
  const awaiting = tick(residents, 25, 1000);
  const engaged = tick(awaiting, 25, 3000);
  assert.deepEqual(engaged.filter(npc => npc.stareEngaged).map(npc => npc.name), ['Merchant']);
  const left = tick(engaged, 28, 3100);
  assert.equal(left[0].stareCooldownUntil, 303100);
  assert.equal(left[1].stareSince, 3100);
  assert.equal(tick(left, 25, 3200)[0].stareSince, null);
  assert.equal(tick(tick(left, 10, 3200), 25, 303100)[0].stareSince, 303100);
}
