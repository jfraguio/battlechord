// Ambient backgrounds, drawn from scratch for the actual viewport so corner details are never cropped.

function seeded(seed) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const list = (count, build) => Array.from({ length: count }, (_, i) => build(i)).join('');

let instances = 0;

function svg(w, h, draw) {
  const id = `scene-${++instances}`;
  const template = document.createElement('template');
  template.innerHTML = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" preserveAspectRatio="xMidYMid slice">${draw(id)}</svg>`;
  return template.content.firstElementChild;
}

// Pixel-art industrial fortress under a scarlet sky.
function dirty(w, h) {
  const pixel = Math.max(2, Math.round(Math.min(w, h) / 150));
  const width = Math.ceil(w / pixel);
  const height = Math.ceil(h / pixel);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  const random = seeded(7);
  const rect = (x, y, rw, rh, color) => {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, rw, rh);
  };

  const skyline = Math.round(height * 0.2);
  rect(0, 0, width, height, '#120d0d');
  ['#4d0f0b', '#6b140d', '#8a1b0f', '#a82412', '#bf3416'].forEach((color, i, bands) => {
    const band = Math.ceil(skyline / bands.length);
    rect(0, i * band, width, band + 1, color);
    for (let x = i % 2; x < width; x += 2) rect(x, (i + 1) * band, 1, 1, color);
  });

  // Far fortification: towers and battlements against the sky.
  for (let x = 0; x < width; ) {
    const tower = 8 + Math.floor(random() * 14);
    const top = skyline - Math.floor(random() * height * 0.09);
    rect(x, top, tower, height * 0.62 - top, '#1c1010');
    for (let m = x; m < x + tower; m += 4) rect(m, top - 2, 2, 2, '#1c1010');
    if (random() > 0.5) rect(x + Math.floor(tower / 2), top + 4, 1, 3, '#d8461c');
    x += tower + Math.floor(random() * 3);
  }
  rect(0, height * 0.55, width, height, '#140e0e');

  const wall = Math.round(width * (w > h ? 0.27 : 0.2));
  const rows = 9;
  for (const side of [0, 1]) {
    const offsets = Array.from({ length: rows }, () => Math.floor(random() * 12));
    const shades = Array.from({ length: 256 }, () => random());
    for (let i = 0; i < wall; i++) {
      const depth = i / wall; // 0 at the screen edge, 1 at the far end
      const x = side ? width - 1 - i : i;
      const top = height * (0.07 + 0.3 * depth);
      const bottom = height * (1.02 - 0.3 * depth);
      const course = (bottom - top) / rows;
      const light = Math.max(0, 1 - depth * 1.5);
      const block = Math.max(5, Math.round(15 * (1 - depth * 0.6)));
      for (let row = 0; row < rows; row++) {
        const y = Math.round(top + row * course);
        const tall = Math.round(top + (row + 1) * course) - y;
        const index = Math.floor((i + offsets[row]) / block);
        const tone = shades[(row * 31 + index) % shades.length] * 16;
        const red = Math.round(30 + tone + light * 74);
        const green = Math.round(20 + tone * 0.7 + light * 14);
        rect(x, y, 1, tall, `rgb(${red}, ${green}, ${green - 2})`);
        rect(x, y, 1, 1, `rgb(${red + 42}, ${green + 16}, ${green + 10})`);
        rect(x, y + tall - 1, 1, 1, '#0b0707');
        const joint = (i + offsets[row]) % block;
        if (joint === 0) rect(x, y, 1, tall, '#0b0707');
        else if (joint === (side ? block - 1 : 1)) rect(x, y + 1, 1, tall - 2, `rgb(${red + 24}, ${green + 8}, ${green + 4})`);
      }
    }
  }

  for (let i = 0; i < 46; i++) {
    const x = Math.floor(random() * width);
    const y = Math.floor(skyline + random() * (height - skyline));
    const edge = Math.abs(x - width / 2) / width;
    if (edge > 0.22 || random() > 0.85) rect(x, y, 1, 1, random() > 0.5 ? '#ff7a2a' : '#a8301a');
  }
  return canvas;
}

// Blackened steel, pipes, vents and an off-centre turbine under raking amber light.
function techno(w, h) {
  const random = seeded(11);
  const unit = Math.min(w, h) / 360;
  return svg(w, h, (id) => {
    const pipe = (x, width) => `
      <rect x="${x}" y="0" width="${width}" height="${h}" fill="url(#${id}-pipe)"/>
      <rect x="${x + width * 0.22}" y="0" width="1.2" height="${h}" fill="#ffb52d" opacity=".35"/>
      ${list(3, (i) => `<rect x="${x - 3 * unit}" y="${h * (0.12 + i * 0.34) + (x % 37)}" width="${width + 6 * unit}" height="${9 * unit}" fill="#34393e" stroke="#0a0b0c"/>`)}`;
    const vent = (x, y, slots) => `
      <rect x="${x}" y="${y}" width="${96 * unit}" height="${(slots * 9 + 8) * unit}" fill="#1a1d20" stroke="#4a4f54"/>
      ${list(slots, (i) => `<rect x="${x + 8 * unit}" y="${y + (8 + i * 9) * unit}" width="${80 * unit}" height="${4 * unit}" rx="${2 * unit}" fill="#07080a"/>`)}`;
    const cx = w * 0.88;
    const cy = h * 0.66;
    const r = 130 * unit;
    return `
      <defs>
        <linearGradient id="${id}-pipe" x1="0" x2="1">
          <stop offset="0" stop-color="#0c0d0f"/><stop offset=".35" stop-color="#4b5157"/><stop offset="1" stop-color="#111315"/>
        </linearGradient>
        <linearGradient id="${id}-light" x1="0" y1="0" x2="1" y2=".7">
          <stop offset="0" stop-color="#ffb52d" stop-opacity=".24"/><stop offset=".5" stop-color="#ffb52d" stop-opacity="0"/>
        </linearGradient>
        <pattern id="${id}-hazard" width="${24 * unit}" height="${24 * unit}" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
          <rect width="${24 * unit}" height="${24 * unit}" fill="#16181a"/><rect width="${12 * unit}" height="${24 * unit}" fill="#c98e1f"/>
        </pattern>
      </defs>
      <rect width="${w}" height="${h}" fill="#101215"/>
      ${list(Math.ceil(h / 5), () => `<rect x="${random() * w - 40}" y="${random() * h}" width="${40 + random() * w * 0.4}" height="1" fill="#f3eee3" opacity="${0.02 + random() * 0.05}"/>`)}
      ${vent(w * 0.66, h * 0.04, 4)}
      ${vent(w * 0.1, h * 0.7, 6)}
      <g opacity=".75" fill="none" stroke="#3a4046">
        <circle cx="${cx}" cy="${cy}" r="${r}" stroke-width="${14 * unit}"/>
        <circle cx="${cx}" cy="${cy}" r="${r * 0.24}" stroke-width="${8 * unit}"/>
        ${list(13, (i) => `<path d="M${cx + r * 0.27} ${cy}q${r * 0.4} ${-r * 0.02} ${r * 0.62} ${-r * 0.26}" stroke-width="${11 * unit}" transform="rotate(${(i * 360) / 13} ${cx} ${cy})"/>`)}
      </g>
      ${pipe(w * 0.015, 22 * unit)}
      ${pipe(w * 0.015 + 30 * unit, 11 * unit)}
      ${pipe(w - 34 * unit, 18 * unit)}
      <rect width="${w}" height="${h}" fill="url(#${id}-light)"/>
      <path d="M0 ${h - 70 * unit}L${70 * unit} ${h}H${24 * unit}L0 ${h - 24 * unit}Z" fill="url(#${id}-hazard)"/>`;
  });
}

// Segmented sun, perspective grid and angular mountains.
function synthwaveArcade(w, h) {
  const horizon = h * 0.66;
  const unit = Math.min(w, h) / 360;
  const sun = { x: w * 0.82, y: horizon - 20 * unit, r: 66 * unit };
  const mountains = (points) => `<path d="M${points.map(([x, y]) => `${x} ${y}`).join('L')}Z" fill="#1c0f33" stroke="#5df4ff" stroke-width="1.5"/>`;
  return svg(w, h, (id) => `
    <defs>
      <linearGradient id="${id}-sky" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#160d28"/><stop offset=".62" stop-color="#341453"/><stop offset="1" stop-color="#7d2468"/>
      </linearGradient>
      <linearGradient id="${id}-sun" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stop-color="#ffd08a"/><stop offset=".5" stop-color="#ff9d63"/><stop offset="1" stop-color="#ff4bc8"/>
      </linearGradient>
      <mask id="${id}-slices">
        <rect width="${w}" height="${horizon}" fill="#fff"/>
        ${list(6, (i) => `<rect x="0" y="${sun.y - 8 * unit + i * 13 * unit}" width="${w}" height="${(2 + i) * unit}" fill="#000"/>`)}
      </mask>
    </defs>
    <rect width="${w}" height="${horizon}" fill="url(#${id}-sky)"/>
    <circle cx="${sun.x}" cy="${sun.y}" r="${sun.r}" fill="url(#${id}-sun)" mask="url(#${id}-slices)"/>
    ${mountains([[0, horizon], [0, horizon - 62 * unit], [w * 0.07, horizon - 96 * unit], [w * 0.13, horizon - 44 * unit], [w * 0.18, horizon - 68 * unit], [w * 0.28, horizon]])}
    ${mountains([[w * 0.74, horizon], [w * 0.84, horizon - 36 * unit], [w * 0.9, horizon - 18 * unit], [w * 0.95, horizon - 58 * unit], [w, horizon - 40 * unit], [w, horizon]])}
    <rect y="${horizon}" width="${w}" height="${h - horizon}" fill="#130a24"/>
    <g stroke="#ff4bc8" stroke-width="1.2" opacity=".55">
      ${list(9, (i) => {
        const y = horizon + (h - horizon) * (i / 8) ** 1.9;
        return `<path d="M0 ${y}H${w}"/>`;
      })}
      ${list(19, (i) => `<path d="M${w / 2 + (i - 9) * w * 0.02} ${horizon}L${w / 2 + (i - 9) * w * 0.16} ${h}"/>`)}
    </g>
    <path d="M0 ${horizon}H${w}" stroke="#5df4ff" stroke-width="2" opacity=".8"/>`);
}

// Minimal ivory paper, a fine musical staff and a monochrome piano keyboard along the bottom.
function classic(w, h) {
  const unit = Math.min(w, h) / 360;
  const staffTop = h * 0.14;
  const staffGap = 10 * unit;
  const keysTop = h * 0.8;
  const whiteCount = Math.max(14, Math.ceil(w / (44 * unit)));
  const keyWidth = w / whiteCount;
  const whites = list(whiteCount, (i) => `
    <rect x="${i * keyWidth}" y="${keysTop}" width="${keyWidth}" height="${h - keysTop}" fill="${i % 2 ? '#fbfbf8' : '#ffffff'}" stroke="#111" stroke-width="${1.2 * unit}"/>`);
  const blacks = list(whiteCount - 1, (i) => {
    if (i % 7 === 2 || i % 7 === 6) return '';
    return `<rect x="${(i + 1) * keyWidth - keyWidth * 0.3}" y="${keysTop}" width="${keyWidth * 0.6}" height="${(h - keysTop) * 0.62}" rx="${2 * unit}" fill="#111"/>`;
  }).join('');
  return svg(w, h, (id) => `
    <defs>
      <linearGradient id="${id}-paper" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stop-color="#fbfbf8"/><stop offset=".55" stop-color="#f2f1ec"/><stop offset="1" stop-color="#e4e2dc"/>
      </linearGradient>
      <radialGradient id="${id}-halo" cx=".78" cy=".26" r=".55">
        <stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="url(#${id}-paper)"/>
    <rect width="${w}" height="${h}" fill="url(#${id}-halo)"/>
    <g stroke="#111" stroke-width="${1 * unit}" opacity=".16">
      ${list(5, (i) => `<path d="M0 ${staffTop + i * staffGap * 2}H${w}"/>`)}
    </g>
    <g stroke="#111" opacity=".08">
      ${list(11, (i) => `<path d="M${w * (i / 10)} 0V${keysTop}"/>`)}
    </g>
    <circle cx="${w * 0.82}" cy="${h * 0.24}" r="${58 * unit}" fill="none" stroke="#111" stroke-width="${1.2 * unit}" opacity=".22"/>
    <circle cx="${w * 0.82}" cy="${h * 0.24}" r="${34 * unit}" fill="none" stroke="#111" stroke-width="${1 * unit}" opacity=".14"/>
    <path d="M${w * 0.7} ${h * 0.24}H${w * 0.94}" stroke="#111" stroke-width="${1 * unit}" opacity=".14"/>
    <g>${whites}${blacks}</g>
    <rect x="0" y="${keysTop - 2 * unit}" width="${w}" height="${2 * unit}" fill="#111"/>
    <rect x="0" y="${keysTop}" width="${w}" height="${h - keysTop}" fill="#111" opacity=".05"/>`);
}

const SCENES = {
  dirty,
  techno,
  'synthwave-arcade': synthwaveArcade,
  classic,
};

export function renderScene(container, skinId, width = window.innerWidth, height = window.innerHeight) {
  container.replaceChildren((SCENES[skinId] ?? dirty)(Math.max(1, width), Math.max(1, height)));
}
