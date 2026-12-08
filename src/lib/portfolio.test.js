import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  createModel,
  monteCarlo,
  portfolioStats,
  rebalance,
  roundToTotal,
  scanGrid,
  sharpeRatio,
} from './portfolio.js'
import { ASSETS, CORRELATIONS, RISK_FREE_RATE } from '../data/assets.js'

const twoAssets = [
  { expectedReturn: 0.1, volatility: 0.2 },
  { expectedReturn: 0.04, volatility: 0.1 },
]

function assertClose(actual, expected) {
  assert.ok(Math.abs(actual - expected) < 1e-9, `${actual} is not close to ${expected}`)
}

test('correlation 1: volatility is the weighted average of volatilities', () => {
  const model = createModel(twoAssets, [[1, 1], [1, 1]], 0)
  const stats = portfolioStats([0.3, 0.7], model)
  assertClose(stats.vol, 0.3 * 0.2 + 0.7 * 0.1)
  assertClose(stats.ret, 0.3 * 0.1 + 0.7 * 0.04)
})

test('correlation -1: the closed-form hedge weights give zero volatility', () => {
  const model = createModel(twoAssets, [[1, -1], [-1, 1]], 0)
  // w1 = vol2 / (vol1 + vol2) removes all risk
  const w1 = 0.1 / (0.2 + 0.1)
  assertClose(portfolioStats([w1, 1 - w1], model).vol, 0)
})

test('correlation 0: matches the 2-asset closed form', () => {
  const model = createModel(twoAssets, [[1, 0], [0, 1]], 0)
  const expected = Math.sqrt(0.5 ** 2 * 0.2 ** 2 + 0.5 ** 2 * 0.1 ** 2)
  assertClose(portfolioStats([0.5, 0.5], model).vol, expected)
})

test('sharpe ratio handles zero volatility', () => {
  assert.equal(sharpeRatio(0.05, 0, 0.04), 0)
  assertClose(sharpeRatio(0.08, 0.16, 0.04), 0.25)
})

test('roundToTotal always sums to the total', () => {
  const rounded = roundToTotal([33.3, 33.3, 33.4], 100)
  assert.equal(rounded.reduce((a, b) => a + b, 0), 100)
})

test('rebalance keeps the moved slider and sums to 100', () => {
  const result = rebalance([25, 25, 25, 25], 0, 70)
  assert.equal(result[0], 70)
  assert.equal(result.reduce((a, b) => a + b, 0), 100)
  assert.deepEqual(result.slice(1), [10, 10, 10])
})

test('rebalance splits equally when the others are all zero', () => {
  const result = rebalance([100, 0, 0, 0], 0, 40)
  assert.deepEqual(result, [40, 20, 20, 20])
})

test('grid scan beats or matches every random portfolio', () => {
  const model = createModel(ASSETS, CORRELATIONS, RISK_FREE_RATE)
  const { minVariance, maxSharpe, frontier } = scanGrid(model)
  const cloud = monteCarlo(model, 500)
  // Allow a small margin since the grid is limited to 1% steps
  for (const point of cloud) {
    assert.ok(minVariance.vol <= point.vol + 0.001)
    assert.ok(maxSharpe.sharpe >= point.sharpe - 0.005)
  }
  assert.equal(minVariance.percents.reduce((a, b) => a + b, 0), 100)
  assert.ok(frontier.length > 10)
})
