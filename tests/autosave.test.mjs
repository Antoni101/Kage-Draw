import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tmpdir } from 'node:os';
import { readFile } from 'node:fs/promises';
import assert from 'node:assert/strict';
const source = await readFile(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'src', 'main.jsx'), 'utf8');
const start = source.indexOf('  useEffect(() => {\n    if (!autosave || !started || saveLoading) { setAutosaving(false); return; }');
const endMarker = '  }, [autosave, started, saveLoading]);';
assert(start >= 0); const end = source.indexOf(endMarker, start) + endMarker.length;
const snippet = source.slice(start, end);
let callback, period, cleared = false, saving = false, revision = 0, saved;
const snapshot = { current: { version: 1, game: { gold: 10 } } };
const execute = new Function('useEffect', 'autosave', 'started', 'saveLoading', 'autosaveSnapshot', 'writeGameSave', 'battleFrame', 'AUTOSAVE_KEY', 'setAutosaving', 'setSlotRevision', 'setInterval', 'clearInterval', 'setTimeout', 'clearTimeout', snippet);
let cleanup;
execute(fn => { cleanup = fn(); }, true, true, false, snapshot, (_, value) => { saved = { ...value, savedAt: Date.now() }; }, { current: null }, 'auto', value => { saving = value; }, fn => { revision = fn(revision); }, (fn, ms) => { callback = fn; period = ms; return 1; }, () => { cleared = true; }, () => 2, () => {});
assert.equal(saved.game.gold, 10); assert.equal(saving, true); assert.equal(period, 120000); assert.equal(revision, 1); assert(Number.isFinite(saved.savedAt));
snapshot.current = { version: 1, game: { gold: 55 } }; callback();
assert.equal(saved.game.gold, 55); assert.equal(revision, 2); cleanup(); assert(cleared);
console.log('Autosave checks passed: initial save, two-minute interval, latest snapshot and cleanup.');

// Milestones save the committed snapshot, respect the setting and ignore loads.
const milestoneStart = source.indexOf('  useLayoutEffect(() => {\n    const current = autosaveMilestoneState(game);');
const milestoneEndMarker = '  }, [game, autosave, started, saveLoading]);';
const milestoneEnd = source.indexOf(milestoneEndMarker, milestoneStart) + milestoneEndMarker.length;
assert(milestoneStart >= 0 && milestoneEnd > milestoneStart);
const milestoneEffect = source.slice(milestoneStart, milestoneEnd);
const milestonePrevious = { current: { value: 1 } }, milestoneTimer = { current: null }, indicatorTimer = { current: null }, milestoneSnapshot = { current: { version: 1, game: { value: 2 } } };
let milestoneWrite = null, milestoneRevision = 0, timerId = 0;
const timers = new Map();
const runMilestone = new Function('useLayoutEffect', 'game', 'autosave', 'started', 'saveLoading', 'autosaveMilestoneState', 'isAutosaveMilestone', 'previousMilestone', 'autosaveSnapshot', 'writeGameSave', 'battleFrame', 'AUTOSAVE_KEY', 'setAutosaving', 'setSlotRevision', 'clearTimeout', 'setTimeout', 'milestoneSaveTimer', 'milestoneIndicatorTimer', milestoneEffect);
const invokeMilestone = (value, enabled, loading = false) => { milestoneSnapshot.current = { version: 1, game: { value } }; runMilestone(fn => fn(), { value }, enabled, true, loading, state => state, (before, after) => before && before.value !== after.value, milestonePrevious, milestoneSnapshot, (_, data) => { milestoneWrite = data; }, { current: null }, 'auto', () => {}, update => { milestoneRevision = update(milestoneRevision); }, id => timers.delete(id), (fn, ms) => { const id = ++timerId; timers.set(id, { fn, ms }); return id; }, milestoneTimer, indicatorTimer); };
invokeMilestone(2, true); assert.equal(milestoneWrite, null); assert.equal(timers.get(milestoneTimer.current).ms, 1000);
// Subsequent state changes are captured at write time, even when not a milestone.
milestoneSnapshot.current = { version: 1, game: { value: 22 } }; timers.get(milestoneTimer.current).fn();
assert.equal(milestoneWrite.game.value, 22); assert.equal(milestoneRevision, 1);
invokeMilestone(3, true); assert(timers.has(milestoneTimer.current)); invokeMilestone(4, false); assert(!timers.has(milestoneTimer.current));
assert.equal(milestonePrevious.current.value, 4);
invokeMilestone(5, true, true); assert.equal(milestoneWrite.game.value, 22); assert.equal(milestonePrevious.current.value, 5);
invokeMilestone(5, true); assert.equal(milestoneRevision, 1);

// Inventory dragging uses the icon alone as its browser drag image.
const dragStart = source.indexOf('  function useIconDragPreview(event) {');
const dragEnd = source.indexOf('  const selectedEgg =', dragStart);
assert(dragStart >= 0 && dragEnd > dragStart);
let dragActive = false, draggedIcon, dragOffset, queried;
const dragPreview = new Function('setDragging', `${source.slice(dragStart, dragEnd)}; return useIconDragPreview;`)(value => { dragActive = value; });
const icon = { getBoundingClientRect: () => ({ width: 36, height: 24 }) };
dragPreview({ currentTarget: { querySelector: selector => { queried = selector; return icon; } }, dataTransfer: { setDragImage: (element, x, y) => { draggedIcon = element; dragOffset = [x, y]; } } });
assert.match(queried, /gear-pixel-icon/); assert.equal(draggedIcon, icon); assert.deepEqual(dragOffset, [18, 12]); assert(dragActive);

// Save loading waits for both the minimum display time and the map before restoring.
const loadStart = source.indexOf('  async function loadWithTransition(save) {'); const loadEnd = source.indexOf('  function startNewGame()', loadStart); assert(loadStart >= 0 && loadEnd > loadStart);
const loadSource = source.slice(loadStart, loadEnd); const pending = []; let finishImage; let restored = 0, loadingPhase = null, startedAfterLoad = false, loadCue;
const imageReady = new Promise(resolve => { finishImage = resolve; }); const lock = { current: false }; const movement = { current: {} };
const runLoad = new Function('transitionRef', 'setWalking', 'movementKeys', 'setSaveLoading', 'isWorldArea', 'preloadAreaImage', 'setTimeout', 'restoreProgress', 'setSlotMode', 'setShowSettings', 'started', 'chooseAudio', 'audioChoice', 'setStarted', 'requestAnimationFrame', 'setSaveMessage', 'playSound', `${loadSource}; return loadWithTransition;`)(lock, () => {}, movement, phase => { loadingPhase = phase; }, () => true, () => imageReady, (fn, ms) => { pending.push({ fn, ms }); }, () => { restored++; return true; }, () => {}, () => {}, false, () => {}, false, value => { startedAfterLoad = value; }, fn => fn(), () => {}, cue => { loadCue = cue; });
const loading = runLoad({ scene: 'cave', game: {} }); assert.equal(loadingPhase, 'cover'); assert.equal(restored, 0); assert.equal(lock.current, true); assert.equal(pending[0].ms, 2000); pending.shift().fn(); await Promise.resolve(); assert.equal(restored, 0); finishImage(); await loading; assert.equal(restored, 1); assert.equal(startedAfterLoad, true); assert.equal(loadCue, 'gameLoad'); assert.equal(loadingPhase, 'reveal'); assert.equal(pending[0].ms, 400); pending.shift().fn(); assert.equal(loadingPhase, null); assert.equal(lock.current, false);

// The tutorial remains visible and responds to clicks after task completion.
const guideSource = source.slice(source.indexOf('function GuideDialogue('), source.indexOf('const openingLines ='));
assert.doesNotMatch(guideSource, /10000|setFading|guide-fading/);
assert.match(guideSource, /window.addEventListener\('click', handleClick\)/);
assert.match(guideSource, /if \(canContinue\) onContinue/);
assert.match(guideSource, /Complete this step to continue/);
assert.match(source, /className="tent-save-prompt" keyName="F" onClick=\{saveAtTent\}/);

// First-time players start the tutorial. Returning players get a choice behind the fade.
const newGameStart = source.indexOf('  function startNewGame() {');
const newGameEnd = source.indexOf('  function beginNewRun(', newGameStart);
assert(newGameStart >= 0 && newGameEnd > newGameStart);
const newGameSource = source.slice(newGameStart, newGameEnd);
const fadeTimers = [], fadeEvents = [], fadeLock = { current: false };
const buildStartNewGame = new Function('transitionRef', 'latestSavedGame', 'localStorage', 'TUTORIAL_STARTED_KEY', 'tutorialStarted', 'beginNewRun', 'setNewGameFade', 'setTimeout', 'setStarted', 'setShowSettings', 'setSlotMode', 'setTutorialChoice', 'setSaveMessage', `${newGameSource}; return startNewGame;`);
const runNewGame = remembered => buildStartNewGame(fadeLock, () => null, { getItem: () => remembered }, 'tutorial-history',
  { current: false }, skip => fadeEvents.push(`run:${skip}`), value => fadeEvents.push(`fade:${value}`),
  (fn, ms) => fadeTimers.push({ fn, ms }), value => fadeEvents.push(`started:${value}`), () => {}, () => {},
  value => fadeEvents.push(`choice:${value}`), () => {})();
runNewGame(null);
assert.deepEqual(fadeEvents.splice(0), ['run:false']);
runNewGame('1');
assert.deepEqual(fadeEvents, ['fade:cover']);
assert.equal(fadeTimers[0].ms, 400);
fadeTimers[0].fn();
assert.deepEqual(fadeEvents, ['fade:cover', 'started:false', 'choice:true', 'fade:reveal']);
assert.equal(fadeLock.current, true);
fadeTimers[1].fn();
assert.equal(fadeLock.current, false);
assert.equal(fadeEvents.at(-1), 'fade:null');
assert.match(source, /tutorialChoice && <TutorialChoice choose=\{beginNewRun\}/);
assert.doesNotMatch(source, /Character editor|returnAfterDefeat|recoverDefeatedPlayer/);

// Opening dialogue accepts clicks across the scene without intercepting name entry.
const openingSource = source.slice(source.indexOf('function OpeningScene('), source.indexOf('const areaImages ='));
assert.match(openingSource, /onClick=\{step >= 0 \? continueStory : undefined\}/);
assert.match(openingSource, /if \(length < message.length\) \{ setLength\(message.length\); return; \}/);
assert.match(openingSource, /else onFinish\(\)/);

// Audio prompt fades after inactivity, and interacting cancels the scheduled fade.
const audioComponent = source.slice(source.indexOf('function AudioStartPrompt('), source.indexOf('function MainMenuControls('));
const audioEffectStart = audioComponent.indexOf('  useEffect(() => {'); const audioEffectEnd = audioComponent.indexOf('  }, [paused]);', audioEffectStart) + '  }, [paused]);'.length;
const audioEffect = audioComponent.slice(audioEffectStart, audioEffectEnd); let scheduledAudio = [], clearedAudio = [], fadedAudio = false, closedAudio = false;
const runAudioEffect = new Function('useEffect', 'paused', 'setFading', 'setTimeout', 'clearTimeout', 'closeRef', audioEffect); let cleanupAudio;
runAudioEffect(fn => { cleanupAudio = fn(); }, false, value => { fadedAudio = value; }, (fn, ms) => { scheduledAudio.push({ fn, ms }); return scheduledAudio.length; }, id => clearedAudio.push(id), { current: () => { closedAudio = true; } });
assert.equal(scheduledAudio[0].ms, 10000); scheduledAudio[0].fn(); assert.equal(fadedAudio, true); assert.equal(scheduledAudio[1].ms, 600); scheduledAudio[1].fn(); assert.equal(closedAudio, true); cleanupAudio(); assert(clearedAudio.includes(1)); assert(clearedAudio.includes(2));

const merchantConversation = source.slice(source.indexOf('function MerchantDialogue('), source.indexOf('const openingLines ='));
assert.match(merchantConversation, /className="ren-dialogue-backdrop" onClick=\{advance\}/);
assert.match(merchantConversation, /event.stopPropagation\(\); onClose/);
assert.match(merchantConversation, /onFinish\(news, hasNews \? null : tipIndex\)/);

// Tent saving writes the autosave slot directly, regardless of timed autosave settings.
const tentStart = source.indexOf('  function saveAtTent() {'); const tentEnd = source.indexOf('  function openSlots(mode)', tentStart); assert(tentStart >= 0 && tentEnd > tentStart);
const tentBody = source.slice(tentStart, tentEnd); let tentSaved, tentWarning, tentRevision = 0, tentativeGame = { tutorial: { won: true } };
const tentFn = new Function('autosaveSnapshot', 'writeGameSave', 'battleFrame', 'AUTOSAVE_KEY', 'setGame', 'setSlotRevision', 'setAreaWarning', `${tentBody}; return saveAtTent;`)({ current: { version: 1, scene: 'base', game: tentativeGame } }, (key, value) => { assert.equal(key, 'auto'); tentSaved = { ...value, savedAt: Date.now() }; }, { current: null }, 'auto', update => { tentativeGame = update(tentativeGame); }, update => { tentRevision = update(tentRevision); }, value => { tentWarning = value; });
tentFn(); assert.equal(tentSaved.game.tutorial.saveGuideSeen, true); assert.equal(tentativeGame.tutorial.saveGuideSeen, true); assert.equal(tentRevision, 1); assert.equal(tentWarning, 'Game saved.'); assert(Number.isFinite(tentSaved.savedAt));
