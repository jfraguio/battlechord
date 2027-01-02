import { DIFFICULTIES, rulesFor } from '../config.js';
import { LEVELS, STAGES, getLevel, levelChords } from '../core/levels.js';
import { BUSES } from '../core/storage.js';
import { CHORDS, NOTE_NAMES, pitchClass } from '../core/theory.js';
import { SKINS } from '../skins.js';
import { seconds } from './game-view.js';
import { createPiano } from './piano.js';
import { renderScene } from './scenes.js';

const byId = (id) => document.getElementById(id);

const BUS_LABELS = { master: 'General', instrument: 'Instrumento', metronome: 'Metrónomo', sfx: 'Efectos' };
const PREVIEWS = [['chord', 'Acorde'], ['ticks', 'Tics'], ['hit', 'Acierto'], ['combo', 'Combo']];

function element(tag, attributes = {}, ...children) {
  const node = document.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
  node.append(...children);
  return node;
}

export const nextLevelToPlay = (save) => Math.min(save.unlocked, LEVELS.length);

let activeStage = 0;
let knownNext = null;

export function renderHome(save, onLevel) {
  const nextId = nextLevelToPlay(save);
  const nextLevel = getLevel(nextId);
  if (knownNext === null || nextId !== knownNext) activeStage = nextLevel.stage - 1;
  knownNext = nextId;

  const started = save.completed.length > 0;
  byId('btn-continue').textContent = started
    ? `Continuar · Stage ${nextLevel.stage} · Fase ${nextLevel.phase}`
    : 'Jugar';

  byId('stage-tabs').replaceChildren(...STAGES.map((stage, index) => {
    const stageLevels = LEVELS.filter((level) => level.stage === stage.id);
    const doneCount = stageLevels.filter((level) => save.completed.includes(level.id)).length;
    const button = element('button', {
      type: 'button',
      class: `btn stage-tab${index === activeStage ? ' active' : ''}`,
      role: 'tab',
      'aria-selected': String(index === activeStage),
      'aria-label': `Stage ${stage.id}: ${stage.name}, ${doneCount} de ${stageLevels.length} fases superadas`,
    },
      element('strong', {}, `Stage ${stage.id}`),
      element('span', {}, stage.name),
      element('small', { class: 'stage-count' }, `${doneCount}/${stageLevels.length}`),
    );
    button.addEventListener('click', () => {
      activeStage = index;
      renderHome(save, onLevel);
    });
    return button;
  }));

  const stage = STAGES[activeStage];
  byId('stage-title').textContent = `Stage ${stage.id} · ${stage.name}`;
  byId('stage-summary').textContent = `${stage.summary} ${stage.description}`;

  const stageLevels = LEVELS.filter((level) => level.stage === stage.id);
  byId('level-list').replaceChildren(...stageLevels.map((level) => {
    const locked = level.id > save.unlocked;
    const done = save.completed.includes(level.id);
    const state = locked ? 'bloqueada' : done ? 'superada' : 'disponible';
    const tooltipId = `level-tooltip-${level.id}`;
    const button = element('button', {
      type: 'button',
      class: `btn${level.id === nextId ? ' current' : ''}`,
      'aria-label': `Stage ${level.stage}, Fase ${level.phase}: ${level.title}, ${state}`,
      'aria-describedby': tooltipId,
    }, String(level.phase));
    if (locked || done) button.append(element('small', { 'aria-hidden': 'true' }, locked ? '🔒' : '✓'));
    button.disabled = locked;
    button.addEventListener('click', () => onLevel(level.id));
    const tooltip = element('span', { class: 'level-tooltip', role: 'tooltip', id: tooltipId }, level.tooltip);
    return element('li', { class: 'level-item' }, button, tooltip);
  }));
}

export function renderPrep(level) {
  byId('prep-kicker').textContent = `Stage ${level.stage} · ${level.stageName} · Fase ${level.phase}`;
  byId('prep-title').textContent = level.title;
  byId('prep-goal').textContent = level.goal;
  byId('prep-tip').textContent = level.tip;
  byId('prep-chords').replaceChildren(...levelChords(level).map((id) => {
    const chord = CHORDS[id];
    const isNew = level.newChords?.includes(id);
    const item = element('li', isNew ? { class: 'new' } : {},
      element('strong', {}, id),
      element('span', {}, chord.name),
      element('span', {}, chord.notes.map((note) => NOTE_NAMES[pitchClass(note)].toLowerCase()).join(' · ')),
    );
    if (isNew) item.append(element('em', {}, 'Nuevo'));
    return item;
  }));
}

export function renderResults({ won, level, session }) {
  const { stats } = session;
  const last = level.id === LEVELS.length;
  byId('results-title').textContent = won ? (last ? '¡Juego completado!' : '¡Fase superada!') : 'Tiempo agotado';
  byId('results-summary').textContent = won
    ? `Stage ${level.stage} · Fase ${level.phase}: ${level.title}`
    : `Stage ${level.stage} · Fase ${level.phase}: te faltaban ${seconds(Math.ceil(session.duration - session.elapsed))} s.`;

  const entries = [
    ['Aciertos', stats.hits],
    ['Tiempo aguantado', `${seconds(Math.floor(session.elapsed))} s`],
    ['A pulso', stats.pulseHits],
    ['Combos', stats.combos],
    ['Tiempo ganado', `${seconds(Math.round(stats.timeGained))} s`],
    ['Reserva final', `${seconds(Math.ceil(session.reserve))} s`],
  ];
  byId('results-stats').replaceChildren(...entries.map(([label, value]) =>
    element('div', {}, element('dt', {}, label), element('dd', {}, String(value)))));

  byId('btn-results-main').textContent = won ? (last ? 'Volver al inicio' : 'Siguiente fase') : 'Reintentar';
  byId('btn-results-replay').hidden = !won;
}

export function renderInputStatus({ midi, hasKeyboard }) {
  const keyboard = hasKeyboard ? ' Puedes jugar con el teclado del ordenador.' : '';
  const messages = {
    ready: () => `✓ MIDI conectado: ${midi.activeNames().join(', ')}.`,
    idle: () => (hasKeyboard
      ? '✓ Teclado del ordenador listo. Conecta un teclado MIDI USB para la mejor experiencia.'
      : 'Aún no hay ninguna entrada.'),
    requesting: () => 'Esperando permiso para usar MIDI…',
    'no-devices': () => `No se detecta ningún dispositivo MIDI. Conéctalo y aparecerá solo.${keyboard}`,
    denied: () => `Acceso MIDI denegado. Permítelo en los permisos del sitio y reintenta.${keyboard}`,
    unsupported: () => `Este navegador no admite MIDI. Prueba con Chrome, Edge o Firefox.${keyboard}`,
    insecure: () => `El MIDI solo funciona en una página segura (HTTPS).${keyboard}`,
  };
  const playable = midi.ready || hasKeyboard;
  let message = messages[midi.status]();
  if (!playable) {
    message += ' Para jugar, conecta un controlador MIDI por USB (en el móvil, con adaptador OTG y un navegador compatible, como Chrome en Android) o un teclado físico. Mientras tanto puedes explorar y escuchar las skins en Ajustes.';
  }

  for (const node of document.querySelectorAll('[data-input-status]')) {
    node.textContent = message;
    node.classList.toggle('warning', !playable);
  }
  for (const button of document.querySelectorAll('[data-action="midi-connect"]')) {
    button.hidden = ['ready', 'unsupported', 'insecure'].includes(midi.status);
    button.disabled = midi.status === 'requesting';
    button.textContent = ['denied', 'no-devices'].includes(midi.status) ? 'Reintentar MIDI' : 'Conectar MIDI';
  }

  const select = byId('midi-device');
  const devices = midi.devices();
  select.replaceChildren(
    element('option', { value: 'all' }, devices.length ? 'Todos los dispositivos' : 'Ninguno detectado'),
    ...devices.map((device) => element('option', { value: device.id }, device.name)),
  );
  select.value = devices.some((device) => device.id === midi.selected) ? midi.selected : 'all';
  select.disabled = !devices.length;

  return playable;
}

export function setupSettings({ save, onMix, onTempo, onDifficulty, onMotion, onSkin, onPreview, onResetProgress }) {
  byId('mixer').replaceChildren(...BUSES.map((bus) => {
    const output = element('output', { for: `vol-${bus}` });
    const range = element('input', { type: 'range', id: `vol-${bus}`, min: 0, max: 100, step: 1 });
    const mute = element('input', { type: 'checkbox', 'aria-label': `Silenciar ${BUS_LABELS[bus]}` });
    range.value = Math.round(save.volumes[bus] * 100);
    mute.checked = save.muted[bus];
    output.textContent = `${range.value} %`;
    range.addEventListener('input', () => {
      output.textContent = `${range.value} %`;
      onMix(bus, Number(range.value) / 100, mute.checked);
    });
    mute.addEventListener('change', () => onMix(bus, Number(range.value) / 100, mute.checked));
    return element('div', { class: 'mix-row' },
      element('label', { for: `vol-${bus}` }, BUS_LABELS[bus]),
      range,
      output,
      element('label', { class: 'mute' }, mute, 'Silenciar'),
    );
  }));

  const tempo = byId('tempo');
  const showTempo = () => { byId('tempo-output').textContent = `${tempo.value} BPM`; };
  tempo.value = save.tempo;
  showTempo();
  tempo.addEventListener('input', () => {
    showTempo();
    onTempo(Number(tempo.value));
  });

  const showDifficulty = (id) => {
    const rules = rulesFor(id);
    byId('difficulty-hint').textContent =
      `${DIFFICULTIES[id]?.label ?? ''}: empiezas con ${rules.initialReserve} s; cada acierto suma ${rules.hitReward} s y cada pareja o trío encadenado suma ${rules.comboBonus} s.`;
  };
  for (const radio of document.querySelectorAll('input[name="difficulty"]')) {
    radio.checked = radio.value === save.difficulty;
    radio.addEventListener('change', () => {
      showDifficulty(radio.value);
      onDifficulty(radio.value);
    });
  }
  showDifficulty(save.difficulty);

  const resetButton = byId('btn-reset-progress');
  resetButton.addEventListener('click', () => {
    if (!window.confirm('¿Reiniciar todos los progresos? Se borrarán las fases superadas y volverás a empezar desde la fase 1.')) return;
    onResetProgress();
    byId('reset-status').textContent = 'Progreso reiniciado.';
  });

  for (const radio of document.querySelectorAll('input[name="motion"]')) {
    radio.checked = radio.value === save.motion;
    radio.addEventListener('change', () => onMotion(radio.value));
  }

  byId('skin-grid').replaceChildren(...SKINS.map((skin) => {
    const scene = element('div', { class: 'thumb-scene' });
    const piano = element('div', { class: 'thumb-piano' });
    const select = element('button', { type: 'button', class: 'btn select' }, 'Usar');
    select.addEventListener('click', () => onSkin(skin.id));
    const previews = element('div', { class: 'previews' }, ...PREVIEWS.map(([kind, label]) => {
      const button = element('button', { type: 'button', class: 'btn', 'aria-label': `${label} de ${skin.name}` }, label);
      button.addEventListener('click', () => onPreview(skin.id, kind));
      return button;
    }));

    renderScene(scene, skin.id, 240, 180);
    const thumbPiano = createPiano(piano, { labelled: false });
    thumbPiano.setTarget(CHORDS.C);

    return element('article', { class: 'skin-card', 'data-skin': skin.id, 'data-id': skin.id },
      element('div', { class: 'thumb', 'aria-hidden': 'true' }, scene, element('span', { class: 'thumb-chord' }, 'C'), piano),
      element('h3', {}, skin.name),
      select,
      previews,
    );
  }));
  markSkin(save.skin);
}

export function markSkin(id) {
  for (const card of document.querySelectorAll('.skin-card')) {
    const selected = card.dataset.id === id;
    card.classList.toggle('selected', selected);
    const button = card.querySelector('.select');
    button.textContent = selected ? '✓ En uso' : 'Usar';
    button.setAttribute('aria-pressed', String(selected));
  }
}
