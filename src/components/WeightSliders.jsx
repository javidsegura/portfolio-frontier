function WeightSliders({ assets, percents, onChange }) {
  const total = percents.reduce((sum, p) => sum + p, 0)

  return (
    <fieldset className="sliders">
      <legend>Asset weights</legend>
      <p className="hint">Moving one slider rescales the others so the total stays at 100%.</p>
      {assets.map((asset, i) => {
        const inputId = `weight-${asset.id}`
        return (
          <div className="slider-row" key={asset.id}>
            <label htmlFor={inputId}>{asset.name}</label>
            <input
              id={inputId}
              type="range"
              min="0"
              max="100"
              step="1"
              value={percents[i]}
              onChange={(event) => onChange(i, Number(event.target.value))}
            />
            <output htmlFor={inputId}>{percents[i]}%</output>
          </div>
        )
      })}
      <p className="total">Total: {total}%</p>
    </fieldset>
  )
}

export default WeightSliders
