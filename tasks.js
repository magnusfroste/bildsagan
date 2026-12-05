// THE CONTENT OF THE APP: short picture stories from everyday life, three steps (and four on level 2).
// app.js is the engine; this file is what the child orders and hears.
//
// A story:
//   id      short name; ljud/<id>-intro.mp3 asks for the first picture, ljud/<id>-tips.mp3 is the hint
//   steps   the pictures in the right order, level 1 (three steps)
//   long    optional: the same story in four steps, used on level 2
// A step id is both its picture (bilder/<id>.svg) and its spoken line (ljud/<id>.mp3); `say` is that
// line as text (shown in Kotten's bubble for the adult), `alt` describes the picture.

export const APP = {
  title: 'Bildsagan',
  lead: 'Först, sen, sist – lägg bilderna i ordning och berätta sagan.',
  storageKey: 'bildsagan',
  roundLength: 4, // stories per round
  maxLevel: 2,    // 1: three pictures · 2: four pictures
};

// the words under the slots (for the adult; the child sees dots)
export const ORDER_WORDS = {
  3: ['först', 'sen', 'sist'],
  4: ['först', 'efter det', 'sen', 'sist'],
};

// lines that are not part of one story
export const LINES = {
  hej: 'Hej! Jag är Kotten. Hjälp mig att lägga bilderna i rätt ordning. Vad händer först, sen och sist?',
  visa: 'Titta här! Den här bilden kommer nu.',
  lasa: 'Så fint! Lyssna, nu läser jag hela sagan.',
  dinTur: 'Nu är det din tur! Peka på bilderna och berätta sagan. Vad hände först?',
  langre: 'Nu blir sagorna längre. Fyra bilder!',
  slut: 'Vilka fina sagor! Vill du göra en gång till?',
};

export const STORIES = [
  {
    id: 'fro',
    intro: 'En saga om ett frö. Vad händer först? Dra en bild hit.',
    tips: 'Nästan! Fröet ska ner i jorden före det kan växa. Blomman kommer sist.',
    steps: ['fro-1', 'fro-2', 'fro-3'],
    long: ['fro-1', 'fro-x', 'fro-2', 'fro-3'],
  },
  {
    id: 'morgon',
    intro: 'En saga om en morgon. Vad händer först? Dra en bild hit.',
    tips: 'Nästan! Man vaknar före frukosten. Man går ut efter frukosten.',
    steps: ['morgon-1', 'morgon-2', 'morgon-3'],
  },
  {
    id: 'sno',
    intro: 'En saga om en snögubbe. Vad händer först? Dra en bild hit.',
    tips: 'Nästan! Snöbollen rullas före den lyfts upp. Näsan sätts på sist.',
    steps: ['sno-1', 'sno-2', 'sno-3'],
  },
  {
    id: 'bulle',
    intro: 'En saga om att baka bullar. Vad händer först? Dra en bild hit.',
    tips: 'Nästan! Degen görs före bullarna gräddas. Vi äter dem efter ugnen.',
    steps: ['bulle-1', 'bulle-2', 'bulle-3'],
    long: ['bulle-1', 'bulle-x', 'bulle-2', 'bulle-3'],
  },
  {
    id: 'agg',
    intro: 'En saga om ett ägg. Vad händer först? Dra en bild hit.',
    tips: 'Nästan! Ägget är helt före kycklingen kommer ut.',
    steps: ['agg-1', 'agg-2', 'agg-3'],
    long: ['agg-1', 'agg-x', 'agg-2', 'agg-3'],
  },
  {
    id: 'bad',
    intro: 'En saga om att bada. Vad händer först? Dra en bild hit.',
    tips: 'Nästan! Vattnet ska i badkaret före man badar. Handduken kommer efter.',
    steps: ['bad-1', 'bad-2', 'bad-3'],
  },
];

export const STEPS = {
  'fro-1': { say: 'Först sätter vi ett litet frö i jorden.', alt: 'Ett barn sätter ett frö i en kruka med jord' },
  'fro-x': { say: 'Efter det vattnar vi jorden.', alt: 'Ett barn vattnar krukan med en vattenkanna' },
  'fro-2': { say: 'Sen växer det upp en liten grön planta.', alt: 'En liten grön planta växer i krukan' },
  'fro-3': { say: 'Sist blommar en stor röd blomma.', alt: 'En stor röd blomma i krukan' },
  'morgon-1': { say: 'Först vaknar jag och sträcker på mig.', alt: 'Ett barn vaknar i sängen och sträcker på sig' },
  'morgon-2': { say: 'Sen äter jag frukost.', alt: 'Ett barn äter gröt vid köksbordet' },
  'morgon-3': { say: 'Sist tar jag på mig jackan och går till förskolan.', alt: 'Ett barn i jacka och ryggsäck går ut genom dörren' },
  'sno-1': { say: 'Först rullar vi en stor snöboll.', alt: 'Ett barn rullar en stor snöboll' },
  'sno-2': { say: 'Sen lyfter vi en mindre snöboll ovanpå.', alt: 'Ett barn lyfter en mindre snöboll ovanpå den stora' },
  'sno-3': { say: 'Sist får snögubben en morotsnäsa och en hatt.', alt: 'En färdig snögubbe med morotsnäsa och hatt' },
  'bulle-1': { say: 'Först rör vi ihop en deg i en skål.', alt: 'Ett barn rör i en deg i en stor skål' },
  'bulle-x': { say: 'Efter det formar vi runda bullar.', alt: 'Ett barn formar runda bullar på en plåt' },
  'bulle-2': { say: 'Sen gräddas bullarna i ugnen.', alt: 'En plåt med bullar i ugnen' },
  'bulle-3': { say: 'Sist äter vi en varm bulle. Mums!', alt: 'Ett barn äter en bulle vid bordet' },
  'agg-1': { say: 'Först ligger ett helt ägg i ett bo.', alt: 'Ett helt vitt ägg i ett fågelbo' },
  'agg-x': { say: 'Efter det kommer det en liten spricka i skalet.', alt: 'Ägget har fått en spricka' },
  'agg-2': { say: 'Sen tittar en liten kyckling ut.', alt: 'En kyckling tittar ut ur ägget' },
  'agg-3': { say: 'Sist står kycklingen i boet. Pip pip!', alt: 'En liten gul kyckling står i boet bredvid skalet' },
  'bad-1': { say: 'Först fyller vi badkaret med vatten.', alt: 'Vatten rinner ner i ett tomt badkar' },
  'bad-2': { say: 'Sen badar jag och leker med ankan.', alt: 'Ett barn badar med en gul badanka' },
  'bad-3': { say: 'Sist torkar jag mig med en stor handduk.', alt: 'Ett barn torkar sig med en stor handduk' },
};

const shuffle = (list) => list.map((v) => [Math.random(), v]).sort((a, b) => a[0] - b[0]).map(([, v]) => v);

// The stories of one round: no story twice, in random order. On level 2 the four-step stories come
// first (the engine picks the next one when the story starts, so the level can change mid-round).
export function pickStory(level, used) {
  const left = STORIES.filter((s) => !used.includes(s.id));
  const pool = level >= 2 && left.some((s) => s.long) ? left.filter((s) => s.long) : left;
  const story = shuffle(pool)[0] || shuffle(STORIES)[0];
  const steps = level >= 2 && story.long ? story.long : story.steps;
  return { ...story, steps, order: shuffleNotSorted(steps) };
}

// the cards in the tray: never already in the right order
function shuffleNotSorted(steps) {
  for (let i = 0; i < 20; i++) {
    const s = shuffle(steps);
    if (s.some((v, j) => v !== steps[j])) return s;
  }
  return [...steps].reverse();
}
