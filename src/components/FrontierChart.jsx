import { formatPercent } from '../lib/format.js'

const WIDTH = 640
const HEIGHT = 420
const MARGIN = { top: 16, right: 24, bottom: 56, left: 64 }
const PLOT_WIDTH = WIDTH - MARGIN.left - MARGIN.right
const PLOT_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom

function linearScale(domainMin, domainMax, rangeMin, rangeMax) {
  return (value) => rangeMin + ((value - domainMin) / (domainMax - domainMin)) * (rangeMax - rangeMin)
}

function niceAxis(min, max, count = 5) {
  const rough = (max - min) / count
  const power = 10 ** Math.floor(Math.log10(rough))
  const fraction = rough / power
  const step = (fraction <= 1 ? 1 : fraction <= 2 ? 2 : fraction <= 5 ? 5 : 10) * power
  const niceMin = Math.floor(min / step) * step
  const niceMax = Math.ceil(max / step) * step
  const ticks = []
  for (let value = niceMin; value <= niceMax + step / 2; value += step) {
    ticks.push(Number(value.toFixed(10)))
  }
  return { min: niceMin, max: niceMax, ticks }
}

function FrontierChart({ cloud, frontier, assets, minVariance, maxSharpe, current }) {
  const vols = [...cloud.map((p) => p.vol), ...assets.map((a) => a.volatility)]
  const rets = [...cloud.map((p) => p.ret), ...assets.map((a) => a.expectedReturn)]
  const xAxis = niceAxis(0, Math.max(...vols))
  const yAxis = niceAxis(Math.min(...rets), Math.max(...rets))
  const x = linearScale(xAxis.min, xAxis.max, MARGIN.left, MARGIN.left + PLOT_WIDTH)
  const y = linearScale(yAxis.min, yAxis.max, MARGIN.top + PLOT_HEIGHT, MARGIN.top)

  const frontierPath = frontier
    .map((p, i) => `${i === 0 ? 'M' : 'L'}${x(p.vol).toFixed(1)} ${y(p.ret).toFixed(1)}`)
    .join(' ')

  const summary =
    `Scatter chart of ${cloud.length} random portfolios with volatility on the horizontal axis ` +
    `and expected return on the vertical axis. The efficient frontier curves along the top edge. ` +
    `Your portfolio has volatility ${formatPercent(current.vol)} and return ${formatPercent(current.ret)}. ` +
    `The same numbers are in the comparison table below.`

  return (
    <figure className="chart">
      <svg viewBox={`0 0 ${WIDTH} ${HEIGHT}`} role="img" aria-label={summary}>
        {/* Gridlines and axis labels */}
        <g className="axis">
          {xAxis.ticks.map((tick) => (
            <g key={`x-${tick}`}>
              <line x1={x(tick)} x2={x(tick)} y1={MARGIN.top} y2={MARGIN.top + PLOT_HEIGHT} className="grid" />
              <text x={x(tick)} y={MARGIN.top + PLOT_HEIGHT + 20} textAnchor="middle">
                {formatPercent(tick, 0)}
              </text>
            </g>
          ))}
          {yAxis.ticks.map((tick) => (
            <g key={`y-${tick}`}>
              <line x1={MARGIN.left} x2={MARGIN.left + PLOT_WIDTH} y1={y(tick)} y2={y(tick)} className="grid" />
              <text x={MARGIN.left - 10} y={y(tick) + 4} textAnchor="end">
                {formatPercent(tick, 0)}
              </text>
            </g>
          ))}
          <text x={MARGIN.left + PLOT_WIDTH / 2} y={HEIGHT - 10} textAnchor="middle" className="axis-title">
            Volatility (risk)
          </text>
          <text
            x={-(MARGIN.top + PLOT_HEIGHT / 2)}
            y={18}
            transform="rotate(-90)"
            textAnchor="middle"
            className="axis-title"
          >
            Expected annual return
          </text>
        </g>

        <g className="cloud">
          {cloud.map((p, i) => (
            <circle key={i} cx={x(p.vol)} cy={y(p.ret)} r="2.5" />
          ))}
        </g>

        <path d={frontierPath} className="frontier" />

        <g className="asset-points">
          {assets.map((asset) => (
            <g key={asset.short}>
              <rect x={x(asset.volatility) - 5} y={y(asset.expectedReturn) - 5} width="10" height="10" />
              <text x={x(asset.volatility) + 9} y={y(asset.expectedReturn) + 4}>
                {asset.short}
              </text>
            </g>
          ))}
        </g>

        <polygon
          className="marker"
          points={`${x(minVariance.vol)},${y(minVariance.ret) - 8} ${x(minVariance.vol) - 7},${y(minVariance.ret) + 5} ${x(minVariance.vol) + 7},${y(minVariance.ret) + 5}`}
        />
        <polygon
          className="marker"
          points={`${x(maxSharpe.vol)},${y(maxSharpe.ret) - 8} ${x(maxSharpe.vol) + 8},${y(maxSharpe.ret)} ${x(maxSharpe.vol)},${y(maxSharpe.ret) + 8} ${x(maxSharpe.vol) - 8},${y(maxSharpe.ret)}`}
        />

        <g className="portfolio-point" style={{ transform: `translate(${x(current.vol)}px, ${y(current.ret)}px)` }}>
          <circle r="8" />
        </g>
      </svg>

      <figcaption>
        <ul className="legend">
          <li><span className="key key-portfolio" aria-hidden="true"></span>Your portfolio (large orange circle)</li>
          <li><span className="key key-frontier" aria-hidden="true"></span>Efficient frontier (teal line)</li>
          <li><span className="key key-cloud" aria-hidden="true"></span>Random portfolios (gray dots)</li>
          <li><span className="key key-asset" aria-hidden="true"></span>Single assets (squares)</li>
          <li><span className="key key-triangle" aria-hidden="true">&#9650;</span>Minimum variance (triangle)</li>
          <li><span className="key key-diamond" aria-hidden="true">&#9670;</span>Maximum Sharpe (diamond)</li>
        </ul>
      </figcaption>
    </figure>
  )
}

export default FrontierChart
