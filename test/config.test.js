import { test } from 'node:test';
import assert from 'node:assert/strict';
import { normalizeConfig, DEFAULT_CONFIG } from '../src/config.js';

test('normalizeConfig returns the defaults when called with no argument', () => {
  assert.deepEqual(normalizeConfig(), DEFAULT_CONFIG);
});

test('normalizeConfig keeps user values and coerces numeric strings', () => {
  const config = normalizeConfig({
    adapter: ' /dev/cec0 ',
    tv_address: '0',
    audio_address: '5',
    poll_frequency: '600',
  });
  assert.equal(config.adapter, '/dev/cec0');
  assert.equal(config.poll_frequency, 600);
  assert.equal(config.audio_address, 5);
});

test('normalizeConfig falls back on an invalid CEC address', () => {
  assert.equal(normalizeConfig({ tv_address: 99 }).tv_address, DEFAULT_CONFIG.tv_address);
  assert.equal(normalizeConfig({ audio_address: 'x' }).audio_address, DEFAULT_CONFIG.audio_address);
});

test('an adapter that looks like an option is dropped', () => {
  assert.equal(normalizeConfig({ adapter: '-l' }).adapter, '');
});
