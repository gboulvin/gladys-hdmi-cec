// -----------------------------------------------------------------------------
// Integration configuration, filled in by the user from the `config_schema` of
// `gladys-assistant-integration.json` (fetched with `gladys.getConfig()`,
// refreshed through `gladys.onConfigUpdated()`).
// -----------------------------------------------------------------------------

// Defaults: they MUST stay consistent with the manifest `default` values.
export const DEFAULT_CONFIG = {
  // CEC adapter for cec-client (e.g. "/dev/cec0"); empty = auto-detect.
  adapter: '',
  // CEC logical addresses: 0 = TV, 5 = audio system (the standard ones).
  tv_address: 0,
  audio_address: 5,
  // Seconds between two reads of the power status. Gladys polls at most once
  // a minute: slower intervals are applied by skipping polls (see createPoller).
  poll_frequency: 300,
};

const asAddress = (value, fallback) => {
  const n = Number(value ?? fallback);
  return Number.isInteger(n) && n >= 0 && n <= 14 ? n : fallback;
};

// The adapter is handed to cec-client as an argument: refuse anything that
// could be read as an option.
const asAdapter = (value) => {
  const adapter = String(value ?? '').trim();
  return adapter.startsWith('-') ? '' : adapter;
};

/**
 * Merge the user config with the defaults.
 * @param {Record<string, unknown>} raw config returned by the SDK
 */
export function normalizeConfig(raw = {}) {
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    adapter: asAdapter(raw.adapter),
    tv_address: asAddress(raw.tv_address, DEFAULT_CONFIG.tv_address),
    audio_address: asAddress(raw.audio_address, DEFAULT_CONFIG.audio_address),
    poll_frequency: Number(raw.poll_frequency ?? DEFAULT_CONFIG.poll_frequency),
  };
}
