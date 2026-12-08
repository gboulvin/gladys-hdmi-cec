// -----------------------------------------------------------------------------
// HDMI-CEC driver: a thin wrapper around libcec's `cec-client`.
//
// Each operation starts `cec-client` in single-command mode (`-s`), feeds it
// the commands on stdin and reads what it prints. There is no long-lived
// process to supervise: a CEC bus is slow and the integration talks to it
// rarely (a poll per minute at most). Commands are built here from validated
// values only, and passed as stdin lines, never through a shell.
//
// The executor is replaceable (`setExecutor`) so the tests never spawn a
// process: they never touch the hardware either.
// -----------------------------------------------------------------------------

import { spawn } from 'node:child_process';

const CEC_CLIENT = 'cec-client';
const TIMEOUT_MS = 15_000;

// Our own logical address on the bus: 1 = "recording device".
const SELF_ADDRESS = 1;

// CEC "User Control Pressed" operands, by the key names of the manifest.
export const KEYS = {
  select: '00',
  up: '01',
  down: '02',
  left: '03',
  right: '04',
  menu: '09',
  exit: '0D',
  volume_up: '41',
  volume_down: '42',
  mute: '43',
  play: '44',
  stop: '45',
  pause: '46',
};

// HDMI inputs that can be selected (physical address N.0.0).
export const SOURCES = ['1', '2', '3', '4'];

// Role of a device -> config key holding its CEC logical address.
export const ROLE_ADDRESS_KEYS = { tv: 'tv_address', audio: 'audio_address' };

export const POWER = { ON: 'on', STANDBY: 'standby', UNKNOWN: 'unknown' };

const hex = (n) => n.toString(16).toUpperCase();

function addressOf(config, role) {
  const address = Number(config[ROLE_ADDRESS_KEYS[role]]);
  if (!Number.isInteger(address) || address < 0 || address > 14) {
    throw new Error(`Invalid CEC address for ${role}`);
  }
  return address;
}

/** Default executor: run cec-client with the commands on stdin. */
function spawnExecutor(commands, { adapter }) {
  return new Promise((resolve, reject) => {
    const args = ['-s', '-d', '1', ...(adapter ? [adapter] : [])];
    const child = spawn(CEC_CLIENT, args, { stdio: ['pipe', 'pipe', 'ignore'] });
    let output = '';
    const timer = setTimeout(() => {
      child.kill('SIGKILL');
      reject(new Error('cec-client timed out'));
    }, TIMEOUT_MS);
    child.stdout.on('data', (chunk) => {
      output += chunk;
    });
    child.on('error', (err) => {
      clearTimeout(timer);
      reject(err);
    });
    child.on('close', () => {
      clearTimeout(timer);
      resolve(output);
    });
    child.stdin.on('error', () => {});
    child.stdin.end(`${commands.join('\n')}\n`);
  });
}

let executor = spawnExecutor;

/** Replace the executor (tests). Call with no argument to restore it. */
export function setExecutor(fn) {
  executor = fn ?? spawnExecutor;
}

// Serialize the calls: two cec-client processes cannot share the adapter.
let queue = Promise.resolve();
function run(commands, config) {
  const next = queue.then(() => executor(commands, { adapter: config.adapter || '' }));
  queue = next.catch(() => {});
  return next;
}

/** Read the power status of the device of a role: 'on' | 'standby' | 'unknown'. */
export async function readPower(config, role) {
  const output = await run([`pow ${addressOf(config, role)}`], config);
  const match = /power status:\s*(\S+)/i.exec(output);
  if (!match) {
    return POWER.UNKNOWN;
  }
  const status = match[1].toLowerCase();
  if (status === 'on') return POWER.ON;
  if (status === 'standby') return POWER.STANDBY;
  return POWER.UNKNOWN;
}

/** Switch the device of a role on, or to standby. */
export async function setPower(config, role, on) {
  await run([`${on ? 'on' : 'standby'} ${addressOf(config, role)}`], config);
}

/** Press then release a remote-control key on the device of a role. */
export async function sendKey(config, role, key) {
  const operand = KEYS[key];
  if (operand === undefined) {
    throw new Error(`Unknown key: ${key}`);
  }
  const header = `${hex(SELF_ADDRESS)}${hex(addressOf(config, role))}`;
  await run([`tx ${header}:44:${operand}`, `tx ${header}:45`], config);
}

/** Announce this adapter as the active source on an HDMI input of the TV. */
export async function selectSource(config, port) {
  if (!SOURCES.includes(String(port))) {
    throw new Error(`Unknown HDMI input: ${port}`);
  }
  // "Active Source" (0x82), broadcast, physical address N.0.0.
  await run([`tx ${hex(SELF_ADDRESS)}F:82:${port}0:00`], config);
}
