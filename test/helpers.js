import { setExecutor } from '../src/cec.js';

/**
 * Replace the cec-client executor with a fake bus. `answers` maps a command to
 * the text cec-client would print. Returns the list of command batches sent.
 */
export function fakeBus(answers = {}) {
  const sent = [];
  setExecutor(async (commands) => {
    sent.push(commands);
    return commands.map((c) => answers[c] ?? '').join('\n');
  });
  return sent;
}
