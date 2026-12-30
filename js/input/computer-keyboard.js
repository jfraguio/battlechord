import { KEYBOARD_VELOCITY } from '../config.js';

// Physical key positions (KeyboardEvent.code), independent of the keyboard layout.
export const KEY_MAP = Object.freeze({
  KeyZ: 60, KeyS: 61, KeyX: 62, KeyD: 63, KeyC: 64, KeyV: 65,
  KeyG: 66, KeyB: 67, KeyH: 68, KeyN: 69, KeyJ: 70, KeyM: 71,
  KeyQ: 72, Digit2: 73, KeyW: 74, Digit3: 75, KeyE: 76, KeyR: 77,
  Digit5: 78, KeyT: 79, Digit6: 80, KeyY: 81, Digit7: 82, KeyU: 83,
});

export const isKeyboardSource = (source) => source.startsWith('key:');

export function attachComputerKeyboard(target, tracker, { onDetected } = {}) {
  target.addEventListener('keydown', (event) => {
    if (event.code) onDetected?.();
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const note = KEY_MAP[event.code];
    if (note === undefined) return;
    event.preventDefault();
    if (event.repeat) return;
    tracker.press(`key:${event.code}`, note, KEYBOARD_VELOCITY, event.timeStamp);
  });

  target.addEventListener('keyup', (event) => {
    // macOS swallows the keyup of other keys while ⌘ is held.
    if (event.key === 'Meta') {
      tracker.releaseWhere(isKeyboardSource, event.timeStamp);
      return;
    }
    const note = KEY_MAP[event.code];
    if (note !== undefined) tracker.release(`key:${event.code}`, note, event.timeStamp);
  });
}
