export const cardHoverChoices = {
  cardHover: 'Paper Rustle',
  cardHoverBrush: 'Paper Brush',
  cardHoverFlick: 'Soft Flick',
  cardHoverFelt: 'Felt Slide',
};

export const footstepChoices = {
  area: 'By Area',
  'step-soles': 'Soft Soles',
  'step-gravel': 'Fine Gravel',
  'step-leather': 'Soft Leather',
  'step-wood': 'Light Wood',
};

export const footstepCue = (choice, area) => choice === 'area' ? `step-${area}` : choice;

export const goldSoundChoices = {
  classic: 'Coin Clink',
  Pouch: 'Coin Pouch',
  Silver: 'Silver Tinkle',
  Tray: 'Wooden Tray',
};

export const goldSoundCue = (choice, gained) => `gold${gained ? 'Gain' : 'Loss'}${choice === 'classic' ? '' : choice}`;

const cues = {
  enterDoor: [
    { type: 'noise', frequency: 550, q: 1.1, attack: .018, duration: .16, level: .12 },
    { type: 'triangle', from: 172, to: 79, delay: .12, duration: .10, level: .13 },
    { type: 'noise', frequency: 2400, q: 1.4, delay: .12, duration: .04, level: .07 },
  ],
  gameLoad: [
    { type: 'noise', frequency: 620, q: .76, attack: .12, duration: .36, level: .14 },
    { type: 'sine', from: 450, to: 850, attack: .14, duration: .34, level: .085 },
    { type: 'sine', from: 1050, to: 680, delay: .25, duration: .28, level: .06 },
  ],
  enterArea: [
    { type: 'noise', frequency: 1300, q: .61, attack: .065, duration: .30, level: .14 },
    { type: 'noise', frequency: 2350, q: .85, delay: .11, attack: .04, duration: .28, level: .10 },
    { type: 'triangle', from: 238, to: 151, delay: .07, attack: .04, duration: .22, level: .068 },
  ],
  dialogueWord: [
    { type: 'triangle', from: 430, to: 315, duration: .043, level: .048 },
    { type: 'noise', frequency: 920, q: 1.5, duration: .024, level: .028 },
  ],
  impact: [{ type: 'sine', from: 154, to: 44, duration: .19, level: .2 }],
  finishingImpact: [
    { type: 'sine', from: 167, to: 48, duration: .24, level: .27 },
    { type: 'triangle', from: 285, to: 92, duration: .125, level: .14 },
    { type: 'noise', frequency: 710, q: .83, duration: .14, level: .245 },
    { type: 'noise', frequency: 1850, q: .91, delay: .025, duration: .07, level: .1 },
  ],
  chest: [{ type: 'triangle', from: 440, to: 660, duration: .19, level: .12 }],
  cardHover: [
    { type: 'noise', frequency: 2400, q: .68, attack: .013, duration: .068, level: .113 },
    { type: 'noise', frequency: 1180, q: .9, delay: .018, duration: .036, level: .055 },
  ],
  cardHoverBrush: [
    { type: 'noise', frequency: 3250, q: .64, attack: .023, duration: .089, level: .083 },
    { type: 'noise', frequency: 1850, q: 1.2, delay: .017, duration: .05, level: .041 },
  ],
  cardHoverFlick: [
    { type: 'noise', frequency: 2050, q: 1.15, duration: .027, level: .096 },
    { type: 'noise', frequency: 900, q: 1.25, delay: .011, duration: .038, level: .057 },
  ],
  cardHoverFelt: [
    { type: 'noise', frequency: 690, q: .72, attack: .015, duration: .086, level: .096 },
    { type: 'noise', frequency: 1300, q: .75, delay: .021, attack: .019, duration: .06, level: .042 },
  ],
  handShuffle: [
    { type: 'noise', frequency: 1700, q: .8, attack: .013, duration: .12, level: .15 },
    { type: 'noise', frequency: 3100, q: .8, delay: .027, duration: .074, level: .1 },
    { type: 'noise', frequency: 2750, q: .85, delay: .067, duration: .062, level: .091 },
    { type: 'noise', frequency: 2200, q: .9, delay: .104, duration: .069, level: .085 },
  ],
  cardDraw: [
    { type: 'noise', frequency: 2620, q: .83, attack: .014, duration: .068, level: .12 },
    { type: 'noise', frequency: 1050, q: 1.1, delay: .041, duration: .037, level: .07 },
  ],
  cardClick: [
    { type: 'noise', frequency: 3000, q: .72, attack: .009, duration: .07, level: .16 },
    { type: 'noise', frequency: 810, q: .8, delay: .034, duration: .052, level: .112 },
    { type: 'noise', frequency: 4100, q: 1.2, delay: .036, duration: .024, level: .066 },
  ],
  buttonHover: [
    { type: 'noise', frequency: 1530, q: 1.6, duration: .026, level: .052 },
  ],
  buttonClick: [
    { type: 'noise', frequency: 2040, q: 1.25, duration: .028, level: .075 },
    { type: 'sine', from: 410, to: 295, duration: .027, level: .022 },
  ],
  packOpen: [
    { type: 'noise', frequency: 3100, delay: .2, duration: .13, level: .3 },
    { type: 'noise', frequency: 1900, delay: .29, duration: .16, level: .22 },
    { type: 'triangle', from: 340, to: 120, delay: .37, duration: .085, level: .09 },
  ],
  goldLoss: [
    { type: 'triangle', from: 1270, to: 1030, duration: .11, level: .095 },
    { type: 'sine', from: 2120, to: 1700, duration: .052, level: .055 },
    { type: 'triangle', from: 930, to: 710, delay: .052, duration: .12, level: .078 },
    { type: 'noise', frequency: 3300, delay: .052, duration: .048, level: .12 },
  ],
  goldGain: [
    { type: 'sine', from: 1510, to: 1525, duration: .11, level: .083 },
    { type: 'triangle', from: 2020, to: 2000, delay: .045, duration: .145, level: .072 },
    { type: 'sine', from: 3190, to: 3010, delay: .059, duration: .06, level: .037 },
  ],
  goldGainPouch: [
    { type: 'noise', frequency: 1130, q: .76, attack: .016, duration: .088, level: .103 },
    { type: 'triangle', from: 950, to: 910, delay: .028, duration: .07, level: .068 },
    { type: 'sine', from: 1410, to: 1340, delay: .067, duration: .09, level: .057 },
  ],
  goldLossPouch: [
    { type: 'triangle', from: 1370, to: 1250, duration: .065, level: .063 },
    { type: 'noise', frequency: 880, q: .81, delay: .029, attack: .012, duration: .088, level: .1 },
    { type: 'triangle', from: 810, to: 650, delay: .061, duration: .073, level: .062 },
  ],
  goldGainSilver: [
    { type: 'sine', from: 1720, to: 1680, duration: .086, level: .056 },
    { type: 'sine', from: 2370, to: 2320, delay: .033, duration: .14, level: .062 },
    { type: 'sine', from: 3410, to: 3260, delay: .042, duration: .066, level: .03 },
  ],
  goldLossSilver: [
    { type: 'sine', from: 2220, to: 2070, duration: .083, level: .06 },
    { type: 'sine', from: 1550, to: 1470, delay: .046, duration: .105, level: .061 },
    { type: 'sine', from: 2780, to: 2370, delay: .051, duration: .048, level: .029 },
  ],
  goldGainTray: [
    { type: 'triangle', from: 395, to: 230, duration: .059, level: .084 },
    { type: 'noise', frequency: 1600, q: 1.22, delay: .012, duration: .047, level: .097 },
    { type: 'triangle', from: 1110, to: 1070, delay: .039, duration: .091, level: .056 },
  ],
  goldLossTray: [
    { type: 'triangle', from: 1020, to: 930, duration: .075, level: .062 },
    { type: 'noise', frequency: 1330, q: 1.15, delay: .033, duration: .062, level: .089 },
    { type: 'triangle', from: 338, to: 175, delay: .041, duration: .072, level: .075 },
  ],
  block: [
    { type: 'sine', from: 310, to: 220, attack: .019, duration: .14, level: .071 },
    { type: 'noise', frequency: 740, q: .95, attack: .012, duration: .079, level: .079 },
  ],
  shieldHit: [
    { type: 'triangle', from: 560, to: 391, duration: .105, level: .107 },
    { type: 'noise', frequency: 1150, q: 1.3, duration: .052, level: .136 },
  ],
  shieldBreak: [
    { type: 'noise', frequency: 2550, q: .75, duration: .085, level: .18 },
    { type: 'triangle', from: 620, to: 215, duration: .14, level: .097 },
    { type: 'noise', frequency: 1750, q: 1.15, delay: .037, duration: .089, level: .102 },
  ],
  playerHurt: [
    { type: 'sine', from: 131, to: 55, duration: .155, level: .19 },
    { type: 'noise', frequency: 825, q: .85, duration: .078, level: .168 },
  ],
  campCrackle: [
    { type: 'noise', frequency: 1700, q: .8, duration: .033, level: .12 },
    { type: 'noise', frequency: 620, q: .75, attack: .009, duration: .064, level: .08 },
  ],
  campBird: [
    { type: 'sine', from: 1780, to: 2440, attack: .016, duration: .083, level: .037 },
    { type: 'sine', from: 2270, to: 1680, delay: .109, attack: .009, duration: .13, level: .046 },
  ],
  petHit: [
    { type: 'noise', frequency: 1050, duration: .09, level: .23 },
    { type: 'triangle', from: 720, to: 280, duration: .095, level: .09 },
    { type: 'sine', from: 115, to: 58, duration: .095, level: .075 },
  ],
  victory: [
    { type: 'triangle', from: 270, to: 110, duration: .24, level: .13 },
    { type: 'noise', frequency: 1700, duration: .18, level: .23 },
    { type: 'sine', from: 1340, to: 870, delay: .035, duration: .32, level: .075 },
    { type: 'sine', from: 2180, to: 1700, delay: .06, duration: .26, level: .042 },
  ],
  xp: [
    { type: 'triangle', from: 580, to: 880, duration: .065, level: .047 },
    { type: 'triangle', from: 740, to: 1110, delay: .073, duration: .065, level: .056 },
    { type: 'triangle', from: 990, to: 1440, delay: .15, duration: .09, level: .065 },
  ],
  levelUp: [
    { type: 'triangle', from: 320, to: 800, duration: .16, level: .085 },
    { type: 'sine', from: 780, to: 1540, delay: .08, duration: .23, level: .096 },
    { type: 'sine', from: 1980, to: 2480, delay: .14, duration: .24, level: .055 },
    { type: 'noise', frequency: 3800, delay: .13, duration: .17, level: .18 },
  ],
  'step-base': [
    { type: 'noise', frequency: 620, q: .8, duration: .09, level: .088 },
    { type: 'noise', frequency: 1900, q: .8, delay: .019, attack: .022, duration: .098, level: .055 },
  ],
  'step-cave': [
    { type: 'noise', frequency: 900, q: 1.2, duration: .064, level: .092 },
    { type: 'noise', frequency: 2820, q: 1.4, delay: .033, duration: .048, level: .056 },
  ],
  'step-field': [
    { type: 'sine', from: 152, to: 73, duration: .077, level: .058 },
    { type: 'noise', frequency: 860, q: 1.5, duration: .072, level: .08 },
    { type: 'noise', frequency: 570, q: 2, delay: .067, duration: .13, level: .032 },
  ],
  'step-desert': [
    { type: 'noise', frequency: 1430, q: .7, attack: .027, duration: .14, level: .086 },
    { type: 'noise', frequency: 520, q: .85, delay: .009, duration: .084, level: .043 },
  ],
  'step-peaks': [
    { type: 'noise', frequency: 1160, q: .75, attack: .016, duration: .11, level: .083 },
    { type: 'noise', frequency: 3600, q: 1.15, delay: .027, duration: .06, level: .081 },
  ],
  'step-forest': [
    { type: 'noise', frequency: 1980, q: .95, attack: .011, duration: .09, level: .094 },
    { type: 'noise', frequency: 2650, q: 1.35, delay: .047, duration: .07, level: .063 },
  ],
  'step-tower': [
    { type: 'sine', from: 239, to: 120, duration: .09, level: .064 },
    { type: 'noise', frequency: 1180, q: 1.7, duration: .055, level: .088 },
    { type: 'sine', from: 410, to: 379, delay: .023, duration: .12, level: .031 },
  ],
  'step-soles': [
    { type: 'sine', from: 137, to: 77, attack: .014, duration: .087, level: .052 },
    { type: 'noise', frequency: 470, q: .78, attack: .018, duration: .085, level: .07 },
  ],
  'step-gravel': [
    { type: 'noise', frequency: 3040, q: 1.45, duration: .036, level: .067 },
    { type: 'noise', frequency: 2310, q: 1.2, delay: .022, duration: .056, level: .08 },
    { type: 'noise', frequency: 1070, q: .8, delay: .038, duration: .056, level: .065 },
  ],
  'step-leather': [
    { type: 'noise', frequency: 840, q: 1.6, attack: .016, duration: .075, level: .077 },
    { type: 'noise', frequency: 1470, q: 2.4, delay: .026, attack: .025, duration: .098, level: .063 },
  ],
  'step-wood': [
    { type: 'noise', frequency: 1040, q: 1, duration: .044, level: .061 },
    { type: 'triangle', from: 216, to: 173, duration: .073, level: .056 },
  ],
};

const pitchVariation = { cardClick: .12, cardDraw: .11, buttonHover: .2, buttonClick: .2, dialogueWord: .18, campCrackle: .32, campBird: .16 };
const noiseBuffers = new WeakMap();
const noiseDuration = Math.max(...Object.values(cues).flat()
  .filter(voice => voice.type === 'noise')
  .map(voice => voice.duration));

function createNoiseSource(context, frequency, q) {
  let buffer = noiseBuffers.get(context);
  if (!buffer) {
    buffer = context.createBuffer(1, Math.ceil(context.sampleRate * noiseDuration), context.sampleRate);
    const samples = buffer.getChannelData(0);
    for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;
    noiseBuffers.set(context, buffer);
  }
  const source = context.createBufferSource();
  source.buffer = buffer;
  const filter = context.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.value = frequency;
  filter.Q.value = q;
  source.connect(filter);
  return { source, output: filter };
}

export function playEffect(context, kind, volume, time) {
  const variation = pitchVariation[kind] ?? (Object.hasOwn(cardHoverChoices, kind) || kind.startsWith('step-') ? .1 : 0);
  const pitch = variation ? 1 + (Math.random() * 2 - 1) * variation : 1;
  for (const { type, from, to, frequency, q = 1, attack = .003, delay = 0, duration, level } of cues[kind]) {
    const start = time + delay;
    const end = start + duration;
    const gain = context.createGain();
    gain.gain.setValueAtTime(.0001, start);
    gain.gain.linearRampToValueAtTime(level * volume, start + attack);
    gain.gain.exponentialRampToValueAtTime(.0001, end);
    gain.connect(context.destination);

    if (type === 'noise') {
      const { source, output } = createNoiseSource(context, frequency * pitch, q);
      output.connect(gain);
      source.start(start, Math.random() * (source.buffer.duration - duration), duration);
    } else {
      const oscillator = context.createOscillator();
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(from * pitch, start);
      oscillator.frequency.exponentialRampToValueAtTime(to * pitch, start + Math.min(.12, duration * .8));
      oscillator.connect(gain);
      oscillator.start(start);
      oscillator.stop(end);
    }
  }
}

export function startCampAmbience(context, volume, fireProximity) {
  const windBuffer = context.createBuffer(1, context.sampleRate * 4, context.sampleRate);
  const samples = windBuffer.getChannelData(0);
  for (let index = 0; index < samples.length; index++) samples[index] = Math.random() * 2 - 1;

  const wind = context.createBufferSource();
  wind.buffer = windBuffer;
  wind.loop = true;
  const filter = context.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.value = 380;
  filter.Q.value = .35;
  const windGain = context.createGain();
  windGain.gain.value = .104;
  const swell = context.createOscillator();
  swell.frequency.value = .18;
  const swellAmount = context.createGain();
  swellAmount.gain.value = .035;
  const output = context.createGain();
  const start = context.currentTime;
  output.gain.setValueAtTime(0, start);
  output.gain.linearRampToValueAtTime(volume, start + 1.1);
  wind.connect(filter).connect(windGain).connect(output).connect(context.destination);
  swell.connect(swellAmount).connect(windGain.gain);
  wind.start();
  swell.start();

  let fireTimer, birdTimer;
  function crackle() {
    if (context.state === 'running') playEffect(context, 'campCrackle', volume * fireProximity(), context.currentTime);
    fireTimer = setTimeout(crackle, 400 + Math.random() * 1350);
  }
  function chirp() {
    if (context.state === 'running') playEffect(context, 'campBird', volume * .42, context.currentTime);
    birdTimer = setTimeout(chirp, 6500 + Math.random() * 10000);
  }
  fireTimer = setTimeout(crackle, 450);
  birdTimer = setTimeout(chirp, 2800);
  return () => {
    clearTimeout(fireTimer);
    clearTimeout(birdTimer);
    const now = context.currentTime;
    const end = now + .28;
    const level = output.gain.value;
    output.gain.cancelScheduledValues(now);
    output.gain.setValueAtTime(level, now);
    output.gain.linearRampToValueAtTime(0, end);
    wind.stop(end);
    swell.stop(end);
  };
}
