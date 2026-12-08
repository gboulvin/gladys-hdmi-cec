// -----------------------------------------------------------------------------
// Device registry.
//
// Add or remove device types here. Each device lives in its own file and
// exposes the same shape:
//   - key                        : short identifier (used in logs)
//   - deviceExternalId(gladys)   : the device external_id (for dispatch)
//   - buildDevice(gladys, config): the discovery payload sent to Gladys. Every
//     feature carries `name`, `min`, `max`, `read_only` and `has_feedback`,
//     even a text or image one (min: 0, max: 0): see cecDevice.js
//   - onPoll(gladys, config)      (optional): periodic read, for a device
//     published with a `poll_frequency` (see createPoller below)
//   - onSetValue(gladys, {...})   (optional): run a user command
//   - actions                     (optional): manifest action handlers, keyed
//     by the action `key` declared in gladys-assistant-integration.json
//   - sceneTriggers               (optional): keys of the manifest
//     `scene_triggers` the device fires with `gladys.publishSceneEvent`
// -----------------------------------------------------------------------------

import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { POWER, readPower } from '../cec.js';
import { MESSAGES } from '../messages.js';
import { tv } from './tv.js';
import { audioSystem } from './audioSystem.js';

export const DEVICE_BLUEPRINTS = [tv, audioSystem];

// Every scene trigger key the devices fire: each one must be declared in the
// manifest `scene_triggers` field, or the core answers 404 (see the tests).
export const SCENE_TRIGGER_KEYS = [
  ...new Set(DEVICE_BLUEPRINTS.flatMap((bp) => bp.sceneTriggers ?? [])),
];

/**
 * Build the discovery payload for Gladys (all devices).
 */
export function buildDiscoveredDevices(gladys, config) {
  return DEVICE_BLUEPRINTS.map((bp) => bp.buildDevice(gladys, config));
}

/**
 * Find the blueprint that owns a given device, from its external_id
 * (used to route onPoll / onSetValue to the right device).
 */
export function findBlueprintByDevice(gladys, device) {
  return DEVICE_BLUEPRINTS.find((bp) => bp.deviceExternalId(gladys) === device.external_id);
}

// Gladys' poll ticks drift by a few milliseconds: a read due within the next
// half-minute runs now, so a 300 s interval does not slip to 360 s.
const POLL_TOLERANCE_MS = DEVICE_POLL_FREQUENCIES.EVERY_MINUTES / 2;

/**
 * Create the `onPoll` dispatcher: route the poll to the owner blueprint, at
 * the refresh interval the user chose (`poll_frequency` config, in seconds).
 * Gladys polls at most once a minute; slower intervals skip the polls in
 * between. Resolves `true` when the device was read, `false` when skipped. A
 * read that throws is retried at the next poll.
 */
export function createPoller() {
  const lastReads = new Map();
  return async function pollDevice(gladys, device, config) {
    const blueprint = findBlueprintByDevice(gladys, device);
    if (!blueprint || typeof blueprint.onPoll !== 'function') {
      return false;
    }
    const now = Date.now();
    const lastRead = lastReads.get(device.external_id);
    if (
      lastRead !== undefined &&
      now - lastRead < config.poll_frequency * 1000 - POLL_TOLERANCE_MS
    ) {
      return false;
    }
    await blueprint.onPoll(gladys, config);
    lastReads.set(device.external_id, now);
    return true;
  };
}

/**
 * Handler of the `test_cec` manifest action: ask the TV for its power status
 * and say whether the bus answered.
 */
export async function testCec(config) {
  try {
    const status = await readPower(config, 'tv');
    return status === POWER.UNKNOWN ? MESSAGES.cecNoAnswer : MESSAGES.cecOk;
  } catch {
    return MESSAGES.cecUnavailable;
  }
}
