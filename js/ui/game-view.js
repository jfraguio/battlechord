import { PULSE } from '../config.js';
import { CHORDS } from '../core/theory.js';
import { createFx } from './fx.js';
import { createPiano } from './piano.js';

const byId = (id) => document.getElementById(id);

export const seconds = (value) =>
  value.toLocaleString('es-ES', { maximumFractionDigits: 1 });

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

// Headings are upper-cased by some skins, but the seconds symbol must stay lower case.
function tag(text, kind) {
  const node = element('span', `tag ${kind}`);
  node.append(...text.split(/(\bs$)/).map((part) => (part === 's' ? element('span', 'unit-text', part) : part)));
  return node;
}

function chordCard(id, className) {
  const card = element('div', `card ${className}`);
  card.append(element('span', 'symbol', id), element('span', 'chord-name', CHORDS[id].name));
  return card;
}

export function createGameView() {
  const targets = byId('targets');
  const feedback = byId('feedback');
  const hudTime = byId('hud-time');
  const timeValue = byId('time-value');
  const reserve = byId('reserve');
  const reserveFill = byId('reserve-fill');
  const reserveGain = byId('reserve-gain');
  const progress = byId('progress');
  const progressFill = byId('progress-fill');
  const progressText = byId('progress-text');
  const beats = byId('beats');
  const piano = createPiano(byId('game-piano'));
  const fx = createFx({
    layer: byId('fx-layer'),
    stage: byId('stage'),
    beats,
    card: () => targets.querySelector('.current'),
  });

  let feedbackTimer = null;
  let shownBeat = null;
  const shown = {};

  function write(key, value, apply) {
    if (shown[key] === value) return;
    shown[key] = value;
    apply(value);
  }

  function tags(list, duration) {
    clearTimeout(feedbackTimer);
    feedback.replaceChildren(...list.map(([text, kind]) => tag(text, kind)));
    if (duration) feedbackTimer = setTimeout(() => feedback.replaceChildren(), duration);
  }

  return {
    piano,
    fx,

    reset(level, session) {
      byId('hud-level').textContent = level.id;
      reserve.setAttribute('aria-valuemax', session.maxReserve);
      progress.setAttribute('aria-valuemax', session.duration);
      for (const key of Object.keys(shown)) delete shown[key];
      reserveGain.classList.remove('show');
      fx.clear();
      tags([]);
      this.showTargets(session);
      this.update(session);
      this.beat(-1);
    },

    showTargets(session) {
      piano.setTarget(session.chord);
      const { step, stepIndex, upcoming } = session;

      if (step.length === 1) {
        const single = element('div', 'single');
        const next = element('div', 'card next');
        next.append(
          element('span', 'label', 'Siguiente'),
          element('span', upcoming.length > 1 ? 'symbol long' : 'symbol', upcoming.join('·')),
        );
        single.append(chordCard(step[0], 'current solo'), next);
        targets.replaceChildren(single);
        return;
      }

      const sequence = element('ol', 'sequence');
      sequence.setAttribute('aria-label', 'Secuencia');
      step.forEach((id, i) => {
        const state = i < stepIndex ? 'done' : i === stepIndex ? 'current' : 'pending';
        const item = element('li', `card ${state}`);
        if (state === 'current') item.setAttribute('aria-current', 'step');
        const marker = element('span', 'marker', { done: '✓', current: '▲', pending: '' }[state]);
        marker.setAttribute('aria-label', { done: 'Hecho', current: 'Actual', pending: 'Después' }[state]);
        item.append(element('span', 'symbol', id), marker);
        sequence.append(item);
      });
      targets.replaceChildren(sequence);
    },

    update(session) {
      write('time', Math.ceil(session.reserve - 1e-6), (value) => {
        timeValue.textContent = value;
        reserve.setAttribute('aria-valuenow', value);
      });
      write('fill', `${((session.reserve / session.maxReserve) * 100).toFixed(1)}%`, (value) => {
        reserveFill.style.setProperty('--fill', value);
      });
      write('critical', session.critical, (value) => hudTime.classList.toggle('critical', value));
      write('progress', Math.floor(session.elapsed), (value) => {
        progressText.textContent = `${value}/${session.duration} s`;
        progress.setAttribute('aria-valuenow', value);
      });
      write('progressScale', (session.elapsed / session.duration).toFixed(4), (value) => {
        progressFill.style.transform = `scaleX(${value})`;
      });
    },

    beat(index) {
      const dot = index < 0 ? -1 : index % PULSE.beatsPerBar;
      if (dot === shownBeat) return;
      shownBeat = dot;
      [...beats.children].forEach((node, i) => node.classList.toggle('on', i === dot));
    },

    countIn(remaining) {
      write('countin', remaining, (value) => {
        if (value) tags([[`Prepárate ${value}`, 'countin']]);
        else tags([['¡Ya!', 'countin']], 600);
      });
    },

    reward(result, session) {
      const { gained, before, onPulse, comboCompleted, rewards } = result;
      const width = (gained / session.maxReserve) * 100;
      reserveGain.style.left = `${(before / session.maxReserve) * 100}%`;
      reserveGain.style.width = `${width}%`;
      reserveGain.classList.remove('show');
      void reserveGain.offsetWidth; // restart the animation
      reserveGain.classList.add('show');

      const list = [[gained > 0.05 ? `+${seconds(gained)} s` : 'Reserva llena', 'gain']];
      if (onPulse) list.push(['◆ A pulso', 'pulse']);
      if (comboCompleted) list.push([`✓ ${result.sequence.join(' ')} · Combo +${rewards.combo} s`, 'combo']);
      tags(list, 1100);
    },

    clearFeedback() {
      delete shown.countin;
      tags([]);
    },
  };
}
