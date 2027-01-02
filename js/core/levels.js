export const STAGES = [
  {
    id: 1,
    name: 'Major',
    summary: 'Los 12 acordes mayores.',
    description: 'Aprender los 12 acordes mayores y su estructura: 4 + 3 semitonos.',
  },
  {
    id: 2,
    name: 'Minor',
    summary: 'Los 12 acordes menores.',
    description: 'Aprender los 12 acordes menores en el mismo orden que sus equivalentes mayores.',
  },
  {
    id: 3,
    name: 'Harmony',
    summary: 'Combinación de los 24 acordes mayores y menores.',
    description: 'Combinar progresivamente los 24 acordes aprendidos, distinguiendo mayores y menores.',
  },
  {
    id: 4,
    name: 'Progressions',
    summary: 'Progresiones armónicas y tonalidades.',
    description: 'Comprender la relación entre los acordes de una tonalidad, las progresiones armónicas y la transposición.',
  },
];

const MAJOR_CHORDS = ['C', 'Db', 'D', 'Eb', 'E', 'F', 'F#', 'G', 'Ab', 'A', 'Bb', 'B'];
const MINOR_CHORDS = ['Cm', 'Dbm', 'Dm', 'Ebm', 'Em', 'Fm', 'F#m', 'Gm', 'Abm', 'Am', 'Bbm', 'Bm'];
const ALL_CHORDS = [...MAJOR_CHORDS, ...MINOR_CHORDS];

const MAJOR_PAIRS = [
  ['C', 'F'], ['D', 'A'], ['E', 'B'], ['Bb', 'F'], ['Ab', 'Eb'],
  ['G', 'D'], ['A', 'E'], ['B', 'F#'], ['Db', 'Ab'], ['Eb', 'Bb'],
  ['F', 'C'], ['C', 'G'],
];

const MAJOR_TRIOS = [
  ['C', 'F', 'G'], ['A', 'D', 'E'], ['Bb', 'Eb', 'F'], ['B', 'E', 'F#'],
  ['D', 'G', 'A'], ['E', 'A', 'B'], ['F', 'Bb', 'C'], ['G', 'C', 'D'],
  ['Ab', 'Db', 'Eb'], ['F#', 'B', 'E'], ['Bb', 'F', 'C'], ['Eb', 'Ab', 'Db'],
];

const MINOR_PAIRS = [
  ['Cm', 'Fm'], ['Am', 'Em'], ['Dm', 'Gm'], ['Bm', 'F#m'],
  ['Dbm', 'Abm'], ['Ebm', 'Bbm'], ['Gm', 'Dm'], ['Fm', 'Cm'],
  ['Abm', 'Dbm'], ['Bbm', 'Ebm'], ['F#m', 'Bm'], ['Am', 'Dm'],
];

const MINOR_TRIOS = [
  ['Cm', 'Fm', 'Gm'], ['Am', 'Dm', 'Em'], ['Dm', 'Gm', 'Am'],
  ['Em', 'Am', 'Bm'], ['Fm', 'Bbm', 'Cm'], ['Gm', 'Cm', 'Dm'],
  ['Abm', 'Dbm', 'Ebm'], ['Ebm', 'Abm', 'Bbm'], ['Bbm', 'Ebm', 'Fm'],
  ['Bm', 'Em', 'F#m'], ['F#m', 'Bm', 'Em'], ['Dbm', 'Abm', 'Ebm'],
];

const HARMONY_P1 = ['C', 'Cm', 'F', 'Fm'];
const HARMONY_P2 = [...HARMONY_P1, 'G', 'Gm', 'D', 'Dm'];
const HARMONY_P3 = [...HARMONY_P2, 'A', 'Am', 'E', 'Em'];
const HARMONY_P4 = [...HARMONY_P3, 'B', 'Bm'];
const HARMONY_P5 = [...HARMONY_P4, 'Bb', 'Bbm', 'Eb', 'Ebm'];
const HARMONY_P6 = [...HARMONY_P5, 'Ab', 'Abm', 'Db', 'Dbm', 'F#', 'F#m'];

const HARMONY_TRANSFORM = [
  ['C', 'Cm'], ['Am', 'A'], ['E', 'Em'], ['D', 'Dm'],
  ['F', 'Fm'], ['G', 'Gm'], ['B', 'Bm'], ['Bb', 'Bbm'],
  ['Eb', 'Ebm'], ['Ab', 'Abm'], ['Db', 'Dbm'], ['F#', 'F#m'],
];

const HARMONY_TRANSITIONS = [
  ['C', 'Am'], ['Dm', 'G'], ['Em', 'F'], ['G', 'Em'],
  ['Am', 'Dm'], ['F', 'G'], ['Dm', 'Am'], ['C', 'Em'],
  ['G', 'Am'], ['F', 'Dm'], ['A', 'Bm'], ['E', 'Am'],
  ['Bb', 'C'], ['Eb', 'Bb'], ['Ab', 'Db'], ['F#', 'B'],
];

const HARMONY_TRIOS = [
  ['Am', 'F', 'C'], ['Dm', 'G', 'C'], ['C', 'Am', 'F'], ['Em', 'Am', 'Dm'],
  ['F', 'G', 'C'], ['G', 'Am', 'F'], ['C', 'Em', 'F'], ['Am', 'Dm', 'G'],
  ['D', 'G', 'C'], ['E', 'A', 'B'], ['Cm', 'Ab', 'Eb'], ['Gm', 'Eb', 'Bb'],
  ['F', 'Dm', 'C'], ['Dm', 'Am', 'G'],
];

const PROGRESSION_TENSION = [
  ['C', 'G', 'C'], ['Am', 'E', 'Am'], ['G', 'D', 'G'],
  ['Dm', 'A', 'Dm'], ['F', 'C', 'F'], ['Em', 'B', 'Em'],
];

const PROGRESSION_PILLARS = [
  ['C', 'F', 'G'], ['Am', 'Dm', 'Em'], ['G', 'C', 'D'], ['F', 'Bb', 'C'],
  ['D', 'G', 'A'], ['Em', 'Am', 'Bm'], ['Dm', 'G', 'Am'], ['Cm', 'Fm', 'Gm'],
];

const PROGRESSION_CLASSIC = [['C', 'G', 'Am', 'F']];
const PROGRESSION_MELANCHOLY = [['Am', 'F', 'C', 'G']];
const PROGRESSION_RESOLUTION = [['Dm', 'G', 'C']];
const PROGRESSION_KEYS = [['G', 'D', 'Em', 'C'], ['F', 'C', 'Dm', 'Bb']];
const PROGRESSION_TRANSPOSE = [['D', 'A', 'Bm', 'G'], ['Bb', 'F', 'Gm', 'Eb'], ['Em', 'A', 'D']];
const PROGRESSION_MUSICALITY = [['C', 'Am', 'F', 'G'], ['Am', 'Dm', 'E', 'Am']];

const uniqueProgressions = (list) => {
  const seen = new Set();
  return list.filter((sequence) => {
    const key = sequence.join('|');
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
};

const STAGE4_PREVIOUS = uniqueProgressions([
  ...PROGRESSION_TENSION,
  ...PROGRESSION_PILLARS,
  ...PROGRESSION_CLASSIC,
  ...PROGRESSION_MELANCHOLY,
  ...PROGRESSION_RESOLUTION,
  ...PROGRESSION_KEYS,
  ...PROGRESSION_TRANSPOSE,
]);

const STAGE4_MUSICALITY = uniqueProgressions([...PROGRESSION_MUSICALITY, ...STAGE4_PREVIOUS]);
const STAGE4_FINAL = uniqueProgressions([...PROGRESSION_MUSICALITY, ...STAGE4_PREVIOUS]);

const CHORD_TIP = 'Acordes en posición fundamental: la nota más grave da nombre al acorde. Pulsa a la vez las teclas resaltadas.';
const PROGRESSION_TIP = 'Toca los acordes en orden, uno detrás de otro. Completar la progresión encadenada antes de que se acabe la barra da tiempo extra.';
const HARMONY_TIP = 'Acordes en posición fundamental: fíjate en la nota más grave y en si la tercera es mayor o menor. Pulsa a la vez las teclas resaltadas.';

function buildLevels(stage, definitions) {
  return definitions.map((definition, index) => {
    const level = {
      id: (stage.id - 1) * 10 + index + 1,
      stage: stage.id,
      stageName: stage.name,
      phase: index + 1,
      tip: definition.progressions && !definition.chords ? PROGRESSION_TIP : (stage.id === 3 ? HARMONY_TIP : CHORD_TIP),
      ...definition,
    };
    level.tooltip = definition.tooltip
      ?? `${definition.title}${definition.content ? ` (${definition.content})` : ''}. ${definition.goal}`;
    return level;
  });
}

const STAGE_1_DEFS = [
  {
    title: 'Primeros acordes',
    content: 'C, F',
    goal: 'Introducir dos acordes mayores de teclas blancas.',
    chords: ['C', 'F'],
    newChords: ['C', 'F'],
  },
  {
    title: 'Tres mayores',
    content: 'C, F, G',
    goal: 'Introducir G y reforzar los cambios entre los tres acordes.',
    chords: ['C', 'F', 'G'],
    newChords: ['G'],
  },
  {
    title: 'Primeras teclas negras',
    content: '+ D, A',
    goal: 'Introducir dos posiciones con teclas negras y mantener el repertorio anterior.',
    chords: ['C', 'F', 'G', 'D', 'A'],
    newChords: ['D', 'A'],
  },
  {
    title: 'Nuevas posiciones',
    content: '+ E, B',
    goal: 'Completar los siete acordes mayores con fundamental natural.',
    chords: ['C', 'F', 'G', 'D', 'A', 'E', 'B'],
    newChords: ['E', 'B'],
  },
  {
    title: 'Raíces en teclas negras',
    content: '+ B♭, E♭',
    goal: 'Introducir acordes mayores cuya fundamental es una tecla negra.',
    chords: ['C', 'F', 'G', 'D', 'A', 'E', 'B', 'Bb', 'Eb'],
    newChords: ['Bb', 'Eb'],
  },
  {
    title: 'Exploración cromática',
    content: '+ A♭, D♭',
    goal: 'Ampliar gradualmente el repertorio de acordes mayores.',
    chords: ['C', 'F', 'G', 'D', 'A', 'E', 'B', 'Bb', 'Eb', 'Ab', 'Db'],
    newChords: ['Ab', 'Db'],
  },
  {
    title: 'Los doce mayores',
    content: '+ F♯',
    goal: 'Completar y reforzar los 12 acordes mayores.',
    chords: MAJOR_CHORDS,
    newChords: ['F#'],
  },
  {
    title: 'Parejas',
    content: 'C–F, D–A, E–B, B♭–F, A♭–E♭…',
    goal: 'Ejecutar secuencias de dos acordes mayores.',
    progressions: MAJOR_PAIRS,
  },
  {
    title: 'Tríos',
    content: 'C–F–G, A–D–E, B♭–E♭–F, B–E–F♯…',
    goal: 'Encadenar secuencias de tres acordes mayores.',
    progressions: MAJOR_TRIOS,
  },
  {
    title: 'Desafío final',
    content: 'Los 12 mayores, parejas y tríos',
    goal: 'Consolidar los acordes y secuencias aprendidos.',
    chords: MAJOR_CHORDS,
    progressions: [...MAJOR_PAIRS, ...MAJOR_TRIOS],
  },
];

const STAGE_2_DEFS = [
  {
    title: 'Primeros menores',
    content: 'Cm, Fm',
    goal: 'Introducir los primeros acordes menores mediante su comparación con C y F.',
    chords: ['Cm', 'Fm'],
    newChords: ['Cm', 'Fm'],
    tip: 'Un acorde menor baja un semitono la tercera del mayor: C (Do–Mi–Sol) → Cm (Do–Mi♭–Sol).',
  },
  {
    title: 'Tres menores',
    content: 'Cm, Fm, Gm',
    goal: 'Introducir Gm y reforzar los tres acordes.',
    chords: ['Cm', 'Fm', 'Gm'],
    newChords: ['Gm'],
  },
  {
    title: 'Nuevas posiciones',
    content: '+ Dm, Am',
    goal: 'Incorporar las variantes menores de D y A.',
    chords: ['Cm', 'Fm', 'Gm', 'Dm', 'Am'],
    newChords: ['Dm', 'Am'],
  },
  {
    title: 'Raíces en teclas blancas',
    content: '+ Em, Bm',
    goal: 'Completar los siete acordes menores con fundamental natural.',
    chords: ['Cm', 'Fm', 'Gm', 'Dm', 'Am', 'Em', 'Bm'],
    newChords: ['Em', 'Bm'],
  },
  {
    title: 'Raíces en teclas negras',
    content: '+ B♭m, E♭m',
    goal: 'Practicar acordes menores cuya fundamental es una tecla negra.',
    chords: ['Cm', 'Fm', 'Gm', 'Dm', 'Am', 'Em', 'Bm', 'Bbm', 'Ebm'],
    newChords: ['Bbm', 'Ebm'],
  },
  {
    title: 'Exploración cromática',
    content: '+ A♭m, D♭m',
    goal: 'Ampliar el repertorio de acordes menores.',
    chords: ['Cm', 'Fm', 'Gm', 'Dm', 'Am', 'Em', 'Bm', 'Bbm', 'Ebm', 'Abm', 'Dbm'],
    newChords: ['Abm', 'Dbm'],
  },
  {
    title: 'Los doce menores',
    content: '+ F♯m',
    goal: 'Completar y reforzar los 12 acordes menores.',
    chords: MINOR_CHORDS,
    newChords: ['F#m'],
  },
  {
    title: 'Parejas',
    content: 'Cm–Fm, Am–Em, Dm–Gm, Bm–F♯m…',
    goal: 'Ejecutar secuencias de dos acordes menores.',
    progressions: MINOR_PAIRS,
  },
  {
    title: 'Tríos',
    content: 'Cm–Fm–Gm, Am–Dm–Em, Dm–Gm–Am…',
    goal: 'Encadenar secuencias de tres acordes menores.',
    progressions: MINOR_TRIOS,
  },
  {
    title: 'Desafío final',
    content: 'Los 12 menores, parejas y tríos',
    goal: 'Consolidar los acordes y secuencias aprendidos.',
    chords: MINOR_CHORDS,
    progressions: [...MINOR_PAIRS, ...MINOR_TRIOS],
  },
];

const STAGE_3_DEFS = [
  {
    title: 'Dos caras',
    content: 'C, Cm, F, Fm',
    goal: 'Practicar el contraste entre acordes mayores y menores de la misma fundamental.',
    chords: HARMONY_P1,
  },
  {
    title: 'Contrastes',
    content: '+ G, Gm, D, Dm',
    goal: 'Ampliar las parejas mayor/menor.',
    chords: HARMONY_P2,
  },
  {
    title: 'Cambios de carácter',
    content: '+ A, Am, E, Em',
    goal: 'Reforzar la identificación del tipo de acorde.',
    chords: HARMONY_P3,
  },
  {
    title: 'Raíces en teclas blancas',
    content: '+ B, Bm',
    goal: 'Completar los 14 acordes con fundamental natural.',
    chords: HARMONY_P4,
  },
  {
    title: 'Nuevos contrastes',
    content: '+ B♭, B♭m, E♭, E♭m',
    goal: 'Alternar mayores y menores con fundamentales en teclas negras.',
    chords: HARMONY_P5,
  },
  {
    title: 'Los 24 acordes',
    content: '+ A♭, A♭m, D♭, D♭m, F♯, F♯m',
    goal: 'Completar el repertorio mixto de 24 acordes.',
    chords: HARMONY_P6,
  },
  {
    title: 'Transformaciones',
    content: 'C–Cm, Am–A, E–Em…',
    goal: 'Encadenar el mismo acorde en sus variantes mayor y menor.',
    progressions: HARMONY_TRANSFORM,
  },
  {
    title: 'Transiciones',
    content: 'C–Am, Dm–G, Em–F…',
    goal: 'Alternar entre acordes de diferentes fundamentales y tipos.',
    progressions: HARMONY_TRANSITIONS,
  },
  {
    title: 'Fluidez',
    content: 'Tríos variados de mayores y menores',
    goal: 'Encadenar tres acordes de ambas familias, como Am–F–C y Dm–G–C.',
    progressions: HARMONY_TRIOS,
  },
  {
    title: 'Desafío final',
    content: 'Los 24 acordes, parejas y tríos',
    goal: 'Consolidar el repertorio mixto.',
    chords: ALL_CHORDS,
    progressions: [...HARMONY_TRANSFORM, ...HARMONY_TRANSITIONS, ...HARMONY_TRIOS],
  },
];

const STAGE_4_DEFS = [
  {
    title: 'Una tonalidad',
    content: 'C, Dm, Em, F, G, Am',
    goal: 'Introducir los seis acordes mayores y menores diatónicos de Do mayor y su relación con la tonalidad.',
    chords: ['C', 'Dm', 'Em', 'F', 'G', 'Am'],
    tip: 'En Do mayor, los seis acordes diatónicos son C, Dm, Em, F, G y Am. Todos pertenecen a la misma tonalidad.',
  },
  {
    title: 'Tensión y resolución',
    content: 'C–G–C; Am–E–Am',
    goal: 'Introducir la sensación de tensión y resolución entre dominante y tónica.',
    progressions: PROGRESSION_TENSION,
  },
  {
    title: 'Tres pilares',
    content: 'C–F–G; Am–Dm–Em',
    goal: 'Practicar los grados I–IV–V en modo mayor e i–iv–v en modo menor natural. El acorde v menor tiene una tensión resolutiva más suave que el V mayor.',
    progressions: PROGRESSION_PILLARS,
  },
  {
    title: 'La progresión clásica',
    content: 'C–G–Am–F · I–V–vi–IV',
    goal: 'Introducir una progresión de cuatro acordes muy frecuente.',
    progressions: PROGRESSION_CLASSIC,
  },
  {
    title: 'Melancolía',
    content: 'Am–F–C–G · vi–IV–I–V en Do mayor',
    goal: 'Experimentar cómo un cambio en el orden de los acordes altera la sensación de una progresión.',
    progressions: PROGRESSION_MELANCHOLY,
  },
  {
    title: 'Resolución armónica',
    content: 'Dm–G–C · ii–V–I',
    goal: 'Practicar una progresión con una clara resolución hacia la tónica.',
    progressions: PROGRESSION_RESOLUTION,
  },
  {
    title: 'Cambiar de tonalidad',
    content: 'G–D–Em–C; F–C–Dm–B♭',
    goal: 'Reproducir la estructura I–V–vi–IV en Sol mayor y Fa mayor.',
    progressions: PROGRESSION_KEYS,
  },
  {
    title: 'Transposición',
    content: 'D–A–Bm–G; B♭–F–Gm–E♭; Em–A–D',
    goal: 'Trasladar progresiones conocidas a otras tonalidades manteniendo sus grados.',
    progressions: PROGRESSION_TRANSPOSE,
  },
  {
    title: 'Musicalidad',
    content: 'C–Am–F–G; Am–Dm–E–Am; progresiones anteriores',
    goal: 'Practicar distintas relaciones armónicas de cuatro acordes en tonalidades mayores y menores.',
    progressions: STAGE4_MUSICALITY,
  },
  {
    title: 'Desafío final',
    content: 'Progresiones completas en distintas tonalidades',
    goal: 'Consolidar las progresiones y transposiciones aprendidas.',
    progressions: STAGE4_FINAL,
  },
];

export const LEVELS = [
  ...buildLevels(STAGES[0], STAGE_1_DEFS),
  ...buildLevels(STAGES[1], STAGE_2_DEFS),
  ...buildLevels(STAGES[2], STAGE_3_DEFS),
  ...buildLevels(STAGES[3], STAGE_4_DEFS),
];

export const getLevel = (id) => LEVELS[id - 1];

export const levelChords = (level) => [
  ...new Set([...(level.chords ?? []), ...(level.progressions ?? []).flat()]),
];
