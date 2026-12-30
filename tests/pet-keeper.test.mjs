import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { build } from 'esbuild';
import { readFile, writeFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const source = (await readFile(`${root}/src/main.jsx`, 'utf8')).replace("createRoot(document.getElementById('root')).render(<App />);", `import { renderToStaticMarkup } from 'react-dom/server';\nexport const renderKeeper = props => renderToStaticMarkup(<PetKeeper {...props} />); export const renderInfo = () => renderToStaticMarkup(<PetInfo />); export const renderPreview = props => renderToStaticMarkup(<BreedPreview {...props} />);`);
const result = await build({ stdin: { contents: source, resolveDir: `${root}/src`, sourcefile: 'test-entry.jsx', loader: 'jsx' }, bundle: true, write: false, platform: 'node', format: 'cjs', loader: { '.css': 'empty' } });
const temp = path.join(tmpdir(), 'grimdraw-pet-keeper-bundle.cjs'); await writeFile(temp, result.outputFiles[0].text);
const { renderKeeper, renderInfo, renderPreview } = await import(pathToFileURL(temp).href + '?run=' + Date.now());
const parents = [{ name: 'Moss', rarity: 'common', icon: '🦊', attack: 2, xp: 300 }, { name: 'Nimbus', rarity: 'rare', icon: '🐢', block: 4, xp: 300 }];
const game = { gold: 300, pets: parents, petCapacity: 3, activePet: 0, eggs: [{ type: 'common', parents }, 'common'], eggShop: { stock: ['common', 'uncommon', 'rare'], sold: ['rare'], refreshAt: Date.now() + 180000 } };
const noop = () => {};
const props = { game, petTab: 'buy', setPetTab: noop, breedSelection: [], setBreedSelection: noop, petReveal: null, buyEgg: noop, hatchEgg: noop, setGame: noop, fuseEggs: noop, breedPets: noop, sellPet: noop, sellEgg: noop };
for (const tab of ['buy', 'breed', 'sell']) {
  const html = renderKeeper({ ...props, petTab: tab });
  assert.match(html, /Buy Egg/); assert.match(html, /Breed/); assert.match(html, /Sell/); assert.doesNotMatch(html, />Info<\/button>/); assert.doesNotMatch(html, />Fuse<\/button>/);
  if (tab === 'buy') { assert.doesNotMatch(html, /Your eggs/); assert.match(html, /Egg pack · 3 eggs/); assert.doesNotMatch(html, />Hatch<\/button>/); assert.match(html, /egg-shop-card egg-common/); assert.match(html, /egg-shop-card egg-uncommon/); assert.match(html, /egg-shop-card egg-rare/); assert.doesNotMatch(html, /egg-shop-card egg-epic/); assert.doesNotMatch(html, /egg-shop-card egg-legendary/); assert.match(html, /Sold out/); assert.match(html, /290 gold/); assert.match(html, /Buy · <span class="gold-price">100 gold/); }
  if (tab === 'breed') { assert.match(html, /Moss/); assert.match(html, /Nimbus/);  assert.doesNotMatch(html, /parents remain/); }
  if (tab === 'sell') { assert.match(html, /Sell eggs/); assert.match(html, /Common Egg/); assert.match(html, /Sell · 20 gold/); assert.match(html, /Sell · 60 gold/); }

}
const equippedSales = renderKeeper({ ...props, game: { ...game, petSlots: 2, activePets: [1, 0] }, petTab: 'sell' });
assert.match(equippedSales, /Equipped · Slot 1/); assert.match(equippedSales, /Equipped · Slot 2/);
const info = renderInfo(); assert.match(info, /Pet collection/); assert.match(info, /parents remain/i); assert.match(info, /10% chance/); assert.match(info, /75% total/);
console.log('Pet keeper rendering checks passed for three tabs and the info popup.');

const availableGame = { ...game, pets: [...parents, { name: 'Previously bred', rarity: 'rare', attack: 4, bred: true }, { name: 'Traitless', rarity: 'common', parents: ['A', 'B'] }] };
const availableHtml = renderKeeper({ ...props, game: availableGame, petTab: 'breed' });
assert.match(availableHtml, /Moss/); assert.match(availableHtml, /Nimbus/); assert.doesNotMatch(availableHtml, /Previously bred/); assert.doesNotMatch(availableHtml, /Traitless/);
const preview = renderPreview({ parents, game: { ...game, backpack: [], bagCapacity: 10 }, onClose: noop, onBreed: noop });
assert.match(preview, /Breeding preview/); assert.match(preview, /Moss/); assert.match(preview, /Nimbus/); assert.match(preview, /Possible traits/); assert.match(preview, /results vary/); assert.match(preview, /Breed ·/); assert.match(preview, /breed-trait-arrow/); assert.match(preview, /pet-trait-attack/); assert.doesNotMatch(preview, /80% chance|5–15%|incubation/);
const matchingPreview = renderPreview({ parents: [{ ...parents[0], block: 2 }, parents[1]], game: { ...game, backpack: [], bagCapacity: 10 }, onClose: noop, onBreed: noop });
assert.match(matchingPreview, /Matching traits can combine/); assert.equal((matchingPreview.match(/breed-trait-match/g) || []).length, 2); assert.match(matchingPreview, /←/); assert.match(matchingPreview, /→/);
assert.match(info, /Matching inherited traits/); assert.match(info, /changing preview shows examples/);
