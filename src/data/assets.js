export const ASSETS = [
  { id: 'us', name: 'US stocks', short: 'US', expectedReturn: 0.08, volatility: 0.16 },
  { id: 'intl', name: 'International stocks', short: 'Intl', expectedReturn: 0.07, volatility: 0.18 },
  { id: 'bonds', name: 'Bonds', short: 'Bonds', expectedReturn: 0.045, volatility: 0.06 },
  { id: 'gold', name: 'Gold', short: 'Gold', expectedReturn: 0.05, volatility: 0.15 },
]

export const CORRELATIONS = [
  [1.0, 0.8, 0.1, 0.05],
  [0.8, 1.0, 0.1, 0.15],
  [0.1, 0.1, 1.0, 0.25],
  [0.05, 0.15, 0.25, 1.0],
]

export const RISK_FREE_RATE = 0.04
