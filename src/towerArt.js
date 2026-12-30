const outline = '#202132';
const steel = '#b8d9df';
const steelShade = '#52788e';
const bright = '#f0f8e8';
const gold = '#f4c178';
const goldShade = '#9c642e';
const red = '#db6954';

export const towerAttackArt = {
  // Sentinel Thrust: a long, single spear and its thrust lines.
  tower_guard_signature_0: [
    [outline, 'M1 12h2v-2h3V8h3V6h3V3h3V1h3v6h-3v3h-3v2H9v2H6v2H3v2H0v-4h1z'],
    ['#93785c', 'M1 14h2v-3h3V9h3V7h3v3H9v2H6v2H3v2H1z'],
    [steel, 'M13 4h2V2h2v4h-3v3h-3V7h2z'],
    [bright, 'M16 2h1v3h-2v2h-2V5h3z'],
    ['#73c9bb', 'M2 6h5v1H2zm-2 2h4v1H0zm12 6h5v1h-5zm-3 2h6v1H9z'],
  ],
  // Iron Gate: a heavy portcullis with bolts and iron spikes.
  tower_guard_signature_1: [
    [outline, 'M1 1h16v15h-3v2h-3v-3H9v3H6v-3H4v3H1z'],
    [steelShade, 'M2 2h14v12h-2v2h-2v-3h-2v3H7v-3H4v3H2z'],
    [steel, 'M2 2h14v2H2zm1 3h2v8H3zm5 0h2v8H8zm5 0h2v8h-2zM2 7h14v2H2zm0 4h14v1H2z'],
    [bright, 'M3 3h1v1H3zm5 0h1v1H8zm5 0h1v1h-1z'],
    ['#70b5af', 'M5 10h2v1H5zm5 0h2v1h-2z'],
  ],
  // Halberd Sweep: hooked axe head and a crescent of motion.
  tower_guard_signature_2: [
    [outline, 'M11 0h4v2h3v4h-2v3h-5v3H8v2H6v2H4v2H1v-4h2v-3h3V8h3V4h2z'],
    [steelShade, 'M12 1h2v2h3v3h-2v2h-5V5h2z'],
    [steel, 'M13 2h1v2h2v2h-2v1h-3V5h2z'],
    [bright, 'M14 3h2v1h1v2h-1V5h-2z'],
    ['#bb996b', 'M10 8h2v2h-2v2H8v2H6v2H4v1H2v-2h2v-2h2v-2h2V9h2z'],
    ['#80e2d7', 'M0 4h4v1H2v2H1v3H0zm12 8h4v-2h2v2h-2v2h-4v2H8v-1h4z'],
  ],
  // Searing Seal: a wax seal with a hot rune and ribbon.
  tower_guard_status: [
    [outline, 'M5 1h8v2h3v3h2v5h-3v3h1v4h-4v-2h-2v-2H8v2H6v2H2v-4h1v-3H0V6h2V3h3z'],
    ['#993d45', 'M6 2h6v2h3v3h2v3h-3v3h-3v1H7v-1H4v-3H1V7h2V4h3zM4 13h3v2H5v2H3zm7 0h3l1 4h-2v-2h-2z'],
    [red, 'M5 4h8v2h2v4h-2v2H5v-2H3V6h2z'],
    [gold, 'M8 4h2v2h2v2h-2v3H8V8H6V6h2z'],
    [bright, 'M8 6h2v2H8zM2 2h2v1H2zm13-1h2v1h-2z'],
  ],
  // Royal Cleave: broad royal sword with a gilt crossguard.
  tower_knight_signature_0: [
    [outline, 'M13 1h5v6h-2v3h-3v2h1v3h-4v-1H8v3H5v1H1v-4h2v-3h2V9h3V6h3V3h2z'],
    ['#7e81b3', 'M14 2h3v4h-2v3h-3v2H9V9h1V7h2V4h2z'],
    ['#d4d6f1', 'M15 2h2v3h-2v2h-3v2h-2V8h2V5h3z'],
    [bright, 'M16 2h1v2h-1zm-5 7h2v1h-2z'],
    [gold, 'M5 10h2v1h3v1h3v2h-3v-1H8v1H6v2H4v1H2v-2h2v-2h2v-2H5z'],
    [goldShade, 'M4 14h2v1H4zm-2 2h2v1H2z'],
  ],
  // Crown Splitter: a split crown under a falling blade.
  tower_knight_signature_1: [
    [outline, 'M7 0h4v7h2v3h4v5h-2v3H3v-3H1v-5h4V8h2z'],
    ['#8c91bc', 'M8 1h2v7H9v2H8z'],
    [bright, 'M9 1h1v6H9z'],
    [goldShade, 'M2 11h2v2h2v-2h2v4H7v2H4v-3H2zm8-1h2v3h2v-2h2v3h-2v3h-4z'],
    [gold, 'M2 11h2v2h2v-2h1v4H4v-2H2zm9 0h1v2h2v-2h2v2h-2v2h-3z'],
    ['#ea837b', 'M4 5h1v2H4zm8 1h2v1h-2zm2 2h2v1h-2zM5 15h1v1H5zm7 0h1v1h-1z'],
  ],
  // Knight Barrage: three offset streaks behind an advancing blade.
  tower_knight_signature_2: [
    [outline, 'M1 14h2v-3h3V8h3V5h3V2h2V0h4v6h-2v3h-3v3h-3v3H7v2H3v1H0v-3h1z'],
    ['#645a92', 'M2 15h2v-3h3V9h3V6h3V3h2V1h2v4h-2v3h-3v3H9v3H6v2H2z'],
    ['#c1b6f1', 'M15 1h2v3h-2v3h-3v3H9v2H7v-2h2V7h3V4h3z'],
    [bright, 'M16 1h1v2h-1zm-3 4h2v1h-2zm-3 3h2v1h-2z'],
    ['#a68add', 'M5 1h5v1H7v2H5zm-4 4h5v1H4v2H1zm0 5h4v1H2v2H1zm12 3h4v1h-4zm-4 3h6v1H9z'],
    [gold, 'M4 12h3v2H6v1H4v2H1v-2h2v-2h1z'],
  ],
  // Cinder Brand: a black iron stamp surrounding a flame.
  tower_knight_status: [
    [outline, 'M7 0h4v6h3v2h3v4h1v4h-3v2H3v-2H0v-4h2V8h2V6h3z'],
    ['#735266', 'M8 1h2v6h3v2h3v3h1v3h-3v2H4v-2H1v-3h2V9h2V7h3z'],
    ['#ad493e', 'M5 9h8v2h2v4H3v-4h2z'],
    [red, 'M9 7h1v2h2v2h1v3h-2v2H7v-2H5v-2h1v-2h2V8h1z'],
    [gold, 'M9 9h1v2h1v3H7v-2h1v-2h1z'],
    [bright, 'M9 11h1v2H9zM1 6h1v1H1zm14-3h2v1h-2z'],
  ],
  // Moves retained by older saves.
  tower_jab: [
    [outline, 'M2 7h3V5h3V4h6v1h3v7h-3v2H9v2H2v-2H0V9h2z'],
    [steelShade, 'M2 8h4V6h3V5h4v1h3v5h-3v2H8v2H2v-2H1V9h1z'],
    [steel, 'M8 7h7v3h-2v2H8zM2 9h4v3H2z'],
    [bright, 'M9 7h2v2H9zm3 0h2v2h-2z'],
  ],
  tower_slash: [
    [outline, 'M12 1h5v6h-2v3h-3v2H8v3H5v2H1v-4h2v-2h3V9h3V6h2V3h1z'],
    [steel, 'M13 2h3v4h-2v3h-3v2H7V9h3V7h2V4h1z'],
    [bright, 'M14 2h2v3h-2v2h-2V5h2zm-4 6h2v1h-2z'],
    [gold, 'M4 10h3v2h1v1H5v2H3v1H2v-2h1v-2h1z'],
    ['#b890d7', 'M0 8h4v1H0zm0-3h5v1H0z'],
  ],
};

export const legacyTowerAttackIds = {
  tower_thrust: 'tower_guard_signature_0',
  tower_sweep: 'tower_guard_signature_2',
  tower_cleave: 'tower_knight_signature_0',
  tower_barrage: 'tower_knight_signature_2',
};

const guardShade = '#415d70';
const guardCloth = '#43857c';
const knightShade = '#56537e';
const knightSteel = '#a8a5cd';
const cape = '#813c5a';

export const towerFigures = {
  tower_guard: {
    'rear-leg': [
      [outline, 'M16 27h8v10h2v3H15V29h1z'],
      [guardShade, 'M17 28h6v10h2v1H16V32h1z'],
      [steelShade, 'M19 30h3v6h-3zm-2 7h6v2h-6z'],
    ],
    'front-leg': [
      [outline, 'M8 27h9v10h2v3H7V29h1z'],
      [guardShade, 'M9 28h7v10h2v1H8V31h1z'],
      [steel, 'M11 30h4v3h-4z'],
      [steelShade, 'M10 34h4v3h-4zm5 4h3v1h-3z'],
    ],
    torso: [
      [outline, 'M8 12h13v2h4v3h1v9h-2v4H7v-2H5v-4H4v-8h4z'],
      [guardShade, 'M8 14h13v2h3v9h-2v4H8v-2H6V17h2z'],
      [steelShade, 'M7 16h15v7H7zm2 8h12v2H9z'],
      [steel, 'M7 16h6v2H7zm9-1h5v2h-5zM7 21h3v2H7zm4 4h8v1h-8z'],
      [guardCloth, 'M11 20h8v9h-2v2h-4v-2h-2z'],
      [bright, 'M14 21h2v2h2v2h-2v2h-2v-2h-2v-2h2z'],
      [goldShade, 'M8 27h4v2H8zm11 0h3v2h-3z'],
    ],
    arm: [
      [outline, 'M20 14h6v2h2v8h-2v3h-6v-3h-1v-6h1zM29 2h2v4h1v5h-2v24h-3V11h-1V6h2z'],
      ['#a38861', 'M28 10h2v24h-2z'],
      [steelShade, 'M29 3h1v3h1v4h-4V7h1V5h1z'],
      [bright, 'M29 4h1v5h-2V7h1z'],
      [steelShade, 'M21 15h4v2h2v6h-2v3h-4v-3h-1v-5h1z'],
      [steel, 'M21 16h4v2h-4zm0 3h2v3h-2zm3 5h2v1h-2z'],
      ['#c19d75', 'M24 22h5v3h-5z'],
    ],
    head: [
      [outline, 'M9 2h10v1h3v2h2v8h-2v2H8v-2H6V6h2V4h1z'],
      [guardShade, 'M9 4h11v1h2v2h1v5h-2v2H9v-2H7V7h2z'],
      [steel, 'M10 3h8v1h3v2h1v2H8V7h1V5h1z'],
      [bright, 'M11 4h7v1h-7zm-2 2h3v1H9z'],
      [outline, 'M9 8h13v3H9z'],
      [steelShade, 'M10 11h11v2h-3v1h-6v-1h-2z'],
      [steel, 'M11 12h7v1h-7zm9-1h1v2h-1z'],
    ],
    eyes: [['#adf0dd', 'M13 9h2v1h-2zm5 0h2v1h-2z']],
  },
  tower_knight: {
    cape: [
      [outline, 'M5 12h9v2h5v15h-2v4h-4v4H8v2H0v-5h2v-9h1V15h2z'],
      [cape, 'M5 14h8v2h4v13h-2v4h-3v3H8v2H1v-3h2v-9h1V16h1z'],
      ['#b95769', 'M5 16h2v10H6v7H4v3H2v-2h2v-9h1zm5 4h2v10h-2z'],
    ],
    'rear-leg': [
      [outline, 'M16 27h9v10h2v3H15v-9h1z'],
      [knightShade, 'M17 28h7v10h2v1H16v-7h1z'],
      [knightSteel, 'M18 30h5v2h-5zm0 4h3v2h-3z'],
      [goldShade, 'M20 37h4v2h-4z'],
    ],
    'front-leg': [
      [outline, 'M8 27h9v10h2v3H7v-9h1z'],
      [knightShade, 'M9 28h7v10h2v1H8v-7h1z'],
      [knightSteel, 'M10 30h5v3h-5zm1 4h3v2h-3z'],
      [gold, 'M8 37h6v2H8z'],
    ],
    torso: [
      [outline, 'M7 13h17v2h3v7h-2v6h-3v3H8v-3H6v-5H3v-7h4z'],
      [knightShade, 'M7 15h17v2h2v4h-2v6h-3v3H9v-3H7v-5H4v-5h3z'],
      [knightSteel, 'M6 16h7v3H6zm12 0h6v3h-6zM8 21h13v3H8zm2 5h10v2H10z'],
      [goldShade, 'M7 19h4v2H7zm14 0h3v2h-3z'],
      [cape, 'M12 20h7v7h-2v3h-3v-3h-2z'],
      [gold, 'M14 21h2v1h2v2h-2v2h-2v-2h-1v-2h1zM9 28h3v1H9zm10 0h2v1h-2z'],
    ],
    arm: [
      [outline, 'M22 14h6v3h3v8h-2v3h-7v-4h-1v-7h1zM27 3h3v2h2v14h-1v3h1v3h-7v-3h1V7h1z'],
      [knightShade, 'M23 15h4v3h3v6h-2v3h-5v-4h-1v-6h1z'],
      [knightSteel, 'M23 16h4v2h-4zm0 4h3v3h-3z'],
      [steel, 'M28 4h1v2h2v13h-1v3h-3V8h1z'],
      [bright, 'M29 7h1v12h-1z'],
      [gold, 'M26 22h6v2h-6z'],
      [goldShade, 'M27 24h3v4h-3z'],
      ['#bd9476', 'M25 25h4v2h-4z'],
    ],
    head: [
      [outline, 'M4 2h6V0h6v2h4v2h3v3h1v7h-2v3H9v-2H6V8h1V5H4z'],
      [cape, 'M5 3h6V1h4v2h4v2h-8v1H8V5H5z'],
      [red, 'M6 3h5V2h5v1h-4v1H6z'],
      [knightShade, 'M9 6h11v1h2v2h1v4h-2v3H9v-2H7V9h2z'],
      [knightSteel, 'M10 5h9v1h3v3H8V8h2z'],
      [gold, 'M10 5h3v2h5V6h3v2h-3v1h-7V8h-1z'],
      [outline, 'M10 9h12v3H10z'],
      [knightSteel, 'M11 12h10v2h-2v2h-6v-2h-2z'],
      [goldShade, 'M11 13h2v1h-2zm8 0h2v1h-2z'],
    ],
    eyes: [[gold, 'M13 10h2v1h-2zm5 0h2v1h-2z']],
  },
};

// Three authored pixel cels per move, ordered by the motion through the hit.
export const towerAttackEffects = {
  tower_guard_signature_0: {
    color: '#82cdd6',
    frames: [
      ['M15 10h7V8h2v8h-2v-2h-7z', 'M17 11h6v2h-6z'],
      ['M0 11h4V9h5V7h5v3h10v4H14v3H9v-2H4v-2H0z', 'M1 11h5v-1h5V9h2v2h9v2H11v1H6v-1H1z'],
      ['M0 10h5v1H0zm2 4h7v1H2zm7-6h12v1H9zm5 9h10v1H14z', 'M6 12h12v1H6z'],
    ],
  },
  tower_guard_signature_1: {
    color: '#7b9caf',
    frames: [
      ['M3 1h18v3H3zm2 4h3v6H5zm6 0h3v6h-3zm6 0h3v6h-3z', 'M4 2h16v1H4z'],
      ['M3 6h18v3h-1v10h-3V9h-3v11h-3V9H8v10H5V9H3z', 'M4 7h16v1H4zm2 3h1v7H6zm6 0h1v8h-1zm6 0h1v7h-1z'],
      ['M1 20h22v2H1zm1-4h3v2H2zm17 0h3v2h-3zM7 17h2v2H7zm8 0h2v2h-2z', 'M5 20h14v1H5z'],
    ],
  },
  tower_guard_signature_2: {
    color: '#6fdec8',
    frames: [
      ['M14 2h7v2h3v7h-3V7h-3V5h-4z', 'M18 3h3v2h-3zm3 2h1v4h-1z'],
      ['M20 4h4v7h-2v4h-3v3h-4v2H9v2H2v-3h6v-2h6v-2h4v-3h2z', 'M21 7h1v5h-1zm-2 6h2v2h-2zm-4 4h4v1h-4zm-5 2h5v1h-5z'],
      ['M0 16h3v2H0zm4 3h5v2H4zm6 1h5v1h-5zm6-3h3v1h-3z', 'M3 16h3v1H3zm7 3h3v1h-3z'],
    ],
  },
  tower_guard_status: {
    color: '#f98562',
    frames: [
      ['M8 4h8v2h3v3h2v6h-2v3h-3v2H8v-2H5v-3H3V9h2V6h3zM7 9v6h2v2h6v-2h2V9h-2V7H9v2z', 'M11 8h2v3h3v2h-3v3h-2v-3H8v-2h3z'],
      ['M7 2h10v2h4v4h2v8h-2v4h-4v2H7v-2H3v-4H1V8h2V4h4zM4 9v6h2v3h3v2h6v-2h3v-3h2V9h-2V6h-3V4H9v2H6v3z', 'M10 9h4v6h-4z'],
      ['M0 4h3v2H0zm21 0h3v2h-3zM1 18h4v2H1zm18 0h4v2h-4zM8 0h2v2H8zm6 22h2v2h-2z', 'M3 8h2v2H3zm16 6h2v2h-2z'],
    ],
  },
  tower_knight_signature_0: {
    color: '#c2a0ec',
    frames: [
      ['M13 1h9v5h-3V4h-6z', 'M16 2h4v1h-4z'],
      ['M17 1h7v5h-4v3h-3v3h-3v3h-3v3H8v3H4v3H0v-5h3v-4h4v-3h3V9h3V6h4z', 'M18 3h4v2h-4v3h-3v3h-3v3H9v3H6v3H3v1H2v-3h3v-3h3v-3h3V9h3V6h4z'],
      ['M1 20h5v1H1zm6-5h5v2H7zm7-6h4v1h-4zm4-5h6v2h-6z', 'M4 19h3v1H4zm12-9h3v1h-3z'],
    ],
  },
  tower_knight_signature_1: {
    color: '#eac47e',
    frames: [
      ['M10 0h4v10h-1v3h-2v-3h-1z', 'M11 0h2v10h-2z'],
      ['M9 0h6v9h-2v7h-2V9H9zM2 12h3v3h2v-3h3v9H4v-3H2zm12 0h3v3h2v-3h3v6h-2v3h-6z', 'M11 0h2v12h-2zm-7 17h5v2H4zm11 0h5v2h-5z'],
      ['M0 12h3v4H0zm21 0h3v4h-3zM4 19h4v3H4zm12 0h4v3h-4zm-5-4h2v4h-2z', 'M3 18h3v1H3zm15 0h3v1h-3z'],
    ],
  },
  tower_knight_signature_2: {
    color: '#ac96ef',
    frames: [
      ['M17 2h7v2h-7zm-3 5h8v2h-8zm4 6h6v2h-6z', 'M20 3h3v1h-3zm-3 5h4v1h-4z'],
      ['M19 1h5v3h-5v2h-5v2H8v2H1V7h6V5h6V3h6zm-3 8h8v3h-8v2h-6v2H3v-3h6v-2h7zm3 7h5v3h-6v2h-5v2H6v-3h6v-2h7z', 'M13 5h5v1h-5zM7 7h5v1H7zm8 6h7v1h-7zm-5 2h5v1h-5zm1 6h7v1h-7z'],
      ['M0 5h5v1H0zm2 7h7v1H2zm3 7h9v1H5zm12-8h6v1h-6z', 'M3 7h6v1H3zm4 14h4v1H7z'],
    ],
  },
  tower_knight_status: {
    color: '#ff7549',
    frames: [
      ['M9 11h6v2h-2v7h-2v-7H9zm-3 6h2v4H6zm10 0h2v3h-2z', 'M11 13h2v5h-2z'],
      ['M11 1h2v5h3v4h2v-3h2v6h2v6h-3v3H5v-3H2v-5h3v-5h2v4h2V7h2z', 'M11 10h2v4h2v2h2v3h-2v2H9v-2H7v-3h2v-3h2z'],
      ['M4 2h3v4H4zm13 2h3v4h-3zM2 11h2v3H2zm18 1h3v3h-3zm-12 5h8v3H8z', 'M7 7h1v3H7zm8 2h1v2h-1z'],
    ],
  },
  tower_jab: {
    color: '#9bc8da',
    frames: [
      ['M17 8h5v2h2v5h-7z', 'M18 10h4v2h-4z'],
      ['M4 9h7V7h7v2h6v6h-6v2h-7v-2H4z', 'M6 10h5V9h6v2h2v2H6z'],
      ['M1 8h6v1H1zm2 8h7v1H3zm10-4h8v1h-8z', 'M4 12h5v1H4z'],
    ],
  },
  tower_slash: {
    color: '#a8b6ed',
    frames: [
      ['M17 3h6v3h-6z', 'M19 4h4v1h-4z'],
      ['M17 4h7v3h-3v2h-4v3h-4v3H9v3H4v2H0v-3h4v-3h4v-3h4V8h5z', 'M18 6h4v1h-4zm-5 4h5v1h-5zm-5 4h5v1H8zm-4 3h4v1H4z'],
      ['M1 18h7v1H1zm9-7h6v1h-6zm9-6h4v1h-4z', 'M6 16h4v1H6z'],
    ],
  },
};
