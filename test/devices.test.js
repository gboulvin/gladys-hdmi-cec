import { test, afterEach, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { DEVICE_POLL_FREQUENCIES } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import {
  DEVICE_BLUEPRINTS,
  buildDiscoveredDevices,
  createPoller,
  findBlueprintByDevice,
  testCec,
} from '../src/devices/index.js';
import { POWER_CHANGED_TRIGGER, resetPowerMemory } from '../src/devices/cecDevice.js';
import { setExecutor } from '../src/cec.js';
import { MESSAGES } from '../src/messages.js';
import { normalizeConfig } from '../src/config.js';
import { fakeBus } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig();

beforeEach(() => resetPowerMemory());
afterEach(() => setExecutor());

test('Gladys accepts the discovery payload', async () => {
  const fresh = createFakeGladys();
  await fresh.publishDiscoveredDevices(buildDiscoveredDevices(fresh, config));
  assert.equal(fresh.fake.discoveredDevices.length, DEVICE_BLUEPRINTS.length);
});

test('every feature carries the columns Gladys needs to create it', () => {
  for (const device of buildDiscoveredDevices(gladys, config)) {
    for (const feature of device.features) {
      const where = `${device.name} / ${feature.name}`;
      assert.ok(typeof feature.name === 'string' && feature.name.length > 0, `${where}: name`);
      assert.ok(Number.isFinite(feature.min), `${where}: min`);
      assert.ok(Number.isFinite(feature.max), `${where}: max`);
      assert.ok(feature.min <= feature.max, `${where}: min <= max`);
      assert.equal(typeof feature.read_only, 'boolean', `${where}: read_only`);
      assert.equal(typeof feature.has_feedback, 'boolean', `${where}: has_feedback`);
    }
  }
});

test('the devices are polled once a minute', () => {
  for (const bp of DEVICE_BLUEPRINTS) {
    const device = bp.buildDevice(gladys, config);
    assert.equal(device.poll_frequency, DEVICE_POLL_FREQUENCIES.EVERY_MINUTES);
    assert.equal(device.should_poll, true);
  }
});

test('device external_ids are unique and routed back to their blueprint', () => {
  const ids = DEVICE_BLUEPRINTS.map((bp) => bp.deviceExternalId(gladys));
  assert.equal(new Set(ids).size, ids.length);
  for (const bp of DEVICE_BLUEPRINTS) {
    assert.equal(findBlueprintByDevice(gladys, { external_id: bp.deviceExternalId(gladys) }), bp);
  }
  assert.equal(findBlueprintByDevice(gladys, { external_id: 'nope' }), undefined);
});

test('the poller reads a device at the refresh interval of the config', async (t) => {
  t.mock.timers.enable({ apis: ['Date'] });
  fakeBus({ 'pow 0': 'power status: on' });
  const fresh = createFakeGladys();
  const pollDevice = createPoller();
  const device = { external_id: DEVICE_BLUEPRINTS[0].deviceExternalId(fresh) };
  assert.equal(await pollDevice(fresh, device, config), true);
  t.mock.timers.tick(60_000);
  assert.equal(await pollDevice(fresh, device, config), false);
  t.mock.timers.tick(240_000);
  assert.equal(await pollDevice(fresh, device, config), true);
});

test('a poll publishes the power and fires power_changed on a change only', async () => {
  const fresh = createFakeGladys();
  const [tv] = DEVICE_BLUEPRINTS;
  fakeBus({ 'pow 0': 'power status: standby' });
  await tv.onPoll(fresh, config);
  assert.equal(fresh.fake.states.at(-1).state, 0);
  assert.equal(fresh.fake.sceneEvents.length, 0, 'the first read is no change');

  await tv.onPoll(fresh, config);
  assert.equal(fresh.fake.sceneEvents.length, 0, 'same state, no event');

  fakeBus({ 'pow 0': 'power status: on' });
  await tv.onPoll(fresh, config);
  assert.equal(fresh.fake.states.at(-1).state, 1);
  assert.equal(fresh.fake.sceneEvents.length, 1);
  const [event] = fresh.fake.sceneEvents;
  assert.equal(event.key, POWER_CHANGED_TRIGGER);
  assert.deepEqual(event.data, { device: tv.deviceExternalId(fresh), state: 'on' });
});

test('an unknown power status publishes nothing', async () => {
  const fresh = createFakeGladys();
  fakeBus({ 'pow 0': 'power status: in transition from standby to on' });
  await DEVICE_BLUEPRINTS[0].onPoll(fresh, config);
  assert.equal(fresh.fake.states.length, 0);
});

test('a power command is sent, confirmed, and never fires a scene event', async () => {
  const fresh = createFakeGladys();
  const sent = fakeBus();
  const [tv] = DEVICE_BLUEPRINTS;
  const feature = tv.buildDevice(fresh, config).features[0];
  await tv.onSetValue(fresh, { feature, value: 1, config });
  assert.deepEqual(sent, [['on 0']]);
  assert.equal(fresh.fake.states.at(-1).state, 1);
  assert.equal(fresh.fake.sceneEvents.length, 0);
});

test('a button feature sends its remote key', async () => {
  const fresh = createFakeGladys();
  const sent = fakeBus();
  const audio = DEVICE_BLUEPRINTS[1];
  const feature = audio.buildDevice(fresh, config).features.find((f) => f.name === 'Mute');
  await audio.onSetValue(fresh, { feature, value: 1, config });
  assert.deepEqual(sent, [['tx 15:44:43', 'tx 15:45']]);
  await assert.rejects(
    audio.onSetValue(fresh, { feature: { external_id: 'x' }, value: 1, config }),
  );
});

test('the test_cec action says whether the TV answered', async () => {
  fakeBus({ 'pow 0': 'power status: on' });
  assert.equal(await testCec(config), MESSAGES.cecOk);
  fakeBus();
  assert.equal(await testCec(config), MESSAGES.cecNoAnswer);
  setExecutor(async () => {
    throw new Error('spawn cec-client ENOENT');
  });
  assert.equal(await testCec(config), MESSAGES.cecUnavailable);
});
