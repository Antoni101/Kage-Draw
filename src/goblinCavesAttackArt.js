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
