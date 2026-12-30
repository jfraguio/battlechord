export function parseMidiMessage(data) {
  const [status, first, second] = data;
  const command = status & 0xf0;
  if (command === 0x90 && second > 0) return { type: 'on', note: first, velocity: second };
  if (command === 0x80 || command === 0x90) return { type: 'off', note: first };
  if (command === 0xb0 && (first === 120 || first === 123)) return { type: 'panic' };
  return null;
}

export function createMidi({ tracker, onChange, onDisconnect }) {
  const supported = typeof navigator !== 'undefined' && 'requestMIDIAccess' in navigator;
  const secure = globalThis.isSecureContext !== false;
  let access = null;
  let status = !secure ? 'insecure' : supported ? 'idle' : 'unsupported';
  let selected = 'all';
  let listening = new Set();

  const inputs = () =>
    access ? [...access.inputs.values()].filter((input) => input.state !== 'disconnected') : [];

  const activeInputs = () => {
    const all = inputs();
    const chosen = all.filter((input) => input.id === selected);
    return chosen.length ? chosen : all;
  };

  function handle(source, event) {
    const message = parseMidiMessage(event.data);
    if (!message) return;
    const time = event.timeStamp || performance.now();
    if (message.type === 'on') tracker.press(source, message.note, message.velocity, time);
    else if (message.type === 'off') tracker.release(source, message.note, time);
    else tracker.releaseWhere((id) => id === source, time);
  }

  function refresh() {
    const active = activeInputs();
    const ids = new Set(active.map((input) => input.id));
    const lost = [...listening].filter((id) => !ids.has(id));
    const unplugged = lost.some((id) => !inputs().some((input) => input.id === id));
    listening = ids;
    status = ids.size ? 'ready' : 'no-devices';
    // Pause first, so that releasing the orphaned notes cannot complete a chord.
    if (unplugged) onDisconnect?.();
    for (const id of lost) {
      tracker.releaseWhere((source) => source === `midi:${id}`, performance.now());
      const port = access.inputs.get(id);
      if (port) port.onmidimessage = null;
    }
    for (const input of active) {
      input.onmidimessage = (event) => handle(`midi:${input.id}`, event);
    }
    onChange?.();
  }

  return {
    get status() { return status; },
    get selected() { return selected; },
    get ready() { return status === 'ready'; },
    devices: () => inputs().map((input) => ({ id: input.id, name: input.name || 'Dispositivo MIDI' })),
    activeNames: () => activeInputs().map((input) => input.name || 'Dispositivo MIDI'),

    select(id) {
      selected = id;
      if (access) refresh();
    },

    async connect() {
      if (!supported || !secure) return status;
      if (access) {
        refresh();
        return status;
      }
      status = 'requesting';
      onChange?.();
      try {
        access = await navigator.requestMIDIAccess({ sysex: false });
        access.onstatechange = refresh;
        refresh();
      } catch {
        status = 'denied';
        onChange?.();
      }
      return status;
    },

    // Reconnects without prompting when the user already granted access on an earlier visit.
    async restore() {
      try {
        const permission = await navigator.permissions.query({ name: 'midi' });
        if (permission.state === 'granted') await this.connect();
      } catch {
        // The Permissions API does not know about MIDI in every browser.
      }
    },
  };
}
