import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { DEVICE_BLUEPRINTS } from '../src/devices/index.js';
import { KEYS, SOURCES, setExecutor } from '../src/cec.js';
import { SCENE_ACTIONS } from '../src/scenes.js';
import { normalizeConfig } from '../src/config.js';
import { fakeBus } from './helpers.js';

const manifest = JSON.parse(
  await readFile(new URL('../gladys-assistant-integration.json', import.meta.url), 'utf8'),
);
const config = normalizeConfig();
const gladys = createFakeGladys();
const declaration = (list, key) => manifest[list].find((entry) => entry.key === key);
const optionValues = (field) => field.options.map((option) => option.value);
const [tv, audio] = DEVICE_BLUEPRINTS.map((bp) => bp.deviceExternalId(gladys));

afterEach(() => setExecutor());

test('send_key presses the key on the chosen device', async () => {
  const sent = fakeBus();
  const outputs = await SCENE_ACTIONS.send_key(gladys, {
    fields: { device: audio, key: 'volume_down' },
    config,
  });
  assert.deepEqual(outputs, { sent: true });
  assert.deepEqual(sent, [['tx 15:44:42', 'tx 15:45']]);
});

test('set_power turns the device on or to standby', async () => {
  const sent = fakeBus();
  await SCENE_ACTIONS.set_power(gladys, { fields: { device: tv, state: 'on' }, config });
  await SCENE_ACTIONS.set_power(gladys, { fields: { device: tv, state: 'standby' }, config });
  assert.deepEqual(sent, [['on 0'], ['standby 0']]);
});

test('select_source switches the HDMI input', async () => {
  const sent = fakeBus();
  const outputs = await SCENE_ACTIONS.select_source(gladys, { fields: { port: '3' }, config });
  assert.deepEqual(outputs, { sent: true });
  assert.deepEqual(sent, [['tx 1F:82:30:00']]);
});

test('an unknown device is reported through the output, nothing is sent', async () => {
  const sent = fakeBus();
  const outputs = await SCENE_ACTIONS.set_power(gladys, {
    fields: { device: 'other', state: 'on' },
    config,
  });
  assert.deepEqual(outputs, { sent: false });
  assert.equal(sent.length, 0);
});

test('the declared outputs match what the actions return', async () => {
  fakeBus();
  for (const key of Object.keys(SCENE_ACTIONS)) {
    const declared = declaration('scene_actions', key).outputs.map((o) => o.key);
    const outputs = await SCENE_ACTIONS[key](gladys, {
      fields: { device: tv, key: 'mute', state: 'on', port: '1' },
      config,
    });
    assert.deepEqual(Object.keys(outputs), declared);
  }
});

test('the manifest options are exactly the keys and inputs the driver knows', () => {
  const sendKey = declaration('scene_actions', 'send_key');
  assert.deepEqual(optionValues(sendKey.fields.find((f) => f.key === 'key')), Object.keys(KEYS));
  const source = declaration('scene_actions', 'select_source');
  assert.deepEqual(optionValues(source.fields.find((f) => f.key === 'port')), SOURCES);
});
