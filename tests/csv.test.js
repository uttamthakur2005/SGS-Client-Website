import test from 'node:test';
import assert from 'node:assert/strict';
import { quoteCsvCell } from '../public/csv.js';

test('quotes and escapes ordinary CSV values', () => {
  assert.equal(quoteCsvCell('Goods "A"'), '"Goods ""A"""');
});

test('neutralizes spreadsheet formulas after leading whitespace or control characters', () => {
  for (const prefix of ['=', '+', '-', '@']) {
    assert.equal(quoteCsvCell(prefix + '1+1'), `"'${prefix}1+1"`);
    assert.equal(quoteCsvCell(`\t ${prefix}1+1`), `"'\t ${prefix}1+1"`);
  }
});

test('preserves empty and non-formula values', () => {
  assert.equal(quoteCsvCell(null), '""');
  assert.equal(quoteCsvCell('  123'), '"  123"');
});
