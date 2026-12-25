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
function newGame(level = 1) {
  const cards = cardPool.filter(card => card.level <= level).flatMap(({ role, count }) =>
    Array.from({ length: count }, (_, index) => ({ id: `${role}-${index}`, role, value: role === 'str' || role === 'erg' ? random(3) : random(10) }))
  );
  return drawCards({ level, health: 100, block: 0, energy: 3, power: 1, enemyHealth: 100, enemyAttack: 10, enemyPower: 10, cards, draw: shuffle(cards), discard: [], hand: [], phase: 'player', result: null, playerHit: 0, enemyHit: 0, impact: null }, 5);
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
function HealthBar({ label, health, enemy = false, hit = 0 }) {
  return <div className={`health ${enemy ? 'health-enemy' : 'health-player'}`}>
    <div className="health-heading"><span>{label}</span><strong>{health} <span>/ 100</span></strong></div>
    <div key={hit} className={`health-track ${hit ? 'health-hit' : ''}`} role="progressbar" aria-label={`${label} health`} aria-valuemin={0} aria-valuemax={100} aria-valuenow={health}>
      <div className="health-fill" style={{ width: `${health}%` }} />
    </div>
  </div>;
}
function App() {
  const [game, setGame] = useState(newGame);
  const [showDeck, setShowDeck] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [menu, setMenu] = useState(null);
  const [playingCard, setPlayingCard] = useState(null);
  useEffect(() => {
    if (!playingCard) return;
    const timer = setTimeout(() => { resolveCard(playingCard); setPlayingCard(null); }, 750);
    return () => clearTimeout(timer);
  }, [playingCard]);
  useEffect(() => {
    if (game.phase !== 'enemy' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'enemy' || previous.result) return previous;
      const absorbed = Math.min(previous.block, previous.enemyAttack);
      const health = Math.max(0, previous.health - (previous.enemyAttack - absorbed));
      const damage = previous.enemyAttack - absorbed;
      const impact = `Enemy attacks for ${previous.enemyAttack} · ${absorbed ? `${absorbed} blocked` : ''}${absorbed && damage ? ' · ' : ''}${damage ? `${damage} damage` : 'Attack blocked'}`;
      return { ...previous, health, block: previous.block - absorbed, playerHit: previous.playerHit + (damage > 0 ? 1 : 0), impact, phase: 'impact' };
    }), 2200);
    return () => clearTimeout(timer);
  }, [game.phase, game.result]);
  useEffect(() => {
    if (game.phase !== 'impact') return;
    const timer = setTimeout(() => setGame(previous => previous.phase !== 'impact' ? previous : previous.health <= 0 ? { ...previous, result: 'You lost!', phase: 'finished' } : { ...previous, phase: 'drawing' }), 1800);
    return () => clearTimeout(timer);
  }, [game.phase]);
  useEffect(() => {
    if (game.phase !== 'drawing' || game.result) return;
    const timer = setTimeout(() => setGame(previous => {
      if (previous.phase !== 'drawing' || previous.result) return previous;
      return drawCards({ ...previous, energy: 3, enemyAttack: Math.floor(Math.random() * 11) + previous.enemyPower, enemyPower: previous.enemyPower + 1, phase: 'player' }, 5);
    }), 1600);
    return () => clearTimeout(timer);
  }, [game.phase, game.result]);
  function playCard(card) {
    if (!playingCard && game.phase === 'player' && !game.result) setPlayingCard(card);
  }
  function resolveCard(card) {
    setGame(previous => {
      if (previous.result || previous.phase !== 'player' || previous.energy <= 0 || !previous.hand.some(item => item.id === card.id)) return previous;
      let next = { ...previous, hand: previous.hand.filter(item => item.id !== card.id), discard: [...previous.discard, card] };
      if (card.role === 'atk') { next.enemyHealth = Math.max(0, next.enemyHealth - card.value - next.power); next.enemyHit += 1; }
      if (card.role === 'blk') next.block += card.value;
      if (card.role === 'str') next.power += card.value;
      if (card.role === 'erg') next.energy += card.value;
      else next.energy -= 1;
      if (card.role === 'other') next = drawCards({ ...next, discard: [...next.discard, ...next.hand], hand: [] }, 5);
      if (next.enemyHealth <= 0) { next.result = 'You win!'; next.phase = 'finished'; }
      else if (next.energy <= 0 || next.hand.length === 0) {
        next.discard = [...next.discard, ...next.hand];
        next.hand = [];
        next.phase = 'enemy';
      }
      return next;
    });
  }
  return <main>
    <section className="Playerstats" aria-label="Player stats">
      <HealthBar label="Player" health={game.health} hit={game.playerHit} /><div className="stats"><span>🔰 Block <strong>{game.block}</strong></span><span>⚡ Energy <strong>{game.energy}/3</strong></span><span>💪 Power <strong>{game.power}</strong></span></div>
    </section>
    <section className="Enemystats" aria-label="Enemy stats">
      <HealthBar label="Enemy" health={game.enemyHealth} enemy hit={game.enemyHit} />
    </section>
    <div className="level-info"><strong>LEVEL {game.level}</strong><span>{game.level < 4 ? `Next unlock: ${game.level === 1 ? 'Strength' : game.level === 2 ? 'Energy' : 'Redraw'} at level ${game.level + 1}` : 'All cards unlocked'}</span></div>
    <nav className="town-buttons" aria-label="Other menus"><button onClick={() => setMenu('Merchant')}>⚖ Merchant</button><button onClick={() => setMenu('Upgrade')}>✦ Upgrade</button></nav>
    {menu && <div className="modal-backdrop" onClick={() => setMenu(null)}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="menu-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><h2 id="menu-title">{menu}</h2><button className="close-button" aria-label="Close" onClick={() => setMenu(null)}>×</button></div><p className="menu-placeholder">{menu === 'Merchant' ? 'The merchant is setting up shop. New cards are coming soon.' : 'Card upgrades are coming soon.'}</p></section></div>}
    <button className="settings-button" onClick={() => setShowSettings(true)} aria-label="Open settings">⚙ <span>Settings</span></button>
    {showSettings && <div className="modal-backdrop" onClick={() => setShowSettings(false)}><section className="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settings-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><h2 id="settings-title">Settings</h2><button className="close-button" aria-label="Close settings" onClick={() => setShowSettings(false)}>×</button></div><div className="setting-row"><div><strong>Sound effects</strong><p>Attack sound and background music are currently unavailable.</p></div><button className="sound-toggle" disabled aria-label="Sound effects unavailable">Unavailable</button></div></section></div>}
    <div className="pile-controls"><div className="pile-count"><strong>{game.draw.length}</strong><span>Draw pile</span></div><button className="deck-button" onClick={() => setShowDeck(true)}>View deck <span>{game.cards.length} cards</span></button><div className="pile-count"><strong>{game.discard.length}</strong><span>Discard pile</span></div></div>
    {game.phase === 'enemy' && !game.result && <div className="enemy-card-animation" role="status" aria-label={`Enemy attacks for ${game.enemyAttack}`}><div className="card atk enemy-action-card"><CardFace card={{ role: 'atk', value: game.enemyAttack }} /></div></div>}
    {game.phase === 'impact' && !game.result && <div className="turn-banner" role="status">{game.impact}</div>}
    {game.phase === 'drawing' && !game.result && <div className="turn-banner" role="status">Your turn</div>}
    {playingCard && <div className={`play-animation play-${playingCard.role}`} aria-hidden="true"><div className={`card ${playingCard.role}`}><CardFace card={playingCard} power={game.power} /></div>{playingCard.role === 'atk' && <span className="slash-effect">✦</span>}{playingCard.role === 'blk' && <span className="shield-effect">⬡</span>}</div>}
    {showDeck && <div className="modal-backdrop" onClick={() => setShowDeck(false)}><section className="deck-modal" role="dialog" aria-modal="true" aria-labelledby="deck-title" onClick={event => event.stopPropagation()}><div className="modal-heading"><div><h2 id="deck-title">Your deck</h2><p>Cards keep their values throughout this battle.</p></div><button className="close-button" aria-label="Close deck" onClick={() => setShowDeck(false)}>×</button></div><div className="deck-list">{game.cards.map(card => <div className={`card deck-card ${card.role}`} key={card.id}><CardFace card={card} power={game.power} location={game.hand.some(item => item.id === card.id) ? 'In hand' : game.discard.some(item => item.id === card.id) ? 'Discard' : 'Draw pile'} /></div>)}</div><p className="deck-note">When the draw pile runs out, the discard pile is shuffled into it.</p></section></div>}
    {game.result && <div className="result" role="status"><h1>{game.result}</h1>{game.result === 'You win!' ? <><p>{game.level < 4 ? `${['', 'Strength', 'Energy', 'Redraw'][game.level]} cards unlocked!` : 'Ready for the next battle?'}</p><button onClick={() => setGame(newGame(game.level + 1))}>Next level</button></> : <><p>Give it another try.</p><button onClick={() => setGame(newGame())}>Start over</button></>}</div>}
    <div id="deck" aria-label="Your hand">
      {game.hand.map(card => <button key={card.id} className={`card ${card.role}`} disabled={!!game.result || game.phase !== 'player' || !!playingCard} onClick={() => playCard(card)} aria-label={`${cardInfo[card.role].name}: ${card.role === 'atk' ? card.value + game.power : card.role === 'other' ? 1 : card.value}. ${cardInfo[card.role].description}`}>
        <CardFace card={card} power={game.power} />
      </button>)}
    </div>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
