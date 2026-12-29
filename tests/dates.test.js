import test from 'node:test';
import assert from 'node:assert/strict';
import { isDateKey, istDayRange } from '../server/dates.js';

test('accepts real calendar dates and rejects malformed dates', () => {
  assert.equal(isDateKey('2026-12-29'), true);
  assert.equal(isDateKey('2026-02-30'), false);
  assert.equal(isDateKey('29-12-2026'), false);
});

test('returns the exact India-local day as a half-open UTC range', () => {
  const { start, end } = istDayRange('2026-12-29');
  assert.equal(start.toISOString(), '2026-12-28T18:30:00.000Z');
  assert.equal(end.toISOString(), '2026-12-29T18:30:00.000Z');
});
