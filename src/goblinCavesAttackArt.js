// Each colored layer snaps to an 18 × 18 grid, the size of an enemy intent icon.
const ink = '#211a29';
const bone = '#f4e4bc';
const boneShade = '#a89583';
const steel = '#b4d2d0';
const steelShade = '#5f858e';
const gold = '#f6c66e';
const purple = '#ad86ed';
const violet = '#68479f';
const poison = '#a6f36d';

export const goblinCavesAttackArt = {
  // Scrap Shiv
  goblin_signature_0: [
    [ink, 'M13 1h4v6h-2v3h-3v3H9v3H5v2H2v-2H1v-3h2v-2h3V8h3V5h3V3h1z'],
    [steelShade, 'M14 2h2v4h-2v3h-3v3H8v-2H7V9h3V6h3V4h1z'],
    [steel, 'M14 2h2v3h-2v2h-3v3H8V9h2V6h3V4h1z'],
    ['#f0f6d9', 'M15 2h1v2h-1zm-3 3h2v1h-2z'],
    ['#a15d3f', 'M4 12h2v-2h2v2h2v1H7v2H5v1H3v1H2v-3h2z'],
    [gold, 'M4 13h2v1H4zm-1 2h2v1H3zm7-7h1v2h-1z'],
  ],
  // Pocket Sand
  goblin_signature_1: [
    [ink, 'M1 8h4V7h4v2h2v3H8v3H4v2H0V9h1z'],
    ['#607844', 'M1 9h4V8h3v2h2v1H7v3H4v2H1z'],
    ['#a2bc62', 'M2 9h4V8h2v2H6v1H4v2H2z'],
    ['#ad7546', 'M8 5h3v1h4v2h-4v1H8zm3 4h5v1h-2v2h-3z'],
    [gold, 'M10 6h2v1h-2zm3 1h3v1h-3zm-3 3h3v1h-3zm4-6h2v1h-2zm2 7h2v1h-2zm0-6h1v1h-1zM12 3h1v1h-1z'],
    ['#fff0b5', 'M14 8h3v1h-3zm2-6h1v1h-1zm0 12h1v1h-1z'],
  ],
  // Sneaky Kicks
  goblin_signature_2: [
    [ink, 'M2 1h7v3h5v5h-2v1h-2V8H7v2h2v3h5v4H4v-2H2v-3H0V8h2z'],
    ['#77644d', 'M3 2h5v3h5v3H8V6H3z'],
    ['#c39b62', 'M3 2h3v3h3v1h4v1H8V5H3z'],
    ['#a5774f', 'M1 9h5v2h2v3h5v2H5v-2H3v-3H1z'],
    ['#ead6a5', 'M2 9h4v1H3zm3 2h2v2H5zm4 3h4v1H9z'],
    ['#b2dc72', 'M15 3h3v1h-3zm0 2h2v1h-2zm0 7h3v1h-3zm1 2h2v1h-2z'],
  ],
  // Spite Powder
  goblin_status: [
    [ink, 'M3 1h6v2H8v3h2v2h2v7h-2v2H2v-2H0V8h2V6h2V3H3z'],
    [steelShade, 'M5 4h2v3h2v2h2v6H9v1H3v-1H1V9h2V7h2z'],
    [violet, 'M2 11h4v-1h3v1h2v3H9v1H3v-1H2z'],
    [purple, 'M3 12h3v-1h3v1h1v1H6v1H3zM11 5h3V4h2v1h1v2h-2v1h-3V7h-1z'],
    ['#efc8ff', 'M3 9h1v3H3zm2-2h2v1H5zm8-2h2v1h-2zm3-3h1v1h-1zm0 8h1v1h-1z'],
    ['#ca9462', 'M4 2h4v2H4z'],
  ],
  // Bone Saber
  skeleton_signature_0: [
    [ink, 'M15 1h3v5h-1v3h-2v2h-3v2H9v3H7v2H2v-2H0v-4h2v-2h3V8h4V7h3V5h2V3h1z'],
    [boneShade, 'M16 2h1v4h-1v3h-2v2h-3v1H7v-2h2V8h3V7h1V5h2V3h1z'],
    [bone, 'M16 2h1v3h-1v2h-2v2h-3v1H8V9h2V8h3V6h1V5h1V3h1z'],
    ['#fffae9', 'M14 6h1v1h-1zm-3 2h2v1h-2z'],
    ['#997862', 'M4 10h3v1h2v2H6v2H4v2H2v-2H1v-2h2v-2h1z'],
    [gold, 'M4 11h3v1H5v2H3v1H2v-2h2z'],
  ],
  // Rib Rattle
  skeleton_signature_1: [
    [ink, 'M6 1h6v2h3v2h1v7h-2v3h-3v2H7v-2H4v-3H2V5h1V3h3z'],
    [boneShade, 'M6 2h6v2h3v8h-2v2h-3v2H8v-2H5v-2H3V4h3z'],
    [ink, 'M4 6h10v1H4zm0 3h10v1H4zm1 3h8v1H5z'],
    [bone, 'M8 3h2v13H8zM4 4h3v1H4zm7 0h3v1h-3zM4 7h4v1H4zm6 0h4v1h-4zM4 10h4v1H4zm6 0h4v1h-4zM5 13h3v1H5zm5 0h3v1h-3z'],
    ['#91d9cf', 'M0 4h1v3H0zm0 5h1v3H0zm17-5h1v3h-1zm0 5h1v3h-1z'],
  ],
  // Skull Bash
  skeleton_signature_2: [
    ['#bd5b60', 'M14 1h2v3h2v2h-2v2h-2V6h-2V4h2zm2 7h2v2h-2zM0 5h3v1H0zm0 6h3v1H0z'],
    [ink, 'M5 3h7v1h2v2h1v7h-3v4H6v-2H4v-3H2V7h1V5h2z'],
    [boneShade, 'M5 5h8v2h1v5h-3v4H7v-2H5v-3H3V7h2z'],
    [bone, 'M6 4h6v1h1v5H8v2H5V9H4V7h2z'],
    ['#fffae9', 'M7 5h5v1H7zm-2 2h2v1H5z'],
    [ink, 'M6 8h3v3H6zm5-1h3v3h-3zm-2 4h2v1H9zm-1 3h1v2H8zm2 0h1v2h-1z'],
    [gold, 'M15 3h1v2h2v1h-2v1h-1V6h-2V5h2z'],
  ],
  // Grave Rattle
  skeleton_status: [
    [violet, 'M1 4h2v3H2v2H0V7h1zm13-2h2v2h1v3h-2V5h-1zm2 8h2v2h-1v2h-2v-2h1z'],
    [ink, 'M5 2h6v1h2v2h1v10h2v3H2v-3h2V5h1z'],
    ['#78869c', 'M6 3h5v1h2v11h2v2H3v-1h2V5h1z'],
    ['#b5c5ce', 'M6 4h5v1h-4v9H5V6h1zm-2 12h10v1H4z'],
    [ink, 'M8 6h2v2h2v2h-2v3H8v-3H6V8h2z'],
    [purple, 'M1 5h1v2H1zm14-2h1v2h-1zm1 8h1v1h-1z'],
  ],
  // Silk Lash
  spider_signature_0: [
    [violet, 'M5 1h9v1h2v2h1v4h-1v2h-3v2H9v2H6v3H2v-2h2v-3h3v-2h4V8h3V4h-3V3H6v2H4v2H2V4h1V2h2z'],
    ['#bfd9f1', 'M5 2h9v1h2v5h-2v2h-3v2H8v2H5v3H2v-1h2v-3h3v-2h3V9h3V7h2V4h-2V3H6v1H4v2H3V4h1V3h1z'],
    ['#f8f2fc', 'M6 2h7v1H6zM3 4h1v2H3zm12 0h1v3h-1zm-3 5h2v1h-2zM8 11h2v1H8zM5 13h2v1H5z'],
    [purple, 'M1 8h3v1H1zm1 2h2v1H2zm11 3h2v1h-2zm2-2h2v1h-2z'],
  ],
  // Fang Prick
  spider_signature_1: [
    [ink, 'M4 1h10v1h2v3h-2v2h-2v2h-2v3H8v3H5v-2H4V9H3V5H2V2h2z'],
    [boneShade, 'M4 2h11v2h-2v2h-2v2H9v3H7v3H5v-4H4V6H3V3h1z'],
    [bone, 'M4 2h10v2h-3v2H9v2H7v3H5V7H4z'],
    ['#fff8e4', 'M5 3h7v1H5zm0 2h2v3H5z'],
    ['#ed7790', 'M7 14h1v1h2v1H8v2H7v-2H5v-1h2zm5-3h2v1h-2zm3 1h2v1h-2z'],
  ],
  // Eightfold Tap
  spider_signature_2: [
    [ink, 'M6 2h6v2h4v2h2v3h-2v2h2v3h-2v3h-3v-3h-2v2H7v-2H5v3H2v-3H0v-3h2V9H0V6h2V4h4z'],
    [violet, 'M7 3h4v2h4v2h2v1h-2V7h-2v2h2v2h2v2h-1v-1h-2v-1h-2v2h2v3h-1v-2h-2v-1H7v1H5v2H4v-3h2v-2H4v1H2v1H1v-2h2V9h2V7H3v1H1V7h2V5h4z'],
    [purple, 'M7 4h4v2h1v4h-1v2H7v-2H6V6h1zM3 5h2v1H3zm10 0h2v1h-2zM2 10h2v1H2zm12 0h2v1h-2zM3 14h1v1H3zm11 0h1v1h-1z'],
    ['#f6dbff', 'M7 8h1v1H7zm3 0h1v1h-1z'],
    [gold, 'M1 2h2v1H1zm14 0h2v1h-2zM0 15h1v2H0zm17 0h1v2h-1zM8 16h2v2H8z'],
  ],
  // Venom Fang
  spider_status: [
    [ink, 'M1 2h16v6h-2v3h-1v2h-3v-2h-1V7H8v4H7v3H4v-2H3V9H1z'],
    ['#568752', 'M2 3h14v4h-2v3h-1v2h-1v-2h-1V6H7v4H6v3H5v-2H4V8H2z'],
    [poison, 'M2 3h14v2h-2v3h-1v2h-1V7h-1V5H7v2H6v3H5V8H4V5H2z'],
    ['#ebffc9', 'M3 3h5v1H3zm7 0h5v1h-5zM5 6h1v2H5zm8 0h1v2h-1z'],
    ['#437d4b', 'M8 10h2v2h1v2h1v3H6v-3h1v-2h1z'],
    [poison, 'M8 13h2v2h1v1H7v-1h1zM3 15h1v2H3zm11-1h1v2h-1z'],
  ],
};

// Intent icons for guards, summoned goblins, and the King's personal deck.
Object.assign(goblinCavesAttackArt, {
  goblin_block: [
    [ink, 'M2 3h14v9h-2v2h-2v2H6v-2H4v-2H2z'],
    ['#8d5835', 'M3 4h12v7h-2v2h-2v2H7v-2H5v-2H3z'],
    ['#c58d4d', 'M4 5h3v7H5v-2H4zm5 0h3v8H9z'],
    [steelShade, 'M3 7h12v3H3z'], [steel, 'M4 7h2v1H4zm8 0h2v1h-2z'],
  ],
  skeleton_block: [
    [ink, 'M2 3h4v2h2V2h3v3h2V3h3v8h-2v3h-3v2H7v-2H4v-3H2z'],
    [boneShade, 'M3 4h2v3h3V3h2v4h4V4h1v6h-2v3h-3v2H8v-2H5v-3H3z'],
    [bone, 'M3 4h2v4h3V3h2v5h4V4h1v5h-3v3H6V9H3z'],
    ['#faf4dc', 'M7 10h4v1H7z'],
  ],
  spider_block: [
    [ink, 'M6 1h6v2h3v3h2v6h-2v3h-3v2H6v-2H3v-3H1V6h2V3h3z'],
    [violet, 'M6 2h6v2h2v3h2v4h-2v3h-3v2H7v-2H4v-3H2V7h2V4h2z'],
    [purple, 'M6 4h6v2h2v6h-2v2H6v-2H4V6h2z'],
    ['#f6dbff', 'M6 5h6v1H6zm-1 2h8v1H5zm2 2h4v1H7zm1 2h2v2H8z'],
  ],
  goblin_minion_jab: [
    [ink, 'M10 2h5v2h2v7h-3v2h-3v2H6v2H2v-3H1v-4h4V7h3V4h2z'],
    ['#5e863f', 'M10 3h4v2h2v5h-3v2h-3v2H5v2H3v-3H2v-2h4V8h3V5h1z'],
    ['#a1cd63', 'M10 4h4v2h1v3h-2v2H8V9h1V6h1z'],
    ['#d9ed9a', 'M11 4h2v2h-2zm2 3h1v2h-1z'], ['#bf8b55', 'M3 11h4v2H5v2H3z'],
  ],
  goblin_king_cleave: [
    [ink, 'M12 1h5v6h-2v3h-3v3H9v3H6v2H2v-2H0v-3h3v-2h3V8h3V4h3z'],
    ['#9b5b38', 'M13 2h3v4h-2v3h-3v3H7v-2h3V5h3zM2 13h3v-2h2v2h2v2H6v1H2z'],
    [gold, 'M13 2h3v3h-2v3h-3v3H8V9h2V6h3zM3 12h3v2H3z'],
    ['#fff1ac', 'M14 3h1v2h-1zm-2 3h2v1h-2zm-3 3h2v1H9z'],
    ['#df626b', 'M6 13h2v2H6z'],
  ],
  goblin_king_scepter: [
    [ink, 'M10 1h5v2h2v5h-2v2h-3v2h-2v2H8v2H6v2H2v-2H1v-3h3v-2h2V9h2V4h2z'],
    ['#9a5c38', 'M10 2h4v2h2v3h-2v2h-3v2H9v2H7v2H5v2H3v-3h2v-2h2v-2h2V5h1z'],
    [gold, 'M11 2h3v2h2v3h-2v1h-3V7H9V5h2zM6 12h2v1H6zm-2 2h2v1H4z'],
    ['#4a8b52', 'M11 4h3v3h-3z'], ['#cef88b', 'M11 4h2v2h-2z'], ['#fff1ac', 'M2 4h2v1H2zm2-2h1v1H4zm12 10h2v1h-2z'],
  ],
  goblin_king_call: [
    [ink, 'M1 5h3v2h3V5h3V3h3V1h4v12h-4v-2h-3V9H8v4H6v2H2v-2H1z'],
    ['#ac6832', 'M2 6h2v2h3V6h3V4h3V2h3v10h-2v-2h-3V8H7v4H5v2H3v-1H2z'],
    [gold, 'M3 7h1v2h4V7h3V5h3V3h2v8h-1V8h-3v1h-2V8H8v2H6v2H4v1H3z'],
    ['#ffeab0', 'M12 5h2v1h-2zm3-2h1v7h-1zM5 3h2v1H5z'],
    ['#a1cd63', 'M9 14h2v2H9zm4 1h2v2h-2z'],
  ],
  goblin_king_sacrifice: [
    [ink, 'M2 4h14v3h-2v3h-2v4h-2v2H8v-2H6v-4H4V7H2zM8 1h2v2H8z'],
    ['#923d58', 'M3 5h12v1h-2v3h-2v4h-2v2H8v-2H7V9H5V6H3z'],
    ['#ec7992', 'M4 5h10v1h-2v3H6V6H4zm4 5h2v2H8zM8 1h2v2H8z'],
    [gold, 'M5 7h8v1H5zm2 6h4v1H7zm-1 2h6v2H6z'], ['#ffddd0', 'M7 5h3v1H7z'],
  ],
});

const effect = (color, frames, target = 'player') => ({ color, frames, target });

// Each pose places the move's icon sprite and draws its own pixel trail on a 24 × 24 grid.
export const goblinCavesAttackEffects = {
  goblin_signature_0: effect('#d8f2da', [
    [2, 3, 10, 'M2 15h2v1H2zM4 12h2v1H4z'],
    [7, 2, 14, 'M1 20h4v-3h4v-3h4v-3h4V8h4v2h-3v3h-4v3h-4v3H6v3H1z'],
    [13, -1, 9, 'M3 21h3v1H3zm6-6h2v2H9zm4-2h1v1h-1z'],
  ]),
  goblin_signature_1: effect('#f2c77a', [
    [1, 12, 9, 'M8 13h2v2H8zm4-2h1v1h-1z'],
    [6, 8, 12, 'M3 15h3v2H3zm6-7h2v2H9zm5 4h2v2h-2zm4-6h2v2h-2zm2 10h3v1h-3z'],
    [14, 4, 8, 'M3 9h1v1H3zm5 9h2v1H8zm3-15h1v1h-1zm6 7h1v2h-1zm4 8h1v1h-1z'],
  ]),
  goblin_signature_2: effect('#ffd38b', [
    [1, 11, 10, 'M1 22h6v1H1zm2-3h5v1H3z'],
    [8, 6, 13, 'M2 17h7v2H2zm7-3h4v2H9zm12-5h2v4h-2zm-2 2h5v1h-5z'],
    [13, 10, 10, 'M2 19h6v1H2zm6-3h3v1H8zm11 4h3v1h-3z'],
  ]),
  goblin_status: effect('#e799cb', [
    [1, 11, 10, 'M10 13h3v2h-3zm5 1h2v2h-2z'],
    [6, 6, 13, 'M2 11h4V8h4v2h4V7h4v2h3v4h2v3h-4v2h-4v-2h-4v3H7v-2H3z'],
    [13, 2, 7, 'M2 8h2v2H2zm5 6h3v2H7zm7-9h2v2h-2zm5 7h3v2h-3z'],
  ]),
  skeleton_signature_0: effect('#f4e4bc', [
    [3, 0, 12, 'M3 3h4v1H3zm5-2h2v1H8z'],
    [6, 4, 15, 'M1 3h3v5h2v4h4v3h5v2h7v2h-8v-2H9v-3H5v-4H3V6H1z'],
    [12, 10, 9, 'M4 13h2v1H4zm4 5h3v1H8zm6 2h7v2h-7z'],
  ]),
  skeleton_signature_1: effect('#e8e0cb', [
    [7, 7, 10, 'M3 8h2v7H3zm16 0h2v7h-2z'],
    [5, 5, 14, 'M1 6h2v11H1zm4-3h2v5H5zm0 12h2v5H5zm12-12h2v5h-2zm0 12h2v5h-2zm4-9h2v11h-2z'],
    [8, 8, 8, 'M0 2h2v3H0zm0 16h2v3H0zm22-16h2v3h-2zm0 16h2v3h-2z'],
  ]),
  skeleton_signature_2: effect('#fbeede', [
    [7, 0, 10, 'M5 1h1v6H5zm12 0h1v6h-1z'],
    [5, 8, 14, 'M1 19h4v-3h3v2h8v-2h3v3h4v2H1z'],
    [7, 11, 10, 'M1 16h2v2H1zm3 6h5v1H4zm11 0h5v1h-5zm6-6h2v2h-2z'],
  ]),
  skeleton_status: effect('#b9beff', [
    [7, 12, 10, 'M6 19h2v2H6zm10 0h2v2h-2z'],
    [5, 6, 14, 'M2 15h3v-5h3V7h2v5H7v5H4v4H2zm20 0h-3v-5h-3V7h-2v5h3v5h3v4h2z'],
    [8, 1, 9, 'M3 10h2v3H3zm3-7h2v2H6zm10 0h2v2h-2zm3 7h2v3h-2z'],
  ]),
  spider_signature_0: effect('#efe2ff', [
    [2, 0, 10, 'M1 2h2v2H1zm3 2h2v2H4zm3 2h2v2H7z'],
    [6, 5, 14, 'M0 1h2v3h3v3h3v3h3v3h4v3h4v3h3v2h-5v-3h-4v-3H9v-3H6V9H3V6H0z'],
    [13, 12, 8, 'M3 4h2v1H3zm5 6h3v1H8zm4 6h2v1h-2zm8 5h3v1h-3z'],
  ]),
  spider_signature_1: effect('#ecc1f7', [
    [1, 3, 8, 'M1 1h3v2H1zm5 3h2v1H6z'],
    [6, 7, 13, 'M1 5h4v2h4v2H5V8H1zm10 10h2v3h3v2h-5zm5-2h3v2h-3z'],
    [11, 11, 8, 'M9 16h1v2H9zm8 3h2v2h-2zm3-5h2v1h-2z'],
  ]),
  spider_signature_2: effect('#dbadff', [
    [7, 7, 10, 'M2 4h2v2H2zm18 0h2v2h-2z'],
    [6, 6, 12, 'M1 1h3v2H1zm6 2h2v3H7zm8 0h2v3h-2zm5-2h3v2h-3zM1 17h3v2H1zm6 1h2v3H7zm8 0h2v3h-2zm5-1h3v2h-3z'],
    [7, 8, 10, 'M3 8h2v2H3zm16 0h2v2h-2zM3 21h2v2H3zm16 0h2v2h-2z'],
  ]),
  spider_status: effect(poison, [
    [6, 2, 12, 'M11 11h2v2h-2z'],
    [6, 6, 12, 'M6 10h2v4H6zm10 0h2v4h-2zm-5 6h2v4h-2z'],
    [7, 13, 10, 'M2 19h3v-2h3v2h8v-2h3v2h3v3H2z'],
  ]),
  goblin_block: effect(gold, [
    [6, 12, 12, 'M5 20h14v2H5z'],
    [3, 4, 18, 'M2 6h2v9H2zm18 0h2v9h-2zm-9-4h2v2h-2z'],
    [5, 4, 14, 'M3 5h2v2H3zm16 0h2v2h-2zm-4 13h3v2h-3z'],
  ], 'caster'),
  skeleton_block: effect(bone, [
    [7, 11, 10, 'M2 18h5v2H2zm15 0h5v2h-5z'],
    [4, 4, 16, 'M1 7h2v12H1zm20 0h2v12h-2zM6 1h2v5H6zm10 0h2v5h-2z'],
    [5, 4, 14, 'M2 5h2v2H2zm18 0h2v2h-2zM8 1h2v2H8zm6 0h2v2h-2z'],
  ], 'caster'),
  spider_block: effect('#d3b1ff', [
    [8, 8, 8, 'M2 2h2v2H2zm18 0h2v2h-2zM2 20h2v2H2zm18 0h2v2h-2z'],
    [4, 4, 16, 'M2 2h2v2h2v2h2v2H6V6H4V4H2zm18 0h2v2h-2v2h-2v2h-2V6h2V4h2zM2 20h2v-2h2v-2h2v2H6v2H4v2H2zm18 0h2v2h-2v-2h-2v-2h-2v-2h2v2h2z'],
    [3, 3, 18, 'M1 10h2v4H1zm20 0h2v4h-2zM10 1h4v2h-4zm0 20h4v2h-4z'],
  ], 'caster'),
  goblin_minion_jab: effect('#c0ec83', [
    [1, 12, 9, 'M1 15h5v1H1zm0 4h4v1H1z'],
    [7, 7, 14, 'M2 12h7v2H2zm3 5h6v2H5zm16-8h2v2h-2zm-1 5h3v1h-3z'],
    [14, 6, 8, 'M13 16h2v2h-2zm6-5h3v2h-3zm1 7h2v2h-2z'],
  ]),
  goblin_king_cleave: effect('#ffe499', [
    [1, 1, 14, 'M2 2h4v2H2zm6-1h4v1H8zm8 0h3v2h-3z'],
    [4, 3, 19, 'M0 3h4v6h3v5h4v3h5v2h6v2h-7v-2H9v-3H5v-5H2V6H0zM16 2h3v3h-3zm4 3h3v2h-3z'],
    [12, 10, 11, 'M2 12h3v2H2zm4 5h2v2H6zm5 3h4v2h-4zm7 2h5v1h-5z'],
  ]),
  goblin_king_scepter: effect('#c9f983', [
    [6, 0, 12, 'M10 1h3v2h-3zm5 3h2v2h-2z'],
    [4, 5, 15, 'M10 0h4v7h-2v4h3v3h-3v4h-2v-5H8V9h2zM3 18h4v2h10v-2h4v3h-4v2H7v-2H3z'],
    [7, 9, 11, 'M0 16h3v2H0zm4 5h4v1H4zm12 0h4v1h-4zm5-5h3v2h-3z'],
  ]),
  goblin_king_call: effect('#e3ef95', [
    [5, 8, 12, 'M16 3h2v2h-2zm4 4h2v2h-2z'],
    [3, 5, 17, 'M2 6h2V3h3V1h3v2H8v2H5v3H2zm20 0h-2V3h-3V1h-3v2h2v2h3v3h3zM5 17h3v2h8v-2h3v3h-3v2H8v-2H5z'],
    [6, 4, 12, 'M0 4h2v2H0zm22 0h2v2h-2zM3 19h3v3H3zm15 0h3v3h-3z'],
  ], 'caster'),
  goblin_king_sacrifice: effect('#ff9ca6', [
    [8, 12, 9, 'M1 15h3v2H1zm5-3h2v2H6zm15 3h3v2h-3zm-5-3h2v2h-2z'],
    [4, 5, 16, 'M1 12h4v2h3v2h8v-2h3v-2h4v2h-3v2h-3v2H7v-2H4v-2H1zM10 1h4v2h-4z'],
    [7, 1, 10, 'M11 0h2v4h4v2h-4v4h-2V6H7V4h4zm-7 7h2v2H4zm14 0h2v2h-2z'],
  ], 'caster'),
};
