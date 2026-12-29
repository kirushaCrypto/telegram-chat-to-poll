import { describe, expect, test } from 'vitest';

import type { ApiMessage } from '../../api/types';

import { getPollSelection } from './pollSelection';

function item(text: string) {
  return { content: { text: { text } }, isForwardingAllowed: true } as ApiMessage;
}

describe('Poll selection', () => {
  const a = item('  A  B  ');
  const b = item('Juniper');
  test('keeps order, folds whitespace and removes duplicates', () => {
    expect(getPollSelection([a, b, item('a b')], 2)).toEqual(['A B', 'Juniper']);
    expect(getPollSelection([a, a], 5)).toBeUndefined();
  });
  test('checks selection size and app limits', () => {
    expect(getPollSelection([a], 5)).toBeUndefined();
    expect(getPollSelection([a, b, a, b, a, b], 6)).toBeUndefined();
    expect(getPollSelection([a, b], 1)).toBeUndefined();
    expect(getPollSelection([a, item('a'.repeat(101))], 5)).toBeUndefined();
    expect(getPollSelection([a, item('a'.repeat(100))], 5)).toHaveLength(2);
  });
  test('rejects protected, transient, missing and non-text items', () => {
    for (const message of [
      undefined, { ...b, isProtected: true }, { ...b, isForwardingAllowed: false },
      { ...b, isEphemeral: true as const }, { ...b, isScheduled: true },
      { ...b, content: { ...b.content, pollId: '7' } }, item(' '),
    ]) {
      expect(getPollSelection([a, b, message], 5)).toBeUndefined();
    }
  });
});
