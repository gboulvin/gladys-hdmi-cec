// -----------------------------------------------------------------------------
// Scene actions: operations a scene author places in a scene. Each one is
// declared in the manifest `scene_actions` (key, fields, outputs) and handled
// here by the same key; index.js registers them with `gladys.onSceneAction`.
//
// The triggers are the other direction: the devices fire `power_changed`
// (src/devices/cecDevice.js). A scene action never fires a scene event.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';
import { selectSource, sendKey, setPower } from './cec.js';
import { findBlueprintByDevice } from './devices/index.js';

const logger = createLogger({ name: 'scenes' });

// A device that is not ours (or deleted) is reported through the output, not
// by a failure: the scene author gates the following actions on it.
function roleOf(gladys, externalId) {
  return findBlueprintByDevice(gladys, { external_id: externalId })?.role;
}

export const SCENE_ACTIONS = {
  async send_key(gladys, { fields, config }) {
    logger.info(`Scene action send_key <- ${fields.device} ${fields.key}`);
    const role = roleOf(gladys, fields.device);
    if (!role) return { sent: false };
    await sendKey(config, role, fields.key);
    return { sent: true };
  },

  async set_power(gladys, { fields, config }) {
    logger.info(`Scene action set_power <- ${fields.device} ${fields.state}`);
    const role = roleOf(gladys, fields.device);
    if (!role) return { sent: false };
    await setPower(config, role, fields.state === 'on');
    return { sent: true };
  },

  async select_source(gladys, { fields, config }) {
    logger.info(`Scene action select_source <- HDMI ${fields.port}`);
    await selectSource(config, String(fields.port));
    return { sent: true };
  },
};
