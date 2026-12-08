// -----------------------------------------------------------------------------
// Dashboard widgets: the integration puts its own content on the dashboard.
// The manifest `widgets` field declares the identity (key, label, icon); at
// runtime `get` returns a declarative content the core renders, and `action`
// handles the taps on the `button` components.
// -----------------------------------------------------------------------------

import { createLogger, DEVICE_FEATURE_CATEGORIES } from '@gladysassistant/integration-sdk';
import { sendKey, setPower } from './cec.js';
import { MESSAGES } from './messages.js';
import { audioSystem } from './devices/audioSystem.js';
import { tv } from './devices/tv.js';

const logger = createLogger({ name: 'widgets' });

// Widget key, as declared in the manifest `widgets` field.
export const CEC_REMOTE_WIDGET = 'cec_remote';

// Keys of the `button` actions of the content: dispatched to a CEC command.
const ACTIONS = {
  tv_on: (config) => setPower(config, 'tv', true),
  tv_off: (config) => setPower(config, 'tv', false),
  volume_up: (config) => sendKey(config, 'audio', 'volume_up'),
  volume_down: (config) => sendKey(config, 'audio', 'volume_down'),
};

// A live tile references a feature by its external_id, read from the
// discovery payload itself so the widget and the device never disagree.
function powerFeatureId(gladys, config, blueprint) {
  const device = blueprint.buildDevice(gladys, config);
  return device.features.find((f) => f.category === DEVICE_FEATURE_CATEGORIES.SWITCH).external_id;
}

const button = (key, icon, label, style = 'secondary') => ({
  type: 'button',
  label,
  icon,
  style,
  action: { key },
});

export const WIDGETS = {
  [CEC_REMOTE_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${CEC_REMOTE_WIDGET}`);
      return {
        // Everything is live or static: the TTL is just a safety net.
        ttl_seconds: 300,
        components: [
          {
            type: 'value',
            label: { en: 'TV', fr: 'Téléviseur', de: 'Fernseher', es: 'Televisor' },
            icon: 'tv',
            device_feature: powerFeatureId(gladys, config, tv),
          },
          {
            type: 'value',
            label: {
              en: 'Audio system',
              fr: 'Système audio',
              de: 'Audiosystem',
              es: 'Sistema de audio',
            },
            icon: 'speaker',
            device_feature: powerFeatureId(gladys, config, audioSystem),
          },
          button(
            'tv_on',
            'power',
            { en: 'Turn the TV on', fr: 'Allumer la TV', de: 'Fernseher an', es: 'Encender la TV' },
            'primary',
          ),
          button('tv_off', 'power', {
            en: 'TV standby',
            fr: 'Veille de la TV',
            de: 'Fernseher Standby',
            es: 'TV en espera',
          }),
          button('volume_up', 'volume-2', {
            en: 'Volume up',
            fr: 'Volume +',
            de: 'Lauter',
            es: 'Subir volumen',
          }),
          button('volume_down', 'volume-1', {
            en: 'Volume down',
            fr: 'Volume -',
            de: 'Leiser',
            es: 'Bajar volumen',
          }),
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${CEC_REMOTE_WIDGET}.${actionKey}`);
      const run = ACTIONS[actionKey];
      if (!run) {
        // Throwing acks the action as failed: the message reaches the user.
        throw new Error(`Unknown widget action: ${actionKey}`);
      }
      await run(config);
      return MESSAGES.done;
    },
  },
};
