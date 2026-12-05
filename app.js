// The engine (from Skolappar's "grund" starter, extended for picture stories): rounds, feedback, rising
// difficulty, sound, recorded speech, reward and progress kept on the device. The stories are in tasks.js.
import { APP, ORDER_WORDS, LINES, STEPS, pickStory } from './tasks.js';

const $ = (id) => document.getElementById(id);
const screens = ['start', 'task', 'done'];
const show = (name) => screens.forEach((s) => { $(s).hidden = s !== name; });

// ---- progress, on this device only (no account, nothing leaves the device) ----
const store = {
  read() {
    try { return JSON.parse(localStorage.getItem(APP.storageKey)) || {}; } catch { return {}; }
  },
  write(patch) {
    try { localStorage.setItem(APP.storageKey, JSON.stringify({ ...this.read(), ...patch })); } catch { /* private mode: play without saving */ }
  },
};

// ---- what the maker learns: anonymous counts through skolappar's snippet (kotten.js), if it is loaded ----
const report = (name, value) => window.skolappar?.event(name, value);

// ---- the revision: from skolappar:version and skolappar:updated in <head>, shown on the start screen ----
(() => {
  const meta = (name) => document.querySelector(`meta[name="skolappar:${name}"]`)?.content?.trim();
  const at = $('version');
  if (at && meta('version')) at.textContent = `Version ${meta('version')}${meta('updated') ? ` · uppdaterad ${meta('updated')}` : ''}`;
})();

// ---- sound effects: made in the browser, so there are no files to load or license ----
let soundOn = store.read().sound !== false;
let audio;
function tone(notes) {
  if (!soundOn) return;
  try {
    audio ||= new (window.AudioContext || window.webkitAudioContext)();
    let at = audio.currentTime;
    for (const [hz, seconds] of notes) {
      const osc = audio.createOscillator();
      const gain = audio.createGain();
      osc.frequency.value = hz;
      gain.gain.setValueAtTime(0.12, at);
      gain.gain.exponentialRampToValueAtTime(0.001, at + seconds);
      osc.connect(gain).connect(audio.destination);
      osc.start(at);
      osc.stop(at + seconds);
      at += seconds * 0.8;
    }
  } catch { /* no sound on this device: the app works without it */ }
}
const sounds = {
  pick: () => tone([[520, 0.08]]),
  right: () => tone([[660, 0.12], [880, 0.2]]),
  wrong: () => tone([[260, 0.2]]),
  done: () => tone([[523, 0.12], [659, 0.12], [784, 0.12], [1047, 0.3]]),
};
function paintSound() {
  $('sound').textContent = soundOn ? '🔊' : '🔇';
  $('sound').setAttribute('aria-pressed', String(soundOn));
  $('sound').setAttribute('aria-label', soundOn ? 'Ljud på' : 'Ljud av');
}

// ---- speech: recorded lines (ljud/<id>.mp3), the same voice on every device. No browser speech, not even
// as a fallback: a line that cannot play is simply not read aloud – its text is in Kotten's bubble. ----
let playing = null;
let lineToken = 0; // a new line or sequence cancels what was going on
function stopLine() {
  lineToken += 1;
  if (playing) { playing.pause(); playing = null; }
}
// plays one line and resolves when it has ended (or at once / after `quiet` ms when sound is off)
function playLine(id, token, quiet = 0) {
  return new Promise((resolve) => {
    if (token !== lineToken) return resolve(false);
    if (!soundOn || !id) return setTimeout(() => resolve(token === lineToken), quiet);
    const a = new Audio(`ljud/${id}.mp3`);
    playing = a;
    let settled = false;
    const end = () => { if (settled) return; settled = true; clearTimeout(guard); if (playing === a) playing = null; resolve(token === lineToken); };
    const guard = setTimeout(end, 12000);
    a.addEventListener('ended', end);
    a.addEventListener('error', end);
    a.addEventListener('pause', end);
    a.play().catch(end);
  });
}
// says one line: shows its text in the bubble and plays it
let currentLine = null;
function say(id, text, mood) {
  stopLine();
  currentLine = { id, text };
  if (text != null) $('bubble').textContent = text;
  if (mood) setMood(mood);
  return playLine(id, lineToken);
}
// says several lines one after another; `each(i)` runs before line i
async function sayAll(lines, each) {
  stopLine();
  const token = lineToken;
  for (let i = 0; i < lines.length; i++) {
    if (token !== lineToken) return false;
    const [id, text] = lines[i];
    $('bubble').textContent = text;
    currentLine = { id, text };
    each?.(i);
    const ok = await playLine(id, token, 1600);
    if (!ok) return false;
  }
  return token === lineToken;
}
const setMood = (mood) => { $('kotten').src = `kotten/${mood}.svg`; };

// ---- a round of stories ----
let level = Math.min(store.read().level || 1, APP.maxLevel);
let round; // { done, clean, streak, used }
let story; // { id, steps, order, slot, tries, missed }
let greeted = false;
let levelNews = false;

function buildStory() {
  story = { ...pickStory(level, round.used), slot: 0, tries: 0, missed: 0, finished: false };
  round.used.push(story.id);
  const n = story.steps.length;
  $('task').style.setProperty('--n', n);
  const words = ORDER_WORDS[n];
  const slots = $('slots');
  slots.replaceChildren();
  story.steps.forEach((_, i) => {
    const li = document.createElement('li');
    li.className = 'slot';
    li.dataset.i = i;
    li.innerHTML = `<div class="frame"></div><div class="mark"><span class="dots" aria-hidden="true">${'●'.repeat(i + 1)}</span><span class="word">${words[i]}</span></div>`;
    li.setAttribute('aria-label', `${words[i]}: tom`);
    li.addEventListener('click', () => point(li));
    slots.append(li);
  });
  const tray = $('tray');
  tray.replaceChildren();
  tray.hidden = false;
  for (const id of story.order) tray.append(makeCard(id));
  $('after').hidden = true;
  markNext();
  $('progress').style.width = `${(round.done / APP.roundLength) * 100}%`;
  $('progress').parentElement.setAttribute('aria-valuenow', String(round.done));
}

function makeCard(id) {
  const card = document.createElement('button');
  card.type = 'button';
  card.className = 'card';
  card.dataset.step = id;
  card.setAttribute('aria-label', STEPS[id].alt);
  const img = document.createElement('img');
  img.src = `bilder/${id}.svg`;
  img.alt = '';
  img.draggable = false;
  card.append(img);
  dragOrTap(card);
  return card;
}

function markNext() {
  [...$('slots').children].forEach((li, i) => li.classList.toggle('next', i === story.slot && !story.finished));
}

// drag a card onto the slots, or just tap it: either way it is the child's pick for the next slot
function dragOrTap(card) {
  let start = null;
  card.addEventListener('pointerdown', (e) => {
    if (story.finished || card.disabled) return;
    start = { x: e.clientX, y: e.clientY, id: e.pointerId, moved: false };
    try { card.setPointerCapture(e.pointerId); } catch { /* synthetic events */ }
    card.classList.add('held');
  });
  card.addEventListener('pointermove', (e) => {
    if (!start || e.pointerId !== start.id) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!start.moved && Math.hypot(dx, dy) > 10) start.moved = true;
    if (start.moved) card.style.transform = `translate(${dx}px, ${dy}px) scale(1.05)`;
  });
  const end = (e, cancelled) => {
    if (!start || e.pointerId !== start.id) return;
    const { moved } = start;
    start = null;
    card.classList.remove('held');
    card.style.transform = '';
    if (cancelled) return;
    if (!moved) { pick(card); return; }
    const r = $('slots').getBoundingClientRect();
    const pad = 30;
    if (e.clientX > r.left - pad && e.clientX < r.right + pad && e.clientY > r.top - pad && e.clientY < r.bottom + pad) pick(card);
    else sounds.pick();
  };
  card.addEventListener('pointerup', (e) => end(e, false));
  card.addEventListener('pointercancel', (e) => end(e, true));
  // keyboard: Enter/Space on the focused card counts as a tap (a pointer tap is handled above)
  card.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(card); }
  });
  card.addEventListener('click', (e) => e.preventDefault());
}

function pick(card) {
  if (story.finished || card.disabled) return;
  const want = story.steps[story.slot];
  if (card.dataset.step !== want) {
    // a wrong pick: kindly, a hint, and the card wiggles back; after two tries Kotten shows the right one
    story.tries += 1;
    story.missed += 1;
    round.streak = 0;
    sounds.wrong();
    card.classList.remove('wiggle');
    void card.offsetWidth;
    card.classList.add('wiggle');
    report('hint');
    if (story.tries >= 2) showAnswer();
    else say(`${story.id}-tips`, story.tips, 'forsok');
    return;
  }
  // right: the picture moves into the slot and its line is read – "Först …", "Sen …", "Sist …"
  sounds.right();
  const li = $('slots').children[story.slot];
  const img = card.querySelector('img');
  img.alt = STEPS[want].alt;
  li.querySelector('.frame').replaceChildren(img);
  li.classList.add('filled');
  li.setAttribute('aria-label', `${ORDER_WORDS[story.steps.length][story.slot]}: ${STEPS[want].alt}`);
  card.remove();
  story.slot += 1;
  story.tries = 0;
  $('tray').querySelectorAll('.card.show').forEach((c) => c.classList.remove('show'));
  if (story.slot >= story.steps.length) { finishStory(); return; }
  markNext();
  say(want, STEPS[want].say, 'godkand');
}

function showAnswer() {
  const want = story.steps[story.slot];
  const card = $('tray').querySelector(`[data-step="${want}"]`);
  card?.classList.add('show');
  say('visa', LINES.visa, 'granskar');
}

// all pictures in place: Kotten reads the whole story, then it is the child's turn to tell it
async function finishStory() {
  story.finished = true;
  markNext();
  $('tray').hidden = true;
  const clean = story.missed === 0;
  if (clean) { round.clean += 1; round.streak += 1; } else round.streak = 0;
  // difficulty: four pictures after two stories in a row without a wrong pick; back to three when hard
  if (round.streak >= 2 && level < APP.maxLevel) { level += 1; round.streak = 0; levelNews = true; report('level', level); }
  else if (story.missed >= 3 && level > 1) { level -= 1; report('level', level); }
  setMood('gillar');
  await readStory(true);
}

async function readStory(first) {
  const slots = [...$('slots').children];
  const lines = story.steps.map((id) => [id, STEPS[id].say]);
  if (first) lines.unshift(['lasa', LINES.lasa]);
  $('after').hidden = true;
  setMood('gillar');
  const ok = await sayAll(lines, (i) => {
    const at = first ? i - 1 : i;
    slots.forEach((li, j) => li.classList.toggle('reading', j === at));
  });
  slots.forEach((li) => li.classList.remove('reading'));
  if (!ok) return;
  tellYourself();
}

function tellYourself() {
  $('after').hidden = false;
  say('din-tur', LINES.dinTur, 'hej');
}

// "Berätta själv": the child points at a picture while telling – it lifts, nothing is recorded
function point(li) {
  if (!story.finished || !li.classList.contains('filled')) return;
  sounds.pick();
  [...$('slots').children].forEach((x) => x.classList.toggle('pointed', x === li));
}

function nextStory() {
  stopLine();
  round.done += 1;
  if (round.done >= APP.roundLength) { finish(); return; }
  beginStory();
}

function beginStory() {
  buildStory();
  setMood('vantar');
  const lines = [];
  if (!greeted) { greeted = true; lines.push(['hej', LINES.hej]); }
  if (levelNews) { levelNews = false; lines.push(['langre', LINES.langre]); }
  lines.push([`${story.id}-intro`, story.intro]);
  sayAll(lines, (i) => setMood(lines[i][0] === 'hej' ? 'hej' : 'vantar')).then(() => setMood('vantar'));
}

function finish() {
  const best = Math.max(store.read().best || 0, round.clean);
  store.write({ level, best });
  report('round_done', Math.round((round.clean / APP.roundLength) * 100));
  $('progress').style.width = '100%';
  $('progress').parentElement.setAttribute('aria-valuenow', String(APP.roundLength));
  // no score pressure: one star for every story told
  $('result').textContent = '★'.repeat(APP.roundLength);
  $('result').setAttribute('aria-label', `${APP.roundLength} sagor`);
  show('done');
  sounds.done();
  stopLine();
  const token = lineToken;
  setTimeout(() => playLine('slut', token), 500);
}

function start() {
  round = { done: 0, clean: 0, streak: 0, used: [] };
  show('task');
  report('round_start');
  report('level', level);
  beginStory();
}

// ---- wiring ----
document.title = 'Bildsagan – först, sen, sist';
const saved = store.read();
if (saved.best) $('best').textContent = '★'.repeat(APP.roundLength);
paintSound();
$('play').addEventListener('click', start);
$('again').addEventListener('click', start);
$('next').addEventListener('click', nextStory);
$('replay').addEventListener('click', () => readStory(false));
$('speak').addEventListener('click', () => {
  if (currentLine) say(currentLine.id, currentLine.text);
});
$('sound').addEventListener('click', () => {
  soundOn = !soundOn;
  store.write({ sound: soundOn });
  if (!soundOn) { if (playing) { playing.pause(); playing = null; } report('sound_off'); }
  paintSound();
});
