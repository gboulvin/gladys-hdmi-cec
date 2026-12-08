// -----------------------------------------------------------------------------
// Shared factory of the CEC device blueprints (TV, audio system).
//
// Each device exposes its power as a switch (read by polling, commanded by the
// user) and remote-control buttons. A change of power seen by a poll fires the
// `power_changed` scene trigger.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { POWER, readPower, sendKey, setPower } from '../cec.js';

const logger = createLogger({ name: 'cec-device' });

// Scene trigger key, as declared in the manifest. Keys are forever.
export const POWER_CHANGED_TRIGGER = 'power_changed';

// Last power state seen per device, to fire the trigger on a CHANGE only.
const lastPower = new Map();

/** Forget the remembered power states (tests). */
export function resetPowerMemory() {
  lastPower.clear();
}

const POWER_FEATURE = 'power';

/**
 * @param {object} spec
 * @param {string} spec.key        blueprint key, also the external id type
 * @param {string} spec.role       'tv' | 'audio' (address in the config)
 * @param {string} spec.platformId stable id (never the logical address: the user can change it)
 * @param {string} spec.name       device name
 * @param {Record<string,string>} [spec.buttons] feature key -> CEC key name
 * @param {Record<string,string>} [spec.buttonNames] feature key -> feature name
 */
export function createCecDevice({ key, role, platformId, name, buttons = {}, buttonNames = {} }) {
  const idsOf = (gladys) => gladys.externalIds(key, platformId);

  return {
    key,
    role,
    sceneTriggers: [POWER_CHANGED_TRIGGER],

    deviceExternalId(gladys) {
      return idsOf(gladys).device;
    },

    buildDevice(gladys) {
      const ids = idsOf(gladys);
      return {
        name,
        external_id: ids.device,
        // Gladys reads the power once a minute; the poller applies the
        // interval chosen in the config.
        poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
        should_poll: true,
        features: [
          {
            name: 'Power',
            external_id: ids.feature(POWER_FEATURE),
            category: DEVICE_FEATURE_CATEGORIES.SWITCH,
            type: DEVICE_FEATURE_TYPES.SWITCH.BINARY,
            min: 0,
            max: 1,
            read_only: false,
            has_feedback: true,
            keep_history: true,
          },
          ...Object.keys(buttons).map((buttonKey) => ({
            name: buttonNames[buttonKey],
            external_id: ids.feature(buttonKey),
            category: DEVICE_FEATURE_CATEGORIES.BUTTON,
            type: DEVICE_FEATURE_TYPES.BUTTON.CLICK,
            min: 0,
            max: 1,
            read_only: false,
            has_feedback: false,
            keep_history: false,
          })),
        ],
      };
    },

    // Read the power status, publish it, and fire `power_changed` when it
    // differs from the previous read (never on the first one).
    async onPoll(gladys, config) {
      const ids = idsOf(gladys);
      const status = await readPower(config, role);
      if (status === POWER.UNKNOWN) {
        // Waking up, or no answer: keep the last known state.
        logger.debug(`${key}: power status unknown`);
        return;
      }
      await gladys.publishState(ids.feature(POWER_FEATURE), status === POWER.ON ? 1 : 0);
      const previous = lastPower.get(ids.device);
      lastPower.set(ids.device, status);
      if (previous !== undefined && previous !== status) {
        await gladys.publishSceneEvent(POWER_CHANGED_TRIGGER, {
          device: ids.device,
          state: status,
        });
      }
    },

    async onSetValue(gladys, { feature, value, config }) {
      const ids = idsOf(gladys);
      if (feature.external_id === ids.feature(POWER_FEATURE)) {
        const on = value === 1;
        await setPower(config, role, on);
        // Remember it silently: a command the user sent is not a change to
        // announce (and a scene must not trigger itself).
        lastPower.set(ids.device, on ? POWER.ON : POWER.STANDBY);
        await gladys.publishState(feature.external_id, on ? 1 : 0);
        return;
      }
      const buttonKey = Object.keys(buttons).find((k) => feature.external_id === ids.feature(k));
      if (buttonKey === undefined) {
        throw new Error(`Unknown feature ${feature.external_id}`);
      }
      await sendKey(config, role, buttons[buttonKey]);
    },
  };
}
