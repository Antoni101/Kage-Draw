import React, { useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../layout.css';

const random = (max) => Math.floor(Math.random() * max) + 1;
function drawHand() {
  return Array.from({ length: 5 }, (_, id) => {
    const roll = Math.random();
    const role = roll < 0.5 ? 'atk' : roll < 0.8 ? 'blk' : roll < 0.9 ? 'str' : roll < 0.99 ? 'erg' : 'other';
    return { id, role, value: role === 'str' || role === 'erg' ? random(3) : random(10) };
  });
}
const newGame = () => ({ health: 100, block: 0, energy: 3, power: 1, enemyHealth: 100, enemyAttack: 10, enemyPower: 10, hand: drawHand(), result: null });
const cardInfo = {
  atk: { icon: '💥', name: 'Attack', description: 'Deal damage' },
  blk: { icon: '🔰', name: 'Block', description: 'Gain block' },
  str: { icon: '💪', name: 'Strength', description: 'Increase attack power' },
  erg: { icon: '⚡', name: 'Energy', description: 'Gain energy' },
  other: { icon: '↪', name: 'Redraw', description: 'Draw a new hand' },
};
function App() {
  const [game, setGame] = useState(newGame);
  function playCard(card) {
    setGame(previous => {
      if (previous.result || previous.energy <= 0 || !previous.hand.some(item => item.id === card.id)) return previous;
      const next = { ...previous, hand: previous.hand.filter(item => item.id !== card.id) };
      if (card.role === 'atk') next.enemyHealth = Math.max(0, next.enemyHealth - card.value - next.power);
      if (card.role === 'blk') next.block += card.value;
      if (card.role === 'str') next.power += card.value;
      if (card.role === 'erg') next.energy += card.value;
      else next.energy -= 1;
      if (card.role === 'other') next.hand = drawHand();
      if (next.enemyHealth <= 0) next.result = 'You win!';
      else if (next.energy <= 0 || next.hand.length === 0) {
        const absorbed = Math.min(next.block, next.enemyAttack);
        next.block -= absorbed;
        next.health = Math.max(0, next.health - (next.enemyAttack - absorbed));
        if (next.health <= 0) next.result = 'You lost!';
        else {
          next.energy = 3;
          next.enemyAttack = Math.floor(Math.random() * 11) + next.enemyPower;
          next.enemyPower += 1;
          next.hand = drawHand();
        }
      }
      return next;
    });
  }
  return <main>
    <section className="Playerstats" aria-label="Player stats">
      <h1>Health: {game.health}/100</h1><h2>Block: {game.block}</h2><h3>Energy: {game.energy}/3</h3><p>Power: {game.power}</p>
    </section>
    <section className="Enemystats" aria-label="Enemy stats">
      <h1>Health: {game.enemyHealth}/100</h1><h2>Attack: {game.enemyAttack}</h2>
    </section>
    {game.result && <div className="result" role="status"><h1>{game.result}</h1><button onClick={() => setGame(newGame())}>Play again</button></div>}
    <div id="deck" aria-label="Your hand">
      {game.hand.map(card => <button key={card.id} className={`card ${card.role}`} disabled={!!game.result} onClick={() => playCard(card)} aria-label={`${cardInfo[card.role].name}: ${card.role === 'atk' ? card.value + game.power : card.role === 'other' ? 1 : card.value}. ${cardInfo[card.role].description}`}>
        <span>{cardInfo[card.role].icon}{card.role === 'atk' ? card.value + game.power : card.role === 'other' ? 1 : card.value}</span><small>{cardInfo[card.role].name}</small>
      </button>)}
    </div>
  </main>;
}

createRoot(document.getElementById('root')).render(<App />);
