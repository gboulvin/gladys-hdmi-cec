import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { POWER, readPower, selectSource, sendKey, setExecutor, setPower } from '../src/cec.js';
import { normalizeConfig } from '../src/config.js';
import { fakeBus } from './helpers.js';

const config = normalizeConfig();
afterEach(() => setExecutor());

test('readPower parses the cec-client answer', async () => {
  fakeBus({ 'pow 0': 'power status: on', 'pow 5': 'power status: standby' });
  assert.equal(await readPower(config, 'tv'), POWER.ON);
  assert.equal(await readPower(config, 'audio'), POWER.STANDBY);
});

test('readPower reports unknown when the bus does not answer', async () => {
  fakeBus();
  assert.equal(await readPower(config, 'tv'), POWER.UNKNOWN);
});

test('setPower sends on / standby to the configured address', async () => {
  const sent = fakeBus();
  await setPower(config, 'tv', true);
  await setPower(normalizeConfig({ audio_address: 6 }), 'audio', false);
  assert.deepEqual(sent, [['on 0'], ['standby 6']]);
});

test('sendKey presses then releases the key', async () => {
  const sent = fakeBus();
  await sendKey(config, 'audio', 'volume_up');
  assert.deepEqual(sent, [['tx 15:44:41', 'tx 15:45']]);
});

test('sendKey refuses an unknown key', async () => {
  fakeBus();
  await assert.rejects(sendKey(config, 'tv', 'format_disk'));
});

test('selectSource announces the HDMI input and refuses an unknown one', async () => {
  const sent = fakeBus();
  await selectSource(config, '2');
  assert.deepEqual(sent, [['tx 1F:82:20:00']]);
  await assert.rejects(selectSource(config, '9'));
});
