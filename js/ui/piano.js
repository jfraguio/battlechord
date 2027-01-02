import { NOTE_LETTERS, NOTE_NAMES, pitchClass, pitchClasses } from '../core/theory.js';

// C4–F♯5 fits the root-position voicings of all 12 roots, so the guide never shifts.
const LOW = 60;
const HIGH = 78;
const WHITE_PITCHES = [0, 2, 4, 5, 7, 9, 11];
const WHITE_WIDTH = 40;
const HEIGHT = 84;
const BLACK_WIDTH = 26;
const BLACK_HEIGHT = 50;
const SVG_NS = 'http://www.w3.org/2000/svg';

let instances = 0;

function create(tag, attributes = {}, parent) {
  const node = document.createElementNS(SVG_NS, tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  parent?.append(node);
  return node;
}

function buildKey(note, x, white, gradient) {
  const width = white ? WHITE_WIDTH - 3 : BLACK_WIDTH;
  const height = white ? HEIGHT - 2 : BLACK_HEIGHT;
  const left = white ? x + 1.5 : x;
  const middle = left + width / 2;
  const bottom = 1 + height;
  const group = create('g', { class: `key ${white ? 'white' : 'black'}` });
  const rect = (name, y, h, extra = {}) =>
    create('rect', { class: name, x: left, y, width, height: h, rx: 'var(--key-radius)', ...extra }, group);

  rect('base', 1, height);
  rect('glow', bottom - height * 0.62, height * 0.62, { fill: `url(#${gradient})` });
  rect('block-low', bottom - 32, 32);
  rect('block-high', bottom - 46, 46);
  rect('fill', 1, height);
  rect('shade', 1, height);
  rect('outline', 2.5, height - 3, { x: left + 1.5, width: width - 3 });
  create('circle', { class: 'dot', cx: middle, cy: bottom - 9, r: 5 }, group);
  const name = create('text', { class: 'name', x: middle, y: bottom - 20 }, group);
  name.textContent = NOTE_LETTERS[pitchClass(note)];
  const error = create('g', { class: 'error' }, group);
  create('circle', { cx: middle, cy: bottom - 11, r: 8 }, error);
  create('path', { d: `M${middle - 4} ${bottom - 15}l8 8m0-8l-8 8` }, error);
  return group;
}

export function createPiano(container, { labelled = true } = {}) {
  const gradient = `key-glow-${++instances}`;
  const notes = Array.from({ length: HIGH - LOW + 1 }, (_, i) => LOW + i);
  const whites = notes.filter((note) => WHITE_PITCHES.includes(pitchClass(note)));
  const svg = create('svg', { class: 'piano', viewBox: `0 0 ${whites.length * WHITE_WIDTH} ${HEIGHT}` });
  if (labelled) svg.setAttribute('role', 'img');
  else svg.setAttribute('aria-hidden', 'true');

  const stops = create('linearGradient', { id: gradient, x1: 0, y1: 1, x2: 0, y2: 0 }, create('defs', {}, svg));
  create('stop', { offset: 0, style: 'stop-color: var(--key-target)' }, stops);
  create('stop', { offset: 1, style: 'stop-color: var(--key-target); stop-opacity: 0' }, stops);

  const keys = new Map();
  let whiteCount = 0;
  const blacks = [];
  for (const note of notes) {
    if (WHITE_PITCHES.includes(pitchClass(note))) {
      keys.set(note, buildKey(note, whiteCount * WHITE_WIDTH, true, gradient));
      svg.append(keys.get(note));
      whiteCount += 1;
    } else {
      keys.set(note, buildKey(note, whiteCount * WHITE_WIDTH - BLACK_WIDTH / 2, false, gradient));
      blacks.push(keys.get(note));
    }
  }
  svg.append(...blacks);
  container.append(svg);

  let chord = null;
  let held = [];
  // Notes still held from the previous target are not marked as mistakes until something new is pressed.
  let carried = new Set();
  let flashTimer = null;

  // Where a held note shows up: notes outside the range fold onto the same pitch class.
  function keyFor(note) {
    if (note >= LOW && note <= HIGH) return note;
    const suggested = chord?.notes.find((target) => pitchClass(target) === pitchClass(note));
    if (suggested !== undefined) return suggested;
    let folded = note;
    while (folded < LOW) folded += 12;
    while (folded > HIGH) folded -= 12;
    return folded;
  }

  function describe(list) {
    return [...pitchClasses(list)].map((pc) => NOTE_NAMES[pc]).join(', ');
  }

  function render() {
    const targets = new Set(chord?.notes ?? []);
    const targetPitches = pitchClasses(targets);
    const heldPitches = pitchClasses(held);
    const heldKeys = new Set(held.map(keyFor));
    const wrong = held.filter((note) => chord && !targetPitches.has(pitchClass(note)) && !carried.has(note));
    const wrongKeys = new Set(wrong.map(keyFor));

    for (const [note, key] of keys) {
      const target = targets.has(note);
      const down = heldKeys.has(note) || (target && heldPitches.has(pitchClass(note)));
      const foreign = wrongKeys.has(note);
      key.classList.toggle('target', target);
      key.classList.toggle('pressed', down && !foreign);
      key.classList.toggle('foreign', foreign);
    }

    if (!labelled) return;
    svg.setAttribute('aria-label', [
      'Teclado guía.',
      chord ? `Objetivo: ${describe(chord.notes)}.` : '',
      held.length ? `Pulsadas: ${describe(held)}.` : '',
      wrong.length ? `Notas ajenas: ${describe(wrong)}.` : '',
    ].filter(Boolean).join(' '));
  }

  render();

  return {
    setTarget(next) {
      chord = next;
      carried = new Set(held);
      render();
    },
    setHeld(next) {
      if (next.some((note) => !held.includes(note))) carried.clear();
      else carried = new Set(next.filter((note) => carried.has(note)));
      held = next;
      render();
    },
    // Briefly lights the keys of a chord that has just been solved.
    flash(solved) {
      clearTimeout(flashTimer);
      for (const [note, key] of keys) key.classList.toggle('flash', solved.includes(note));
      flashTimer = setTimeout(() => keys.forEach((key) => key.classList.remove('flash')), 100);
    },
  };
}
