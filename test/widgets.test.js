import { test, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { validateWidgetContent } from '@gladysassistant/integration-sdk';
import { createFakeGladys } from '@gladysassistant/integration-sdk/testing';
import { buildDiscoveredDevices } from '../src/devices/index.js';
import { setExecutor } from '../src/cec.js';
import { CEC_REMOTE_WIDGET, WIDGETS } from '../src/widgets.js';
import { MESSAGES } from '../src/messages.js';
import { normalizeConfig } from '../src/config.js';
import { fakeBus } from './helpers.js';

const gladys = createFakeGladys();
const config = normalizeConfig();
const widget = WIDGETS[CEC_REMOTE_WIDGET];
const getContent = () =>
  widget.get(gladys, { settings: {}, language: 'en', units: 'metric', config });

afterEach(() => setExecutor());

test('the cec_remote content is rendered exactly as sent', async () => {
  assert.deepEqual(validateWidgetContent(await getContent()), []);
});

test('the live tiles reference features the integration publishes', async () => {
  const featureIds = new Set(
    buildDiscoveredDevices(gladys, config).flatMap((d) => d.features.map((f) => f.external_id)),
  );
  const tiles = (await getContent()).components.filter((c) => c.device_feature);
  assert.equal(tiles.length, 2);
  for (const tile of tiles) {
    assert.ok(featureIds.has(tile.device_feature), `unknown feature ${tile.device_feature}`);
  }
});

test('every button of the content is handled and sends a command', async () => {
  const buttons = (await getContent()).components.filter((c) => c.type === 'button');
  assert.ok(buttons.length > 0);
  for (const { action } of buttons) {
    const sent = fakeBus();
    const message = await widget.action(gladys, { actionKey: action.key, params: {}, config });
    assert.equal(message, MESSAGES.done);
    assert.ok(sent.length > 0, `${action.key} sent nothing`);
  }
});

test('an unknown widget action fails', async () => {
  await assert.rejects(widget.action(gladys, { actionKey: 'nope', params: {}, config }));
});
