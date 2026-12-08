import { formatPercent, formatRatio } from '../lib/format.js'

function DataTable({ assets, rows }) {
  return (
    <div className="table-wrap" tabIndex="0" role="region" aria-labelledby="comparison-caption">
      <table>
        <caption id="comparison-caption">Portfolio comparison (annual figures)</caption>
        <thead>
          <tr>
            <th scope="col">Portfolio</th>
            {assets.map((asset) => (
              <th scope="col" key={asset.id}>{asset.name}</th>
            ))}
            <th scope="col">Return</th>
            <th scope="col">Volatility</th>
            <th scope="col">Sharpe</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row.label}>
              <th scope="row">{row.label}</th>
              {row.percents.map((p, i) => (
                <td key={assets[i].id}>{p}%</td>
              ))}
              <td>{formatPercent(row.stats.ret)}</td>
              <td>{formatPercent(row.stats.vol)}</td>
              <td>{formatRatio(row.stats.sharpe)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

export default DataTable
