function Presets({ presets, onSelect }) {
  return (
    <div className="presets">
      <h3>Jump to a portfolio</h3>
      <div className="preset-buttons">
        {presets.map((preset) => (
          <button type="button" key={preset.id} onClick={() => onSelect(preset.percents)}>
            {preset.label}
          </button>
        ))}
      </div>
    </div>
  )
}

export default Presets
