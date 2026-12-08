import { createCecDevice } from './cecDevice.js';

// The amplifier / soundbar: power, volume and mute keys.
export const audioSystem = createCecDevice({
  key: 'audio-system',
  role: 'audio',
  platformId: 'audio-system',
  name: 'Audio system',
  buttons: { volume_up: 'volume_up', volume_down: 'volume_down', mute: 'mute' },
  buttonNames: { volume_up: 'Volume up', volume_down: 'Volume down', mute: 'Mute' },
});
