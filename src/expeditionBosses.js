// Camp-scale sprites use one outline, two material shades and one accent.
export const MOON_PACK_SIZE = 3;
export const expeditionBosses = {
  field: { type: 'goblin_king', name: 'Goblin King', color: '#aee475', minion: 'goblin', baseFigure: 'goblin', worldScale: 1.24,
    abilities: [
      ['Royal Call', 'Every third turn, summons one goblin if fewer than three are alive.'],
      ['Royal Sacrifice', 'Below half health, takes a turn to drain half a minion’s current HP and heal by that amount.'],
      ['Crown Cleave', 'Swings a gilded blade on odd turns when he uses neither royal ability.'],
      ['Scepter Break', 'Lands a heavier scepter strike on even turns when he uses neither royal ability.'],
    ],
  },
  desert: { type: 'sand_pharaoh', name: 'Sand Pharaoh', color: '#f3b861', baseFigure: 'mummy', worldScale: 1.32,
    abilities: [
      ['Sun Tax', 'You draw one fewer card at the start of your turn.'],
      ['Pharaoh’s Curse', 'Gaining Block deals damage to you and poisons you for one turn.'],
      ['Dune Scepter', 'Strikes with his scepter on his turn.'],
    ],
  },
  peaks: { type: 'frost_giant', name: 'Frost Giant', color: '#b8efff', baseFigure: 'icegolem', worldScale: 1.48,
    abilities: [
      ['Freeze', 'Freezes one card from each new hand. You cannot play it that turn.'],
      ['Glacial Slam', 'Deals a heavy hit every third enemy turn.'],
      ['Icebound Fist', 'Uses a lighter strike between slams.'],
    ],
  },
  forest: { type: 'moon_wolf', name: 'Moon Wolf', color: '#d2b7ff', minion: 'wolf_pup', baseFigure: 'werewolf', worldScale: 1.48,
    abilities: [
      ['Lunar Claw and Moon Fang', 'Plays two attacks in succession each turn.'],
      ['Moon Pack', `The first time the wolf falls below half health, it summons ${MOON_PACK_SIZE} weak pups that can attack and be targeted.`],
    ],
  },
};

export const bossByType = Object.fromEntries(Object.values(expeditionBosses).map(boss => [boss.type, boss]));

export function expeditionBossMove(type, turn, power, scale, minions, healthRatio) {
  const hit = (name, factor, ability, hits = 1) => ({
    id: ability || type, name, icon: ({ slam: '❄️', freeze: '🧊', curse: '☠️', howl: '🌙' })[ability] || '⚔️', damage: Math.max(1, Math.round(power * scale * factor)), hits, bossAbility: ability,
  });
  if (type === 'frost_giant') return turn % 3 === 0 ? hit('Glacial Slam', 2.15, 'slam') : hit('Icebound Fist', 1, 'freeze');
  if (type === 'goblin_king') {
    if (turn % 3 === 0 && minions < 3) return { id: 'goblin_king_call', name: 'Royal Call', icon: '👑', damage: 0, bossAbility: 'summon' };
    if (healthRatio < .5 && minions) return { id: 'goblin_king_sacrifice', name: 'Royal Sacrifice', icon: '🩸', damage: 0, bossAbility: 'sacrifice' };
    if (turn % 2 === 0) return { ...hit('Scepter Break', 1.25), id: 'goblin_king_scepter' };
    return { ...hit('Crown Cleave', 1.15), id: 'goblin_king_cleave' };
  }
  if (type === 'sand_pharaoh') return hit('Dune Scepter', 1, 'curse');
  return hit('Lunar Claw', .8, 'howl');
}

export const bossEquipment = {
  pass_guardian: {
    colors: ['#332a2b', '#5d5249', '#9a8470', '#d0b086', '#6b7b65'],
    pixels: ['..00000..', '.0122210.', '012222210', '014343410', '014000410', '010...010'],
  },
  goblin_king: {
    colors: ['#644422', '#c18a3c', '#edbd58', '#ffe49a', '#ae5765'],
    pixels: ['0...0...0', '20.020.02', '022232220', '012242210', '.0111110.', '..00000..'],
  },
  sand_pharaoh: {
    colors: ['#563629', '#c59543', '#f5d27e', '#49908d', '#87d5c1'],
    pixels: ['..00000..', '.0122210.', '012242210', '033242330', '032000230', '030...030'],
  },
  frost_giant: {
    colors: ['#28455b', '#54859e', '#9fc8d8', '#d9f6ff', '#6883bd'],
    pixels: ['00.....00', '012000210', '012343210', '.0124210.', '..01110..', '...000...'],
  },
  moon_wolf: {
    colors: ['#30293d', '#755794', '#b394c7', '#e9d6f0', '#795e92'],
    pixels: ['00.....00', '012000210', '.0133310.', '..03410..', '...030...', '....0....'],
  },
};

export const moonPupSprite = {
  colors: ['#312d48', '#626382', '#a6a5c4', '#e8e8ff', '#b497db'],
  pixels: [
    '...0.......0....', '..020.....020...', '..02400000420...', '..02222222220...',
    '..02234243220...', '..02122222210...', '...023333320....', '....0302030.....',
    '...023333320....', '..01222222210...', '.01222222222100.', '.01122222211120.',
    '..012222222010..', '..01100011100...', '..010...010.....', '..000...000.....',
  ],
};
