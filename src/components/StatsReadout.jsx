import { useEffect, useState } from 'react'
import { formatPercent, formatRatio } from '../lib/format.js'

// Wait this long after the last change before announcing, so screen readers are not flooded
const ANNOUNCE_DELAY_MS = 700

function StatsReadout({ stats }) {
  const [announcement, setAnnouncement] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => {
      setAnnouncement(
        `Your portfolio: return ${formatPercent(stats.ret)}, ` +
          `volatility ${formatPercent(stats.vol)}, Sharpe ratio ${formatRatio(stats.sharpe)}.`,
      )
    }, ANNOUNCE_DELAY_MS)
    return () => clearTimeout(timer)
  }, [stats.ret, stats.vol, stats.sharpe])

  return (
    <div className="readout">
      <h3>Your portfolio</h3>
      <dl className="stats">
        <div>
          <dt>Expected return</dt>
          <dd>{formatPercent(stats.ret)}</dd>
        </div>
        <div>
          <dt>Volatility</dt>
          <dd>{formatPercent(stats.vol)}</dd>
        </div>
        <div>
          <dt>Sharpe ratio</dt>
          <dd>{formatRatio(stats.sharpe)}</dd>
        </div>
      </dl>
      <p className="offpage" aria-live="polite">{announcement}</p>
    </div>
  )
}

export default StatsReadout
