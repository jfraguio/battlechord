import brutalista from './audio/patches/brutalista.js';
import cyberpunk from './audio/patches/cyberpunk.js';
import espacial from './audio/patches/espacial.js';
import industrialTechno from './audio/patches/industrial-techno.js';
import oldSchool from './audio/patches/old-school.js';
import synthwaveArcade from './audio/patches/synthwave-arcade.js';

// Ids are persisted in the save data: keep them stable.
export const SKINS = [
  { id: 'old-school', name: 'Old school', sound: oldSchool },
  { id: 'industrial-techno', name: 'Industrial techno', sound: industrialTechno },
  { id: 'synthwave-arcade', name: 'Synthwave arcade', sound: synthwaveArcade },
  { id: 'espacial', name: 'Espacial', sound: espacial },
  { id: 'cyberpunk', name: 'Cyberpunk', sound: cyberpunk },
  { id: 'brutalista', name: 'Brutalista', sound: brutalista },
];

export const getSkin = (id) => SKINS.find((skin) => skin.id === id) ?? SKINS[0];
