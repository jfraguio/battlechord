import { createEngine } from './audio/engine.js';
import { createMetronome } from './audio/metronome.js';
import { PULSE, rulesFor } from './config.js';
import { createDetector } from './core/detector.js';
import { LEVELS, getLevel } from './core/levels.js';
import { createSequencer } from './core/sequencer.js';
import { createSession } from './core/session.js';
import * as storage from './core/storage.js';
import { attachComputerKeyboard } from './input/computer-keyboard.js';
import { createMidi } from './input/midi.js';
import { createNoteTracker } from './input/note-tracker.js';
import { getSkin } from './skins.js';
import { createGameView } from './ui/game-view.js';
import {
  markSkin, nextLevelToPlay, renderHome, renderInputStatus, renderPrep, renderResults, setupSettings,
} from './ui/menus.js';
import { renderScene } from './ui/scenes.js';

const byId = (id) => document.getElementById(id);
const root = document.documentElement;
const desktopPointer = matchMedia('(any-hover: hover) and (any-pointer: fine)');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

const save = storage.load();
save.skin = getSkin(save.skin).id;
const persist = () => storage.save(save);

const engine = createEngine();
const metronome = createMetronome(engine);
const detector = createDetector();
const view = createGameView();

let run = null; // { level, session, phase: 'countin' | 'playing' | 'paused' | 'over' }
let screen = 'home';
let settingsReturn = 'home';
let prepLevel = 1;
let keyboardSeen = false;
let frameRequest = 0;

const tracker = createNoteTracker({
  onNoteOn(note, velocity, time) {
    engine.noteOn(note, velocity);
    view.piano.setHeld(tracker.held());
    detector.noteOn(note, time);
    evaluate();
  },
  onNoteOff(note) {
    engine.noteOff(note);
    view.piano.setHeld(tracker.held());
    detector.noteOff(note);
    evaluate();
  },
});

// Registered before the keyboard handlers so that the very first key press already sounds.
for (const type of ['pointerdown', 'pointerup', 'keydown']) {
  window.addEventListener(type, () => engine.unlock(), { capture: true });
}

attachComputerKeyboard(window, tracker, {
  onDetected() {
    if (keyboardSeen) return;
    keyboardSeen = true;
    updateInput();
  },
});

const midi = createMidi({
  tracker,
  onChange: () => updateInput(),
  onDisconnect: () => pause('Se ha desconectado el dispositivo MIDI.'),
});
midi.select(save.midiDevice);

function updateInput() {
  const playable = renderInputStatus({ midi, hasKeyboard: keyboardSeen || desktopPointer.matches });
  byId('btn-start').disabled = !playable;
}

/* Screens */

function show(name) {
  screen = name;
  const visible = name === 'pause' || name === 'results' ? ['game', name] : [name];
  for (const id of ['home', 'prep', 'game', 'pause', 'results', 'settings']) {
    byId(`screen-${id}`).hidden = !visible.includes(id);
  }
  const focus = {
    home: 'btn-continue', prep: 'btn-start', game: 'stage', results: 'btn-results-main',
  }[name];
  const target = focus ? byId(focus) : byId(`screen-${name}`).querySelector('button');
  target?.focus({ preventScroll: true });
}

function goHome() {
  stopRun();
  renderHome(save, openPrep);
  show('home');
}

function openPrep(id) {
  stopRun();
  prepLevel = id;
  renderPrep(getLevel(id));
  updateInput();
  show('prep');
  byId('screen-prep').scrollTop = 0;
}

/* Run */

function stopRun() {
  metronome.stop();
  engine.releaseAll();
  view.fx.clear();
  run = null;
}

async function startRun(levelId) {
  stopRun();
  const level = getLevel(levelId);
  const session = createSession(level, createSequencer(level), rulesFor(save.difficulty));
  const current = { level, session, phase: 'starting' };
  run = current;
  view.reset(level, session);
  view.piano.setHeld(tracker.held());
  show('game');
  if (!(await engine.unlock()) || run !== current) return;
  countIn();
}

function countIn() {
  run.phase = 'countin';
  detector.setTarget(run.session.chord);
  view.clearFeedback();
  metronome.start(save.tempo);
  run.goTime = metronome.beatTime(PULSE.countInBeats);
  // Fallback in case the audio clock stalls.
  run.deadline = performance.now() + (run.goTime - engine.context.currentTime) * 1000 + 1000;
  cancelAnimationFrame(frameRequest);
  frameRequest = requestAnimationFrame(frame);
}

function frame() {
  const current = run;
  if (!current || !['countin', 'playing'].includes(current.phase)) return;
  const now = performance.now();
  const audio = engine.audibleTime(now);
  const beat = metronome.beatAt(audio);
  view.beat(beat);

  if (current.phase === 'countin') {
    if (audio >= current.goTime || now > current.deadline) {
      current.phase = 'playing';
      current.lastFrame = now;
      view.countIn(0);
      evaluate();
    } else {
      view.countIn(PULSE.countInBeats - Math.max(0, beat));
    }
  } else {
    advance(now);
  }

  view.update(current.session);
  frameRequest = requestAnimationFrame(frame);
}

function advance(now) {
  const elapsed = (now - run.lastFrame) / 1000;
  run.lastFrame = now;
  handle(run.session.advance(elapsed));
}

function handle(events) {
  for (const event of events) {
    if (event === 'critical') engine.critical();
    else finish(event === 'won');
  }
}

function evaluate() {
  if (run?.phase !== 'playing') return;
  advance(performance.now());
  if (run.phase !== 'playing') return;
  const match = detector.check();
  if (!match) return;
  completeHit(match.completedAt);
}

function completeHit(completedAt) {
  const distance = metronome.distanceToBeat(engine.audibleTime(completedAt));
  const onPulse = distance <= PULSE.window;
  const { session } = run;
  const result = session.hit({ onPulse });

  // The next target is live in this same tick, independently of sounds and animations.
  detector.setTarget(session.chord);
  view.piano.flash(result.chord.notes);
  view.showTargets(session);
  view.reward(result, session);
  view.update(session);
  view.fx.play(save.skin, {
    combo: result.comboCompleted,
    onPulse,
    reduced: root.dataset.motion === 'reduced',
  });
  if (result.comboCompleted) engine.combo(result.chord.root, onPulse);
  else engine.hit(result.chord.root, onPulse);
  handle(result.events);
}

// Hack: Shift + Space plays the chord on screen and counts it as correctly played.
function hackHit() {
  if (run?.phase !== 'playing') return;
  engine.previewChord(run.session.chord.notes);
  advance(performance.now());
  if (run.phase !== 'playing') return;
  completeHit(performance.now());
}

// Hack: Shift + Space on the home menu unlocks every level.
function hackUnlockAll() {
  storage.unlockAll(save);
  persist();
  renderHome(save, openPrep);
}

function pause(reason = '') {
  if (!run || !['countin', 'playing'].includes(run.phase)) return;
  if (run.phase === 'playing') advance(performance.now());
  if (run.phase === 'over') return;
  run.phase = 'paused';
  metronome.stop();
  tracker.releaseAll(performance.now());
  engine.releaseAll();
  view.fx.clear();
  view.clearFeedback();
  view.beat(-1);
  byId('pause-reason').textContent = reason;
  show('pause');
}

async function resume() {
  const current = run;
  if (current?.phase !== 'paused') return;
  show('game');
  current.phase = 'starting';
  if (!(await engine.unlock()) || run !== current) return;
  countIn();
}

function finish(won) {
  run.phase = 'over';
  metronome.stop();
  tracker.releaseAll(performance.now());
  engine.releaseAll();
  view.clearFeedback();
  view.beat(-1);
  view.update(run.session);
  if (won) {
    engine.victory();
    storage.completeLevel(save, run.level.id);
    persist();
  } else {
    engine.defeat();
  }
  renderResults({ won, level: run.level, session: run.session });
  run.won = won;
  show('results');
}

/* Settings */

function applyMotion() {
  const reduced = save.motion === 'reduced' || (save.motion === 'auto' && reducedMotion.matches);
  root.dataset.motion = reduced ? 'reduced' : 'full';
}

function applyScene() {
  renderScene(byId('scene'), save.skin);
}

function applySkin() {
  root.dataset.skin = save.skin;
  engine.setSkin(save.skin);
  applyScene();
  const background = getComputedStyle(root).getPropertyValue('--bg').trim();
  document.querySelector('meta[name="theme-color"]').content = background;
}

function openSettings() {
  settingsReturn = screen;
  show('settings');
  byId('screen-settings').scrollTop = 0;
}

function closeSettings() {
  if (settingsReturn === 'pause') show('pause');
  else if (settingsReturn === 'prep') openPrep(prepLevel);
  else goHome();
}

setupSettings({
  save,
  onMix(bus, volume, muted) {
    save.volumes[bus] = volume;
    save.muted[bus] = muted;
    engine.setMix(save.volumes, save.muted);
    persist();
  },
  onTempo(tempo) {
    save.tempo = tempo;
    persist();
  },
  onDifficulty(difficulty) {
    save.difficulty = difficulty;
    persist();
  },
  onMotion(motion) {
    save.motion = motion;
    applyMotion();
    persist();
  },
  onSkin(id) {
    save.skin = id;
    applySkin();
    markSkin(id);
    persist();
  },
  async onPreview(id, kind) {
    if (await engine.unlock()) engine.preview(id, kind);
  },
  onResetProgress() {
    storage.resetProgress(save);
    persist();
    renderHome(save, openPrep);
  },
});

/* Events */

const actions = {
  home: goHome,
  settings: openSettings,
  'close-settings': closeSettings,
  resume,
  restart: () => startRun(run.level.id),
  'midi-connect': async () => {
    await engine.unlock();
    await midi.connect();
    updateInput();
  },
};

document.addEventListener('click', (event) => {
  const action = event.target.closest('[data-action]')?.dataset.action;
  actions[action]?.();
});

byId('btn-continue').addEventListener('click', () => openPrep(nextLevelToPlay(save)));
byId('btn-start').addEventListener('click', () => startRun(prepLevel));
byId('btn-pause').addEventListener('click', () => pause());
byId('btn-results-replay').addEventListener('click', () => startRun(run.level.id));
byId('btn-results-main').addEventListener('click', () => {
  const { won, level } = run;
  if (!won) startRun(level.id);
  else if (level.id < LEVELS.length) openPrep(level.id + 1);
  else goHome();
});

byId('midi-device').addEventListener('change', (event) => {
  save.midiDevice = event.target.value;
  midi.select(save.midiDevice);
  persist();
});

window.addEventListener('keydown', (event) => {
  if (event.code === 'Space' && event.shiftKey && !event.ctrlKey && !event.metaKey && !event.altKey) {
    if (screen === 'game' && run?.phase === 'playing') {
      event.preventDefault();
      if (!event.repeat) hackHit();
    } else if (screen === 'home') {
      event.preventDefault();
      if (!event.repeat) hackUnlockAll();
    }
    return;
  }
  if (event.code !== 'Escape' || event.repeat) return;
  if (screen === 'game') pause();
  else if (screen === 'pause') resume();
  else if (screen === 'settings') closeSettings();
});

function leave() {
  pause('La partida se ha pausado al salir de la ventana.');
  tracker.releaseAll(performance.now());
  engine.releaseAll();
}

window.addEventListener('blur', leave);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) leave();
});

let resizeTimer = null;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(applyScene, 150);
});

reducedMotion.addEventListener('change', applyMotion);
desktopPointer.addEventListener('change', updateInput);

engine.setMix(save.volumes, save.muted);
applySkin();
applyMotion();
updateInput();
goHome();
midi.restore();

const loader = byId('loader');
if (loader) {
  const wait = Math.max(0, 1000 - performance.now());
  setTimeout(() => {
    requestAnimationFrame(() => {
      loader.classList.add('done');
      setTimeout(() => loader.remove(), 400);
    });
  }, wait);
}
