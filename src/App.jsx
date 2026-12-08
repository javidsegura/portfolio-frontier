import { useState } from 'react'
import WeightSliders from './components/WeightSliders.jsx'
import Presets from './components/Presets.jsx'
import StatsReadout from './components/StatsReadout.jsx'
import FrontierChart from './components/FrontierChart.jsx'
import DataTable from './components/DataTable.jsx'
import { ASSETS, CORRELATIONS, RISK_FREE_RATE } from './data/assets.js'
import { createModel, monteCarlo, portfolioStats, rebalance, roundToTotal, scanGrid } from './lib/portfolio.js'
import { formatPercent } from './lib/format.js'

// The data never changes, so the heavy math runs once when the module loads
const model = createModel(ASSETS, CORRELATIONS, RISK_FREE_RATE)
const cloud = monteCarlo(model, 1500)
const { minVariance, maxSharpe, frontier } = scanGrid(model)
const equalWeight = roundToTotal(ASSETS.map(() => 100 / ASSETS.length), 100)

const PRESETS = [
  { id: 'equal', label: 'Equal weight', percents: equalWeight },
  { id: 'min-variance', label: 'Minimum variance', percents: minVariance.percents },
  { id: 'max-sharpe', label: 'Maximum Sharpe', percents: maxSharpe.percents },
]

function toWeights(percents) {
  return percents.map((p) => p / 100)
}

function App() {
  const [percents, setPercents] = useState(equalWeight)
  const stats = portfolioStats(toWeights(percents), model)

  const tableRows = [
    { label: 'Your portfolio', percents, stats },
    ...PRESETS.map((preset) => ({
      label: preset.label,
      percents: preset.percents,
      stats: portfolioStats(toWeights(preset.percents), model),
    })),
  ]

  return (
    <>
      <a className="offpage" href="#main">Skip to main content</a>
      <header className="site-header">
        <div className="container">
          <p className="eyebrow">Portfolio theory lab</p>
          <h1>Frontier Lab</h1>
          <p className="tagline">Build a portfolio and see where it sits on the efficient frontier.</p>
        </div>
      </header>

      <main id="main" className="container">
        <section className="intro" aria-labelledby="intro-heading">
          <h2 id="intro-heading">What is the efficient frontier?</h2>
          <p>
            Modern Portfolio Theory says that mixing assets can lower risk without giving up much return.
            Each gray dot below is a random mix of four assets. The teal line along the top edge is the
            efficient frontier: for each level of risk, no mix earns more. Move the sliders and watch
            your portfolio move.
          </p>
        </section>

        <div className="workspace">
          <section className="controls" aria-labelledby="controls-heading">
            <h2 id="controls-heading">Build your portfolio</h2>
            <WeightSliders
              assets={ASSETS}
              percents={percents}
              onChange={(index, value) => setPercents(rebalance(percents, index, value))}
            />
            <Presets presets={PRESETS} onSelect={setPercents} />
            <StatsReadout stats={stats} />
          </section>

          <section className="chart-panel" aria-labelledby="chart-heading">
            <h2 id="chart-heading">Risk and return</h2>
            <FrontierChart
              cloud={cloud}
              frontier={frontier}
              assets={ASSETS}
              minVariance={minVariance}
              maxSharpe={maxSharpe}
              current={stats}
            />
          </section>
        </div>

        <section aria-labelledby="table-heading">
          <h2 id="table-heading">Compare portfolios</h2>
          <DataTable assets={ASSETS} rows={tableRows} />
        </section>

        <section className="about" aria-labelledby="about-heading">
          <h2 id="about-heading">About the data</h2>
          <p>
            Returns, volatilities and correlations are illustrative long-run assumptions for teaching,
            not forecasts. The Sharpe ratio uses a risk-free rate of {formatPercent(RISK_FREE_RATE)}.
            To find the minimum variance and maximum Sharpe presets, the app tests all 176,851 ways
            to split 100% across the four assets in whole percents and keeps the best one.
          </p>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <p>Frontier Lab, SI 338 Final Project, Fall 2026.</p>
        </div>
      </footer>
    </>
  )
}

export default App
