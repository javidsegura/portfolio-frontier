export function formatPercent(value, digits = 1) {
  return `${(value * 100).toFixed(digits)}%`
}

export function formatRatio(value) {
  return value.toFixed(2)
}
