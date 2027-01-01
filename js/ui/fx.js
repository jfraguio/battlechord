// Success effects, drawn behind the HUD so they never cover the new target or the piano.
const SVG_NS = 'http://www.w3.org/2000/svg';
const HIT = 240;
const COMBO = 420;

export function createFx({ layer, stage, card, beats }) {
  let shakeTimer = null;

  function add(tag, attributes, className, timing = {}) {
    const node = document.createElementNS(SVG_NS, tag);
    for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, value);
    node.setAttribute('class', className);
    for (const [name, value] of Object.entries(timing)) node.style.setProperty(`--${name}`, value);
    layer.append(node);
    return node;
  }

  function measure(element, origin) {
    const box = element.getBoundingClientRect();
    const x = box.left - origin.left;
    const y = box.top - origin.top;
    return { x, y, w: box.width, h: box.height, cx: x + box.width / 2, cy: y + box.height / 2 };
  }

  const stroke = (color, width) => ({ fill: 'none', stroke: color, 'stroke-width': width });

  const rect = (box, grow) => ({
    x: box.x - grow, y: box.y - grow, width: box.w + grow * 2, height: box.h + grow * 2,
  });

  const jagged = (box, grow, teeth = 28) =>
    Array.from({ length: teeth }, (_, i) => {
      const angle = (i / teeth) * Math.PI * 2;
      const spike = i % 2 ? 1 : 1.22;
      return `${box.cx + Math.cos(angle) * (box.w / 2 + grow) * spike},${box.cy + Math.sin(angle) * (box.h / 2 + grow) * spike}`;
    }).join(' ');

  const star = (x, y, r) =>
    `M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z`;

  const skins = {
    dirty: {
      hit({ box, u }) {
        add('polygon', {
          points: jagged({ ...box, w: box.w * 1.25, h: box.h * 0.45 }, 4 * u),
          fill: '#f2e3d8', stroke: '#ff463b', 'stroke-width': 5 * u,
        }, 'fx-slash');
        for (let i = 0; i < 8; i++) {
          const side = i % 2 ? 1 : -1;
          const size = (5 + (i % 3) * 2) * u;
          add('rect', {
            x: box.cx + (side * box.w) / 2, y: box.cy - size / 2 + ((i % 4) - 1.5) * 12 * u,
            width: size, height: size, fill: i % 3 ? '#ff463b' : '#f2e3d8',
          }, 'fx-fly', { dx: `${side * (55 + i * 9) * u}px`, dy: `${((i % 4) - 1.5) * 26 * u}px`, turn: `${side * 90}deg` });
        }
      },
      pulse({ beat, u }) {
        add('rect', { ...rect(beat, 0), ...stroke('#f2e3d8', 3 * u) }, 'fx-expand', { grow: 1.6 });
      },
      combo({ box, u }) {
        [0, 120].forEach((delay, i) => {
          add('polygon', { points: jagged(box, (10 + i * 8) * u), ...stroke(i ? '#f2e3d8' : '#ff463b', 5 * u) },
            'fx-expand', { delay: `${delay}ms`, dur: '300ms', grow: 1.7 });
        });
        stage.classList.add('shake');
        shakeTimer = setTimeout(() => stage.classList.remove('shake'), 320);
      },
    },

    techno: {
      hit({ box, u }) {
        const radius = Math.max(box.w, box.h) / 2 + 8 * u;
        const segment = (2 * Math.PI * radius) / 4;
        add('circle', {
          cx: box.cx, cy: box.cy, r: radius, ...stroke('#ffb52d', 8 * u),
          'stroke-dasharray': `${segment * 0.74} ${segment * 0.26}`,
        }, 'fx-close');
        for (let i = 0; i < 12; i++) {
          const side = i % 2 ? 1 : -1;
          const x = box.cx + side * (box.w / 2 + 4 * u);
          const y = box.y + (box.h * (i % 6)) / 5;
          add('line', { x1: x, y1: y, x2: x + side * 9 * u, y2: y + (i % 3 - 1) * 3 * u, stroke: i % 4 ? '#ffd58a' : '#ff6940', 'stroke-width': 1.5 * u },
            'fx-fly', { dx: `${side * (30 + (i % 5) * 14) * u}px`, dy: `${(i % 6 - 2.5) * 9 * u}px` });
        }
      },
      pulse({ beat, u }) {
        add('path', {
          d: `M${beat.x - 6 * u} ${beat.y - 6 * u}H${beat.x + beat.w + 6 * u}V${beat.cy}`,
          ...stroke('#ffb52d', 5 * u),
        }, 'fx-fade', { dur: '280ms' });
      },
      combo({ box, footer, u }) {
        [0, 110].forEach((delay, i) => {
          add('circle', {
            cx: box.cx, cy: box.cy, r: box.w / 2 + i * 10 * u, ...stroke(i ? '#ff6940' : '#ffb52d', 6 * u),
            'stroke-dasharray': `${22 * u} ${7 * u}`,
          }, 'fx-expand', { delay: `${delay}ms`, dur: '310ms', grow: 1.7 });
        });
        add('rect', { x: footer.x, y: footer.y, width: footer.w * 0.3, height: footer.h, fill: '#ffb52d', opacity: 0.25 },
          'fx-sweep', { dur: `${COMBO}ms`, from: '0px', dx: `${footer.w * 0.7}px` });
      },
    },

    'synthwave-arcade': {
      triangle(box, u, color, delay, duration) {
        const r = box.h / 2 + 26 * u;
        add('polygon', {
          points: `${box.cx},${box.cy - r * 1.25} ${box.cx + r * 1.5},${box.cy + r * 0.8} ${box.cx - r * 1.5},${box.cy + r * 0.8}`,
          ...stroke(color, 4 * u),
        }, 'fx-expand', { delay: `${delay}ms`, dur: `${duration}ms`, grow: 1.6 });
      },
      hit({ box, u }) {
        skins['synthwave-arcade'].triangle(box, u, '#ff4bc8', 0, HIT);
        for (let i = 0; i < 8; i++) {
          const angle = (i / 8) * Math.PI * 2 + 0.4;
          const x = box.cx + Math.cos(angle) * box.w * 0.6;
          const y = box.cy + Math.sin(angle) * box.h * 0.6;
          add('line', { x1: x, y1: y, x2: x + Math.cos(angle) * 10 * u, y2: y + Math.sin(angle) * 10 * u, stroke: i % 2 ? '#5df4ff' : '#ff4bc8', 'stroke-width': 3 * u },
            'fx-fly', { dx: `${Math.cos(angle) * 36 * u}px`, dy: `${Math.sin(angle) * 36 * u}px` });
        }
      },
      pulse({ box, beat, u }) {
        add('circle', { cx: box.cx, cy: box.y - 12 * u, r: 7 * u, fill: '#5df4ff' }, 'fx-expand', { grow: 2.4 });
        add('rect', { ...rect(beat, 2 * u), ...stroke('#5df4ff', 3 * u) }, 'fx-expand', { grow: 1.35 });
      },
      combo({ box, width, u }) {
        skins['synthwave-arcade'].triangle(box, u, '#ff4bc8', 0, 320);
        skins['synthwave-arcade'].triangle(box, u, '#5df4ff', 90, 330);
        [-0.35, 0.35].forEach((offset, i) => {
          add('rect', { x: 0, y: box.cy + offset * box.h, width: width * 0.3, height: 3 * u, fill: i ? '#5df4ff' : '#ff4bc8' },
            'fx-sweep', { dur: `${COMBO}ms`, from: '0px', dx: `${width * 0.7}px` });
        });
      },
    },

    classic: {
      hit({ box, u }) {
        add('rect', { ...rect(box, 7 * u), ...stroke('#111111', 2 * u) }, 'fx-expand', { grow: 1.16 });
        for (const [dx, dy] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          add('circle', {
            cx: box.cx + dx * (box.w / 2 + 8 * u), cy: box.cy + dy * (box.h / 2 + 7 * u), r: 2.2 * u, fill: '#111111',
          }, 'fx-fly', { dx: `${dx * 18 * u}px`, dy: `${dy * 14 * u}px`, dur: '320ms' });
        }
      },
      pulse({ beat, u }) {
        add('path', { d: `M${beat.x} ${beat.y + 5 * u}H${beat.x + beat.w}`, ...stroke('#111111', 2 * u) },
          'fx-fade', { dur: '260ms' });
      },
      combo({ box, width, u }) {
        add('rect', { ...rect(box, 13 * u), ...stroke('#111111', 1.5 * u) }, 'fx-expand', { dur: `${COMBO}ms`, grow: 1.2 });
        add('line', { x1: 0, y1: box.cy, x2: width, y2: box.cy, ...stroke('#111111', 1.5 * u) },
          'fx-fade', { dur: `${COMBO}ms` });
      },
    },
  };

  function clear() {
    clearTimeout(shakeTimer);
    stage.classList.remove('shake');
    layer.replaceChildren();
  }

  return {
    clear,

    // A new effect recycles the layer, replacing whatever was still playing.
    play(skinId, { combo, onPulse, reduced }) {
      clear();
      const origin = stage.getBoundingClientRect();
      layer.setAttribute('viewBox', `0 0 ${origin.width} ${origin.height}`);
      const target = card();
      if (!target) return;
      const geometry = {
        box: measure(target, origin),
        beat: measure(beats, origin),
        footer: measure(beats.parentElement, origin),
        width: origin.width,
        u: Math.min(origin.width / 480, origin.height / 360) || 1,
      };
      if (origin.height > origin.width) geometry.u = origin.width / 360;
      const { box, beat, u } = geometry;

      if (reduced) {
        const color = 'var(--accent)';
        add('rect', { ...rect(box, 6 * u), ...stroke(color, 4 * u) }, 'fx-fade');
        if (combo) add('rect', { ...rect(box, 13 * u), ...stroke('var(--accent-2)', 3 * u) }, 'fx-fade', { dur: `${COMBO}ms` });
        if (onPulse) add('rect', { ...rect(beat, 4 * u), ...stroke('var(--accent-2)', 3 * u) }, 'fx-fade');
        return;
      }

      const effect = skins[skinId] ?? skins.dirty;
      if (combo) {
        effect.combo(geometry);
        if (onPulse) add('path', { d: star(beat.cx, beat.y - 4 * u, 9 * u), fill: 'var(--accent-2)' }, 'fx-expand', { dur: `${COMBO}ms` });
      } else {
        effect.hit(geometry);
        if (onPulse) effect.pulse(geometry);
      }
    },
  };
}
