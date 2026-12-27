import assert from 'node:assert/strict'
import test from 'node:test'
import { PivotUtilities } from '../dist/vue-pivottable.es.js'

test('the built library aggregates cells and totals', () => {
  const pivot = new PivotUtilities.PivotData({
    data: [
      { region: 'East', product: 'A', amount: 2 },
      { region: 'East', product: 'A', amount: 3 },
      { region: 'East', product: 'B', amount: 4 },
      { region: 'West', product: 'A', amount: 7 }
    ],
    rows: ['region'],
    cols: ['product'],
    aggregatorName: 'Sum',
    vals: ['amount']
  })

  assert.equal(pivot.getAggregator(['East'], ['A']).value(), 5)
  assert.equal(pivot.getAggregator(['East'], []).value(), 9)
  assert.equal(pivot.getAggregator([], ['A']).value(), 12)
  assert.equal(pivot.getAggregator([], []).value(), 16)
})
