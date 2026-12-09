# Frontier Lab

An interactive efficient frontier explorer built in React for the SI 338 Fall 2026 final project.
Adjust asset weights with sliders and watch your portfolio move across a chart of random
portfolios and the efficient frontier, with live return, volatility and Sharpe ratio readouts.

## Run locally

```bash
npm install
npm run dev      # development server
npm test         # portfolio math tests (Node built-in test runner)
npm run build    # production build in dist/
```

## Project structure

```
src/
  App.jsx                 page layout and slider state
  components/             WeightSliders, Presets, StatsReadout, FrontierChart, DataTable
  data/assets.js          sample returns, volatilities and correlations
  lib/portfolio.js        portfolio math, Monte Carlo cloud, 1% grid scan, slider rebalancing
  lib/portfolio.test.js   math tests, including 2-asset closed-form checks
  index.css               all styles (custom properties, flex, grid, one media query)
```

## Deployment

Pushing to `main` runs `.github/workflows/deploy.yml`, which tests, builds and publishes `dist/`
to GitHub Pages. In the repo settings, set Pages > Source to "GitHub Actions".

## Credits

- Seeded random generator (mulberry32): https://github.com/bryc/code/blob/master/jshash/PRNGs.md#mulberry32
- Asset data is illustrative and for teaching only.

## AI Usage
- Used to brainstorm, plan, understand nature of errors and mechanism for debugging