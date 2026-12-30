function shuffle(items, random) {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Every item comes out once per round, so the distribution stays balanced.
function createBag(items, random, fits) {
  let bag = [];
  return (previous) => {
    if (!bag.length) bag = shuffle(items, random);
    let index = bag.findIndex((item) => fits(item, previous));
    if (index < 0) {
      bag.push(...shuffle(items, random));
      index = Math.max(0, bag.findIndex((item) => fits(item, previous)));
    }
    return bag.splice(index, 1)[0];
  };
}

// Introduction of new chords: show it, repeat it, then interleave it with known ones.
function buildScript(level, random) {
  if (level.introduceProgressions) {
    return level.progressions.flatMap((steps) => [steps, steps]);
  }

  const fresh = level.newChords ?? [];
  if (!fresh.length) return [];

  const known = shuffle(level.chords.filter((id) => !fresh.includes(id)), random);
  const script = known.slice(0, 2).map((id) => [id]);
  let turn = 0;
  const nextKnown = () => known[turn++ % known.length];

  for (const id of fresh) {
    script.push([id], [id]);
    if (known.length) script.push([nextKnown()], [id], [nextKnown()], [id]);
    known.push(id);
  }
  return script;
}

export function createSequencer(level, random = Math.random) {
  const script = buildScript(level, random);
  const items = [
    ...(level.chords ?? []).map((id) => [id]),
    ...(level.progressions ?? []),
  ];
  const draw = createBag(items, random, (item, previous) => item[0] !== previous?.at(-1));
  let previous = null;

  return {
    next() {
      previous = script.shift() ?? draw(previous);
      return [...previous];
    },
  };
}
