// The Last Light of Gull Rock — dialogue: every spoken line, and the gull who remembers.
// One clear job: turn a hotspot or item-use into words on screen.

import { ITEMS } from './state.js';

export const LINES = {
  intro: { speaker: 'Mara', text: 'The lamp is dark, the storm is up, and the Meridian is sailing straight for Gull Rock. I have until dawn.' },
  oilcanTake: { speaker: 'Mara', text: 'The brass oil can — half full. Lamp oil, and I will need every drop of it.' },
  drawerClosed: { speaker: 'Mara', text: 'An old drawer. Something rattles inside when I shake it.' },
  drawerOpen: { speaker: 'Mara', text: 'There! The flint striker, tucked under a folded chart. Old reliable.' },
  drawerEmpty: { speaker: 'Mara', text: 'Nothing left in the drawer but dust and a dead moth.' },
  windowLook: { speaker: 'Mara', text: 'Through the rain I can see her — the Meridian, lanterns lit, heading for the rocks.' },
  stoveLook: { speaker: 'Mara', text: 'The stove is cold. No time for tea tonight. The lamp comes first.' },
  gullFirst: { speaker: 'Captain Beak', text: 'Caw! The lamp is dark, keeper! The big ship will kiss the rocks if you dawdle. The hatch sticks — oil the hinges, girl!' },
  gullAgain: { speaker: 'Captain Beak', text: 'Caw! Oil first, then the hatch, then the flint. Even a gull knows the order. Hurry!' },
  gullAfterKey: { speaker: 'Captain Beak', text: 'Caw! You have the key? Then stop chatting with a bird and light that lamp!' },
  keyTake: { speaker: 'Mara', text: 'The brass key, off its hook. It fits the iron hatch in the lamp room — it must.' },
  seaLook: { speaker: 'Mara', text: 'The sea is black glass tonight. Somewhere out there, the Meridian is running out of sea.' },
  lampDark: { speaker: 'Mara', text: 'The great lamp, cold and dark. It needs oil in its reservoir, and then a spark.' },
  lampOilNeeded: { speaker: 'Mara', text: 'No spark will catch in a dry lamp. Fill the reservoir first.' },
  lampLit: { speaker: 'Mara', text: 'Light! Oh, light! The beam is sweeping the sea — the Meridian is turning away!' },
  reservoirEmpty: { speaker: 'Mara', text: 'The reservoir is dry as bone. The oil can will fix that.' },
  reservoirFilled: { speaker: 'Mara', text: 'Oil glugs into the reservoir. Full. Now — a spark.' },
  reservoirFull: { speaker: 'Mara', text: 'The reservoir is full. Time for the flint.' },
  hatchLocked: { speaker: 'Mara', text: 'The iron hatch is locked fast, rusted shut. The brass key should open it.' },
  hatchOpen: { speaker: 'Mara', text: 'The hatch swings open with a groan. The wick is trimmed and waiting.' },
  hatchAlready: { speaker: 'Mara', text: 'The hatch is open. The wick is ready for the flame.' },
  logbook: { speaker: 'Mara', text: '"Rule the first," my grandmother wrote, "a keeper lights the lamp before she lights her own hearth."' },
  wrongItem: { speaker: 'Mara', text: 'That will not help here. Think, Mara — what does this truly need?' },
  needOilFirst: { speaker: 'Mara', text: 'The flint is ready, but the lamp is dry. Oil first, spark second.' },
  flintNoLamp: { speaker: 'Mara', text: 'A spark here would only light the rain. The lamp is where the flame belongs.' },
  keyNoHatch: { speaker: 'Mara', text: 'The key turns nothing here. It belongs to the iron hatch in the lamp room.' },
  oilNoReservoir: { speaker: 'Mara', text: 'Pouring oil here would only waste it. The reservoir is in the lamp room.' },
  dawnWarning: { speaker: 'Mara', text: 'Half the night is gone! The Meridian draws closer with every wave!' },
  won: { speaker: 'Mara', text: 'The beam sweeps the storm, and the Meridian turns for open sea. Gull Rock keeps its light — and its keeper.' },
  lost: { speaker: 'Mara', text: 'The rocks... too late. The Meridian is gone, and the lamp never woke. Dawn finds a dark tower.' },
};

export function say(state, line) {
  state.dialogue = line;
  state.dialogueUntil = performance.now() + 6500;
}

export function itemName(id) {
  return ITEMS[id] ? ITEMS[id].name : id;
}

// Resolve what happens when the player clicks a hotspot, with or without a selected item.
// Returns the dialogue line to speak (or null) and mutates state.
export function useHotspot(state, spot) {
  const f = state.flags;
  const used = state.selected;
  state.selected = null;

  if (spot.to) {
    state.scene = spot.to;
    state.mara.x = spot.to === 'cottage' ? 1150 : 110;
    state.mara.targetX = state.mara.x;
    return null;
  }

  switch (spot.id) {
    case 'oilcan':
      if (f.oilTaken) return LINES.oilNoReservoir;
      f.oilTaken = true;
      state.inventory.push('oilcan');
      return LINES.oilcanTake;
    case 'drawer':
      if (!f.drawerOpen) {
        f.drawerOpen = true;
        return LINES.drawerClosed;
      }
      if (!f.flintTaken) {
        f.flintTaken = true;
        state.inventory.push('flint');
        return LINES.drawerOpen;
      }
      return LINES.drawerEmpty;
    case 'window': return LINES.windowLook;
    case 'stove': return LINES.stoveLook;
    case 'gull':
      if (!f.gullMet) { f.gullMet = true; return LINES.gullFirst; }
      if (f.keyTaken) return LINES.gullAfterKey;
      if (!f.gullHinted) { f.gullHinted = true; return LINES.gullAgain; }
      return LINES.gullAgain;
    case 'keyhook':
      if (f.keyTaken) return LINES.keyNoHatch;
      f.keyTaken = true;
      state.inventory.push('key');
      return LINES.keyTake;
    case 'sea': return LINES.seaLook;
    case 'lamp':
      if (f.lampLit) return LINES.lampLit;
      if (used === 'flint') {
        if (!f.reservoirFilled) return LINES.needOilFirst;
        f.lampLit = true;
        return LINES.lampLit;
      }
      if (used) return LINES.wrongItem;
      return f.reservoirFilled ? LINES.lampOilNeeded : LINES.lampDark;
    case 'reservoir':
      if (used === 'oilcan') {
        if (f.reservoirFilled) return LINES.reservoirFull;
        f.reservoirFilled = true;
        return LINES.reservoirFilled;
      }
      if (used) return LINES.wrongItem;
      return f.reservoirFilled ? LINES.reservoirFull : LINES.reservoirEmpty;
    case 'hatch':
      if (used === 'key') {
        if (f.hatchOpen) return LINES.hatchAlready;
        f.hatchOpen = true;
        return LINES.hatchOpen;
      }
      if (used) return LINES.wrongItem;
      return f.hatchOpen ? LINES.hatchAlready : LINES.hatchLocked;
    case 'logbook': return LINES.logbook;
    default: return null;
  }
}
