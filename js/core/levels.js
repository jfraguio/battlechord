const ALL = ['C', 'F', 'G', 'Am', 'Dm', 'Em'];

const LOOP_PAIRS = [
  ['C', 'F'], ['Am', 'F'], ['C', 'G'], ['F', 'G'], ['G', 'Am'],
  ['Am', 'Dm'], ['Dm', 'G'], ['Em', 'Am'], ['C', 'Am'], ['F', 'C'],
];

const VARIED_PAIRS = [
  ...LOOP_PAIRS,
  ['G', 'C'], ['G', 'Em'], ['Em', 'F'], ['F', 'Dm'], ['Am', 'Em'],
  ['C', 'Em'], ['Dm', 'C'], ['F', 'Am'], ['Em', 'G'], ['Am', 'G'],
];

const BASE_TRIOS = [
  ['C', 'F', 'G'], ['Am', 'F', 'C'], ['C', 'G', 'Am'],
  ['F', 'G', 'C'], ['Dm', 'G', 'C'], ['Am', 'Dm', 'G'],
];

const VARIED_TRIOS = [
  ...BASE_TRIOS,
  ['C', 'Am', 'F'], ['C', 'Em', 'F'], ['Am', 'Em', 'F'], ['G', 'Am', 'F'],
  ['F', 'Dm', 'C'], ['C', 'F', 'Am'], ['Em', 'Am', 'Dm'], ['G', 'Em', 'Am'],
];

export const LEVELS = [
  {
    id: 1,
    title: 'Primeros acordes',
    goal: 'Entender el juego y las triadas mayores.',
    tip: 'Mantén pulsadas a la vez las teclas resaltadas; puedes ponerlas una a una. Cada acierto suma tiempo, y si coincide con el metrónomo suma algo más.',
    chords: ['C', 'F'],
    newChords: ['C', 'F'],
    initialReserve: 30,
  },
  {
    id: 2,
    title: 'Tres mayores',
    goal: 'Cambiar entre tres acordes mayores.',
    tip: 'Llega Sol mayor. Mueve la mano entera manteniendo la misma forma.',
    chords: ['C', 'F', 'G'],
    newChords: ['G'],
  },
  {
    id: 3,
    title: 'El primer menor',
    goal: 'Introducir el acorde menor.',
    tip: 'La «m» significa menor: Am es La menor. Suena más melancólico que un acorde mayor.',
    chords: ['C', 'F', 'G', 'Am'],
    newChords: ['Am'],
  },
  {
    id: 4,
    title: 'Mayores y menores',
    goal: 'Alternar mayores y menores de do mayor.',
    tip: 'Dos menores más: Dm (Re menor) y Em (Mi menor). La tonalidad de do mayor reúne acordes mayores y menores.',
    chords: ALL,
    newChords: ['Dm', 'Em'],
  },
  {
    id: 5,
    title: 'Soltura',
    goal: 'Reforzar y ganar soltura.',
    tip: 'Sin acordes nuevos: los seis mezclados.',
    chords: ALL,
  },
  {
    id: 6,
    title: 'Parejas',
    goal: 'Completar secuencias de dos acordes.',
    tip: 'Toca los acordes en orden, uno detrás de otro. Completar la secuencia da un combo y tiempo extra.',
    progressions: LOOP_PAIRS,
    introduceProgressions: true,
  },
  {
    id: 7,
    title: 'Transiciones',
    goal: 'Mejorar transiciones.',
    tip: 'Parejas variadas. Mira el segundo acorde antes de soltar el primero.',
    progressions: VARIED_PAIRS,
  },
  {
    id: 8,
    title: 'Tríos',
    goal: 'Tocar progresiones de tres acordes.',
    tip: 'Progresiones de tres acordes encadenados: C–F–G, Am–F–C y más variaciones.',
    progressions: BASE_TRIOS,
    introduceProgressions: true,
  },
  {
    id: 9,
    title: 'Fluidez',
    goal: 'Ganar fluidez con progresiones conocidas.',
    tip: 'Tríos variados con alguna pareja de repaso.',
    progressions: [...VARIED_TRIOS, ...LOOP_PAIRS],
  },
  {
    id: 10,
    title: 'Desafío final',
    goal: 'Superar un desafío final equilibrado.',
    tip: 'Acordes sueltos, parejas y tríos. Todo lo que has aprendido.',
    chords: ALL,
    progressions: [...VARIED_PAIRS, ...VARIED_TRIOS],
  },
];

export const getLevel = (id) => LEVELS[id - 1];

export const levelChords = (level) => [
  ...new Set([...(level.chords ?? []), ...(level.progressions ?? []).flat()]),
];
