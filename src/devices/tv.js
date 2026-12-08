import { createCecDevice } from './cecDevice.js';

// The TV: power, and the navigation keys of its remote.
export const tv = createCecDevice({
  key: 'tv',
  role: 'tv',
  platformId: 'tv',
  name: 'TV',
  buttons: { menu: 'menu', exit: 'exit' },
  buttonNames: { menu: 'Menu', exit: 'Exit' },
});
