// Portfolio math. Weights are fractions summing to 1; percents are integers summing to 100.

export function buildCovariance(vols, corr) {
  return vols.map((volA, i) => vols.map((volB, j) => volA * volB * corr[i][j]))
}

export function createModel(assets, corr, riskFree) {
  return {
    returns: assets.map((asset) => asset.expectedReturn),
    cov: buildCovariance(assets.map((asset) => asset.volatility), corr),
    riskFree,
  }
}

export function portfolioReturn(weights, returns) {
  return weights.reduce((sum, w, i) => sum + w * returns[i], 0)
}

// Volatility = sqrt(w^T * cov * w)
export function portfolioVolatility(weights, cov) {
  let variance = 0
  for (let i = 0; i < weights.length; i++) {
    for (let j = 0; j < weights.length; j++) {
      variance += weights[i] * weights[j] * cov[i][j]
    }
  }
  return Math.sqrt(Math.max(variance, 0))
}

export function sharpeRatio(ret, vol, riskFree) {
  return vol === 0 ? 0 : (ret - riskFree) / vol
}

export function portfolioStats(weights, model) {
  const ret = portfolioReturn(weights, model.returns)
  const vol = portfolioVolatility(weights, model.cov)
  return { ret, vol, sharpe: sharpeRatio(ret, vol, model.riskFree) }
}

// Seeded random generator so the cloud looks the same on every load.
// Source: mulberry32, https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32
export function seededRandom(seed) {
  let state = seed >>> 0
  return function next() {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

// Normalizing exponential draws spreads random portfolios evenly across all mixes
export function randomWeights(count, rand) {
  const draws = Array.from({ length: count }, () => -Math.log(1 - rand()))
  const total = draws.reduce((sum, d) => sum + d, 0)
  return draws.map((d) => d / total)
}

export function monteCarlo(model, samples, seed = 338) {
  const rand = seededRandom(seed)
  const count = model.returns.length
  return Array.from({ length: samples }, () => portfolioStats(randomWeights(count, rand), model))
}

// Calls visit() for every way to split `total` into `parts` whole numbers
function forEachSplit(parts, total, visit) {
  const current = new Array(parts).fill(0)
  function fill(index, remaining) {
    if (index === parts - 1) {
      current[index] = remaining
      visit(current)
      return
    }
    for (let value = 0; value <= remaining; value++) {
      current[index] = value
      fill(index + 1, remaining - value)
    }
  }
  fill(0, total)
}

// Tries every mix in 1% steps to find the presets and trace the frontier.
// Presets land exactly on positions the sliders can reach.
export function scanGrid(model, bucketWidth = 0.0025) {
  let minVariance = null
  let maxSharpe = null
  const bestByBucket = new Map()

  forEachSplit(model.returns.length, 100, (percents) => {
    const stats = portfolioStats(percents.map((p) => p / 100), model)
    if (!minVariance || stats.vol < minVariance.vol) {
      minVariance = { percents: [...percents], ...stats }
    }
    if (!maxSharpe || stats.sharpe > maxSharpe.sharpe) {
      maxSharpe = { percents: [...percents], ...stats }
    }
    const bucket = Math.floor(stats.vol / bucketWidth)
    const best = bestByBucket.get(bucket)
    if (!best || stats.ret > best.ret) {
      bestByBucket.set(bucket, { ret: stats.ret, vol: stats.vol })
    }
  })

  // The frontier is the upper edge from the minimum variance point on, where return keeps rising
  const frontier = []
  const sorted = [...bestByBucket.values()].sort((a, b) => a.vol - b.vol)
  for (const point of sorted) {
    if (point.vol < minVariance.vol) continue
    const last = frontier[frontier.length - 1]
    if (!last || point.ret > last.ret) frontier.push(point)
  }
  frontier.unshift({ ret: minVariance.ret, vol: minVariance.vol })

  return { minVariance, maxSharpe, frontier }
}

// Rounds to whole numbers that still add up to `total` (largest remainder method)
export function roundToTotal(values, total) {
  const floors = values.map((v) => Math.floor(v))
  let leftover = total - floors.reduce((sum, v) => sum + v, 0)
  const order = values
    .map((v, i) => ({ i, remainder: v - Math.floor(v) }))
    .sort((a, b) => b.remainder - a.remainder)
  for (const { i } of order) {
    if (leftover <= 0) break
    floors[i] += 1
    leftover -= 1
  }
  return floors
}

// Moves one slider and rescales the others in proportion so the total stays 100.
// If the others are all 0, the remainder is split equally.
export function rebalance(percents, index, newValue) {
  const target = Math.min(100, Math.max(0, Math.round(newValue)))
  const remaining = 100 - target
  const otherTotal = percents.reduce((sum, p, i) => (i === index ? sum : sum + p), 0)
  const otherCount = percents.length - 1

  const raw = percents.map((p, i) => {
    if (i === index) return target
    if (otherTotal === 0) return remaining / otherCount
    return (p / otherTotal) * remaining
  })
  return roundToTotal(raw, 100)
}
