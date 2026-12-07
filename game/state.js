// The Last Light of Gull Rock — game state: scenes, hotspots, items, flags.
// One clear job: hold what the world is, so the other files can draw it and act on it.

export const DAWN_SECONDS = 300; // five stormy minutes before the Meridian reaches the rocks

export const ITEMS = {
  oilcan: { id: 'oilcan', name: 'Oil Can', icon: '🛢️', blurb: 'Brass oil can, half full of lamp oil.' },
  flint: { id: 'flint', name: 'Flint Striker', icon: '🔥', blurb: 'A flint striker, struck a thousand times.' },
  key: { id: 'key', name: 'Brass Key', icon: '🗝️', blurb: 'A heavy brass key, warm from the hook.' },
};

export function freshState() {
  return {
    screen: 'title', // title | play | won | lost
    scene: 'cottage',
    timeLeft: DAWN_SECONDS,
    inventory: [], // item ids, in pickup order
    selected: null, // selected inventory item id, or null
    flags: {
      oilTaken: false,
      flintTaken: false,
      keyTaken: false,
      drawerOpen: false,
      gullMet: false,
      gullHinted: false,
      hatchOpen: false,
      reservoirFilled: false,
      lampLit: false,
      shipWarned: false,
    },
    mara: { x: 640, y: 560, targetX: 640, facing: 1, walking: false, bob: 0 },
    dialogue: null, // { speaker, text }
    dialogueUntil: 0,
    lastActionAt: 0,
  };
}

// Hotspots: x, y, radius, label, verb. Each scene lists its own.
export const SCENES = {
  cottage: {
    name: "Keeper's Cottage",
    exits: [{ to: 'cliff', x: 1180, y: 430, r: 70, label: 'To the cliff path', verb: 'walk' }],
    spots: [
      { id: 'oilcan', x: 330, y: 470, r: 56, label: 'Brass oil can', verb: 'take' },
      { id: 'drawer', x: 830, y: 470, r: 62, label: 'Old drawer', verb: 'open' },
      { id: 'window', x: 640, y: 260, r: 70, label: 'Storm window', verb: 'look' },
      { id: 'stove', x: 150, y: 520, r: 60, label: 'Cold stove', verb: 'look' },
    ],
  },
  cliff: {
    name: 'Cliff Path',
    exits: [
      { to: 'cottage', x: 100, y: 430, r: 70, label: 'Back to the cottage', verb: 'walk' },
      { to: 'lamp', x: 1180, y: 400, r: 70, label: 'Up to the lamp room', verb: 'walk' },
    ],
    spots: [
      { id: 'gull', x: 560, y: 300, r: 66, label: 'Captain Beak, the gull', verb: 'talk' },
      { id: 'keyhook', x: 880, y: 330, r: 56, label: 'Brass key on a hook', verb: 'take' },
      { id: 'sea', x: 640, y: 620, r: 80, label: 'The black sea', verb: 'look' },
    ],
  },
  lamp: {
    name: 'Lamp Room',
    exits: [{ to: 'cliff', x: 100, y: 430, r: 70, label: 'Down to the cliff path', verb: 'walk' }],
    spots: [
      { id: 'lamp', x: 640, y: 330, r: 90, label: 'The great lamp', verb: 'look' },
      { id: 'reservoir', x: 430, y: 520, r: 62, label: 'Oil reservoir', verb: 'use' },
      { id: 'hatch', x: 870, y: 520, r: 62, label: 'Iron hatch', verb: 'open' },
      { id: 'logbook', x: 1060, y: 560, r: 54, label: "Keeper's logbook", verb: 'read' },
    ],
  },
};

export function allHotspots(state) {
  const scene = SCENES[state.scene];
  return [...scene.spots, ...scene.exits];
}

export function hotspotAt(state, x, y) {
  for (const h of allHotspots(state)) {
    const dx = x - h.x, dy = y - h.y;
    if (dx * dx + dy * dy <= h.r * h.r) return h;
  }
  return null;
}
