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
function oldSchool(w, h) {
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
function industrialTechno(w, h) {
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

// Sparse stars, a soft violet nebula, thin orbits and half a blue planet in a corner.
function espacial(w, h) {
  const random = seeded(23);
  const unit = Math.min(w, h) / 360;
  const planet = 130 * unit;
  return svg(w, h, (id) => `
    <defs>
      <radialGradient id="${id}-violet"><stop offset="0" stop-color="#9c6eff" stop-opacity=".42"/><stop offset="1" stop-color="#9c6eff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-blue"><stop offset="0" stop-color="#655bff" stop-opacity=".3"/><stop offset="1" stop-color="#655bff" stop-opacity="0"/></radialGradient>
      <radialGradient id="${id}-planet" cx=".35" cy=".3" r=".75">
        <stop offset="0" stop-color="#4bb6e8"/><stop offset=".55" stop-color="#22529e"/><stop offset="1" stop-color="#0b1a42"/>
      </radialGradient>
    </defs>
    <rect width="${w}" height="${h}" fill="#070e24"/>
    <ellipse cx="${w * 0.18}" cy="${h * 0.26}" rx="${w * 0.42}" ry="${h * 0.34}" fill="url(#${id}-violet)"/>
    <ellipse cx="${w * 0.78}" cy="${h * 0.12}" rx="${w * 0.36}" ry="${h * 0.24}" fill="url(#${id}-blue)"/>
    ${list(Math.round((w * h) / 3800), () => `<circle cx="${random() * w}" cy="${random() * h}" r="${(0.4 + random() ** 3 * 1.4) * unit}" fill="#eaf6ff" opacity="${0.25 + random() * 0.65}"/>`)}
    <g fill="none" stroke="#52d9ff" stroke-width="1" opacity=".3">
      <ellipse cx="${w}" cy="${h}" rx="${planet * 1.9}" ry="${planet * 0.85}" transform="rotate(-24 ${w} ${h})"/>
      <ellipse cx="${w * 0.04}" cy="${h * 0.02}" rx="${w * 0.34}" ry="${h * 0.2}" transform="rotate(-18)"/>
      <ellipse cx="0" cy="${h * 0.82}" rx="${w * 0.3}" ry="${h * 0.34}"/>
    </g>
    <circle cx="${w + planet * 0.12}" cy="${h + planet * 0.1}" r="${planet}" fill="url(#${id}-planet)"/>
    <circle cx="${w + planet * 0.12}" cy="${h + planet * 0.1}" r="${planet}" fill="none" stroke="#9fe9ff" stroke-width="${1.5 * unit}" opacity=".7"/>`);
}

// Right-angle circuit traces opening towards the corners, with fixed scanlines.
function cyberpunk(w, h) {
  const random = seeded(31);
  const unit = Math.min(w, h) / 360;
  const traces = [[0, 0, 1, 1], [w, 0, -1, 1], [0, h, 1, -1], [w, h, -1, -1]].flatMap(([cx, cy, sx, sy]) =>
    Array.from({ length: 7 }, (_, i) => {
      const startX = cx + sx * (w * 0.06 + random() * w * 0.2);
      const startY = cy + sy * (h * 0.14 + i * h * 0.04);
      const turnX = cx + sx * (14 + i * 13) * unit;
      const color = random() > 0.72 ? '#5eeddf' : '#2c7d4a';
      const end = `${turnX} ${cy}`;
      return `
        <path d="M${startX} ${startY}H${turnX}V${end.split(' ')[1]}" fill="none" stroke="${color}" stroke-width="${1.5 * unit}" opacity="${0.45 + random() * 0.4}"/>
        <circle cx="${startX}" cy="${startY}" r="${3.5 * unit}" fill="#0b1010" stroke="${color}" stroke-width="${1.5 * unit}"/>
        <rect x="${turnX - 2.5 * unit}" y="${startY - 2.5 * unit}" width="${5 * unit}" height="${5 * unit}" fill="${color}"/>
        ${random() > 0.6 ? `<rect x="${startX + sx * -26 * unit}" y="${startY - 1.5 * unit}" width="${14 * unit}" height="${3 * unit}" fill="#a7ff36" opacity=".8"/>` : ''}`;
    }));
  return svg(w, h, (id) => `
    <defs>
      <radialGradient id="${id}-glow"><stop offset="0" stop-color="#a7ff36" stop-opacity=".2"/><stop offset="1" stop-color="#a7ff36" stop-opacity="0"/></radialGradient>
      <pattern id="${id}-scan" width="4" height="4" patternUnits="userSpaceOnUse"><rect width="4" height="1" fill="#edf6e5" opacity=".06"/></pattern>
    </defs>
    <rect width="${w}" height="${h}" fill="#0b1010"/>
    ${[[0, h * 0.3], [w, h * 0.7], [w * 0.7, 0], [w * 0.25, h]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${110 * unit}" fill="url(#${id}-glow)"/>`).join('')}
    ${traces.join('')}
    <rect width="${w}" height="${h}" fill="url(#${id}-scan)"/>`);
}

// Printed concrete: hard blocks from the bottom edge, a cropped red disc and a diagonal.
function brutalista(w, h) {
  const unit = Math.min(w, h) / 360;
  const block = (x, width, height, color) => `<rect x="${x}" y="${h - height}" width="${width}" height="${height}" fill="${color}"/>`;
  const windows = (x, y, rows, color) => list(rows, (i) => `<rect x="${x}" y="${y + i * 13 * unit}" width="${26 * unit}" height="${5 * unit}" fill="${color}"/>`);
  return svg(w, h, (id) => `
    <defs>
      <filter id="${id}-grain" x="0" y="0" width="100%" height="100%">
        <feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/>
        <feColorMatrix values="0 0 0 0 .2  0 0 0 0 .19  0 0 0 0 .17  0 0 0 .5 0"/>
      </filter>
    </defs>
    <rect width="${w}" height="${h}" fill="#eeece6"/>
    <rect width="${w}" height="${h}" filter="url(#${id}-grain)" opacity=".45"/>
    <circle cx="${w}" cy="${h * 0.3}" r="${62 * unit}" fill="#d71e20"/>
    <path d="M0 ${h * 0.26}L${110 * unit} 0H${138 * unit}L0 ${h * 0.26 + 40 * unit}Z" fill="#d71e20"/>
    ${block(0, 34 * unit, h * 0.4, '#141414')}
    ${block(34 * unit, 24 * unit, h * 0.27, '#807b74')}
    ${block(58 * unit, 40 * unit, h * 0.13, '#141414')}
    ${windows(4 * unit, h * 0.64, 5, '#eeece6')}
    ${block(w - 42 * unit, 42 * unit, h * 0.34, '#807b74')}
    ${block(w - 80 * unit, 38 * unit, h * 0.2, '#141414')}
    ${block(w - 104 * unit, 24 * unit, h * 0.09, '#807b74')}
    ${windows(w - 34 * unit, h * 0.7, 5, '#141414')}`);
}

const SCENES = {
  'old-school': oldSchool,
  'industrial-techno': industrialTechno,
  'synthwave-arcade': synthwaveArcade,
  espacial,
  cyberpunk,
  brutalista,
};

export function renderScene(container, skinId, width = window.innerWidth, height = window.innerHeight) {
  container.replaceChildren((SCENES[skinId] ?? oldSchool)(Math.max(1, width), Math.max(1, height)));
}
