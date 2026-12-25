import React, { useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../layout.css';

const random = (max) => Math.floor(Math.random() * max) + 1;
const cardPool = [
  { role: 'atk', count: 5, level: 1 },
  { role: 'blk', count: 3, level: 1 },
  { role: 'str', count: 2, level: 2 },
  { role: 'erg', count: 2, level: 3 },
  { role: 'other', count: 1, level: 4 },
];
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
function newGame(level = 1, previousCards = [], gold = 0) {
  const cards = cardPool.filter(card => card.level <= level).flatMap(({ role, count }) =>
    Array.from({ length: count }, (_, index) => previousCards.find(card => card.id === `${role}-${index}`) || ({ id: `${role}-${index}`, role, value: role === 'str' || role === 'erg' ? random(3) : random(10) }))
  );
  return drawCards({ level, gold, health: 100, block: 0, energy: 3, power: 1, enemyHealth: 100, enemyAttack: 10, enemyPower: 10, cards, draw: shuffle(cards), discard: [], hand: [], phase: 'player', result: null, playerHit: 0, enemyHit: 0, playerDamage: 0, enemyDamage: 0 }, 5);
}
const cardInfo = {
  atk: { icon: '💥', name: 'Attack', description: 'Deal damage' },
  blk: { icon: '🔰', name: 'Block', description: 'Gain block' },
  str: { icon: '💪', name: 'Strength', description: 'Increase attack power' },
  erg: { icon: '⚡', name: 'Energy', description: 'Gain energy' },
  other: { icon: '↪', name: 'Redraw', description: 'Draw a new hand' },
};
function CardFace({ card, power = 0, location }) {
  const info = cardInfo[card.role];
  const value = card.role === 'other' ? 1 : card.value + (card.role === 'atk' ? power : 0);
  const detail = card.role === 'atk' ? `Deal ${value} damage` : card.role === 'blk' ? `Gain ${value} block` : card.role === 'str' ? `Gain ${value} power` : card.role === 'erg' ? `Gain ${value} energy` : 'Discard your hand and draw 5 cards';
  return <><span className="card-cost">{card.role === 'erg' ? '0' : '1'}</span><span className="card-title">{info.name}</span><span className="card-art">{info.icon}</span><span className="card-description">{detail}</span>{location && <span className="card-location">{location}</span>}</>;
}
function HealthBar({ label, health, enemy = false, hit = 0, damage = 0, block = 0 }) {
  return <div className={`health ${enemy ? 'health-enemy' : 'health-player'}`}>
    {block > 0 && <span className="shield-badge" key={block} aria-label={`${block} block`}>🛡 <strong>{block}</strong></span>}
    <div className="health-heading"><span>{label}</span><strong>{health} <span>/ 100</span></strong></div>
    {hit > 0 && <span key={`damage-${hit}`} className="damage-number" aria-label={`${damage} health lost`}>−{damage}</span>}
    <div key={hit} className={`health-track ${hit ? 'health-hit' : ''}`} role="progressbar" aria-label={`${label} health`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={health}>
      <div className="health-fill" style={{ width: `${health}%` }} />
    </div>
  </div>;
}
const SAVE_KEY = 'grimdraw-save-v1';
function loadSave() {
  try {
    const saved = JSON.parse(localStorage.getItem(SAVE_KEY));
    if (saved && saved.version === 1 && saved.game && Array.isArray(saved.game.cards) && Array.isArray(saved.game.hand) && Array.isArray(saved.game.draw) && Array.isArray(saved.game.discard) && ['base', 'battle'].includes(saved.scene)) return saved;
  } catch { /* A missing or invalid save starts a fresh run. */ }
  return null;
}
function App() {
  const [saved] = useState(loadSave);
  const [game, setGame] = useState(() => saved?.game || newGame());
  const [scene, setScene] = useState(() => saved?.scene || 'base');
  const [position, setPosition] = useState(() => typeof saved?.position === 'number' ? Math.max(3, Math.min(91, saved.position)) : 12);
  const [jumping, setJumping] = useState(false);
  const [crouching, setCrouching] = useState(false);
  const [walking, setWalking] = useState(false);
  const [facing, setFacing] = useState('right');
  useEffect(() => {
    try { localStorage.setItem(SAVE_KEY, JSON.stringify({ version: 1, game, scene, position })); } catch { /* Browser storage may be unavailable. */ }
  }, [game, scene, position]);
  const [showDeck, setShowDeck] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [menu, setMenu] = useState(null);
  const [theme, setTheme] = useState(() => localStorage.getItem('grimdraw-theme') || 'dark');
  useEffect(() => { localStorage.setItem('grimdraw-theme', theme); }, [theme]);
  const [playingCard, setPlayingCard] = useState(null);
  useEffect(() => {
    if (scene !== 'base' || menu || showDeck || showSettings) return;
    function move(event) {
      const key = event.key.toLowerCase();
      if (!['w', 'a', 's', 'd', 'e'].includes(key)) return;
      event.preventDefault();
      if (key === 'a' || key === 'd') { setWalking(true); setFacing(key === 'a' ? 'left' : 'right'); setPosition(current => Math.max(3, Math.min(91, current + (key === 'a' ? -2 : 2)))); }
      if (key === 'w' && !event.repeat) { setJumping(false); requestAnimationFrame(() => setJumping(true)); }
      if (key === 's') setCrouching(true);
      if (key === 'e' && !event.repeat) { if (Math.abs(position - 28) <= 6) setMenu('Merchant'); else if (Math.abs(position - 43) <= 6) setMenu('Upgrade'); else if (Math.abs(position - 80) <= 9) setScene('battle'); }
    }
    const release = event => { const key = event.key.toLowerCase(); if (key === 's') setCrouching(false); if (key === 'a' || key === 'd') setWalking(false); };
    window.addEventListener('keydown', move);
    window.addEventListener('keyup', release);
    return () => { window.removeEventListener('keydown', move); window.removeEventListener('keyup', release); };
  }, [scene, position, menu, showDeck, showSettings]);
  useEffect(() => {
    if (!playingCard) return;
    const timer = setTimeout(() => { resolveCard(playingCard); setPlayingCard(null); }, 750);
    return () => clearTimeout(timer);
  }, [playingCard]);
  useEffect(() => {
    if (scene !== 'battle' || game.phase !== 'enemy' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'enemy' || previous.result) return previous;
      const absorbed = Math.min(previous.block, previous.enemyAttack);
      const health = Math.max(0, previous.health - (previous.enemyAttack - absorbed));
      const damage = previous.enemyAttack - absorbed;
      return { ...previous, health, block: previous.block - absorbed, playerHit: previous.playerHit + (health < previous.health ? 1 : 0), playerDamage: previous.health - health, phase: 'impact' };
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
      if (card.role === 'atk') { next.enemyHealth = Math.max(0, next.enemyHealth - card.value - next.power); next.enemyDamage = previous.enemyHealth - next.enemyHealth; next.enemyHit += 1; }
      if (card.role === 'blk') next.block += card.value;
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
  function fleeBattle() {
    setPlayingCard(null);
    setGame(previous => newGame(previous.level, previous.cards, previous.gold));
    setPosition(64);
    setScene('base');
  }
  const nearby = Math.abs(position - 28) <= 6 ? 'Merchant' : Math.abs(position - 43) <= 6 ? 'Upgrade' : Math.abs(position - 80) <= 9 ? 'Enemy' : null;
  return <main className={`theme-${theme}`}>
    {scene === 'battle' && <div className="battle-landscape" aria-hidden="true"><div className="base-sky"><div className="base-moon" /><div className="base-hills" /><div className="base-building"><div className="base-door" /></div><div className="base-ground" /></div></div>}
    {scene === 'battle' && <><section className="Playerstats" aria-label="Player stats">
      <div className="battle-portrait player-portrait" aria-hidden="true"><span className="portrait-head" /><span className="portrait-body" /></div><HealthBar label="Player" health={game.health} hit={game.playerHit} damage={game.playerDamage} block={game.block} /><div className="stats"><span>🔰 Block <strong>{game.block}</strong></span><span>⚡ Energy <strong>{game.energy}/3</strong></span><span>💪 Power <strong>{game.power}</strong></span></div>
    </section>
    <section className="Enemystats" aria-label="Enemy stats">
      <div className="battle-portrait enemy-portrait" aria-hidden="true"><span className="portrait-head" /><span className="portrait-body" /></div><HealthBar label="Enemy" health={game.enemyHealth} enemy hit={game.enemyHit} damage={game.enemyDamage} />
    </section>
    </>}
    <div className="level-info"><strong>LEVEL {game.level} · 🪙 {game.gold}</strong><span>{game.level < 4 ? `Next unlock: ${game.level === 1 ? 'Strength' : game.level === 2 ? 'Energy' : 'Redraw'} at level ${game.level + 1}` : 'All cards unlocked'}</span></div>

    {menu && <div className="modal-backdrop" onClick={() => setMenu(null)}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="menu-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="menu-title">{menu}</h2><p>{menu === 'Upgrade' ? `🪙 ${game.gold} gold · 30 gold per upgrade` : 'A few ideas for the shop — coming soon.'}</p></div><button className="close-button" aria-label="Close" onClick={() => setMenu(null)}>×</button></div>{menu === 'Upgrade' ? <><p className="deck-note">Increase a card’s base value by 25%, rounded up. Redraw has no numeric effect to upgrade.</p><div className="deck-list">{game.cards.map(card => <div className="upgrade-option" key={card.id}><div className={`card deck-card ${card.role}`}><CardFace card={card} power={game.power} /></div><button disabled={card.role === 'other' || game.gold < 30 || !!playingCard || (game.phase !== 'player' && !game.result)} onClick={() => upgradeCard(card.id)}>{card.role === 'other' ? 'Not upgradable' : `Upgrade · 30 🪙`}</button></div>)}</div></> : <div className="merchant-ideas">{[['⚔️', 'New cards', 'Expand your deck with new attacks and abilities.'], ['🧪', 'Potions', 'Carry a one-use boost into battle.'], ['💎', 'Relics', 'Find items that change how you play.'], ['❤️', 'Healing', 'Recover health before the next fight.'], ['🃏', 'Card removal', 'Fine-tune your deck by removing a card.'], ['🎁', 'Mystery item', 'Take a chance on a surprise reward.']].map(([icon, title, description]) => <div key={title}><span>{icon}</span><div><strong>{title}</strong><p>{description}</p><small>Coming soon</small></div></div>)}</div>}</section></div>}
    <button className="settings-button" onClick={() => setShowSettings(true)} aria-label="Open settings">⚙ <span>Settings</span></button>
    {showSettings && <div className="modal-backdrop" onClick={() => setShowSettings(false)}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><h2 id="settings-title">Settings</h2><button className="close-button" aria-label="Close settings" onClick={() => setShowSettings(false)}>×</button></div><div className="setting-row"><div><strong>Appearance</strong><p>Choose your battle table.</p></div><button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀ Light mode' : '☾ Dark mode'}</button></div><div className="setting-row"><div><strong>Sound effects</strong><p>Attack sound and background music are currently unavailable.</p></div><button className="sound-toggle" disabled aria-label="Sound effects unavailable">Unavailable</button></div></section></div>}
    {showDeck && <div className="modal-backdrop" onClick={() => setShowDeck(false)}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="deck-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="deck-title">Your deck</h2><p>Card values and upgrades carry over between fights.</p></div><button className="close-button" aria-label="Close deck" onClick={() => setShowDeck(false)}>×</button></div><div className="deck-list">{game.cards.map(card => <div className={`card deck-card ${card.role}`} key={card.id}><CardFace card={card} power={game.power} location={game.hand.some(item => item.id === card.id) ? 'In hand' : game.discard.some(item => item.id === card.id) ? 'Discard' : 'Draw pile'} /></div>)}</div><p className="deck-note">When the draw pile runs out, the discard pile is shuffled into it.</p></section></div>}
    {scene === 'base' && <section className="base-scene" aria-label="Home base"><div className="base-sky"><div className="base-moon" /><div className="base-hills" /><div className="base-title"><strong>HOME BASE</strong><span>A/D to move · W jump · S crouch · E to interact</span></div><div className="base-building"><span>HOME</span><div className="base-door" /></div><div className={`pixel-character player-character ${jumping ? 'jumping' : ''} ${crouching ? 'crouching' : ''} ${walking ? 'walking' : ''} facing-${facing}`} style={{ left: `${position}%` }} onAnimationEnd={event => { if (event.target === event.currentTarget) setJumping(false); }} aria-label="Player"><span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div><div className="pixel-character npc-character merchant-npc" style={{ left: '28%' }} aria-label="Merchant"><span className="npc-label">MERCHANT</span>{nearby === 'Merchant' && <button className="npc-prompt" onClick={() => setMenu('Merchant')}>E · Shop</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div><div className="pixel-character npc-character upgrade-npc" style={{ left: '43%' }} aria-label="Upgrade smith"><span className="npc-label">UPGRADE</span>{nearby === 'Upgrade' && <button className="npc-prompt" onClick={() => setMenu('Upgrade')}>E · Upgrade</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div><div className="pixel-character enemy-character" style={{ left: '80%' }} aria-label="Enemy">{nearby === 'Enemy' && <button className="npc-prompt" onClick={() => setScene('battle')}>E · Fight</button>}<span className="pixel-head" /><span className="pixel-body" /><span className="pixel-legs" /></div><div className="base-ground" /></div><div className="base-actions"><button onClick={() => setShowDeck(true)}>View deck</button><span>Progress saves automatically on this browser.</span></div></section>}
    {scene === 'battle' && <>{!game.result && <button className="flee-button" onClick={fleeBattle} title="Flee to base" aria-label="Flee to base">↩</button>}<div className="pile-controls"><div className="pile-count"><strong>{game.draw.length}</strong><span>Draw pile</span></div><button className="deck-button" onClick={() => setShowDeck(true)}>View deck <span>{game.cards.length} cards</span></button><div className="pile-count"><strong>{game.discard.length}</strong><span>Discard pile</span></div></div>
    {game.phase === 'enemy' && !game.result && <div className="enemy-card-animation" role="status" aria-label={`Enemy attacks for ${game.enemyAttack}`}><div className="card atk enemy-action-card"><CardFace card={{ role: 'atk', value: game.enemyAttack }} /></div></div>}
    {game.phase === 'drawing' && !game.result && <div className="turn-banner" role="status">Your turn</div>}
    {playingCard && <div className={`play-animation play-${playingCard.role}`} aria-hidden="true"><div className={`card ${playingCard.role}`}><CardFace card={playingCard} power={game.power} /></div>{playingCard.role === 'atk' && <span className="slash-effect">✦</span>}{playingCard.role === 'blk' && <span className="shield-effect">⬡</span>}</div>}

    {game.result && <div className="result" role="status"><h1>{game.result}</h1>{game.result === 'You win!' ? <><p>+50 gold coins</p><p>{game.level < 4 ? `${['', 'Strength', 'Energy', 'Redraw'][game.level]} cards unlocked!` : 'Ready for the next battle?'}</p><button onClick={() => { setGame(newGame(game.level + 1, game.cards, game.gold)); setPosition(12); setScene('base'); }}>Return to base</button></> : <><p>Give it another try.</p><button onClick={() => { setGame(newGame()); setPosition(12); setScene('base'); }}>Start over</button></>}</div>}
    <div id="deck" aria-label="Your hand">
      {game.hand.map(card => <button key={card.id} className={`card ${card.role}`} disabled={!!game.result || game.phase !== 'player' || !!playingCard} onClick={() => playCard(card)} aria-label={`${cardInfo[card.role].name}: ${card.role === 'atk' ? card.value + game.power : card.role === 'other' ? 1 : card.value}. ${cardInfo[card.role].description}`}>
        <CardFace card={card} power={game.power} />
      </button>)}
    </div></>}
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
