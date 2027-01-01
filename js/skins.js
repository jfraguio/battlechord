import classic from './audio/patches/classic.js';
import dirty from './audio/patches/dirty.js';
import synthwaveArcade from './audio/patches/synthwave-arcade.js';
import techno from './audio/patches/techno.js';

// Ids are persisted in the save data: keep them stable.
export const SKINS = [
  { id: 'dirty', name: 'Dirty', sound: dirty },
  { id: 'techno', name: 'Techno', sound: techno },
  { id: 'synthwave-arcade', name: 'Synthwave arcade', sound: synthwaveArcade },
  { id: 'classic', name: 'Classic', sound: classic },
];

export const getSkin = (id) => SKINS.find((skin) => skin.id === id) ?? SKINS[0];
